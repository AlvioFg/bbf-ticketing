"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { AuthScreen } from "@/components/AuthScreen";
import { api, getToken, navigateToSessionsAfterAuth, setToken } from "@/lib/api";
import { getSavedEmail, setSavedEmail } from "@/lib/onboarding";

function readSavedEmail(): string {
  return getSavedEmail() ?? "";
}

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [defaultEmail] = useState(readSavedEmail);

  useEffect(() => {
    if (getToken()) {
      window.location.replace("/sessions");
    }
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;

    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const save = data.get("save_password") === "on";

    if (!email) {
      setError("Email wajib diisi.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Format email belum benar, contoh: nama@kampus.ac.id");
      return;
    }
    if (!password) {
      setError("Password wajib diisi.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await api<{ token: string }>("/auth/login", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ email, password }),
      });
      setToken(res.token);
      if (save) setSavedEmail(email);
      else setSavedEmail(null);
      navigateToSessionsAfterAuth();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal masuk");
      setLoading(false);
    }
  }

  return (
    <AuthScreen
      title="Sign in"
      subtitle="Welcome back to Bikini Bottom Fest"
      backHref="/"
    >
      <form
        id="bbf-login-form"
        onSubmit={onSubmit}
        className="flex flex-col gap-4"
        autoComplete="on"
        noValidate
      >
        <label className="flex flex-col gap-2 text-sm font-semibold text-white">
          Email
          <input
            name="email"
            type="email"
            required
            defaultValue={defaultEmail}
            className="bbf-auth-input"
            placeholder="nama@kampus.ac.id"
            autoComplete="username email"
            inputMode="email"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-semibold text-white">
          Password
          <input
            name="password"
            type="password"
            required
            className="bbf-auth-input"
            autoComplete="current-password"
          />
        </label>
        <label className="flex items-center gap-3 text-sm text-white/90">
          <input
            name="save_password"
            type="checkbox"
            defaultChecked={Boolean(defaultEmail)}
            className="h-4 w-4 rounded border-white/40 bg-transparent"
          />
          Save Password
        </label>
        {error ? <p className="text-sm text-red-200">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="bbf-auth-submit mt-2 w-full py-4 font-bold disabled:opacity-60"
        >
          {loading ? "Memuat…" : "Sign in"}
        </button>
        <p className="text-center text-sm text-white/80">
          Belum punya akun?{" "}
          <Link href="/register" className="font-semibold text-white underline">
            Sign up
          </Link>
        </p>
        <p className="text-center text-[11px] text-white/45">
          Demo: demo@bbf.test / password123
        </p>
      </form>
    </AuthScreen>
  );
}
