"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useMemo, useRef, useState } from "react";
import { sessionPoster } from "@/lib/placeholders";

export type SessionCard = {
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

/**
 * Placeholder per sesi: poster-placeholder-1.png / poster-placeholder-2.png.
 * Jika backend mengirim poster_url, URL itu yang dipakai.
 */
function Poster({ session }: { session: SessionCard }) {
  const placeholder = sessionPoster(session.session_number);

  return (
    <div className="bbf-poster-frame bbf-carousel-poster relative overflow-hidden">
      {session.poster_url ? (
        <Image
          src={session.poster_url}
          alt={`Poster ${session.title}`}
          fill
          sizes="(max-width: 480px) 86vw, 328px"
          className="object-cover object-center"
        />
      ) : (
        <Image
          src={placeholder}
          alt={`Poster ${session.title}`}
          fill
          sizes="(max-width: 480px) 86vw, 328px"
          className="object-cover object-center"
          placeholder={placeholder.blurDataURL ? "blur" : undefined}
          blurDataURL={placeholder.blurDataURL}
        />
      )}
    </div>
  );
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

  const positions = useMemo(
    () =>
      sessions.map((s, i) => {
        const d = relIndex(i, active, len);
        const pos: "center" | "left" | "right" | "hidden" =
          d === 0 ? "center" : d === -1 ? "left" : d === 1 ? "right" : "hidden";
        return { session: s, pos, i };
      }),
    [sessions, active, len]
  );

  if (!current) return null;

  return (
    <div className="bbf-carousel-root flex min-h-0 flex-1 flex-col">
      <div
        className="bbf-carousel-stage mx-auto min-h-0 shrink"
        onTouchStart={(e) => {
          touchX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchX.current == null) return;
          const dx = (e.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) < 48) return;
          go(dx < 0 ? "left" : "right");
        }}
      >
        {positions
          .filter(({ pos }) => pos !== "hidden")
          .map(({ session, pos, i }) => {
            const extra =
              anim && i === active
                ? anim === "left"
                  ? "shuffle-out-left"
                  : "shuffle-out-right"
                : "";
            return (
              <div key={session.id} className={`bbf-carousel-card is-${pos} ${extra}`}>
                {pos === "center" ? (
                  <Link
                    href={`/sessions/${session.id}`}
                    className="block"
                    aria-label={`Lihat detail ${session.title}`}
                  >
                    <Poster session={session} />
                  </Link>
                ) : (
                  <Poster session={session} />
                )}
              </div>
            );
          })}
      </div>

      <div className="bbf-carousel-pager mt-3 flex shrink-0 items-center justify-center gap-4">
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

      <div className="bbf-carousel-cta mt-auto pt-4">
        <Link
          href={`/sessions/${current.id}`}
          className="bbf-btn-primary bbf-carousel-cta-btn block w-full text-center"
        >
          Lihat {current.title}
        </Link>
      </div>
    </div>
  );
}
