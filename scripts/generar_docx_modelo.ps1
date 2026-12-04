$ErrorActionPreference = 'Stop'

$src = 'C:\Users\almacen.camargo\Documents\DOCUMENTACION_SISTEMA_WEB_2026\Proyectos\SWA\Documentacion de Analisis\MODELO_FISICO_DATOS_SWA.md'
$dst = 'C:\Users\almacen.camargo\Documents\DOCUMENTACION_SISTEMA_WEB_2026\Proyectos\SWA\Documentacion de Analisis\MODELO_FISICO_DATOS_SWA.docx'

# ---------- Parsear markdown ----------
$lines = Get-Content -LiteralPath $src -Encoding UTF8

$blocks = New-Object System.Collections.ArrayList
$tbl = New-Object System.Collections.ArrayList

function Flush-Table {
    if ($tbl.Count -gt 0) {
        [void]$blocks.Add(@{ Type = 'table'; Rows = @($tbl.ToArray()) })
        $tbl.Clear()
    }
}

foreach ($raw in $lines) {
    $l = $raw.TrimEnd()
    if ($l -match '^\s*\|') {
        [void]$tbl.Add($l)
        continue
    }
    Flush-Table
    if ($l.Trim() -eq '') { continue }
    if ($l -match '^\s*={5,}\s*$') { continue }
    if ($l -match '^\s*-{5,}\s*$') { continue }
    [void]$blocks.Add(@{ Type = 'text'; Text = $l })
}
Flush-Table

# ---------- Crear Word ----------
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0

$doc = $word.Documents.Add()

# Margenes y pagina
$doc.PageSetup.TopMargin = 56
$doc.PageSetup.BottomMargin = 56
$doc.PageSetup.LeftMargin = 56
$doc.PageSetup.RightMargin = 56

$sel = $word.Selection

$navy = 0
$navy = 16 + (41 * 256) + (87 * 65536)
$white = 16777215
$light = 16448250
$gray = 13421772

function Set-CellFill($cell, $rgb) {
    $cell.Shading.BackgroundPatternColor = $rgb
}

foreach ($b in $blocks) {
    if ($b.Type -eq 'text') {
        $t = $b.Text
        if ($t -match '^#\s+(.*)$') {
            $sel.Style = $doc.Styles.Item(-63)   # wdStyleTitle
            $sel.TypeText($Matches[1])
            $sel.TypeParagraph()
        }
        elseif ($t -match '^##\s+(.*)$') {
            $sel.Style = $doc.Styles.Item(-2)    # wdStyleHeading1
            $sel.TypeText($Matches[1])
            $sel.TypeParagraph()
        }
        elseif ($t -match '^###\s+(.*)$') {
            $sel.Style = $doc.Styles.Item(-3)    # wdStyleHeading2
            $sel.TypeText($Matches[1])
            $sel.TypeParagraph()
        }
        else {
            $sel.Style = $doc.Styles.Item(-1)    # wdStyleNormal
            $sel.Font.Size = 10
            $sel.TypeText($t)
            $sel.TypeParagraph()
        }
        continue
    }

    # Tabla
    $rows = @()
    foreach ($r in $b.Rows) {
        if ($r -match '^\s*\|[\s\-:|]+\|\s*$') { continue }
        $cells = @()
        $inner = $r.Trim()
        $inner = $inner.Trim('|')
        foreach ($c in ($inner -split '\|')) {
            $cells += $c.Trim()
        }
        $rows += ,$cells
    }
    if ($rows.Count -eq 0) { continue }

    $nRows = $rows.Count
    $nCols = ($rows | ForEach-Object { $_.Count } | Measure-Object -Maximum).Maximum
    if ($nCols -lt 1) { continue }

    $rng = $sel.Range
    $table = $doc.Tables.Add($rng, $nRows, $nCols)
    $table.Borders.Enable = 1
    $table.Borders.InsideLineStyle = 1
    $table.Borders.OutsideLineStyle = 1
    $table.AutoFitBehavior(2)   # wdAutoFitWindow
    $table.Rows.Alignment = 1   # izquierda

    for ($i = 0; $i -lt $nRows; $i++) {
        for ($j = 0; $j -lt $nCols; $j++) {
            $cell = $table.Cell($i + 1, $j + 1)
            $val = ''
            if ($j -lt $rows[$i].Count) { $val = $rows[$i][$j] }
            $val = $val -replace '\*\*', ''
            $cell.Range.Text = $val
            $cell.Range.Font.Size = 9
            if ($i -eq 0) {
                Set-CellFill $cell $navy
                $cell.Range.Font.Bold = 1
                $cell.Range.Font.Color = $white
            }
            elseif ($i % 2 -eq 0) {
                Set-CellFill $cell $light
            }
        }
    }

    $sel.EndKey(6) | Out-Null   # wdStory
    $sel.TypeParagraph()
}

# ---------- Guardar ----------
$wdFormatDocumentDefault = 16
$doc.SaveAs([ref]$dst, [ref]$wdFormatDocumentDefault)
$doc.Close()
$word.Quit()

[System.Runtime.InteropServices.Marshal]::ReleaseComObject($sel) | Out-Null
[System.Runtime.InteropServices.Marshal]::ReleaseComObject($doc) | Out-Null
[System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
[GC]::Collect()
[GC]::WaitForPendingFinalizers()

if (Test-Path -LiteralPath $dst) {
    $f = Get-Item -LiteralPath $dst
    "OK: $($f.FullName)"
    "Tamano: $([math]::Round($f.Length/1KB,1)) KB"
} else {
    "ERROR: no se genero el archivo"
}