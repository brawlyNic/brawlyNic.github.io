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
| `laeuft, zeit` | Zustand |
| `geraet` | `art` (`handy`, `tablet`, `laptop`), `touch` (Finger oder Tastatur und Maus, kann im Spiel wechseln), `leicht`, `beiWechsel(fn)`. Steht in `geraet.js`, `amHandy` ist dasselbe wie `geraet.touch`. In CSS: `html.touch`. Ausprobieren: `index.html?version=handy` |
| `hud` | `<div>` für Anzeigen, wird in Filmen und in der Pause ausgeblendet |
| `an(ereignis, fn)` | anmelden, liefert eine Funktion zum Abmelden |
| `melde(ereignis, ...werte)` | Ereignis auslösen |
| `wechseln(name, tuer?)` | Raumwechsel mit Blende (Promise). `tuer`: Ankunft an dieser Tür, sonst am Startplatz |
| `blende(ziel, dauer)` | 0 = schwarz, 1 = Bild (Promise) |
| `kameraFuehrung` | `fn(dt, kamera)` übernimmt die Kamera, `null` gibt sie zurück; währenddessen sind Spieler und HUD aus |
| `beleuchte(objekt)` | bewegliche Dinge (Aliens, Waffen, Kisten) bekommen Licht und Spiegelung des Raums, siehe unten. Liefert eine Funktion zum Abmelden |
| `hinweis(text, dauer?)` | kurze Zeile unten in der Mitte |
| `benutzen` | `{ text, tun }` zeigt "E: text" oder am Handy einen Knopf, `null` nimmt ihn weg |
| `merker` | Spielstand des gewählten Platzes: `merker.lies(k)`, `merker.setze(k, wert)`, siehe Hauptmenü |
| `schwere` | Anteil des Schadens nach Schwierigkeit (0,55, 1 oder 1,6) |
| `titel()` | zurück ins Hauptmenü |
| `probe` | Raumname, wenn mit `?raum=` oder `?film=` gestartet, sonst leer. Dann wird nichts gespeichert |

Ereignisse: `raum(raum)` nach jedem Laden, `verlassen(raum)`, `takt(dt)` nach der Bewegung des Spielers, `start()`, `pause()`, `weiter()`,
`tuer(tuer)` wenn eine Tür aufgeht. `an('raum', fn)` ruft `fn` sofort, wenn schon ein Raum geladen ist.

## Hauptmenü (`menue.js`, `spielstand.js`, `optionen.js`, `kulisse.js`)

- Kapitelwahl, Ladebild und „Fortsetzen“ lesen `KAPITEL` (`id`, `titel`, `ort`, `raum`, wahlweise `teil` als Zwischenüberschrift). Gezeigt wird nur, was erreicht ist.
- Drei Plätze im `localStorage`: `erebos:stand`, `erebos:stand.2`, `erebos:stand.3`, der aktive steht in `erebos:platz`. `merker.setze('handlung', stand)` legt am
  Kapitelanfang (`schritt` 0) von selbst alle Merker als Kapitelstand ab und merkt die weiteste Stelle. `setze('handlung', null)` heißt: durchgespielt.
  Kommen später Kapitel dazu, geht es dahinter weiter. Kapitel-Ids nicht ändern, sonst passen alte Spielstände nicht mehr.
- Neuer Raum: `node werkzeug/raumstation/kapitelbilder.mjs <raum>` macht das Vorschaubild `daten/menue/<raum>.webp`. Ohne Bild bleibt die Karte dunkel.
- Hintergrund: Er folgt dem Kapitel (`lageVon` in `kulisse.js`). `kulisse: 'anflug' | 'station' | 'absturz' | 'planet' | 'bild'` im Kapitel legt ihn fest.
- `vollbild.js`: Vollbild ab der ersten Berührung, am Handy quer. Abschaltbar in den Einstellungen (`vollbild`).
- Neue Einstellung: eine Zeile in `optionen.js`, Wirkung in `spiel.js`. `ich.bewegung` (0 oder 1) dämpft Wippen und Rütteln und gehört in jede neue Kamerabewegung.
- Logbücher zeigt die Anzeige in `#archiv`. Eigene Knöpfe in der Pause: an `#pause` anhängen.
- Automatische Tests: Ohne Spielstand öffnet `#los` die Seite „Neues Spiel“, `#m-beginnen` startet. Mit Spielstand oder `?raum=` startet `#los` direkt.
- Prüfen: `node --test werkzeug/raumstation/spielstand.test.mjs`.

## `spiel.raum`

`name, kopf, punkte, gruppe, meshes, kollision, grenzen, boden(x, z), umgebung, licht0, lichtMax, tueren, probe(x, y, z)`

- `meshes`: Geometrie mit Index, `position` und `lm` (Mesh trägt Maßstab und Ursprung). Türblätter hängen in eigenen Gruppen.
- `kollision`: `[x, z, halbe Breite, halbe Tiefe, Winkel, Höhe, an]`. Eintrag 6 auf `false` schaltet den Kasten ab.
- `kasten[name]`: benannte Kollisionskästen (`block(..., name='tor')`), schaltbar mit `raum.kasten.tor[6] = false`.
- `beweglich[name]`: Gruppe mit allem, was in Python in `with beweglich(name, verschiebung):` steht. `position` bewegt sie, `userData.schub` ist die Verschiebung, `userData.dreh.rotation` dreht um den in Python angegebenen `punkt`, und zwar um die Achsen des Bauteils: `x` quer, `y` hoch, `z` aus der Wand heraus, egal an welcher Wand es sitzt.
- `grenzen`: `[x0, x1, z0, z1]`. `umgebung`: PMREM-Textur für `envMap`.
- `punkte`: alles aus `PUNKTE` der Python-Datei: `start [x, z, Drehung]`, `schaechte [[x, y, z], ...]`, `wege [[x, z], ...]`, `deckung`, `ziele {name: [x, y, z]}`.
- `tueren[name]`: `sperren(text)`, `freigeben()`, `zu`, `offen`, `ziel`.
- Was in `raum.gruppe` hängt, verschwindet beim Wechsel. Eigene Geometrie und Texturen gibt jeder Teil selbst frei.

## Licht

Das Licht der Räume ist vorberechnet. In `material.js`: `allgemein.strom` (0 bis 1) dimmt Grundlicht und Leuchten, `allgemein.flackern` die zweite
Lichtgruppe. `allgemein.abnutzung` (Standard 1) bestimmt Schmutz und abgeplatzten Lack, im gepflegten Trainingsraum steht sie auf 0,1. Bewegliche Dinge haben keine Lightmap: `spiel.beleuchte(objekt)` setzt für alle `MeshStandardMaterial` darunter
`envMap` und das Umgebungslicht aus den Lichtproben des Raums (6 Richtungen, je Bild an der Stelle des Objekts).
Neue Lampen kosten in allen Shadern Zeit. Es gibt Helmlampe und Warnlampe, dazu das eine PointLight der Waffen (bleibt immer in der Szene).

## Waffen (`waffen.js`, `welt.js`)

`spiel.waffen` und `spiel.welt` gibt es, sobald der Teil Waffen eingerichtet ist (steht in `teile.js` vorn). `spiel.melde('waffen', waffen)` sagt Bescheid.

| Aufruf | Wirkung |
| --- | --- |
| `waffen.ziele.add(ziel)` / `.delete(ziel)` | Trefferziel anmelden. `strahl(ursprung, richtung, weite)` liefert `null` oder `{ abstand, punkt, normale, ... }`; `schaden(treffer, menge, richtung)`, `explosion(ort, radius, menge)` und `laerm(ort, reichweite)` ruft die Waffe auf. Pistole 25, Granate 160 bei 4,5 m Radius, ohne Abfall und ohne Wände gerechnet |
| `kugelZiel(mitte, radius, treffer)` | fertiges Übungsziel (Export), `treffer(punkt, art, schaden)` |
| `geben(name)`, `nehmen(name)` | `'pistole'`, `'granate'`, `'bolzen'`, `'brenner'`, `'schall'`, `'salve'`, `'schiene'` freischalten oder sperren. Neue Waffen von Nyx kommen geladen und gleich in die Hand |
| `aktiv`, `wechseln(name)`, `weiter(±1)` | Waffe in der Hand lesen, wechseln, durchschalten |
| `abzug(true / false)` | Abzug drücken und loslassen |
| `vorrat(schuss, granaten)` | Vorrat setzen |
| `sammeln(schuss, granaten, { waffe, bolzen, gas, zellen }?)` | dazugeben, liefert was wirklich eingesteckt wurde. `waffe` steht darin als Anzeigename und nur, wenn sie neu ist |
| `schmelzbar({ name, ort, radius, sekunden, schmilzt(k) })` | Hindernis, das der Schneidbrenner wegschmilzt. Danach `spiel.melde('geschmolzen', name)`. Liefert eine Funktion zum Abmelden, beim Raumwechsel verschwindet es von selbst |
| `bestand()`, `setzen(bestand)` | lesen und wiederherstellen: `{ pistole, granate, magazin, schuss, granaten, aktiv }`, dazu je Waffe von Nyx `bolzen` (Besitz), `bolzenMagazin`, `bolzenVorrat` und so weiter |
| `gesperrt`, `versteckt` | Bedienung sperren; Waffe und Anzeige ausblenden |
| `auf(name, fn)` | `schuss`, `treffer`, `leer`, `zielen`, `nachgeladen`, `wurf`, `explosion`, `laerm`, `wechsel`, `flamme` (`{ an, ort, richtung, weite }`, zehnmal je Sekunde) |
| `modell(name)` | `'pistole'`, `'granate'`, `'magazin'`, `'bolzen'`, `'brenner'`, `'schall'`, Vorräte `'pfeile'`, `'flasche'`, `'zelle'` zum Hinlegen, schon beleuchtet. Beim Entfernen `modell.userData.lichtAus()` aufrufen |
| `sprengen(ort, radius?, menge?)`, `ruetteln(0 bis 1)` | Explosion auslösen; Bild erschüttern |
| `BELEGUNG` | Tasten und Knöpfe als Liste: `{ id, name, taste, touch, knopf }` |

`welt.strahl(ursprung, richtung, weite)` liefert den nächsten Punkt der Raumgeometrie `{ abstand, punkt, normale, stoff }`, `welt.frei(a, b)` prüft freie Sicht.
Granaten bleiben immer über `raum.boden(x, z)` und höchstens 1,2 m außerhalb von `raum.grenzen`. Fest ist alles in `raum.meshes`, dazu jedes Mesh in `raum.gruppe` mit `userData.fest = 'glas' | 'metall' | 'weich'`. Türen zählen an ihrer aktuellen Stelle.

Modelle und Texturen: `python werkzeug/raumstation/waffen.py spiele/raumstation/daten/waffen` (wie `backen.py`, dazu `pip install scikit-image fonttools brotli`).

### Waffen von Nyx IV (`waffen-planet.js`)

| Waffe | Wirkung |
| --- | --- |
| `bolzen` Bolzenwerfer | 110 Schaden, durchschlägt Panzer, nur 6 m weit zu hören. 4 im Halter, 24 in der Tasche. Bolzen bleiben stecken oder liegen und werden im Vorbeigehen eingesammelt |
| `brenner` Schneidbrenner | Flamme bis 6,5 m, zehnmal je Sekunde 4,5 Schaden, setzt in Brand. Eine Flasche (100) reicht knapp 8 Sekunden, 300 in der Tasche |
| `schall` Schallwerfer | halten lädt (0,3 bis 1,35 s), loslassen stößt im Kegel bis 11 m alles zurück, 30 bis 90 Schaden, macht 3 bis 6 s taub. Danach 45 m weit zu hören. 3 Zellen, 12 in der Tasche |

Ein Trefferziel kann dafür zusätzlich `kegel(ort, richtung, weite, halberWinkel, menge, wirkung)` haben, Ergebnis ist die Zahl der Getroffenen. `schaden` bekommt als viertes Argument
`wirkung`: `{ art: 'bolzen' | 'feuer' | 'schall', durchschlag, brand, stoss, taub }`, bei der Pistole fehlt es. Werte stehen oben in `waffen-planet.js`.
Bei Aliens ruft `kegel` für jedes getroffene Wesen `gestoert?.(art)` auf und setzt `taub` in Sekunden. Wer mit `w.brand` > 0 brennt, bekommt Flammen gezeichnet.
Modelle und Texturen: `SATZ=planet python werkzeug/raumstation/waffen.py spiele/raumstation/daten/waffen`.

### Waffen der Wache (`waffen-wache.js`)

`salve` (Impulsgewehr, Dauerfeuer, Vorrat `kerne`) und `schiene` (Schienengewehr, lädt beim Halten kurz auf und schlägt durch bis zu fünf Ziele, Vorrat `spulen`) kommen aus dem Tresor im `bunker`. Sie hängen über `PLANET` an denselben Stellen wie die übrigen. `waffen.schaustueck('salve')` liefert die ganze Waffe für eine Vitrine. Modelle: `SATZ=wache python werkzeug/raumstation/waffen.py ...` (`waffen_wache_modell.py`).

## Kreaturen (`aliens.js`, `leben.js`)

`spiel.aliens` und `spiel.leben` gibt es, sobald der Teil Aliens eingerichtet ist. Körper und Bewegung: `wesen.js`, Laute: `alien-ton.js`, Blut und Schatten: `alien-effekte.js`.

| Aufruf | Wirkung |
| --- | --- |
| `aliens.neu(art, { x, z, drehung?, zustand?, leben?, decke? })` | `'kriecher'`, `'jaeger'`, `'brutmutter'`. Zustand `'schlaeft'`, `'lauert'`, `'streift'`, `'jagt'` (kennt den Spieler und gibt nicht auf). Kriecher kommen von der Decke, außer `decke: false` |
| `aliens.anzahl()`, `leeren()`, `beiTod = wesen => {}` | nur Lebende zählen; alles entfernen (belebt auch den Spieler wieder) |
| `aliens.strahl`, `schaden`, `explosion`, `laerm` | ruft die Waffe auf. Kopf x2, offener Kern x3, Glieder x0,6. Eigene Granaten verletzen auch den Spieler |
| `await aliens.darsteller(art)` | Wesen ohne eigenen Willen für Filme: `setze(x, y oder null, z, drehung)`, `gehe(x, z, tempo)`, `halt()`, `schau(Vector3 oder null)`, `spiele(name)`, `maul` und `kiefer` (0 bis 1), `erregt`, `laut(name)`, `weg()` |
| `leben.punkte`, `tot`, `schaden(menge, ort, satz)`, `heilen(menge)`, `voll()`, `unverwundbar`, `haerte` (Anteil des Schadens, am Handy zusätzlich 0,75) | Lebenspunkte des Spielers, höchstens 100. Von allein heilt er bis 45 |

Bewegungen: `bruellen`, `schlag`, `umarmung`, `sprung`, `wittern`, `taumeln`, `sterben`, bei der Brutmutter auch `wurzeln` und `rufen`.
Laute: `klicken`, `atmen`, `knurren`, `schrei`, `quieken`, `roecheln`, `nass`, `knacken`, `stimme`, `chor`.
Ereignisse: `tot(satz)` (der Spieler stirbt), `verletzt(menge, ort)`, `alientod(wesen)`, `kern(wesen, nummer)`.

Sie sind blind: Rennen hören sie etwa 12 m weit, Gehen 3 m, Stehen 1 m, Schüsse 25 m. Während eines Films sind die Kreaturen des Spiels angehalten und unsichtbar.
Ein Raum hilft mit `punkte.wege` (Streifwege), `schaechte` und `brut1` bis `brut4`. Die Brutmutter braucht etwa 4,5 m Höhe und 6 m freien Umkreis.

### Tiere von Nyx IV (`planet-aliens.js`, `planet-wesen.js`)

Sie sind stumm und hören keine Schritte, sie sehen Wärme. Deckung hilft, Stille nicht. Feuer und Explosionen blenden sie kurz und locken andere an.

| Art | Verhalten |
| --- | --- |
| `laeufer` | jagt im Rudel, umkreist den Spieler, weicht zur Seite, wenn man zielt, und greift am liebsten von hinten an |
| `speier` | bleibt auf Abstand und spuckt in Bögen. Treffer bremsen den Spieler. Der leuchtende Kehlsack ist die Schwachstelle und platzt |
| `graeber` | zieht unter dem Schnee heran (nur bei `raum.untergrund(x, z) === 'schnee'` oder ohne diese Funktion), warnt eine Sekunde und bricht dann hervor. Unten ist er nur durch Schall und Explosionen zu erreichen |
| `koloss` | gepanzert. Rennt an, wirft Eis, stampft. Nach dem Anlauf sitzt er benommen da und öffnet drei Kerne auf dem Rücken |
| `koloss_befallen` | Endgegner: vom Geflecht durchwachsen, sieht nur 10 m weit, hört dafür gut, ruft Kriecher und spricht mit fremden Stimmen |

- Zustände wie oben, dazu `'zieht'`: Das Tier geht am Spieler vorbei, beachtet ihn nicht, verschwindet und zählt in `anzahl()` nicht mit (gedacht für den Koloss).
- Tiere, die in `geschichte.js` bei einem Kapitel des Raums stehen, werden mit dem Raum geladen. Andere lädt `neu()` beim ersten Aufruf nach.
- `schaden(treffer, menge, richtung, wirkung)`: `wirkung` ist wahlweise `{ art: 'bolzen' | 'feuer' | 'schall', durchschlag, brand }`. Zone `panzer` nimmt nur ein Viertel, `durchschlag` 0 bis 1 hebt das auf. `brand` sind Sekunden Nachbrennen (14 Schaden je Sekunde, gilt für alle Kreaturen außer der Brutmutter). `wesen.brand > 0` heißt: brennt gerade. Faktoren je Art: `feuer`, `schall`, `bolzen` in `TIERE`.
- `wesen.taub` (Sekunden): hört nichts, Tiere erschrecken und weichen zurück. `wesen.gestoert?.('schall')` treibt den Gräber aus dem Schnee.
- `spiel.ich.bremse` (0 bis 1) verlangsamt den Spieler und wird von den Tieren gesetzt.
- Körper: `werkzeug/raumstation/aliens/formen_planet.py`, gebacken wie unten.

Modelle: `werkzeug/raumstation/aliens/formen.py` beschreibt die Körper, `python backen.py <art> ../../../spiele/raumstation/daten/aliens` backt sie
(Python 3.13, `pip install numpy scipy numba scikit-image fast-simplification xatlas pillow`), `ansicht.py` zeigt sie als Lehmmodell (dazu `bpy`).

## Fahrzeuge (`fahrzeuge.js`, `fahrphysik.js`, `fahrzeug-modelle.js`, `fahrzeug-ton.js`, `fahrzeug-effekte.js`)

`spiel.fahrzeuge` gibt es, sobald der Teil Fahrzeuge eingerichtet ist. Gefahren wird nur in Räumen mit `raum.umfang` (offene Welt). Orte sind `{ x, z, drehung }`, Drehung im Bogenmaß.

| Aufruf | Wirkung |
| --- | --- |
| `geben('motorrad' oder 'jeep', ort?)` | Fahrzeug freischalten und speichern. Ohne `ort` bleibt es dort, wo `zeigen` es hingestellt hat, sonst steht es vor dem Spieler |
| `zeigen(art, ort)` | als Kulisse hinstellen, noch nicht fahrbar |
| `hat(art)`, `faehrt`, `ort(art)` | freigeschaltet? Art des gefahrenen Fahrzeugs oder `null`. Ort oder `null` (für die Karte) |
| `aufsteigen(art)`, `absteigen(sofort?)`, `rufen()` | wie die Knöpfe. `rufen` lässt das zuletzt gefahrene Fahrzeug selbst zum Spieler kommen, ab 45 m Abstand |
| `bestand()`, `setzen(bestand)` | lesen und wiederherstellen. Gespeichert wird von selbst im Merker `fahrzeuge`, Orte modulo Umfang |
| `BEDIENUNG` | Tasten und Knöpfe als Liste |

Ereignisse: `aufgestiegen(art)`, `abgestiegen(art)`, `fahrzeuge(api)`. Beim Fahren stehen `ich.x`, `z`, `hoehe`, `drehung`, `vx`, `vz` wie zu Fuß, Orte und Aufgaben laufen weiter. Wird `ich` versetzt, bleibt das Fahrzeug stehen und der Spieler steigt ab.
`ich.fahrer = fn(dt, kamera, quer, vor)` übernimmt Bewegung und Kamera (Haken in `steuerung.js`). Waffen sind beim Fahren weggesteckt, Tiere werden gerammt (`kegel` der Trefferziele).

- Tempo: Das Motorrad fährt auf Schnee mit Vollgas `raum.umfang / 600` m/s, eine Runde geradeaus dauert also 10 Minuten. Der Jeep schafft 75 % davon. Werte je Fahrzeug und Untergrund stehen oben in `fahrphysik.js`.
- Der Raum liefert `boden(x, z)`, `untergrund(x, z)`, `kollision`, `umfang` und wahlweise `nah(x, z)`, die nächste Kopie einer Stelle.
- Licht: Am Steuer wird die Helmlampe zum Scheinwerfer, eine eigene Lampe gibt es nicht.
- Modelle: `node werkzeug/raumstation/fahrzeuge.mjs [motorrad] [jeep] [person]` baut `daten/fahrzeuge/*.bin`, mit `STRAHLEN=10` schnell zur Vorschau.
- Prüfen: `node --test werkzeug/raumstation/fahrzeuge.test.mjs`.

## Neuer Raum

1. `werkzeug/raumstation/raeume/<name>.py`: `aufbauen()`, `PUNKTE`, `GRENZEN`, wahlweise `BODEN`, `SPIEGEL`, `SONDE`, `LEITLICHT`, `DUNST`, `STRAHLEN`, `LICHTER`.
   Kleine Zimmer hinter einem Wandfeld baut `nebenraum(...)`, das Feld steht dann als `('l', funktion)` in `reihe`, und `GRENZEN` muss das Zimmer einschließen.
   Bauteile (Paneele, Wandfelder, Kisten, Türen) liegen in `bauteile.py`, `raeume/deck.py` ist das Vorbild.
2. `./bauen.sh <name> [Größe] [Samples]` schreibt `daten/<name>/`. `NUR_KOPF=1 ./bauen.sh <name>` erneuert in Sekunden nur Punkte, Kollision
   und Grenzen, ohne neues Licht. Wer Geometrie ändert, muss neu backen.
3. `raeume/<name>.js`: `export default { titel, untertitel, aufbauen(spiel, raum), betreten(spiel, raum), takt(dt, spiel, raum), verlassen(spiel, raum) }`, alles wahlweise.
   Mit `versteckt=True` wirft eine Fläche nur Schatten und fehlt im Spiel (Ersatz für Dinge, die erst im Spiel dazukommen).
   `python plan.py <name> plan.png` zeichnet den Grundriss und meldet Orte, die man nicht erreicht.
4. In `raeume/karte.js` eintragen: Startraum und wohin jede Tür führt.

Gebiete auf dem Planeten (Gelände, Himmel, Wetter, Fassungen) beschreibt `werkzeug/raumstation/planet.md`.

Aufkleber und Bildschirmbilder sind gemeinsam (`atlas.json`, `aufkleber.html`). Braucht ein Raum eigene, bekommt er eine eigene Tafel:
`raeume/<name>.atlas.json` und `raeume/<name>.bilder.js` mit `Object.assign(K, {...})` für Aufkleber und `Object.assign(S, {...})` für Schirme.
Die gemeinsamen Motive bleiben darin nutzbar, wenn sie im eigenen Atlas einen Platz haben (Türen brauchen `streifen` und `krallen`).

### Bedienbares je Raum

Alle Aufrufe hängen an `spiel.raum` und stellen nur die Bewegung dar, `k` läuft von 0 (Ausgang) bis 1. Wann sie passieren, entscheidet die Handlung.

| Raum | Aufrufe und Besonderes |
| --- | --- |
| `gang` | `schott(1 bis 3, k)` kurbelt die Klappe eines Lüftungsschachts zu. `punkte.gitter` ist der Schacht über Kajas Bett, `punkte.tisch` ihr Schreibtisch |
| `fracht` | `kranHeben()` hebt den Container vom Tor, Promise sobald der Weg frei ist. `beweglich.container_l` und `container_r`: Türen des offenen, begehbaren Containers bei `punkte.container`, zu sind sie mit `userData.dreh.rotation.y` 1,885 und -2,234 |
| `garten` | `ventil('ventil1' bis 'ventil3', k)`, `beweglich.helm1` bis `helm4` hängen im Baum, `wasser` ist das Becken |
| `labor` | `hebel(k)`: Handhebel der Schleuse. Unter dem Tuch bei `punkte.koerper` liegt Kaja, die Funkkammer dort hat die verbogene Tür |
| `reaktor` | `last` (0 bis 1) färbt den Kern von Blau nach Orange, `klappe(1 bis 3, k)`, `stab(1 bis 3, k)` (bei 1 weg), `steuerstab(k)`. `punkte.edda` liegt im verschlossenen Leitstand hinter Glas |
| `schacht` | `klappe(1 bis 3, k)` schiebt die Blende vor einem Gitter hoch, `luefter(1 oder 2, k)` bremst das Rad (bis 0,6) und schwenkt es auf, der Weg ist erst bei 1 frei. `wege` wächst um `wege2`, sobald der erste Lüfter offen ist |
| `zentrale` | `karte(k)` schaltet das Hologramm ein, `fund(1 oder 2, k)` nimmt einen Schlüssel weg, `eingesteckt(0 bis 2)`, `schluessel(k)` dreht beide, `barrikade(k)` schiebt sie zur Seite |
| `hangar` | `glut` (0 bis 1): Atmosphäre vor dem Tor, `klammer(1 oder 2, k)` klappt auf, `tor(k)` kurbelt das Außentor hoch (steht offen, bis die Handlung es auf 0 setzt), `kuehlkreis(k)` setzt den Flicken und stoppt den Dampf, `punkte.torrahmen` ist die Größe der Öffnung, `lumen` ist das Schiff (aus `film/draussen.js`), `punkte.brutmutter` der Platz vor dem Geflecht |

Ausprobieren: `index.html?raum=<name>` startet in diesem Raum, `#standbild` hält die Schleife an (`erebos.takt(dt)`, `erebos.zeichne()`).

## Handlung

`geschichte.js` enthält alle Texte, Szenen und Kapitel, `ablauf.js` spielt sie ab, `handlung.js` verbindet beides mit dem Gerüst. Überblick:
`werkzeug/raumstation/handlung.md`. Nach Änderungen an der Geschichte: `node werkzeug/raumstation/pruefen.mjs` (Verweise, falsche Stimmen, Zeiten) und
`node werkzeug/raumstation/durchlauf.mjs` (spielt alles ohne 3D durch und lädt jeden Speicherpunkt).

Aufrufe unter `spiel.handlung`, für alle Teile:

- `benutzen([x, y, z], text, fn, sekunden?, { ort }?)`: Griff im Raum, erscheint ab 1,9 m, mit Haltezeit. Liefert eine Funktion zum Entfernen.
- `text.funk([['lotse', 'Satz.'], ...])`: Untertitel mit Sprecher aus `SPRECHER` (Promise). `text.stille()` bricht ab. `text.ziel(satz)`: Aufgabe oben links.
- `melde('training')`: beendet den laufenden Schritt vom Typ `signal`.
- `text.wahl(frage, texte, fn)`: Frage mit Antworten (Zifferntasten oder Finger), `null` schließt sie. `text.pegel(k, halt)`: Balken der Funkpeilung. `text.frost(0 bis 1)`: vereister Bildrand.

Schrittarten stehen in `geschichte.js` über `KAPITEL`. Neu für Teil 2:

- `schmelze`: Der Raum bietet `raum.eis = { ortsname: … }` an, die Waffe meldet `spiel.melde('geschmolzen', ortsname)`. Fehlt der Brenner oder das Eis, wird daraus ein gehaltener Griff.
- `kaelte` im Kapitel: Der Spieler kühlt in so vielen Sekunden aus und wärmt sich im Umkreis von 5 m um die Orte in `waerme` auf. Ein Raum kann weitere Stellen als `punkte.waerme = [[x, z], ...]` liefern.
- `ereignisse` im Kapitel: einmalige Wirkung beim ersten Näherkommen.
- `gib` kennt `waffe`, `bolzen`, `gas`, `zellen`, `kerne`, `spulen` und geht als dritter Wert an `waffen.sammeln(schuss, granaten, gib)`.
- `aliens.neu('koloss', { zustand: 'zieht' })` läuft nur vorbei und zählt nicht in `anzahl()`.
- Varianten: `variante('absturz')` für das Deck, `variante('nacht')` für die Absturzstelle, `variante('sturm')` für das Lager.

Was die Handlung von anderen Teilen erwartet. Fehlt etwas, spielt sie ohne weiter:

- `spiel.aliens` mit `neu(art, {x, z, drehung, zustand})`, `anzahl()`, `leeren()`. Ohne Aliens entfallen die Kämpfe.
- `spiel.waffen` mit `sammeln(schuss, granaten)`, `bestand()`, `setzen(bestand)`.
- `spiel.film(id)`: spielt eine Szene aus `SZENEN` und liefert ein Promise mit `true`. Sonst laufen ihre Sätze als Untertitel.
- `spiel.melde('tot', satz?)`, wenn der Spieler stirbt: Schirm „Verloren“, dann zurück zum Speicherpunkt.
- Die Handlung meldet `variante('absturz')`, wenn das Beobachtungsdeck in Kapitel 8 kippt, sonst `variante('')`, und schließt die Tür `ausgang`,
  bis das Kapitel geschafft ist.

`handgriffe.js` bewegt dazu Schotts, Kran, Ventile, Klappen, Stäbe und Klammern. Nach einer Niederlage geht ein Kampf bei der letzten Welle weiter.

## Offene Eiswelt (`eiswelt/`, `geschichte-welt.js`, `raeume/welt.js`)

Nach der Absturzstelle führt die Handlung in den Raum `welt`. Er ist 12 288 m breit und lang und schließt an allen Rändern an sich selbst an: `gelaende.js` rechnet Höhen auf dem Ring, `spanne(a, b)` liefert den kürzesten Abstand. Gezeichnet wird immer die Kopie, die dem Spieler am nächsten ist.

| Datei | Aufgabe |
|---|---|
| `orte.js` | Lage, Drehung, ebener Platz und Name aller Gebäude, dazu die Pisten |
| `gelaende.js`, `boden.js`, `streu.js`, `wege.js` | Höhen, gezeichneter Boden, Felsen und Eis, Wegstangen |
| `bauten.js`, `licht.js` | Außenansichten `daten/aussen_<ort>` nachladen, Kollision und Sonnenlicht dafür |
| `schild.js` | Schildkuppel und die fünf Strahlen, `soll` 0 bis 1 |
| `leitung.js` | Einsätze, Entdecken, Rückkehr vor die Tür, Ausfall eines Werks, Belohnungen, Kälte, Schnellreise, Runden |
| `kompass.js`, `karte.js` | Kompass oben, Karte mit Auftragsliste (Taste M) |
| `leben.js` | Rudel und Kolosse zwischen den Gebäuden |

`EINSAETZE` in `geschichte-welt.js` nennt je Gebäude Art (`haupt`, `neben`, `flucht`), Kapitel und Bedingungen. Ein Kapitel mit `hub: true` ist die Welt selbst. Betritt man ein Gebäude, läuft dessen Kapitel wie gewohnt, danach geht es zurück in die Welt. Abgebrochene Einsätze stehen in `h.unterbrochen`, fertige in `h.fertig`.

Auszeichnungen stehen in `erfolge.js` (`ERFOLGE`), vergeben mit `spiel.erfolge.geben(id)` oder über Ereignisse.

Neues Gebäude: Eintrag in `orte.js` und `EINSAETZE`, `werkzeug/raumstation/raeume/aussen_<ort>.py` (Baukasten `aussen.py`, `PUNKTE['tuer']` ist die Stelle vor der Tür, `PUNKTE['mast']` die Spitze des Schildmasts) und `AUSSEN` in `eiswelt/welt.js`. Alle Gebäude teilen sich die Tafel `eis`.

## Handbewegungen (`aktion.js`, `griffe.js`, `moebel.js`)

Bei jedem Griff der Handlung tritt der Spieler heran, steckt die Waffe weg und man sieht seine Hände die Arbeit tun. Das geht ohne Zutun: Die Bewegung folgt aus dem Knopftext
(„Durchsuchen“ wühlt, „Zelle nehmen“ greift zu), die Stelle aus dem Punkt des Orts. Genauer wird es mit drei Angaben:

**In `geschichte.js`** am Schritt `griff` (Art), beim Schritt `bringe` zusätzlich `griffZu`, an Funden `griff`. `rolle: 'name'` wählt an einem Ort, der mehrfach vorkommt, den Eintrag `raum.griffe[ort].name`.
Griffe ohne `halten` laufen nach einem Druck von selbst zu Ende, Loslaufen bricht sie ab. Mit `halten: Sekunden` muss man halten, beim Loslassen geht alles zurück.

**Im Raum** `raum.griffe[ortsname] = { … }`, angelegt in `aufbauen` (Räume der Station stehen gesammelt in `griffe.js`):

| Feld | Bedeutung |
| --- | --- |
| `art` | `taste`, `tippen`, `schalter`, `hebel`, `rad`, `kurbel`, `drehen`, `wenden`, `nehmen`, `einsetzen`, `suchen`, `lesen`, `schieben`, `halten`, `wischen`, `hammer`, `abdichten`, mehrteilig `schublade`, `klappe`, `kiste`, `oeffnen` |
| `ort`, `winkel`, `neigung` | Stelle in Metern, Richtung aus der Wand heraus (Bogenmaß, 0 = +z, PI/2 = +x), 0 senkrecht bis PI/2 liegend. Darin gilt x nach rechts, y hoch, z zum Spieler |
| `stelle(k)` | bewegt das Ding, `k` von 0 bis 1, auch rückwärts und beim Laden sofort mit 0 oder 1 |
| `marke`, `marke2` | `Object3D` am beweglichen Teil mit `userData.achse`: Die Hand (die zweite Hand) bleibt daran. `folgt: true`: auch der Spieler geht mit |
| `ding` | Was in der Hand liegt: Name aus `dinge.js` (`zelle`, `sicherung`, `schluessel`, `munition`, `schrauber`, `hammer`, `band`, `kassette`, `probe`, `lampe`, `stab`, `stoff`, `dose`) oder ein `Object3D` aus dem Raum. Mit `userData.blatt = true` wird es zum Lesen vor die Augen gehoben |
| `fasst`, `griffbei`, `rein`, `liegt3` | wie die Hand zufasst, wo am Ding, aus welcher Richtung es eingesteckt wird, wie es liegt |
| `zu`, `holen`, `fund`, eigene Rolle | abweichende Angaben für diese Rolle, `gefuellt(n)` zeigt, wie viele Teile schon stecken |
| `abstand`, `hoeher`, `seitlich`, `dauer` | Platz des Kopfs vor der Stelle, Sekunden |
| `radius`, `umdrehung`, `tasten`, `mal`, `breite`, `hoehe`, `tief`, `teile`, `innen`, `klang` | je nach Art, siehe `ART` und `FOLGE` in `aktion.js` |

**Fertige Möbel** stehen mit einem Aufruf im Raum, samt Griff, Licht und Kollision:

```js
import { aufstellen } from '../moebel.js';
aufstellen(spiel, raum, 'schubladen', { name: 'schreibtisch', ort: [x, 0, z], winkel: Math.PI / 2, inhalt: [['munition', .1, .03, 0]] });
```

Arten: `schubladen`, `spind`, `truhe`, `schaltkasten` (`sicherung: true` für einen Steckplatz), `pult`, `ventilrad`. `name` ist der Ortsname aus `punkte` und `geschichte.js`.
Vor der Stelle braucht es etwa 0,8 m Platz. Ein Griff ohne Handlung: `spiel.handlung.benutzen([x, y, z], text, fn, 0, { ort: 'name' })`.

`raumteile.js` löst feste Einrichtung aus dem gebackenen Raum (`schneiden`, `gelenk`, `innenraum`), ohne neu zu backen. Wer in `werkzeug/raumstation/raeume/` Möbel verschiebt, muss die Maße in `griffe.js` mitziehen.
`spiel.aktion.weg()` bricht ab, `spiel.aktion.laeuft` fragt. Filme, Tod und Raumwechsel brechen von selbst ab. Das Handmodell baut `SATZ=griff` in `werkzeug/raumstation/waffen.py`.

## Zwischenszenen (`film/`)

`await spiel.film('s02_anflug')` spielt eine Szene und liefert `true` (Ende oder übersprungen) oder `false`, wenn es sie noch nicht gibt.
`spiel.film.hat(id)`, `spiel.film.laeuft()`. Vorschau: `index.html?film=s02_anflug`, Standbild: `#standbild` und `erebos.film.zeige(id, sekunde)`, `erebos.zeichne()`.

- `abspieler.js` Ablauf, Kamera, Untertitel, Überspringen. Der Kopf der Datei beschreibt, wie eine Szene aufgebaut ist. `szene1.js`, `szene2.js` sind Vorbilder.
- `draussen.js` Station und Cockpit in Metern, `lumen.js` das Schiff Lumen von außen (nach Änderungen `lumenmodell.mjs` und `bauen.sh absturz` für das Wrack), `optik.js` Tiefenschärfe, `filmton.js` Musik und Geräusche, `bau.js` Modellbaukasten.
- `texte.js` gesprochene Zeilen der Szenen. `werkzeug/raumstation/stimmen.py` erzeugt daraus `film/stimmen/*.mp3` (künstliche Stimmen, Supertonic 3).
- `ort.js` Requisiten in einem Raum aufstellen, `leute.js` Figuren (Edda, Kaja), `requisiten.js` Tafel, Rekorder, Foto, Karte, beschriebene Scheibe, `schreiben.js` Handschrift.
- 21 Szenen: `szene1.js` bis `szene21.js`. Ohne `aliens.js` laufen sie auch, dann ohne die Kreaturen.
- `ort.js` stellt Requisiten in einem Raum auf (`buehne`), `leute.js` baut die Menschen, `falk.js` Falk und seine Hütte, `faehre.js` die Fähre Nyx 7 (auch in der Halle von `raeume/hafen.py`), `kapsel.js` ihre Kabine und Lotses Kern, `nyx.js` den Planeten von oben.
- `s17_passagier` stellt `absturz` auf die Fassung `nacht`, `s18_falks_ende` das `lager` auf `sturm`.
- Türen von Container 112: `containertuer(raum, links, rechts)` aus `szene5.js`, 0 zu, 1 offen. Sie bleiben zu, bis `s05_container` gelaufen ist (Merker `film.container`).
- Das Licht (`allgemein.strom`) steht nach einer Szene wieder so wie davor.

### Funk und Logbücher vertont (`film/funk.js`)
`spiel.stimme(wer, text)` spielt eine Zeile und liefert ihre Dauer in Sekunden, `0` wenn es keine Aufnahme gibt. `text` genau wie angezeigt, Schnipsel mit ` … ` verbunden.
`spiel.stimme.bereit(wer, text)` lädt vor, `spiel.stimme.stopp()` bricht ab. Eine startende Zwischenszene bricht laufenden Funk ab.
Aufnahmen neu erzeugen, wenn sich Texte in `geschichte.js` ändern: `python3 werkzeug/raumstation/stimmen.py <Modellordner> --funk`. Andere Stimmen: Nummern in `STIMME` ändern und `--alles` anhängen.
