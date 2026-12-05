# Laravel CLI with Herd PHP 8.4 (bypass broken Herd auto_prepend)
$Php = Join-Path $env:USERPROFILE ".config\herd\bin\php84\php.exe"
$Ext = Join-Path $env:USERPROFILE ".config\herd\bin\php84\ext"
$Base = @(
    "-n",
    "-d", "extension_dir=$Ext",
    "-d", "extension=php_openssl.dll",
    "-d", "extension=php_mbstring.dll",
    "-d", "extension=php_pdo_sqlite.dll",
    "-d", "extension=php_sqlite3.dll",
    "-d", "extension=php_fileinfo.dll",
    "-d", "extension=php_curl.dll"
)
$Args = $Base + $args
& $Php @Args
