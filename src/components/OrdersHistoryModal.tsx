"use client";

import React from "react";
import { Clock, RotateCcw, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { formatPrice } from "@/i18n/translations";
import type { Order } from "@/types/menu";

const STATUS_STYLE = {
  pending: "bg-amber-500/15 text-amber-500 border-amber-500/30",
  preparing: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  ready: "bg-violet-500/15 text-violet-500 border-violet-500/30",
  completed: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30",
  cancelled: "bg-red-500/15 text-red-500 border-red-500/30",
};

export function OrdersHistoryModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { t, orders, user, products, addToCart, setCartOpen, showToast } =
    useApp();

  if (!open) return null;

  // Hasura ya filtra: cada cliente solo recibe sus propios pedidos.
  const visibleOrders = user ? orders.filter((o) => user.isAdmin || o.userId === user.id) : [];

  const handleRepeat = (order: Order) => {
    let added = 0;
    for (const item of order.items) {
      const prod = products.find((p) => p.id === item.productId && p.inStock);
      if (prod) {
        addToCart(prod, {
          quantity: item.quantity,
          removedIngredients: item.removedIngredients,
          notes: item.notes,
        });
        added += item.quantity;
      }
    }
    if (added > 0) {
      showToast(`+${added} · ${order.orderCode}`);
      onClose();
      setCartOpen(true);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.orders.title}
    >
      <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[var(--fg-primary)]">
              {t.orders.title}
            </h2>
            <p className="mt-1 text-xs text-[var(--fg-secondary)]">
              {t.orders.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.customizeModal.close}
            className="rounded-lg p-1.5 text-[var(--fg-muted)] hover:bg-[var(--bg-surface)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {visibleOrders.length === 0 ? (
            <p className="py-12 text-center text-sm text-[var(--fg-secondary)]">
              {t.orders.empty}
            </p>
          ) : (
            visibleOrders.map((order) => (
              <article
                key={order.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--border-strong)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-[var(--accent-ember)]">
                      {order.orderCode}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_STYLE[order.status]}`}
                    >
                      {t.orders.status[order.status]}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-xs text-[var(--fg-muted)]">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {new Date(order.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <ul className="mt-3 space-y-1 text-xs text-[var(--fg-secondary)]">
                  {order.items.map((it, idx) => (
                    <li key={`${order.id}-${idx}`} className="flex justify-between">
                      <span>
                        <strong className="font-mono text-[var(--fg-primary)]">
                          {it.quantity}×
                        </strong>{" "}
                        {it.productNumber ? `Nº${it.productNumber} ` : ""}
                        {it.name}
                      </span>
                      <span className="font-mono tabular-nums">
                        {formatPrice(it.unitPrice * it.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                  <div className="text-xs text-[var(--fg-muted)]">
                    {order.pickupType === "takeaway"
                      ? t.orders.pickupTakeaway
                      : t.orders.pickupBar}{" "}
                    ·{" "}
                    {order.paymentMethod === "card"
                      ? t.orders.paymentCard
                      : t.orders.paymentCash}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-extrabold text-[var(--fg-primary)] tabular-nums">
                      {formatPrice(order.total)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRepeat(order)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--fg-primary)] transition-colors hover:border-[var(--accent-ember)] hover:text-[var(--accent-ember)]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.orders.repeatOrder}
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
