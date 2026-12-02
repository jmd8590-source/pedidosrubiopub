"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Lock, Mail, User as UserIcon, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  DataError,
  loginUser,
  registerUser,
  sendPasswordReset,
} from "@/lib/dataService";
import { authCredentialsSchema } from "@/lib/validation";

type Mode = "login" | "register" | "forgot";

export function AuthModal() {
  const { t, authOpen, setAuthOpen, setUser, showToast } = useApp();
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Accesibilidad: foco inicial, Escape para cerrar y foco atrapado en el diálogo
  useEffect(() => {
    if (!authOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const node = dialogRef.current;
    node?.querySelector<HTMLElement>("input, button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAuthOpen(false);
      if (e.key === "Tab" && node) {
        const items = node.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled])',
        );
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [authOpen, mode, setAuthOpen]);

  if (!authOpen) return null;

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
    setInfo(null);
  };

  const errorText = (err: unknown) =>
    err instanceof DataError ? t.errors[err.code] : t.errors.UNKNOWN;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (mode === "forgot") {
      const parsedEmail = authCredentialsSchema.shape.email.safeParse(email);
      if (!parsedEmail.success) {
        setError(t.auth.errorGeneric);
        return;
      }
      setSubmitting(true);
      try {
        await sendPasswordReset(parsedEmail.data);
        setInfo(t.authx.resetSent);
      } catch (err) {
        setError(errorText(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const parsed = authCredentialsSchema.safeParse({
      email,
      password,
      name: mode === "register" ? name : undefined,
    });
    if (!parsed.success) {
      setError(mode === "register" ? `${t.auth.errorGeneric} ${t.authx.passwordHint}` : t.errors.INVALID_CREDENTIALS);
      return;
    }
    if (mode === "register" && !acceptPrivacy) {
      setError(`${t.authx.acceptPrivacy} ${t.authx.privacyLink}.`);
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "login") {
        const user = await loginUser(parsed.data.email, parsed.data.password);
        setUser(user);
        setAuthOpen(false);
        setPassword("");
        showToast(`${t.nav.account}: ${user.name}`);
      } else {
        const result = await registerUser(
          parsed.data.name || parsed.data.email.split("@")[0],
          parsed.data.email,
          parsed.data.password,
        );
        setPassword("");
        if (result.user) {
          setUser(result.user);
          setAuthOpen(false);
          showToast(`${t.nav.account}: ${result.user.name}`);
        } else {
          setInfo(t.authx.verifyEmailSent);
          setMode("login");
        }
      }
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSubmitting(false);
    }
  };

  const title =
    mode === "login"
      ? t.auth.titleLogin
      : mode === "register"
        ? t.auth.titleRegister
        : t.authx.titleForgot;

  const inputClass =
    "w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 pl-9 pr-3 text-sm text-[var(--fg-primary)] focus:border-[var(--accent-ember)]";

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-black/65 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setAuthOpen(false);
      }}
    >
      <div
        ref={dialogRef}
        className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="auth-title" className="font-display text-2xl font-bold text-[var(--fg-primary)]">
              {title}
            </h2>
            <p className="mt-1 text-xs text-[var(--fg-secondary)]">
              {mode === "forgot" ? t.authx.forgotSubtitle : t.auth.subtitle}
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

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          {mode === "register" && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-semibold text-[var(--fg-secondary)]">
                {t.auth.nameLabel}
              </label>
              <div className="relative mt-1.5">
                <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]" aria-hidden="true" />
                <input
                  id="auth-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold text-[var(--fg-secondary)]">
              {t.auth.emailLabel}
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]" aria-hidden="true" />
              <input
                id="auth-email"
                type="email"
                required
                maxLength={120}
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {mode !== "forgot" && (
            <div>
              <label htmlFor="auth-password" className="block text-xs font-semibold text-[var(--fg-secondary)]">
                {t.auth.passwordLabel}
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]" aria-hidden="true" />
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={mode === "register" ? 9 : 1}
                  maxLength={100}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  aria-describedby={mode === "register" ? "auth-password-hint" : undefined}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputClass} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? t.authx.hidePassword : t.authx.showPassword}
                  aria-pressed={showPassword}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
              {mode === "register" && (
                <p id="auth-password-hint" className="mt-1 text-[11px] text-[var(--fg-muted)]">
                  {t.authx.passwordHint}
                </p>
              )}
            </div>
          )}

          {mode === "register" && (
            <label className="flex items-start gap-2 text-xs text-[var(--fg-secondary)]">
              <input
                type="checkbox"
                checked={acceptPrivacy}
                onChange={(e) => setAcceptPrivacy(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[var(--accent-ember)]"
              />
              <span>
                {t.authx.acceptPrivacy}{" "}
                <Link href="/privacy" className="font-semibold text-[var(--accent-ember)] underline" onClick={() => setAuthOpen(false)}>
                  {t.authx.privacyLink}
                </Link>
              </span>
            </label>
          )}

          {error && (
            <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-500">
              {error}
            </p>
          )}
          {info && (
            <p role="status" className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              {info}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[var(--accent-ember)] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-ember-hover)] disabled:opacity-60"
          >
            {mode === "login"
              ? t.auth.submitLogin
              : mode === "register"
                ? t.auth.submitRegister
                : t.authx.sendResetLink}
          </button>
        </form>

        <div className="mt-4 flex flex-col items-center gap-2 border-t border-[var(--border-subtle)] pt-4 text-center text-xs">
          {mode === "login" && (
            <>
              <button type="button" onClick={() => switchMode("forgot")} className="font-semibold text-[var(--accent-ember)] hover:underline">
                {t.authx.forgotPassword}
              </button>
              <p className="text-[var(--fg-secondary)]">
                {t.authx.noAccount}{" "}
                <button type="button" onClick={() => switchMode("register")} className="font-semibold text-[var(--accent-ember)] hover:underline">
                  {t.authx.register}
                </button>
              </p>
            </>
          )}
          {mode === "register" && (
            <p className="text-[var(--fg-secondary)]">
              {t.authx.haveAccount}{" "}
              <button type="button" onClick={() => switchMode("login")} className="font-semibold text-[var(--accent-ember)] hover:underline">
                {t.auth.submitLogin}
              </button>
            </p>
          )}
          {mode === "forgot" && (
            <button type="button" onClick={() => switchMode("login")} className="font-semibold text-[var(--accent-ember)] hover:underline">
              {t.authx.backToLogin}
            </button>
          )}
          <button type="button" onClick={() => setAuthOpen(false)} className="text-[var(--fg-muted)] hover:text-[var(--fg-primary)]">
            {t.auth.continueAsGuest}
          </button>
        </div>
      </div>
    </div>
  );
}
