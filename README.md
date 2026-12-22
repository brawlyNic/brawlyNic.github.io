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
