# Placeholder aset (frontend)

Semua gambar diganti dengan menimpa file di `src/assets/` — **nama file tetap**, tidak perlu ubah kode.

| File | Dipakai di |
|------|------------|
| `src/assets/signin-background.png` | Sign in & Sign up |
| `src/assets/poster-placeholder.png` | Poster di kartu pemateri (Choose Speaker) |
| `src/assets/speaker-placeholder.png` | Foto pemateri (Bintang Tamu) |
| `src/assets/talk-show-logo.png` | Logo "Talk Show" di halaman pemateri |
| `src/assets/food-placeholder.png` | Thumbnail makanan + ikon popup |
| `src/assets/qris-logo.png` | Ikon metode QRIS |
| `src/assets/cash-logo.png` | Ikon metode Tunai |
| `src/assets/wa-logo.png` | Ikon WhatsApp di popup Tunai |
| `src/assets/bbf-logo.png` | Logo di E-Ticket & Food Ticket |
| `public/welcome/background.png` | Background Welcome |
| `public/welcome/logo.png` | Logo Welcome |

Ukuran disarankan: poster 600×900, foto pemateri 600×800, thumbnail 240×240.
Setelah menimpa, jalankan ulang `npm run build` (atau restart `npm run dev:mobile`).

## QR asli
Kartu tiket (`/ticket/[id]`, `/food-ticket/[id]`) dan halaman pembayaran (`/payment`) memakai
blok QR placeholder. Ganti dengan komponen QR/library saat backend mengirim payload QRIS asli.
