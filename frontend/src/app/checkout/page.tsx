"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { BookingSteps } from "@/components/BookingSteps";
import { MobileShell } from "@/components/MobileShell";
import { api } from "@/lib/api";
import { formatIdrFromCents } from "@/lib/money";

type PaymentResponse = {
  payment: {
    id: number;
    amount_cents: number;
    qris_payload: string;
    expires_at: string;
  };
};

function CheckoutContent() {
  const search = useSearchParams();
  const ticketId = search.get("ticketId") ?? "";
  const orderId = search.get("orderId") ?? "";
  const router = useRouter();
  const [amount, setAmount] = useState(0);
  const [payload, setPayload] = useState("");
  const [expires, setExpires] = useState("");
  const [paymentId, setPaymentId] = useState<number | null>(null);
  const [countdown, setCountdown] = useState(30 * 60);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) return;
    api<PaymentResponse>(`/food-orders/${orderId}/qris`, { method: "POST" })
      .then((res) => {
        setPaymentId(res.payment.id);
        setAmount(res.payment.amount_cents);
        setPayload(res.payment.qris_payload);
        setExpires(res.payment.expires_at);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Pembayaran gagal dimuat."));
  }, [orderId]);

  useEffect(() => {
    const timer = setInterval(() => setCountdown((remaining) => Math.max(0, remaining - 1)), 1000);
    return () => clearInterval(timer);
  }, []);

  const minutes = String(Math.floor(countdown / 60)).padStart(2, "0");
  const seconds = String(countdown % 60).padStart(2, "0");

  async function confirmBooking() {
    if (!ticketId) {
      setError("Booking kursi tidak ditemukan.");
      return;
    }
    try {
      const result = await api<{ message?: string; ticket?: { status: string } }>(
        `/tickets/${ticketId}/checkout`,
        {
          method: "POST",
          body: JSON.stringify({ food_order_id: null }),
        }
      );
      router.push(`/ticket/${ticketId}?status=${result.ticket?.status ?? "pending_whatsapp"}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Konfirmasi gagal. Coba lagi.");
    }
  }

  async function markPaid() {
    if (!paymentId) return;
    try {
      await api(`/payments/${paymentId}/simulate-paid`, { method: "POST" });
      router.push(`/ticket/${ticketId}?status=pending_whatsapp`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Pembayaran belum dapat dikonfirmasi.");
    }
  }

  return (
    <MobileShell title="TRANSACTION" subtitle="BIKINI BOTTOM FEST" backHref={`/food?ticketId=${ticketId}`}>
      <BookingSteps active="pay" />
      {orderId ? (
        <>
          <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-white/75">Selesaikan pembayaran dalam</p>
          <p className="my-4 text-center text-3xl font-extrabold tabular-nums tracking-[0.2em]">00 : {minutes} : {seconds}</p>
          <div className="bbf-panel-light p-4 shadow-xl">
            <p className="text-center text-xs font-medium text-slate-600">Scan atau unduh QR code, lalu bayar melalui QRIS</p>
            <p className="mt-2 text-center text-2xl font-extrabold text-[var(--bbf-deep)]">{formatIdrFromCents(amount)}</p>
            <div className="mx-auto mt-4 flex h-48 w-48 flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-center text-xs text-slate-500">
              <span className="text-lg font-bold text-slate-700">QRIS</span>
              <span className="mt-2 px-2 font-mono text-[10px] break-all">{payload || "Menunggu…"}</span>
            </div>
            <p className="mt-3 text-center text-[10px] text-slate-500">Tunai hanya di kiosk touchscreen (aplikasi kasir terpisah).</p>
          </div>
          <button type="button" onClick={markPaid} className="bbf-btn-primary mt-5 w-full">Simulasi sudah bayar (dev)</button>
          {expires ? <p className="mt-3 text-center text-[11px] text-white/55">Kedaluwarsa server: {new Date(expires).toLocaleTimeString("id-ID")}</p> : null}
        </>
      ) : (
        <div className="bbf-card space-y-4 p-5 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-2xl" aria-hidden>✓</div>
          <h2 className="text-lg font-bold">Konfirmasi pemesanan tiket</h2>
          <p className="text-sm leading-relaxed text-white/75">
            Tiket workshop gratis. Setelah kamu konfirmasi, bot WhatsApp akan mengirim pertanyaan konfirmasi. Admin akan menyetujui sebelum tiket aktif.
          </p>
          <button type="button" onClick={confirmBooking} className="bbf-btn-primary w-full">Confirm</button>
        </div>
      )}
      {error ? <p className="mt-3 text-center text-sm text-red-200">{error}</p> : null}
    </MobileShell>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="bbf-gradient min-h-dvh" />}>
      <CheckoutContent />
    </Suspense>
  );
}
