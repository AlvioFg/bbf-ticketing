"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { WelcomeSplash } from "@/components/WelcomeSplash";
import { getToken } from "@/lib/api";
import { hasSeenWelcome } from "@/lib/onboarding";

export default function Home() {
  const router = useRouter();
  const [view, setView] = useState<"loading" | "welcome" | "done">("loading");

  useEffect(() => {
    if (getToken()) {
      router.replace("/sessions");
      return;
    }
    if (hasSeenWelcome()) {
      router.replace("/login");
      return;
    }
    setView("welcome");
  }, [router]);

  if (view === "welcome") return <WelcomeSplash />;
  return (
    <div className="bbf-gradient flex min-h-dvh items-center justify-center text-white/70">
      Memuat…
    </div>
  );
}
