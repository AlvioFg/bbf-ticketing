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

export default function TransactionsPage() {
  const router = useRouter();
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    api<{ tickets: TicketRow[] }>("/tickets/mine")
      .then((res) => setTickets(res.tickets))
      .catch((e) => setError(e.message));
  }, [router]);

  return (
    <>
      <MobileShell title="RIWAYAT" subtitle="TRANSACTIONS" backHref="/profile">
        {error ? (
          <p className="text-center text-sm text-red-200">{error}</p>
        ) : null}
        <ul className="flex flex-col gap-3 pb-24">
          {tickets.length === 0 ? (
            <li className="bbf-card p-6 text-center text-sm text-white/70">
              Belum ada transaksi.
            </li>
          ) : (
            tickets.map((t) => (
              <li key={t.id}>
                <Link href={`/ticket/${t.id}`} className="bbf-card block p-4">
                  <p className="text-xs text-white/60">{t.order_code}</p>
                  <p className="mt-1 font-bold">{t.session.title}</p>
                  <p className="text-sm text-white/80">
                    {t.session.speaker_name} · Kursi {t.seat.label}
                  </p>
                  <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-[var(--bbf-gold)]">
                    {t.status}
                  </p>
                </Link>
              </li>
            ))
          )}
        </ul>
      </MobileShell>
      <BottomNav />
    </>
  );
}
