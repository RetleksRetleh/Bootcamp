param(
  [int]$Port = 8765,
  [switch]$NoBrowser
)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Prefixes.Add("http://127.0.0.1:$Port/")
try {
  $listener.Start()
} catch {
  # Fallback if 127.0.0.1 requires ACL or port is already served by another instance
  $listener = New-Object System.Net.HttpListener
  $listener.Prefixes.Add("http://localhost:$Port/")
  try {
    $listener.Start()
  } catch {
    Write-Host "Server is already running on http://localhost:$Port/ (or port is busy)." -ForegroundColor Yellow
    if (-not $NoBrowser) {
      Start-Process "http://localhost:$Port/"
    }
    exit 0
  }
}

Write-Host "DevOps Bootcamp server started: http://localhost:$Port/" -ForegroundColor Green
Write-Host "Press Ctrl+C to stop." -ForegroundColor DarkGray
if (-not $NoBrowser) {
  Start-Process "http://localhost:$Port/"
}

$mimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".md"   = "text/markdown; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".wasm" = "application/wasm"
  ".bin"  = "application/octet-stream"
}

$rootFull = [System.IO.Path]::GetFullPath($root)
if (-not $rootFull.EndsWith("\")) { $rootFull += "\" }

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    try {
      $rawPath = [System.Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart("/")
      if ([string]::IsNullOrWhiteSpace($rawPath)) { $rawPath = "index.html" }

      if ($rawPath -match '[:*?"<>|]') {
        $ctx.Response.StatusCode = 400
        $bytes = [System.Text.Encoding]::UTF8.GetBytes("Bad Request")
        $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
        $ctx.Response.Close()
        continue
      }

      $relPath = $rawPath -replace "/", "\"
      $fullPath = [System.IO.Path]::GetFullPath((Join-Path $rootFull $relPath))

      if (-not $fullPath.StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path -LiteralPath $fullPath -PathType Leaf)) {
        $ctx.Response.StatusCode = 404
        $bytes = [System.Text.Encoding]::UTF8.GetBytes("Not Found")
        $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
        $ctx.Response.Close()
        continue
      }

      $ext = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
      $ctx.Response.ContentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
      $bytes = [System.IO.File]::ReadAllBytes($fullPath)
      $ctx.Response.ContentLength64 = $bytes.Length
      $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
      $ctx.Response.Close()
    } catch {
      try {
        $ctx.Response.StatusCode = 400
        $ctx.Response.Close()
      } catch {}
    }
  }
} finally {
  $listener.Stop()
}
