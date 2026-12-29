# Erebos: Handlung

Überblick für alle, die an Räumen, Aliens, Waffen und Zwischenszenen bauen. Texte, Dialoge und Schritte stehen in `spiele/raumstation/geschichte.js`. **Verrät das Ende.**
Minuten sind Schätzungen für jemanden, der das Spiel nicht kennt. Gemessen ist noch nichts.

## Die Geschichte in Kürze

**Teil 1, Erebos.** Wie bisher: Jona Voss sucht seine Schwester Kaja, ihre Stimme am Funk ist der Schwarm, Edda ist die Einzige, der man trauen kann.
Neu: Im Befehlsstand erfährt man vom Bohrlager Nyx-1 unten auf dem Planeten. Von dort kam das Eis, dort leben vielleicht noch Menschen.
Die Station wird zum Absturz gebracht, Jona, Edda und Lotse fliehen mit der *Lumen* aus dem Hangar.

**Der Defekt** ist von Anfang an angelegt: Beim Andocken (`s02_anflug`) reißt der Kragen und beschädigt Kühlkreis 2 der Lumen. Lotse erwähnt es in Kapitel 2 und im Hangar,
dort flickt man die Leitung notdürftig. Auf der Flucht hält der Flicken nicht, das Triebwerk überhitzt und schaltet ab. Notlandung auf Nyx IV.
Der alte Schluss bleibt als Wendung kurz davor: „Sprachzugang bestätigt. Willkommen, Edda.“ „Ich habe nichts gesagt.“ Ein blinder Passagier ist an Bord.
(Eddas Stimme hat der Schwarm, weil sie beim Gießen gesungen hat.)

**Teil 2, Nyx IV.** Das Geflecht stammt aus der Tiefe unter Nyx-1 und schlief, weil auf Nyx nichts je einen Laut gibt: Die Tiere dort sind stumm. Der Einschlag von Erebos war
das lauteste Geräusch in der Geschichte des Planeten, und der blinde Passagier hat ihm 41 Stimmen gebracht. Es will die Fähre. In der Umlaufbahn nähert sich das
Rettungsschiff *Halden*, das Lotses Notruf gehört hat. In Nyx-1 lebt noch ein Mensch, Bohrmeister Henrik Falk. Dass er echt ist, erkennt man daran, dass er **neue** Sätze sagt.
Er stirbt in Kapitel 17. Danach hört man ihn wieder, aber nur mit Sätzen, die man schon kennt.

**Ende.** Der Schwarm lockt mit Stimmen, also lockt Jona ihn mit Kajas echtem Rekorder in die Tiefe und verbrennt den Kern. Damit gibt Jona das Letzte her, was von ihr
bleibt. An der Rampe wartet der Koloss, befallen, und das stumme Tier spricht mit allen Stimmen. Die *Halden* hört 41 Menschen flehen und will niemanden aufnehmen. Da spricht
Edda zum ersten Mal im Spiel, einen Satz, den es in keiner Aufnahme gibt. Die Schleuse geht auf.

## Regeln der Welt (wichtig für Aliens, Waffen und Räume)

- **Geflecht** (`kriecher`, `jaeger`, `brutmutter`): blind, jagt nach Gehör, spricht mit Stimmen der Toten. Hitze tötet es, Lärm weckt es.
- **Tiere von Nyx** (`laeufer`, `speier`, `graeber`, `koloss`): stumm, sehen Wärme. Leise sein hilft nicht, Deckung hilft. Feuer und Explosionen blenden sie und lenken sie ab.
- Der befallene Koloss kann beides nicht gut: Er sieht schlecht, hört gut und spricht.
- Die falsche Kaja und später der falsche Falk sagen nur Sätze, die in Aufnahmen vorkommen. `pruefen.mjs` prüft das.

## Kapitel

| Nr. | Kapitel | Raum (`id`, `variante`) | Min. | Kern der Aufgabe | Gegner | Abwechslung |
|---|---|---|---|---|---|---|
| 1 | Probelauf | `training` | 8 | Steuerung lernen | Zielscheiben | Übung |
| 2 | Niemand antwortet | `deck` | 10 | Strom, Türsteuerung | keine | Suchen, Unruhe |
| 3 | Einundvierzig Betten | `gang` | 15 | Schotts schließen, Kajas Kabine, Sprachschloss | Kriecher, 1 Jäger | erste Kämpfe, eng |
| 4 | Schwere Fracht | `fracht` | 18 | Container, Energiezellen, Kran | Wellen | Tragen, Reihenfolge |
| 5 | Was hier wächst | `garten` | 19 | Helme, Ventile, Nester verbrennen | 2 streifende Jäger | Schleichen, dann Feuer |
| 6 | Kaja | `labor` | 15 | Proben, Kajas ganze Aufnahme | Ansturm am Ende | Stille, Wahrheit |
| 7 | Zwischen den Wänden | **`schacht` neu** | 7 | Durch Wartungsschächte, Lüfter anhalten | 1 Jäger, besser nicht kämpfen | nur Schleichen |
| 8 | Der Befehlsstand | **`zentrale` neu** | 13 | Zwei Befehlsschlüssel, Funk peilen, echte Stimme erkennen | wenige, dann Belagerung | Rätsel, erster Funkruf von Nyx-1 |
| 9 | Edda | `reaktor` | 18 | Kühlung, Brennstäbe, Edda schützen | lange Verteidigung | heiß, laut |
| 10 | Nyx im Fenster | `deck`, `absturz` | 8 | Kurs in die Atmosphäre | Kriecher, 2 Jäger | bekannter Ort, gekippt |
| 11 | Das letzte Wort | `hangar` | 16 | Tanken, Kühlkreis flicken, Funk abschalten, Tor öffnen, Klammern lösen, Flucht | **Brutmutter** | Endgegner, Zeitdruck |
| 12 | Aufschlag | `absturz` | 15 | Edda bergen, Notsender, Lotses Notstrom | erste Läufer | neue Regeln, Kälte, weiter Himmel |
| 13 | Die Schlucht | `schlucht` | 16 | Eisbrücke, Sonde, Eiswand schmelzen | Läufer, erste Speier | Klettern, Deckung |
| 14 | Nyx-1 | `lager` | 19 | Strom und Wärme, Falk finden, was geschah mit den sechs? | Gräber, Läufer | Zuflucht, Erkunden |
| 15 | Was vom Himmel fiel | **`wrack` neu** | 14 | Energiezellen und Navigationsmodul aus dem gestürzten Ring holen | Kriecher, Jäger | wieder leise sein, bekannte Flure verdreht |
| 16 | Der blinde Passagier | `absturz`, `nacht` | 13 | Edda und Lotses Kern holen, etwas ist im Schiff | Jäger, Läufer | Dunkelheit, Verfolgung |
| 17 | Sturm | `lager`, `sturm` | 20 | Lager halten, Bohrturm starten, Falk | alles von Nyx, Koloss zieht vorbei | Belagerung, Verlust |
| 18 | Die Stimme darunter | `hoehle` | 19 | Hinab, drei Nester, Rekorder am Kern zurücklassen | Kriecher, Jäger, Speier | beide Regeln zugleich |
| 19 | Nach Hause | `hafen` | 31 | Hallentor, Navigationsmodul, Tanken, Energie, Startfreigabe | **befallener Koloss** | Endgegner, Start |

Teil 1 etwa 147, Teil 2 etwa 143, zusammen rund 290 Minuten samt 21 Minuten Zwischenszenen (`pruefen.mjs`, geschätzt).
`durchlauf.mjs` spielt alles ohne 3D durch: Wer jeden Weg kennt, nie sucht und nie stirbt, braucht rund 124 Minuten. Der frühere Stand kam im echten Spiel mit einem Skript auf 41 Minuten.

Türen: `labor` → `schacht` → `zentrale` → `reaktor` → `deck` → `hangar`, dann `absturz` → `schlucht` → `lager` → `wrack` → `absturz` → `lager` (Fahrt mit Falks Raupe) → `hoehle`. In der offenen Eiswelt ist die Reihenfolge frei, siehe unten.

## Offene Eiswelt

Ab Kapitel 12 liegt alles in einer runden, offenen Eiswelt. Die Kapitel 13 bis 18 gehören zu Gebäuden, dazu kommen neue. Gezählt wird nicht mehr nach Reihenfolge, sondern nach Einsätzen (`spiele/raumstation/geschichte-welt.js`).

| Einsatz | Ort | Art | Belohnung |
|---|---|---|---|
| Bohrlager Nyx-1 mit Schlucht und der Stimme darunter | `nyx1` | Schildwerk | |
| Schildwerk unter dem Wrack | `wrack` | Schildwerk | |
| Mine Tiefenrausch (verlassen) | `mine` | Schildwerk | |
| Erdwärmewerk | `kraftwerk` | Schildwerk | |
| Sternwarte Nordkamm | `sternwarte` | Schildwerk | |
| Werkstatt Talstation | `werkstatt` | Nebenauftrag | Motorrad |
| Fahrzeughalle Süd | `depot` | Nebenauftrag | Jeep |
| Waffenlager der Wache | `bunker` | Nebenauftrag | Impulsgewehr und Schienengewehr |
| Weltraumhafen Nyx | `hafen` | Flucht, erst wenn alle fünf Werke aus sind | Ende |

## Orte, die dazukommen

`start`, `ausgang`, `brut1` bis `brut4` hat jeder Raum.

| Raum | Zweck und Stimmung | Benannte Orte (neu) |
|---|---|---|
| `schacht` | Wartungsschächte hinter der Verkleidung: niedrig, Rohre, Gitter, Blick von oben in bekannte Räume | `klappe1` `klappe2` `klappe3` `luefter1` `luefter2` `nische1` `nische2` `lager` |
| `zentrale` | Befehlsstand: große Karte der Station, Sternenfenster, Okoyes Platz, Barrikade | `kartentisch` `funkpult` `schluessel1` `schluessel2` `schluesselpult` `stuhl` `tresor` `barrikade` |
| `deck` | | `schleuse2` (Blick auf den gerissenen Kragen) |
| `gang` | | `kabine_brandt` `kabine_wilk` `waschraum` |
| `fracht` | | `buero` (Wilks Verschlag) |
| `garten` | | `lautsprecher` (Eddas Gießlieder, lenkt Jäger ab) `pumpenhaus` |
| `labor` | | `kuehlraum` |
| `reaktor` | | `werkbank` |
| `hangar` | Lumen auf dem Landeplatz, aus der geflickten Leitung dampft es, Tor zur Atmosphäre | `kuehlkreis` `tor` (neben dem heruntergefallenen Außentor) |
| `absturz` | wie vom Planeten-Chat vorgeschlagen | dazu `edda` (Platz im Wrack), `lotsenkern` (herausnehmbar) |
| `schlucht` | wie vorgeschlagen | |
| `lager` | wie vorgeschlagen, als Zuflucht warm und hell gegen draußen | dazu `falk` (verriegelter Raum), `heizung`, `raupe` |
| `wrack` | Stück des Ringes schräg im Eis: Quartiere und verkohlte Gärten, aus Bauteilen der Station | `zelle1` `zelle2` `zelle3` `navigation` `kabine` `beet` |
| `hoehle` | wie vorgeschlagen | dazu `rekorder` (Stelle am Kern) |
| `hafen` | Landefeld mit Halle, Fähre Nyx 7, Tower und Abfertigung | `hallentor` `schiff` `tank` `energie1` bis `energie3` `funk` `turm` `kiste` |

## Waffen

| `id` | Woher | Wozu |
|---|---|---|
| Pistole, Granate | Training | Station, auf Nyx nur wenig Munition |
| `bolzen` Bolzenwerfer | Kapitel 12, `absturz.bolzen` | leise und stark, gut gegen einzelne Läufer, in `wrack` und `hoehle` gegen Hörende |
| `brenner` Schneidbrenner | Kapitel 13, `schlucht.brenner` | schmilzt Eiswände, hält Rudel ab, das Feuer blendet und lockt Wärmesehende |
| `schall` Schallwerfer | Kapitel 17, `lager.schall` | stößt alles zurück, macht Geflecht kurz taub, lockt es danach an |
| `salve` Impulsgewehr, `schiene` Schienengewehr | Nebenauftrag im Waffenlager (`bunker`) | Dauerfeuer gegen Rudel, Durchschlag gegen Panzer und Kolosse |

## Zwischenszenen

`s01` bis `s10` bleiben, `s02` zeigt zusätzlich den Schaden am Kühlkreis. `s11_ende` wird zu `s11_flucht`.

| `id` | Kapitel | Sek. | Inhalt |
|---|---|---|---|
| `s12_befehl` | 8 | 45 | Okoyes Platz. Der Schirm springt an: „Erebos, hier Nyx-1. Lebt da oben noch wer?“ Auf den toten Schirmen erscheint Eddas Schrift: nicht antworten. Sie selbst sieht man noch nicht |
| `s11_flucht` | Ende 11 | 100 | Lumen schießt aus dem Hangar, Erebos bricht. „Willkommen, Edda.“ „Ich habe nichts gesagt.“ Dann Alarm, Kühlkreis 2, das Triebwerk stirbt |
| `s13_notlandung` | Beginn 12 | 75 | Sturz durch die Wolken, Aufschlag, Schleifspur, Stille, Schnee fällt durch das Dach |
| `s14_himmel` | Ende 12 | 40 | Erebos geht in Trümmern über dem Horizont nieder. Sekunden später kommt der Schall, und das Eis antwortet |
| `s15_falk` | 14 | 60 | Die Tür in Nyx-1. Ein Mann mit Harpune verlangt einen Satz, den er noch nie gehört hat |
| `s16_wrack` | 15 | 40 | Kajas Kabine, auf der Seite liegend, offen zum Himmel |
| `s17_passagier` | 16 | 45 | Lotse spricht mit „Edda“. Die echte Edda steht hinter dir |
| `s18_falks_ende` | 17 | 60 | Falk bleibt am Bohrturm. Später am Funk: derselbe Satz wie bei der Begrüßung |
| `s19_kern` | 18 | 75 | Der Rekorder spielt im Dunkeln. Alles kommt, um zuzuhören. Dann das Feuer |
| `s20_koloss` | 19 | 45 | Das stumme Tier macht den Mund auf, und 41 Stimmen kommen heraus |
| `s21_ende` | Ende | 130 | Aufstieg, die Halden verweigert die Aufnahme, Edda spricht. Stille |

Sprechrollen neu: Henrik Falk (rau, müde, trocken), Funkerin der *Halden* (sachlich), Edda in genau einem Satz.

## Was wir von anderen Spielen übernehmen

| Beobachtung | Was wir daraus machen |
|---|---|
| Half-Life: Ereignisse hängen am zurückgelegten Weg, nicht an der Uhr. Wer weitergeht, erlebt binnen Sekunden etwas. Die Welt reagiert auf alles | Begegnungen beim Betreten von Orten auslösen, weniger reine Wartezeiten |
| Half-Life 2 erfindet sich je Abschnitt neu, ein Werkzeug taugt für Kampf und Rätsel | jedes Kapitel hat eine eigene Haupttätigkeit, der Brenner ist Waffe und Schlüssel |
| Valve beim Prüfen: vorhandene Elemente neu kombinieren statt spät neue einführen | in Teil 2 kommen Bekannte zurück, Kapitel 18 mischt beide Regeln |
| Alien: Isolation: Das Monster lange nicht zeigen, wenig Munition, Speichern ist ein Moment der Ruhe. Laut dem Autor wurde das Spiel länger als gewollt | Schleichkapitel ohne Kampf, Ruheorte, Länge aus Abwechslung statt aus Wiederholung |
| Metroid Prime: Auftakt auf einem Raumschiff, Flucht, dann der Planet. Das abgestürzte Schiff betritt man später wieder | Erebos liegt als `wrack` im Eis |
| Dead Space (Neuauflage): 12 Kapitel, je etwa eine Stunde, jedes mit eigenem Ort und Auftrag | 19 kurze Kapitel mit klarem Auftrag |

Quellen: [Half-Life-Entwurfsprozess](https://www.jmeiners.com/shamans/papers/art/half_life_design.pdf), [Valve, GDC 2006](https://cdn.fastly.steamstatic.com/apps/valve/2006/GDC2006_HL2DesignProcess.pdf), [Half-Life 2, GamesRadar](https://gamesradar.com/half-life-2-retrospective), [Alien: Isolation, Game Developer](https://www.gamedeveloper.com/design/fear-in-unpredictability-i-alien-isolation-i-s-brand-of-survival-horror), [Länge von Alien: Isolation, PC Gamer](https://www.pcgamer.com/games/horror/alien-isolation-is-way-too-long-because-its-xenomorph-got-way-too-smart-at-the-time-it-didnt-seem-that-long), [Metroid, Frigate Orpheon](https://metroid.fandom.com/wiki/Frigate_Orpheon), [Dead Space, Sportskeeda](https://sportskeeda.com/esports/all-chapters-dead-space-remake-long-take-complete).
