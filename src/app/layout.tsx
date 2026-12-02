import type { Metadata, Viewport } from "next";
import {
  Atkinson_Hyperlegible,
  Fraunces,
  JetBrains_Mono,
  Outfit,
} from "next/font/google";
import { AppProvider } from "@/context/AppContext";
import { RealtimeManager } from "@/components/realtime/RealtimeManager";
import { GuidedTour } from "@/components/GuidedTour";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const atkinson = Atkinson_Hyperlegible({
  variable: "--font-atkinson",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "PUB RUBIO — Pedidos Online | Desde 1987",
  description:
    "Carta oficial y pedidos online de Pub Rubio (Desde 1987). Montados, panninis, hamburguesas de carne ibérica y pizzas artesanales con filtro de alérgenos y recogida en barra.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Pub Rubio",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.svg", type: "image/svg+xml" },
      { url: "/icons/icon-512.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/icons/icon-192.svg", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#121411" },
    { media: "(prefers-color-scheme: light)", color: "#F7F3EC" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${fraunces.variable} ${outfit.variable} ${jetbrainsMono.variable} ${atkinson.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <div className="grain-overlay no-print" aria-hidden="true" />
        <AppProvider>
          {children}
          <RealtimeManager />
          <GuidedTour />
        </AppProvider>
      </body>
    </html>
  );
}
