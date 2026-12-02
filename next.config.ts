import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";
const nhostSub = (process.env.NEXT_PUBLIC_NHOST_SUBDOMAIN || "").trim();
const nhostRegion = (process.env.NEXT_PUBLIC_NHOST_REGION || "").trim();
const validNhost =
  /^[a-z0-9-]+$/.test(nhostSub) && /^[a-z0-9-]+$/.test(nhostRegion);

// Solo se permite hablar con el proyecto Nhost concreto (auth + graphql + websocket)
const nhostOrigins = validNhost
  ? [
      `https://${nhostSub}.auth.${nhostRegion}.nhost.run`,
      `https://${nhostSub}.graphql.${nhostRegion}.nhost.run`,
      `wss://${nhostSub}.graphql.${nhostRegion}.nhost.run`,
    ]
  : [];

const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      // Next.js necesita scripts inline para hidratar; 'unsafe-eval' solo en desarrollo
      `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self' data:",
      "img-src 'self' data: blob:",
      `connect-src 'self' ${nhostOrigins.join(" ")}${isDev ? " ws://localhost:*" : ""}`.trim(),
      "worker-src 'self'",
      "manifest-src 'self'",
      "media-src 'self'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "upgrade-insecure-requests",
    ].join("; "),
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
  {
    key: "X-DNS-Prefetch-Control",
    value: "on",
  },
  {
    key: "Cross-Origin-Opener-Policy",
    value: "same-origin",
  },
  {
    key: "Cross-Origin-Resource-Policy",
    value: "same-origin",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  productionBrowserSourceMaps: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        // El enlace de recuperación lleva un token: que nunca se filtre por Referer ni caché
        source: "/reset-password",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          {
            key: "Content-Type",
            value: "application/javascript; charset=utf-8",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
