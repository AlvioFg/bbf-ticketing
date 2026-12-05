"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AvatarPicker } from "@/components/AvatarPicker";
import { BottomNav } from "@/components/BottomNav";
import { api, getToken, logout } from "@/lib/api";
import { avatarSrc, type AvatarKey } from "@/lib/avatars";

type User = {
  name: string;
  email: string;
  phone: string;
  avatar_key: string;
};

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    api<{ user: User }>("/auth/me")
      .then((res) => setUser(res.user))
      .catch((e) => setError(e.message));
  }, [router]);

  async function onAvatarPick(key: AvatarKey) {
    setSaving(true);
    setError(null);
    try {
      const res = await api<{ user: User }>("/auth/profile", {
        method: "PATCH",
        body: JSON.stringify({ avatar_key: key }),
      });
      setUser(res.user);
      setPickerOpen(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menyimpan avatar");
    } finally {
      setSaving(false);
    }
  }

  function onLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <div className="bbf-gradient bbf-page bbf-page--stack bbf-with-dock text-white">
      <div className="bbf-page-inner relative z-10 mx-auto flex w-full max-w-md min-h-0 flex-1 flex-col px-4 pb-4">
        <header className="bbf-page-header mb-4">
          <div className="grid grid-cols-[2.75rem_1fr_2.75rem] items-start gap-2">
            <Link href="/sessions" className="bbf-back-btn" aria-label="Kembali">
              ‹
            </Link>
            <div className="pt-0.5 text-center">
              <p className="bbf-subtitle-screen">BIKINI BOTTOM FEST</p>
              <h1 className="bbf-title-screen mt-1">PROFILE</h1>
            </div>
            <span />
          </div>
        </header>

        {user ? (
          <>
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="mx-auto mt-8 block rounded-full border-[5px] border-[var(--bbf-gold)] p-1"
              aria-label="Ganti avatar"
            >
              <Image
                src={avatarSrc(user.avatar_key)}
                alt="Avatar"
                width={112}
                height={112}
                className="h-28 w-28 rounded-full bg-white object-cover"
              />
            </button>
            <p className="mt-2 text-center text-xs text-white/65">
              Ketuk untuk ganti avatar
              {saving ? " · menyimpan…" : ""}
            </p>

            <div className="bbf-profile-card mt-8">
              <ProfileRow label="Username" value={user.name} />
              <ProfileRow label="Email" value={user.email} />
              <ProfileRow label="No." value={user.phone} />
              <Link href="/transactions" className="bbf-profile-row-link">
                <span>Riwayat Transaksi</span>
                <span aria-hidden>›</span>
              </Link>
              <Link href="/help" className="bbf-profile-row-link">
                <span className="flex items-center gap-2">
                  <span className="bbf-info-icon" aria-hidden>
                    i
                  </span>
                  Pusat Bantuan
                </span>
                <span aria-hidden>›</span>
              </Link>
            </div>
          </>
        ) : (
          <p className="mt-12 text-center text-sm text-white/70">Memuat profil…</p>
        )}

        {error ? (
          <p className="mt-4 text-center text-sm text-red-200">{error}</p>
        ) : null}

        <button
          type="button"
          onClick={onLogout}
          className="bbf-profile-logout mt-6 flex w-full items-center justify-center gap-2 py-4 font-semibold"
        >
          <span aria-hidden>⎋</span>
          Log Out
        </button>
      </div>
      <div className="bbf-page-footer">
        <BottomNav />
      </div>
      {pickerOpen && user ? (
        <AvatarPicker
          current={user.avatar_key}
          onSelect={onAvatarPick}
          onClose={() => setPickerOpen(false)}
        />
      ) : null}
    </div>
  );
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="bbf-profile-row">
      <span className="text-white/75">{label}</span>
      <span className="max-w-[58%] truncate text-right font-semibold">
        {value}
      </span>
    </div>
  );
}
