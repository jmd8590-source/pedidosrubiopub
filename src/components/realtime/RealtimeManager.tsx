"use client";

import { OwnerOrderAlerts } from "@/components/realtime/OwnerOrderAlerts";
import { CustomerOrderWatcher } from "@/components/realtime/CustomerOrderWatcher";

export function RealtimeManager() {
  return (
    <>
      <OwnerOrderAlerts />
      <CustomerOrderWatcher />
    </>
  );
}
