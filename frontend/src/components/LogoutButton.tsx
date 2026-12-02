"use client";

import { useRouter } from "next/navigation";
import { logout } from "@/lib/api";

export function LogoutButton() {
  const router = useRouter();

  function onLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <button
      type="button"
      onClick={onLogout}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-[10px] font-bold uppercase tracking-wide backdrop-blur-sm hover:bg-white/20"
      aria-label="Keluar"
      title="Keluar"
    >
      Out
    </button>
  );
}
