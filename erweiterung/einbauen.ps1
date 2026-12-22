# Baut den Update-Dialog in alle Spiele unter spiele\ ein und fuehrt die Aenderungsliste updates.json.
# Wird von aktualisieren.ps1 bei jedem Upload aufgerufen, auch neue Spiele sind damit automatisch dabei.
#
# Die Texte im Dialog kommen aus der Commit-Nachricht:
#   "Vulkan-Flitzer: Neue Strecke; Schnellere Autos"   -> zwei Punkte, nur bei Vulkan-Flitzer
#   mehrere Spiele: eine Zeile pro Spiel (oder mit | getrennt)
#   ohne Spielnamen gilt der Text fuer alle geaenderten Spiele
param(
  [string]$Nachricht = '',
  [switch]$NurEinbauen   # nur das Skript einbauen, Aenderungsliste nicht anfassen
)
$ErrorActionPreference = 'Stop'
$site    = Split-Path $PSScriptRoot -Parent
$utf8    = New-Object System.Text.UTF8Encoding($false)
$listeDatei  = Join-Path $PSScriptRoot 'updates.json'
$maxEintraege = 40
$standardText = 'Kleine Verbesserungen und Fehlerbehebungen'
$tagMuster = '<script src="[^"]*erweiterung/update-dialog\.js"[^>]*></script>'

function Get-Kurzhash([string]$text) {
  $sha = [Security.Cryptography.SHA256]::Create()
  $h = -join ($sha.ComputeHash($utf8.GetBytes($text)) | ForEach-Object { $_.ToString('x2') })
  return $h.Substring(0, 16)
}

# "Elemente-Kueche" / "3D Labyrinth" -> sortierte Woerter, damit Name und Dateiname vergleichbar sind
function Get-Woerter([string]$text) {
  $t = $text.ToLowerInvariant()
  $t = $t.Replace([string][char]0xE4, 'ae').Replace([string][char]0xF6, 'oe').Replace([string][char]0xFC, 'ue').Replace([string][char]0xDF, 'ss')
  return (@([regex]::Split($t, '[^a-z0-9]+') | Where-Object { $_ } | Sort-Object -Unique) -join ' ')
}

# Sichtbare Spielnamen aus der Spieleliste der Startseite: Pfad (Datei oder Ordner mit / am Ende) -> Name
$titel = @{}
$startseite = Join-Path $site 'index.html'
if (Test-Path -LiteralPath $startseite) {
  $muster = '\{\s*t:\s*''([^'']+)''\s*,\s*f:\s*''(spiele/[^'']+)'''
  foreach ($m in [regex]::Matches([IO.File]::ReadAllText($startseite, $utf8), $muster)) {
    $titel[$m.Groups[2].Value] = $m.Groups[1].Value
  }
}

# Alle Namen, unter denen ein Spiel in der Nachricht stehen darf (Datei, Ordner, beides zusammen, Name auf der Startseite)
function Get-Namen([string]$schluessel) {
  $teile = @(($schluessel -replace '^spiele/', '' -replace '\.html$', '') -split '/')
  $namen = @($teile | Where-Object { $_ -ne 'index' }) + @($teile -join ' ')
  foreach ($pfad in $titel.Keys) {
    if ($schluessel -eq $pfad -or ($pfad.EndsWith('/') -and $schluessel.StartsWith($pfad))) { $namen += $titel[$pfad] }
  }
  return @($namen | ForEach-Object { Get-Woerter $_ } | Select-Object -Unique)
}

function ConvertTo-JsonText([string]$s) {
  $sb = New-Object Text.StringBuilder
  foreach ($c in $s.ToCharArray()) {
    if ($c -eq '"' -or $c -eq '\') { [void]$sb.Append('\').Append($c) }
    elseif ([int]$c -lt 32) { [void]$sb.Append('\u' + ([int]$c).ToString('x4')) }
    else { [void]$sb.Append($c) }
  }
  return '"' + $sb.ToString() + '"'
}

# 1. Skript in jedes Spiel einbauen
$stand = [ordered]@{}
$spieleOrdner = Join-Path $site 'spiele'
foreach ($datei in Get-ChildItem -LiteralPath $spieleOrdner -Recurse -File -Filter '*.html' | Sort-Object FullName) {
  $rel  = $datei.FullName.Substring($spieleOrdner.Length + 1).Replace('\', '/')
  $schluessel = 'spiele/' + $rel
  $alt  = [IO.File]::ReadAllText($datei.FullName, $utf8)
  $ohne = [regex]::Replace($alt, $tagMuster, '')
  $stand[$schluessel] = Get-Kurzhash ($ohne.Replace("`r`n", "`n"))

  $hoch = '../' * ($rel.Split('/').Count)
  $tag  = '<script src="' + $hoch + 'erweiterung/update-dialog.js" data-spiel="' + $schluessel + '"></script>'
  # direkt hinter <head>; fehlt es, dann hinter Doctype/<html> bzw. ganz an den Anfang
  $anfang = [regex]::Match($ohne, '(?i)\A\s*(?:<!doctype[^>]*>\s*)?(?:<html(?:\s[^>]*)?>\s*)?(?:<head(?:\s[^>]*)?>)?').Length
  $neu = $ohne.Insert($anfang, $tag)
  if ($neu -cne $alt) { [IO.File]::WriteAllText($datei.FullName, $neu, $utf8) }
}
Write-Host "Update-Dialog in $($stand.Count) Spieldateien eingebaut." -ForegroundColor Green
if ($NurEinbauen) { return }

# 2. Aenderungsliste lesen
$bisher = @{}
if (Test-Path -LiteralPath $listeDatei) {
  $json = [IO.File]::ReadAllText($listeDatei, $utf8) | ConvertFrom-Json
  foreach ($p in $json.spiele.PSObject.Properties) { $bisher[$p.Name] = $p.Value }
}

# 3. Nachricht in Punkte zerlegen: Spiel-Woerter ('' = alle) und Text
$bekannt = @($stand.Keys | ForEach-Object { Get-Namen $_ } | Select-Object -Unique)
$punkte = @()
if ($Nachricht.Trim() -and $Nachricht.Trim() -ne 'Spiele aktualisiert') {
  foreach ($zeile in [regex]::Split($Nachricht, '\r?\n|\s\|\s')) {
    $fuer = ''
    $m = [regex]::Match($zeile, '^\s*([^:]{2,60}):\s+(.*)$')
    if ($m.Success -and $bekannt -contains (Get-Woerter $m.Groups[1].Value)) {
      $fuer  = Get-Woerter $m.Groups[1].Value
      $zeile = $m.Groups[2].Value
    }
    foreach ($text in $zeile.Split(';')) {
      $text = $text.Trim()
      if ($text) { $punkte += [pscustomobject]@{ Fuer = $fuer; Text = $text } }
    }
  }
}

# 4. Geaenderte Spiele eintragen (neue Spiele bekommen nur ihren Stand, noch kein Update)
$zeit = [DateTime]::UtcNow.ToString('yyyy-MM-dd HH:mm:ss', [Globalization.CultureInfo]::InvariantCulture)
$bloecke = @()
foreach ($schluessel in $stand.Keys) {
  $eintraege = @()
  $vorher = $bisher[$schluessel]
  if ($vorher) {
    $eintraege = @($vorher.updates | Where-Object { $_ })
    if ($vorher.stand -cne $stand[$schluessel]) {
      $namen = Get-Namen $schluessel
      $texte = @($punkte | Where-Object { $_.Fuer -eq '' -or $namen -contains $_.Fuer } | ForEach-Object { $_.Text })
      if (-not $texte.Count) { $texte = @($standardText) }
      $eintraege = @([pscustomobject]@{ zeit = $zeit; neu = $texte }) + $eintraege
      Write-Host "  Update fuer ${schluessel}: $($texte -join ' / ')"
    }
  }
  $zeilen = @($eintraege | Select-Object -First $maxEintraege | ForEach-Object {
    '      {"zeit": ' + (ConvertTo-JsonText $_.zeit) + ', "neu": [' + (@($_.neu | ForEach-Object { ConvertTo-JsonText $_ }) -join ', ') + ']}'
  })
  $updates = if ($zeilen.Count) { "[`n" + ($zeilen -join ",`n") + "`n    ]" } else { '[]' }
  $bloecke += '    ' + (ConvertTo-JsonText $schluessel) + ': {"stand": "' + $stand[$schluessel] + '", "updates": ' + $updates + '}'
}
[IO.File]::WriteAllText($listeDatei, "{`n  `"spiele`": {`n" + ($bloecke -join ",`n") + "`n  }`n}`n", $utf8)
