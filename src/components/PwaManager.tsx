"use client";

import React, { useEffect } from "react";
import { useApp } from "@/context/AppContext";

export function PwaManager() {
  const { toastMessage } = useApp();

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      process.env.NODE_ENV === "production"
    ) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Ignore registration errors in restricted contexts
      });
    }
  }, []);

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="no-print pointer-events-none fixed top-20 right-4 z-50 flex flex-col gap-2"
    >
      {toastMessage && (
        <div className="rounded-xl border border-[var(--accent-ember)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs font-semibold text-[var(--fg-primary)] shadow-xl">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
