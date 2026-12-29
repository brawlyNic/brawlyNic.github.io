# Nyx IV: Gebiete auf dem Planeten

Gebiete sind Räume wie alle anderen (`spiele/raumstation/SCHNITTSTELLEN.md`, Abschnitt Neuer Raum). Hier steht, was draußen dazukommt.

| Gebiet | Fassungen | Aufrufe an `spiel.raum` und Besonderes |
| --- | --- | --- |
| `absturz` | Tag, `nacht` | `brennt`: Feuer am Wrack flackern in Lichtgruppe 1 |
| `schlucht` | | `seil(k)` spannt das Handseil, `klappe(k)` öffnet die Sonde, `schmelzen(k)` brennt das Loch in die Eiswand (bei 1 ist der Weg frei, auch für Schüsse), `eis.eiswand` |
| `lager` | Tag, `sturm` | `generator(k)`, `nimmSchall(k)`, `falktuer(k)` geht von selbst auf, sobald Falk aufgemacht hat. Im Sturm ist `punkte.ausgang` der Förderkorb und `punkte.falk` der Ofen |
| `wrack` | | `nimm('zelle1' bis 'zelle3' oder 'navigation', k)` |
| `hoehle` | | `nest(1 bis 3, k)` verbrennt, `zuender(1 bis 3, k)` schaltet die Lampe auf Grün, `stelleRekorder(k)`. Nach der Szene `s19_kern` brennt der Kern |
| `hafen` | | `hallentor(k, sofort)` öffnet die Schiffshalle, `zelle(1 bis 3, k)`, `frost(k)` taut das Tankventil, `kistendeckel(k)`. Die Fähre ist `beweglich.faehre` (Start in `film/szene21.js`). Was einmal eingesetzt ist, bleibt drin |

Ausprobieren: `index.html?raum=lager&variante=sturm`.

## Gelände bauen (`gelaende.py`, `nyxteile.py`)

- `Gelaende(x0, x1, z0, z1, hoehe, anteile, loch)`: Höhenfeld. `anteile` liefert je Ecke Schnee, Eis, Ruß und Geflecht (0 bis 1), der Rest ist Fels. Heißt die Variable in der Raumdatei `GELAENDE`, kommen `raum.boden` und `raum.untergrund` (Schnee, Eis, Fels) daraus. `BODEN` legt Stege und Hütten darüber, `punkte.fest` sagt, wo man Blech hört und kein Gräber hochkommt.
- `felswand(punkte, ...)`: Das Gebiet liegt rechts der Laufrichtung, ein geschlossener Rand läuft also von oben gesehen im Uhrzeigersinn. Die Kollision kommt mit.
- `brocken`, `basalt`, `eisplatte`, `eiszapfen`, `eisbruecke`: Kleinteile. Größere Brocken melden Schneewehen an, deshalb `GELAENDE.bauen()` erst am Schluss von `aufbauen()`.
- `nyxteile.huette(...)` baut beheizte Hütten aus den Wandfeldern der Station. `leihen(modul)` macht Bauteile eines anderen Raums nutzbar und lässt Aufkleber weg, die es im eigenen Atlas nicht gibt.
- `INNEN(p)` in der Raumdatei nennt überdachte Punkte. Auf ihnen liegt kein Schnee.
- Eine Karte darf höchstens 24 m lang sein, sonst bricht `plan.py` ab. Lange Kabel und Träger in Stücke teilen.
- `OFFEN=1 python plan.py <Gebiet> plan.png` rechnet so, als wären alle benannten Sperren (Eiswand, Falks Tür) offen.

## Licht

Lichtgruppe 0 ist das Tageslicht, Gruppe 1 sind Lampen und Feuer. Draußen dimmt `allgemein.strom` nur Gruppe 1. `allgemein.ton` und `allgemein.grau` färben Gruppe 0 um, so entstehen Nacht und Sturm ohne zweite Lightmap.

## Himmel und Wetter (`draussen.js`, `himmel.js`)

`gebiet({ titel, untertitel, berge, fassungen, aufbauen, betreten, takt, verlassen, fassung })` baut Himmel, Berge, Schneefall, Triebschnee, Feuer (`punkte.feuer`), Rauch (`punkte.rauch`) und Dampf. Die Felder einer Fassung stehen in `draussen.js`. Das Ereignis `variante` wechselt sie. `punkte.dach` hält Schnee aus Hütten fern, höchstens sechs Rechtecke.
`spiel.spiegeln()` nimmt die Spiegelungen neu auf, etwa nach einem Wechsel der Fassung. `spiel.klang.umgebung('station' | 'draussen' | 'hoehle', staerke)` stellt Wind und Hall um.

`natur.js` zeichnet Fels, Schnee, Eis und Geflecht. `natur.leuchten` und `natur.puls` lassen das Geflecht glimmen, `natur.schmelz` brennt ein Loch ins Eis. Die Texturen kommen aus `natur_texturen.py`.
