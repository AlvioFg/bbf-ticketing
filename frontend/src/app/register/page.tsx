"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { AuthScreen } from "@/components/AuthScreen";
import { api, setToken } from "@/lib/api";
import { setSavedEmail } from "@/lib/onboarding";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirm = String(form.get("password_confirm") ?? "");
    if (password !== confirm) {
      setError("Konfirmasi kata sandi tidak cocok.");
      setLoading(false);
      return;
    }
    const email = String(form.get("email") ?? "");
    const save = form.get("save_password") === "on";
    try {
      const res = await api<{ token: string }>("/auth/register", {
        method: "POST",
        auth: false,
        body: JSON.stringify({
          name: form.get("name"),
          email,
          phone: form.get("phone"),
          password,
          avatar_key: "1",
        }),
      });
      setToken(res.token);
      if (save) setSavedEmail(email);
      router.push("/sessions");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal daftar");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthScreen
      title="Sign up"
      subtitle="Create your Bikini Bottom Fest account"
      backHref="/"
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <AuthField label="Username" name="name" type="text" required />
        <AuthField label="Email" name="email" type="email" required />
        <AuthField label="No. HP" name="phone" type="tel" required />
        <AuthField label="Password" name="password" type="password" required />
        <AuthField
          label="Konfirmasi Password"
          name="password_confirm"
          type="password"
          required
        />
        <label className="flex items-center gap-3 text-sm text-white/90">
          <input
            name="save_password"
            type="checkbox"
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
          Create account
        </button>
        <p className="text-center text-sm text-white/80">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-semibold text-white underline">
            Masuk
          </Link>
        </p>
      </form>
    </AuthScreen>
  );
}

function AuthField({
  label,
  name,
  type,
  required,
}: {
  label: string;
  name: string;
  type: string;
  required?: boolean;
}) {
  return (
    <label className="flex flex-col gap-2 text-sm font-semibold text-white">
      {label}
      <input name={name} type={type} required={required} className="bbf-auth-input" />
    </label>
  );
}
