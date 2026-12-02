"use client";

import Link from "next/link";

export function WelcomeSplash() {
  return (
    <div className="bbf-welcome min-h-dvh text-white">
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-between px-6 pb-12 pt-14">
        <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
          <div className="bbf-logo-lockup" aria-hidden>
            <span className="bbf-logo-bikini">BIKINI</span>
            <span className="bbf-logo-bottom">BOTTOM</span>
            <span className="bbf-logo-fest">FEST</span>
          </div>
          <div className="space-y-2 px-2">
            <p className="text-lg font-bold">Welcome to Bikini Bottom Fest!</p>
            <p className="text-sm leading-relaxed text-white/90">
              exciting experience while increasing knowledge with BBF
            </p>
          </div>
        </div>
        <Link
          href="/welcome/start"
          className="bbf-welcome-cta w-full max-w-sm py-4 text-center text-lg font-bold text-white"
        >
          Get started
        </Link>
      </div>
    </div>
  );
}
