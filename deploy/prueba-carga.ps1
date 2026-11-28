# Prueba de carga simple para SWA (sin dependencias externas).
# Uso:
#   powershell -ExecutionPolicy Bypass -File deploy\prueba-carga.ps1
#   powershell -ExecutionPolicy Bypass -File deploy\prueba-carga.ps1 -BaseUrl http://localhost:5042 -Solicitudes 500 -Concurrencia 50
#
# No modifica datos: solo consulta /health y una ruta protegida (se espera 401).

param(
    [string]$BaseUrl = "http://localhost:5042",
    [int]$Solicitudes = 200,
    [int]$Concurrencia = 20
)

Add-Type -AssemblyName System.Net.Http

$handler = New-Object System.Net.Http.HttpClientHandler
$client = New-Object System.Net.Http.HttpClient($handler)
$client.Timeout = [TimeSpan]::FromSeconds(30)

function Probar-Url {
    param([string]$Metodo, [string]$Ruta, [int]$Esperado)

    $url = "$BaseUrl$Ruta".TrimEnd('/')
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    try {
        $resp = if ($Metodo -eq 'GET') { $client.GetAsync($url).GetAwaiter().GetResult() }
                else { $client.PostAsync($url, $null).GetAwaiter().GetResult() }
        $sw.Stop()
        $ok = [int]$resp.StatusCode -eq $Esperado
        [pscustomobject]@{
            Ruta     = $Ruta
            Codigo   = [int]$resp.StatusCode
            Esperado = $Esperado
            Ok       = $ok
            Ms       = [math]::Round($sw.Elapsed.TotalMilliseconds, 1)
        }
    }
    catch {
        $sw.Stop()
        [pscustomobject]@{
            Ruta     = $Ruta
            Codigo   = 0
            Esperado = $Esperado
            Ok       = $false
            Ms       = [math]::Round($sw.Elapsed.TotalMilliseconds, 1)
        }
    }
}

Write-Host "Base: $BaseUrl | Solicitudes: $Solicitudes | Concurrencia: $Concurrencia" -ForegroundColor Cyan

# 1) Health check basico.
$health = Probar-Url -Metodo GET -Ruta '/health' -Esperado 200
$health | Format-Table -AutoSize
if (-not $health.Ok) {
    Write-Host "El backend no responde en /health. Verifica que este encendido." -ForegroundColor Red
    exit 1
}

# 2) Carga concurrente contra una ruta protegida (se espera 401 sin token).
$tareas = 1..$Solicitudes | ForEach-Object {
    $num = $_
    $ts = [System.Threading.Tasks.Task]::Run([Action]{
        Probar-Url -Metodo GET -Ruta '/api/solicitudes' -Esperado 401
    })
    $ts
}

$resultados = @()
foreach ($t in $tareas) { $resultados += $t.GetAwaiter().GetResult() }

$total = $resultados.Count
$ok = ($resultados | Where-Object { $_.Ok }).Count
$fallos = $total - $ok
$promedio = [math]::Round((($resultados | Measure-Object Ms -Average).Average), 1)
$maximo = ($resultados | Measure-Object Ms -Maximum).Maximum

Write-Host ""
Write-Host "Resumen" -ForegroundColor Green
Write-Host "  Total:     $total"
Write-Host "  OK:        $ok"
Write-Host "  Fallos:    $fallos"
Write-Host "  Latencia:  promedio ${promedio} ms | max ${maximo} ms"

if ($fallos -gt 0) {
    Write-Host "  Codigos observados:" -ForegroundColor Yellow
    $resultados | Group-Object Codigo | Sort-Object Count -Descending |
        ForEach-Object { Write-Host ("    {0}: {1}" -f $_.Name, $_.Count) }
    exit 2
}

Write-Host "Prueba de carga completada sin errores." -ForegroundColor Green
exit 0