Set-Location (Join-Path $PSScriptRoot "..")
$DevPhp = Join-Path $PSScriptRoot "dev-php.ps1"
& $DevPhp artisan serve --host=127.0.0.1 --port=8000
