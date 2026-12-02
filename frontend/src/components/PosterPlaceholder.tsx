type PosterPlaceholderProps = {
  title: string;
  speaker: string;
  sessionNumber: number;
  timeLabel?: string;
  accent?: number;
  className?: string;
};

const accents = [
  "linear-gradient(160deg, #ff6b8a 0%, #8b2fc9 45%, #1a3a8c 100%)",
  "linear-gradient(160deg, #ffd166 0%, #ef476f 48%, #3d1a78 100%)",
  "linear-gradient(160deg, #06d6a0 0%, #118ab2 50%, #073b4c 100%)",
];

export function PosterPlaceholder({
  title,
  speaker,
  sessionNumber,
  timeLabel,
  accent = 0,
  className = "",
}: PosterPlaceholderProps) {
  const bg = accents[accent % accents.length];
  return (
    <div className={`bbf-poster-frame aspect-[2/3] w-full ${className}`}>
      <div
        className="relative flex h-full w-full flex-col justify-end p-4"
        style={{ background: bg }}
      >
        <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,rgb(255_255_255/0.06)_0px,rgb(255_255_255/0.06)_2px,transparent_2px,transparent_10px)]" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
        <div className="relative">
          <span className="bbf-pill inline-block bg-white/20 px-2.5 py-1 text-[10px] font-bold tracking-wider">
            SESI {sessionNumber}
            {timeLabel ? ` · ${timeLabel}` : ""}
          </span>
          <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-white/70">
            Now Showing
          </p>
          <h2 className="mt-1 text-lg font-extrabold leading-tight">{title}</h2>
          <p className="mt-2 text-sm font-medium text-white/85">{speaker}</p>
        </div>
      </div>
    </div>
  );
}
