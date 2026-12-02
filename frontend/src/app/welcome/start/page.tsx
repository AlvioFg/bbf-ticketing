"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { markWelcomeSeen } from "@/lib/onboarding";

export default function WelcomeStartPage() {
  const router = useRouter();

  useEffect(() => {
    markWelcomeSeen();
    router.replace("/register");
  }, [router]);

  return (
    <div className="bbf-gradient flex min-h-dvh items-center justify-center text-white/70">
      Memuat…
    </div>
  );
}
