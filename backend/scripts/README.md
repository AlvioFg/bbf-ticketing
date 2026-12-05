# Backend lokal (Windows)

Jangan pakai **XAMPP PHP 8.2** untuk project ini (Laravel 13 butuh 8.3+).

Gunakan **PHP 8.4** yang sudah ada lewat Herd:

```powershell
cd backend
.\scripts\setup-local.ps1   # sqlite + key + migrate:fresh --seed
.\scripts\serve.ps1          # http://127.0.0.1:8000
```

Atau satu perintah Artisan:

```powershell
.\scripts\dev-php.ps1 artisan serve
```

Frontend: `cd frontend` lalu `npm run dev`. File `frontend/.env.local` mengarahkan API ke `http://127.0.0.1:8000/api/v1` — **restart** `npm run dev` setelah dibuat.

Login demo: `demo@bbf.test` / `password123`.

## Kalau login: "Tidak bisa menghubungi server API"

1. Jangan `php artisan serve` dengan XAMPP PHP 8.2 atau Herd `php.bat` yang error `dump-loader.php`.
2. Biarkan terminal API terbuka: `cd backend` → `..\scripts\serve.ps1` dari folder `backend` = `.\scripts\serve.ps1`.
3. Setelah ubah env, restart frontend (`Ctrl+C` lalu `npm run dev`).
