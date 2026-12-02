import Link from "next/link";
import type { ReactNode } from "react";

export function MobileShell({
  children,
  backHref,
  title,
  subtitle = "BIKINI BOTTOM FEST",
  rightSlot,
}: {
  children: ReactNode;
  backHref?: string;
  title?: string;
  subtitle?: string;
  rightSlot?: ReactNode;
}) {
  return (
    <div className="bbf-gradient min-h-dvh text-white">
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pb-6 pt-5">
        <header className="mb-5 flex items-center gap-3">
          {backHref ? (
            <Link
              href={backHref}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-lg backdrop-blur-sm"
              aria-label="Kembali"
            >
              ‹
            </Link>
          ) : (
            <div className="h-11 w-11 shrink-0" />
          )}
          <div className="flex-1 text-center">
            {subtitle ? (
              <p className="bbf-subtitle-screen">{subtitle}</p>
            ) : null}
            {title ? <h1 className="bbf-title-screen mt-1">{title}</h1> : null}
          </div>
          {rightSlot ?? <div className="h-11 w-11 shrink-0" />}
        </header>
        <main className="flex flex-1 flex-col">{children}</main>
      </div>
    </div>
  );
}
