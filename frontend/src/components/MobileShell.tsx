"use client";

import Link from "next/link";
import type { ReactNode } from "react";

/** Header halaman dengan judul tengah + tombol kembali, opsional baris sapaan. */
export function MobileShell({
  children,
  backHref,
  title,
  subtitle = "BIKINI BOTTOM FEST",
  rightSlot,
  greeting,
  withBottomNav,
  footer,
  pageClassName,
}: {
  children: ReactNode;
  backHref?: string;
  title?: string;
  subtitle?: string;
  rightSlot?: ReactNode;
  /** Header bergaya "Hallo nama" (tanpa judul tengah). */
  greeting?: ReactNode;
  /** Nav bawah di akhir halaman (bukan fixed). */
  withBottomNav?: boolean;
  footer?: ReactNode;
  pageClassName?: string;
}) {
  const stackNav = withBottomNav || Boolean(footer);
  const hasTitleRow = Boolean(title || subtitle || backHref || rightSlot);

  const backLink = backHref ? (
    <Link href={backHref} className="bbf-back-btn" aria-label="Kembali">
      ‹
    </Link>
  ) : null;

  return (
    <div
      className={`bbf-gradient bbf-page text-white${stackNav ? " bbf-page--stack bbf-with-dock" : ""}${pageClassName ? ` ${pageClassName}` : ""}`}
    >
      <div className="bbf-page-inner relative z-10 mx-auto flex w-full min-h-0 flex-1 flex-col px-4 pb-4">
        {greeting ? (
          <header className="bbf-page-header bbf-page-header--greeting mb-4">
            {backHref ? (
              <div className="grid grid-cols-[2.75rem_1fr_2.75rem] items-start gap-x-2">
                {backLink}
                <div className="min-w-0">{greeting}</div>
                {rightSlot ? (
                  <div className="bbf-header-profile-slot">{rightSlot}</div>
                ) : (
                  <span aria-hidden />
                )}
              </div>
            ) : (
              <div className="bbf-greeting-bar">
                <div className="bbf-greeting-bar-text min-w-0">{greeting}</div>
                {rightSlot ? (
                  <div className="bbf-header-profile-slot shrink-0">{rightSlot}</div>
                ) : null}
              </div>
            )}
          </header>
        ) : hasTitleRow ? (
          <header
            className={`bbf-page-header mb-4 ${
              backHref || rightSlot
                ? "grid grid-cols-[2.75rem_1fr_2.75rem] items-start gap-2"
                : "text-center"
            }`}
          >
            {backHref ? (
              backLink
            ) : rightSlot ? (
              <span />
            ) : null}
            <div className={backHref || rightSlot ? "pt-0.5 text-center" : ""}>
              {subtitle ? <p className="bbf-subtitle-screen">{subtitle}</p> : null}
              {title ? <h1 className="bbf-title-screen mt-1">{title}</h1> : null}
            </div>
            {rightSlot ?? (backHref ? <span /> : null)}
          </header>
        ) : null}
        <main className="flex min-h-0 flex-1 flex-col">{children}</main>
      </div>
      {footer ? <div className="bbf-page-footer">{footer}</div> : null}
    </div>
  );
}
