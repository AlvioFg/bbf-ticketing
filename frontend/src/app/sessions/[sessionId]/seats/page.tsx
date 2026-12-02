"use client";

import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import { api, getToken } from "@/lib/api";

const seatLayout = [
  [1, 2, null, 3, 4, null, 5, 6, null, 7, 8],
  [1, 2, null, 3, 4, null, 5, 6, null, 7, 8],
  [1, 2, null, 3, 4, null, 5, 6, null, 7, 8],
  [1, 2, null, 3, 4, null, 5, 6, null, 7, 8],
  [1, 2, null, 3, 4, null, 5, 6, null, 7, 8],
] as const;

type Seat = {
  id: number;
  label: string;
  row: string;
  number: number;
  status: "available" | "held" | "sold" | "yours";
};

function SeatMapContent() {
  const params = useParams<{ sessionId: string }>();
  const router = useRouter();
  const sessionId = params.sessionId;
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const rows = useMemo(() => {
    const map = new Map<string, Seat[]>();
    seats.forEach((seat) => {
      const row = map.get(seat.row) ?? [];
      row.push(seat);
      map.set(seat.row, row);
    });
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [seats]);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    setFetching(true);
    api<{ seats: Seat[] }>(`/sessions/${sessionId}/seats`)
      .then(({ seats: data }) => setSeats(data))
      .catch((e) => setError(e instanceof Error ? e.message : "Kursi gagal dimuat."))
      .finally(() => setFetching(false));
  }, [router, sessionId]);

  async function continueToFood() {
    if (!selected) return;
    setLoading(true);
    setError(null);
    try {
      const result = await api<{
        ticket: { id: number };
        bot: { status: string; hint: string };
      }>(`/sessions/${sessionId}/hold`, {
        method: "POST",
        body: JSON.stringify({ venue_seat_id: selected }),
      });
      sessionStorage.setItem("bbf_ticket_id", String(result.ticket.id));
      sessionStorage.setItem("bbf_bot_hint", result.bot.hint);
      sessionStorage.setItem("bbf_seat_label", seats.find((seat) => seat.id === selected)?.label ?? "");
      router.push(`/food?ticketId=${result.ticket.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Kursi gagal dipilih.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <MobileShell title="SEAT SELECTION" subtitle="BIKINI BOTTOM FEST" backHref="/sessions">
      <div className="bbf-seat-content">
        <div className="bbf-seat-heading">
          <h2>WORKSHOP</h2>
          <p>Pilih kursi untuk sesi ini</p>
        </div>

        <div className="bbf-seat-screen">
          <div className="bbf-seat-screen-arc" />
          <span>SCREEN</span>
        </div>

        <div className="bbf-seat-grid" aria-label="Denah kursi">
          {fetching ? (
            <div className="bbf-seat-loading"><span className="bbf-spinner" /> Memuat kursi…</div>
          ) : rows.length === 0 ? (
            <p className="bbf-seat-empty">Kursi belum tersedia.</p>
          ) : (
            rows.slice(0, seatLayout.length).map(([row, rowSeats], rowIndex) => (
              <div className="bbf-seat-row" key={row}>
                {seatLayout[rowIndex].map((number, cellIndex) => {
                  if (number === null) return <span key={`gap-${cellIndex}`} className="bbf-seat-gap" />;
                  const seat = rowSeats.find((item) => item.number === number);
                  if (!seat) return <span key={`empty-${cellIndex}`} className="bbf-seat-placeholder" />;
                  const isSelected = seat.id === selected;
                  const disabled = seat.status === "sold" || seat.status === "held";
                  return (
                    <button
                      key={seat.id}
                      type="button"
                      aria-label={`Row ${row}, seat ${number}`}
                      aria-pressed={isSelected}
                      disabled={disabled}
                      onClick={() => setSelected(seat.id)}
                      className={`bbf-seat-tile ${seat.status} ${isSelected ? "selected" : ""}`}
                    >
                      {isSelected ? `${row}${number}` : ""}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="bbf-seat-legend">
          <span><i className="available" />Available</span>
          <span><i className="reserved" />Reserved</span>
          <span><i className="selected" />Selected</span>
        </div>
        {error ? <p className="bbf-seat-error">{error}</p> : null}
      </div>

      <div className="bbf-seat-footer">
        <div className="bbf-seat-current">
          <span>Your seat</span>
          <strong>{selected ? `Row ${seats.find((seat) => seat.id === selected)?.row} • Seat ${seats.find((seat) => seat.id === selected)?.number}` : "—"}</strong>
        </div>
        <button
          type="button"
          onClick={continueToFood}
          disabled={!selected || loading || fetching}
          className="bbf-seat-continue"
        >
          {loading ? "Please wait…" : "Continue"}
        </button>
      </div>
    </MobileShell>
  );
}

export default function SeatMapPage() {
  return (
    <Suspense fallback={<div className="bbf-gradient min-h-dvh" />}>
      <SeatMapContent />
    </Suspense>
  );
}
