# QuickBite static file server (no external dependencies)
# Usage:  powershell -ExecutionPolicy Bypass -File serve.ps1 [port]
param([int]$Port = 8000)

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$prefix = "http://localhost:$Port/"

$mime = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"; ".jpg" = "image/jpeg"; ".jpeg" = "image/jpeg"
  ".gif"  = "image/gif"; ".ico" = "image/x-icon"; ".woff" = "font/woff"; ".woff2" = "font/woff2"
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($prefix)
try {
  $listener.Start()
} catch {
  Write-Host "Could not start server on $prefix - $($_.Exception.Message)" -ForegroundColor Red
  exit 1
}

Write-Host ""
Write-Host "  QuickBite is running!  ->  $prefix" -ForegroundColor Green
Write-Host "  Serving folder: $root"
Write-Host "  Press Ctrl+C to stop." -ForegroundColor DarkGray
Write-Host ""

while ($listener.IsListening) {
  try {
    $context = $listener.GetContext()
  } catch { break }

  $req = $context.Request
  $res = $context.Response

  $path = [System.Uri]::UnescapeDataString($req.Url.AbsolutePath).TrimStart("/")
  if ([string]::IsNullOrWhiteSpace($path)) { $path = "index.html" }
  $full = Join-Path $root $path

  if ((Test-Path $full -PathType Container)) { $full = Join-Path $full "index.html" }

  if (Test-Path $full -PathType Leaf) {
    try {
      $bytes = [System.IO.File]::ReadAllBytes($full)
      $ext = [System.IO.Path]::GetExtension($full).ToLower()
      $res.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { "application/octet-stream" }
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
    } catch {
      $res.StatusCode = 500
    }
  } else {
    $res.StatusCode = 404
    $msg = [System.Text.Encoding]::UTF8.GetBytes("404 - Not Found: $path")
    $res.OutputStream.Write($msg, 0, $msg.Length)
  }

  try { $res.OutputStream.Close() } catch {}
  Write-Host ("  {0}  {1}" -f $res.StatusCode, $path) -ForegroundColor DarkGray
}
