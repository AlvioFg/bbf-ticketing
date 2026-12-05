# Pasang PHP 8.5 standalone (opsional) — repo ini sudah cukup dengan Herd PHP 8.4
# Jalankan di PowerShell sebagai user (bukan Admin wajib):
Set-ExecutionPolicy Bypass -Scope Process -Force
[System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072
Invoke-Expression ((New-Object System.Net.WebClient).DownloadString('https://php.new/install/windows/8.5'))
Write-Host "Selesai. Tutup terminal, buka baru, cek: php -v (harus 8.5.x)"
Write-Host "Untuk project ini tetap pakai .\\scripts\\dev-php.ps1 (Herd 8.4) kalau PATH masih XAMPP 8.2."
