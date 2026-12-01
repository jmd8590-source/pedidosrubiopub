"use client";

import React, { useState } from "react";
import { Lock, Mail, User as UserIcon, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  getDataSourceMode,
  loginUser,
  registerUser,
} from "@/lib/dataService";
import { authCredentialsSchema } from "@/lib/validation";

export function AuthModal() {
  const { t, authOpen, setAuthOpen, setUser, showToast } = useApp();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!authOpen) return null;

  const isLocal = getDataSourceMode() === "local";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = authCredentialsSchema.safeParse({
      email,
      password,
      name: mode === "register" ? name : undefined,
    });
    if (!parsed.success) {
      setError(t.auth.errorGeneric);
      return;
    }

    setSubmitting(true);
    try {
      const user =
        mode === "login"
          ? await loginUser(parsed.data.email, parsed.data.password)
          : await registerUser(
              parsed.data.name || parsed.data.email.split("@")[0],
              parsed.data.email,
              parsed.data.password
            );
      setUser(user);
      setAuthOpen(false);
      setPassword("");
      showToast(`${t.nav.account}: ${user.name}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (msg === "EMAIL_EXISTS") setError(t.auth.errorExists);
      else if (msg === "INVALID_CREDENTIALS") setError(t.auth.errorInvalid);
      else setError(t.auth.errorInvalid);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={mode === "login" ? t.auth.titleLogin : t.auth.titleRegister}
    >
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[var(--fg-primary)]">
              {mode === "login" ? t.auth.titleLogin : t.auth.titleRegister}
            </h2>
            <p className="mt-1 text-xs text-[var(--fg-secondary)]">
              {t.auth.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAuthOpen(false)}
            aria-label={t.customizeModal.close}
            className="rounded-lg p-1.5 text-[var(--fg-muted)] hover:bg-[var(--bg-surface)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === "register" && (
            <div>
              <label
                htmlFor="auth-name"
                className="block text-xs font-semibold text-[var(--fg-secondary)]"
              >
                {t.auth.nameLabel}
              </label>
              <div className="relative mt-1.5">
                <UserIcon
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]"
                  aria-hidden="true"
                />
                <input
                  id="auth-name"
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 pl-9 pr-3 text-sm text-[var(--fg-primary)] focus:border-[var(--accent-ember)]"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-semibold text-[var(--fg-secondary)]"
            >
              {t.auth.emailLabel}
            </label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]"
                aria-hidden="true"
              />
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 pl-9 pr-3 text-sm text-[var(--fg-primary)] focus:border-[var(--accent-ember)]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-xs font-semibold text-[var(--fg-secondary)]"
            >
              {t.auth.passwordLabel}
            </label>
            <div className="relative mt-1.5">
              <Lock
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]"
                aria-hidden="true"
              />
              <input
                id="auth-password"
                type="password"
                required
                minLength={8}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 pl-9 pr-3 text-sm text-[var(--fg-primary)] focus:border-[var(--accent-ember)]"
              />
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-500"
            >
              {error}
            </p>
          )}

          {isLocal && mode === "login" && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 font-mono text-[11px] text-[var(--fg-secondary)]">
              {t.auth.demoAdminHint}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[var(--accent-ember)] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-ember-hover)] disabled:opacity-60"
          >
            {mode === "login" ? t.auth.submitLogin : t.auth.submitRegister}
          </button>
        </form>

        <div className="mt-4 flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-4 text-center">
          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError(null);
            }}
            className="text-xs font-semibold text-[var(--accent-ember)] hover:underline"
          >
            {mode === "login"
              ? t.auth.switchToRegister
              : t.auth.switchToLogin}
          </button>
          <button
            type="button"
            onClick={() => setAuthOpen(false)}
            className="text-xs text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
          >
            {t.auth.continueAsGuest}
          </button>
        </div>
      </div>
    </div>
  );
}
