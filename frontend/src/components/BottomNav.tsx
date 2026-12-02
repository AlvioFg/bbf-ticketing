"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

function BottomNavInner() {
  const pathname = usePathname();
  const tabs = [
    { id: "home", href: "/sessions", icon: "⌂", isOn: pathname.startsWith("/sessions") },
    { id: "food", href: "/sessions?tab=food", icon: "▢", isOn: pathname === "/food" },
    { id: "tickets", href: "/transactions", icon: "▦", isOn: pathname.startsWith("/transactions") },
    { id: "profile", href: "/profile", icon: "☺", isOn: pathname.startsWith("/profile") },
  ];

  return (
    <nav className="bbf-dock" aria-label="Navigasi utama">
      {tabs.map((tab) => (
        <Link
          key={tab.id}
          href={tab.href}
          className={`bbf-dock-item ${tab.isOn ? "is-active" : ""}`}
          aria-current={tab.isOn ? "page" : undefined}
          aria-label={tab.id}
        >
          <span className="text-xl leading-none" aria-hidden>{tab.icon}</span>
          {tab.isOn ? <span className="bbf-dock-dot" /> : null}
        </Link>
      ))}
    </nav>
  );
}

export function BottomNav() {
  return (
    <Suspense fallback={null}>
      <BottomNavInner />
    </Suspense>
  );
}
