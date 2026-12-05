import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { AppDeviceRoot } from "@/components/AppDeviceRoot";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  title: "Bikini Bottom Fest — Tiket & Snack",
  description: "Tiket workshop gratis, pesan makanan via QRIS.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#041324",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} h-full antialiased`}
    >
      <body className="flex min-h-dvh min-h-svh flex-col bg-[var(--bbf-ink)] text-white">
        <AppDeviceRoot>{children}</AppDeviceRoot>
      </body>
    </html>
  );
}
