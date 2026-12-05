"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import { api } from "@/lib/api";
import { bbfLogoImg } from "@/lib/placeholders";
import { formatIdrFromCents } from "@/lib/money";

type Receipt = {
  type: string;
  title: string;
  amount_cents: number;
  queue_number?: string;
  lines: { label: string; value: string }[];
};

type TicketPayload = {
  id: number;
  scan_code: string;
  order_code: string;
  status: string;
  seat: { label: string };
  session: {
    title: string;
    speaker_name: string;
    session_number: number;
    starts_at: string;
  };
  event: { name: string; event_date: string | null };
  food: { order_number: string; queue_number: string | null; total_cents: number } | null;
};

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function TicketContent() {
  const params = useParams<{ ticketId: string }>();
  const [ticket, setTicket] = useState<TicketPayload | null>(null);
  const [receipts, setReceipts] = useState<{
    admission: Receipt;
    food: Receipt | null;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ ticket: TicketPayload; receipts: { admission: Receipt; food: Receipt | null } }>(
      `/tickets/${params.ticketId}`
    )
      .then((res) => {
        setTicket(res.ticket);
        setReceipts(res.receipts);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Tiket gagal dimuat."));
  }, [params.ticketId]);

  return (
    <MobileShell title="BBF TICKET" subtitle="BIKINI BOTTOM FEST" backHref="/sessions">
      <h2 className="mt-1 text-center text-lg font-bold">E-Ticket berhasil dibuat</h2>
      <p className="mt-1 text-center text-xs leading-relaxed text-white/85">
        Tiket kamu sudah siap. Tunjukkan QR ini di pintu masuk.
      </p>

      <div className="mt-4 overflow-hidden rounded-2xl bg-[#0a2a5e] shadow-xl">
        <div className="relative px-5 pb-4 pt-4">
          <p className="text-center text-sm font-semibold">E-Ticket · Bikini Bottom Fest</p>
          <div className="bbf-eticket-head mt-3">
            <p className="bbf-eticket-head__title">BEASISWA GRATIS</p>
            <Image
              src={bbfLogoImg}
              alt="BBF"
              width={168}
              height={88}
              className="bbf-eticket-logo"
              priority
            />
          </div>
          <span className="absolute -left-3 top-1/2 h-6 w-6 rounded-full bg-[#2a8fd0]" aria-hidden />
          <span className="absolute -right-3 top-1/2 h-6 w-6 rounded-full bg-[#2a8fd0]" aria-hidden />
        </div>

        <div className="bg-[#0b3f86] px-5 pb-5 pt-4">
          <div className="mx-auto w-fit rounded-2xl bg-white p-4">
            {/* Placeholder QR: ganti dengan gambar QR dari backend/penyedia. */}
            <div className="flex h-32 w-32 items-center justify-center text-center text-[10px] font-bold leading-tight text-[#3b1d7a]">
              QR CODE
            </div>
          </div>
          <p className="mt-3 text-center bbf-mono text-sm font-bold tracking-[0.2em]">
            {ticket?.scan_code ?? "—"}
          </p>
          <p className="mt-1 text-center text-[10px] font-semibold tracking-wide text-white/80">
            KODE UNTUK SCAN KE PANITIA
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/20 pt-3 text-[11px]">
            <div>
              <p className="text-white/65">Pemateri</p>
              <p className="mt-0.5 font-bold">{ticket?.session.speaker_name ?? "—"}</p>
            </div>
            <div>
              <p className="text-white/65">Sesi</p>
              <p className="mt-0.5 font-bold">{ticket?.session.session_number ?? "—"}</p>
            </div>
            <div>
              <p className="text-white/65">Kursi</p>
              <p className="mt-0.5 font-bold">{ticket?.seat.label ?? "—"}</p>
            </div>
            <div>
              <p className="text-white/65">Tanggal</p>
              <p className="mt-0.5 font-bold">{formatDate(ticket?.event.event_date)}</p>
            </div>
            <div>
              <p className="text-white/65">Nomor Pesanan</p>
              <p className="mt-0.5 font-bold">{ticket?.order_code ?? "—"}</p>
            </div>
            <div>
              <p className="text-white/65">Total Pesanan</p>
              <p className="mt-0.5 font-bold">
                {receipts?.food ? formatIdrFromCents(receipts.food.amount_cents) : "Rp 0"}
              </p>
            </div>
          </div>

          {receipts?.food?.queue_number ? (
            <div className="mt-4 text-center">
              <p className="text-[11px] text-white/70">Nomor Antrian</p>
              <p className="text-xl font-black tracking-wider">
                {receipts.food.queue_number}
              </p>
            </div>
          ) : null}
        </div>
      </div>

      {error ? <p className="mt-3 text-center text-sm text-red-200">{error}</p> : null}

      {ticket?.status && ticket.status !== "confirmed" ? (
        <p className="mt-3 text-center text-xs text-white/70">
          Status tiket: {ticket.status.replaceAll("_", " ")}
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

export default function TicketPage() {
  return (
    <Suspense fallback={<div className="bbf-gradient bbf-page" />}>
      <TicketContent />
    </Suspense>
  );
}
