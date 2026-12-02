import Link from "next/link";
import type { ReactNode } from "react";

export function AuthScreen({
  title,
  subtitle,
  backHref = "/",
  children,
}: {
  title: string;
  subtitle: string;
  backHref?: string;
  children: ReactNode;
}) {
  return (
    <div className="bbf-gradient min-h-dvh text-white">
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-8 pt-6">
        <header className="mb-8 flex items-center">
          <Link
            href={backHref}
            className="bbf-auth-back flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-white/10 text-xl backdrop-blur-sm"
            aria-label="Kembali"
          >
            ‹
          </Link>
          <div className="flex-1 text-center pr-11">
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            <p className="mt-2 text-sm text-white/85">{subtitle}</p>
          </div>
        </header>
        <main className="flex flex-1 flex-col">{children}</main>
      </div>
    </div>
  );
}
