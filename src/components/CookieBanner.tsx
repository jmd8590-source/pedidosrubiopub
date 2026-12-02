"use client";

import React, { useState } from "react";
import { Cookie, ShieldCheck, X } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function CookieBanner() {
  const {
    t,
    cookieConsent,
    saveCookieConsent,
    cookieModalOpen,
    setCookieModalOpen,
  } = useApp();

  const [prefEnabled, setPrefEnabled] = useState(cookieConsent.preferences);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(
    cookieConsent.analytics
  );

  const showBanner = !cookieConsent.decided && !cookieModalOpen;

  return (
    <div className="no-print">
      {showBanner && (
        <section
          role="region"
          aria-label={t.cookies.title}
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 left-4 max-h-[80dvh] overflow-y-auto sm:left-auto sm:max-w-md z-50 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-5 shadow-2xl"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-surface)] text-[var(--accent-gold)]">
              <Cookie className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <h2 className="text-sm font-semibold text-[var(--fg-primary)]">
                {t.cookies.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--fg-secondary)]">
                {t.cookies.description}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    saveCookieConsent({ preferences: true, analytics: true })
                  }
                  className="rounded-lg bg-[var(--accent-ember)] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-ember-hover)]"
                >
                  {t.cookies.acceptAll}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    saveCookieConsent({ preferences: false, analytics: false })
                  }
                  className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-semibold text-[var(--fg-primary)] hover:border-[var(--accent-ember)]"
                >
                  {t.cookies.rejectOptional}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPrefEnabled(cookieConsent.preferences);
                    setAnalyticsEnabled(cookieConsent.analytics);
                    setCookieModalOpen(true);
                  }}
                  className="rounded-lg px-2.5 py-2 text-xs font-medium text-[var(--fg-secondary)] underline underline-offset-4 hover:text-[var(--fg-primary)]"
                >
                  {t.cookies.configure}
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {cookieModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={t.cookies.title}
        >
          <div className="w-full max-w-lg rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-[var(--accent-ember)]" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-[var(--fg-primary)]">
                  {t.cookies.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCookieModalOpen(false)}
                aria-label={t.customizeModal.close}
                className="rounded-lg p-1.5 text-[var(--fg-muted)] hover:bg-[var(--bg-surface)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[var(--fg-primary)]">
                    {t.cookies.necessaryTitle}
                  </span>
                  <span className="rounded-full bg-[var(--accent-olive)] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
                    {t.cookies.alwaysActive}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--fg-secondary)]">
                  {t.cookies.necessaryDesc}
                </p>
              </div>

              <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div>
                  <span className="block text-sm font-semibold text-[var(--fg-primary)]">
                    {t.cookies.preferencesTitle}
                  </span>
                  <span className="mt-1 block text-xs text-[var(--fg-secondary)]">
                    {t.cookies.preferencesDesc}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={prefEnabled}
                  onChange={(e) => setPrefEnabled(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[var(--accent-ember)]"
                />
              </label>

              <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div>
                  <span className="block text-sm font-semibold text-[var(--fg-primary)]">
                    {t.cookies.analyticsTitle}
                  </span>
                  <span className="mt-1 block text-xs text-[var(--fg-secondary)]">
                    {t.cookies.analyticsDesc}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={analyticsEnabled}
                  onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[var(--accent-ember)]"
                />
              </label>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() =>
                  saveCookieConsent({ preferences: false, analytics: false })
                }
                className="rounded-xl border border-[var(--border-strong)] px-4 py-2 text-xs font-semibold text-[var(--fg-primary)] hover:border-[var(--accent-ember)]"
              >
                {t.cookies.rejectOptional}
              </button>
              <button
                type="button"
                onClick={() =>
                  saveCookieConsent({
                    preferences: prefEnabled,
                    analytics: analyticsEnabled,
                  })
                }
                className="rounded-xl bg-[var(--accent-ember)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-ember-hover)]"
              >
                {t.cookies.savePreferences}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
