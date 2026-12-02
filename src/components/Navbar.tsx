"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Download,
  HelpCircle,
  History,
  LogOut,
  Moon,
  Shield,
  ShoppingBag,
  Sun,
  User,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { PubRubioCrest } from "@/components/BrandArt";
import { startTour } from "@/components/GuidedTour";
import type { Locale } from "@/types/menu";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function Navbar({
  onOpenHistory,
}: {
  onOpenHistory?: () => void;
}) {
  const pathname = usePathname();
  const {
    locale,
    setLocale,
    t,
    theme,
    toggleTheme,
    user,
    signOut,
    cartCount,
    setCartOpen,
    setAuthOpen,
  } = useApp();

  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstallPwa = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    await installEvent.userChoice;
    setInstallEvent(null);
  };

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
      <a href="#main-content" className="skip-link">
        {t.nav.skipToContent}
      </a>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:gap-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          data-tour="brand"
          className="group flex min-w-0 items-center gap-3 rounded-xl focus-visible:outline-none"
        >
          <PubRubioCrest className="h-10 w-10 shrink-0 transition-transform duration-300 group-hover:-rotate-3" />
          <div className="hidden leading-tight min-[480px]:block">
            <span className="block font-display text-lg font-extrabold tracking-tight text-[var(--fg-primary)]">
              {t.brand.title}
            </span>
            <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-gold)]">
              {t.brand.since}
            </span>
          </div>
        </Link>

        {/* Center nav (desktop) */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1"
        >
          <Link
            href="/"
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              pathname === "/"
                ? "bg-[var(--bg-elevated)] text-[var(--fg-primary)] shadow-sm"
                : "text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]"
            }`}
          >
            {t.nav.menu}
          </Link>
          {onOpenHistory && (
            <button
              type="button"
              onClick={onOpenHistory}
              className="flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium text-[var(--fg-secondary)] transition-colors hover:text-[var(--fg-primary)]"
            >
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              {t.nav.orders}
            </button>
          )}
          {user?.isAdmin && (
            <Link
              href="/admin"
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                pathname?.startsWith("/admin")
                  ? "bg-[var(--accent-ember)] text-white shadow-sm"
                  : "text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]"
              }`}
            >
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              {t.nav.admin}
            </Link>
          )}
        </nav>

        {/* Right controls */}
        <div className="ml-auto flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
          {/* Language switcher */}
          <div
            role="group"
            data-tour="language"
            aria-label={t.nav.language}
            className="flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5"
          >
            {(["es", "en", "pt"] as Locale[]).map((lang) => {
              const active = locale === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLocale(lang)}
                  aria-pressed={active}
                  className={`rounded-lg px-2 py-1 font-mono text-[11px] font-bold uppercase transition-colors ${
                    active
                      ? "bg-[var(--accent-ember)] text-white"
                      : "text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]"
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>

          {/* Theme toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            data-tour="theme"
            aria-label={t.nav.toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--fg-primary)] transition-all hover:border-[var(--accent-ember)] hover:text-[var(--accent-ember)]"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {/* PWA Install button (visible when browser supports install) */}
          {installEvent && (
            <button
              type="button"
              onClick={handleInstallPwa}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent-gold)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-semibold text-[var(--accent-gold)] transition-colors hover:bg-[var(--accent-gold)] hover:text-white"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {t.brand.installApp}
            </button>
          )}

          {/* Mobile admin shortcut (solo dueño) */}
          {user?.isAdmin && (
            <Link
              href="/admin"
              aria-label={t.nav.admin}
              className="flex md:hidden h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--fg-primary)] hover:border-[var(--accent-ember)]"
            >
              <Shield className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}

          {/* Auth button */}
          {user ? (
            <div className="flex items-center gap-1" data-tour="account">
              <span className="hidden lg:inline-block max-w-[120px] truncate rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--fg-secondary)]">
                {user.name}
              </span>
              <button
                type="button"
                onClick={signOut}
                aria-label={t.nav.signOut}
                title={t.nav.signOut}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--fg-secondary)] hover:border-[var(--accent-ember)] hover:text-[var(--accent-ember)]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              data-tour="account"
              onClick={() => setAuthOpen(true)}
              className="flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--fg-primary)] transition-colors hover:border-[var(--accent-ember)]"
            >
              <User className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t.nav.signIn}</span>
            </button>
          )}

          {/* Cart button */}
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            data-tour="cart"
            aria-label={`${t.nav.cart} (${cartCount})`}
            className="relative flex h-9 items-center gap-2 rounded-xl bg-[var(--accent-ember)] px-3.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[var(--accent-ember-hover)] active:scale-[0.98]"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t.nav.cart}</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-black/25 px-1.5 font-mono text-[11px] font-bold tabular-nums">
              {cartCount}
            </span>
          </button>

          {/* Tour guiado (arriba a la derecha) */}
          <button
            type="button"
            onClick={startTour}
            aria-label={t.tour.button}
            title={t.tour.button}
            className="flex h-9 items-center gap-1 rounded-xl border border-[var(--accent-gold)] bg-[var(--bg-surface)] px-2 text-xs font-semibold text-[var(--accent-gold)] transition-colors hover:bg-[var(--accent-gold)] hover:text-white"
          >
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
            <span className="hidden lg:inline">{t.tour.button}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
