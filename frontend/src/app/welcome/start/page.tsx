"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function WelcomeStartPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/login");
  }, [router]);

  return (
    <div className="bbf-gradient bbf-page flex items-center justify-center text-white/70">
      Memuat…
    </div>
  );
}
