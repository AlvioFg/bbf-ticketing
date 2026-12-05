"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getToken } from "@/lib/api";

const WelcomeSplash = dynamic(
  () =>
    import("@/components/WelcomeSplash").then((m) => ({
      default: m.WelcomeSplash,
    })),
  {
    loading: () => (
      <div className="bbf-welcome bbf-page bg-linear-to-b from-[#5fc9e8] to-[#c9a66b]" />
    ),
  }
);

export default function Home() {
  const router = useRouter();
  const [authed] = useState(
    () => typeof window !== "undefined" && !!getToken()
  );

  useEffect(() => {
    if (authed) router.replace("/sessions");
  }, [authed, router]);

  if (authed) {
    return (
      <div className="bbf-gradient bbf-page flex items-center justify-center text-white/70">
        <span className="bbf-spinner" aria-hidden /> Memuat…
      </div>
    );
  }

  return <WelcomeSplash />;
}
