"use client";

import { useEffect, useRef } from "react";
import { useApp } from "@/context/AppContext";
import { showSystemNotification, vibrateAlarm } from "@/lib/alarm";
import { getDataSourceMode } from "@/lib/dataService";
import { subscribe } from "@/lib/realtime";
import { fillTemplate } from "@/i18n/extra";
import type { OrderStatus } from "@/types/menu";

/** Avisa al cliente en tiempo real cuando cambia el estado de sus pedidos. */
export function CustomerOrderWatcher() {
  const { user, t, showToast, refreshOrders } = useApp();
  const active = Boolean(user && !user.isAdmin) && getDataSourceMode() === "nhost";
  const statuses = useRef<Map<string, OrderStatus>>(new Map());

  useEffect(() => {
    if (!active) return;
    statuses.current = new Map();
    let initialized = false;
    const unsubscribe = subscribe<{ orders: { id: string; order_code: string; status: OrderStatus }[] }>(
      `subscription MyOrders { orders(order_by: {created_at: desc}, limit: 10) { id order_code status } }`,
      {},
      (data) => {
        let changed = false;
        for (const o of data.orders) {
          const prev = statuses.current.get(o.id);
          if (initialized && prev && prev !== o.status) {
            changed = true;
            const msg =
              o.status === "ready"
                ? fillTemplate(t.customerLive.readyNow, { code: o.order_code })
                : fillTemplate(t.customerLive.statusChanged, {
                    code: o.order_code,
                    status: t.orders.status[o.status],
                  });
            showToast(msg);
            if (o.status === "ready") {
              vibrateAlarm();
              void showSystemNotification("Pub Rubio", msg, `ready-${o.id}`);
            }
          }
          if (initialized && !prev) changed = true;
          statuses.current.set(o.id, o.status);
        }
        initialized = true;
        if (changed) void refreshOrders();
      },
    );
    return unsubscribe;
  }, [active, t, showToast, refreshOrders]);

  return null;
}
