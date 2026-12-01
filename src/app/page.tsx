"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { MenuCatalog } from "@/components/MenuCatalog";
import { CartDrawer } from "@/components/CartDrawer";
import { AuthModal } from "@/components/AuthModal";
import { OrdersHistoryModal } from "@/components/OrdersHistoryModal";
import { AccessibilityToolbar } from "@/components/AccessibilityToolbar";
import { CookieBanner } from "@/components/CookieBanner";
import { Footer } from "@/components/Footer";
import { PwaManager } from "@/components/PwaManager";

export default function HomePage() {
  const [historyOpen, setHistoryOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar onOpenHistory={() => setHistoryOpen(true)} />
      <MenuCatalog onOpenHistory={() => setHistoryOpen(true)} />
      <Footer />
      <CartDrawer />
      <AuthModal />
      <OrdersHistoryModal
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
      />
      <AccessibilityToolbar />
      <CookieBanner />
      <PwaManager />
    </div>
  );
}
