# Erebos: Handlung

Kurzfassung für alle, die an Räumen, Aliens, Waffen und Zwischenszenen bauen. Alle Dialoge, Logbücher und Ziele stehen in
`spiele/raumstation/geschichte.js`, dort wird auch geändert. **Diese Datei verrät das Ende.**

## Worum es geht

Du bist Jona Voss vom Bergungsschiff *Lumen*. Die Orbitalstation Erebos über dem Eisplaneten Nyx IV schweigt seit zwei Tagen.
41 Menschen waren an Bord, darunter deine Schwester Kaja, Technikerin (ihr Name klebt als „Prüfer: K. Voss“ schon im ersten Raum).
Empfangen wurde nur ein zerhackter Funkspruch: „Jona … komm … ich bin in den Gärten … beeil dich.“ An Bord führt dich ihre Stimme weiter.

**Die Wahrheit:** Mit dem Eis von Nyx IV kam ein Organismus in die Bewässerung der Gärten. Er ist blind, jagt nach Gehör und ahmt nach, was er
hört. Türen mit Sprachschloss öffnet er mit den Stimmen der Toten. Deshalb steht im Logbuch „Sie öffnen die Türen von innen“.
Kaja ist seit Tag 212 tot. Die Stimme am Funk ist der Schwarm. Er will dich mit deinem Schiff im Hangar haben, um die Station zu verlassen.

**Die faire Spur:** Die falsche Kaja sagt nie einen eigenen Satz. Sie setzt nur Stücke zusammen, die in Kajas echten Aufnahmen vorkommen. Das prüft
`node werkzeug/raumstation/pruefen.mjs`. In der Krankenstation hört man ihren Funkspruch ungekürzt: „Bitte **komm nicht her**. Ich bin in den Gärten auf
etwas gestoßen, das zuhört.“

**Die Gegenstimme:** Dr. Edda Sørensen, Botanikerin, lebt. Sie schreibt nur auf Bildschirme und spricht nie: „SPRICH NICHT. SIE LERNEN.“ Zuerst wirkt
sie wie die Bedrohung, später ist sie die Einzige, der man trauen kann. Sie hat das Eis in die Gärten gebracht.

**Lotse** ist der Bordrechner der Lumen. Er erklärt im Trainingsraum die Steuerung und meldet sich bis Kapitel 2 und wieder im Finale.

## Ablauf

Die Minuten schätzt `pruefen.mjs` aus Zielen, Gegnern, Texten und Zwischenszenen. Die Annahmen stehen dort, gemessen ist noch nichts.

| Nr. | Kapitel | Raum (`id`) | Min. | Ziel | Begegnungen | Stimmung |
|---|---|---|---|---|---|---|
| 1 | Probelauf | Trainingsraum auf der Lumen (`training`) | 8 | Laufen, umschauen, benutzen, schießen, Granate werfen | nur Zielscheiben | sauber, hell, sicher |
| 2 | Niemand antwortet | Beobachtungsdeck C-07 (`deck`) | 8 | Notstrom herstellen, Türsteuerung neu starten, Tür zu den Quartieren öffnen | keine, nur Geräusche und eine Silhouette | leer, wartend |
| 3 | Einundvierzig Betten | Quartiere (`gang`) | 12 | Lüftungsschotts schließen, Kajas Kabine finden, Sprachschloss umgehen | erste Kriecher aus den Schächten, dann 1 Jäger | eng, privat |
| 4 | Schwere Fracht | Frachtraum (`fracht`) | 14 | Container entriegeln, drei Energiezellen zum Kran, Tor freiräumen | drei Wellen aus Kriechern und Jägern | hoch, unübersichtlich |
| 5 | Was hier wächst | Gärten (`garten`) | 17 | Vier Helme, drei Ventile, drei Nester verbrennen, Ursprung finden | 2 streifende Jäger (schleichen), Kriecher im Bewuchs | schön und falsch |
| 6 | Kaja | Krankenstation (`labor`) | 13 | Gewebeproben prüfen, Kajas ganze Aufnahme zusammensetzen, entkommen | erst still, dann Ansturm | kalt, traurig |
| 7 | Edda | Reaktor (`reaktor`) | 16 | Kühlung umleiten, Brennstäbe einsetzen, Triebwerke scharf machen, Edda schützen | lange Verteidigung, am Ende 2 Jäger | heiß, laut |
| 8 | Nyx im Fenster | Beobachtungsdeck, verändert (`deck`) | 8 | Kurs in die Atmosphäre setzen | Kriecher, 2 Jäger | Rot, Station kippt |
| 9 | Das letzte Wort | Hangar (`hangar`) | 14 | Lumen betanken, Funk abschalten, die Brutmutter besiegen, Lumen erreichen | Brutmutter (Endgegner, „der Chor“), Kriecher | Zeitdruck |

Zusammen etwa 1 Stunde 50, wer sich umsieht oder öfter verliert, braucht zwei Stunden und mehr. Warum am Ende der Hangar: Beim Andocken an Schleuse 2 reißt der Kragen, Lotse zieht die Lumen ab und kann nur dort landen.
Fehlt ein Raum noch, endet das Spiel nach dem letzten fertigen Kapitel mit „Fortsetzung folgt“.

Waffen: Die Pistole und zwei Granaten hat man ab dem Training. Munition und weitere Granaten liegen ab Kapitel 2 in den Räumen.

## Aliens

| `id` | Rolle |
|---|---|
| `kriecher` | hundegroß, flach, sechs Glieder, kommt in Gruppen von 2 bis 5 aus Schächten |
| `jaeger` | 2,4 m, augenlos, geht aufrecht und sprintet auf allen vieren, Kern im Brustkorb. Allein oder zu zweit |
| `brutmutter` | 4 m, mit dem schwarzen Geflecht verwachsen, im Hangar. Die Besatzung nannte sie „den Chor“, weil sie mit allen Stimmen spricht |

Alle sind ein einziger Organismus. Das Geflecht nimmt Biomasse auf und formt daraus Körper, die menschliche Anatomie nachahmen.
Gemeinsame Regel: Sie sehen nicht, sie hören. Rennen, Schüsse und Granaten locken an, eine Granate taugt auch zur Ablenkung. Vor dem Angriff hört man
manchmal Bruchstücke menschlicher Sätze.

## Zwischenszenen

| `id` | Wann | Sek. | Inhalt |
|---|---|---|---|
| `s01_funkspruch` | Spielstart, vor dem Training | 45 | Schwarzes Bild, Rauschen, Kajas zerhackter Funkspruch. Lumen treibt vor Sternen, Jonas Handschuh am Regler |
| `s02_anflug` | nach dem Training | 75 | Lumen fliegt auf die dunkle Station vor Nyx IV zu, ein Ring steht still. Andocken an Schleuse 2, der Kragen reißt, Lumen legt ab |
| `s03_glas` | Ende Kapitel 2 | 35 | Etwas läuft außen über das Panoramafenster. Kajas Stimme an der Tür: „Bitte öffnen.“ Die Tür geht auf, niemand steht da |
| `s04_kabine` | Mitte Kapitel 3 | 40 | Kajas Kabine: Foto von zwei Geschwistern, Rekorder, kaltes Essen. Im Schacht atmet etwas im Takt der Aufnahme |
| `s05_container` | Kapitel 4, dritte Zelle | 45 | Ein Container öffnet sich von innen. Erster ganzer Blick auf einen Jäger. Er sagt mit Männerstimme: „Ist da jemand?“ |
| `s06_gaerten` | Beginn Kapitel 5 | 50 | Langsame Fahrt durch blühende Beete unter Nyxlicht, dann hängen Helme im Geäst |
| `s07_wahrheit` | Mitte Kapitel 6 | 90 | Kajas ungekürzte Aufnahme. Kaja verriegelt sich und schickt sie ab. Schnitt: Der Funk knackt, ihre Stimme sagt „Jona, hier ist Kaja.“ |
| `s08_edda` | Beginn Kapitel 7 | 60 | Edda hinter Glas, Finger an den Lippen. Sie schreibt mit Fett auf die Scheibe |
| `s09_kurs` | Ende Kapitel 8 | 45 | Triebwerke zünden, die Station kippt, Nyx IV füllt das Fenster, Trümmer gleiten durch den Raum |
| `s10_chor` | Kapitel 9 | 50 | Die Wand des Hangars bewegt sich. 41 Stimmen, erst durcheinander, dann im Gleichklang |
| `s11_ende` | Schluss | 120 | Lumen entkommt, Erebos verglüht. Stille. Lotse: „Sprachzugang bestätigt. Willkommen, Edda.“ Edda schreibt: „Ich habe nichts gesagt.“ |

Rund 11 Minuten. Die gesprochenen Zeilen stehen unter `SZENEN` in `geschichte.js`.

## Benannte Orte je Raum

Die Handlung braucht diese Namen unter `punkte` in den Raumdaten, als `[x, y, z]` in Metern, erreichbar aus 1,6 m Abstand. `start` ist der Eintritt,
`ausgang` die Tür zum nächsten Kapitel, `brut1` bis `brut4` sind Stellen, an denen Aliens auftauchen.

Die Orte für `deck` stehen schon in `geschichte.js`. Fehlt ein Ort, überspringt das Spiel ihn und meldet es in der Konsole.

| Raum | Orte |
|---|---|
| `training` | `start` `markierung` `terminal` `waffe` `schiessstand` `granaten` `wurfziel` `ausgang` |
| `deck` | `start` `sicherung` `server` `spinde` `tanks` `logbuch` `pult` `kurs` `kiste` `quartiertuer` `ausgang` `brut1`–`brut4` |
| `gang` | `start` `spind` `messe` `schott1` `schott2` `schott3` `kabine` `rekorder` `sprachschloss` `ausgang` `brut1`–`brut4` |
| `fracht` | `start` `frachtbuch` `granaten` `container1` `container2` `container3` `zelle1` `zelle2` `zelle3` `kran` `ausgang` `brut1`–`brut4` |
| `garten` | `start` `helm1` `helm2` `helm3` `helm4` `ventil1` `ventil2` `ventil3` `nest1` `nest2` `nest3` `proben` `beet` `ausgang` `brut1`–`brut4` |
| `labor` | `start` `generator` `probe1` `probe2` `probe3` `analyse` `akte1` `akte2` `akte3` `bett` `schleuse` `ausgang` `brut1`–`brut4` |
| `reaktor` | `start` `scheibe` `kuehlung1` `kuehlung2` `kuehlung3` `stab1` `stab2` `stab3` `steuerstab` `ausgang` `brut1`–`brut4` |
| `hangar` | `start` `funk` `pumpe` `tankschlauch` `klammer1` `klammer2` `lumen` `brut1`–`brut4` |
