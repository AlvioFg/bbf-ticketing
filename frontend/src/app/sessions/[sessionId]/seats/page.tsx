"use client";

import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { MobileShell } from "@/components/MobileShell";
import { Modal } from "@/components/Modal";
import { api, getToken } from "@/lib/api";
import { foodPlaceholder } from "@/lib/placeholders";

/**
 * Denah 7 baris × 8 kursi = 56 (arah layar):
 * - ROWS = 7: baris vertikal A–G, blok: AB | CD | EF | G
 * - COLS = 8: kursi per baris horizontal (pola 2+2+2+2)
 */
const COLS = 8;
const ROWS = 7;

function buildSeatRowPattern(cols: number): readonly (number | null)[] {
  const pattern: (number | null)[] = [];
  let n = 1;
  while (n <= cols) {
    pattern.push(n++);
    if (n <= cols) pattern.push(n++);
    if (n <= cols) pattern.push(null);
  }
  return pattern;
}

function seatRowGridColumns(pattern: readonly (number | null)[]): string {
  return pattern
    .map((cell) =>
      cell === null ? "var(--bbf-seat-pair-gap)" : "minmax(0, 1fr)",
    )
    .join(" ");
}

const seatRowPattern = buildSeatRowPattern(COLS);
const seatRowGridTemplate = seatRowGridColumns(seatRowPattern);
const seatLayout = Array.from({ length: ROWS }, () => seatRowPattern);
const SEAT_ROW_LETTERS = Array.from({ length: ROWS }, (_, i) =>
  String.fromCharCode(65 + i),
) as readonly string[];

type EventSession = {
  id: number;
  session_number: number;
  title: string;
};

/**
 * Header sesi: sesi terkunci sejak dipilih di dashboard, jadi hanya sesi
 * yang dipilih yang ditampilkan (tanpa daftar sesi lain). Judul talkshow
 * tampil tepat di bawah nomor sesi.
 */
function SeatSessionSwitcher({
  sessions,
  activeSessionId,
}: {
  sessions: EventSession[];
  activeSessionId: string;
}) {
  const active = sessions.find((s) => String(s.id) === activeSessionId);

  return (
    <div className="bbf-seat-session-switch" aria-label="Sesi workshop">
      <h2 className="bbf-seat-session-workshop">WORKSHOP</h2>

      {active ? (
        <p className="bbf-seat-session-pill is-active" aria-current="true">
          Session {active.session_number}
        </p>
      ) : null}

      {active?.title ? (
        <p className="bbf-seat-session-title">{active.title}</p>
      ) : null}
      <p className="bbf-seat-session-sub">Choose your seat for this session</p>
    </div>
  );
}

type Seat = {
  id: number;
  label: string;
  row: string;
  number: number;
  status: "available" | "held" | "sold" | "yours";
};

type MyTicket = {
  id: number;
  status: string;
  venue_seat_id: number;
};

/** Status tiket yang berarti kursi sudah final & tidak boleh diubah. */
const LOCKED_STATUSES = ["pending_whatsapp", "pending_admin", "confirmed"];

function SeatMapContent() {
  const params = useParams<{ sessionId: string }>();
  const router = useRouter();
  const sessionId = params.sessionId;
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [eventSessions, setEventSessions] = useState<EventSession[]>([]);
  /** Tiket user untuk sesi ini; dipakai untuk mengunci kursi setelah tiket jadi. */
  const [myTicket, setMyTicket] = useState<MyTicket | null>(null);

  // Kunci hanya setelah tiket benar-benar diproses/diterbitkan.
  // Status "held" (baru pilih kursi, belum checkout) masih boleh ganti kursi.
  const seatLocked = !!myTicket && LOCKED_STATUSES.includes(myTicket.status);

  const lockMessage =
    myTicket?.status === "confirmed"
      ? "Tiket kamu untuk sesi ini sudah dikonfirmasi panitia. Kursi tidak bisa diubah lagi."
      : myTicket?.status === "pending_admin"
        ? "Tiket kamu sedang menunggu persetujuan panitia, kursi tidak bisa diubah."
        : "Pesanan kamu sudah diproses. Kursi tidak bisa diubah lagi.";

  const layoutRows = useMemo(() => {
    const map = new Map<string, Seat[]>();
    seats.forEach((seat) => {
      const row = map.get(seat.row) ?? [];
      row.push(seat);
      map.set(seat.row, row);
    });
    return SEAT_ROW_LETTERS.map((letter) => ({
      row: letter,
      rowSeats: map.get(letter) ?? [],
    }));
  }, [seats]);

  useEffect(() => {
    api<{ sessions: EventSession[] }>("/event", { auth: false })
      .then(({ sessions }) =>
        setEventSessions(
          [...sessions].sort((a, b) => a.session_number - b.session_number),
        ),
      )
      .catch(() => setEventSessions([]));
  }, []);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    setFetching(true);
    setError(null);
    api<{ seats: Seat[]; my_ticket: MyTicket | null }>(
      `/sessions/${sessionId}/seats`,
    )
      .then(({ seats: data, my_ticket }) => {
        setSeats(data);
        setMyTicket(my_ticket);
        // Kursi yang masih di-hold user ini otomatis terpilih
        const yours = data.find((seat) => seat.status === "yours");
        setSelected(yours?.id ?? my_ticket?.venue_seat_id ?? null);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Kursi gagal dimuat."))
      .finally(() => setFetching(false));
  }, [router, sessionId]);

  async function continueToFood() {
    if (!selected) return;
    setLoading(true);
    setError(null);
    try {
      const result = await api<{
        ticket: { id: number; status?: string };
        bot: { status: string; hint: string };
      }>(`/sessions/${sessionId}/hold`, {
        method: "POST",
        body: JSON.stringify({ venue_seat_id: selected }),
      });
      // Tiket sudah diproses → kunci kursi, jangan lanjut ke alur makanan.
      const status = String(result.ticket.status ?? "");
      if (LOCKED_STATUSES.includes(status)) {
        setMyTicket({
          id: result.ticket.id,
          status,
          venue_seat_id: selected,
        });
        setError(
          status === "confirmed"
            ? "Tiket kamu untuk sesi ini sudah dikonfirmasi panitia. Kursi tidak bisa diubah lagi."
            : "Pesanan kamu sudah diproses. Kursi tidak bisa diubah lagi.",
        );
        return;
      }

      sessionStorage.setItem("bbf_ticket_id", String(result.ticket.id));
      sessionStorage.setItem("bbf_bot_hint", result.bot.hint);
      sessionStorage.setItem(
        "bbf_seat_label",
        seats.find((seat) => seat.id === selected)?.label ?? ""
      );
      setConfirmOpen(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Kursi gagal dipilih.");
    } finally {
      setLoading(false);
    }
  }

  function goToFood() {
    const ticketId = sessionStorage.getItem("bbf_ticket_id");
    setConfirmOpen(false);
    router.push(
      ticketId
        ? `/food?ticketId=${ticketId}&sessionId=${sessionId}`
        : "/food",
    );
  }

  function goToTicket() {
    setConfirmOpen(false);
    const ticketId = sessionStorage.getItem("bbf_ticket_id");
    // Ingat asal (seat) agar tombol back di ORDER CONFIRM kembali ke sini.
    router.push(
      `/checkout?from=seat&sessionId=${sessionId}${ticketId ? `&ticketId=${ticketId}` : ""}`,
    );
  }

  return (
    <MobileShell
      title="SEAT SELECTION"
      subtitle="BIKINI BOTTOM FEST"
      backHref={`/sessions/${sessionId}`}
      pageClassName="bbf-page--seat"
    >
      <div className="bbf-seat-content">
        <SeatSessionSwitcher
          sessions={eventSessions}
          activeSessionId={sessionId}
        />

        <div className="bbf-seat-screen">
          <div className="bbf-seat-screen-arc" />
          <span>SCREEN</span>
        </div>

        <div className="bbf-seat-map-wrap">
        <div
          className="bbf-seat-grid"
          aria-label={`Denah kursi, ${COLS} kursi per baris, ${ROWS} baris`}
          data-seat-cols={COLS}
          data-seat-rows={ROWS}
        >
          {fetching ? (
            <div className="bbf-seat-loading"><span className="bbf-spinner" /> Memuat kursi…</div>
          ) : (
            Array.from(
              { length: Math.ceil(seatLayout.length / 2) },
              (_, blockIndex) => {
                const blockStart = blockIndex * 2;
                const blockRows = layoutRows.slice(blockStart, blockStart + 2);
                return (
                  <div className="bbf-seat-pair-block" key={`block-${blockStart}`}>
                    {blockRows.map(({ row, rowSeats }, idxInBlock) => {
                      const rowIndex = blockStart + idxInBlock;
                      const pattern = seatLayout[rowIndex];
                      if (!pattern) return null;
                      return (
                        <div
                          className="bbf-seat-row"
                          key={row}
                          style={{ gridTemplateColumns: seatRowGridTemplate }}
                        >
                          {pattern.map((number, cellIndex) => {
                            if (number === null) {
                              return (
                                <span
                                  key={`gap-${cellIndex}`}
                                  className="bbf-seat-gap"
                                  aria-hidden
                                />
                              );
                            }
                            const seat = rowSeats.find(
                              (item) => item.number === number,
                            );
                            if (!seat) {
                              return (
                                <span
                                  key={`empty-${row}-${number}`}
                                  className="bbf-seat-tile available bbf-seat-tile--missing"
                                  aria-label={`Row ${row}, seat ${number} (belum tersedia)`}
                                />
                              );
                            }
                            const isSelected = seat.id === selected;
                            const disabled =
                              seat.status === "sold" ||
                              seat.status === "held" ||
                              seatLocked;
                            return (
                              <button
                                key={seat.id}
                                type="button"
                                aria-label={`Row ${row}, seat ${number}`}
                                aria-pressed={isSelected}
                                disabled={disabled}
                                onClick={() => {
                                  if (seatLocked) {
                                    setError(lockMessage);
                                    return;
                                  }
                                  setError(null);
                                  setSelected(seat.id);
                                }}
                                className={`bbf-seat-tile ${seat.status} ${isSelected ? "selected" : ""}`}
                              >
                                {isSelected ? `${row}${number}` : ""}
                              </button>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                );
              },
            )
          )}
        </div>
        </div>

        <div className="bbf-seat-legend">
          <span><i className="available" />Available</span>
          <span><i className="reserved" />Reserved</span>
          <span><i className="selected" />Selected</span>
        </div>
        {seatLocked ? (
          <p className="bbf-seat-lock-note" role="status">
            {lockMessage}
          </p>
        ) : null}
        {error ? <p className="bbf-seat-error">{error}</p> : null}
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        labelledBy="bbf-food-confirm-title"
      >
        <h2
          id="bbf-food-confirm-title"
          className="text-center text-lg font-extrabold leading-snug"
        >
          Lanjut dengan memesan makanan?
        </h2>
        <div className="bbf-modal-food-art mt-4 flex justify-center">
          <Image
            src={foodPlaceholder}
            alt=""
            width={320}
            height={280}
            className="bbf-modal-food-img h-auto w-auto object-contain"
            sizes="(max-width: 480px) 72vw, 232px"
            quality={100}
          />
        </div>
        <div className="bbf-modal-actions">
          <button
            type="button"
            onClick={goToTicket}
            className="bbf-btn-ghost flex-1 text-sm"
          >
            Tidak Perlu
          </button>
          <button
            type="button"
            onClick={goToFood}
            className="bbf-btn-primary flex-1 text-sm"
          >
            Lanjutkan
          </button>
        </div>
      </Modal>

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
    <Suspense fallback={<div className="bbf-gradient bbf-page" />}>
      <SeatMapContent />
    </Suspense>
  );
}
