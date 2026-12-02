"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AuthModal } from "@/components/AuthModal";
import { CartDrawer } from "@/components/CartDrawer";
import { AccessibilityToolbar } from "@/components/AccessibilityToolbar";
import { CookieBanner } from "@/components/CookieBanner";

export default function PrivacyPage() {
  const { t } = useApp();
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" className="relative z-10 mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-muted)] hover:text-[var(--accent-ember)]">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {t.admin.backToStore}
        </Link>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-[var(--fg-primary)]">{t.privacy.title}</h1>
        <p className="mt-1 text-xs text-[var(--fg-muted)]">{t.privacy.updated}</p>
        <div className="mt-8 space-y-6">
          {t.privacy.sections.map((s) => (
            <section key={s.heading}>
              <h2 className="font-display text-lg font-bold text-[var(--fg-primary)]">{s.heading}</h2>
              <p className="mt-1 text-sm leading-relaxed text-[var(--fg-secondary)]">{s.body}</p>
            </section>
          ))}
        </div>
      </main>
      <Footer />
      <CartDrawer />
      <AuthModal />
      <AccessibilityToolbar />
      <CookieBanner />
    </div>
  );
}
