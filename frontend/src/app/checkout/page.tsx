"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import { Modal, WhatsAppIcon } from "@/components/Modal";
import { api } from "@/lib/api";
import { cashLogo, qrisLogo } from "@/lib/placeholders";
import { formatIdrFromCents } from "@/lib/money";

type OrderItem = { name: string; quantity: number; unit_price_cents: number };

type OrderSummary = {
  id: number;
  order_number: string;
  total_cents: number;
  items: OrderItem[];
};

function ComboSummary({ items }: { items: OrderItem[] }) {
  const packed = items
    .map((item) => `${item.name} ${item.quantity}×`)
    .join(" • ");
  return <p className="text-xs text-white/75">{packed || "—"}</p>;
}

function CheckoutContent() {
  const search = useSearchParams();
  const router = useRouter();
  const ticketId = search.get("ticketId") ?? "";
  const orderId = search.get("orderId") ?? "";
  const fromSeat = search.get("from") === "seat";
  const sessionId = search.get("sessionId") ?? "";
  const foodOnly = search.get("mode") === "food-only" || (!ticketId && !!orderId);

  // Kembali dari ORDER CONFIRM: alur tiket → halaman seat (bukan halaman makanan).
  const backHref = fromSeat
    ? sessionId
      ? `/sessions/${sessionId}/seats`
      : "/sessions"
    : ticketId
      ? `/food?ticketId=${ticketId}`
      : "/food?mode=food-only";

  const [order, setOrder] = useState<OrderSummary | null>(null);
  const [method, setMethod] = useState<"qris" | "cash" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [cashOpen, setCashOpen] = useState(false);

  useEffect(() => {
    if (!orderId) return;
    api<{ order: OrderSummary }>(`/food-orders/${orderId}`)
      .then((res) => setOrder(res.order))
      .catch((e) => setError(e instanceof Error ? e.message : "Pesanan gagal dimuat."));
  }, [orderId]);

  async function onContinue() {
    if (!method) {
      setError("Pilih metode pembayaran terlebih dahulu.");
      return;
    }
    if (!orderId && !ticketId) {
      setError("Data pesanan tidak ditemukan.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      if (method === "cash") {
        if (orderId) {
          await api(`/food-orders/${orderId}/cash`, { method: "POST" });
        }
        setCashOpen(true);
        return;
      }

      if (orderId) {
        const res = await api<{ payment: { id: number } }>(
          `/food-orders/${orderId}/qris`,
          { method: "POST" }
        );
        sessionStorage.setItem("bbf_payment_id", String(res.payment.id));
        router.push(
          `/payment?orderId=${orderId}&paymentId=${res.payment.id}${ticketId ? `&ticketId=${ticketId}` : ""}`
        );
        return;
      }

      if (ticketId) {
        const result = await api<{ ticket?: { status: string } }>(
          `/tickets/${ticketId}/checkout`,
          { method: "POST", body: JSON.stringify({ food_order_id: null }) }
        );
        router.push(
          `/ticket/${ticketId}?status=${result.ticket?.status ?? "pending_whatsapp"}`
        );
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Konfirmasi gagal. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  function finishCash() {
    setCashOpen(false);
    if (foodOnly && orderId) {
      router.push(`/food-ticket/${orderId}`);
      return;
    }
    router.push(ticketId ? `/ticket/${ticketId}?status=pending_whatsapp` : "/sessions");
  }

  const itemCount = order?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return (
    <MobileShell
      title="ORDER CONFIRM"
      subtitle="BIKINI BOTTOM FEST"
      backHref={backHref}
    >
      <section className="bbf-order-block">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-bold">{orderId ? "Pesanan kamu" : "Tiket masuk"}</h2>
            {order ? <ComboSummary items={order.items} /> : (
              <p className="text-xs text-white/70">Tiket workshop gratis</p>
            )}
          </div>
          <p className="shrink-0 text-base font-semibold">
            {order ? formatIdrFromCents(order.total_cents) : "Gratis"}
          </p>
        </div>
        {order ? (
          <div className="mt-3 flex justify-end">
            <span className="bbf-pill border border-white/60 px-4 py-1.5 text-xs font-semibold">
              {itemCount} items
            </span>
          </div>
        ) : null}
      </section>

      <div className="bbf-order-total">
        <span className="text-base font-bold">Total payment</span>
        <span className="text-base font-bold">
          {order ? formatIdrFromCents(order.total_cents) : "Rp 0"}
        </span>
      </div>

      <h2 className="mt-8 text-xl font-bold">Payment method</h2>
      <div className="mt-4 flex flex-col gap-3">
        <button
          type="button"
          onClick={() => setMethod("qris")}
          aria-pressed={method === "qris"}
          className="bbf-pay-option"
        >
          <span className="bbf-pay-logo">
            <Image src={qrisLogo} alt="" width={92} height={44} className="h-full w-full object-contain" />
          </span>
          <span className="flex-1 text-left text-lg">QRIS</span>
          <span className={`bbf-radio ${method === "qris" ? "is-on" : ""}`} aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => setMethod("cash")}
          aria-pressed={method === "cash"}
          className="bbf-pay-option"
        >
          <span className="bbf-pay-logo">
            <Image src={cashLogo} alt="" width={92} height={44} className="h-full w-full object-contain" />
          </span>
          <span className="flex-1 text-left text-lg">Tunai</span>
          <span className={`bbf-radio ${method === "cash" ? "is-on" : ""}`} aria-hidden />
        </button>
      </div>

      {error ? <p className="mt-4 text-center text-sm text-red-200">{error}</p> : null}

      <div className="bbf-seat-footer">
        <button
          type="button"
          onClick={onContinue}
          disabled={loading}
          className="bbf-btn-primary w-full text-center disabled:opacity-60"
        >
          {loading ? "Memproses…" : "Continue"}
        </button>
      </div>

      <Modal open={cashOpen} onClose={finishCash} variant="white" labelledBy="bbf-cash-title">
        <div className="text-center">
          <WhatsAppIcon size={72} />
          <p
            id="bbf-cash-title"
            className="mt-4 text-lg font-extrabold leading-snug text-[#1d9a55]"
          >
            Panitia akan menghubungi kamu melalui WhatsApp untuk konfirmasi pembayaran tunai.
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Setelah dikonfirmasi panitia, tiket kamu akan diterbitkan.
          </p>
          <button
            type="button"
            onClick={finishCash}
            className="mt-5 w-full rounded-full bg-[#22c55e] py-3 font-bold text-white"
          >
            Mengerti
          </button>
        </div>
      </Modal>
    </MobileShell>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="bbf-gradient bbf-page" />}>
      <CheckoutContent />
    </Suspense>
  );
}
