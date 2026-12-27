# Erebos: gemeinsames Gerüst

`spiel.js` lädt immer genau einen Raum und ruft die Teile des Spiels auf. Jeder Teil hat eigene Dateien.

## Teile anmelden (`teile.js`)

Ein Teil ist ein Modul mit `export async function einrichten(spiel) {}`. In `teile.js` steht je Teil eine Zeile. Fehler in einem Teil
werden in der Konsole gemeldet, das Spiel läuft weiter.

## Das Objekt `spiel` (im Browser auch `window.erebos`)

| Name | Bedeutung |
| --- | --- |
| `szene, kamera, renderer, post, klang` | three.js-Szene, Kamera, Nachbearbeitung, Ton |
| `ich` | Spieler: `x, z, hoehe, drehung, neigung, aktiv, gesperrt` (`gesperrt = true` hält ihn an) |
| `raum` | aktiver Raum, siehe unten |
| `laeuft, zeit, amHandy` | Zustand |
| `hud` | `<div>` für Anzeigen, wird in Filmen und in der Pause ausgeblendet |
| `an(ereignis, fn)` | anmelden, liefert eine Funktion zum Abmelden |
| `melde(ereignis, ...werte)` | Ereignis auslösen |
| `wechseln(name, tuer?)` | Raumwechsel mit Blende (Promise). `tuer`: Ankunft an dieser Tür, sonst am Startplatz |
| `blende(ziel, dauer)` | 0 = schwarz, 1 = Bild (Promise) |
| `kameraFuehrung` | `fn(dt, kamera)` übernimmt die Kamera, `null` gibt sie zurück; währenddessen sind Spieler und HUD aus |
| `beleuchte(objekt)` | bewegliche Dinge (Aliens, Waffen, Kisten) bekommen Licht und Spiegelung des Raums, siehe unten. Liefert eine Funktion zum Abmelden |
| `hinweis(text, dauer?)` | kurze Zeile unten in der Mitte |
| `benutzen` | `{ text, tun }` zeigt "E: text" oder am Handy einen Knopf, `null` nimmt ihn weg |
| `merker` | gespeicherter Spielstand: `merker.lies(k)`, `merker.setze(k, wert)`, `merker.leeren()` |

Ereignisse: `raum(raum)` nach jedem Laden, `verlassen(raum)`, `takt(dt)` nach der Bewegung des Spielers, `start()`, `pause()`, `weiter()`,
`tuer(tuer)` wenn eine Tür aufgeht. `an('raum', fn)` ruft `fn` sofort, wenn schon ein Raum geladen ist.

## `spiel.raum`

`name, kopf, punkte, gruppe, meshes, kollision, grenzen, boden(x, z), umgebung, licht0, lichtMax, tueren, probe(x, y, z)`

- `meshes`: Geometrie mit Index, `position` und `lm` (Mesh trägt Maßstab und Ursprung). Türblätter hängen in eigenen Gruppen.
- `kollision`: `[x, z, halbe Breite, halbe Tiefe, Winkel, Höhe, an]`. Eintrag 6 auf `false` schaltet den Kasten ab.
- `kasten[name]`: benannte Kollisionskästen (`block(..., name='tor')`), schaltbar mit `raum.kasten.tor[6] = false`.
- `beweglich[name]`: Gruppe mit allem, was in Python in `with beweglich(name, verschiebung):` steht. `position` bewegt sie, `userData.schub` ist die Verschiebung.
- `grenzen`: `[x0, x1, z0, z1]`. `umgebung`: PMREM-Textur für `envMap`.
- `punkte`: alles aus `PUNKTE` der Python-Datei: `start [x, z, Drehung]`, `schaechte [[x, y, z], ...]`, `wege [[x, z], ...]`, `deckung`, `ziele {name: [x, y, z]}`.
- `tueren[name]`: `sperren(text)`, `freigeben()`, `zu`, `offen`, `ziel`.
- Was in `raum.gruppe` hängt, verschwindet beim Wechsel. Eigene Geometrie und Texturen gibt jeder Teil selbst frei.

## Licht

Das Licht der Räume ist vorberechnet. In `material.js`: `allgemein.strom` (0 bis 1) dimmt Grundlicht und Leuchten, `allgemein.flackern` die zweite
Lichtgruppe. Bewegliche Dinge haben keine Lightmap: `spiel.beleuchte(objekt)` setzt für alle `MeshStandardMaterial` darunter
`envMap` und das Umgebungslicht aus den Lichtproben des Raums (6 Richtungen, je Bild an der Stelle des Objekts).
Neue Lampen kosten in allen Shadern Zeit. Es gibt Helmlampe und Warnlampe, dazu das eine PointLight der Waffen (bleibt immer in der Szene).

## Kreaturen (`aliens.js`, `leben.js`)

`spiel.aliens` und `spiel.leben` gibt es, sobald der Teil Aliens eingerichtet ist. Körper und Bewegung: `wesen.js`, Laute: `alien-ton.js`, Blut und Schatten: `alien-effekte.js`.

| Aufruf | Wirkung |
| --- | --- |
| `aliens.neu(art, { x, z, drehung?, zustand?, leben?, decke? })` | `'kriecher'`, `'jaeger'`, `'brutmutter'`. Zustand `'schlaeft'`, `'lauert'`, `'streift'`, `'jagt'` (kennt den Spieler und gibt nicht auf). Kriecher kommen von der Decke, außer `decke: false` |
| `aliens.anzahl()`, `leeren()`, `beiTod = wesen => {}` | nur Lebende zählen; alles entfernen (belebt auch den Spieler wieder) |
| `aliens.strahl`, `schaden`, `explosion`, `laerm` | ruft die Waffe auf. Kopf x2, offener Kern x3, Glieder x0,6. Eigene Granaten verletzen auch den Spieler |
| `await aliens.darsteller(art)` | Wesen ohne eigenen Willen für Filme: `setze(x, y oder null, z, drehung)`, `gehe(x, z, tempo)`, `halt()`, `schau(Vector3 oder null)`, `spiele(name)`, `maul` und `kiefer` (0 bis 1), `erregt`, `laut(name)`, `weg()` |
| `leben.punkte`, `tot`, `schaden(menge, ort, satz)`, `heilen(menge)`, `voll()`, `unverwundbar` | Lebenspunkte des Spielers, höchstens 100. Von allein heilt er bis 45 |

Bewegungen: `bruellen`, `schlag`, `umarmung`, `sprung`, `wittern`, `taumeln`, `sterben`, bei der Brutmutter auch `wurzeln` und `rufen`.
Laute: `klicken`, `atmen`, `knurren`, `schrei`, `quieken`, `roecheln`, `nass`, `knacken`, `stimme`, `chor`.
Ereignisse: `tot(satz)` (der Spieler stirbt), `verletzt(menge, ort)`, `alientod(wesen)`, `kern(wesen, nummer)`.

Sie sind blind: Rennen hören sie etwa 12 m weit, Gehen 3 m, Stehen 1 m, Schüsse 25 m. Während eines Films sind die Kreaturen des Spiels angehalten und unsichtbar.
Ein Raum hilft mit `punkte.wege` (Streifwege), `schaechte` und `brut1` bis `brut4`. Die Brutmutter braucht etwa 4,5 m Höhe und 6 m freien Umkreis.

Modelle: `werkzeug/raumstation/aliens/formen.py` beschreibt die Körper, `python backen.py <art> ../../../spiele/raumstation/daten/aliens` backt sie
(Python 3.13, `pip install numpy scipy numba scikit-image fast-simplification xatlas pillow`), `ansicht.py` zeigt sie als Lehmmodell (dazu `bpy`).

## Neuer Raum

1. `werkzeug/raumstation/raeume/<name>.py`: `aufbauen()`, `PUNKTE`, `GRENZEN`, wahlweise `BODEN`, `SPIEGEL`, `SONDE`, `LEITLICHT`, `DUNST`, `STRAHLEN`, `LICHTER`.
   Bauteile (Paneele, Wandfelder, Kisten, Türen) liegen in `bauteile.py`, `raeume/deck.py` ist das Vorbild.
2. `./bauen.sh <name> [Größe] [Samples]` schreibt `daten/<name>/`. `NUR_KOPF=1 ./bauen.sh <name>` erneuert in Sekunden nur Punkte, Kollision
   und Grenzen, ohne neues Licht. Wer Geometrie ändert, muss neu backen.
3. `raeume/<name>.js`: `export default { titel, untertitel, aufbauen(spiel, raum), betreten(spiel, raum), takt(dt, spiel, raum), verlassen(spiel, raum) }`, alles wahlweise.
4. In `raeume/karte.js` eintragen: Startraum und wohin jede Tür führt.

Aufkleber und Bildschirmbilder sind gemeinsam (`atlas.json`, `aufkleber.html`). Braucht ein Raum eigene, bekommt er eine eigene Tafel:
`raeume/<name>.atlas.json` und `raeume/<name>.bilder.js` mit `Object.assign(K, {...})` für Aufkleber und `Object.assign(S, {...})` für Schirme.
Die gemeinsamen Motive bleiben darin nutzbar, wenn sie im eigenen Atlas einen Platz haben (Türen brauchen `streifen` und `krallen`).

Ausprobieren: `index.html?raum=<name>` startet in diesem Raum, `#standbild` hält die Schleife an (`erebos.takt(dt)`, `erebos.zeichne()`).
