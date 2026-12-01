"use client";

import React from "react";
import type { AllergenId } from "@/types/menu";

/**
 * Emblema tipográfico-heráldico de PUB RUBIO (Desde 1987)
 */
export function PubRubioCrest({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="3"
        y="3"
        width="58"
        height="58"
        rx="14"
        fill="var(--accent-olive)"
        stroke="var(--accent-gold)"
        strokeWidth="2"
      />
      <rect
        x="8"
        y="8"
        width="48"
        height="48"
        rx="10"
        stroke="var(--accent-gold)"
        strokeOpacity="0.45"
        strokeDasharray="3 3"
        strokeWidth="1"
      />
      <path
        d="M21 43V21H31.5C36.8 21 40 23.8 40 28.4C40 31.8 38.1 34.4 34.8 35.3L41 43H35.2L29.7 35.9H25.7V43H21ZM25.7 32H30.9C33.7 32 35.2 30.6 35.2 28.4C35.2 26.2 33.7 24.9 30.9 24.9H25.7V32Z"
        fill="#F7F3EC"
      />
      <circle cx="45" cy="21" r="3" fill="var(--accent-ember)" />
      <text
        x="32"
        y="52"
        textAnchor="middle"
        fill="var(--accent-gold)"
        fontSize="7.5"
        fontWeight="700"
        letterSpacing="1.4"
        fontFamily="monospace"
      >
        1987
      </text>
    </svg>
  );
}

/**
 * Ilustración grabada estilo tiza inspirada en la carta física de Pub Rubio
 */
export function ChalkboardMenuIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="8"
        y="8"
        width="344"
        height="224"
        rx="16"
        stroke="currentColor"
        strokeOpacity="0.22"
        strokeWidth="1.25"
        strokeDasharray="5 5"
      />
      {/* Pizza slice line engraving */}
      <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.85">
        <path d="M52 174L114 48L178 174C144 190 86 190 52 174Z" />
        <path d="M62 162C90 175 138 175 168 162" strokeOpacity="0.65" />
        <circle cx="114" cy="108" r="9" />
        <circle cx="95" cy="140" r="8" />
        <circle cx="134" cy="138" r="7" />
        <circle cx="116" cy="154" r="5" />
      </g>
      {/* Burger line engraving */}
      <g stroke="var(--accent-gold)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M214 114C214 88 238 72 268 72C298 72 322 88 322 114H214Z" />
        <path d="M210 124C224 130 236 118 250 124C264 130 276 118 290 124C304 130 314 122 326 124" />
        <rect x="214" y="132" width="108" height="15" rx="7.5" />
        <path d="M218 155H318C318 168 308 176 294 176H242C228 176 218 168 218 155Z" />
        <circle cx="246" cy="92" r="1.5" fill="var(--accent-gold)" />
        <circle cx="268" cy="86" r="1.5" fill="var(--accent-gold)" />
        <circle cx="290" cy="94" r="1.5" fill="var(--accent-gold)" />
      </g>
      {/* Technical coordinates */}
      <text
        x="24"
        y="32"
        fill="currentColor"
        fillOpacity="0.5"
        fontSize="9"
        fontFamily="monospace"
        letterSpacing="1.6"
      >
        CARTA OFICIAL · Nº01 — Nº36
      </text>
      <text
        x="24"
        y="214"
        fill="var(--accent-ember)"
        fontSize="9.5"
        fontWeight="700"
        fontFamily="monospace"
        letterSpacing="1.8"
      >
        PUB RUBIO · AUTOSERVICIO DESDE 1987
      </text>
    </svg>
  );
}

const ALLERGEN_STYLES: Record<
  AllergenId,
  { bg: string; ring: string; fg: string }
> = {
  gluten: { bg: "#D9941A", ring: "#F5C45E", fg: "#FFFDF7" },
  crustaceans: { bg: "#C7362F", ring: "#F27972", fg: "#FFFDF7" },
  eggs: { bg: "#DF7A20", ring: "#F9B06A", fg: "#FFFDF7" },
  fish: { bg: "#4D82B8", ring: "#89B6E3", fg: "#FFFDF7" },
  dairy: { bg: "#2E6FB5", ring: "#6FA7E3", fg: "#FFFDF7" },
};

/**
 * Iconos vectoriales de los 5 alérgenos exactos de la carta de Pub Rubio
 */
export function AllergenIcon({
  allergen,
  size = 22,
  title,
}: {
  allergen: AllergenId;
  size?: number;
  title?: string;
}) {
  const style = ALLERGEN_STYLES[allergen];

  return (
    <span
      title={title}
      className="inline-flex items-center justify-center rounded-full shrink-0 shadow-sm"
      style={{
        width: size,
        height: size,
        backgroundColor: style.bg,
        boxShadow: `inset 0 0 0 1.5px ${style.ring}`,
      }}
      aria-label={title}
    >
      <svg
        width={Math.round(size * 0.62)}
        height={Math.round(size * 0.62)}
        viewBox="0 0 24 24"
        fill="none"
        stroke={style.fg}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {allergen === "gluten" && (
          <>
            <path d="M12 21V3" />
            <path d="M12 7C9.5 7 7.5 5 7.5 2.5C10 2.5 12 4.5 12 7Z" />
            <path d="M12 7C14.5 7 16.5 5 16.5 2.5C14 2.5 12 4.5 12 7Z" />
            <path d="M12 12.5C9.5 12.5 7.5 10.5 7.5 8C10 8 12 10 12 12.5Z" />
            <path d="M12 12.5C14.5 12.5 16.5 10.5 16.5 8C14 8 12 10 12 12.5Z" />
            <path d="M12 18C9.5 18 7.5 16 7.5 13.5C10 13.5 12 15.5 12 18Z" />
            <path d="M12 18C14.5 18 16.5 16 16.5 13.5C14 13.5 12 15.5 12 18Z" />
          </>
        )}
        {allergen === "crustaceans" && (
          <>
            <ellipse cx="12" cy="14" rx="6" ry="4.5" />
            <path d="M6 12C4 10 3.5 7.5 5.5 5.5C6.5 7 7.5 7.5 8.5 7" />
            <path d="M18 12C20 10 20.5 7.5 18.5 5.5C17.5 7 16.5 7.5 15.5 7" />
            <path d="M6 15.5L3.5 18" />
            <path d="M18 15.5L20.5 18" />
            <circle cx="10" cy="12.5" r="0.8" fill={style.fg} />
            <circle cx="14" cy="12.5" r="0.8" fill={style.fg} />
          </>
        )}
        {allergen === "eggs" && (
          <path d="M12 3C8.5 3 6 9 6 14C6 18 8.7 21 12 21C15.3 21 18 18 18 14C18 9 15.5 3 12 3Z" />
        )}
        {allergen === "fish" && (
          <>
            <path d="M3 12C6 7.5 11.5 6.5 16.5 10.5L21 7.5V16.5L16.5 13.5C11.5 17.5 6 16.5 3 12Z" />
            <circle cx="8" cy="11.2" r="0.9" fill={style.fg} />
          </>
        )}
        {allergen === "dairy" && (
          <>
            <path d="M9 3H15V6.5L17 9.5V19C17 20.1 16.1 21 15 21H9C7.9 21 7 20.1 7 19V9.5L9 6.5V3Z" />
            <path d="M7 13H17" />
          </>
        )}
      </svg>
    </span>
  );
}
