"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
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
  summary?: { order_number: string; total_cents: number };
};

function TransactionContent() {
  const search = useSearchParams();
  const router = useRouter();
  const orderId = search.get("orderId") ?? "";
  const ticketId = search.get("ticketId") ?? "";
  const [amount, setAmount] = useState(0);
  const [payload, setPayload] = useState("");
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
      })
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Pembayaran gagal dimuat.")
      );
  }, [orderId]);

  useEffect(() => {
    const timer = setInterval(
      () => setCountdown((remaining) => Math.max(0, remaining - 1)),
      1000
    );
    return () => clearInterval(timer);
  }, []);

  const hours = String(Math.floor(countdown / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((countdown % 3600) / 60)).padStart(2, "0");
  const seconds = String(countdown % 60).padStart(2, "0");

  async function markPaid() {
    if (!paymentId) return;
    try {
      await api(`/payments/${paymentId}/simulate-paid`, { method: "POST" });
      if (ticketId) {
        router.push(`/ticket/${ticketId}?status=pending_whatsapp`);
      } else {
        router.push(`/food-ticket/${orderId}`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Pembayaran belum dapat dikonfirmasi.");
    }
  }

  return (
    <MobileShell
      title="TRANSACTION"
      subtitle="BIKINI BOTTOM FEST"
      backHref="/checkout"
    >
      <p className="mt-2 text-center text-lg font-semibold text-white/95">
        Selesaikan pembayaran dalam
      </p>
      <p className="mb-5 mt-1 text-center text-3xl font-extrabold tabular-nums tracking-[0.16em]">
        {hours} : {minutes} : {seconds}
      </p>

      <div className="bbf-panel-light p-5 shadow-xl">
        <p className="text-center text-sm font-medium text-slate-700">
          Scan atau unduh QR code, lalu bayar
        </p>
        <p className="mt-1 text-center text-base font-bold text-[var(--bbf-deep)]">
          {amount ? formatIdrFromCents(amount) : "—"}
        </p>
        <div className="mx-auto mt-4 flex h-52 w-52 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="text-center">
            <span className="block text-base font-black tracking-widest text-slate-800">
              QRIS
            </span>
            {/* Placeholder QR: ganti dengan gambar QR asli dari penyedia pembayaran. */}
            <span className="mt-1 block break-all bbf-mono text-[9px] leading-tight text-slate-500">
              {payload || "Menunggu…"}
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          if (!payload) return;
          const blob = new Blob([payload], { type: "text/plain" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "qris-bbf.txt";
          a.click();
          URL.revokeObjectURL(url);
        }}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#0b6aa8] py-3.5 font-semibold"
      >
        <span aria-hidden>⬇</span> Download QR code
      </button>

      <div className="mt-7 border-t border-white/30 pt-4">
        <h2 className="text-base font-bold">Ringkasan Pembayaran</h2>
        <div className="mt-3 flex items-center justify-between text-sm">
          <span className="text-white/85">Total Pembayaran</span>
          <span className="font-bold">{amount ? formatIdrFromCents(amount) : "—"}</span>
        </div>
      </div>

      {error ? <p className="mt-4 text-center text-sm text-red-200">{error}</p> : null}

      <button
        type="button"
        onClick={markPaid}
        disabled={!paymentId}
        className="mt-6 text-center text-xs font-semibold text-white/60 underline disabled:opacity-40"
      >
        Simulasi sudah bayar (dev)
      </button>

      <div className="mt-6 text-center">
        <Link href={ticketId ? `/ticket/${ticketId}` : "/food"} className="text-xs text-white/55 underline">
          Lewati ke tiket
        </Link>
      </div>
    </MobileShell>
  );
}

export default function PaymentPage() {
  return (
    <Suspense fallback={<div className="bbf-gradient bbf-page" />}>
      <TransactionContent />
    </Suspense>
  );
}
