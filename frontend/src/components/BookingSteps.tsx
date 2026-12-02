const steps = [
  { id: "speaker", label: "Pemateri" },
  { id: "seat", label: "Kursi" },
  { id: "bot", label: "Verifikasi" },
  { id: "food", label: "Snack" },
  { id: "pay", label: "Bayar" },
] as const;

export type BookingStepId = (typeof steps)[number]["id"];

export function BookingSteps({ active }: { active: BookingStepId }) {
  const idx = steps.findIndex((s) => s.id === active);

  return (
    <nav
      className="mb-4 flex items-center justify-center gap-1.5"
      aria-label="Langkah pemesanan"
    >
      {steps.map((step, i) => {
        const done = i < idx;
        const on = i === idx;
        return (
          <span key={step.id} className="flex items-center gap-1.5">
            {i > 0 ? (
              <span
                className={`h-px w-3 ${done || on ? "bg-white/50" : "bg-white/20"}`}
                aria-hidden
              />
            ) : null}
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                on
                  ? "bg-white text-[var(--bbf-deep)]"
                  : done
                    ? "bg-white/25 text-white"
                    : "text-white/45"
              }`}
            >
              {step.label}
            </span>
          </span>
        );
      })}
    </nav>
  );
}
