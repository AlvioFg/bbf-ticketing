"use client";

import { MobileShell } from "@/components/MobileShell";

export default function HelpPage() {
  return (
    <MobileShell
      title="BANTUAN"
      subtitle="HELP CENTER"
      backHref="/profile"
    >
      <div className="bbf-card space-y-4 p-5 text-sm leading-relaxed text-white/85">
        <p>
          <strong className="text-white">Booking & kursi:</strong> pilih sesi,
          tentukan kursi, lalu konfirmasi melalui bot sesuai instruksi di layar.
        </p>
        <p>
          <strong className="text-white">Snack bar:</strong> pesanan snack dibayar
          via QRIS di halaman transaksi sebelum e-ticket aktif.
        </p>
        <p>
          <strong className="text-white">Duduk bareng:</strong> gunakan kode
          grup dari pemimpin kelompok di menu Pilih Pemateri.
        </p>
        <p className="text-white/60">
          Kontak panitia: demo@bbf.test (placeholder workshop).
        </p>
      </div>
    </MobileShell>
  );
}
