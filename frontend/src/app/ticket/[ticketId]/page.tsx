"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import { api } from "@/lib/api";
import { formatIdrFromCents } from "@/lib/money";

type Receipt = {
  type: string;
  title: string;
  amount_cents: number;
  queue_number?: string;
  lines: { label: string; value: string }[];
};

function TicketContent() {
  const params = useParams<{ ticketId: string }>();
  const [scanCode, setScanCode] = useState("");
  const [receipts, setReceipts] = useState<{
    admission: Receipt;
    food: Receipt | null;
  } | null>(null);

  useEffect(() => {
    api<{
      ticket: { scan_code: string };
      receipts: { admission: Receipt; food: Receipt | null };
    }>(`/tickets/${params.ticketId}`).then((res) => {
      setScanCode(res.ticket.scan_code);
      setReceipts(res.receipts);
    });
  }, [params.ticketId]);

  return (
    <MobileShell title="E-TICKET" subtitle="BIKINI BOTTOM FEST" backHref="/sessions">
      <h2 className="text-lg font-extrabold tracking-wide">E-Ticket berhasil dibuat</h2>
      <p className="mt-2 text-sm leading-relaxed text-white/80">
        Tunjukkan QR di pintu masuk. Tiket masuk dan pesanan makanan ditampilkan sebagai
        dua struk terpisah.
      </p>

      <div className="bbf-card mt-4 space-y-4 p-4">
        <div className="text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/60">
            Kode scan panitia
          </p>
          <p className="mt-1 font-mono text-lg font-bold tracking-widest">{scanCode}</p>
          <div className="mx-auto mt-3 flex h-40 w-40 items-center justify-center rounded-xl bg-white text-xs font-bold text-slate-700">
            QR PLACEHOLDER
          </div>
        </div>
        {receipts ? (
          <div className="space-y-3 border-t border-white/12 pt-3">
            <ReceiptBlock receipt={receipts.admission} />
            {receipts.food ? <ReceiptBlock receipt={receipts.food} /> : null}
          </div>
        ) : null}
      </div>

      <div className="mt-5 flex gap-3">
        <button type="button" className="bbf-btn-ghost flex-1 text-sm">
          Unduh
        </button>
        <Link href="/sessions" className="bbf-btn-primary flex-1 text-center text-sm">
          Selesai
        </Link>
      </div>
    </MobileShell>
  );
}

function ReceiptBlock({ receipt }: { receipt: Receipt }) {
  const free = receipt.amount_cents === 0;
  return (
    <div className={`bbf-receipt ${free ? "border-[var(--bbf-gold)]/40" : ""}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-white/55">
            {free ? "Tiket masuk" : "Pesanan makanan"}
          </p>
          <p className="mt-1 text-sm font-extrabold">{receipt.title}</p>
        </div>
        <p className="text-sm font-bold">
          {free ? "Gratis" : formatIdrFromCents(receipt.amount_cents)}
        </p>
      </div>
      <ul className="mt-3 space-y-1.5 border-t border-white/10 pt-2 text-[11px] text-white/85">
        {receipt.lines.map((line) => (
          <li key={`${line.label}-${line.value}`} className="flex justify-between gap-2">
            <span className="text-white/65">{line.label}</span>
            <span className="text-right font-semibold">{line.value}</span>
          </li>
        ))}
      </ul>
      {receipt.queue_number ? (
        <p className="mt-3 rounded-lg bg-white/10 py-2 text-center text-sm font-extrabold">
          Antrian makanan · {receipt.queue_number}
        </p>
      ) : null}
    </div>
  );
}

export default function TicketPage() {
  return (
    <Suspense fallback={<div className="bbf-gradient min-h-dvh" />}>
      <TicketContent />
    </Suspense>
  );
}
