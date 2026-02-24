# Package Tab Group Bookmarks extension for Chrome
# Output: TabGroupBookmarks.zip (in this folder)

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$zipPath = Join-Path $root 'TabGroupBookmarks.zip'

$files = @(
    'manifest.json',
    'background.js',
    'bookmarks.html',
    'bookmarks.css',
    'bookmarks.js'
)

Push-Location $root
try {
    if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
    Compress-Archive -Path $files -DestinationPath $zipPath -Force
    $size = (Get-Item $zipPath).Length
    Write-Host "Created: TabGroupBookmarks.zip ($([math]::Round($size/1KB, 1)) KB)"
} finally {
    Pop-Location
}
