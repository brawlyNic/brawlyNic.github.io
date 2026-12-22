# Kopiert alle Spiele aus den Projektordnern in diese Homepage und laedt sie zu GitHub hoch.
# Aufruf:  powershell -ExecutionPolicy Bypass -File aktualisieren.ps1 ["Commit-Nachricht"]
# Die Nachricht sehen die Spieler im Update-Dialog, z. B. "Vulkan-Flitzer: Neue Strecke; Schnellere Autos"
# Ohne Push (nur kopieren):  ... -File aktualisieren.ps1 -NurKopieren
param(
  [string]$Nachricht = "Spiele aktualisiert",
  [switch]$NurKopieren
)
$ErrorActionPreference = 'Stop'
$site   = $PSScriptRoot
$privat = Split-Path $site -Parent
$utf8   = New-Object System.Text.UTF8Encoding($false)

# Zuerst den neuesten Stand von GitHub holen, sonst wird das Hochladen spaeter abgelehnt
if (-not $NurKopieren) {
  Set-Location $site
  $skripte = @('aktualisieren.ps1', 'erweiterung/einbauen.ps1')
  $vorher = git rev-parse HEAD
  git pull --rebase --autostash origin main
  if ($LASTEXITCODE -ne 0) { throw "Neuester Stand konnte nicht geholt werden - Abbruch, nichts hochgeladen." }
  if (git ls-files -u) { throw "Lokale Aenderungen passen nicht zum Stand auf GitHub (siehe git status) - Abbruch, nichts hochgeladen." }
  # Hat sich dieses Skript selbst geaendert, mit der neuen Version weitermachen
  git diff --quiet $vorher HEAD -- $skripte
  if ($LASTEXITCODE -ne 0) { & $PSCommandPath -Nachricht $Nachricht; return }
}

# Quelle (relativ zu "Privat")  ->  Ziel (relativ zur Homepage)
$spiele = [ordered]@{
  'HTML_Einzelprogramme\Fabrik-Imperium.html'     = 'spiele\fabrik-imperium.html'
  'HTML_Einzelprogramme\beltmatic.html'           = 'spiele\zahlenband.html'
  'HTML_Einzelprogramme\Kristall-Tiefen.html'     = 'spiele\kristall-tiefen.html'
  'HTML_Einzelprogramme\abgrund-schuerfer.html'   = 'spiele\abgrund-schuerfer.html'
  'HTML_Einzelprogramme\dachlaeufer-parkour.html' = 'spiele\dachlaeufer-parkour.html'
  'HTML_Einzelprogramme\only-up-parkour.html'     = 'spiele\nur-hoch.html'
  'HTML_Einzelprogramme\mario-platformer.html'    = 'spiele\sprungheld.html'
  'HTML_Einzelprogramme\labyrinth-3d.html'        = 'spiele\labyrinth-3d.html'
  'HTML_Einzelprogramme\makro-rollt.html'         = 'spiele\makro-rollt.html'
  'HTML_Einzelprogramme\neon-sammler.html'        = 'spiele\neon-sammler.html'
  'HTML_Einzelprogramme\sternenfaenger.html'      = 'spiele\sternenfaenger.html'
  'HTML_Einzelprogramme\ki-flugschule.html'       = 'spiele\ki-flugschule.html'
  'HTML_Einzelprogramme\ursuppe.html'             = 'spiele\ursuppe.html'
  'HTML_Einzelprogramme\merge-village.html'       = 'spiele\merge-village.html'
  'HTML_Einzelprogramme\vulkan-flitzer.html'        = 'spiele\vulkan-flitzer\normal.html'
  'HTML_Einzelprogramme\vulkan-flitzer-items.html'  = 'spiele\vulkan-flitzer\items.html'
  'HTML_Einzelprogramme\vulkan-flitzer-online.html' = 'spiele\vulkan-flitzer\online.html'
  'HTML_Einzelprogramme\vulkan-flitzer-touch.html'  = 'spiele\vulkan-flitzer\touch.html'
  'HTML_Einzelprogramme\schach-ki.html'           = 'spiele\schach-ki.html'
  'HTML_Einzelprogramme\signum-clicker-prestige.html' = 'spiele\signum-clicker.html'
  'Neon-Wuerfel-KI\neon-wuerfel-ki.html'         = 'spiele\neon-wuerfel.html'
  'CalcFight\calcfight.html'                      = 'spiele\calcfight.html'
  'Minecraft_2D\minecraft2d.html'                 = 'spiele\blockwelt-2d.html'
  'Kisten-Logik\index.html'                       = 'spiele\kisten-logik\index.html'
  # HTL Labyrinth: Normal/Touch/Analyse liegen im eigenen Repo (htl-labyrinth), hier nur die Zusatzversionen
  'HTL_3D-Modell_Labyrinth\labyrinth-htl-drohne.html' = 'spiele\htl-labyrinth\drohne.html'
  'HTL_3D-Modell_Labyrinth\drohnenflug.html'          = 'spiele\htl-labyrinth\drohnenflug.html'
  'HTL_3D-Modell_Labyrinth\beitreten.html'            = 'spiele\htl-labyrinth\beitreten.html'
  'HTL_3D-Modell_Labyrinth\index.html'                = 'spiele\htl-labyrinth\3d-ansicht.html'
  'HTL_3D-Modell_Labyrinth\boden.jpg'                 = 'spiele\htl-labyrinth\boden.jpg'
}

foreach ($quelle in $spiele.Keys) {
  $ziel = Join-Path $site $spiele[$quelle]
  New-Item -ItemType Directory -Force (Split-Path $ziel -Parent) | Out-Null
  Copy-Item -LiteralPath (Join-Path $privat $quelle) -Destination $ziel -Force
}

# Kisten-Logik braucht ihren assets-Ordner
$assetsZiel = Join-Path $site 'spiele\kisten-logik\assets'
New-Item -ItemType Directory -Force $assetsZiel | Out-Null
Copy-Item -Path (Join-Path $privat 'Kisten-Logik\assets\*') -Destination $assetsZiel -Recurse -Force

# Neue Spielnamen: sichtbare Titel in den kopierten Dateien ersetzen
# (Speicherstaende bleiben erhalten, interne Schluessel werden nicht angefasst)
$d = [char]0x2013; $oq = [char]0x201E; $cq = [char]0x201C; $mp = [char]0x00B7
# Bei nur einem Paar muss ein Komma davor stehen, sonst ersetzt PowerShell einzelne Buchstaben
$umbenennen = [ordered]@{
  'spiele\blockwelt-2d.html' = @(
    @('<title>2D Minecraft</title>', '<title>Blockwelt 2D</title>'),
    @("2D Minecraft $d Hilfe", "Blockwelt 2D $d Hilfe"),
    @('<h1>2D Minecraft</h1>', '<h1>Blockwelt 2D</h1>'))
  'spiele\zahlenband.html' = @(
    @('<title>Beltmatic</title>', '<title>Zahlenfabrik</title>'),
    @('Belt<span>matic</span>', 'Zahlen<span>fabrik</span>'),
    @('`beltmatic-level', '`zahlenfabrik-level'))
  'spiele\neon-sammler.html' = @(
    @('<title>Neon Sammler</title>', '<title>Neon-Jagd</title>'),
    @('<h1>NEON SAMMLER</h1>', '<h1>NEON-JAGD</h1>'))
  'spiele\kisten-logik\index.html' = @(
    @('<title>Kisten-Logik</title>', '<title>Kisten-Chaos</title>'),
    @("KISTEN<span>$mp</span>LOGIK", "KISTEN<span>$mp</span>CHAOS"),
    @("Kisten${mp}Logik", "Kisten${mp}Chaos"))
  'spiele\labyrinth-3d.html' = @(
    @('<title>3D Labyrinth</title>', '<title>Kristall-Labyrinth</title>'),
    @('<h1 id="title">3D Labyrinth</h1>', '<h1 id="title">Kristall-Labyrinth</h1>'))
  'spiele\merge-village.html' = @(
    ,@('Merge Village', 'Zauberdorf'))
  'spiele\sprungheld.html' = @(
    @('<title>Super Klempner Bros - 2D Parcours</title>', "<title>Sprungheld $d 2D Parcours</title>"),
    @('<h1>SUPER KLEMPNER BROS</h1>', '<h1>SPRUNGHELD</h1>'))
  'spiele\nur-hoch.html' = @(
    ,@("ein 3D-Parcour-Kletterspiel im Stil von ${oq}Only Up${cq}", 'ein 3D-Parcour-Kletterspiel'))
  # Schach-KI: am Handy war die Seite breiter als der Bildschirm
  'spiele\schach-ki.html' = @(
    ,@('.layout{grid-template-columns:1fr;', '.layout{grid-template-columns:minmax(0,1fr);'))
}
foreach ($datei in $umbenennen.Keys) {
  $pfad = Join-Path $site $datei
  $t = [IO.File]::ReadAllText($pfad, $utf8)
  foreach ($paar in $umbenennen[$datei]) { $t = $t.Replace($paar[0], $paar[1]) }
  [IO.File]::WriteAllText($pfad, $t, $utf8)
}
# Signum Clicker: das Portraetfoto nicht veroeffentlichen, stattdessen ein gezeichnetes Geodreieck
$sc = Join-Path $site 'spiele\signum-clicker.html'
$t  = [IO.File]::ReadAllText($sc, $utf8)
$bild = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23f4efe1'/><g fill='none' stroke='%231d4f8c' stroke-width='3' stroke-linejoin='round'><path d='M14 68h72L50 32z'/><path d='M36 68a14 14 0 0 1 28 0M50 68v-8'/></g></svg>"
$t = [regex]::Replace($t, 'src="data:image/(jpeg|jpg|png|webp);base64,[^"]*"', 'src="' + $bild + '"')
$t = $t.Replace("Signum $d Portr$([char]0x00E4)t", 'Geodreieck')
if ($t -match 'data:image/(jpeg|jpg|png|webp)') { throw "Signum Clicker: Foto konnte nicht ersetzt werden - Abbruch, nichts hochgeladen." }
[IO.File]::WriteAllText($sc, $t, $utf8)

# CalcFight: Statistik-Passwort nicht im Klartext veroeffentlichen, nur als SHA-256-Hash
$cf = Join-Path $site 'spiele\calcfight.html'
$t  = [IO.File]::ReadAllText($cf, $utf8)
$m  = [regex]::Match($t, "const STATS_PW\s*=\s*'([^']*)';")
if ($m.Success) {
  $pw   = $m.Groups[1].Value
  $sha  = [Security.Cryptography.SHA256]::Create()
  $hash = -join ($sha.ComputeHash($utf8.GetBytes($pw)) | ForEach-Object { $_.ToString('x2') })
  $t = $t.Replace($m.Value, "const STATS_PW_HASH = '$hash';")
  $t = [regex]::Replace($t,
    "function checkStatsPw\(\)\{\s*if\(document\.getElementById\('statsPw'\)\.value===STATS_PW\)\{",
    "async function checkStatsPw(){`n  const _h=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(document.getElementById('statsPw').value)))).map(b=>b.toString(16).padStart(2,'0')).join('');`n  if(_h===STATS_PW_HASH){")
  if ($t -match 'STATS_PW\b' -or $t.Contains("'$pw'")) { throw "CalcFight: Passwort konnte nicht ersetzt werden - Abbruch, nichts hochgeladen." }
  [IO.File]::WriteAllText($cf, $t, $utf8)
}

Write-Host "Spiele kopiert." -ForegroundColor Green

# Update-Dialog in alle Spiele einbauen; beim Hochladen auch die Aenderungsliste fuehren
$einbauen = Join-Path $site 'erweiterung\einbauen.ps1'
if ($NurKopieren) { & $einbauen -NurEinbauen; return }
& $einbauen -Nachricht $Nachricht

Set-Location $site
git add -A
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) {
  # Nachricht ueber eine Datei uebergeben, damit Anfuehrungszeichen und Umlaute heil bleiben
  $nachrichtDatei = [IO.Path]::GetTempFileName()
  [IO.File]::WriteAllText($nachrichtDatei, $Nachricht, $utf8)
  git commit -F $nachrichtDatei
  $commitCode = $LASTEXITCODE
  Remove-Item -LiteralPath $nachrichtDatei
  if ($commitCode -ne 0) { throw "Commit fehlgeschlagen - nichts hochgeladen." }
} elseif ((git rev-list --count origin/main..HEAD) -eq '0') {
  Write-Host "Keine Aenderungen - nichts hochzuladen."; return
}
git push origin main
if ($LASTEXITCODE -ne 0) { throw "Hochladen fehlgeschlagen - bitte das Skript noch einmal starten." }
Write-Host "Hochgeladen: https://brawlynic.github.io/" -ForegroundColor Green
