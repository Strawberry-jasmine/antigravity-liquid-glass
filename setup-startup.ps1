<#
.SYNOPSIS
  Register or unregister Antigravity Liquid Glass standalone daemon in Windows Startup (shell:startup),
  and optionally create a Desktop shortcut to launch stock Antigravity with CDP enabled (no Obsidian Prism needed).
.EXAMPLE
  .\setup-startup.ps1 -Action install
  .\setup-startup.ps1 -Action install -CreateDesktopLauncher
  .\setup-startup.ps1 -Action uninstall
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

$ws = New-Object -ComObject WScript.Shell
$sc = $ws.CreateShortcut($startupLnk)
$sc.TargetPath = "$env:SystemRoot\System32\wscript.exe"
$sc.Arguments = "`"$vbsPath`""
$sc.WorkingDirectory = $baseDir
$sc.Description = 'Antigravity Liquid Glass Standalone Daemon (Hidden)'
$sc.Save()
Write-Output "Registered Windows Startup shortcut: $startupLnk"

if ($CreateDesktopLauncher) {
  $agExe = Join-Path $env:LOCALAPPDATA 'Programs\antigravity\Antigravity.exe'
  $dl = $ws.CreateShortcut($desktopLnk)
  $dl.TargetPath = $cmdPath
  $dl.WorkingDirectory = $baseDir
  $dl.WindowStyle = 7
  if (Test-Path $agExe) { $dl.IconLocation = "$agExe,0" }
  $dl.Description = 'Launch Stock Antigravity with Liquid Glass CDP Support'
  $dl.Save()
  Write-Output "Created Desktop launcher: $desktopLnk"
}
