# Prueba de carga basica para SWA (PowerShell 5.1+).
# Ejemplo:
#   .\load-test.ps1 -BaseUrl "http://localhost:5042" -User "demo" -Password "demo123" -Concurrency 20 -Total 200
param(
    [string]$BaseUrl = "http://localhost:5042",
    [string]$User = "demo",
    [string]$Password = "demo123",
    [int]$Concurrency = 20,
    [int]$Total = 200
)

$ErrorActionPreference = "Stop"

$body = @{ nombreUsuario = $User; password = $Password } | ConvertTo-Json

$scriptBlock = {
    param($url, $payload)
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    try {
        $r = Invoke-WebRequest -Uri $url -Method Post -Body $payload -ContentType "application/json" -UseBasicParsing -TimeoutSec 30
        $sw.Stop()
        return [pscustomobject]@{ Ok = ($r.StatusCode -eq 200); Ms = $sw.ElapsedMilliseconds }
    } catch {
        $sw.Stop()
        return [pscustomobject]@{ Ok = $false; Ms = $sw.ElapsedMilliseconds }
    }
}

$pool = [runspacefactory]::CreateRunspacePool(1, $Concurrency)
$pool.Open()

$jobs = @()
for ($i = 0; $i -lt $Total; $i++) {
    $ps = [powershell]::Create().AddScript($scriptBlock).AddArgument("$BaseUrl/api/auth/login").AddArgument($body)
    $ps.RunspacePool = $pool
    $jobs += [pscustomobject]@{ PS = $ps; Handle = $ps.BeginInvoke() }
}

$results = foreach ($j in $jobs) { $j.PS.EndInvoke($j.Handle); $j.PS.Dispose() }
$pool.Close()
$pool.Dispose()

$ok = ($results | Where-Object { $_.Ok }).Count
$failed = $Total - $ok
$times = $results | ForEach-Object { $_.Ms }
$avg = [math]::Round(($times | Measure-Object -Average).Average, 1)
$max = ($times | Measure-Object -Maximum).Maximum
$min = ($times | Measure-Object -Minimum).Minimum

Write-Host "Total: $Total | OK: $ok | Fallos: $failed"
Write-Host "Latencia ms -> min: $min | prom: $avg | max: $max"
if ($failed -gt 0) { Write-Host "Revisa: 401=credenciales, 429=rate limit (5/min por IP)." }