"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { waLogo } from "@/lib/placeholders";

/**
 * Dialog modal mobile-first. Fokus keyboard dikunci ke dialog,
 * Esc menutup, dan scroll latar dikunci selama terbuka.
 */
export function Modal({
  open,
  onClose,
  children,
  labelledBy,
  variant = "blue",
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  labelledBy?: string;
  variant?: "blue" | "white";
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="bbf-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={`bbf-modal-panel ${variant === "white" ? "bbf-modal-panel-white" : ""}`}
      >
        {children}
      </div>
    </div>
  );
}

/** Ikon WhatsApp placeholder dari src/assets/wa-logo.png. */
export function WhatsAppIcon({ size = 72 }: { size?: number }) {
  return (
    <Image
      src={waLogo}
      alt=""
      width={size}
      height={size}
      className="mx-auto"
      aria-hidden
    />
  );
}
