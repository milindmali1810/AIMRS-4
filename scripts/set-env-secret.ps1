# Prompts for a secret (masked) and writes NAME=value into the repo's .env.
# The value is never echoed, logged, or stored in shell history.
# Usage: .\scripts\set-env-secret.ps1 -Name BOLNA_API_KEY
param([Parameter(Mandatory)][ValidatePattern('^[A-Z_][A-Z0-9_]*$')][string]$Name)

$envFile = Join-Path (Split-Path $PSScriptRoot -Parent) '.env'
if (-not (Test-Path $envFile)) { New-Item -ItemType File $envFile | Out-Null }

$secure = Read-Host "Paste $Name (input hidden)" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $value = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr).Trim() }
finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
if (-not $value) { Write-Host "Nothing entered; .env unchanged."; exit 1 }

$found = $false
$lines = @(Get-Content $envFile | ForEach-Object {
    if ($_ -match "^$Name=") { $found = $true; "$Name=$value" } else { $_ }
})
if (-not $found) { $lines += "$Name=$value" }
[IO.File]::WriteAllLines($envFile, $lines)  # UTF-8 without BOM
Remove-Variable value

Write-Host "$Name saved to .env ($($lines.Count) lines). Value not shown."
