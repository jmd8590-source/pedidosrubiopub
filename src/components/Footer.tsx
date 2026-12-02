"use client";

import React from "react";
import Link from "next/link";
import { Cookie, ShieldCheck } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { AllergenIcon } from "@/components/BrandArt";
import { ALLERGEN_ORDER } from "@/i18n/translations";

export function Footer() {
  const { t, user, setCookieModalOpen } = useApp();

  return (
    <footer className="no-print relative z-10 mt-12 pb-20 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Allergen legend mirroring physical menu */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
          <div className="flex flex-wrap items-center gap-3">
            {ALLERGEN_ORDER.map((alg) => (
              <div
                key={alg}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-1 pl-1.5 pr-3 text-xs text-[var(--fg-secondary)]"
              >
                <AllergenIcon
                  allergen={alg}
                  size={20}
                  title={t.allergens[alg].label}
                />
                <span>{t.allergens[alg].label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[var(--fg-primary)]">
              {t.footer.rights}
            </p>
            <p className="text-xs text-[var(--fg-muted)]">
              {t.footer.allergensDisclaimer}
            </p>
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--fg-muted)]">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
              {t.footer.securityNote}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setCookieModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--fg-secondary)] hover:border-[var(--accent-ember)] hover:text-[var(--fg-primary)]"
            >
              <Cookie className="h-3.5 w-3.5" aria-hidden="true" />
              {t.cookies.manageLink}
            </button>
            <Link
              href="/privacy"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--fg-primary)] hover:border-[var(--accent-ember)] hover:text-[var(--accent-ember)]"
            >
              {t.privacy.link}
            </Link>
            {user?.isAdmin && (
              <Link
                href="/admin"
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--fg-primary)] hover:border-[var(--accent-ember)] hover:text-[var(--accent-ember)]"
              >
                {t.brand.adminPanel}
              </Link>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
