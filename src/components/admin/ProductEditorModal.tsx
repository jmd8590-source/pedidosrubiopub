"use client";

import React, { useState } from "react";
import { Plus, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { AllergenIcon } from "@/components/BrandArt";
import { ALLERGEN_ORDER, CATEGORY_ORDER } from "@/i18n/translations";
import type { AllergenId, CategoryId, Product } from "@/types/menu";

export function ProductEditorModal({
  initialProduct,
  onClose,
  onSave,
}: {
  initialProduct: Product | null;
  onClose: () => void;
  onSave: (payload: Omit<Product, "id">, existingId?: string) => Promise<void>;
}) {
  const { t } = useApp();

  const [number, setNumber] = useState<string>(
    initialProduct?.number ? String(initialProduct.number) : ""
  );
  const [category, setCategory] = useState<CategoryId>(
    initialProduct?.category || "montados"
  );
  const [price, setPrice] = useState<string>(
    initialProduct ? String(initialProduct.price) : "3.5"
  );
  const [nameEs, setNameEs] = useState(initialProduct?.name.es || "");
  const [nameEn, setNameEn] = useState(initialProduct?.name.en || "");
  const [namePt, setNamePt] = useState(initialProduct?.name.pt || "");
  const [descEs, setDescEs] = useState(initialProduct?.description?.es || "");
  const [ingredients, setIngredients] = useState<string[]>(
    initialProduct?.ingredients || []
  );
  const [newIngredient, setNewIngredient] = useState("");
  const [allergens, setAllergens] = useState<AllergenId[]>(
    initialProduct?.allergens || ["gluten"]
  );
  const [inStock, setInStock] = useState(initialProduct?.inStock ?? true);
  const [isNew, setIsNew] = useState(initialProduct?.isNew ?? false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddIngredient = () => {
    const clean = newIngredient.trim();
    if (!clean) return;
    if (!ingredients.includes(clean)) {
      setIngredients((prev) => [...prev, clean]);
    }
    setNewIngredient("");
  };

  const handleRemoveIngredient = (ing: string) => {
    setIngredients((prev) => prev.filter((i) => i !== ing));
  };

  const toggleAllergen = (alg: AllergenId) => {
    setAllergens((prev) =>
      prev.includes(alg) ? prev.filter((a) => a !== alg) : [...prev, alg]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedPrice = Number(price.replace(",", "."));
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setError("Precio inválido");
      return;
    }
    if (ingredients.length === 0) {
      setError("Añade al menos un ingrediente");
      return;
    }

    setSaving(true);
    try {
      const payload: Omit<Product, "id"> = {
        number: number.trim() ? Number(number) : null,
        category,
        price: Number(parsedPrice.toFixed(2)),
        name: {
          es: nameEs.trim(),
          en: nameEn.trim() || nameEs.trim(),
          pt: namePt.trim() || nameEs.trim(),
        },
        description: descEs.trim()
          ? {
              es: descEs.trim(),
              en: descEs.trim(),
              pt: descEs.trim(),
            }
          : undefined,
        ingredients,
        allergens,
        inStock,
        isNew,
        sortOrder: initialProduct?.sortOrder ?? 99,
      };
      await onSave(payload, initialProduct?.id);
      onClose();
    } catch {
      setError(t.auth.errorGeneric);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={
        initialProduct
          ? t.admin.products.editProduct
          : t.admin.products.addProduct
      }
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
          <h2 className="font-display text-xl font-bold text-[var(--fg-primary)]">
            {initialProduct
              ? t.admin.products.editProduct
              : t.admin.products.addProduct}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.customizeModal.close}
            className="rounded-lg p-1.5 text-[var(--fg-muted)] hover:bg-[var(--bg-surface)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--fg-secondary)]">
                {t.admin.products.numberLabel}
              </label>
              <input
                type="number"
                min={1}
                max={999}
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-sm text-[var(--fg-primary)]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--fg-secondary)]">
                {t.admin.products.categoryLabel}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryId)}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--fg-primary)]"
              >
                {CATEGORY_ORDER.map((cat) => (
                  <option key={cat} value={cat}>
                    {t.categories[cat].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--fg-secondary)]">
                {t.admin.products.priceLabel} *
              </label>
              <input
                type="number"
                step="0.10"
                min="0.10"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-sm text-[var(--fg-primary)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--fg-secondary)]">
                {t.admin.products.nameEs} *
              </label>
              <input
                type="text"
                required
                value={nameEs}
                onChange={(e) => setNameEs(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--fg-primary)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--fg-secondary)]">
                {t.admin.products.nameEn}
              </label>
              <input
                type="text"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--fg-primary)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--fg-secondary)]">
                {t.admin.products.namePt}
              </label>
              <input
                type="text"
                value={namePt}
                onChange={(e) => setNamePt(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--fg-primary)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--fg-secondary)]">
              {t.admin.products.descEs}
            </label>
            <input
              type="text"
              value={descEs}
              onChange={(e) => setDescEs(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--fg-primary)]"
            />
          </div>

          {/* Dynamic Ingredients Editor */}
          <div>
            <label className="block text-xs font-semibold text-[var(--fg-secondary)]">
              {t.admin.products.ingredientsLabel} *
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                type="text"
                value={newIngredient}
                onChange={(e) => setNewIngredient(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddIngredient();
                  }
                }}
                placeholder={t.admin.products.addIngredientPlaceholder}
                className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--fg-primary)]"
              />
              <button
                type="button"
                onClick={handleAddIngredient}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--fg-primary)] hover:border-[var(--accent-ember)]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {t.admin.products.addIngredientBtn}
              </button>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {ingredients.map((ing) => (
                <span
                  key={ing}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] py-1 pl-3 pr-2 text-xs font-medium text-[var(--fg-primary)]"
                >
                  {ing}
                  <button
                    type="button"
                    onClick={() => handleRemoveIngredient(ing)}
                    aria-label={`Eliminar ${ing}`}
                    className="rounded-full p-0.5 text-[var(--fg-muted)] hover:bg-red-500/20 hover:text-red-500"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Allergens */}
          <div>
            <span className="block text-xs font-semibold text-[var(--fg-secondary)]">
              {t.admin.products.allergensLabel}
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {ALLERGEN_ORDER.map((alg) => {
                const active = allergens.includes(alg);
                return (
                  <button
                    key={alg}
                    type="button"
                    onClick={() => toggleAllergen(alg)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 rounded-full border py-1 pl-1.5 pr-3 text-xs font-medium transition-all ${
                      active
                        ? "border-[var(--accent-ember)] bg-[var(--accent-ember)]/15 text-[var(--fg-primary)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--fg-muted)]"
                    }`}
                  >
                    <AllergenIcon
                      allergen={alg}
                      size={18}
                      title={t.allergens[alg].label}
                    />
                    {t.allergens[alg].short}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stock & Novelty checkboxes */}
          <div className="flex flex-wrap gap-6 pt-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[var(--fg-primary)]">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => setInStock(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent-ember)]"
              />
              {t.admin.products.inStockLabel}
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[var(--fg-primary)]">
              <input
                type="checkbox"
                checked={isNew}
                onChange={(e) => setIsNew(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent-gold)]"
              />
              {t.admin.products.isNewLabel}
            </label>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-red-500">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-[var(--border-subtle)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--border-strong)] px-4 py-2 text-xs font-semibold text-[var(--fg-primary)]"
            >
              {t.admin.products.cancel}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[var(--accent-ember)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-ember-hover)] disabled:opacity-60"
            >
              {t.admin.products.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
