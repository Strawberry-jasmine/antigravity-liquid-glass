<#
.SYNOPSIS
  Register or unregister Antigravity Liquid Glass standalone daemon in Windows Startup (shell:startup),
  and optionally create a Desktop shortcut to launch stock Antigravity with local loopback CDP enabled.
.EXAMPLE
  powershell -NoProfile -ExecutionPolicy Bypass -File .\setup-startup.ps1 -Action install
  powershell -NoProfile -ExecutionPolicy Bypass -File .\setup-startup.ps1 -Action install -CreateDesktopLauncher
  powershell -NoProfile -ExecutionPolicy Bypass -File .\setup-startup.ps1 -Action uninstall
#>
param(
  [ValidateSet('install', 'uninstall', 'status')]
  [string]$Action = 'install',
  [switch]$CreateDesktopLauncher
)

$ErrorActionPreference = 'Stop'
$baseDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$vbsPath = Join-Path $baseDir 'start-daemon-hidden.vbs'
$cmdPath = Join-Path $baseDir 'launch-antigravity-cdp.cmd'
$startupDir = [Environment]::GetFolderPath('Startup')
$startupLnk = Join-Path $startupDir 'Antigravity-Liquid-Glass-Daemon.lnk'
$desktopLnk = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Antigravity (Liquid Glass).lnk'

function Resolve-NodeExe {
  $cmd = Get-Command node -ErrorAction SilentlyContinue
  if (-not $cmd -or -not $cmd.Source) {
    throw 'Node.js (>= 22) not found in PATH. Install Node.js 22+ first.'
  }
  $verRaw = (& $cmd.Source -p "process.versions.node").Trim()
  $major = [int]($verRaw.Split('.')[0])
  if ($major -lt 22) {
    throw "Node.js v$verRaw detected; Antigravity Liquid Glass requires Node.js >= 22."
  }
  return $cmd.Source
}

function Resolve-AntigravityExe {
  $candidates = @(
    $env:AG_EXE,
    (Join-Path $env:LOCALAPPDATA 'Programs\antigravity\Antigravity.exe'),
    (Join-Path $env:ProgramFiles 'Antigravity\Antigravity.exe')
  ) | Where-Object { $_ }
  foreach ($c in $candidates) {
    if (Test-Path $c) { return $c }
  }
  return $null
}

if ($Action -eq 'status') {
  Write-Output "BaseDir: $baseDir"
  Write-Output "Startup shortcut exists: $(Test-Path $startupLnk) ($startupLnk)"
  Write-Output "Desktop launcher exists: $(Test-Path $desktopLnk) ($desktopLnk)"
  node (Join-Path $baseDir 'cli.mjs') daemon status
  exit 0
}

if ($Action -eq 'uninstall') {
  if (Test-Path $startupLnk) { Remove-Item -Force $startupLnk; Write-Output "Removed: $startupLnk" }
  if (Test-Path $desktopLnk) { Remove-Item -Force $desktopLnk; Write-Output "Removed: $desktopLnk" }
  node (Join-Path $baseDir 'cli.mjs') daemon stop | Out-Null
  Write-Output 'Stopped daemon and removed shortcuts.'
  exit 0
}

$nodeExe = Resolve-NodeExe
$ws = New-Object -ComObject WScript.Shell
$sc = $ws.CreateShortcut($startupLnk)
$sc.TargetPath = "$env:SystemRoot\System32\wscript.exe"
$sc.Arguments = "`"$vbsPath`" `"$nodeExe`""
$sc.WorkingDirectory = $baseDir
$sc.Description = 'Antigravity Liquid Glass Standalone Daemon (Hidden)'
$sc.Save()
Write-Output "Registered Windows Startup shortcut: $startupLnk (node: $nodeExe)"

if ($CreateDesktopLauncher) {
  $agExe = Resolve-AntigravityExe
  if (-not $agExe) {
    Write-Warning 'Antigravity.exe not found in default locations; skipped Desktop launcher. Set $env:AG_EXE and re-run if using a custom install path.'
  } else {
    $dl = $ws.CreateShortcut($desktopLnk)
    $dl.TargetPath = $cmdPath
    $dl.WorkingDirectory = $baseDir
    $dl.WindowStyle = 7
    $dl.IconLocation = "$agExe,0"
    $dl.Description = 'Launch Stock Antigravity with Liquid Glass CDP Support (single-user machine only)'
    $dl.Save()
    Write-Output "Created Desktop launcher: $desktopLnk"
  }
}
