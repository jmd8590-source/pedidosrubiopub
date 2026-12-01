"use client";

import React, { useMemo, useState } from "react";
import { Download, Euro, PackageCheck, Receipt, TrendingUp } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { formatPrice } from "@/i18n/translations";

function getMonthKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function BillingPanel() {
  const { locale, t, orders, products } = useApp();

  const currentMonthKey = getMonthKey(new Date());
  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey);

  // Last 6 months keys
  const last6Months = useMemo(() => {
    const now = new Date();
    const list: { key: string; label: string }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      list.push({
        key: getMonthKey(d),
        label: d.toLocaleDateString(locale, { month: "short", year: "2-digit" }),
      });
    }
    return list;
  }, [locale]);

  const validOrders = useMemo(
    () => orders.filter((o) => o.status !== "cancelled"),
    [orders]
  );

  const monthOrders = useMemo(
    () =>
      validOrders.filter(
        (o) => getMonthKey(new Date(o.createdAt)) === selectedMonth
      ),
    [validOrders, selectedMonth]
  );

  const monthlyRevenue = useMemo(
    () => Number(monthOrders.reduce((acc, o) => acc + o.total, 0).toFixed(2)),
    [monthOrders]
  );

  const avgTicket =
    monthOrders.length > 0 ? monthlyRevenue / monthOrders.length : 0;

  const inStockCount = useMemo(
    () => products.filter((p) => p.inStock).length,
    [products]
  );

  const chartData = useMemo(() => {
    return last6Months.map((m) => {
      const total = validOrders
        .filter((o) => getMonthKey(new Date(o.createdAt)) === m.key)
        .reduce((sum, o) => sum + o.total, 0);
      return { ...m, total: Number(total.toFixed(2)) };
    });
  }, [last6Months, validOrders]);

  const maxChartVal = Math.max(...chartData.map((d) => d.total), 10);

  const topProducts = useMemo(() => {
    const counts = new Map<string, { name: string; qty: number; rev: number }>();
    for (const order of monthOrders) {
      for (const item of order.items) {
        const key = item.productId;
        const prev = counts.get(key) || { name: item.name, qty: 0, rev: 0 };
        prev.qty += item.quantity;
        prev.rev += item.unitPrice * item.quantity;
        counts.set(key, prev);
      }
    }
    return Array.from(counts.values())
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 6);
  }, [monthOrders]);

  const handleExportCsv = () => {
    const escapeCsv = (val: string | number) =>
      `"${String(val).replace(/"/g, '""')}"`;
    const header = [
      "Codigo",
      "Fecha",
      "Cliente",
      "Recogida",
      "Pago",
      "Estado",
      "Total_EUR",
    ];
    const rows = monthOrders.map((o) => [
      escapeCsv(o.orderCode),
      escapeCsv(new Date(o.createdAt).toLocaleString("es-ES")),
      escapeCsv(o.customerName),
      escapeCsv(o.pickupType),
      escapeCsv(o.paymentMethod),
      escapeCsv(o.status),
      o.total.toFixed(2),
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pub-rubio-facturacion-${selectedMonth}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Month filter + CSV */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <label
            htmlFor="billing-month"
            className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]"
          >
            {t.admin.billing.monthFilter}:
          </label>
          <select
            id="billing-month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono text-xs font-semibold text-[var(--fg-primary)]"
          >
            {last6Months
              .slice()
              .reverse()
              .map((m) => (
                <option key={m.key} value={m.key}>
                  {m.label} ({m.key})
                </option>
              ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--fg-primary)] transition-colors hover:border-[var(--accent-ember)] hover:text-[var(--accent-ember)]"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          {t.admin.billing.exportCsv}
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rubio-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-[var(--fg-muted)]">
            <span className="text-xs font-semibold uppercase tracking-wider">
              {t.admin.kpis.monthlyRevenue}
            </span>
            <Euro className="h-4 w-4 text-[var(--accent-ember)]" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono text-3xl font-extrabold text-[var(--fg-primary)] tabular-nums">
            {formatPrice(monthlyRevenue)}
          </p>
        </div>

        <div className="rubio-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-[var(--fg-muted)]">
            <span className="text-xs font-semibold uppercase tracking-wider">
              {t.admin.kpis.monthlyOrders}
            </span>
            <Receipt className="h-4 w-4 text-[var(--accent-gold)]" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono text-3xl font-extrabold text-[var(--fg-primary)] tabular-nums">
            {monthOrders.length}
          </p>
        </div>

        <div className="rubio-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-[var(--fg-muted)]">
            <span className="text-xs font-semibold uppercase tracking-wider">
              {t.admin.kpis.avgTicket}
            </span>
            <TrendingUp className="h-4 w-4 text-emerald-500" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono text-3xl font-extrabold text-[var(--fg-primary)] tabular-nums">
            {formatPrice(avgTicket)}
          </p>
        </div>

        <div className="rubio-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-[var(--fg-muted)]">
            <span className="text-xs font-semibold uppercase tracking-wider">
              {t.admin.kpis.inStockCount}
            </span>
            <PackageCheck className="h-4 w-4 text-[var(--accent-gold)]" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono text-3xl font-extrabold text-[var(--fg-primary)] tabular-nums">
            {inStockCount}
            <span className="text-base font-medium text-[var(--fg-muted)]">
              /{products.length}
            </span>
          </p>
        </div>
      </div>

      {/* Chart + Top Products */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rubio-surface rounded-2xl p-6 lg:col-span-7">
          <h3 className="font-display text-lg font-bold text-[var(--fg-primary)]">
            {t.admin.billing.chartTitle}
          </h3>
          <p className="text-xs text-[var(--fg-muted)]">
            {t.admin.billing.chartSubtitle}
          </p>

          <div className="mt-6 flex h-56 items-end justify-between gap-3 pt-4">
            {chartData.map((d) => {
              const pct = Math.max((d.total / maxChartVal) * 100, d.total > 0 ? 8 : 2);
              const isSelected = d.key === selectedMonth;
              return (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => setSelectedMonth(d.key)}
                  className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
                >
                  <span className="font-mono text-[11px] font-semibold text-[var(--fg-secondary)] tabular-nums">
                    {formatPrice(d.total)}
                  </span>
                  <div className="flex w-full flex-1 items-end justify-center">
                    <div
                      className={`w-full max-w-[48px] rounded-t-xl transition-all duration-300 ${
                        isSelected
                          ? "bg-[var(--accent-ember)] shadow-md"
                          : "bg-[var(--accent-gold)]/55 group-hover:bg-[var(--accent-ember)]/80"
                      }`}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span
                    className={`font-mono text-[11px] uppercase ${
                      isSelected
                        ? "font-bold text-[var(--accent-ember)]"
                        : "text-[var(--fg-muted)]"
                    }`}
                  >
                    {d.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rubio-surface rounded-2xl p-6 lg:col-span-5">
          <h3 className="font-display text-lg font-bold text-[var(--fg-primary)]">
            {t.admin.billing.topProducts}
          </h3>
          {topProducts.length === 0 ? (
            <p className="mt-8 text-center text-xs text-[var(--fg-muted)]">
              {t.admin.billing.noData}
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {topProducts.map((item, idx) => (
                <li
                  key={`${item.name}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--fg-primary)]">
                      {item.name}
                    </p>
                    <p className="font-mono text-[11px] text-[var(--fg-muted)] tabular-nums">
                      {item.qty} {t.admin.billing.unitsSold}
                    </p>
                  </div>
                  <span className="font-mono text-sm font-bold text-[var(--accent-ember)] tabular-nums">
                    {formatPrice(item.rev)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
