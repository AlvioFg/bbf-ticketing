"use client";

import { useParams, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { BookingSteps } from "@/components/BookingSteps";
import { MobileShell } from "@/components/MobileShell";
import { api } from "@/lib/api";

function readTicketId(): string {
  if (typeof window === "undefined") return "";
  return sessionStorage.getItem("bbf_ticket_id") ?? "";
}

function ConfirmBotContent() {
  const router = useRouter();
  const params = useParams<{ sessionId: string }>();
  const [ticketId] = useState(readTicketId);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function answer(yes: boolean) {
    if (!ticketId) {
      setError("Data booking tidak ditemukan. Pilih kursi lagi.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      if (!yes) {
        await api(`/tickets/${ticketId}/deny-bot`, { method: "POST" });
        sessionStorage.removeItem("bbf_ticket_id");
        router.push("/sessions");
        return;
      }
      const result = await api<{ ticket: { status: string }; message: string }>(
        `/tickets/${ticketId}/confirm-bot`,
        { method: "POST", body: JSON.stringify({}) }
      );
      setConfirmed(true);
      sessionStorage.setItem("bbf_ticket_status", result.ticket.status);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Konfirmasi gagal");
    } finally {
      setLoading(false);
    }
  }

  return (
    <MobileShell
      title="KONFIRMASI"
      subtitle="BIKINI BOTTOM FEST"
      backHref={`/sessions/${params.sessionId}/seats`}
    >
      <BookingSteps active="bot" />
      <div className="bbf-card space-y-5 p-5">
        {!confirmed ? (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/12 text-3xl" aria-hidden>
              ✉
            </div>
            <h2 className="text-center text-xl font-extrabold leading-snug">
              Kamu benar-benar ingin memesan kursi ini?
            </h2>
            <p className="text-center text-sm leading-relaxed text-white/75">
              Bot WhatsApp akan mengirim pertanyaan konfirmasi. Jika kamu setuju,
              booking ditinjau panitia sebelum tiket aktif. Kursi ditahan maksimal
              15 menit setelah konfirmasi bot.
            </p>
            <p className="rounded-xl bg-white/10 px-3 py-2 text-center text-xs text-white/70">
              Booking #{ticketId || "—"} · tiket belum diterbitkan
            </p>
            {error ? <p className="text-center text-sm text-red-200">{error}</p> : null}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => answer(false)}
                disabled={loading}
                className="bbf-btn-ghost flex-1 text-sm"
              >
                Tidak perlu
              </button>
              <button
                type="button"
                onClick={() => answer(true)}
                disabled={loading}
                className="bbf-btn-primary flex-1 bg-sky-500 text-white disabled:opacity-60"
              >
                {loading ? "Mengirim…" : "Ya, konfirmasi"}
              </button>
            </div>
          </>
        ) : (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-400/20 text-3xl text-emerald-200" aria-hidden>
              ✓
            </div>
            <h2 className="text-xl font-extrabold">Konfirmasi terkirim</h2>
            <p className="text-sm leading-relaxed text-white/75">
              Booking sedang menunggu persetujuan panitia. Kamu boleh pilih snack
              lebih dulu; tiket masuk baru aktif setelah disetujui.
            </p>
            <button
              type="button"
              onClick={() => router.push("/sessions?tab=food")}
              className="bbf-btn-primary w-full"
            >
              Pilih makanan
            </button>
          </div>
        )}
      </div>
    </MobileShell>
  );
}

export default function ConfirmBotPage() {
  return (
    <Suspense fallback={<div className="bbf-gradient bbf-page" />}>
      <ConfirmBotContent />
    </Suspense>
  );
}
