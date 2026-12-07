$ErrorActionPreference='Stop'
$scoreRoot=Split-Path $PSScriptRoot -Parent
$scoreApp=Join-Path $scoreRoot 'outputs/orfeu'
if (-not $env:PYTHON_BIN) { $env:PYTHON_BIN='python' }
$env:PYTHONPATH=Join-Path $PSScriptRoot 'runtime-python-deps'
$env:NODE_USE_SYSTEM_CA='1'
$scoreProcess=Start-Process -FilePath 'node' -ArgumentList 'node_modules/next/dist/bin/next','dev','--hostname','0.0.0.0' -WorkingDirectory $scoreApp -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $PSScriptRoot 'studio-dev.log') -RedirectStandardError (Join-Path $PSScriptRoot 'studio-dev-error.log')
Write-Output "Orfeu started (process $($scoreProcess.Id))."
