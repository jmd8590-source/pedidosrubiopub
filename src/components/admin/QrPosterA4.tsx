"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download, Printer } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { PubRubioCrest } from "@/components/BrandArt";

export function QrPosterA4() {
  const { t } = useApp();
  const [targetUrl, setTargetUrl] = useState(() => {
    if (process.env.NEXT_PUBLIC_SITE_URL) {
      return process.env.NEXT_PUBLIC_SITE_URL;
    }
    if (typeof window !== "undefined") {
      return window.location.origin;
    }
    return "https://pedidosrubiopub.vercel.app";
  });
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(targetUrl || "https://pedidosrubiopub.vercel.app", {
      width: 900,
      margin: 2,
      errorCorrectionLevel: "H",
      color: {
        dark: "#1A1612",
        light: "#FFFFFF",
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [targetUrl]);

  const handleDownloadPng = () => {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = "pub-rubio-qr-carta.png";
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Controls (hidden when printing A4) */}
      <div className="no-print rubio-surface rounded-2xl p-5">
        <h3 className="font-display text-lg font-bold text-[var(--fg-primary)]">
          {t.admin.qr.title}
        </h3>
        <p className="mt-1 text-xs text-[var(--fg-secondary)]">
          {t.admin.qr.subtitle}
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label
              htmlFor="qr-url-input"
              className="block text-xs font-semibold text-[var(--fg-secondary)]"
            >
              {t.admin.qr.targetUrlLabel}
            </label>
            <input
              id="qr-url-input"
              type="url"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2.5 font-mono text-xs text-[var(--fg-primary)]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs font-semibold text-[var(--fg-primary)] hover:border-[var(--accent-ember)]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {t.admin.qr.downloadPng}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-ember)] px-5 py-2.5 text-xs font-semibold text-white shadow-md hover:bg-[var(--accent-ember-hover)]"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              {t.admin.qr.printA4}
            </button>
          </div>
        </div>
      </div>

      {/* Printable A4 Sheet Preview */}
      <div className="flex justify-center">
        <section
          aria-label="Vista previa cartel A4"
          className="a4-print-sheet flex w-full max-w-[680px] flex-col items-center justify-between rounded-2xl border-2 border-[#A67521] bg-[#FAF7F2] p-10 text-center text-[#1A1612] shadow-2xl"
        >
          {/* Top crest & Pub Rubio title */}
          <div className="flex flex-col items-center">
            <PubRubioCrest className="h-20 w-20" />
            <p className="mt-4 font-mono text-xs font-bold uppercase tracking-[0.28em] text-[#A67521]">
              {t.brand.since} · {t.brand.selfService}
            </p>
            <h2 className="mt-2 font-display text-5xl font-extrabold tracking-tight text-[#1A1612]">
              {t.brand.title}
            </h2>
            <div className="mt-4 h-1 w-24 rounded-full bg-[#B84324]" />
            <h3 className="mt-5 font-display text-2xl font-bold text-[#B84324]">
              {t.admin.qr.posterHeading}
            </h3>
            <p className="mt-1 max-w-md text-sm text-[#53493E]">
              {t.admin.qr.posterSubheading}
            </p>
          </div>

          {/* Large high-contrast QR Frame */}
          <div className="my-8 rounded-3xl border-4 border-[#1A1612] bg-white p-5 shadow-lg">
            {qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrDataUrl}
                alt={`Código QR hacia ${targetUrl}`}
                className="h-64 w-64 sm:h-72 sm:w-72"
              />
            ) : (
              <div className="h-64 w-64 animate-pulse bg-neutral-200" />
            )}
          </div>

          {/* 3 clear steps */}
          <div className="grid w-full grid-cols-1 gap-3 border-t border-b border-[#1A1612]/15 py-5 sm:grid-cols-3">
            <p className="text-xs font-bold text-[#1A1612]">
              {t.admin.qr.posterStep1}
            </p>
            <p className="text-xs font-bold text-[#1A1612]">
              {t.admin.qr.posterStep2}
            </p>
            <p className="text-xs font-bold text-[#1A1612]">
              {t.admin.qr.posterStep3}
            </p>
          </div>

          {/* Footer URL + Languages */}
          <div className="mt-5 space-y-1">
            <p className="font-mono text-xs font-bold text-[#B84324]">
              {targetUrl}
            </p>
            <p className="text-xs text-[#53493E]">{t.admin.qr.posterFooter}</p>
          </div>
        </section>
      </div>
    </div>
  );
}
