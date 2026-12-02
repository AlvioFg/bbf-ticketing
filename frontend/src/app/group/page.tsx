"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import { api } from "@/lib/api";

export default function GroupJoinPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function lookup(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const res = await api<{
        group: { program_session_id: number; code: string };
      }>(`/seat-groups/${code.toUpperCase()}`, { auth: false });
      sessionStorage.setItem("bbf_group_code", res.group.code);
      setSessionId(res.group.program_session_id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kode tidak valid");
    }
  }

  return (
    <MobileShell title="DUDUK BARENG" subtitle="BIKINI BOTTOM FEST" backHref="/sessions">
      <div className="bbf-card space-y-4 p-5 text-sm leading-relaxed text-white/85">
        <p>
          Temanmu membuat kode setelah memilih kursi. Masukkan kode, lalu pilih kursi
          yang bersebelahan. Satu tiket per akun per sesi.
        </p>
        <form onSubmit={lookup} className="flex gap-2">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            maxLength={8}
            required
            className="bbf-input flex-1 font-mono text-lg tracking-[0.35em]"
            placeholder="KODE"
          />
          <button type="submit" className="bbf-btn-primary shrink-0 px-4">
            Cek
          </button>
        </form>
        {error ? <p className="text-red-200">{error}</p> : null}
        {sessionId ? (
          <button
            type="button"
            onClick={() => router.push(`/sessions/${sessionId}/seats`)}
            className="bbf-pill w-full bg-[var(--bbf-panel)] py-3 font-bold text-white"
          >
            Pilih kursi grup
          </button>
        ) : null}
      </div>
    </MobileShell>
  );
}
