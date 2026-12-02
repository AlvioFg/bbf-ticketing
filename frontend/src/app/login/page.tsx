"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { AuthScreen } from "@/components/AuthScreen";
import { api, setToken } from "@/lib/api";
import { getSavedEmail, setSavedEmail } from "@/lib/onboarding";

// page ini perlu diedit
export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [defaultEmail, setDefaultEmail] = useState("");

  useEffect(() => {
    const saved = getSavedEmail();
    if (saved) setDefaultEmail(saved);
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "");
    const save = form.get("save_password") === "on";
    try {
      const res = await api<{ token: string }>("/auth/login", {
        method: "POST",
        auth: false,
        body: JSON.stringify({
          email,
          password: form.get("password"),
        }),
      });
      setToken(res.token);
      if (save) setSavedEmail(email);
      else setSavedEmail(null);
      router.push("/sessions");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal masuk");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthScreen
      title="Sign in"
      subtitle="Welcome back to Bikini Bottom Fest"
      backHref="/"
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-2 text-sm font-semibold text-white">
          Email
          <input
            name="email"
            type="email"
            required
            defaultValue={defaultEmail}
            className="bbf-auth-input"
            placeholder="nama@kampus.ac.id"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-semibold text-white">
          Password
          <input name="password" type="password" required className="bbf-auth-input" />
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
