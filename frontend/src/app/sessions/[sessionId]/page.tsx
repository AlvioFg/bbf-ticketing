"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import { api } from "@/lib/api";
import { speakerPhoto, talkShowLogo } from "@/lib/placeholders";

type CareerEntry = {
  period: string;
  role: string;
  company: string;
};

type SessionDetail = {
  id: number;
  title: string;
  speaker_name: string;
  speaker_bio: string | null;
  speaker_profession: string | null;
  speaker_achievement: string | null;
  speaker_experience_years: number | null;
  speaker_career: CareerEntry[];
  poster_url: string | null;
  session_number: number;
  starts_at: string;
  capacity: number;
  event: { name: string; event_date: string | null };
};

/** Judul "Talkshow: …" — prefix di baris pertama, sisa di baris kedua (seperti prototype). */
function SessionHeadline({ title }: { title: string }) {
  const split = title.match(/^([^:]+:)\s*(.+)$/);
  if (!split) {
    return (
      <h2 id="session-title" className="bbf-speaker-headline">
        {title}
      </h2>
    );
  }
  return (
    <h2 id="session-title" className="bbf-speaker-headline">
      <span className="bbf-speaker-headline-line block">{split[1]}</span>
      <span className="bbf-speaker-headline-line block">{split[2]}</span>
    </h2>
  );
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function SessionDetailContent() {
  const params = useParams<{ sessionId: string }>();
  const [session, setSession] = useState<SessionDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ session: SessionDetail }>(`/sessions/${params.sessionId}`, { auth: false })
      .then((res) => setSession(res.session))
      .catch((e) => setError(e instanceof Error ? e.message : "Sesi gagal dimuat."));
  }, [params.sessionId]);

  const career = session?.speaker_career ?? [];

  return (
    <MobileShell
      title="BINTANG TAMU"
      subtitle="BIKINI BOTTOM FEST"
      backHref="/sessions"
    >
      {error ? <p className="text-center text-sm text-red-200">{error}</p> : null}

      <div className="bbf-speaker-brand mt-1 flex justify-center">
        <Image
          src={talkShowLogo}
          alt=""
          width={640}
          height={320}
          priority
          className="bbf-speaker-brand-img h-auto object-contain"
          sizes="(max-width: 480px) 88vw, 320px"
        />
      </div>

      <section className="bbf-speaker-hero mt-3" aria-labelledby="session-title">
        {session ? (
          <SessionHeadline title={session.title} />
        ) : (
          <h2 id="session-title" className="bbf-speaker-headline">
            Memuat sesi…
          </h2>
        )}

        <div
          className="bbf-speaker-panel"
          data-session={session?.session_number ?? 1}
        >
          <div className="bbf-speaker-card">
            <h1 className="bbf-speaker-name">{session?.speaker_name ?? "—"}</h1>
            <p className="bbf-speaker-role">
              Bintang Tamu {session?.session_number ?? ""}
            </p>
            <div className="bbf-speaker-meta">
              <span>
                <span aria-hidden>🕐</span>
                {session?.starts_at?.slice(0, 5) ?? "—"}
              </span>
              <span>
                <span aria-hidden>📅</span>
                {formatDate(session?.event?.event_date)}
              </span>
            </div>
          </div>

          <div className="bbf-speaker-photo" aria-hidden={!session}>
            <Image
              src={speakerPhoto(session?.session_number ?? 1)}
              alt={session ? `Foto ${session.speaker_name}` : ""}
              width={session?.session_number === 2 ? 1228 : 1250}
              height={session?.session_number === 2 ? 1872 : 1181}
              className="bbf-speaker-photo-img"
              sizes="(max-width: 480px) 54vw, 480px"
              quality={100}
              priority
            />
          </div>
        </div>
      </section>

      <section className="bbf-speaker-bio mt-5 flex-1">
        <h2 className="bbf-speaker-section-title">Latar Belakang Pemateri</h2>

        <dl className="bbf-speaker-facts">
          <div>
            <dt>Profesi saat ini</dt>
            <dd>{session?.speaker_profession ?? "—"}</dd>
          </div>
          <div>
            <dt>Prestasi</dt>
            <dd>{session?.speaker_achievement ?? "—"}</dd>
          </div>
          <div>
            <dt>Pengalaman kerja</dt>
            <dd>
              {session?.speaker_experience_years
                ? `${session.speaker_experience_years} Tahun`
                : "—"}
            </dd>
          </div>
        </dl>

        {career.length > 0 ? (
          <ol className="bbf-career">
            {career.map((entry) => (
              <li key={`${entry.period}-${entry.role}`} className="bbf-career-item">
                <p className="bbf-career-period">{entry.period}</p>
                <p className="bbf-career-role">{entry.role}</p>
                <p className="bbf-career-company">{entry.company}</p>
              </li>
            ))}
          </ol>
        ) : session?.speaker_bio ? (
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-white/85">
            {session.speaker_bio}
          </p>
        ) : null}
      </section>

      <div className="bbf-session-footer mt-6 shrink-0">
        <Link
          href={`/sessions/${params.sessionId}/seats`}
          className="bbf-session-cta"
        >
          Select this session
        </Link>
      </div>
    </MobileShell>
  );
}

export default function SessionDetailPage() {
  return (
    <Suspense fallback={<div className="bbf-gradient bbf-page" />}>
      <SessionDetailContent />
    </Suspense>
  );
}
