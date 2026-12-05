# Tes di HP (Android / iOS)

## Kenapa `npm run dev` terasa lambat di ponsel?

Mode **development** mengirim JavaScript besar + HMR — jauh lebih berat daripada **production build**. Untuk demo di HP, pakai build:

```powershell
cd frontend
npm run build
npm run start:mobile
```

Buka di HP: `http://<IP-LAN-PC>:3000` (PC dan HP satu Wi‑Fi).

## API dari HP (login)

**Jangan** set `NEXT_PUBLIC_API_URL=http://127.0.0.1:...` — di HP itu mengarah ke HP sendiri.

Default: buka app lewat `http://<IP-LAN-PC>:3000`; request API lewat **proxy** `/api/v1` ke Laravel di laptop (`API_PROXY_TARGET`, default `127.0.0.1:8000`).

Backend di laptop: `backend\\scripts\\serve.ps1` (port 8000). Restart frontend setelah ubah env.

## Dev cepat di HP (opsional)

```powershell
npm run dev:mobile
```

Tetap lebih lambat dari `start:mobile`.
