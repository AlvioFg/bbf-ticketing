"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

function IconHome() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden>
      <path
        d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-8.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconBag() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden>
      <path
        d="M5.5 8.5h13l-.9 10.2a1.6 1.6 0 0 1-1.6 1.4H8a1.6 1.6 0 0 1-1.6-1.4L5.5 8.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function IconUser() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden>
      <circle cx="12" cy="8.5" r="3.6" stroke="currentColor" strokeWidth="1.7" />
      <path d="M4.8 20c.9-3.5 3.8-5.4 7.2-5.4s6.3 1.9 7.2 5.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function BottomNavInner({ placement = "page" }: { placement?: "page" | "fixed" }) {
  const pathname = usePathname();
  const tabs = [
    { id: "Beranda", href: "/sessions", Icon: IconHome, isOn: pathname.startsWith("/sessions") },
    { id: "Makanan", href: "/food", Icon: IconBag, isOn: pathname.startsWith("/food") },
    { id: "Profil", href: "/profile", Icon: IconUser, isOn: pathname.startsWith("/profile") },
  ];

  return (
    <nav
      className={`bbf-dock bbf-dock--page-end${placement === "fixed" ? " bbf-dock--fixed" : ""}`}
      aria-label="Navigasi utama"
    >
      {tabs.map(({ id, href, Icon, isOn }) => (
        <Link
          key={id}
          href={href}
          className={`bbf-dock-item ${isOn ? "is-active" : ""}`}
          aria-current={isOn ? "page" : undefined}
          aria-label={id}
        >
          <Icon />
          {isOn ? <span className="bbf-dock-dot" /> : null}
        </Link>
      ))}
    </nav>
  );
}

export function BottomNav({ placement = "page" }: { placement?: "page" | "fixed" }) {
  return (
    <Suspense fallback={null}>
      <BottomNavInner placement={placement} />
    </Suspense>
  );
}
