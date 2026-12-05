"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import { api } from "@/lib/api";
import { bbfLogoImg } from "@/lib/placeholders";
import { formatIdrFromCents } from "@/lib/money";

type FoodOrder = {
  id: number;
  order_number: string;
  total_cents: number;
  status: string;
  queue_number: string | null;
  items: { name: string; quantity: number; unit_price_cents: number }[];
};

function FoodTicketContent() {
  const params = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<FoodOrder | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ order: FoodOrder }>(`/food-orders/${params.orderId}`)
      .then((res) => setOrder(res.order))
      .catch((e) => setError(e instanceof Error ? e.message : "Tiket gagal dimuat."));
  }, [params.orderId]);

  return (
    <MobileShell title="BBF FOOD TICKET" subtitle="BIKINI BOTTOM FEST" backHref="/food">
      <h2 className="mt-1 text-center text-lg font-bold">Food-Ticket berhasil dibuat</h2>
      <p className="mx-auto mt-1 max-w-[18rem] text-center text-xs leading-relaxed text-white/85">
        Tiket kamu sudah siap. Tunjukkan tiket ini pada panitia jika ingin mengambil
        pesanan.
      </p>

      <div className="mt-5 overflow-hidden rounded-2xl bg-[#0a2a5e] shadow-xl">
        <div className="relative px-5 pb-4 pt-4">
          <p className="text-center text-sm font-semibold">Food-Ticket · Bikini Bottom Fest</p>
          <div className="bbf-eticket-head mt-3">
            <p className="bbf-eticket-head__title">
              BIKINI
              <br />
              BOTTOM
              <br />
              FOOD
            </p>
            <Image
              src={bbfLogoImg}
              alt="BBF"
              width={168}
              height={88}
              className="bbf-eticket-logo"
              priority
            />
          </div>
          <span className="absolute -left-3 top-full h-6 w-6 -translate-y-3 rounded-full bg-[#2a8fd0]" aria-hidden />
          <span className="absolute -right-3 top-full h-6 w-6 -translate-y-3 rounded-full bg-[#2a8fd0]" aria-hidden />
        </div>

        <div className="bg-[#0b3f86] px-5 pb-5 pt-4">
          <h3 className="text-center text-sm font-bold">Ringkasan Pembayaran</h3>

          <div className="mt-3 space-y-1.5">
            {(order?.items ?? []).map((item) => (
              <div key={item.name} className="flex items-start justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-[11px] text-white/65">
                    {item.quantity}× · {formatIdrFromCents(item.unit_price_cents)}
                  </p>
                </div>
                <p className="shrink-0 font-semibold">
                  {formatIdrFromCents(item.unit_price_cents * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/20 pt-3 text-[11px]">
            <div>
              <p className="text-white/65">Nomor Pesanan</p>
              <p className="mt-0.5 font-bold">{order?.order_number ?? "—"}</p>
            </div>
            <div>
              <p className="text-white/65">Total Pesanan</p>
              <p className="mt-0.5 font-bold">
                {order ? formatIdrFromCents(order.total_cents) : "—"}
              </p>
            </div>
          </div>

          <div className="mt-4 text-center">
            <p className="text-[11px] text-white/70">Nomor Antrian</p>
            <p className="text-xl font-black tracking-wider">{order?.queue_number ?? "—"}</p>
          </div>
        </div>
      </div>

      {error ? <p className="mt-3 text-center text-sm text-red-200">{error}</p> : null}
      {order && order.status === "pending_payment" ? (
        <p className="mt-3 text-center text-xs text-white/70">
          Menunggu konfirmasi pembayaran dari panitia.
        </p>
      ) : null}

      <div className="mt-5 flex gap-3">
        <button type="button" onClick={() => window.print()} className="bbf-btn-ghost flex-1 text-sm">
          <span aria-hidden>⬇</span> Simpan
        </button>
        <Link href="/sessions" className="bbf-btn-primary flex-1 text-center text-sm">
          Selesai
        </Link>
      </div>
    </MobileShell>
  );
}

export default function FoodTicketPage() {
  return (
    <Suspense fallback={<div className="bbf-gradient bbf-page" />}>
      <FoodTicketContent />
    </Suspense>
  );
}
