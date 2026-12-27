# Spielesammlung

Alle Browserspiele, spielbar unter https://brawlynic.github.io/

Aktualisieren: `aktualisieren.ps1` ausfuehren – kopiert die Spiele aus den Projektordnern und laedt sie hoch.

## Update-Dialog

Beim Hochladen baut `erweiterung/einbauen.ps1` automatisch den Update-Dialog in jedes Spiel unter `spiele/` ein und traegt
geaenderte Spiele in `erweiterung/updates.json` ein. Spieler sehen beim naechsten Oeffnen alles seit ihrem letzten Besuch.
Der Text kommt aus der Nachricht beim Hochladen, Punkte mit `;` trennen:

    powershell -ExecutionPolicy Bypass -File aktualisieren.ps1 "Vulkan-Flitzer: Neue Strecke; Schnellere Autos"

Zum Ausprobieren `#updates` an die Adresse eines Spiels haengen.

## Startseite

- Welche Spiele vorne stehen, legt die Liste `BELIEBT` in `index.html` fest (das erste bekommt das grosse Bild).
  Alle anderen findet man nur ueber die Suche oder die Kategorien.
- Neues Spiel: Eintrag in `SPIELE` ergaenzen und ein Vorschaubild `bilder/<Dateiname>.webp` (640x400) ablegen.
  Ohne Bild erscheint das Emoji auf farbigem Grund.
- Das Spiel ganz oben braucht zusaetzlich `bilder/<Dateiname>-gross.webp` (960x600).

## Raumstation (Erebos)

Das Spiel steht absichtlich nicht auf der Startseite und ist nur über den Link `/spiele/raumstation/` erreichbar. Das Vorschaubild
`bilder/raumstation.webp` liegt für einen späteren Eintrag in `SPIELE` (`index.html`) bereit.

Das Spiel liegt direkt in `spiele/raumstation/` und kommt nicht aus einem Projektordner, `aktualisieren.ps1` fasst es nur für den
Update-Dialog an. Räume, Licht und Texturen in `spiele/raumstation/daten/` sind erzeugt: Wer einen Raum ändert, ändert
`werkzeug/raumstation/raeume/<Raum>.py` und startet dort `./bauen.sh <Raum>` (braucht Blender als Python-Paket, `pip install bpy`).
`./bauen.sh <Raum> 1280 14` liefert in etwa einer Minute eine grobe Vorschau, ohne Angaben entsteht die volle Qualität.
Wie Räume, Türen, Waffen, Aliens und Handlung zusammenhängen, steht in `spiele/raumstation/SCHNITTSTELLEN.md`.
