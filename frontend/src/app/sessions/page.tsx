"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { BottomNav } from "@/components/BottomNav";
import { MobileShell } from "@/components/MobileShell";
import { SessionPosterCarousel } from "@/components/SessionPosterCarousel";
import { api, getToken } from "@/lib/api";
import { avatarSrc } from "@/lib/avatars";

type Session = {
  id: number;
  title: string;
  speaker_name: string;
  session_number: number;
  starts_at: string;
  poster_url: string | null;
};

type User = { name: string; avatar_key: string };

function SessionsContent() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    api<{ user: User }>("/auth/me")
      .then((res) => setUser(res.user))
      .catch(() => {
        /* header tetap tampil tanpa nama */
      });
  }, [router]);

  useEffect(() => {
    let cancelled = false;

    api<{ sessions: Session[] }>("/event", { auth: false })
      .then((data) => {
        if (!cancelled) setSessions(data.sessions.slice(0, 2));
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "Gagal memuat sesi.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const firstName = user?.name?.split(" ")[0] ?? "";

  return (
    <>
      <MobileShell
        withBottomNav
        footer={<BottomNav />}
        greeting={
          <div>
            <p className="text-2xl font-extrabold leading-tight">
              Hallo <span className="text-[#4db5ff]">{firstName || "Sobat BBF"}!</span>
            </p>
            <p className="mt-1 text-sm text-white/80">Lihat para Pemateri hari ini</p>
          </div>
        }
        rightSlot={
          <Link
            href="/profile"
            className="bbf-header-avatar-link"
            aria-label="Buka profil"
          >
            <Image
              src={avatarSrc(user?.avatar_key)}
              alt=""
              width={48}
              height={48}
              className="bbf-header-avatar-img"
            />
          </Link>
        }
      >
        <div className="text-center">
          <h2 className="text-2xl font-bold">
            Choose <span className="text-[#4db5ff]">Speaker</span>
          </h2>
          <p className="mx-auto mt-2 max-w-[16rem] text-sm leading-relaxed text-white/80">
            Come choose a speaker to broaden your experience today!
          </p>
        </div>
        {error ? <p className="mt-3 text-center text-sm text-red-200">{error}</p> : null}
        {loading ? (
          <div className="mt-6 flex flex-1 items-center justify-center gap-2 text-sm text-white/70">
            <span className="bbf-spinner" aria-hidden /> Memuat sesi…
          </div>
        ) : sessions.length > 0 ? (
          <div className="mt-4 flex min-h-0 flex-1 flex-col">
            <SessionPosterCarousel sessions={sessions} />
          </div>
        ) : (
          <div className="mt-6 rounded-2xl bg-white/10 p-8 text-center text-sm text-white/70">
            Belum ada sesi
          </div>
        )}
      </MobileShell>
    </>
  );
}

export default function SessionsPage() {
  return (
    <Suspense fallback={<div className="bbf-gradient bbf-page" />}>
      <SessionsContent />
    </Suspense>
  );
}
