"use client";

/** Ganti: `public/welcome/background.png`, `public/welcome/logo.png` (nama file tetap). */
import Image from "next/image";
import Link from "next/link";
import { markWelcomeSeen } from "@/lib/onboarding";

export function WelcomeSplash() {
  function onLeaveWelcome() {
    markWelcomeSeen();
  }

  return (
    <div className="bbf-welcome bbf-page text-white">
        <div className="bbf-welcome-bg" aria-hidden>
          <Image
            src="/welcome/background.png"
            alt=""
            fill
            priority
            fetchPriority="high"
            quality={72}
            sizes="100vw"
            className="object-cover object-[center_42%]"
          />
        </div>

        <div className="relative z-10 mx-auto flex h-full min-h-0 w-full flex-col px-6 pb-10 pt-12">
          <div className="flex flex-1 flex-col items-center pt-[6vh] text-center">
            <div className="bbf-welcome-logo-wrap">
              <Image
                src="/welcome/logo.png"
                alt="Bikini Bottom Fest"
                width={280}
                height={140}
                quality={80}
                sizes="(max-width: 480px) 72vw, 280px"
                className="h-auto w-[min(72vw,280px)] object-contain drop-shadow-lg"
              />
            </div>

            <div className="mt-8 max-w-[18rem] space-y-2.5">
              <h1 className="text-[1.05rem] border-spacing-1.5 font-bold leading-snug tracking-tight">
                Welcome to Bikini Bottom Fest!
              </h1>
              <p className="text-sm font-light leading-relaxed text-white/88">
                exciting experience while increasing knowledge with BBF
              </p>
            </div>
          </div>

          <div className="mt-auto flex flex-col items-center pb-6">
            <Link
              href="/login"
              onClick={onLeaveWelcome}
              className="bbf-welcome-cta w-full max-w-[19.5rem] py-4 text-center text-lg font-bold text-white transition-opacity hover:opacity-95">
              Get started
            </Link>
          </div>
        </div>
    </div>
  );
}
