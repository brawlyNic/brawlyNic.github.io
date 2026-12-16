# Kopiert alle Spiele aus den Projektordnern in diese Homepage und laedt sie zu GitHub hoch.
# Aufruf:  powershell -ExecutionPolicy Bypass -File aktualisieren.ps1 ["Commit-Nachricht"]
# Ohne Push (nur kopieren):  ... -File aktualisieren.ps1 -NurKopieren
param(
  [string]$Nachricht = "Spiele aktualisiert",
  [switch]$NurKopieren
)
$ErrorActionPreference = 'Stop'
$site   = $PSScriptRoot
$privat = Split-Path $site -Parent
$utf8   = New-Object System.Text.UTF8Encoding($false)

# Quelle (relativ zu "Privat")  ->  Ziel (relativ zur Homepage)
$spiele = [ordered]@{
  'HTML_Einzelprogramme\Fabrik-Imperium.html'     = 'spiele\fabrik-imperium.html'
  'HTML_Einzelprogramme\beltmatic.html'           = 'spiele\beltmatic.html'
  'HTML_Einzelprogramme\Kristall-Tiefen.html'     = 'spiele\kristall-tiefen.html'
  'HTML_Einzelprogramme\abgrund-schuerfer.html'   = 'spiele\abgrund-schuerfer.html'
  'HTML_Einzelprogramme\dachlaeufer-parkour.html' = 'spiele\dachlaeufer-parkour.html'
  'HTML_Einzelprogramme\only-up-parkour.html'     = 'spiele\nur-hoch.html'
  'HTML_Einzelprogramme\mario-platformer.html'    = 'spiele\klempner-bros.html'
  'HTML_Einzelprogramme\labyrinth-3d.html'        = 'spiele\labyrinth-3d.html'
  'HTML_Einzelprogramme\makro-rollt.html'         = 'spiele\makro-rollt.html'
  'HTML_Einzelprogramme\neon-sammler.html'        = 'spiele\neon-sammler.html'
  'HTML_Einzelprogramme\sternenfaenger.html'      = 'spiele\sternenfaenger.html'
  'HTML_Einzelprogramme\ki-flugschule.html'       = 'spiele\ki-flugschule.html'
  'HTML_Einzelprogramme\ursuppe.html'             = 'spiele\ursuppe.html'
  'HTML_Einzelprogramme\merge-village.html'       = 'spiele\merge-village.html'
  'HTML_Einzelprogramme\MyLittleAlchemy1.html'    = 'spiele\my-little-alchemy.html'
  'HTML_Einzelprogramme\merge test.html'          = 'spiele\merge-test.html'
  'HTML_Einzelprogramme\dragable.html'            = 'spiele\dragable.html'
  'HTML_Einzelprogramme\niclas1.html'             = 'spiele\nix.html'
  'CalcFight\calcfight.html'                      = 'spiele\calcfight.html'
  'Minecraft_2D\minecraft2d.html'                 = 'spiele\minecraft-2d.html'
  'Kisten-Logik\index.html'                       = 'spiele\kisten-logik\index.html'
  # HTL Labyrinth: Normal/Touch/Analyse liegen im eigenen Repo (htl-labyrinth), hier nur die Zusatzversionen
  'HTL_3D-Modell_Labyrinth\labyrinth-htl-drohne.html' = 'spiele\htl-labyrinth\drohne.html'
  'HTL_3D-Modell_Labyrinth\drohnenflug.html'          = 'spiele\htl-labyrinth\drohnenflug.html'
  'HTL_3D-Modell_Labyrinth\beitreten.html'            = 'spiele\htl-labyrinth\beitreten.html'
  'HTL_3D-Modell_Labyrinth\index.html'                = 'spiele\htl-labyrinth\3d-ansicht.html'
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
if ($NurKopieren) { return }

Set-Location $site
git add -A
git diff --cached --quiet
if ($LASTEXITCODE -eq 0) { Write-Host "Keine Aenderungen - nichts hochzuladen."; return }
git commit -m $Nachricht
git push origin main
Write-Host "Hochgeladen: https://brawlynic.github.io/" -ForegroundColor Green
