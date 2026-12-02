"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { KeyRound } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Navbar } from "@/components/Navbar";
import { AccessibilityToolbar } from "@/components/AccessibilityToolbar";
import { changePassword, DataError, startPasswordResetSession } from "@/lib/dataService";

type Phase = "checking" | "form" | "invalid" | "done";

export default function ResetPasswordPage() {
  const { t } = useApp();
  const [phase, setPhase] = useState<Phase>("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const refreshToken = params.get("refreshToken");
    // Se elimina el token de la barra de direcciones y del historial
    window.history.replaceState(null, "", window.location.pathname);
    let active = true;
    if (!refreshToken || !/^[A-Za-z0-9-]{20,200}$/.test(refreshToken)) {
      Promise.resolve().then(() => active && setPhase("invalid"));
      return () => {
        active = false;
      };
    }
    startPasswordResetSession(refreshToken).then((ok) => {
      if (active) setPhase(ok ? "form" : "invalid");
    });
    return () => {
      active = false;
    };
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 9 || password.length > 100) {
      setError(t.authx.passwordHint);
      return;
    }
    if (password !== confirm) {
      setError(t.reset.mismatch);
      return;
    }
    setSaving(true);
    try {
      await changePassword(password);
      setPhase("done");
    } catch (err) {
      setError(err instanceof DataError ? t.errors[err.code] : t.errors.UNKNOWN);
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--fg-primary)] focus:border-[var(--accent-ember)]";

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" className="relative z-10 mx-auto w-full max-w-md flex-1 px-4 py-12">
        <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 shadow-xl">
          <KeyRound className="h-8 w-8 text-[var(--accent-ember)]" aria-hidden="true" />
          <h1 className="mt-3 font-display text-2xl font-bold text-[var(--fg-primary)]">{t.reset.title}</h1>

          {phase === "checking" && <p className="mt-3 text-sm text-[var(--fg-secondary)]" role="status">…</p>}

          {phase === "invalid" && (
            <p className="mt-3 text-sm text-red-500" role="alert">{t.reset.invalidLink}</p>
          )}

          {phase === "done" && (
            <p className="mt-3 text-sm text-emerald-600 dark:text-emerald-400" role="status">{t.reset.done}</p>
          )}

          {phase === "form" && (
            <form onSubmit={onSubmit} className="mt-4 space-y-4" noValidate>
              <p className="text-sm text-[var(--fg-secondary)]">{t.reset.subtitle}</p>
              <div>
                <label htmlFor="new-password" className="block text-xs font-semibold text-[var(--fg-secondary)]">{t.reset.newPassword}</label>
                <input id="new-password" type="password" autoComplete="new-password" minLength={9} maxLength={100} required value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} aria-describedby="pw-hint" />
                <p id="pw-hint" className="mt-1 text-[11px] text-[var(--fg-muted)]">{t.authx.passwordHint}</p>
              </div>
              <div>
                <label htmlFor="confirm-password" className="block text-xs font-semibold text-[var(--fg-secondary)]">{t.reset.confirmPassword}</label>
                <input id="confirm-password" type="password" autoComplete="new-password" minLength={9} maxLength={100} required value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputClass} />
              </div>
              {error && <p role="alert" className="text-xs font-medium text-red-500">{error}</p>}
              <button type="submit" disabled={saving} className="w-full rounded-xl bg-[var(--accent-ember)] py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-ember-hover)] disabled:opacity-60">
                {t.reset.save}
              </button>
            </form>
          )}

          {phase !== "form" && phase !== "checking" && (
            <Link href="/" className="mt-5 inline-block rounded-xl border border-[var(--border-strong)] px-4 py-2 text-sm font-semibold text-[var(--fg-primary)] hover:border-[var(--accent-ember)]">
              {t.reset.goHome}
            </Link>
          )}
        </div>
      </main>
      <AccessibilityToolbar />
    </div>
  );
}
