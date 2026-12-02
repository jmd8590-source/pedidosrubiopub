"use client";

import React from "react";
import { Accessibility, RotateCcw, X } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function AccessibilityToolbar() {
  const {
    t,
    accessibility,
    updateAccessibility,
    resetAccessibility,
    a11yOpen,
    setA11yOpen,
  } = useApp();

  return (
    <div className="no-print">
      {/* Floating trigger button */}
      <button
        type="button"
        onClick={() => setA11yOpen(!a11yOpen)}
        aria-expanded={a11yOpen}
        aria-controls="a11y-panel"
        aria-label={t.accessibility.title}
        data-tour="a11y"
        className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-5 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--fg-primary)] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-ember)] hover:text-[var(--accent-ember)]"
      >
        <Accessibility className="h-5 w-5" aria-hidden="true" />
      </button>

      {/* Panel */}
      {a11yOpen && (
        <aside
          id="a11y-panel"
          role="dialog"
          aria-label={t.accessibility.title}
          className="fixed bottom-20 left-5 z-50 w-80 max-w-[calc(100vw-2.5rem)] rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-5 shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <div className="flex items-center gap-2">
              <Accessibility className="h-5 w-5 text-[var(--accent-ember)]" aria-hidden="true" />
              <h2 className="text-sm font-semibold tracking-tight text-[var(--fg-primary)]">
                {t.accessibility.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setA11yOpen(false)}
              aria-label={t.accessibility.close}
              className="rounded-lg p-1.5 text-[var(--fg-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--fg-primary)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 space-y-4">
            {/* Font scale */}
            <div>
              <span className="block text-xs font-medium uppercase tracking-wider text-[var(--fg-muted)]">
                {t.accessibility.fontSize}
              </span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {([1, 1.12, 1.25] as const).map((scale) => {
                  const active = accessibility.fontScale === scale;
                  return (
                    <button
                      key={scale}
                      type="button"
                      onClick={() => updateAccessibility({ fontScale: scale })}
                      aria-pressed={active}
                      className={`rounded-lg border px-2 py-2 font-mono text-xs font-semibold transition-colors ${
                        active
                          ? "border-[var(--accent-ember)] bg-[var(--accent-ember)] text-white"
                          : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--fg-primary)] hover:border-[var(--accent-ember)]"
                      }`}
                    >
                      {Math.round(scale * 100)}%
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Toggles */}
            {(
              [
                ["highContrast", t.accessibility.highContrast],
                ["dyslexicFont", t.accessibility.dyslexicFont],
                ["reduceMotion", t.accessibility.reduceMotion],
                ["highlightLinks", t.accessibility.highlightLinks],
              ] as const
            ).map(([key, label]) => {
              const checked = accessibility[key];
              return (
                <button
                  key={key}
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  onClick={() => updateAccessibility({ [key]: !checked })}
                  className="flex w-full items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-left text-sm font-medium text-[var(--fg-primary)] transition-colors hover:border-[var(--accent-ember)]"
                >
                  <span>{label}</span>
                  <span
                    className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
                      checked ? "bg-[var(--accent-ember)]" : "bg-[var(--border-strong)]"
                    }`}
                  >
                    <span
                      className={`h-4 w-4 rounded-full bg-white transition-transform ${
                        checked ? "translate-x-4" : "translate-x-0"
                      }`}
                    />
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={resetAccessibility}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold text-[var(--fg-secondary)] hover:border-[var(--accent-ember)] hover:text-[var(--fg-primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {t.accessibility.reset}
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}
