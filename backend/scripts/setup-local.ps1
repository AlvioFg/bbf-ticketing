Set-Location (Join-Path $PSScriptRoot "..")
$DevPhp = Join-Path $PSScriptRoot "dev-php.ps1"
if (-not (Test-Path "database\database.sqlite")) {
    New-Item -ItemType File -Path "database\database.sqlite" -Force | Out-Null
}
& $DevPhp artisan key:generate --force
& $DevPhp artisan migrate:fresh --seed --force
Write-Host "Done. Start API: .\scripts\serve.ps1"
