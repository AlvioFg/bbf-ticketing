"use client";

import Link from "next/link";
import { useCallback, useMemo, useRef, useState } from "react";
import { PosterPlaceholder } from "@/components/PosterPlaceholder";

type SessionCard = {
  id: number;
  title: string;
  speaker_name: string;
  session_number: number;
  starts_at: string;
  poster_url: string | null;
};

function relIndex(i: number, active: number, len: number): number {
  let d = i - active;
  if (d > len / 2) d -= len;
  if (d < -len / 2) d += len;
  return d;
}

export function SessionPosterCarousel({ sessions }: { sessions: SessionCard[] }) {
  const [active, setActive] = useState(0);
  const [anim, setAnim] = useState<"left" | "right" | null>(null);
  const touchX = useRef<number | null>(null);

  const len = sessions.length;
  const current = sessions[active];

  const go = useCallback(
    (dir: "left" | "right") => {
      if (len < 2 || anim) return;
      setAnim(dir);
      window.setTimeout(() => {
        setActive((a) => (dir === "left" ? (a + 1) % len : (a - 1 + len) % len));
        setAnim(null);
      }, 380);
    },
    [len, anim]
  );

  const positions = useMemo(() => {
    return sessions.map((s, i) => {
      const d = relIndex(i, active, len);
      let pos: "center" | "left" | "right" | "hidden" = "hidden";
      if (d === 0) pos = "center";
      else if (d === -1) pos = "left";
      else if (d === 1) pos = "right";
      return { session: s, pos, i };
    });
  }, [sessions, active, len]);

  return (
    <div className="flex flex-1 flex-col">
      <p className="mb-4 text-center text-xs text-white/80">
        Geser kiri/kanan untuk ganti pemateri — tap kartu tengah untuk lanjut.
      </p>

      <div
        className="bbf-carousel-stage mx-auto"
        onTouchStart={(e) => {
          touchX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchX.current == null) return;
          const dx = (e.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) < 48) return;
          if (dx < 0) go("left");
          else go("right");
        }}
      >
        {positions.map(({ session, pos, i }) => {
          const extra =
            anim && i === active
              ? anim === "left"
                ? "shuffle-out-left"
                : "shuffle-out-right"
              : "";
          return (
            <CarouselSlot key={session.id} className={`bbf-carousel-card is-${pos} ${extra}`}>
              {pos === "center" ? (
                <Link href={`/sessions/${session.id}/seats`} className="block">
                  <PosterPlaceholder
                    title={session.title}
                    speaker={session.speaker_name}
                    sessionNumber={session.session_number}
                    timeLabel={session.starts_at?.slice(0, 5)}
                    accent={i}
                  />
                </Link>
              ) : (
                <PosterPlaceholder
                  title={session.title}
                  speaker={session.speaker_name}
                  sessionNumber={session.session_number}
                  timeLabel={session.starts_at?.slice(0, 5)}
                  accent={i}
                />
              )}
            </CarouselSlot>
          );
        })}
      </div>

      <div className="mt-2 flex items-center justify-center gap-4">
        <button
          type="button"
          aria-label="Sesi sebelumnya"
          onClick={() => go("right")}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/10 text-xl"
        >
          ‹
        </button>
        <span className="text-xs font-semibold tracking-widest text-white/80">
          {active + 1} / {len}
        </span>
        <button
          type="button"
          aria-label="Sesi berikutnya"
          onClick={() => go("left")}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/10 text-xl"
        >
          ›
        </button>
      </div>

      <div className="mt-5">
        <Link
          href={`/sessions/${current.id}/seats`}
          className="bbf-btn-primary block w-full text-center"
        >
          Pilih kursi — {current.speaker_name}
        </Link>
      </div>
    </div>
  );
}

function CarouselSlot({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}
