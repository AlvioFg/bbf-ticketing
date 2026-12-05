/** Fallback ringan saat navigasi — hindari layar kosong di ponsel. */
export default function Loading() {
  return (
    <div className="bbf-gradient bbf-page flex items-center justify-center gap-2 text-sm text-white/70">
      <span className="bbf-spinner" aria-hidden />
      Memuat…
    </div>
  );
}
