"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowDownRight,
  Filter,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  AllergenIcon,
  ChalkboardMenuIllustration,
} from "@/components/BrandArt";
import { CustomizeProductModal } from "@/components/CustomizeProductModal";
import {
  ALLERGEN_ORDER,
  CATEGORY_ORDER,
  formatPrice,
  translateIngredient,
} from "@/i18n/translations";
import type { AllergenId, CategoryId, Product } from "@/types/menu";

export function MenuCatalog({
  onOpenHistory,
}: {
  onOpenHistory: () => void;
}) {
  const { locale, t, products, loadingProducts, addToCart, showToast } =
    useApp();

  const [selectedCategory, setSelectedCategory] = useState<CategoryId | "all">(
    "all"
  );
  const [search, setSearch] = useState("");
  const [onlyNew, setOnlyNew] = useState(false);
  const [excludedAllergens, setExcludedAllergens] = useState<AllergenId[]>([]);
  const [customizingProduct, setCustomizingProduct] = useState<Product | null>(
    null
  );

  const toggleAllergenExclusion = (alg: AllergenId) => {
    setExcludedAllergens((prev) =>
      prev.includes(alg) ? prev.filter((a) => a !== alg) : [...prev, alg]
    );
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== "all" && p.category !== selectedCategory) {
        return false;
      }
      if (onlyNew && !p.isNew) return false;
      if (
        excludedAllergens.length > 0 &&
        excludedAllergens.some((alg) => p.allergens.includes(alg))
      ) {
        return false;
      }
      if (!q) return true;
      const numMatch = p.number ? String(p.number).includes(q) || `nº${p.number}`.includes(q) : false;
      const nameMatch =
        p.name.es.toLowerCase().includes(q) ||
        p.name.en.toLowerCase().includes(q) ||
        p.name.pt.toLowerCase().includes(q);
      const ingMatch = p.ingredients.some((i) => i.toLowerCase().includes(q));
      return numMatch || nameMatch || ingMatch;
    });
  }, [products, selectedCategory, onlyNew, excludedAllergens, search]);

  const groupedByCategory = useMemo(() => {
    const cats =
      selectedCategory === "all" ? CATEGORY_ORDER : [selectedCategory];
    return cats
      .map((cat) => ({
        category: cat,
        items: filteredProducts.filter((p) => p.category === cat),
      }))
      .filter((g) => g.items.length > 0);
  }, [filteredProducts, selectedCategory]);

  const hasActiveFilters =
    selectedCategory !== "all" ||
    search.trim().length > 0 ||
    onlyNew ||
    excludedAllergens.length > 0;

  return (
    <main id="main-content" className="relative z-10 flex-1">
      {/* Asymmetric Editorial Hero */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/55">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-14 lg:px-8">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--accent-gold)]">
              <span>{t.brand.since}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[var(--fg-secondary)]">
                {t.brand.selfService}
              </span>
            </div>

            <h1 className="mt-5 font-display text-4xl font-extrabold tracking-[-0.03em] leading-[1.02] text-[var(--fg-primary)] sm:text-5xl lg:text-6xl">
              {t.brand.heroTitleLine1}
              <br />
              <span className="italic text-[var(--accent-ember)]">
                {t.brand.heroTitleLine2}
              </span>
            </h1>

            <p className="mt-5 max-w-[58ch] text-base leading-relaxed text-[var(--fg-secondary)]">
              {t.brand.heroSubtitle}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#carta-section"
                className="group inline-flex items-center gap-2 rounded-xl bg-[var(--accent-ember)] px-6 py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-[var(--accent-ember-hover)] hover:shadow-lg"
              >
                {t.brand.exploreMenu}
                <ArrowDownRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
              <button
                type="button"
                onClick={onOpenHistory}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 py-3 text-sm font-semibold text-[var(--fg-primary)] transition-colors hover:border-[var(--accent-ember)] hover:text-[var(--accent-ember)]"
              >
                {t.brand.myOrders}
              </button>
            </div>
          </div>

          {/* Right bespoke engraving specification card */}
          <div className="lg:col-span-5">
            <div className="rubio-surface rounded-2xl p-5 shadow-lg">
              <ChalkboardMenuIllustration className="w-full text-[var(--fg-primary)]" />
              <div className="mt-4 grid grid-cols-3 divide-x divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] pt-4 text-center">
                <div>
                  <span className="block font-mono text-lg font-bold text-[var(--fg-primary)] tabular-nums">
                    {products.filter((p) => p.inStock).length}
                  </span>
                  <span className="text-[11px] text-[var(--fg-muted)]">
                    {t.menu.inStock}
                  </span>
                </div>
                <div>
                  <span className="block font-mono text-lg font-bold text-[var(--accent-gold)] tabular-nums">
                    5
                  </span>
                  <span className="text-[11px] text-[var(--fg-muted)]">
                    {t.menu.allergensLabel}
                  </span>
                </div>
                <div>
                  <span className="block font-mono text-lg font-bold text-[var(--accent-ember)] tabular-nums">
                    1987
                  </span>
                  <span className="text-[11px] text-[var(--fg-muted)]">
                    Pub Rubio
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filters & Allergen Exclusion Bar */}
      <section
        id="carta-section"
        aria-label={t.nav.menu}
        className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
      >
        <div className="rubio-surface rounded-2xl p-4 sm:p-5" data-tour="filters">
          {/* Row 1: Search + Novelty toggle */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.menu.searchPlaceholder}
                aria-label={t.menu.searchPlaceholder}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-4 text-sm text-[var(--fg-primary)] placeholder:text-[var(--fg-muted)] transition-colors focus:border-[var(--accent-ember)]"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setOnlyNew((v) => !v)}
                aria-pressed={onlyNew}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-all ${
                  onlyNew
                    ? "border-[var(--accent-gold)] bg-[var(--accent-gold)] text-white"
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--fg-primary)] hover:border-[var(--accent-gold)]"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {t.menu.onlyNew}
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("all");
                    setSearch("");
                    setOnlyNew(false);
                    setExcludedAllergens([]);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] px-3 py-2.5 text-xs font-medium text-[var(--fg-secondary)] hover:border-[var(--accent-ember)] hover:text-[var(--accent-ember)]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.menu.clearFilters}
                </button>
              )}
            </div>
          </div>

          {/* Row 2: Category pills */}
          <div
            role="tablist"
            aria-label="Categorías de la carta"
            className="mt-4 flex flex-wrap gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "all"}
              onClick={() => setSelectedCategory("all")}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                selectedCategory === "all"
                  ? "bg-[var(--accent-ember)] text-white shadow-sm"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)] hover:border-[var(--accent-ember)] hover:text-[var(--fg-primary)]"
              }`}
            >
              {t.menu.allCategories}
            </button>
            {CATEGORY_ORDER.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                    active
                      ? "bg-[var(--accent-ember)] text-white shadow-sm"
                      : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--fg-secondary)] hover:border-[var(--accent-ember)] hover:text-[var(--fg-primary)]"
                  }`}
                >
                  {t.categories[cat].label}
                </button>
              );
            })}
          </div>

          {/* Row 3: Allergen Exclusion Filter */}
          <div className="mt-4 border-t border-[var(--border-subtle)] pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-secondary)]">
                <Filter className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                {t.menu.allergenFilterHint}
              </span>
              {ALLERGEN_ORDER.map((alg) => {
                const excluded = excludedAllergens.includes(alg);
                return (
                  <button
                    key={alg}
                    type="button"
                    onClick={() => toggleAllergenExclusion(alg)}
                    aria-pressed={excluded}
                    className={`inline-flex items-center gap-1.5 rounded-full border py-1 pl-1.5 pr-3 text-xs font-medium transition-all ${
                      excluded
                        ? "border-red-500 bg-red-500/15 text-red-500 line-through"
                        : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--fg-primary)] hover:border-[var(--accent-ember)]"
                    }`}
                  >
                    <AllergenIcon
                      allergen={alg}
                      size={18}
                      title={t.allergens[alg].label}
                    />
                    <span>{t.allergens[alg].short}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Results count */}
        <div className="mt-5 flex items-center justify-between text-xs text-[var(--fg-muted)]">
          <span className="font-mono tabular-nums">
            {t.menu.showingOf} {filteredProducts.length} {t.menu.itemsCount}
          </span>
        </div>

        {/* Menu Sections */}
        {loadingProducts ? (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-44 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
              />
            ))}
          </div>
        ) : groupedByCategory.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-12 text-center">
            <p className="text-sm font-medium text-[var(--fg-secondary)]">
              {t.menu.noResults}
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-12">
            {groupedByCategory.map(({ category, items }, catIdx) => (
              <section
                key={category}
                aria-labelledby={`cat-heading-${category}`}
                data-tour={catIdx === 0 ? "menu" : undefined}
              >
                <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                  <div>
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-gold)]">
                      [0{catIdx + 1}]
                    </span>
                    <h2
                      id={`cat-heading-${category}`}
                      className="font-display text-2xl font-bold tracking-tight text-[var(--fg-primary)] sm:text-3xl"
                    >
                      {t.categories[category].label}
                    </h2>
                  </div>
                  <p className="text-xs text-[var(--fg-secondary)]">
                    {t.categories[category].subtitle}
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((product) => (
                    <article
                      key={product.id}
                      className={`rubio-card flex flex-col justify-between rounded-2xl p-5 ${
                        !product.inStock ? "opacity-60 grayscale-[35%]" : ""
                      }`}
                    >
                      <div>
                        {/* Card top row: Number + badges + price */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {product.number ? (
                              <span className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-xs font-bold text-[var(--accent-gold)] tabular-nums">
                                Nº{product.number}
                              </span>
                            ) : (
                              <span className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[var(--fg-muted)]">
                                EXTRA
                              </span>
                            )}
                            {product.isNew && (
                              <span className="rounded-full bg-[var(--accent-gold)] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                                {t.menu.novelty}
                              </span>
                            )}
                            {!product.inStock && (
                              <span className="rounded-full bg-red-600/90 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                                {t.menu.outOfStock}
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-lg font-extrabold text-[var(--fg-primary)] tabular-nums">
                            {formatPrice(product.price)}
                          </span>
                        </div>

                        {/* Title & ingredients */}
                        <h3 className="mt-3 font-display text-lg font-bold leading-snug text-[var(--fg-primary)]">
                          {product.name[locale]}
                        </h3>

                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--fg-secondary)]">
                          {product.ingredients
                            .map((ing) => translateIngredient(ing, locale))
                            .join(" · ")}
                        </p>
                      </div>

                      {/* Bottom row: Allergens + Actions */}
                      <div className="mt-5 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3.5">
                        <div
                          className="flex items-center gap-1.5"
                          aria-label={t.menu.allergensLabel}
                        >
                          {product.allergens.map((alg) => (
                            <AllergenIcon
                              key={alg}
                              allergen={alg}
                              size={20}
                              title={t.allergens[alg].label}
                            />
                          ))}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={!product.inStock}
                            onClick={() => setCustomizingProduct(product)}
                            aria-label={`${t.menu.customize} ${product.name[locale]}`}
                            title={t.menu.customize}
                            className="inline-flex h-9 items-center gap-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-xs font-semibold text-[var(--fg-primary)] transition-colors hover:border-[var(--accent-ember)] hover:text-[var(--accent-ember)] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <SlidersHorizontal
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span className="hidden xl:inline">
                              {t.menu.customize}
                            </span>
                          </button>

                          <button
                            type="button"
                            disabled={!product.inStock}
                            onClick={() => {
                              addToCart(product);
                              showToast(`+ 1 × ${product.name[locale]}`);
                            }}
                            className="inline-flex h-9 items-center gap-1 rounded-xl bg-[var(--accent-ember)] px-3.5 text-xs font-semibold text-white transition-all hover:bg-[var(--accent-ember-hover)] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            {t.menu.add}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </section>

      <CustomizeProductModal
        product={customizingProduct}
        onClose={() => setCustomizingProduct(null)}
      />
    </main>
  );
}
