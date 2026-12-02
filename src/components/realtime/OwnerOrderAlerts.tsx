"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { BellRing, ChefHat, Eye, Volume2, Wifi, WifiOff } from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  isAlarmUnlocked,
  playSiren,
  requestNotificationPermission,
  showSystemNotification,
  unlockAlarm,
  vibrateAlarm,
} from "@/lib/alarm";
import {
  getDataSourceMode,
  mapOrder,
  markOrderSeen,
  ORDER_FIELDS,
  updateOrderStatus,
  type OrderRow,
} from "@/lib/dataService";
import { getNhost } from "@/lib/nhost";
import { onRealtimeStatus, subscribe } from "@/lib/realtime";
import { formatPrice, translateIngredient } from "@/i18n/translations";
import type { Order } from "@/types/menu";

const UNSEEN_QUERY = `orders(where: {status: {_eq: "pending"}, seen_at: {_is_null: true}}, order_by: {created_at: asc}, limit: 25) { ${ORDER_FIELDS} }`;
const ALERTS_KEY = "pubrubio_owner_alerts";
const POLL_MS = 20_000;
const SIREN_EVERY_MS = 2_600;

/**
 * Aviso de pedido nuevo para el dueño del local:
 *  - pantalla completa parpadeando (1 Hz, por debajo del umbral de 3 destellos/s de WCAG),
 *  - sirena en bucle + vibración hasta que se acepta,
 *  - notificación del sistema y título de la pestaña parpadeando,
 *  - tiempo real (WebSocket) + sondeo de respaldo cada 20 s.
 */
export function OwnerOrderAlerts() {
  const { user, t, locale, refreshOrders } = useApp();
  const isOwner = Boolean(user?.isAdmin) && getDataSourceMode() === "nhost";

  const [unseen, setUnseen] = useState<Order[]>([]);
  const [alertsEnabled, setAlertsEnabled] = useState(false);
  const [connected, setConnected] = useState(false);
  const [busy, setBusy] = useState(false);
  const knownIds = useRef<Set<string>>(new Set());

  // Preferencia guardada
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      try {
        if (active && window.localStorage.getItem(ALERTS_KEY) === "on") setAlertsEnabled(true);
      } catch {
        // almacenamiento bloqueado
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Tras recargar la página el audio vuelve a estar bloqueado: se reactiva con el primer toque
  useEffect(() => {
    if (!alertsEnabled) return;
    const resume = () => {
      void unlockAlarm();
    };
    window.addEventListener("pointerdown", resume);
    window.addEventListener("keydown", resume);
    return () => {
      window.removeEventListener("pointerdown", resume);
      window.removeEventListener("keydown", resume);
    };
  }, [alertsEnabled]);

  const handleOrders = useCallback(
    (rows: OrderRow[]) => {
      const list = rows.map(mapOrder);
      const fresh = list.filter((o) => !knownIds.current.has(o.id));
      list.forEach((o) => knownIds.current.add(o.id));
      setUnseen(list);
      if (fresh.length > 0) {
        void refreshOrders();
        const first = fresh[0];
        void showSystemNotification(
          `${t.alert.newOrder} ${first.orderCode}`,
          `${first.customerName} · ${formatPrice(first.total)} — ${t.alert.notificationBody}`,
          `order-${first.id}`,
        );
      }
    },
    [refreshOrders, t],
  );

  // Suscripción en tiempo real
  useEffect(() => {
    if (!isOwner) return;
    const offStatus = onRealtimeStatus(setConnected);
    const unsubscribe = subscribe<{ orders: OrderRow[] }>(
      `subscription OwnerUnseenOrders { ${UNSEEN_QUERY} }`,
      {},
      (data) => handleOrders(data.orders),
    );
    return () => {
      offStatus();
      unsubscribe();
    };
  }, [isOwner, handleOrders]);

  // Respaldo: sondeo periódico y al volver a la pestaña / recuperar red
  useEffect(() => {
    if (!isOwner) return;
    const nhost = getNhost();
    if (!nhost) return;
    let cancelled = false;
    const poll = async () => {
      try {
        const res = await nhost.graphql.request<{ orders: OrderRow[] }>({
          query: `query OwnerUnseenOrdersPoll { ${UNSEEN_QUERY} }`,
        });
        if (!cancelled && res.body.data) handleOrders(res.body.data.orders);
      } catch {
        // sin red: se reintentará
      }
    };
    void poll();
    const id = window.setInterval(poll, POLL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") void poll();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", poll);
    return () => {
      cancelled = true;
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", poll);
    };
  }, [isOwner, handleOrders]);

  const ringing = isOwner && unseen.length > 0;

  // Sirena + vibración en bucle mientras haya pedidos sin atender
  useEffect(() => {
    if (!ringing || !alertsEnabled) return;
    const ring = () => {
      playSiren();
      vibrateAlarm();
    };
    ring();
    const id = window.setInterval(ring, SIREN_EVERY_MS);
    return () => window.clearInterval(id);
  }, [ringing, alertsEnabled]);

  // Título de la pestaña parpadeando
  useEffect(() => {
    if (!ringing) return;
    const original = document.title;
    let on = false;
    const id = window.setInterval(() => {
      on = !on;
      document.title = on ? `🔔 ${t.alert.newOrder} (${unseen.length})` : original;
    }, 1000);
    return () => {
      window.clearInterval(id);
      document.title = original;
    };
  }, [ringing, unseen.length, t.alert.newOrder]);

  // Mantener la pantalla encendida mientras los avisos están activos
  useEffect(() => {
    if (!isOwner || !alertsEnabled) return;
    let lock: { release: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: "screen") => Promise<{ release: () => Promise<void> }> };
    };
    const acquire = async () => {
      try {
        if (document.visibilityState === "visible" && nav.wakeLock) {
          lock = await nav.wakeLock.request("screen");
        }
      } catch {
        // no soportado o denegado
      }
    };
    void acquire();
    document.addEventListener("visibilitychange", acquire);
    return () => {
      document.removeEventListener("visibilitychange", acquire);
      void lock?.release().catch(() => {});
    };
  }, [isOwner, alertsEnabled]);

  const enableAlerts = async () => {
    await unlockAlarm();
    await requestNotificationPermission();
    setAlertsEnabled(true);
    try {
      window.localStorage.setItem(ALERTS_KEY, "on");
    } catch {
      // ignore
    }
    playSiren(0.2);
  };

  const resolve = async (order: Order, action: "accept" | "later") => {
    setBusy(true);
    try {
      if (action === "accept") await updateOrderStatus(order.id, "preparing");
      else await markOrderSeen(order.id);
      setUnseen((prev) => prev.filter((o) => o.id !== order.id));
      await refreshOrders();
    } catch {
      // Si falla, el aviso sigue visible para no perder el pedido
    } finally {
      setBusy(false);
    }
  };

  if (!isOwner) return null;

  const current = unseen[0];

  return (
    <>
      {/* Panel flotante de estado de avisos */}
      <div
        data-tour="alerts"
        className="no-print fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 flex max-w-[calc(100vw-6rem)] flex-wrap items-center gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs shadow-xl"
      >
        <span
          className={`inline-flex items-center gap-1 font-semibold ${connected ? "text-emerald-500" : "text-amber-500"}`}
          role="status"
        >
          {connected ? <Wifi className="h-3.5 w-3.5" aria-hidden="true" /> : <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />}
          {connected ? t.alert.live : t.alert.reconnecting}
        </span>
        {alertsEnabled && isAlarmUnlocked() ? (
          <button
            type="button"
            onClick={() => playSiren(0.25)}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2 py-1 font-semibold text-[var(--fg-secondary)] hover:border-[var(--accent-ember)]"
          >
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            {t.alert.testSound}
          </button>
        ) : (
          <button
            type="button"
            onClick={enableAlerts}
            className="inline-flex animate-pulse items-center gap-1 rounded-lg bg-[var(--accent-ember)] px-2.5 py-1 font-bold text-white motion-reduce:animate-none"
            title={t.alert.enableBody}
          >
            <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
            {t.alert.enableButton}
          </button>
        )}
      </div>

      {/* Aviso a pantalla completa */}
      {current && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="new-order-title"
          aria-describedby="new-order-desc"
          className="new-order-flash no-print fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]"
        >
          <div className="w-full max-w-lg rounded-3xl border-4 border-white bg-[var(--bg-elevated)] p-6 text-center shadow-2xl">
            <BellRing className="new-order-bell mx-auto h-16 w-16 text-[var(--accent-ember)]" aria-hidden="true" />
            <h2 id="new-order-title" className="mt-2 font-display text-4xl font-extrabold tracking-tight text-[var(--accent-ember)] sm:text-5xl">
              {t.alert.newOrder}
            </h2>
            <p className="mt-1 font-mono text-5xl font-extrabold text-[var(--fg-primary)] tabular-nums">
              {current.orderCode}
            </p>
            {unseen.length > 1 && (
              <p className="mt-2 inline-block rounded-full bg-red-600 px-3 py-1 text-sm font-bold text-white">
                +{unseen.length - 1} {t.alert.newOrders}
              </p>
            )}

            <div id="new-order-desc" className="mt-4 space-y-2 text-left">
              <p className="text-sm text-[var(--fg-secondary)]">
                <strong className="text-[var(--fg-primary)]">{t.alert.customer}:</strong> {current.customerName}
                {current.customerPhone ? ` · ${current.customerPhone}` : ""}
              </p>
              <p className="text-sm text-[var(--fg-secondary)]">
                <strong className="text-[var(--fg-primary)]">{t.alert.pickup}:</strong>{" "}
                {current.pickupType === "takeaway" ? t.orders.pickupTakeaway : t.orders.pickupBar} ·{" "}
                {current.paymentMethod === "card" ? t.orders.paymentCard : t.orders.paymentCash}
              </p>
              <ul className="max-h-48 space-y-1 overflow-y-auto rounded-xl bg-[var(--bg-surface)] p-3 text-sm">
                {current.items.map((it, i) => (
                  <li key={`${current.id}-${i}`}>
                    <span className="font-bold">{it.quantity}×</span>{" "}
                    {it.productNumber ? `Nº${it.productNumber} ` : ""}
                    {it.name}
                    {it.removedIngredients.length > 0 && (
                      <span className="block text-xs font-semibold text-red-500">
                        {t.cart.without}: {it.removedIngredients.map((r) => translateIngredient(r, locale)).join(", ")}
                      </span>
                    )}
                    {it.notes && <span className="block text-xs italic text-[var(--fg-muted)]">“{it.notes}”</span>}
                  </li>
                ))}
              </ul>
              {current.notes && (
                <p className="rounded-lg bg-[var(--bg-surface)] px-3 py-2 text-xs italic text-[var(--fg-secondary)]">{current.notes}</p>
              )}
              <p className="text-right font-mono text-2xl font-extrabold text-[var(--fg-primary)] tabular-nums">
                {t.alert.total}: {formatPrice(current.total)}
              </p>
            </div>

            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                autoFocus
                disabled={busy}
                onClick={() => resolve(current, "accept")}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-4 text-base font-extrabold text-white shadow-lg hover:bg-emerald-700 disabled:opacity-60"
              >
                <ChefHat className="h-5 w-5" aria-hidden="true" />
                {t.alert.accept}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => resolve(current, "later")}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[var(--border-strong)] px-4 py-4 text-sm font-bold text-[var(--fg-primary)] hover:border-[var(--accent-ember)] disabled:opacity-60"
              >
                <Eye className="h-5 w-5" aria-hidden="true" />
                {t.alert.later}
              </button>
            </div>
            {!alertsEnabled && (
              <button
                type="button"
                onClick={enableAlerts}
                className="mt-3 text-xs font-semibold text-[var(--accent-ember)] underline"
              >
                {t.alert.enableButton}
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
