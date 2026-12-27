// Erebos – die ganze Geschichte als Daten: Sprecher, Logbücher, Zwischenszenen und Kapitel mit Zielen.
// Achtung, verrät das Ende. Überblick: werkzeug/raumstation/handlung.md. Nach Änderungen: node werkzeug/raumstation/pruefen.mjs

// art: 'stimme' läuft als Untertitel, 'schrift' erscheint auf Bildschirmen und wird nie gesprochen
export const SPRECHER = {
  lotse: { name: 'Lotse', farbe: '#7fe6ff', art: 'stimme' },
  kaja: { name: 'Kaja', farbe: '#ffb35c', art: 'stimme' },
  // Der Schwarm mit Kajas Stimme. Jede Zeile ist eine Liste von Schnipseln, die wörtlich in Kajas Aufnahmen stehen müssen.
  echo: { name: 'Kaja', farbe: '#ffb35c', art: 'stimme' },
  edda: { name: 'Edda Sørensen', farbe: '#c9f0d2', art: 'schrift' },
  wilk: { name: 'Tomasz Wilk', farbe: '#d5d8d6', art: 'stimme' },
  okoye: { name: 'Kommandantin Okoye', farbe: '#d5d8d6', art: 'stimme' },
  rami: { name: 'Rami Haddad', farbe: '#d5d8d6', art: 'stimme' },
  schloss: { name: 'Türschloss', farbe: '#9fb2b5', art: 'stimme' },
  chor: { name: 'Viele Stimmen', farbe: '#ff5a3c', art: 'stimme' },
};

// ---------- Logbücher ----------
export const LOGS = {
  // Kajas echte Aufnahmen: Aus diesen Sätzen schneidet der Schwarm seine Funksprüche
  k_sicherung: { wer: 'kaja', tag: 198, titel: 'Wartungsnotiz C-07', text: [
    'Kaja Voss, Wartung. Auf dem Beobachtungsdeck ist wieder die Sicherung raus.',
    'Hol dir erst Strom, sage ich immer, dann reden wir.',
    'Die Tür zu den Quartieren klemmt auch. Komm einfach durch, wenn das Licht grün ist, und fluch nicht so laut. Der Alte hört alles.'] },
  k_schicht: { wer: 'kaja', tag: 205, titel: 'Schichtübergabe', text: [
    'Für die Nachtschicht. Nimm den Weg durch den Frachtraum, der andere ist gesperrt.',
    'Der Kran braucht drei Zellen, sonst hebt er nicht mal deine Brotdose.',
    'Und pass auf dich auf. Da unten ist es dunkel.'] },
  k_baumhaus: { wer: 'kaja', tag: 209, titel: 'Brief nach Hause', text: [
    'Jona, weißt du noch, das Baumhaus? Du hast oben gesessen und geheult, und ich habe gesagt: Spring, ich fang dich.',
    'Ich habe dich nicht gefangen. Tut mir leid. Das wollte ich seit zwanzig Jahren mal sagen.',
    'Ich bin ganz nah dran, nach Hause zu kommen. Noch elf Tage. Lass die Tür offen.'] },
  k_wasser: { wer: 'kaja', tag: 207, titel: 'Das Wasser riecht falsch', text: [
    'An alle in der Fracht: Das Tor zu den Gärten bleibt heute offen.',
    'Ich brauche die Ventile zu, alle drei. Das Wasser riecht falsch.',
    'Und hackt nicht auf Edda herum. Edda lügt nicht. Sie hat nur Angst.'] },
  k_beet: { wer: 'kaja', tag: 210, titel: 'Beet 9', text: [
    'Edda sagt, die Wurzeln wachsen auf Geräusche zu. Ich habe gelacht.',
    'Dann hat etwas im Beet gelacht. Mit meinem Lachen.',
    'Sei leise und warte, hat Edda gesagt. Ich habe gewartet, bis es aufgehört hat zu reden.'] },
  k_rami: { wer: 'kaja', tag: 211, titel: 'Rami', text: [
    'Krankenstation, kurz nach Mitternacht. Rami liegt drüben. Er atmet nicht mehr, seit gestern schon. Aber er redet.',
    'Geh zum Hangar, sagt er. Immer nur: Geh zum Hangar, da wartet dein Schiff.',
    'Wir haben im Hangar kein Schiff.'] },
  k_wahrheit: { wer: 'kaja', tag: 212, titel: 'An Jona, ungekürzt', text: [
    'Jona, hier ist Kaja. Bitte komm nicht her.',
    'Ich bin in den Gärten auf etwas gestoßen, das zuhört. Es lernt unsere Stimmen, und dann macht es sich Körper dazu.',
    'Die Sprachschlösser halten es nicht auf. Es öffnet sie mit uns.',
    'Wenn du mich am Funk hörst, bin ich es nicht.',
    'Und falls doch jemand herkommen muss, dann beeil dich und lass diese Station verbrennen. Es will ein Schiff. Gib ihm keins.',
    'Du warst nie zu klein für das Baumhaus. Ich war zu langsam. Mach es gut.'] },

  o_kontakt: { wer: 'okoye', tag: 163, titel: 'Eis von Nyx IV', text: [
    'Kommandantin Okoye. Die Bohrung hat vierhundert Kilo Eis geliefert, älter als jedes Leben auf der Erde.',
    'Dr. Sørensen möchte ihre Beete damit gießen. Unser Aufbereiter ist ohnehin am Ende.',
    'Die Proben sind sauber. Ich habe zugestimmt.'] },
  o_apell: { wer: 'okoye', tag: 204, titel: 'Dienstplan', text: [
    'Der Sicherheitsdienst meldet Stimmen in den Schächten. Jemand spielt nachts alte Durchsagen ab.',
    'Es sind meine Durchsagen. Ich finde das nicht komisch.',
    'Wer es war, meldet sich bis morgen bei mir. Dann vergessen wir die Sache.'] },
  o_zaehlung: { wer: 'okoye', tag: 211, titel: 'Zählung', text: [
    'Beim Abendappell haben einundvierzig Leute geantwortet.',
    'Danach habe ich die Betten gezählt. Dreiunddreißig sind belegt.',
    'Ich lasse ab jetzt keinen Appell mehr sprechen. Wir zählen mit den Augen.'] },
  o_schleuse: { wer: 'okoye', tag: 212, titel: 'Letzter Befehl', text: [
    '02:29. Ich habe Schleuse 2 von Hand verriegelt. Von hier verlässt nichts die Station, auch wir nicht.',
    '02:31. Sie öffnen die Türen von innen. Sie benutzen meinen Freigabesatz. Mit meiner Stimme.',
    'Wer das findet: Vertraut nichts, was ihr nur hört.'] },
  w_fracht: { wer: 'wilk', tag: 208, titel: 'Container 112', text: [
    'Wilk, Fracht. In Container 112 klopft es. Da sind Pumpen drin, Pumpen klopfen nicht.',
    'Entriegelt wird nur noch in dieser Reihenfolge: erst Container 2, dann 1, dann 3. Um 112 macht ihr einen Bogen.',
    'Ich habe gefragt: Ist da jemand?',
    'Es hat gefragt: Ist da jemand?'] },
  w_granaten: { wer: 'wilk', tag: 211, titel: 'Sprengladungen', text: [
    'Ich habe die Ladungen vom Bohrtrupp aus dem Lager geholt. Offiziell sind das keine Granaten.',
    'Sie laufen dem Knall nach. Wirf also dahin, wo du nicht bist.',
    'Und renn nicht. Rennen ist auch ein Geräusch.'] },
  r_befund: { wer: 'rami', tag: 209, titel: 'Befund', text: [
    'Haddad, Krankenstation. Der Gärtner hatte schwarze Fäden in der Lunge und im Kehlkopf. Am dichtesten im Kehlkopf.',
    'Es frisst uns nicht einfach. Es probiert uns an.',
    'Der Kern sitzt im Brustkorb und leuchtet. Zerstört man ihn, fällt der ganze Körper zusammen.'] },
  r_messe: { wer: 'rami', tag: 210, titel: 'Zettel in der Messe', text: [
    'An alle: Schlafgas ist keine Lösung, Ohrstöpsel auch nicht. Es hört euch, nicht umgekehrt.',
    'Esst zusammen, schlaft zusammen und redet so wenig wie möglich.'] },
  e_proben: { wer: 'edda', tag: 206, titel: 'Probe 9', text: [
    'Die Zellen aus dem Eis waren nicht tot. Sie haben gewartet.',
    'Wärme allein weckt sie nicht. Klang weckt sie. Ich habe beim Gießen immer gesungen.',
    'Ich habe das hier hereingelassen.'] },
  e_kuehlung: { wer: 'edda', tag: 213, titel: 'Umleitung', text: [
    'Kühlung nur in dieser Reihenfolge umlegen: zuerst 2, dann 3, zuletzt 1.',
    'Bei einem Fehler schließen alle Klappen und man fängt von vorn an.',
    'Ist es heiß genug, zünden die Bahntriebwerke. Dann fällt Erebos. Hitze ist das Einzige, was es nicht überlebt.'] },
  e_messung: { wer: 'edda', tag: 213, titel: 'Was ich gezählt habe', text: [
    'Es sind nicht viele Tiere. Es ist eines. Jeder Körper ist ein Finger.',
    'Im Hangar ist die Hand. Kaja nannte sie den Chor.',
    'Seit gestern spricht es am Funk mit jemandem draußen. Ich kann nicht antworten, ohne dass es meine Stimme bekommt.'] },
};

// ---------- Zwischenszenen: Inhalt für szene(id). bilder = Ablauf, text = [Sprecher, Satz] in Reihenfolge ----------
export const SZENEN = {
  s01_funkspruch: { sekunden: 45, ort: 'Weltall, Lumen von außen und innen', stimmung: 'einsam, still', bilder: [
    'Schwarz. Rauschen, darin Atem.', 'Eine Tonspur zittert auf einem kleinen Schirm, von einem Handschuh gehalten.', 'Außen: Die Lumen treibt winzig vor Sternen.', 'Der Handschuh spielt die Nachricht noch einmal ab. Dann geht im Trainingsraum das Licht an.'],
    text: [['kaja', 'Jona …'], ['kaja', '… komm …'], ['kaja', '… ich bin in den Gärten …'], ['kaja', '… beeil dich …'], ['lotse', 'Ende der Aufnahme. Absender: Kaja Voss.'], ['lotse', 'Alter der Nachricht: zwei Tage.'], ['lotse', 'Ankunft in vierzig Minuten. Nutz die Zeit.']] },
  s02_anflug: { sekunden: 75, ort: 'Außen, dann Schleuse 2 und Deck C-07', stimmung: 'groß, dann plötzlich hart', bilder: [
    'Nyx IV füllt das Bild, davor als Schatten die Station. Einer der Ringe steht still.', 'Die Scheinwerfer der Lumen gleiten über dunkle Fenster.', 'Der Andockkragen greift. Ruhe. Dann ein Ruck, Metall reißt, Luft schießt als weißer Schleier heraus.', 'Blick aus der Schleuse zurück: Die Lumen löst sich und treibt weg.', 'Das leere Deck. Im Flackerlicht bewegt sich kurz etwas, das eben noch Schatten war.'],
    text: [['lotse', 'Erebos, hier Bergungsschiff Lumen. Bitte antworten.'], ['lotse', 'Keine Antwort. Auf keinem Kanal.'], ['lotse', 'Einundvierzig Menschen an Bord gemeldet.'], ['lotse', 'Andocken an Hauptschleuse 2.'], ['lotse', 'Der Kragen reißt. Ich muss ablegen.'], ['lotse', 'Jona, geh rein. Jetzt.'], ['lotse', 'Ich finde einen anderen Platz.']] },
  s03_glas: { sekunden: 35, ort: 'Deck C-07, Panoramafenster und Tür zu den Quartieren', stimmung: 'erstarrt', bilder: [
    'Vor dem Planeten zieht außen langsam ein Umriss über das Glas. Zu viele Glieder.', 'Er hält an, genau gegenüber. Kein Gesicht. Er legt sich ans Glas, als würde er horchen.', 'Hinter dir spricht das Türschloss an. Auf der anderen Seite steht eine Stimme.', 'Die Tür fährt auf. Der Gang ist leer.'],
    text: [['okoye', 'Freigabe Okoye. Bitte öffnen.'], ['echo', ['Komm einfach durch']]] },
  s04_kabine: { sekunden: 40, ort: 'Kajas Kabine', stimmung: 'zärtlich, dann falsch', bilder: [
    'Ein Foto: zwei Kinder unter einem Baumhaus, eines mit Gipsarm.', 'Ein Teller, zwei Tage alt. Der Rekorder blinkt.', 'Kajas Aufnahme läuft. Die Kamera wandert zum Lüftungsgitter.', 'Hinter dem Gitter bewegt sich etwas im Takt ihrer Worte. Die Aufnahme endet. Es spricht den letzten Satz nach.'],
    text: [['kaja', 'Spring, ich fang dich.'], ['kaja', 'Ich habe dich nicht gefangen. Tut mir leid.'], ['kaja', 'Lass die Tür offen.'], ['echo', ['Lass die Tür offen.']]] },
  s05_container: { sekunden: 45, ort: 'Frachtraum, Container 112', stimmung: 'Schock', bilder: [
    'Der Kran hebt an. Licht streift Container 112. Etwas klopft, dreimal.', 'Eine Männerstimme fragt von innen. Die Riegel gehen auf, einer nach dem anderen.', 'Lange Finger legen sich um die Türkante. Der Jäger richtet sich auf, viel zu hoch.', 'Der Brustkorb klappt längs auf. Darin leuchtet der Kern, und von dort kommt die Stimme.'],
    text: [['wilk', 'Ist da jemand?'], ['wilk', 'Ist da jemand? Ist da jemand?']] },
  s06_gaerten: { sekunden: 50, ort: 'Gärten', stimmung: 'schön und falsch', bilder: [
    'Das Tor öffnet sich. Warmes Licht, Dunst, blühende Beete bis unter die Decke.', 'Langsame Fahrt zwischen Tomaten und Farnen. Tropfen fallen, Vögel gibt es keine.', 'Die Wurzeln werden schwarz. In den Ästen hängen Helme, sorgfältig aufgereiht.', 'Ein Jäger geht aufrecht durch das Beet und streicht über die Blätter, wie es ein Gärtner tun würde.'],
    text: [['echo', ['Ich bin in den Gärten']], ['echo', ['Komm einfach durch']]] },
  s07_wahrheit: { sekunden: 90, ort: 'Krankenstation, Rückblende Tag 212', stimmung: 'Trauer, dann Entsetzen', bilder: [
    'Kaja von hinten am Funkgerät, die Tür hinter ihr verbogen. Sie spricht leise.', 'Sie hält inne. Draußen spricht jemand mit ihrer eigenen Stimme.', 'Sie sieht in die Linse und redet zu Ende. Sie drückt auf Senden. Der Balken bleibt hängen und schneidet Stücke aus der Nachricht.', 'Schnitt in die Gegenwart: dieselbe Tür, dasselbe Funkgerät. Unter einem Tuch liegt jemand mit Kajas Namensschild.', 'Stille. Dann knackt dein Funkgerät.'],
    text: [['kaja', 'Jona, hier ist Kaja. Bitte komm nicht her.'], ['kaja', 'Ich bin in den Gärten auf etwas gestoßen, das zuhört.'], ['kaja', 'Es lernt unsere Stimmen.'], ['kaja', 'Wenn du mich am Funk hörst, bin ich es nicht.'], ['kaja', 'Es will ein Schiff. Gib ihm keins.'], ['kaja', 'Mach es gut.'], ['echo', ['Jona, hier ist Kaja.']]] },
  s08_edda: { sekunden: 60, ort: 'Reaktor, Leitstand hinter Glas', stimmung: 'misstrauisch, dann menschlich', bilder: [
    'Rotes Licht. Hinter einer beschlagenen Scheibe steht eine Frau und rührt sich nicht.', 'Sie legt den Finger an die Lippen. Dann schreibt sie mit Schmierfett auf das Glas.', 'Sie wischt es weg und schreibt weiter. Ihre Hände zittern.', 'Sie hält eine Karte der Station hoch und zeigt auf Nyx IV. Dann auf den Boden. Dann nach unten.'],
    text: [['edda', 'SPRICH NICHT. SIE LERNEN.'], ['edda', 'Kaja war meine Freundin.'], ['edda', 'Wir lassen die Station fallen.'], ['edda', 'Hilf mir.']] },
  s09_kurs: { sekunden: 45, ort: 'Deck C-07', stimmung: 'gewaltig', bilder: [
    'Der Kurs rastet ein. Tief unten zünden die Bahntriebwerke, alles vibriert.', 'Die Station kippt. Nyx IV steigt ins Fenster, bis nichts anderes mehr zu sehen ist.', 'Lose Trümmer rutschen und heben dann ab.', 'Am Rand des Bildes ein Licht: die Lumen, auf dem Weg zum Hangar.'],
    text: [['lotse', 'Jona? Ich empfange dich wieder.'], ['lotse', 'Die Station verlässt ihre Bahn. War das Absicht?'], ['lotse', 'Verstanden. Ich lande im Hangar. Beeil dich.']] },
  s10_chor: { sekunden: 50, ort: 'Hangar', stimmung: 'überwältigend', bilder: [
    'Der Hangar liegt still. Am anderen Ende steht die Lumen, die Rampe noch geschlossen.', 'Einzelne Stimmen, leise, wie in einer vollen Kantine.', 'Die Wand bewegt sich. Was wie Kabel aussah, ist ein Rücken.', 'Die Brutmutter richtet sich auf. Die Stimmen finden denselben Takt und werden zu einer.'],
    text: [['chor', 'Ist da jemand? Bitte öffnen. Geh zum Hangar.'], ['chor', 'Spring, ich fang dich.'], ['chor', 'Lass die Tür offen.']] },
  s11_ende: { sekunden: 120, ort: 'Lumen, Weltall', stimmung: 'Erlösung, dann ein kalter letzter Satz', bilder: [
    'Die Lumen schießt aus dem Hangar, hinter ihr reißen Flammen durch das Tor.', 'Erebos taucht in die Atmosphäre ein und zieht einen langen, lautlosen Feuerstreif.', 'Im Trainingsraum, jetzt gedimmt. Edda sitzt auf dem Boden, eine Tafel auf den Knien. Du legst Kajas Rekorder daneben.', 'Lange Ruhe. Die Innenschleuse meldet sich mit einem freundlichen Ton. Sie öffnet sich.', 'Edda sieht dich an. Sie schreibt. Sie dreht die Tafel um. Schwarz.'],
    text: [['kaja', 'Ich bin ganz nah dran, nach Hause zu kommen.'], ['lotse', 'Erebos ist verglüht. Zwei Personen an Bord.'], ['lotse', 'Kurs nach Hause. Ruht euch aus.'], ['lotse', 'Sprachzugang bestätigt. Willkommen, Edda.'], ['edda', 'Ich habe nichts gesagt.']] },
};

// Orte, die nicht in den Raumdaten stehen, in Metern. Das Beobachtungsdeck entstand vor der Geschichte.
export const ORTE = {
  deck: {
    sicherung: [-5.1, 1.3, 5.1], server: [-5.1, 1.3, 3.8], spinde: [-5.0, 1.2, 7.5], tanks: [5.0, 1.1, -1.5], logbuch: [-4.9, 1.05, 1.5], pult: [0, 1.2, -7.05], kurs: [1.95, 1.2, -6.75], quartiertuer: [5.2, 1.35, 4.5], ausgang: [5.2, 1.35, 4.5],
    kiste: [4.6, .75, 7.2], brut1: [4.1, 0, .6], brut2: [-4.4, 0, -1.5], brut3: [4.6, 0, 4.5], brut4: [-4.3, .45, -7.9],
  },
};

// ---------- Kapitel ----------
// Schritte: art 'szene' | 'funk' | 'geh' (ort, weite) | 'nutze' (orte, beliebige Reihenfolge) | 'folge' (orte in Reihenfolge, Fehler setzt zurück)
//   | 'bringe' (orte einzeln holen und nach zu tragen) | 'kampf' (wellen) | 'halte' (sekunden, wellen, alle) | 'signal' (name) | 'ausgang' (Tür zum nächsten Kapitel, immer der letzte Schritt)
// Wirkung nach einem Schritt: danach, nach dem n-ten Ort: je[n]. Beide kennen log, funk, neu, gib, danach auch licht (0 bis 1, Strom im Raum).
// neu und wellen: [art, anzahl, ort, zustand]. funde liegen im Raum und sind freiwillig. frist = Sekunden bis zum Absturz.
export const KAPITEL = [
  { id: 'probelauf', titel: 'Probelauf', raum: 'training', ort: 'Bergungsschiff Lumen', schritte: [
    { art: 'szene', id: 's01_funkspruch' },
    { art: 'signal', name: 'training', ziel: 'Schließe das Training ab', danach: { funk: [['lotse', 'Das genügt. Nimm die Pistole mit. Ich hoffe, wir brauchen sie nicht.']] } },
    { art: 'szene', id: 's02_anflug' },
  ] },

  { id: 'niemand', titel: 'Niemand antwortet', raum: 'deck', licht: .3, ort: 'Beobachtungsdeck C-07', funde: [
    { ort: 'kiste', knopf: 'Kiste öffnen', gib: { munition: 24, granaten: 1 } },
  ], schritte: [
    { art: 'funk', zeilen: [['lotse', 'Jona, hörst du mich? Der Kragen ist hin. Durch Schleuse 2 kommst du nicht zurück.'], ['lotse', 'Der einzige andere Platz zum Landen ist der Hangar, am anderen Ende der Station.'], ['lotse', 'Such zuerst Strom. Ohne Strom bleibt jede Tür zu.']] },
    { art: 'nutze', orte: ['sicherung'], ziel: 'Stelle den Notstrom her', knopf: 'Sicherung einlegen', halten: 2, danach: { licht: 1, funk: [['lotse', 'Strom ist da. Ich verliere dich gleich, die Station dreht sich zwi…']] } },
    { art: 'nutze', orte: ['logbuch'], ziel: 'Lies das Logbuch der Wartung', knopf: 'Abspielen', danach: { log: 'k_sicherung' } },
    { art: 'funk', zeilen: [['echo', ['Jona, hier ist Kaja.']], ['echo', ['Hol dir erst Strom', 'dann reden wir.']]] },
    { art: 'nutze', orte: ['pult'], ziel: 'Prüfe das Kommandopult', knopf: 'Einschalten', halten: 1.5, danach: { log: 'o_schleuse' } },
    { art: 'nutze', orte: ['spinde', 'tanks'], ziel: 'Such nach Spuren der Besatzung', knopf: 'Durchsuchen', halten: 2, je: [
      { log: 'o_apell', gib: { munition: 12 } },
      { funk: [['echo', ['Komm']], ['echo', ['Komm einfach durch', 'fluch nicht so laut.']]] } ] },
    { art: 'folge', orte: ['server', 'pult', 'logbuch'], ziel: 'Starte die Türsteuerung neu: Server, Kommandopult, Wartungspult', knopf: 'Neu starten', halten: 2.5, falsch: [['schloss', 'Startfolge abgebrochen. Bitte beim Server beginnen.']], je: [
      {}, { funk: [['okoye', 'Hier Okoye. Alle auf ihre Stationen.']] }, { funk: [['schloss', 'Türsteuerung bereit. Eine Person wartet auf der anderen Seite.']] } ] },
    { art: 'geh', ort: 'quartiertuer', weite: 2.2, ziel: 'Geh zur Tür der Quartiere' },
    { art: 'nutze', orte: ['quartiertuer'], ziel: 'Öffne die Tür zu den Quartieren', knopf: 'Sprachschloss', halten: 1, danach: { funk: [['schloss', 'Stimme nicht erkannt. Bitte wiederholen.']] } },
    { art: 'szene', id: 's03_glas' },
    { art: 'ausgang', ziel: 'Betritt die Quartiere' },
  ] },

  { id: 'betten', titel: 'Einundvierzig Betten', raum: 'gang', ort: 'Quartiere, Ring A', funde: [
    { ort: 'messe', knopf: 'Zettel lesen', log: 'r_messe', gib: { munition: 12 } },
  ], schritte: [
    { art: 'funk', zeilen: [['echo', ['Komm einfach durch']], ['echo', ['pass auf dich auf.']]] },
    { art: 'nutze', orte: ['spind'], ziel: 'Suche nach Kajas Spind', knopf: 'Öffnen', halten: 1.5, danach: { log: 'k_schicht', gib: { munition: 24 }, neu: [['kriecher', 2, 'brut1', 'jagt']] } },
    { art: 'kampf', ziel: 'Wehr dich', wellen: [[['kriecher', 2, 'brut2', 'jagt']], [['kriecher', 3, 'brut3', 'jagt']]] },
    { art: 'nutze', orte: ['schott1', 'schott2', 'schott3'], ziel: 'Schließ die drei Lüftungsschotts, aus denen sie kommen', knopf: 'Schott zukurbeln', halten: 5, je: [
      { neu: [['kriecher', 3, 'brut4', 'jagt']], gib: { munition: 24 } },
      { neu: [['kriecher', 3, 'brut1', 'lauert']], funk: [['okoye', 'Einunddreißig. Zweiunddreißig. Dreiunddreißig.'], ['okoye', 'Einunddreißig. Zweiunddreißig. Dreiunddreißig.']] },
      { neu: [['jaeger', 1, 'brut2', 'streift']], gib: { munition: 24, granaten: 1 } } ] },
    { art: 'kampf', ziel: 'Räum den Gang', wellen: [[['kriecher', 4, 'brut3', 'jagt']], [['kriecher', 4, 'brut1', 'jagt'], ['jaeger', 1, 'brut4', 'jagt']]], danach: { gib: { munition: 24 } } },
    { art: 'geh', ort: 'kabine', ziel: 'Finde Kajas Kabine' },
    { art: 'szene', id: 's04_kabine' },
    { art: 'nutze', orte: ['rekorder'], ziel: 'Nimm Kajas Rekorder mit', knopf: 'Rekorder nehmen', halten: 1, danach: { log: 'k_baumhaus', neu: [['kriecher', 3, 'brut2', 'jagt']] } },
    { art: 'funk', zeilen: [['echo', ['Nimm den Weg durch den Frachtraum', 'der andere ist gesperrt.']]] },
    { art: 'nutze', orte: ['sprachschloss'], ziel: 'Öffne das Sprachschloss mit Kajas Aufnahme', knopf: 'Aufnahme abspielen', halten: 3, danach: { log: 'o_zaehlung', funk: [['kaja', 'Komm einfach durch, wenn das Licht grün ist.']] } },
    { art: 'kampf', ziel: 'Etwas hat die Aufnahme gehört', wellen: [[['kriecher', 3, 'brut1', 'jagt'], ['kriecher', 2, 'brut4', 'jagt']], [['jaeger', 1, 'brut3', 'jagt']]], danach: { gib: { munition: 24 } } },
    { art: 'ausgang', ziel: 'Geh weiter zum Frachtraum' },
  ] },

  { id: 'fracht', titel: 'Schwere Fracht', raum: 'fracht', ort: 'Frachtraum', funde: [
    { ort: 'granaten', knopf: 'Ladungen nehmen', log: 'w_granaten', gib: { granaten: 4, munition: 24 } },
  ], schritte: [
    { art: 'nutze', orte: ['frachtbuch'], ziel: 'Lies das Frachtbuch', knopf: 'Lesen', danach: { log: 'w_fracht', funk: [['echo', ['Der Kran braucht drei Zellen']]] } },
    { art: 'folge', orte: ['container2', 'container1', 'container3'], ziel: 'Entriegle die Container in Wilks Reihenfolge', knopf: 'Verriegelung lösen', halten: 3, falsch: [['wilk', 'Falsch herum, Kollege. Steht doch alles im Frachtbuch.']], je: [
      { neu: [['kriecher', 3, 'brut3', 'jagt']] },
      { neu: [['kriecher', 4, 'brut4', 'jagt']], gib: { munition: 24 } },
      { neu: [['jaeger', 1, 'brut1', 'streift']], funk: [['echo', ['Da unten ist es dunkel.']]] } ] },
    { art: 'bringe', orte: ['zelle1', 'zelle2', 'zelle3'], zu: 'kran', ziel: 'Bring drei Energiezellen zum Kran', knopf: 'Zelle nehmen', knopfZu: 'Zelle einsetzen', halten: 1.5, je: [
      { neu: [['kriecher', 4, 'brut1', 'jagt']], gib: { munition: 12 } },
      { neu: [['kriecher', 3, 'brut2', 'jagt'], ['jaeger', 1, 'brut3', 'streift']], gib: { munition: 24 } },
      {} ] },
    { art: 'szene', id: 's05_container' },
    { art: 'kampf', ziel: 'Überlebe', wellen: [[['jaeger', 1, 'brut4', 'jagt']], [['kriecher', 5, 'brut1', 'jagt']], [['jaeger', 2, 'brut2', 'jagt'], ['kriecher', 2, 'brut3', 'jagt']]], danach: { gib: { munition: 36, granaten: 1 } } },
    { art: 'nutze', orte: ['kran'], ziel: 'Räum mit dem Kran das Tor frei', knopf: 'Kran steuern', halten: 5, danach: { log: 'k_wasser', neu: [['kriecher', 3, 'brut4', 'jagt']] } },
    { art: 'funk', zeilen: [['echo', ['Das Tor zu den Gärten', 'offen.']], ['echo', ['Edda lügt']]] },
    { art: 'ausgang', ziel: 'Geh durch das Tor zu den Gärten' },
  ] },

  { id: 'gaerten', titel: 'Was hier wächst', raum: 'garten', ort: 'Gärten', funde: [
    { ort: 'proben', knopf: 'Kühlfach öffnen', log: 'e_proben', gib: { munition: 24, granaten: 1 } },
  ], schritte: [
    { art: 'szene', id: 's06_gaerten' },
    { art: 'funk', zeilen: [['edda', 'NICHT RENNEN. NICHT SCHIESSEN. ES HÖRT DICH.'], ['echo', ['Ich brauche die Ventile zu', 'alle drei.']]] },
    { art: 'nutze', orte: ['helm1', 'helm2', 'helm3', 'helm4'], ziel: 'Lies die Namen in den vier Helmen', knopf: 'Helm umdrehen', halten: 2, je: [
      { funk: [['edda', 'LENA BRANDT. SIE HAT DIE TOMATEN GEGOSSEN.']] },
      { funk: [['edda', 'PIOTR UND ANA. SIE WOLLTEN LENA HOLEN.']] },
      { funk: [['edda', 'ICH HABE SIE RUFEN HÖREN. ALLE. STUNDENLANG.']], neu: [['jaeger', 1, 'brut4', 'streift']] },
      { funk: [['edda', 'DER VIERTE IST MEINER. ICH KAM RAUS.']], gib: { munition: 24 } } ] },
    { art: 'nutze', orte: ['ventil1', 'ventil2', 'ventil3'], ziel: 'Schließe leise die drei Ventile', knopf: 'Ventil zudrehen', halten: 5, start: { neu: [['jaeger', 1, 'brut1', 'streift'], ['jaeger', 1, 'brut3', 'streift']] }, je: [
      { funk: [['edda', 'GUT. OHNE WASSER WIRD ES TRÄGE.']] },
      { neu: [['kriecher', 3, 'brut2', 'lauert']], gib: { munition: 24 } },
      { funk: [['edda', 'ES HAT GEMERKT, DASS ETWAS FEHLT.']] } ] },
    { art: 'kampf', ziel: 'Es ist wach', wellen: [[['kriecher', 5, 'brut2', 'jagt']], [['jaeger', 1, 'brut4', 'jagt'], ['kriecher', 3, 'brut1', 'jagt']]], danach: { gib: { munition: 36, granaten: 2 } } },
    { art: 'nutze', orte: ['nest1', 'nest2', 'nest3'], ziel: 'Verbrenn die drei Nester mit den Wärmelampen', knopf: 'Lampe aufdrehen', halten: 6, je: [
      { neu: [['kriecher', 4, 'brut1', 'jagt']], gib: { munition: 24 } },
      { neu: [['kriecher', 3, 'brut4', 'jagt'], ['jaeger', 1, 'brut2', 'jagt']], gib: { munition: 36, granaten: 1 } },
      { neu: [['kriecher', 5, 'brut3', 'jagt']], funk: [['edda', 'HITZE. MERK DIR DAS.']], gib: { munition: 24 } } ] },
    { art: 'halte', sekunden: 120, alle: 40, ziel: 'Warte, bis die Beete ausgebrannt sind', wellen: [[['jaeger', 1, 'brut1', 'streift']], [['kriecher', 4, 'brut2', 'jagt']], [['kriecher', 3, 'brut4', 'jagt'], ['jaeger', 1, 'brut3', 'jagt']]], danach: { gib: { munition: 36, granaten: 1 } } },
    { art: 'nutze', orte: ['beet'], ziel: 'Untersuche Beet 9', knopf: 'Untersuchen', halten: 3, danach: { log: 'k_beet', funk: [['echo', ['Sei leise und warte']], ['edda', 'GEH IN DIE KRANKENSTATION. HÖR IHR ZU. DER ECHTEN.']] } },
    { art: 'kampf', ziel: 'Schlag dich zum Ausgang durch', wellen: [[['kriecher', 4, 'brut3', 'jagt']], [['kriecher', 4, 'brut1', 'jagt'], ['jaeger', 1, 'brut2', 'jagt']]], danach: { gib: { munition: 24 } } },
    { art: 'ausgang', ziel: 'Geh zur Krankenstation', danach: { funk: [['echo', ['Edda lügt', 'Geh zum Hangar', 'da wartet dein Schiff.']]] } },
  ] },

  { id: 'kaja', titel: 'Kaja', raum: 'labor', licht: .25, ort: 'Krankenstation', funde: [
    { ort: 'bett', knopf: 'Krankenblatt lesen', log: 'o_kontakt', gib: { munition: 24 } },
  ], schritte: [
    { art: 'nutze', orte: ['generator'], ziel: 'Starte den Notgenerator', knopf: 'Anlassen', halten: 4, danach: { licht: 1, funk: [['rami', 'Der Nächste bitte.'], ['edda', 'DAS IST NICHT RAMI.']] } },
    { art: 'bringe', orte: ['probe1', 'probe2', 'probe3'], zu: 'analyse', ziel: 'Bring drei Gewebeproben zum Analysegerät', knopf: 'Probe nehmen', knopfZu: 'Probe einlegen', halten: 2, je: [
      { funk: [['edda', 'SIEH HIN. EIN KÖRPER, VIELE FINGER.']] },
      { neu: [['kriecher', 3, 'brut3', 'lauert']], gib: { munition: 24 } },
      { neu: [['jaeger', 1, 'brut2', 'streift']], funk: [['rami', 'Der Nächste bitte. Der Nächste.']] } ] },
    { art: 'nutze', orte: ['akte1', 'akte2', 'akte3'], ziel: 'Suche die drei Teile von Kajas Funkspruch', knopf: 'Daten sichern', halten: 3, je: [
      { log: 'r_befund' },
      { log: 'k_rami', neu: [['kriecher', 2, 'brut1', 'lauert']], funk: [['echo', ['Geh zum Hangar']]] },
      { funk: [['edda', 'JETZT HÖR ALLES.']] } ] },
    { art: 'szene', id: 's07_wahrheit', danach: { log: 'k_wahrheit', stumm: true } },
    { art: 'funk', zeilen: [['echo', ['Komm']], ['echo', ['Komm', 'nach Hause']], ['edda', 'ES WEISS, DASS DU ES WEISST. LAUF.']] },
    { art: 'halte', sekunden: 150, alle: 25, ziel: 'Halte durch, bis die Schleuse entriegelt ist', wellen: [[['kriecher', 4, 'brut1', 'jagt']], [['kriecher', 3, 'brut2', 'jagt']], [['jaeger', 1, 'brut3', 'jagt']], [['kriecher', 4, 'brut4', 'jagt']], [['jaeger', 1, 'brut1', 'jagt'], ['kriecher', 2, 'brut2', 'jagt']]], danach: { gib: { munition: 48, granaten: 2 } } },
    { art: 'nutze', orte: ['schleuse'], ziel: 'Öffne die Schleuse von Hand', knopf: 'Hebel ziehen', halten: 3 },
    { art: 'ausgang', ziel: 'Folge Eddas Zeichen zum Reaktor' },
  ] },

  { id: 'edda', titel: 'Edda', raum: 'reaktor', ort: 'Reaktor', funde: [
    { ort: 'scheibe', knopf: 'Eddas Notizen lesen', log: 'e_messung', gib: { munition: 24, granaten: 1 } },
  ], schritte: [
    { art: 'geh', ort: 'scheibe', ziel: 'Geh zum Leitstand' },
    { art: 'szene', id: 's08_edda', danach: { log: 'e_kuehlung' } },
    { art: 'folge', orte: ['kuehlung2', 'kuehlung3', 'kuehlung1'], ziel: 'Leg die Kühlung in der Reihenfolge aus Eddas Notiz um', knopf: 'Klappe umlegen', halten: 3, falsch: [['edda', 'NEIN. LIES MEINE NOTIZ NOCH EINMAL.']], je: [
      { neu: [['kriecher', 4, 'brut1', 'jagt']], funk: [['echo', ['Tut mir leid.']]] },
      { neu: [['jaeger', 1, 'brut2', 'jagt']], gib: { munition: 36 } },
      { funk: [['edda', 'ES WIRD HEISS. ES WIRD KOMMEN. ALLES DAVON.']] } ] },
    { art: 'bringe', orte: ['stab1', 'stab2', 'stab3'], zu: 'steuerstab', ziel: 'Bring drei Brennstäbe zum Steuerpult', knopf: 'Brennstab nehmen', knopfZu: 'Brennstab einsetzen', halten: 2.5, je: [
      { neu: [['kriecher', 4, 'brut3', 'jagt']], gib: { munition: 36 } },
      { neu: [['jaeger', 1, 'brut4', 'jagt'], ['kriecher', 2, 'brut1', 'jagt']], gib: { munition: 36, granaten: 1 } },
      { neu: [['kriecher', 5, 'brut2', 'jagt']], funk: [['echo', ['Edda', 'Gib ihm', 'ein Schiff.']]] } ] },
    { art: 'halte', sekunden: 240, alle: 28, ziel: 'Beschütze Edda, bis die Triebwerke bereit sind', wellen: [[['kriecher', 4, 'brut1', 'jagt']], [['kriecher', 4, 'brut3', 'jagt']], [['jaeger', 1, 'brut2', 'jagt']], [['kriecher', 5, 'brut4', 'jagt']], [['jaeger', 1, 'brut1', 'jagt'], ['kriecher', 3, 'brut3', 'jagt']], [['kriecher', 5, 'brut2', 'jagt']], [['jaeger', 2, 'brut4', 'jagt']]], danach: { gib: { munition: 48, granaten: 3 } } },
    { art: 'nutze', orte: ['steuerstab'], ziel: 'Mach die Bahntriebwerke scharf', knopf: 'Steuerstab ziehen', halten: 5, danach: { funk: [['edda', 'DEN KURS SETZT MAN NUR AUF DECK C. ICH GEHE DURCH DIE SCHÄCHTE ZUM HANGAR.'], ['edda', 'WENN ICH DICH RUFE, BIN ICH ES NICHT.']] } },
    { art: 'ausgang', ziel: 'Kehr zum Beobachtungsdeck zurück' },
  ] },

  { id: 'nyx', titel: 'Nyx im Fenster', raum: 'deck', variante: 'absturz', licht: .3, ort: 'Beobachtungsdeck C-07', funde: [
    { ort: 'kiste', knopf: 'Kiste öffnen', gib: { munition: 36, granaten: 2 } },
  ], schritte: [
    { art: 'funk', zeilen: [['echo', ['Jona, weißt du noch, das Baumhaus?']], ['echo', ['Lass die Tür offen.']]] },
    { art: 'kampf', ziel: 'Räum das Deck', wellen: [[['kriecher', 4, 'brut1', 'jagt']], [['jaeger', 1, 'brut2', 'jagt'], ['kriecher', 2, 'brut3', 'jagt']]] },
    { art: 'nutze', orte: ['sicherung', 'server', 'tanks'], ziel: 'Bring das Kommandopult wieder ans Netz', knopf: 'Notschaltung', halten: 4, je: [
      { neu: [['kriecher', 3, 'brut4', 'jagt']], gib: { munition: 24 } },
      { neu: [['jaeger', 1, 'brut1', 'jagt']], funk: [['okoye', 'Hier Okoye. Alle auf ihre Stationen.']] },
      { gib: { munition: 24, granaten: 1 } } ], danach: { licht: .7 } },
    { art: 'nutze', orte: ['kurs'], ziel: 'Setz den Kurs in die Atmosphäre', knopf: 'Kurs eingeben', halten: 5, danach: { neu: [['kriecher', 4, 'brut4', 'jagt']] } },
    { art: 'halte', sekunden: 75, alle: 25, ziel: 'Verteidige das Pult, bis der Kurs einrastet', wellen: [[['kriecher', 4, 'brut1', 'jagt']], [['jaeger', 1, 'brut3', 'jagt']], [['jaeger', 1, 'brut2', 'jagt'], ['kriecher', 3, 'brut4', 'jagt']]], danach: { gib: { munition: 36, granaten: 1 } } },
    { art: 'szene', id: 's09_kurs' },
    { art: 'ausgang', ziel: 'Lauf zum Hangar' },
  ] },

  { id: 'chor', titel: 'Das letzte Wort', raum: 'hangar', ort: 'Hangar', funde: [
    { ort: 'tankschlauch', knopf: 'Vorräte nehmen', gib: { munition: 48, granaten: 3 } },
  ], schritte: [
    { art: 'funk', zeilen: [['echo', ['Spring, ich fang dich.']], ['echo', ['Jona', 'Bitte', 'Lass die Tür offen.']], ['lotse', 'Jemand bittet mich, die Rampe zu öffnen. Die Stimme ist als Kaja Voss gespeichert.'], ['lotse', 'Ich brauche deine Entscheidung. Am Funkpult, nicht gesprochen.']] },
    { art: 'nutze', orte: ['pumpe'], ziel: 'Starte die Treibstoffpumpe', knopf: 'Pumpe anlassen', halten: 4 },
    { art: 'halte', sekunden: 120, alle: 30, ziel: 'Verteidige die Lumen, bis sie betankt ist', wellen: [[['kriecher', 4, 'brut2', 'jagt']], [['jaeger', 1, 'brut3', 'jagt']], [['kriecher', 5, 'brut4', 'jagt']], [['jaeger', 1, 'brut2', 'jagt'], ['kriecher', 2, 'brut3', 'jagt']]], danach: { gib: { munition: 48, granaten: 2 } } },
    { art: 'nutze', orte: ['funk'], ziel: 'Schalte Kajas Stimme ab', knopf: 'Funk abschalten', halten: 6, danach: { funk: [['lotse', 'Sprachzugang für Kaja Voss gelöscht. Es tut mir leid.']] } },
    { art: 'szene', id: 's10_chor' },
    { art: 'kampf', ziel: 'Besiege die Brutmutter', wellen: [[['brutmutter', 1, 'brut1', 'jagt']]], danach: { gib: { munition: 24 } } },
    { art: 'nutze', orte: ['klammer1', 'klammer2'], frist: 150, ziel: 'Löse die Halteklammern der Lumen', knopf: 'Klammer lösen', halten: 3, je: [
      { neu: [['kriecher', 4, 'brut2', 'jagt']], funk: [['lotse', 'Eine Klammer noch. Die Außenhaut glüht schon.']] },
      { neu: [['kriecher', 3, 'brut3', 'jagt']], funk: [['lotse', 'Frei. Edda ist an Bord. Jetzt du.']] } ] },
    { art: 'geh', ort: 'lumen', frist: 60, ziel: 'Lauf zur Lumen' },
    { art: 'szene', id: 's11_ende' },
  ] },
];
