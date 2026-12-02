"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  Edit3,
  Lock,
  Package,
  Plus,
  QrCode,
  Receipt,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Navbar } from "@/components/Navbar";
import { AuthModal } from "@/components/AuthModal";
import { CartDrawer } from "@/components/CartDrawer";
import { AccessibilityToolbar } from "@/components/AccessibilityToolbar";
import { CookieBanner } from "@/components/CookieBanner";
import { PwaManager } from "@/components/PwaManager";
import { BillingPanel } from "@/components/admin/BillingPanel";
import { ProductEditorModal } from "@/components/admin/ProductEditorModal";
import { QrPosterA4 } from "@/components/admin/QrPosterA4";
import { AllergenIcon } from "@/components/BrandArt";
import {
  createProduct,
  DataError,
  deleteProduct,
  getDataSourceMode,
  updateOrderStatus,
  updateProduct,
} from "@/lib/dataService";
import { formatPrice } from "@/i18n/translations";
import type { OrderStatus, Product } from "@/types/menu";

type AdminTab = "billing" | "products" | "orders" | "qr";

export default function AdminDashboardPage() {
  const {
    locale,
    t,
    user,
    setAuthOpen,
    products,
    refreshProducts,
    orders,
    refreshOrders,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>("billing");
  const [productSearch, setProductSearch] = useState("");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [creatingProduct, setCreatingProduct] = useState(false);
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    OrderStatus | "all"
  >("all");

  const dataMode = getDataSourceMode();

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.es.toLowerCase().includes(q) ||
        String(p.number || "").includes(q) ||
        p.ingredients.some((i) => i.toLowerCase().includes(q))
    );
  }, [products, productSearch]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === "all") return orders;
    return orders.filter((o) => o.status === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const reportError = (err: unknown) =>
    showToast(err instanceof DataError ? t.errors[err.code] : t.errors.UNKNOWN);

  const handleSaveProduct = async (
    payload: Omit<Product, "id">,
    existingId?: string
  ) => {
    try {
      if (existingId) {
        const current = products.find((p) => p.id === existingId);
        await updateProduct(existingId, payload, current);
        showToast(`✓ ${payload.name[locale]}`);
      } else {
        await createProduct(payload);
        showToast(`+ ${payload.name[locale]}`);
      }
      await refreshProducts();
    } catch (err) {
      reportError(err);
      throw err;
    }
  };

  const handleToggleStock = async (product: Product) => {
    try {
      await updateProduct(product.id, { inStock: !product.inStock }, product);
      await refreshProducts();
      showToast(
        `${product.name[locale]}: ${
          !product.inStock ? t.menu.inStock : t.menu.outOfStock
        }`
      );
    } catch (err) {
      reportError(err);
    }
  };

  const handleToggleNew = async (product: Product) => {
    try {
      await updateProduct(product.id, { isNew: !product.isNew }, product);
      await refreshProducts();
    } catch (err) {
      reportError(err);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (!window.confirm(t.admin.products.confirmDelete)) return;
    try {
      await deleteProduct(product.id);
      await refreshProducts();
      showToast(`− ${product.name[locale]}`);
    } catch (err) {
      reportError(err);
    }
  };

  const handleChangeOrderStatus = async (
    orderId: string,
    status: OrderStatus
  ) => {
    try {
      await updateOrderStatus(orderId, status);
      await refreshOrders();
      showToast(`✓ ${t.orders.status[status]}`);
    } catch (err) {
      reportError(err);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main id="main-content" className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {!user?.isAdmin ? (
          <section className="no-print mx-auto mt-12 max-w-lg rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-8 text-center shadow-xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--bg-surface)] text-[var(--accent-ember)]">
              <Lock className="h-7 w-7" aria-hidden="true" />
            </div>
            <h1 className="mt-5 font-display text-2xl font-bold text-[var(--fg-primary)]">
              {t.admin.lockedTitle}
            </h1>
            <p className="mt-2 text-sm text-[var(--fg-secondary)]">
              {t.admin.lockedSubtitle}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="rounded-xl bg-[var(--accent-ember)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-ember-hover)]"
              >
                {t.nav.signIn}
              </button>
              <Link
                href="/"
                className="rounded-xl border border-[var(--border-strong)] px-5 py-2.5 text-sm font-semibold text-[var(--fg-primary)] hover:border-[var(--accent-ember)]"
              >
                {t.admin.backToStore}
              </Link>
            </div>
          </section>
        ) : (
          <div className="space-y-6">
            {/* Admin Header */}
            <div className="no-print flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-muted)] hover:text-[var(--accent-ember)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.admin.backToStore}
                </Link>
                <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[var(--fg-primary)]">
                  {t.admin.title}
                </h1>
                <p className="mt-1 text-sm text-[var(--fg-secondary)]">
                  {t.admin.subtitle}
                </p>
              </div>

              <span
                className={`inline-flex items-center self-start rounded-full border px-3 py-1 font-mono text-[11px] font-semibold ${
                  dataMode === "nhost"
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-500"
                    : "border-[var(--accent-gold)]/50 bg-[var(--accent-gold)]/10 text-[var(--accent-gold)]"
                }`}
              >
                {dataMode === "nhost"
                  ? t.admin.modeLiveBadge
                  : t.admin.modeLocalBadge}
              </span>
            </div>

            {/* Tabs */}
            <div
              role="tablist"
              data-tour="admin-tabs"
              aria-label={t.admin.title}
              className="no-print flex flex-wrap gap-2"
            >
              {(
                [
                  ["billing", t.admin.tabs.billing, BarChart3],
                  ["products", t.admin.tabs.products, Package],
                  ["orders", t.admin.tabs.orders, Receipt],
                  ["qr", t.admin.tabs.qr, QrCode],
                ] as const
              ).map(([tabKey, label, Icon]) => {
                const active = activeTab === tabKey;
                return (
                  <button
                    key={tabKey}
                    type="button"
                    role="tab"
                    data-tour={`tab-${tabKey}`}
                    aria-selected={active}
                    onClick={() => setActiveTab(tabKey)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all ${
                      active
                        ? "bg-[var(--accent-ember)] text-white shadow-sm"
                        : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)] hover:border-[var(--accent-ember)] hover:text-[var(--fg-primary)]"
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {label}
                  </button>
                );
              })}
            </div>

            {/* TAB 1: Monthly Billing */}
            {activeTab === "billing" && <BillingPanel />}

            {/* TAB 2: Products, Stock, Novelties & Ingredients CRUD */}
            {activeTab === "products" && (
              <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="relative flex-1 max-w-md">
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder={t.menu.searchPlaceholder}
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-4 text-sm text-[var(--fg-primary)]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setCreatingProduct(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-ember)] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[var(--accent-ember-hover)]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    {t.admin.products.addProduct}
                  </button>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                  <table className="w-full min-w-[780px] text-left text-sm">
                    <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
                      <tr>
                        <th className="px-4 py-3">Nº</th>
                        <th className="px-4 py-3">Plato e ingredientes</th>
                        <th className="px-4 py-3">Alérgenos</th>
                        <th className="px-4 py-3">Precio</th>
                        <th className="px-4 py-3">{t.admin.products.stockToggle}</th>
                        <th className="px-4 py-3">{t.admin.products.noveltyToggle}</th>
                        <th className="px-4 py-3 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {filteredProducts.map((p) => (
                        <tr
                          key={p.id}
                          className="transition-colors hover:bg-[var(--bg-surface)]/60"
                        >
                          <td className="px-4 py-3 font-mono text-xs font-bold text-[var(--accent-gold)]">
                            {p.number ? `Nº${p.number}` : "—"}
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-semibold text-[var(--fg-primary)]">
                              {p.name[locale]}
                            </p>
                            <p className="mt-0.5 text-xs text-[var(--fg-muted)]">
                              {p.ingredients.join(", ")}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex gap-1">
                              {p.allergens.map((alg) => (
                                <AllergenIcon
                                  key={alg}
                                  allergen={alg}
                                  size={18}
                                  title={t.allergens[alg].label}
                                />
                              ))}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-mono font-bold text-[var(--fg-primary)] tabular-nums">
                            {formatPrice(p.price)}
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => handleToggleStock(p)}
                              aria-pressed={p.inStock}
                              className={`rounded-full px-3 py-1 font-mono text-[11px] font-bold transition-colors ${
                                p.inStock
                                  ? "bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500/25"
                                  : "bg-red-500/15 text-red-500 hover:bg-red-500/25"
                              }`}
                            >
                              {p.inStock ? t.menu.inStock : t.menu.outOfStock}
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => handleToggleNew(p)}
                              aria-pressed={p.isNew}
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[11px] font-bold transition-colors ${
                                p.isNew
                                  ? "bg-[var(--accent-gold)] text-white"
                                  : "border border-[var(--border-subtle)] text-[var(--fg-muted)] hover:border-[var(--accent-gold)]"
                              }`}
                            >
                              <Sparkles className="h-3 w-3" aria-hidden="true" />
                              {t.menu.novelty}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingProduct(p)}
                                aria-label={`${t.admin.products.editProduct} ${p.name[locale]}`}
                                className="rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--fg-secondary)] hover:border-[var(--accent-ember)] hover:text-[var(--accent-ember)]"
                              >
                                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(p)}
                                aria-label={`${t.admin.products.deleteProduct} ${p.name[locale]}`}
                                className="rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--fg-secondary)] hover:border-red-500 hover:text-red-500"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 3: Orders Management */}
            {activeTab === "orders" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-bold text-[var(--fg-primary)]">
                    {t.admin.orders.title}
                  </h2>
                  <select
                    value={orderStatusFilter}
                    onChange={(e) =>
                      setOrderStatusFilter(e.target.value as OrderStatus | "all")
                    }
                    className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold text-[var(--fg-primary)]"
                  >
                    <option value="all">{t.admin.orders.allStatuses}</option>
                    <option value="pending">{t.orders.status.pending}</option>
                    <option value="preparing">{t.orders.status.preparing}</option>
                    <option value="ready">{t.orders.status.ready}</option>
                    <option value="completed">{t.orders.status.completed}</option>
                    <option value="cancelled">{t.orders.status.cancelled}</option>
                  </select>
                </div>

                {filteredOrders.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-[var(--border-strong)] p-10 text-center text-sm text-[var(--fg-muted)]">
                    {t.admin.orders.noOrders}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {filteredOrders.map((order) => (
                      <article
                        key={order.id}
                        className="rubio-card rounded-2xl p-5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span className="font-mono text-base font-extrabold text-[var(--accent-ember)]">
                              {order.orderCode}
                            </span>
                            <p className="text-sm font-semibold text-[var(--fg-primary)]">
                              {order.customerName}
                              {order.customerPhone
                                ? ` · ${order.customerPhone}`
                                : ""}
                            </p>
                            <p className="font-mono text-[11px] text-[var(--fg-muted)]">
                              {new Date(order.createdAt).toLocaleString()}
                            </p>
                          </div>

                          <select
                            aria-label={`${t.admin.orders.changeStatus} ${order.orderCode}`}
                            value={order.status}
                            onChange={(e) =>
                              handleChangeOrderStatus(
                                order.id,
                                e.target.value as OrderStatus
                              )
                            }
                            className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--fg-primary)]"
                          >
                            <option value="pending">
                              {t.orders.status.pending}
                            </option>
                            <option value="preparing">
                              {t.orders.status.preparing}
                            </option>
                            <option value="ready">
                              {t.orders.status.ready}
                            </option>
                            <option value="completed">
                              {t.orders.status.completed}
                            </option>
                            <option value="cancelled">
                              {t.orders.status.cancelled}
                            </option>
                          </select>
                        </div>

                        <ul className="mt-3 space-y-1.5 border-t border-[var(--border-subtle)] pt-3 text-xs">
                          {order.items.map((it, idx) => (
                            <li key={`${order.id}-${idx}`}>
                              <div className="flex justify-between font-medium text-[var(--fg-primary)]">
                                <span>
                                  {it.quantity}×{" "}
                                  {it.productNumber
                                    ? `Nº${it.productNumber} `
                                    : ""}
                                  {it.name}
                                </span>
                                <span className="font-mono tabular-nums">
                                  {formatPrice(it.unitPrice * it.quantity)}
                                </span>
                              </div>
                              {it.removedIngredients.length > 0 && (
                                <p className="text-[11px] text-red-500">
                                  {t.cart.without}:{" "}
                                  {it.removedIngredients.join(", ")}
                                </p>
                              )}
                              {it.notes && (
                                <p className="text-[11px] italic text-[var(--fg-muted)]">
                                  “{it.notes}”
                                </p>
                              )}
                            </li>
                          ))}
                        </ul>

                        {order.notes && (
                          <p className="mt-2 rounded-lg bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs italic text-[var(--fg-secondary)]">
                            {order.notes}
                          </p>
                        )}

                        <div className="mt-3 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                          <span className="text-xs text-[var(--fg-muted)]">
                            {order.pickupType === "takeaway"
                              ? t.orders.pickupTakeaway
                              : t.orders.pickupBar}{" "}
                            ·{" "}
                            {order.paymentMethod === "card"
                              ? t.orders.paymentCard
                              : t.orders.paymentCash}
                          </span>
                          <span className="font-mono text-base font-extrabold text-[var(--fg-primary)] tabular-nums">
                            {formatPrice(order.total)}
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: Printable A4 QR Poster */}
            {activeTab === "qr" && <QrPosterA4 />}
          </div>
        )}
      </main>

      {(creatingProduct || editingProduct) && (
        <ProductEditorModal
          initialProduct={editingProduct}
          onClose={() => {
            setCreatingProduct(false);
            setEditingProduct(null);
          }}
          onSave={handleSaveProduct}
        />
      )}

      <CartDrawer />
      <AuthModal />
      <AccessibilityToolbar />
      <CookieBanner />
      <PwaManager />
    </div>
  );
}
