"use client";

import React, { useState } from "react";
import { Check, Minus, Plus, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { AllergenIcon } from "@/components/BrandArt";
import { formatPrice, translateIngredient } from "@/i18n/translations";
import type { Product } from "@/types/menu";

export function CustomizeProductModal({
  product,
  onClose,
}: {
  product: Product | null;
  onClose: () => void;
}) {
  const { locale, t, addToCart, showToast } = useApp();
  const [removed, setRemoved] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const toggleIngredient = (ing: string) => {
    setRemoved((prev) =>
      prev.includes(ing) ? prev.filter((i) => i !== ing) : [...prev, ing]
    );
  };

  const handleConfirm = () => {
    addToCart(product, {
      quantity,
      removedIngredients: removed,
      notes,
    });
    showToast(`+ ${quantity} × ${product.name[locale]}`);
    onClose();
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.customizeModal.title}
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            {product.number && (
              <span className="inline-block rounded-md bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-xs font-bold text-[var(--accent-gold)]">
                Nº {product.number}
              </span>
            )}
            <h2 className="mt-1 font-display text-xl font-bold text-[var(--fg-primary)]">
              {product.name[locale]}
            </h2>
            <p className="mt-0.5 font-mono text-sm font-bold text-[var(--accent-ember)] tabular-nums">
              {formatPrice(product.price)}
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

        {/* Allergens */}
        {product.allergens.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
              {t.menu.allergensLabel}:
            </span>
            {product.allergens.map((alg) => (
              <span
                key={alg}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-0.5 pl-1 pr-2.5 text-xs text-[var(--fg-secondary)]"
              >
                <AllergenIcon
                  allergen={alg}
                  size={18}
                  title={t.allergens[alg].label}
                />
                {t.allergens[alg].short}
              </span>
            ))}
          </div>
        )}

        {/* Ingredient toggles */}
        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
            {t.customizeModal.removeIngredientsHint}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {product.ingredients.map((ing) => {
              const isRemoved = removed.includes(ing);
              return (
                <button
                  key={ing}
                  type="button"
                  onClick={() => toggleIngredient(ing)}
                  aria-pressed={!isRemoved}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all ${
                    isRemoved
                      ? "border-dashed border-red-500/60 bg-red-500/10 text-red-500 line-through"
                      : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--fg-primary)] hover:border-[var(--accent-ember)]"
                  }`}
                >
                  {!isRemoved && (
                    <Check
                      className="h-3.5 w-3.5 text-[var(--accent-ember)]"
                      aria-hidden="true"
                    />
                  )}
                  {translateIngredient(ing, locale)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Kitchen notes */}
        <div className="mt-5">
          <label
            htmlFor="customize-notes"
            className="block text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]"
          >
            {t.customizeModal.kitchenNotes}
          </label>
          <textarea
            id="customize-notes"
            rows={2}
            maxLength={160}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t.customizeModal.notesPlaceholder}
            className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-sm text-[var(--fg-primary)] placeholder:text-[var(--fg-muted)] focus:border-[var(--accent-ember)]"
          />
        </div>

        {/* Quantity + CTA */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[var(--fg-secondary)]">
              {t.customizeModal.quantity}:
            </span>
            <div className="flex items-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Restar 1"
                className="p-2 text-[var(--fg-primary)] hover:text-[var(--accent-ember)]"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="w-8 text-center font-mono text-sm font-bold tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                aria-label="Sumar 1"
                className="p-2 text-[var(--fg-primary)] hover:text-[var(--accent-ember)]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 sm:flex-none rounded-xl bg-[var(--accent-ember)] px-6 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[var(--accent-ember-hover)]"
          >
            {t.customizeModal.addToOrder} ·{" "}
            <span className="font-mono tabular-nums">
              {formatPrice(product.price * quantity)}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
