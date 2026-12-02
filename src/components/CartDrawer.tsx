"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  Banknote,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { createOrder, DataError } from "@/lib/dataService";
import { formatPrice, translateIngredient } from "@/i18n/translations";
import type { Order, PaymentMethod, PickupType } from "@/types/menu";

export function CartDrawer() {
  const {
    locale,
    t,
    cart,
    cartTotal,
    cartOpen,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    user,
    setAuthOpen,
    refreshOrders,
    showToast,
  } = useApp();

  const [customerName, setCustomerName] = useState(user?.name || "");
  const [customerPhone, setCustomerPhone] = useState("");
  const [pickupType, setPickupType] = useState<PickupType>("bar");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  if (!cartOpen) return null;

  const effectiveName = customerName || user?.name || "";

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!user) {
      setAuthOpen(true);
      return;
    }
    if (effectiveName.trim().length < 2) {
      setError(t.cart.customerNamePlaceholder);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const order = await createOrder({
        customerName: effectiveName.trim(),
        customerPhone: customerPhone.trim() || undefined,
        pickupType,
        paymentMethod,
        notes: notes.trim() || undefined,
        items: cart.map((item) => ({
          productId: item.productId,
          productNumber: item.productNumber,
          name: item.productName.es,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
          removedIngredients: item.removedIngredients,
          notes: item.notes,
        })),
      });
      clearCart();
      await refreshOrders();
      setCompletedOrder(order);
      showToast(`${t.cart.orderSuccessTitle} ${order.orderCode}`);
    } catch (err) {
      setError(err instanceof DataError ? t.errors[err.code] : t.errors.UNKNOWN);
      if (err instanceof DataError && err.code === "LOGIN_REQUIRED") setAuthOpen(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={t.cart.title}
    >
      <div className="flex h-[100dvh] w-full max-w-md flex-col pb-[env(safe-area-inset-bottom)] border-l border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[var(--accent-ember)]" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-[var(--fg-primary)]">
              {t.cart.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setCompletedOrder(null);
              setCartOpen(false);
            }}
            aria-label={t.customizeModal.close}
            className="rounded-lg p-1.5 text-[var(--fg-muted)] hover:bg-[var(--bg-surface)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {completedOrder ? (
            <div className="flex flex-col items-center py-8 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
                <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold text-[var(--fg-primary)]">
                {t.cart.orderSuccessTitle}
              </h3>
              <p className="mt-2 max-w-xs text-sm text-[var(--fg-secondary)]">
                {t.cart.orderSuccessSubtitle}
              </p>
              <div className="mt-6 w-full rounded-2xl border border-dashed border-[var(--accent-gold)] bg-[var(--bg-surface)] p-5">
                <span className="block font-mono text-xs uppercase tracking-widest text-[var(--fg-muted)]">
                  {t.cart.orderCodeLabel}
                </span>
                <span className="mt-1 block font-mono text-4xl font-extrabold tracking-wider text-[var(--accent-ember)] tabular-nums">
                  {completedOrder.orderCode}
                </span>
                <span className="mt-2 block font-mono text-sm font-semibold text-[var(--fg-primary)] tabular-nums">
                  {formatPrice(completedOrder.total)} ·{" "}
                  {completedOrder.paymentMethod === "card"
                    ? t.cart.paymentCard
                    : t.cart.paymentCash}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCompletedOrder(null);
                  setCartOpen(false);
                }}
                className="mt-6 w-full rounded-xl bg-[var(--accent-ember)] py-3 text-sm font-semibold text-white hover:bg-[var(--accent-ember-hover)]"
              >
                {t.cart.newOrder}
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <ShoppingBag
                className="h-12 w-12 text-[var(--fg-muted)] opacity-40"
                aria-hidden="true"
              />
              <p className="mt-4 font-display text-lg font-bold text-[var(--fg-primary)]">
                {t.cart.emptyTitle}
              </p>
              <p className="mt-1 text-sm text-[var(--fg-secondary)]">
                {t.cart.emptySubtitle}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Items */}
              <ul className="space-y-3">
                {cart.map((item) => (
                  <li
                    key={item.cartItemId}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[var(--fg-primary)]">
                          {item.productNumber ? (
                            <span className="mr-1.5 font-mono text-xs text-[var(--accent-gold)]">
                              Nº{item.productNumber}
                            </span>
                          ) : null}
                          {item.productName[locale]}
                        </p>
                        {item.removedIngredients.length > 0 && (
                          <p className="mt-1 text-xs text-red-500">
                            {t.cart.without}:{" "}
                            {item.removedIngredients
                              .map((i) => translateIngredient(i, locale))
                              .join(", ")}
                          </p>
                        )}
                        {item.notes && (
                          <p className="mt-0.5 text-xs italic text-[var(--fg-muted)]">
                            “{item.notes}”
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.cartItemId)}
                        aria-label={`${t.admin.products.deleteProduct}: ${item.productName[locale]}`}
                        className="rounded-lg p-1 text-[var(--fg-muted)] hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.cartItemId, -1)}
                          aria-label={`− ${item.productName[locale]}`}
                          className="p-1.5 text-[var(--fg-primary)] hover:text-[var(--accent-ember)]"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="w-7 text-center font-mono text-xs font-bold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.cartItemId, 1)}
                          aria-label={`+ ${item.productName[locale]}`}
                          className="p-1.5 text-[var(--fg-primary)] hover:text-[var(--accent-ember)]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <span className="font-mono text-sm font-bold text-[var(--fg-primary)] tabular-nums">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Guest notice */}
              {!user && (
                <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs">
                  <span className="text-[var(--fg-secondary)]">
                    {t.cart.guestNote}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAuthOpen(true)}
                    className="font-semibold text-[var(--accent-ember)] hover:underline"
                  >
                    {t.cart.loginForHistory}
                  </button>
                </div>
              )}

              {/* Checkout form */}
              <form
                id="checkout-form"
                onSubmit={handleSubmitOrder}
                className="space-y-4 border-t border-[var(--border-subtle)] pt-4"
              >
                <div>
                  <label
                    htmlFor="order-name"
                    className="block text-xs font-semibold text-[var(--fg-secondary)]"
                  >
                    {t.cart.customerName} *
                  </label>
                  <input
                    id="order-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={effectiveName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={t.cart.customerNamePlaceholder}
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--fg-primary)] focus:border-[var(--accent-ember)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="order-phone"
                    className="block text-xs font-semibold text-[var(--fg-secondary)]"
                  >
                    {t.cart.customerPhone}
                  </label>
                  <input
                    id="order-phone"
                    type="tel"
                    maxLength={25}
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder={t.cart.customerPhonePlaceholder}
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--fg-primary)] focus:border-[var(--accent-ember)]"
                  />
                </div>

                {/* Pickup type */}
                <div>
                  <span className="block text-xs font-semibold text-[var(--fg-secondary)]">
                    {t.cart.pickupType}
                  </span>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    {(
                      [
                        ["bar", t.cart.pickupBar],
                        ["takeaway", t.cart.pickupTakeaway],
                      ] as const
                    ).map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setPickupType(val)}
                        aria-pressed={pickupType === val}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                          pickupType === val
                            ? "border-[var(--accent-ember)] bg-[var(--accent-ember)]/15 text-[var(--accent-ember)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--fg-secondary)]"
                        }`}
                      >
                        <Store className="h-3.5 w-3.5" aria-hidden="true" />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Payment method at pickup */}
                <div>
                  <span className="block text-xs font-semibold text-[var(--fg-secondary)]">
                    {t.cart.paymentMethod}
                  </span>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("card")}
                      aria-pressed={paymentMethod === "card"}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                        paymentMethod === "card"
                          ? "border-[var(--accent-ember)] bg-[var(--accent-ember)]/15 text-[var(--accent-ember)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--fg-secondary)]"
                      }`}
                    >
                      <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.cart.paymentCard}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("cash")}
                      aria-pressed={paymentMethod === "cash"}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                        paymentMethod === "cash"
                          ? "border-[var(--accent-ember)] bg-[var(--accent-ember)]/15 text-[var(--accent-ember)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--fg-secondary)]"
                      }`}
                    >
                      <Banknote className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.cart.paymentCash}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="order-notes"
                    className="block text-xs font-semibold text-[var(--fg-secondary)]"
                  >
                    {t.cart.orderNotes}
                  </label>
                  <textarea
                    id="order-notes"
                    rows={2}
                    maxLength={250}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={t.cart.orderNotesPlaceholder}
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-sm text-[var(--fg-primary)] focus:border-[var(--accent-ember)]"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-red-500">
                    {error}
                  </p>
                )}
              </form>
            </div>
          )}
        </div>

        {/* Footer total + confirm */}
        {!completedOrder && cart.length > 0 && (
          <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="block text-xs font-semibold text-[var(--fg-secondary)]">
                  {t.cart.subtotal}
                </span>
                <span className="text-[11px] text-[var(--fg-muted)]">
                  {t.cart.payAtPickup}
                </span>
              </div>
              <span className="font-mono text-2xl font-extrabold text-[var(--fg-primary)] tabular-nums">
                {formatPrice(cartTotal)}
              </span>
            </div>
            {user ? (
              <button
                type="submit"
                form="checkout-form"
                disabled={submitting}
                className="mt-3 w-full rounded-xl bg-[var(--accent-ember)] py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-[var(--accent-ember-hover)] disabled:opacity-60"
              >
                {submitting ? t.cart.placingOrder : t.cart.confirmOrder}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="mt-3 w-full rounded-xl bg-[var(--accent-ember)] py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-[var(--accent-ember-hover)]"
              >
                {t.cartx.loginToOrder}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
