"use client";

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { fillTemplate, type TourStep } from "@/i18n/extra";

export const START_TOUR_EVENT = "pubrubio:start-tour";

export function startTour() {
  window.dispatchEvent(new Event(START_TOUR_EVENT));
}

function findTarget(step: TourStep): HTMLElement | null {
  const nodes = document.querySelectorAll<HTMLElement>(`[data-tour="${step.target}"]`);
  for (const node of nodes) {
    const r = node.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return node;
  }
  return null;
}

/** Tour guiado accesible: teclado (←/→/Esc), foco gestionado y lector de pantalla. */
export function GuidedTour() {
  const { t, user } = useApp();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const allSteps = useMemo(() => {
    const isAdminArea = pathname?.startsWith("/admin");
    return isAdminArea && user?.isAdmin ? t.tour.adminSteps : t.tour.homeSteps;
  }, [pathname, user?.isAdmin, t]);

  const [steps, setSteps] = useState<TourStep[]>([]);

  useEffect(() => {
    const onStart = () => {
      returnFocus.current = document.activeElement as HTMLElement | null;
      setSteps(allSteps.filter((s) => findTarget(s)));
      setIndex(0);
      setOpen(true);
    };
    window.addEventListener(START_TOUR_EVENT, onStart);
    return () => window.removeEventListener(START_TOUR_EVENT, onStart);
  }, [allSteps]);

  const close = useCallback(() => {
    setOpen(false);
    setRect(null);
    returnFocus.current?.focus?.();
  }, []);

  const step = open ? steps[index] : undefined;

  // Posición del foco visual
  useLayoutEffect(() => {
    if (!step) return;
    const target = findTarget(step);
    if (!target) return;
    target.scrollIntoView({ block: "center", behavior: "smooth" });
    const update = () => setRect(target.getBoundingClientRect());
    const id = window.setTimeout(update, 320);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [step]);

  useEffect(() => {
    if (!open) return;
    cardRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") setIndex((i) => Math.min(i + 1, steps.length - 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(i - 1, 0));
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, steps.length, close, index]);

  if (!open || !step) return null;

  const isLast = index === steps.length - 1;
  const vw = typeof window !== "undefined" ? window.innerWidth : 400;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;
  const cardWidth = Math.min(340, vw - 32);
  let top = vh / 2 - 90;
  let left = vw / 2 - cardWidth / 2;
  if (rect) {
    const below = rect.bottom + 16;
    top = below + 200 < vh ? below : Math.max(16, rect.top - 216);
    left = Math.min(Math.max(16, rect.left + rect.width / 2 - cardWidth / 2), vw - cardWidth - 16);
  }

  return (
    <div className="no-print fixed inset-0 z-[89]" onClick={close}>
      {rect && (
        <div
          className="tour-spotlight"
          style={{ top: rect.top - 4, left: rect.left - 4, width: rect.width + 8, height: rect.height + 8 }}
          aria-hidden="true"
        />
      )}
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-body"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="fixed z-[91] rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-4 shadow-2xl focus:outline-none"
        style={{ top, left, width: cardWidth }}
      >
        <div className="flex items-start justify-between gap-2">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-gold)]" aria-live="polite">
            {fillTemplate(t.tour.stepOf, { n: index + 1, total: steps.length })}
          </p>
          <button type="button" onClick={close} aria-label={t.tour.skip} className="rounded-md p-1 text-[var(--fg-muted)] hover:text-[var(--fg-primary)]">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <h2 id="tour-title" className="mt-1 font-display text-lg font-bold text-[var(--fg-primary)]">
          {step.title}
        </h2>
        <p id="tour-body" className="mt-1 text-sm text-[var(--fg-secondary)]">
          {step.body}
        </p>
        <div className="mt-4 flex items-center justify-between gap-2">
          <button type="button" onClick={close} className="text-xs font-semibold text-[var(--fg-muted)] hover:text-[var(--fg-primary)]">
            {t.tour.skip}
          </button>
          <div className="flex gap-2">
            {index > 0 && (
              <button
                type="button"
                onClick={() => setIndex(index - 1)}
                className="rounded-xl border border-[var(--border-strong)] px-3 py-1.5 text-xs font-semibold text-[var(--fg-primary)]"
              >
                {t.tour.prev}
              </button>
            )}
            <button
              type="button"
              onClick={() => (isLast ? close() : setIndex(index + 1))}
              className="rounded-xl bg-[var(--accent-ember)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-ember-hover)]"
            >
              {isLast ? t.tour.finish : t.tour.next}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
