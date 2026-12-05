import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import signInBackground from "@/assets/signin-background.png";

/**
 * Ganti `src/assets/signin-background.png` dengan foto sendiri (nama file tetap).
 * Dipakai halaman Sign in & Sign up — di-bundle oleh Next (tanpa bergantung folder public).
 */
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
    <div className="bbf-gradient bbf-page text-white">
      <div className="bbf-auth-bg" aria-hidden>
        <Image
          src={signInBackground}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="bbf-auth-bg-overlay" />
      </div>
      <div className="relative z-10 mx-auto flex h-full min-h-0 w-full flex-col px-5 pb-8 pt-6">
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
