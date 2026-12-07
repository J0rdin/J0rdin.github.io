# Tiny local preview server for the portfolio (no install needed).
# Usage:  powershell -ExecutionPolicy Bypass -File tools\serve.ps1   then open http://localhost:5500
param([int]$Port = 5500)
$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$types = @{ ".html"="text/html; charset=utf-8"; ".css"="text/css"; ".js"="text/javascript"; ".json"="application/json";
  ".svg"="image/svg+xml"; ".webp"="image/webp"; ".png"="image/png"; ".jpg"="image/jpeg"; ".jpeg"="image/jpeg"; ".gif"="image/gif";
  ".ico"="image/x-icon"; ".pdf"="application/pdf"; ".mp4"="video/mp4"; ".webm"="video/webm"; ".mov"="video/quicktime"; ".txt"="text/plain" }
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add("http://localhost:$Port/")
$l.Start()
Write-Host "Serving $root at http://localhost:$Port/"
while ($l.IsListening) {
  $ctx = $l.GetContext()
  $res = $ctx.Response
  try {
    $path = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart("/")
    if ($path -eq "" -or $path.EndsWith("/")) { $path += "index.html" }
    $file = [IO.Path]::GetFullPath((Join-Path $root $path))
    if ($file.StartsWith($root) -and (Test-Path -LiteralPath $file -PathType Container)) { $file = Join-Path $file "index.html" }
    if ($file.StartsWith($root) -and (Test-Path -LiteralPath $file -PathType Leaf)) {
      $ext = [IO.Path]::GetExtension($file).ToLower()
      $res.ContentType = $(if ($types[$ext]) { $types[$ext] } else { "application/octet-stream" })
      $res.Headers.Add("Cache-Control", "no-store")
      $res.Headers.Add("Accept-Ranges", "bytes")
      $fs = [IO.File]::OpenRead($file)
      try {
        $len = $fs.Length; $start = 0; $end = $len - 1
        $range = $ctx.Request.Headers["Range"]
        if ($range -and $range -match '^bytes=(\d*)-(\d*)$') {
          if ($matches[1] -ne "") { $start = [int64]$matches[1] }
          if ($matches[2] -ne "") { $end = [Math]::Min([int64]$matches[2], $len - 1) }
          if ($matches[1] -eq "" -and $matches[2] -ne "") { $start = $len - [int64]$matches[2]; $end = $len - 1 }
          $res.StatusCode = 206
          $res.Headers.Add("Content-Range", "bytes $start-$end/$len")
        }
        $count = $end - $start + 1
        $res.ContentLength64 = $count
        $fs.Seek($start, 'Begin') | Out-Null
        $buf = New-Object byte[] 65536
        while ($count -gt 0) {
          $n = $fs.Read($buf, 0, [Math]::Min($buf.Length, $count))
          if ($n -le 0) { break }
          $res.OutputStream.Write($buf, 0, $n); $count -= $n
        }
      } finally { $fs.Close() }
    } else { $res.StatusCode = 404 }
  } catch { try { $res.StatusCode = 500 } catch {} }
  try { $res.Close() } catch {}
}
