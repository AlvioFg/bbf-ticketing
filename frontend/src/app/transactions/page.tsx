"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BottomNav } from "@/components/BottomNav";
import { MobileShell } from "@/components/MobileShell";
import { api, getToken } from "@/lib/api";

type TicketRow = {
  id: number;
  order_code: string;
  status: string;
  session: { title: string; speaker_name: string };
  seat: { label: string };
};

type FoodOrderRow = {
  id: number;
  order_number: string;
  total_cents: number;
  status: string;
  items: { name: string; quantity: number }[];
};

const STATUS_LABEL: Record<string, string> = {
  held: "Menunggu konfirmasi",
  pending_whatsapp: "Menunggu WhatsApp",
  pending_admin: "Menunggu persetujuan",
  confirmed: "Aktif",
  cancelled: "Dibatalkan",
  draft: "Belum dibayar",
  pending_payment: "Menunggu pembayaran",
  paid: "Dibayar",
  preparing: "Disiapkan",
  ready: "Siap diambil",
};

export default function TransactionsPage() {
  const router = useRouter();
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [orders, setOrders] = useState<FoodOrderRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    let cancelled = false;
    Promise.all([
      api<{ tickets: TicketRow[] }>("/tickets/mine").catch(() => ({ tickets: [] })),
      api<{ orders: FoodOrderRow[] }>("/food-orders/mine").catch(() => ({ orders: [] })),
    ])
      .then(([ticketRes, orderRes]) => {
        if (cancelled) return;
        setTickets(ticketRes.tickets);
        setOrders(orderRes.orders);
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "Gagal memuat riwayat.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <>
      <MobileShell
        withBottomNav
        footer={<BottomNav />}
        title="RIWAYAT"
        subtitle="TRANSACTIONS"
        backHref="/profile"
      >
        {error ? <p className="text-center text-sm text-red-200">{error}</p> : null}

        {loading ? (
          <div className="mt-6 flex items-center justify-center gap-2 text-sm text-white/70">
            <span className="bbf-spinner" aria-hidden /> Memuat…
          </div>
        ) : (
          <div className="flex flex-col gap-5 pb-24">
            <section>
              <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-white/70">
                Tiket
              </h2>
              {tickets.length === 0 ? (
                <p className="bbf-card p-5 text-center text-sm text-white/70">
                  Belum ada tiket.
                </p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {tickets.map((t) => (
                    <li key={t.id}>
                      <Link href={`/ticket/${t.id}`} className="bbf-card block p-4">
                        <p className="text-xs text-white/60">{t.order_code}</p>
                        <p className="mt-1 font-bold">{t.session.title}</p>
                        <p className="text-sm text-white/80">
                          {t.session.speaker_name} · Kursi {t.seat.label}
                        </p>
                        <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-[var(--bbf-gold)]">
                          {STATUS_LABEL[t.status] ?? t.status}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section>
              <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-white/70">
                Pesanan makanan
              </h2>
              {orders.length === 0 ? (
                <p className="bbf-card p-5 text-center text-sm text-white/70">
                  Belum ada pesanan makanan.
                </p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {orders.map((o) => (
                    <li key={o.id}>
                      <Link href={`/food-ticket/${o.id}`} className="bbf-card block p-4">
                        <p className="text-xs text-white/60">{o.order_number}</p>
                        <p className="mt-1 font-bold">
                          {o.items.map((i) => `${i.name} ×${i.quantity}`).join(" • ")}
                        </p>
                        <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-[var(--bbf-gold)]">
                          {STATUS_LABEL[o.status] ?? o.status}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}
      </MobileShell>
    </>
  );
}
