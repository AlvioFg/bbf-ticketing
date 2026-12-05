"use client";

import type { ReactNode } from "react";
import { DeviceFrame } from "@/components/DeviceFrame";

/** Membungkus seluruh route dalam layar mobile-first (Android Compact di desktop). */
export function AppDeviceRoot({ children }: { children: ReactNode }) {
  return (
    <DeviceFrame screenClassName="bbf-app-screen">
      {children}
    </DeviceFrame>
  );
}
