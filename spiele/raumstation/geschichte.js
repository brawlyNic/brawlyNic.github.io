// Erebos – die ganze Geschichte als Daten: Sprecher, Logbücher, Zwischenszenen und Kapitel mit Zielen.
// Achtung, verrät das Ende. Überblick: werkzeug/raumstation/handlung.md. Nach Änderungen: node werkzeug/raumstation/pruefen.mjs

import { EINSAETZE, LOGS_WELT, HUB, KAPITEL_WELT } from './geschichte-welt.js';
export { EINSAETZE };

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
  falk: { name: 'Henrik Falk', farbe: '#a9c7ff', art: 'stimme' },
  // Nach Falks Tod: wieder nur Schnipsel, diesmal aus allem, was er im Spiel gesagt hat
  falkecho: { name: 'Henrik Falk', farbe: '#a9c7ff', art: 'stimme' },
  brandl: { name: 'Steiger Brandl', farbe: '#d5d8d6', art: 'stimme' },
  ada: { name: 'Ada Lindqvist', farbe: '#d5d8d6', art: 'stimme' },
  halden: { name: 'Rettungsschiff Halden', farbe: '#e6dfa8', art: 'stimme' },
  // Edda spricht im ganzen Spiel genau einmal, ganz am Schluss
  eddastimme: { name: 'Edda Sørensen', farbe: '#c9f0d2', art: 'stimme' },
};

// ---------- Logbücher ----------
export const LOGS = {
  ...LOGS_WELT,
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
  k_nyx: { wer: 'kaja', tag: 171, titel: 'Zwei Tage unten', text: [
    'Ich war zwei Tage in Nyx-1 und habe die Heizung geflickt. Falk redet ununterbrochen, sogar mit dem Bohrer.',
    'Ich verstehe warum. Es ist so still da unten, dass man sein eigenes Blut hört. Nicht einmal die Tiere geben einen Laut.',
    'Ich habe aus der Raupe gepfiffen, nur um etwas zu hören. Falk ist ganz blass geworden und hat gesagt: Mach das nie wieder.'] },
  k_kragen: { wer: 'kaja', tag: 189, titel: 'Schleuse 2', text: [
    'Der Kragen an Schleuse 2 hat einen Haarriss. Ich habe ihn dreimal gemeldet.',
    'Wenn der reißt, nimmt er dem Schiff daneben gleich die Kühlleitung mit. Bitte nicht benutzen.',
    'Bitte. Das ist kein Vorschlag.'] },
  o_nyx: { wer: 'okoye', tag: 204, titel: 'Nyx-1 gesperrt', text: [
    'Ich habe das Bohrlager Nyx-1 unter Quarantäne gestellt. Sechs Leute, Vorräte für ein Jahr.',
    'Damit niemand die Fähre im Weltraumhafen startet, liegt ihr Navigationsmodul ab heute in meinem Tresor.',
    'Falk hat mich angeschrien. Er hat recht. Ich mache es trotzdem.'] },
  o_schluessel: { wer: 'okoye', tag: 212, titel: 'Zwei Schlüssel', text: [
    'Für die Bahntriebwerke braucht es zwei Schlüssel. Meiner liegt auf der Barrikade, der zweite beim toten Navigator am Fenster.',
    'Das Kurspult hier habe ich zerschlagen. Es hat angefangen, mit meiner Stimme Kurse anzusagen.',
    'Das andere Pult steht auf Deck C. Wer noch denken kann, wird es finden. Wer nur nachspricht, hoffentlich nicht.'] },
  w_buero: { wer: 'wilk', tag: 206, titel: 'Beschwerde', text: [
    'Seit Tag 204 kommt keine Fracht mehr von unten. Okoye hat den Hafen gesperrt.',
    'Da unten sitzen sechs Leute im Schnee, weil wir hier oben Angst vor einem Eiswürfel haben.',
    'Ich habe Falk angefunkt. Er hat gefragt, ob ich ihm Kaffee schicke. Mir war nicht nach Lachen.'] },
  w_wette: { wer: 'wilk', tag: 203, titel: 'Wette', text: [
    'Haddad behauptet, er habe mich gestern im Gang reden hören. Um drei. Da habe ich geschlafen.',
    'Wir haben um eine Flasche gewettet, dass ich im Schlaf rede.',
    'Ich habe mich aufgenommen. Ich rede nicht im Schlaf. Auf dem Band rede ich vor der Tür.'] },
  r_tier: { wer: 'rami', tag: 178, titel: 'Tier von Nyx', text: [
    'Falk hat ein totes Tier heraufgeschickt. Vier Stelzenbeine, Augen, die Wärme sehen. Schön, eigentlich.',
    'Es hat keinen Kehlkopf. Es hat auch nie einen gehabt, keines seiner Art.',
    'Als hätte das Leben dort unten vor langer Zeit gelernt, den Mund zu halten.'] },
  r_spiegel: { wer: 'rami', tag: 210, titel: 'Auf dem Spiegel', text: [
    'Wenn du das liest und jemand ruft deinen Namen: Zähl bis zehn.',
    'Menschen werden ungeduldig und sagen beim zweiten Mal etwas anderes. Es sagt noch einmal genau dasselbe.'] },
  e_lena: { wer: 'edda', tag: 208, titel: 'Zettel an Lena', text: [
    'Lena, bitte sing nicht mehr mit mir beim Gießen. Ich weiß, ich habe damit angefangen.',
    'Gestern hat das Beet die zweite Stimme gesungen. Du warst gar nicht da.'] },
  e_lied: { wer: 'edda', tag: 212, titel: 'Der Lautsprecher', text: [
    'Meine Lieder laufen noch auf dem alten Gießband. Ich kann sie nicht mehr hören, aber es kann.',
    'Wenn das Band spielt, gehen sie hin und bleiben eine Weile stehen. Wie Kinder.',
    'Ich singe nie wieder. Ich spreche nie wieder. Was ich nicht sage, kann es mir nicht nehmen.'] },
  e_schacht: { wer: 'edda', tag: 213, titel: 'An der Schachtwand', text: [
    'In den Schächten geht nur einer um, aber er ist geduldig. Schieß hier drin nicht, es hallt durch die ganze Station.',
    'Die Lüfter sind laut. Hinter einem laufenden Lüfter hört er dich nicht.'] },
  e_werkbank: { wer: 'edda', tag: 214, titel: 'Werkbank', text: [
    'Rechnung, dritter Versuch. Erebos trifft das Eisfeld im Norden, vierzig Kilometer vom Lager Nyx-1. Der Aufprall verbrennt alles, was hier lebt.',
    'Der Lärm wird ungeheuer sein. Ich hoffe, dort unten ist niemand mehr, der ihn hört.',
    'Ich habe das Wort niemand durchgestrichen und wieder hingeschrieben.'] },
  l_notruf: { wer: 'lotse', tag: 214, titel: 'Notruf, nur Schrift', text: [
    'An alle Schiffe. Bergungsschiff Lumen, notgelandet auf Nyx IV. Zwei Überlebende.',
    'Warnung: Etwas auf diesem Planeten benutzt die Stimmen der Besatzung von Erebos. Trauen Sie keiner Stimme.',
    'Antwort von Rettungsschiff Halden: Verstanden. Ankunft in der Umlaufbahn in neun Stunden. Landen können wir nicht.'] },
  f_sechs: { wer: 'falk', tag: 205, titel: 'Wir sechs', text: [
    'Falk, Bohrlager Nyx-1. Fürs Protokoll, falls es noch eins gibt: Wir sind sechs. Mirna, Anders, Pia, Teo, Jun und ich.',
    'Okoye hat uns zugesperrt. Mirna sagt, sie hätte es genauso gemacht. Mirna ist klüger als ich, deshalb habe ich sie geheiratet.',
    'Die Stimmung ist gut. Der Kaffee ist es nicht.'] },
  f_antenne: { wer: 'falk', tag: 209, titel: 'Die Fähre', text: [
    'Okoye am Funk: Alle nach draußen, die Fähre landet. Sie waren in zwei Minuten in den Anzügen.',
    'Ich habe den Funkspruch noch einmal abgespielt. Genau derselbe Satz wie bei der Übung im Herbst. Sogar das Husten.',
    'Ich bin hinterhergelaufen und habe geschrien. Da standen die Läufer schon um sie herum.'] },
  f_mirna: { wer: 'falk', tag: 210, titel: 'Mirna', text: [
    'Mirna war im Bohrturm, sie hat es nicht gehört. Es sind jetzt also zwei.',
    'Sie sagt, die Tiere hier sind stumm, weil alles gefressen wurde, was es nicht war. Von etwas unter uns, das schläft.',
    'Sie ist mit den Heizladungen hinuntergefahren, um es zu verbrennen, solange es noch schläft. Der Korb kam leer herauf.'] },
  f_ladungen: { wer: 'falk', tag: 212, titel: 'Zündung', text: [
    'Die Ladungen liegen unten am Kern, sie hat sie noch angeschlossen. Die Zündleitung ist gerissen, man muss es von Hand machen.',
    'Ich habe den Korb dreimal bestiegen und bin dreimal wieder ausgestiegen.',
    'Mirna, falls du das hörst: Ich komme noch. Ich bin nur langsam.'] },
  m_probe: { wer: 'falk', tag: 210, titel: 'Mirnas Notiz, abgetippt', text: [
    'Von Mirnas Block, ich spreche es ein. Es liegt um den Kern wie ein Ohr um einen Gehörgang. Alles läuft dort zusammen.',
    'Ein Geräusch, das direkt am Kern spielt, zieht den ganzen Organismus zu sich. Jeden Finger, auch die weit entfernten.',
    'Wer es verbrennen will, muss ihm zuerst etwas geben, dem es zuhören will.'] },
  k_letzte: { wer: 'kaja', tag: 208, titel: 'Rückseite des Bandes', text: [
    'Notiz an mich. Wenn ich zu Hause bin, baue ich das Baumhaus neu, mit Geländer.',
    'Und dann setze ich mich unten hin und warte, bis er springt.'] },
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
    'Nyx IV füllt das Bild, davor als Schatten die Station. Einer der Ringe steht still.', 'Die Scheinwerfer der Lumen gleiten über dunkle Fenster.', 'Der Andockkragen greift. Ruhe. Dann ein Ruck, Metall reißt, Luft schießt als weißer Schleier heraus.', 'Der Kragen schlägt gegen die Flanke der Lumen und reißt eine Leitung auf. Kühlmittel sprüht als feiner Dampf ins All.', 'Blick aus der Schleuse zurück: Die Lumen löst sich und treibt weg.', 'Das leere Deck. Im Flackerlicht bewegt sich kurz etwas, das eben noch Schatten war.'],
    text: [['lotse', 'Erebos, hier Bergungsschiff Lumen. Bitte antworten.'], ['lotse', 'Keine Antwort. Auf keinem Kanal.'], ['lotse', 'Einundvierzig Menschen an Bord gemeldet.'], ['lotse', 'Andocken an Hauptschleuse 2.'], ['lotse', 'Der Kragen reißt. Ich verliere Druck in Kühlkreis 2.'], ['lotse', 'Ich muss ablegen.'], ['lotse', 'Jona, geh rein. Jetzt.'], ['lotse', 'Ich finde einen anderen Platz.']] },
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
  s12_befehl: { sekunden: 45, ort: 'Befehlsstand', stimmung: 'gespannt', bilder: [
    'Okoye sitzt aufrecht in ihrem Stuhl, mit dem Rücken zu uns, eine Hand auf dem zerschlagenen Kurspult.', 'Der einzige heile Schirm springt an. Eine Tonspur, sie schlägt anders aus als alle bisherigen: unregelmäßig, mit Pausen.', 'Jonas Handschuh greift zum Mikrofon. Auf allen toten Schirmen zugleich erscheint Schrift. Der Handschuh hält inne.', 'Der Blick geht zum Fenster. Dort hängt Nyx IV, auf der Nachtseite ein einziges winziges Licht.'],
    text: [['falk', 'Erebos, hier Nyx-1. Lebt da oben noch wer?'], ['falk', 'Klopft wenigstens. Klopfen kann es nicht leiden.'], ['edda', 'EIN MENSCH. ANTWORTE NICHT, SONST FINDET ES IHN.']] },
  s11_flucht: { sekunden: 100, ort: 'Lumen, Weltall, dann die Atmosphäre von Nyx IV', stimmung: 'Erlösung, ein kalter Satz, dann Panik', bilder: [
    'Die Lumen schießt aus dem Hangar, hinter ihr reißen Flammen durch das Tor. Aus der geflickten Leitung zieht eine dünne weiße Spur.', 'Erebos taucht in die Atmosphäre ein und bricht der Länge nach auseinander.', 'Im gedimmten Trainingsraum sitzt Edda auf dem Boden, eine Tafel auf den Knien. Jona legt Kajas Rekorder daneben. Lange Ruhe.', 'Die Tür zum Laderaum meldet sich mit einem freundlichen Ton und öffnet sich. Dahinter ist es dunkel. Edda dreht die Tafel um.', 'Der Flicken platzt. Alarm, rotes Licht. Das Triebwerk glüht auf, stottert und erlischt.', 'Von außen: Die Lumen kippt, und Nyx IV kommt ihr entgegen.'],
    text: [['kaja', 'Ich bin ganz nah dran, nach Hause zu kommen.'], ['lotse', 'Erebos fällt. Zwei Personen an Bord.'], ['lotse', 'Sprachzugang bestätigt. Willkommen, Edda.'], ['edda', 'Ich habe nichts gesagt.'], ['lotse', 'Kühlkreis 2 ist gerissen. Das Triebwerk überhitzt.'], ['lotse', 'Ich schalte es ab, bevor es explodiert. Haltet euch fest.'], ['lotse', 'Ich suche uns ein weiches Stück Eis.']] },
  s13_notlandung: { sekunden: 75, ort: 'Nyx IV, Wolken und Eisfeld', stimmung: 'Gewalt, dann völlige Stille', bilder: [
    'Durch die Frontscheibe: Wolken, Blitze, dann plötzlich ein endloses weißes Feld.', 'Von der Seite: Die Lumen berührt das Eis, springt, verliert ein Triebwerk und zieht eine lange Furche.', 'Innen: Funken, Kisten fliegen, Edda wird gegen die Wand geschleudert. Schwarz.', 'Stille. Schnee fällt lautlos durch ein Loch im Dach auf Jonas Handschuh.', 'Der Blick geht hoch: Hinter dem Loch steht ein Himmel voller brennender Punkte. Es ist Erebos.'],
    text: [['lotse', 'Höhe zwei Kilometer. Höhe falsch. Höhe null.'], ['lotse', 'Jona?'], ['lotse', 'Jona. Bitte sag etwas. Hier ist es zu still.']] },
  s14_himmel: { sekunden: 40, ort: 'Absturzstelle, Aussicht nach Norden', stimmung: 'erhaben, dann bedrohlich', bilder: [
    'Der große Rest von Erebos geht hinter dem Horizont nieder. Ein Licht wie ein zweiter Sonnenaufgang.', 'Auf dem Grat steht ein Koloss, riesig und ruhig, und sieht in dieselbe Richtung.', 'Sekunden später kommt der Schall. Schnee springt vom Boden, das Eis singt kilometerweit.', 'Der Koloss flieht. Dann antwortet aus der Tiefe etwas: derselbe Ton, zu spät und viel zu nah.'],
    text: [['lotse', 'Einschlag in vierzig Kilometern. Der Schall ist gleich hier.'], ['edda', 'DAS WAR KEIN ECHO.']] },
  s15_falk: { sekunden: 60, ort: 'Nyx-1, Falks Tür', stimmung: 'misstrauisch, dann warm', bilder: [
    'Eine schwere Tür, von innen mit einer Eisenstange gesperrt. Durch den Spalt schiebt sich eine Harpune.', 'Die Stange fällt. Ein Mann mit grauem Bart, eine Decke um die Schultern, drei Jacken übereinander.', 'Er sieht Jona sehr lange an. Dann lässt er die Harpune sinken und muss sich am Rahmen festhalten.', 'Der Raum dahinter: ein glühender Ofen, sechs Tassen an der Wand. Fünf davon hängen mit der Öffnung nach unten.'],
    text: [['falk', 'Den Satz kannte ich noch nicht. Du bist echt.'], ['falk', 'Kaffee ist alle. Setz dich trotzdem.'], ['falk', 'Kaja Voss hat mir diese Heizung gebaut. Wenn du ihr Bruder bist, dann bist du hier zu Hause.']] },
  s16_wrack: { sekunden: 40, ort: 'Wrack, Kajas Kabine', stimmung: 'traurig, still', bilder: [
    'Der Gang der Quartiere, um ein Viertel gedreht. Schnee liegt auf den Türen, die jetzt im Boden sind.', 'Kajas Kabine steht offen zum Himmel. Das Foto vom Baumhaus steckt im Eis.', 'Jona hebt es auf. Auf der Rückseite steht mit Bleistift: Geländer nicht vergessen.', 'Am Ende des Gangs wischt etwas langsam Schnee von einer Tür, so wie jemand, der hier wohnt.'],
    text: [['kaja', 'Wenn ich zu Hause bin, baue ich das Baumhaus neu, mit Geländer.'], ['echo', ['Ich bin ganz nah dran']]] },
  s17_passagier: { sekunden: 45, ort: 'Laderaum der Lumen, Nacht', stimmung: 'Gänsehaut', bilder: [
    'Dunkelheit, nur Lotses Kontrollleuchte. Eine leise Frauenstimme summt ein Gießlied.', 'Lotse antwortet der Stimme freundlich, wie einer alten Bekannten.', 'Jonas Lampe wandert durch den Raum. In der Ecke hockt jemand mit dem Rücken zu uns und wiegt sich.', 'Eine Hand legt sich auf Jonas Schulter. Es ist Edda, die echte. Sie zeigt in die Ecke. Dort hockt niemand mehr.'],
    text: [['lotse', 'Natürlich, Edda. Ich lasse die Tür offen.'], ['lotse', 'Jona, warum hat Edda zwei Wärmebilder?'], ['edda', 'NICHT ICH.']] },
  s18_falks_ende: { sekunden: 60, ort: 'Nyx-1, Bohrturm im Sturm', stimmung: 'Verlust', bilder: [
    'Der Bohrturm schwankt im Sturm. Der Korb hängt bereit, Falk steht an der Winde und winkt.', 'Hinter ihm richtet sich der blinde Passagier auf, vom Schnee weiß bestäubt. Er ruft ihn mit Kajas Stimme.', 'Falk dreht sich nicht um. Er löst den Sicherungshaken und legt beide Arme um das Ding.', 'Zusammen kippen sie in den Schacht. Es dauert lange, bis kein Geräusch mehr kommt.', 'Die Winde läuft weiter. Der Korb wartet.'],
    text: [['echo', ['Komm']], ['falk', 'Netter Versuch. Sie hat mich nie geduzt.'], ['falk', 'Die Winde läuft von allein. Mach die Tür hinter mir zu, Junge.'], ['falk', 'Mirna? Ich komme jetzt.']] },
  s19_kern: { sekunden: 75, ort: 'Eishöhle, am Kern', stimmung: 'andächtig, dann Feuer', bilder: [
    'Jona stellt den Rekorder auf das schwarze Geflecht am Kern. Das Band dreht sich.', 'Die Lichter im Geflecht wenden sich ihm zu, eines nach dem anderen, bis in die Ferne.', 'Kriecher und Jäger kommen aus dem Dunkel. Sie greifen nicht an. Sie setzen sich und hören zu.', 'Jonas Hand schließt die Zündleitung. Kajas Stimme lacht auf dem Band.', 'Weißes Licht. Alles beugt sich zum Rekorder hin, als wollte es ihn auffangen.'],
    text: [['kaja', 'Jona, weißt du noch, das Baumhaus?'], ['kaja', 'Du hast oben gesessen und geheult, und ich habe gesagt: Spring, ich fang dich.'], ['chor', 'Ich fang dich. Ich fang dich.'], ['kaja', 'Mach es gut.']] },
  s20_koloss: { sekunden: 45, ort: 'Weltraumhafen', stimmung: 'grausig', bilder: [
    'Der Koloss vom Grat steht zwischen Jona und der Fähre. Er rührt sich nicht. Schnee schmilzt auf seinem Rücken.', 'Schwarzes Geflecht ist durch den Panzer gewachsen, bis in den Hals.', 'Ein Tier, dessen Art nie einen Laut gegeben hat, öffnet das Maul. Es erschrickt selbst vor dem, was herauskommt.', 'Dann übernehmen die Stimmen, und seine Augen erlöschen.'],
    text: [['chor', 'Ist da jemand? Bitte öffnen. Lass die Tür offen.'], ['falkecho', ['Setz dich trotzdem.']], ['chor', 'Geh zum Hangar. Da wartet dein Schiff.']] },
  s21_ende: { sekunden: 130, ort: 'Fähre, Umlaufbahn', stimmung: 'bang, dann erlöst', bilder: [
    'Die Fähre steigt aus dem Sturm. Unter ihr wird Nyx IV wieder weiß und still.', 'Die Halden hängt groß und hell über dem Planeten. Ihre Schleuse bleibt zu.', 'Eng nebeneinander: Jona, Edda, dazwischen Lotses Kern. Auf dem Funkgerät schlagen einundvierzig Tonspuren aus, dann erlischt eine nach der anderen.', 'Edda sieht auf ihre Tafel. Sie legt sie weg. Sie holt Luft.', 'Die Kamera bleibt auf ihrem Gesicht, während sie spricht.', 'Die Schleuse geht auf, warmes Licht fällt herein. Jona dreht das Foto vom Baumhaus um.', 'Letztes Bild: das Foto. Darüber kein Rauschen, kein Atem. Nur zwei Menschen, die leise lachen.'],
    text: [['halden', 'Fähre Nyx, hier Halden. Wir empfangen einundvierzig Stimmen. Alle bitten um Hilfe.'], ['halden', 'Ihr eigener Notruf sagt, wir sollen keiner davon trauen. Ich kann Sie nicht an Bord lassen.'], ['lotse', 'Halden, ich bin nur ein Bordrechner. Mir glauben Sie auch nicht. Das ist vernünftig.'], ['halden', 'Dann sagt etwas, das auf keinem Band ist. Irgendetwas.'], ['eddastimme', 'Ich heiße Edda Sørensen. Wir sind zu zweit, und ich hätte furchtbar gern Erdbeeren.'], ['halden', 'Das steht auf keinem Band. Schleuse ist offen. Kommt nach Hause.']] },
};

// Orte, die nicht in den Raumdaten stehen, in Metern. Das Beobachtungsdeck entstand vor der Geschichte.
export const ORTE = {
  deck: {
    sicherung: [-5.1, 1.3, 5.1], server: [-5.1, 1.3, 3.8], spinde: [-5.0, 1.2, 7.5], tanks: [5.0, 1.1, -1.5], logbuch: [-4.9, 1.05, 1.5], pult: [0, 1.2, -7.05], kurs: [1.95, 1.2, -6.75], quartiertuer: [5.2, 1.35, 4.5], ausgang: [5.2, 1.35, 4.5],
    kiste: [4.6, .75, 7.2], brut1: [4.1, 0, .6], brut2: [-4.4, 0, -1.5], brut3: [4.6, 0, 4.5], brut4: [-4.3, .45, -7.9],
  },
};

// ---------- Kapitel ----------
// Schritte: art 'szene' | 'funk' | 'geh' (ort, weite) | 'weg' (orte nacheinander ablaufen, je[n] beim n-ten) | 'nutze' (orte, beliebige Reihenfolge)
//   | 'folge' (orte in Reihenfolge, Fehler setzt zurück) | 'bringe' (orte einzeln holen und nach zu tragen) | 'kampf' (wellen) | 'halte' (sekunden, wellen, alle)
//   | 'wahl' (optionen: text, richtig, funk, neu; nach einer falschen Antwort fragt es noch einmal) | 'peile' (am ort stehen und sich in jede richtung drehen, Bogenmaß)
//   | 'schmelze' (Eis am ort mit dem Brenner öffnen) | 'signal' (name) | 'ausgang' (Tür zum nächsten Kapitel, immer der letzte Schritt)
// Wirkung nach einem Schritt: danach, nach dem n-ten Ort: je[n]. Beide kennen log, funk, neu, gib (munition, granaten, waffe, bolzen, gas, zellen), danach auch licht (0 bis 1, Strom im Raum).
// neu und wellen: [art, anzahl, ort, zustand]. funde liegen im Raum und sind freiwillig. frist = Sekunden, bis es zu spät ist, zuspaet = Satz dazu.
// ereignisse: einmalige Wirkung, sobald man einem ort näher als weite kommt, ab und bis begrenzen die Schritte. kaelte = Sekunden, bis man draußen erfriert, waerme = Orte zum Aufwärmen.
export const KAPITEL = [
  { id: 'probelauf', teil: 1, titel: 'Probelauf', raum: 'training', ort: 'Bergungsschiff Lumen', schritte: [
    { art: 'szene', id: 's01_funkspruch' },
    { art: 'signal', name: 'training', ziel: 'Schließe das Training ab', danach: { funk: [['lotse', 'Das genügt. Nimm die Pistole mit. Ich hoffe, wir brauchen sie nicht.']] } },
    { art: 'szene', id: 's02_anflug' },
  ] },

  { id: 'niemand', teil: 1, titel: 'Niemand antwortet', raum: 'deck', licht: .3, ort: 'Beobachtungsdeck C-07', funde: [
    { ort: 'kiste', knopf: 'Kiste öffnen', gib: { munition: 24, granaten: 1 } },
    { ort: 'schleuse2', knopf: 'Wartungszettel lesen', log: 'k_kragen' },
  ], ereignisse: [
    { ort: 'quartiertuer', weite: 3, ab: 3, bis: 6, funk: [['okoye', 'Bitte öffnen.']] },
  ], schritte: [
    { art: 'funk', zeilen: [['lotse', 'Jona, hörst du mich? Der Kragen ist hin. Durch Schleuse 2 kommst du nicht zurück.'], ['lotse', 'Mir hat er eine Kühlleitung aufgerissen. Ich fliege noch.'], ['lotse', 'Der einzige andere Platz zum Landen ist der Hangar, am anderen Ende der Station.'], ['lotse', 'Such zuerst Strom. Ohne Strom bleibt jede Tür zu.']] },
    { art: 'nutze', orte: ['sicherung'], ziel: 'Stelle den Notstrom her', knopf: 'Sicherung einlegen', halten: 2, danach: { licht: 1, funk: [['lotse', 'Strom ist da. Ich verliere dich gleich, die Station dreht sich zwi…']] } },
    { art: 'nutze', orte: ['logbuch'], ziel: 'Lies das Logbuch der Wartung', knopf: 'Abspielen', danach: { log: 'k_sicherung' } },
    { art: 'funk', zeilen: [['echo', ['Jona, hier ist Kaja.']], ['echo', ['Hol dir erst Strom', 'dann reden wir.']]] },
    { art: 'nutze', orte: ['pult'], ziel: 'Prüfe das Kommandopult', knopf: 'Einschalten', halten: 1.5, danach: { log: 'o_schleuse' } },
    { art: 'nutze', orte: ['spinde', 'tanks'], ziel: 'Such nach Spuren der Besatzung', knopf: 'Durchsuchen', halten: 2, je: [
      { log: 'o_apell', gib: { munition: 12 } },
      { funk: [['echo', ['Komm']], ['echo', ['Komm einfach durch', 'fluch nicht so laut.']]] } ] },
    { art: 'weg', orte: ['brut4', 'brut1'], weite: 3, ziel: 'Geh dem Kratzen nach', je: [
      { funk: [['okoye', 'Wer es war, meldet sich bis morgen bei mir.']] }, { funk: [['echo', ['Sei leise und warte']]] } ] },
    { art: 'folge', orte: ['server', 'pult', 'logbuch'], ziel: 'Starte die Türsteuerung neu: Server, Kommandopult, Wartungspult', knopf: 'Neu starten', halten: 2.5, falsch: [['schloss', 'Startfolge abgebrochen. Bitte beim Server beginnen.']], je: [
      {}, { funk: [['okoye', 'Hier Okoye. Alle auf ihre Stationen.']] }, { funk: [['schloss', 'Türsteuerung bereit. Eine Person wartet auf der anderen Seite.']] } ] },
    { art: 'geh', ort: 'quartiertuer', weite: 2.2, ziel: 'Geh zur Tür der Quartiere' },
    { art: 'nutze', orte: ['quartiertuer'], ziel: 'Öffne die Tür zu den Quartieren', knopf: 'Sprachschloss', halten: 1, danach: { funk: [['schloss', 'Stimme nicht erkannt. Bitte wiederholen.']] } },
    { art: 'szene', id: 's03_glas' },
    { art: 'ausgang', ziel: 'Betritt die Quartiere' },
  ] },

  { id: 'betten', teil: 1, titel: 'Einundvierzig Betten', raum: 'gang', ort: 'Quartiere, Ring A', funde: [
    { ort: 'messe', knopf: 'Zettel lesen', log: 'r_messe', gib: { munition: 12 } },
    { ort: 'waschraum', knopf: 'Spiegel ansehen', log: 'r_spiegel', gib: { munition: 12 } },
  ], ereignisse: [
    { ort: 'waschraum', weite: 3, ab: 3, funk: [['echo', ['Jona']], ['echo', ['Jona']]] },
  ], schritte: [
    { art: 'funk', zeilen: [['echo', ['Komm einfach durch']], ['echo', ['pass auf dich auf.']]] },
    { art: 'nutze', orte: ['spind'], ziel: 'Suche nach Kajas Spind', knopf: 'Öffnen', halten: 1.5, danach: { log: 'k_schicht', gib: { munition: 24 }, neu: [['kriecher', 2, 'brut1', 'jagt']] } },
    { art: 'kampf', ziel: 'Wehr dich', wellen: [[['kriecher', 2, 'brut2', 'jagt']], [['kriecher', 3, 'brut3', 'jagt']]] },
    { art: 'nutze', orte: ['schott1', 'schott2', 'schott3'], ziel: 'Schließ die drei Lüftungsschotts, aus denen sie kommen', knopf: 'Schott zukurbeln', halten: 5, je: [
      { neu: [['kriecher', 3, 'brut4', 'jagt']], gib: { munition: 24 } },
      { neu: [['kriecher', 3, 'brut1', 'lauert']], funk: [['okoye', 'Einunddreißig. Zweiunddreißig. Dreiunddreißig.'], ['okoye', 'Einunddreißig. Zweiunddreißig. Dreiunddreißig.']] },
      { neu: [['jaeger', 1, 'brut2', 'streift']], gib: { munition: 24, granaten: 1 } } ] },
    { art: 'kampf', ziel: 'Räum den Gang', wellen: [[['kriecher', 4, 'brut3', 'jagt']], [['kriecher', 4, 'brut1', 'jagt'], ['jaeger', 1, 'brut4', 'jagt']]], danach: { gib: { munition: 24 } } },
    { art: 'nutze', orte: ['kabine_brandt', 'kabine_wilk'], ziel: 'Durchsuche die offenen Kabinen nach Kaja', knopf: 'Durchsuchen', halten: 3, je: [
      { log: 'e_lena', neu: [['kriecher', 2, 'brut1', 'lauert']] },
      { log: 'w_wette', gib: { munition: 24 }, neu: [['kriecher', 4, 'brut4', 'jagt']] } ] },
    { art: 'kampf', ziel: 'Es klopft an jeder Tür', wellen: [[['kriecher', 4, 'brut2', 'jagt']], [['jaeger', 1, 'brut1', 'jagt']]], danach: { gib: { munition: 24 } } },
    { art: 'geh', ort: 'kabine', ziel: 'Finde Kajas Kabine' },
    { art: 'szene', id: 's04_kabine' },
    { art: 'nutze', orte: ['rekorder'], ziel: 'Nimm Kajas Rekorder mit', knopf: 'Rekorder nehmen', halten: 1, danach: { log: 'k_baumhaus', neu: [['kriecher', 3, 'brut2', 'jagt']] } },
    { art: 'funk', zeilen: [['echo', ['Nimm den Weg durch den Frachtraum', 'der andere ist gesperrt.']]] },
    { art: 'nutze', orte: ['sprachschloss'], ziel: 'Öffne das Sprachschloss mit Kajas Aufnahme', knopf: 'Aufnahme abspielen', halten: 3, danach: { log: 'o_zaehlung', funk: [['kaja', 'Komm einfach durch, wenn das Licht grün ist.']] } },
    { art: 'kampf', ziel: 'Etwas hat die Aufnahme gehört', wellen: [[['kriecher', 3, 'brut1', 'jagt'], ['kriecher', 2, 'brut4', 'jagt']], [['jaeger', 1, 'brut3', 'jagt']]], danach: { gib: { munition: 24 } } },
    { art: 'ausgang', ziel: 'Geh weiter zum Frachtraum' },
  ] },

  { id: 'fracht', teil: 1, titel: 'Schwere Fracht', raum: 'fracht', ort: 'Frachtraum', funde: [
    { ort: 'granaten', knopf: 'Ladungen nehmen', log: 'w_granaten', gib: { granaten: 4, munition: 24 } },
    { ort: 'buero', knopf: 'Beschwerde lesen', log: 'w_buero', gib: { munition: 24 } },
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
    { art: 'kampf', ziel: 'Überlebe', wellen: [[['jaeger', 1, 'brut4', 'jagt']], [['kriecher', 4, 'brut2', 'jagt']], [['kriecher', 5, 'brut1', 'jagt']], [['jaeger', 2, 'brut2', 'jagt'], ['kriecher', 2, 'brut3', 'jagt']]], danach: { gib: { munition: 36, granaten: 1 } } },
    { art: 'nutze', orte: ['kran'], ziel: 'Räum mit dem Kran das Tor frei', knopf: 'Kran steuern', halten: 5, danach: { log: 'k_wasser', neu: [['kriecher', 3, 'brut4', 'jagt']] } },
    { art: 'halte', sekunden: 90, alle: 30, ziel: 'Halt den Frachtraum, bis der Container abgesetzt ist', wellen: [[['kriecher', 4, 'brut1', 'jagt']], [['jaeger', 1, 'brut3', 'jagt']], [['kriecher', 4, 'brut2', 'jagt']]], danach: { gib: { munition: 24 } } },
    { art: 'nutze', orte: ['container'], ziel: 'Sieh nach, was in Container 112 gelebt hat', knopf: 'Durchsuchen', halten: 4, danach: { gib: { munition: 24, granaten: 1 }, funk: [['wilk', 'Ist da jemand?']], neu: [['kriecher', 3, 'brut1', 'jagt']] } },
    { art: 'funk', zeilen: [['echo', ['Das Tor zu den Gärten', 'offen.']], ['echo', ['Edda lügt']]] },
    { art: 'ausgang', ziel: 'Geh durch das Tor zu den Gärten' },
  ] },

  { id: 'gaerten', teil: 1, titel: 'Was hier wächst', raum: 'garten', ort: 'Gärten', funde: [
    { ort: 'proben', knopf: 'Kühlfach öffnen', log: 'e_proben', gib: { munition: 24, granaten: 1 } },
    { ort: 'pumpenhaus', knopf: 'Aufnahme abspielen', log: 'k_nyx', gib: { munition: 24 } },
  ], schritte: [
    { art: 'szene', id: 's06_gaerten' },
    { art: 'funk', zeilen: [['edda', 'NICHT RENNEN. NICHT SCHIESSEN. ES HÖRT DICH.'], ['echo', ['Ich brauche die Ventile zu', 'alle drei.']]] },
    { art: 'nutze', orte: ['helm1', 'helm2', 'helm3', 'helm4'], ziel: 'Lies die Namen in den vier Helmen', knopf: 'Helm umdrehen', halten: 2, je: [
      { funk: [['edda', 'LENA BRANDT. SIE HAT DIE TOMATEN GEGOSSEN.']] },
      { funk: [['edda', 'PIOTR UND ANA. SIE WOLLTEN LENA HOLEN.']] },
      { funk: [['edda', 'ICH HABE SIE RUFEN HÖREN. ALLE. STUNDENLANG.']], neu: [['jaeger', 1, 'brut4', 'streift']] },
      { funk: [['edda', 'DER VIERTE IST MEINER. ICH KAM RAUS.']], gib: { munition: 24 } } ] },
    { art: 'nutze', orte: ['lautsprecher'], ziel: 'Lenk sie mit Eddas Gießband ab', knopf: 'Band einlegen', halten: 3, danach: { log: 'e_lied' } },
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

  { id: 'kaja', teil: 1, titel: 'Kaja', raum: 'labor', licht: .25, ort: 'Krankenstation', funde: [
    { ort: 'bett', knopf: 'Krankenblatt lesen', log: 'o_kontakt', gib: { munition: 24 } },
  ], ereignisse: [
    { ort: 'bett', weite: 3, ab: 1, bis: 4, funk: [['rami', 'Es probiert uns an.']] },
  ], schritte: [
    { art: 'nutze', orte: ['generator'], ziel: 'Starte den Notgenerator', knopf: 'Anlassen', halten: 4, danach: { licht: 1, funk: [['rami', 'Der Nächste bitte.'], ['edda', 'DAS IST NICHT RAMI.']] } },
    { art: 'bringe', orte: ['probe1', 'probe2', 'probe3'], zu: 'analyse', ziel: 'Bring drei Gewebeproben zum Analysegerät', knopf: 'Probe nehmen', knopfZu: 'Probe einlegen', halten: 2, je: [
      { funk: [['edda', 'SIEH HIN. EIN KÖRPER, VIELE FINGER.']] },
      { neu: [['kriecher', 3, 'brut3', 'lauert']], gib: { munition: 24 } },
      { neu: [['jaeger', 1, 'brut2', 'streift']], funk: [['rami', 'Der Nächste bitte. Der Nächste.']] } ] },
    { art: 'nutze', orte: ['kuehlraum'], ziel: 'Sieh nach, was im Kühlraum liegt', knopf: 'Fach aufziehen', halten: 4, danach: { log: 'r_tier', gib: { munition: 24 }, neu: [['kriecher', 3, 'brut4', 'lauert']] } },
    { art: 'kampf', ziel: 'Räum die Krankenstation', wellen: [[['kriecher', 3, 'brut2', 'jagt']], [['jaeger', 1, 'brut3', 'jagt']]], danach: { gib: { munition: 24 } } },
    { art: 'nutze', orte: ['akte1', 'akte2', 'akte3'], ziel: 'Suche die drei Teile von Kajas Funkspruch', knopf: 'Daten sichern', halten: 3, je: [
      { log: 'r_befund' },
      { log: 'k_rami', neu: [['kriecher', 2, 'brut1', 'lauert']], funk: [['echo', ['Geh zum Hangar']]] },
      { funk: [['edda', 'JETZT HÖR ALLES.']] } ] },
    { art: 'szene', id: 's07_wahrheit', danach: { log: 'k_wahrheit', stumm: true } },
    { art: 'funk', zeilen: [['echo', ['Komm']], ['echo', ['Komm', 'nach Hause']], ['edda', 'ES WEISS, DASS DU ES WEISST. LAUF.']] },
    { art: 'halte', sekunden: 150, alle: 25, ziel: 'Halte durch, bis die Schleuse entriegelt ist', wellen: [[['kriecher', 4, 'brut1', 'jagt']], [['kriecher', 3, 'brut2', 'jagt']], [['jaeger', 1, 'brut3', 'jagt']], [['kriecher', 4, 'brut4', 'jagt']], [['jaeger', 1, 'brut1', 'jagt'], ['kriecher', 2, 'brut2', 'jagt']]], danach: { gib: { munition: 48, granaten: 2 } } },
    { art: 'nutze', orte: ['schleuse'], ziel: 'Öffne die Schleuse von Hand', knopf: 'Hebel ziehen', halten: 3 },
    { art: 'funk', zeilen: [['edda', 'DER GANG ZUM REAKTOR IST ZUGEWACHSEN. NIMM DEN SCHACHT.']] },
    { art: 'ausgang', ziel: 'Folge Eddas Zeichen in den Wartungsschacht' },
  ] },

  { id: 'schacht', teil: 1, titel: 'Zwischen den Wänden', raum: 'schacht', ort: 'Wartungsschacht', funde: [
    { ort: 'nische2', knopf: 'Werkzeugtasche öffnen', gib: { munition: 24, granaten: 1 } },
  ], ereignisse: [
    { ort: 'nische1', weite: 2.5, funk: [['echo', ['Jona']], ['echo', ['pass auf dich auf.']]] },
    { ort: 'nische2', weite: 2.5, ab: 4, funk: [['wilk', 'Ist da jemand?']] },
  ], schritte: [
    { art: 'nutze', orte: ['lager'], ziel: 'Lies die Schrift an der Schachtwand', knopf: 'Lesen', danach: { log: 'e_schacht', neu: [['jaeger', 1, 'brut2', 'streift']] } },
    { art: 'nutze', orte: ['klappe1', 'klappe2'], ziel: 'Such leise einen Weg an den Gittern', knopf: 'Blende öffnen', halten: 4, je: [
      { funk: [['rami', 'Der Nächste bitte.'], ['edda', 'NICHT HINSEHEN. WEITER.']] },
      { funk: [['okoye', 'Hier Okoye. Alle auf ihre Stationen.'], ['edda', 'DER BEFEHLSSTAND LIEGT HINTER DEM ZWEITEN LÜFTER.']] } ] },
    { art: 'nutze', orte: ['luefter1'], ziel: 'Halte den ersten Lüfter an', knopf: 'Rad bremsen', halten: 7, danach: { funk: [['edda', 'JETZT IST ES LEISE. JETZT HÖRT ER DICH.']], neu: [['jaeger', 1, 'brut3', 'streift']] } },
    { art: 'geh', ort: 'nische2', ziel: 'Versteck dich in der Nische hinter dem Lüfter' },
    { art: 'nutze', orte: ['klappe3'], ziel: 'Sieh nach, was hinter dem letzten Gitter ist', knopf: 'Blende öffnen', halten: 4, danach: { funk: [['edda', 'DAS IST MEIN BETT. HIER HABE ICH GEWARTET.']], gib: { munition: 24 } } },
    { art: 'nutze', orte: ['luefter2'], ziel: 'Halte den zweiten Lüfter an', knopf: 'Rad bremsen', halten: 9, danach: { neu: [['kriecher', 3, 'brut1', 'jagt']], funk: [['echo', ['Geh zum Hangar', 'da wartet dein Schiff.']]] } },
    { art: 'ausgang', ziel: 'Kriech weiter zum Befehlsstand' },
  ] },

  { id: 'befehl', teil: 1, titel: 'Der Befehlsstand', raum: 'zentrale', ort: 'Befehlsstand', funde: [
    { ort: 'tresor', knopf: 'Zettel am Tresor lesen', log: 'o_nyx', gib: { munition: 24 } },
  ], ereignisse: [
    { ort: 'stuhl', weite: 3.5, bis: 3, funk: [['okoye', 'Vertraut nichts, was ihr nur hört.']] },
  ], schritte: [
    { art: 'nutze', orte: ['kartentisch'], ziel: 'Schalte die Stationskarte ein', knopf: 'Einschalten', halten: 2, danach: { log: 'o_schluessel', funk: [['edda', 'OHNE FREIGABE KEINE TRIEBWERKE. WOFÜR, SAGE ICH DIR IM REAKTOR.']] } },
    { art: 'nutze', orte: ['stuhl'], ziel: 'Sieh nach der Kommandantin', knopf: 'Augen schließen', halten: 3, danach: { funk: [['edda', 'SIE HAT BIS ZULETZT GESCHWIEGEN. DARUM IST IHR KÖRPER NOCH IHRER.']], neu: [['kriecher', 3, 'brut2', 'lauert']] } },
    { art: 'funk', zeilen: [['edda', 'DA IST NOCH EIN SENDER. DREH DICH AM FUNKPULT, BIS DU IHN KLAR HAST.']] },
    { art: 'peile', ort: 'funkpult', richtung: [.6, -2.2, 2.6], halten: 4, ziel: 'Such am Funkpult nach Signalen: Dreh dich langsam, bis der Balken voll ist', je: [
      { funk: [['okoye', 'Hier Okoye. Alle auf ihre Stationen.']] },
      { funk: [['echo', ['Jona, hier ist Kaja.']]], neu: [['jaeger', 1, 'brut3', 'jagt']] },
      { funk: [['falk', 'Hier ist Nyx-1. Heute gibt es Bohnen. Gestern gab es auch Bohnen, aber da war ich noch besserer Laune.']] } ] },
    { art: 'wahl', ziel: 'Drei Stimmen. Welche gehört einem Lebenden?', optionen: [
      { text: 'Kommandantin Okoye, auf ihre Stationen', funk: [['okoye', 'Hier Okoye. Alle auf ihre Stationen.'], ['edda', 'DEN SATZ KENNST DU SCHON.']], neu: [['kriecher', 2, 'brut1', 'jagt']] },
      { text: 'Kaja, hier ist Kaja', funk: [['echo', ['Jona, hier ist Kaja.']], ['edda', 'NEIN. DU WEISST ES.']], neu: [['kriecher', 2, 'brut4', 'jagt']] },
      { text: 'Der Mann mit den Bohnen', richtig: true, funk: [['edda', 'JA. NUR MENSCHEN SAGEN ETWAS NEUES.']] } ] },
    { art: 'szene', id: 's12_befehl' },
    { art: 'bringe', orte: ['schluessel1', 'schluessel2'], zu: 'schluesselpult', ziel: 'Hol die beiden Befehlsschlüssel', knopf: 'Schlüssel nehmen', knopfZu: 'Schlüssel einstecken', halten: 2, je: [
      { neu: [['jaeger', 1, 'brut2', 'jagt'], ['kriecher', 2, 'brut1', 'jagt']], gib: { munition: 36 } },
      { funk: [['okoye', 'Freigabe Okoye. Bitte öffnen.']] } ] },
    { art: 'nutze', orte: ['schluesselpult'], ziel: 'Gib die Bahntriebwerke frei', knopf: 'Beide Schlüssel drehen', halten: 5 },
    { art: 'halte', sekunden: 150, alle: 28, ziel: 'Halt den Befehlsstand, bis die Freigabe durch ist', wellen: [[['kriecher', 4, 'brut1', 'jagt']], [['kriecher', 4, 'brut3', 'jagt']], [['jaeger', 1, 'brut4', 'jagt']], [['kriecher', 5, 'brut2', 'jagt']], [['jaeger', 1, 'brut1', 'jagt'], ['kriecher', 2, 'brut3', 'jagt']]], danach: { gib: { munition: 48, granaten: 2 }, funk: [['edda', 'FREI. KOMM ZU MIR IN DEN REAKTOR.']] } },
    { art: 'nutze', orte: ['barrikade'], ziel: 'Schieb die Barrikade vor der Tür zur Seite', knopf: 'Schieben', halten: 5 },
    { art: 'ausgang', ziel: 'Geh zum Reaktor' },
  ] },

  { id: 'edda', teil: 1, titel: 'Edda', raum: 'reaktor', ort: 'Reaktor', funde: [
    { ort: 'scheibe', knopf: 'Eddas Notizen lesen', log: 'e_messung', gib: { munition: 24, granaten: 1 } },
    { ort: 'werkbank', knopf: 'Rechnung lesen', log: 'e_werkbank', gib: { munition: 36 } },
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
    { art: 'nutze', orte: ['kuehlung1', 'kuehlung3'], ziel: 'Sichere die klemmenden Klappen von Hand', knopf: 'Bolzen einschlagen', rolle: 'bolzen', halten: 5, je: [
      { neu: [['kriecher', 4, 'brut4', 'jagt']] }, { neu: [['jaeger', 1, 'brut3', 'jagt']], gib: { munition: 36 } } ] },
    { art: 'nutze', orte: ['steuerstab'], ziel: 'Mach die Bahntriebwerke scharf', knopf: 'Steuerstab ziehen', halten: 5, danach: { funk: [['edda', 'DAS LETZTE KURSPULT STEHT AUF DECK C. ICH GEHE DURCH DIE SCHÄCHTE ZUM HANGAR.'], ['edda', 'WENN ICH DICH RUFE, BIN ICH ES NICHT.']] } },
    { art: 'ausgang', ziel: 'Kehr zum Beobachtungsdeck zurück' },
  ] },

  { id: 'nyx', teil: 1, titel: 'Nyx im Fenster', raum: 'deck', variante: 'absturz', licht: .3, ort: 'Beobachtungsdeck C-07', funde: [
    { ort: 'kiste', knopf: 'Kiste öffnen', gib: { munition: 36, granaten: 2 } },
  ], schritte: [
    { art: 'funk', zeilen: [['echo', ['Jona, weißt du noch, das Baumhaus?']], ['echo', ['Lass die Tür offen.']]] },
    { art: 'kampf', ziel: 'Räum das Deck', wellen: [[['kriecher', 4, 'brut1', 'jagt']], [['jaeger', 1, 'brut2', 'jagt'], ['kriecher', 2, 'brut3', 'jagt']]] },
    { art: 'nutze', orte: ['sicherung', 'server', 'tanks'], ziel: 'Bring das Kommandopult wieder ans Netz', knopf: 'Notschaltung', rolle: 'not', halten: 4, je: [
      { neu: [['kriecher', 3, 'brut4', 'jagt']], gib: { munition: 24 } },
      { neu: [['jaeger', 1, 'brut1', 'jagt']], funk: [['okoye', 'Hier Okoye. Alle auf ihre Stationen.']] },
      { gib: { munition: 24, granaten: 1 } } ], danach: { licht: .7 } },
    { art: 'nutze', orte: ['kurs'], ziel: 'Setz den Kurs in die Atmosphäre', knopf: 'Kurs eingeben', halten: 5, danach: { neu: [['kriecher', 4, 'brut4', 'jagt']] } },
    { art: 'halte', sekunden: 75, alle: 25, ziel: 'Verteidige das Pult, bis der Kurs einrastet', wellen: [[['kriecher', 4, 'brut1', 'jagt']], [['jaeger', 1, 'brut3', 'jagt']], [['jaeger', 1, 'brut2', 'jagt'], ['kriecher', 3, 'brut4', 'jagt']]], danach: { gib: { munition: 36, granaten: 1 } } },
    { art: 'szene', id: 's09_kurs' },
    { art: 'ausgang', ziel: 'Lauf zum Hangar' },
  ] },

  { id: 'chor', teil: 1, titel: 'Das letzte Wort', raum: 'hangar', ort: 'Hangar', funde: [
    { ort: 'tankschlauch', knopf: 'Vorräte nehmen', gib: { munition: 48, granaten: 3 } },
  ], schritte: [
    { art: 'funk', zeilen: [['echo', ['Spring, ich fang dich.']], ['echo', ['Jona', 'Bitte', 'Lass die Tür offen.']], ['lotse', 'Beim Kippen der Station ist das Außentor hinter mir heruntergefallen. Hinaus kommen wir so nicht.'], ['lotse', 'Jemand bittet mich, die Rampe zu öffnen. Die Stimme ist als Kaja Voss gespeichert.'], ['lotse', 'Ich brauche deine Entscheidung. Am Funkpult, nicht gesprochen.']] },
    { art: 'nutze', orte: ['kuehlkreis'], ziel: 'Flick die gerissene Kühlleitung der Lumen', knopf: 'Leitung abdichten', halten: 8, danach: { funk: [['lotse', 'Kühlkreis 2 hält wieder Druck. Für wie lange, möchte ich lieber nicht ausrechnen.']], neu: [['kriecher', 4, 'brut3', 'jagt']], gib: { munition: 24 } } },
    { art: 'nutze', orte: ['pumpe'], ziel: 'Starte die Treibstoffpumpe', knopf: 'Pumpe anlassen', halten: 4 },
    { art: 'halte', sekunden: 120, alle: 30, ziel: 'Verteidige die Lumen, bis sie betankt ist', wellen: [[['kriecher', 4, 'brut2', 'jagt']], [['jaeger', 1, 'brut3', 'jagt']], [['kriecher', 5, 'brut4', 'jagt']], [['jaeger', 1, 'brut2', 'jagt'], ['kriecher', 2, 'brut3', 'jagt']]], danach: { gib: { munition: 48, granaten: 2 } } },
    { art: 'nutze', orte: ['funk'], ziel: 'Schalte Kajas Stimme ab', knopf: 'Funk abschalten', halten: 6, danach: { funk: [['lotse', 'Sprachzugang für Kaja Voss gelöscht. Es tut mir leid.']] } },
    { art: 'szene', id: 's10_chor' },
    { art: 'kampf', ziel: 'Besiege die Brutmutter', wellen: [[['brutmutter', 1, 'brut1', 'jagt']]], danach: { gib: { munition: 24 } } },
    { art: 'nutze', orte: ['tor'], ziel: 'Kurble das verklemmte Außentor hoch', knopf: 'Tor kurbeln', halten: 9, danach: { funk: [['lotse', 'Tor offen. Draußen brennt schon die Luft.']], neu: [['kriecher', 3, 'brut4', 'jagt']] } },
    { art: 'nutze', orte: ['klammer1', 'klammer2'], frist: 150, ziel: 'Löse die Halteklammern der Lumen', knopf: 'Klammer lösen', halten: 3, je: [
      { neu: [['kriecher', 4, 'brut2', 'jagt']], funk: [['lotse', 'Eine Klammer noch. Die Außenhaut glüht schon.']] },
      { neu: [['kriecher', 3, 'brut3', 'jagt']], funk: [['lotse', 'Frei. Edda ist an Bord. Jetzt du.']] } ] },
    { art: 'geh', ort: 'lumen', frist: 60, ziel: 'Lauf zur Lumen' },
    { art: 'szene', id: 's11_flucht' },
  ] },

  // ========== Teil 2: Nyx IV ==========
  { id: 'aufschlag', teil: 2, titel: 'Aufschlag', raum: 'absturz', ort: 'Nyx IV, Absturzstelle', kaelte: 170, waerme: ['edda', 'triebwerk'], funde: [
    { ort: 'bug', knopf: 'Handschuhfach öffnen', gib: { munition: 12, bolzen: 4 } },
  ], ereignisse: [
    { ort: 'triebwerk', weite: 6, funk: [['lotse', 'Das ist mein linkes Triebwerk. Es liegt da hinten. Ich möchte nicht darüber reden.']] },
    { ort: 'aussicht', weite: 12, ab: 7, neu: [['laeufer', 1, 'brut4', 'lauert']] },
  ], schritte: [
    { art: 'szene', id: 's13_notlandung' },
    { art: 'funk', zeilen: [['lotse', 'Hülle offen, Funk tot, Außentemperatur minus sechzig. Bleib nie lange weg von warmen Stellen.'], ['edda', 'MEIN BEIN IST GEBROCHEN. SCHAU NICHT SO. HOL DEN SENDER.']] },
    { art: 'nutze', orte: ['heck', 'vorrat'], ziel: 'Such im Wrack nach Verbandszeug und Decken', knopf: 'Trümmer wegräumen', halten: 5, je: [
      { funk: [['lotse', 'Die Tür zum Laderaum steht offen. Von innen aufgedrückt.']] },
      { gib: { munition: 12 }, funk: [['lotse', 'Verbandszeug. Und eine Dose Erdbeeren, leer. Edda hat nachgesehen.']] } ] },
    { art: 'nutze', orte: ['edda'], ziel: 'Schiene Eddas Bein', knopf: 'Bein schienen', halten: 6, danach: { funk: [['edda', 'DANKE. NIMM DIE ZWEITE TAFEL MIT. WAS ICH HIER SCHREIBE, SIEHST DU DORT.']] } },
    { art: 'nutze', orte: ['bolzen'], ziel: 'Hol den Bolzenwerfer aus der Werkzeugkiste', knopf: 'Bolzenwerfer nehmen', halten: 2, danach: { gib: { waffe: 'bolzen', bolzen: 8 }, funk: [['lotse', 'Damit hast du sonst Anker in Schiffswände geschossen. Die Bolzen kannst du wieder einsammeln.']] } },
    { art: 'geh', ort: 'aussicht', weite: 5, ziel: 'Sieh dich auf dem Grat um' },
    { art: 'kampf', ziel: 'Etwas kreist um dich', wellen: [[['laeufer', 1, 'brut1', 'jagt']], [['laeufer', 2, 'brut3', 'jagt']]], danach: { gib: { bolzen: 4 }, funk: [['lotse', 'Sie geben keinen Laut von sich. Sie haben Wärmeaugen. Leise sein nützt hier nichts, geh aus ihrer Sicht.']] } },
    { art: 'bringe', orte: ['notsender', 'triebwerk'], zu: 'bug', ziel: 'Bring Notsender und Energiezelle zum Bug', knopf: 'Ausbauen', knopfZu: 'Anschließen', halten: 4, je: [
      { neu: [['laeufer', 2, 'brut2', 'jagt']], gib: { bolzen: 4 } },
      { neu: [['laeufer', 2, 'brut4', 'jagt'], ['laeufer', 1, 'brut1', 'jagt']], gib: { munition: 12, bolzen: 4 } } ] },
    { art: 'halte', sekunden: 120, alle: 35, ziel: 'Beschütze den Sender, bis der Notruf durch ist', wellen: [[['laeufer', 2, 'brut1', 'jagt']], [['laeufer', 3, 'brut3', 'jagt']], [['laeufer', 3, 'brut2', 'jagt']]], danach: { log: 'l_notruf', gib: { bolzen: 4 } } },
    { art: 'szene', id: 's14_himmel' },
    { art: 'funk', zeilen: [['lotse', 'Die Halden kommt, aber sie kann nicht landen. Über uns liegt ein Quarantäneschild. Fünf Werke halten ihn, und solange er steht, kommt hier nichts herunter und nichts hinauf.'], ['edda', 'IM WELTRAUMHAFEN STEHT EINE FÄHRE. SCHALTE DIE WERKE AUS. ICH BLEIBE BEI LOTSE.']] },
    { art: 'ausgang', ziel: 'Brich auf, hinaus in die Eiswelt' },
  ] },

  HUB,

  { id: 'schlucht', teil: 2, titel: 'Die Schlucht', raum: 'schlucht', ort: 'Eisschlucht vor Nyx-1', kaelte: 160, waerme: ['sonde'], funde: [
    { ort: 'seil', knopf: 'Rucksack durchsuchen', gib: { bolzen: 4, munition: 12 } },
  ], ereignisse: [
    { ort: 'sonde', weite: 9, funk: [['lotse', 'Eine alte Frachtsonde. Ihr Reaktor ist noch warm, da kannst du dich aufwärmen.']] },
    { ort: 'eiswand', weite: 7, bis: 7, funk: [['lotse', 'Hinter dem Eis ist ein Hohlraum. Mit bloßen Händen kommst du da nicht durch.']] },
  ], schritte: [
    { art: 'weg', orte: ['brut1', 'seil'], weite: 4, ziel: 'Folge der Schlucht', je: [ {}, { neu: [['laeufer', 2, 'brut1', 'jagt']], funk: [['lotse', 'Hier ist jemand mit Seil und Haken gegangen. In die andere Richtung.']] } ] },
    { art: 'nutze', orte: ['seil'], ziel: 'Sichere das Seil an der Eiswand', knopf: 'Anker setzen', halten: 5, danach: { neu: [['laeufer', 2, 'brut2', 'jagt']] } },
    { art: 'geh', ort: 'bruecke', ziel: 'Überquere die Eisbrücke', danach: { funk: [['lotse', 'Geh langsam. Nicht wegen der Tiere. Wegen der Brücke.']], neu: [['speier', 1, 'brut3', 'jagt']] } },
    { art: 'kampf', ziel: 'Such Deckung, es spuckt', wellen: [[['speier', 1, 'brut2', 'jagt']], [['speier', 1, 'brut3', 'jagt'], ['laeufer', 2, 'brut1', 'jagt']]], danach: { gib: { bolzen: 6, munition: 12 }, funk: [['lotse', 'Der leuchtende Sack am Hals. Ziel darauf.']] } },
    { art: 'nutze', orte: ['sonde'], ziel: 'Öffne die abgestürzte Frachtsonde', knopf: 'Klappe aufhebeln', halten: 6, danach: { neu: [['laeufer', 3, 'brut4', 'jagt']], gib: { bolzen: 4 } } },
    { art: 'nutze', orte: ['brenner'], ziel: 'Nimm den Schneidbrenner aus der Sonde', knopf: 'Schneidbrenner nehmen', halten: 2, danach: { gib: { waffe: 'brenner', gas: 60 }, funk: [['lotse', 'Vorsicht, das ist Werkzeug. Allerdings werden sie das Feuer ansehen und nicht dich.']] } },
    { art: 'kampf', ziel: 'Halt das Rudel mit Feuer auf Abstand', wellen: [[['laeufer', 3, 'brut1', 'jagt']], [['laeufer', 4, 'brut3', 'jagt']], [['speier', 1, 'brut4', 'jagt'], ['laeufer', 2, 'brut2', 'jagt']]], danach: { gib: { gas: 50, bolzen: 4 } } },
    { art: 'schmelze', ort: 'eiswand', ziel: 'Brenn dir einen Weg durch die Eiswand', knopf: 'Eis schmelzen', halten: 8, danach: { gib: { gas: 40 }, neu: [['speier', 2, 'brut4', 'jagt']] } },
    { art: 'kampf', ziel: 'Schlag dich durch', wellen: [[['speier', 1, 'brut3', 'jagt'], ['laeufer', 2, 'brut4', 'jagt']], [['laeufer', 3, 'brut2', 'jagt']]], danach: { gib: { bolzen: 6, gas: 30 }, funk: [['falk', 'Wer auch immer da brennt: Ich sehe dich. Komm zum Turm, da ist Licht.'], ['lotse', 'Den Satz habe ich in keiner Aufnahme.']] } },
    { art: 'ausgang', ziel: 'Geh auf das Licht des Bohrturms zu' },
  ] },

  { id: 'lager', teil: 2, titel: 'Nyx-1', raum: 'lager', licht: .3, ort: 'Bohrlager Nyx-1', kaelte: 180, waerme: ['falk', 'heizung', 'generator', 'wohnmodul', 'labor', 'werkstatt'], funde: [
    { ort: 'werkstatt', knopf: 'Werkzeugschrank öffnen', gib: { bolzen: 8, gas: 40 } },
    { ort: 'logbuch3', knopf: 'Aufnahme abspielen', log: 'f_mirna', gib: { munition: 24 } },
  ], ereignisse: [
    { ort: 'bohrturm', weite: 7, funk: [['falk', 'Geh weg vom Turm. Bitte. Da ist meine Frau drin.']] },
  ], schritte: [
    { art: 'funk', zeilen: [['falk', 'Bleib auf Fels und Blech. Im Schnee wohnt einer, der hat etwas gegen Schritte.']] },
    { art: 'nutze', orte: ['generator'], ziel: 'Starte den Generator des Lagers', knopf: 'Anlassen', halten: 6, danach: { licht: 1, neu: [['graeber', 1, 'brut1', 'jagt']], funk: [['falk', 'Licht! Und der im Schnee hat dich bemerkt.']] } },
    { art: 'kampf', ziel: 'Lock den Gräber aus dem Schnee', wellen: [[['graeber', 1, 'brut2', 'jagt']]], danach: { gib: { bolzen: 6, munition: 12 } } },
    { art: 'nutze', orte: ['wohnmodul', 'labor'], ziel: 'Such die sechs Bewohner', knopf: 'Durchsuchen', halten: 4, je: [
      { log: 'f_sechs', neu: [['laeufer', 3, 'brut3', 'jagt']] },
      { log: 'f_antenne', gib: { gas: 40 } } ] },
    { art: 'geh', ort: 'falk', ziel: 'Geh zur verriegelten Tür' },
    { art: 'funk', zeilen: [['falk', 'Stehen bleiben. Hier hat schon einmal jemand mit einer bekannten Stimme geklopft.'], ['falk', 'Sag etwas, das ich noch nie gehört habe.']] },
    { art: 'wahl', ziel: 'Falk hält eine Harpune durch den Türspalt. Was sagst du?', optionen: [
      { text: '„Hier Okoye. Bitte öffnen.“', funk: [['falk', 'Falsche Antwort. Ganz falsche Antwort.']], neu: [['laeufer', 2, 'brut1', 'jagt']] },
      { text: '„Ist da jemand?“', funk: [['falk', 'Das hat das letzte auch gefragt.']], neu: [['laeufer', 2, 'brut4', 'jagt']] },
      { text: '„Deine Heizung klappert im Dreivierteltakt.“', richtig: true } ] },
    { art: 'szene', id: 's15_falk' },
    { art: 'nutze', orte: ['heizung'], ziel: 'Bring Kajas Heizung wieder in Gang', knopf: 'Nachziehen', halten: 6, danach: { funk: [['falk', 'Da steht ihr Name drauf. Prüfer: K. Voss. Sie hat gepfiffen beim Schrauben. Das war das letzte Mal, dass hier jemand gepfiffen hat.']] } },
    { art: 'funk', zeilen: [['falk', 'Zum Hafen willst du? Die Fähre fliegt nicht. Okoye hat ihr Navigationsmodul heraufgeholt, in ihren Tresor.'], ['falk', 'Und ihr habt den Tresor jetzt vom Himmel geworfen. Genau auf ein Schildwerk. Man muss auch Glück haben.']] },
    { art: 'nutze', orte: ['logbuch1', 'logbuch2'], ziel: 'Lies Falks Karten der Umgebung', knopf: 'Lesen', halten: 2, je: [{ log: 'f_ladungen' }, { gib: { bolzen: 6, gas: 40, munition: 24 } }] },
    { art: 'nutze', orte: ['raupe'], ziel: 'Mach die Schneeraupe flott', knopf: 'Motor enteisen', halten: 7, danach: { neu: [['laeufer', 3, 'brut2', 'jagt'], ['graeber', 1, 'brut3', 'jagt']], funk: [['falk', 'Motor läuft! Sie sehen die Wärme. Alle sehen die Wärme!']] } },
    { art: 'halte', sekunden: 150, alle: 35, ziel: 'Verteidige die Raupe, bis der Motor warm ist', wellen: [[['laeufer', 3, 'brut1', 'jagt']], [['speier', 2, 'brut4', 'jagt']], [['laeufer', 3, 'brut3', 'jagt'], ['graeber', 1, 'brut2', 'jagt']], [['laeufer', 3, 'brut4', 'jagt'], ['speier', 1, 'brut1', 'jagt']]], danach: { gib: { bolzen: 8, gas: 50, munition: 12, granaten: 2 }, funk: [['falk', 'Steig ein. Die Raupe läuft! Ich fahre voraus zum Wrack und warte dort. Hinein gehe ich nicht, da reden zu viele.']] } },
    { art: 'ausgang', ziel: 'Geh durch das Tor hinaus aufs Eis' },
  ] },

  { id: 'wrack', teil: 2, titel: 'Was vom Himmel fiel', raum: 'wrack', licht: .4, ort: 'Wrack der Erebos', kaelte: 200, waerme: ['beet', 'zelle1'], funde: [
    { ort: 'kabine', knopf: 'Band umdrehen', log: 'k_letzte', gib: { bolzen: 4 } },
  ], ereignisse: [
    { ort: 'beet', weite: 5, funk: [['echo', ['Sei leise und warte']]], neu: [['kriecher', 2, 'brut2', 'lauert']] },
    { ort: 'zelle3', weite: 5, funk: [['okoye', 'Einunddreißig. Zweiunddreißig. Dreiunddreißig.']] },
  ], schritte: [
    { art: 'funk', zeilen: [['falk', 'Ich höre hier draußen Leute reden. Es sind keine Leute, oder?'], ['lotse', 'Jona, was hier überlebt hat, ist blind und hört wieder. Alte Regeln. Geh leise.']] },
    { art: 'nutze', orte: ['zelle1'], ziel: 'Zieh die erste Energiezelle, sie versorgt das Schildwerk unter dir', knopf: 'Zelle ausbauen', halten: 4, start: { neu: [['jaeger', 1, 'brut3', 'streift']] }, danach: { gib: { bolzen: 4 }, neu: [['kriecher', 3, 'brut1', 'lauert']] } },
    { art: 'geh', ort: 'kabine', ziel: 'Folge dem gekippten Gang der Quartiere' },
    { art: 'szene', id: 's16_wrack' },
    { art: 'kampf', ziel: 'Es wohnt noch hier', wellen: [[['kriecher', 4, 'brut1', 'jagt']], [['jaeger', 1, 'brut3', 'jagt'], ['kriecher', 2, 'brut2', 'jagt']]], danach: { gib: { bolzen: 6, gas: 30, munition: 24 } } },
    { art: 'nutze', orte: ['zelle2', 'zelle3'], ziel: 'Zieh die beiden anderen Energiezellen, dann ist das Schildwerk tot', knopf: 'Zelle ausbauen', halten: 5, je: [
      { neu: [['jaeger', 1, 'brut4', 'streift']], gib: { gas: 30 } },
      { neu: [['kriecher', 5, 'brut2', 'jagt']], gib: { munition: 24, bolzen: 4 } } ] },
    { art: 'nutze', orte: ['beet'], ziel: 'Brenn aus, was in den Gärten noch lebt', knopf: 'Ausbrennen', halten: 7, danach: { neu: [['kriecher', 4, 'brut3', 'jagt'], ['jaeger', 1, 'brut1', 'jagt']], funk: [['edda', 'HIER STANDEN MEINE ERDBEEREN.']], gib: { gas: 40 } } },
    { art: 'nutze', orte: ['navigation'], ziel: 'Hol das Navigationsmodul aus Okoyes aufgeplatztem Tresor', knopf: 'Modul herausziehen', halten: 6, danach: { funk: [['okoye', 'Freigabe Okoye. Bitte öffnen.']], neu: [['jaeger', 1, 'brut4', 'jagt']] } },
    { art: 'halte', sekunden: 120, alle: 28, ziel: 'Halte durch, bis Falk mit der Raupe da ist', wellen: [[['kriecher', 4, 'brut2', 'jagt']], [['jaeger', 1, 'brut1', 'jagt']], [['kriecher', 5, 'brut3', 'jagt']], [['jaeger', 2, 'brut4', 'jagt']]], danach: { gib: { bolzen: 6, gas: 40, munition: 24, granaten: 1 }, funk: [['falk', 'Ich hupe jetzt. Wenn ich hupe, rennst du.']] } },
    { art: 'funk', zeilen: [['lotse', 'Jona? Mir geht der Strom aus. Und Edda ist eben an mir vorbeigegangen. Zweimal.']] },
    { art: 'ausgang', ziel: 'Lauf zur Raupe' },
  ] },

  { id: 'passagier', teil: 2, titel: 'Der blinde Passagier', raum: 'absturz', variante: 'nacht', licht: .35, ort: 'Absturzstelle bei Nacht', kaelte: 130, waerme: ['edda', 'heck'], ereignisse: [
    { ort: 'heck', weite: 6, bis: 2, funk: [['echo', ['Jona', 'Komm einfach durch']]] },
    { ort: 'vorrat', weite: 5, funk: [['lotse', 'Etwas hat im Laderaum geschlafen. Seit Erebos. Es hat sich zugedeckt.']] },
  ], schritte: [
    { art: 'geh', ort: 'edda', ziel: 'Sieh nach Edda', danach: { funk: [['lotse', 'Hier hat sie gesessen. Die Decke ist noch warm.']], neu: [['laeufer', 2, 'brut3', 'jagt']] } },
    { art: 'nutze', orte: ['vorrat', 'triebwerk', 'aussicht'], ziel: 'Folge den Schleifspuren im Schnee', knopf: 'Spur ansehen', halten: 3, je: [
      { funk: [['edda', 'NICHT RUFEN. ES RUFT AUCH.']] },
      { neu: [['laeufer', 3, 'brut1', 'jagt']], gib: { bolzen: 4 } },
      { neu: [['speier', 1, 'brut2', 'jagt']], gib: { gas: 30 } } ] },
    { art: 'wahl', ziel: 'Aus dem Wrack ruft eine Frau deinen Namen. Im Schnee steht frisch geschrieben: DAS BIN ICH NICHT. Wem folgst du?', optionen: [
      { text: 'Der Stimme aus dem Wrack', funk: [['echo', ['Komm', 'Ich fang dich.']], ['lotse', 'Edda spricht nicht, Jona.']], neu: [['jaeger', 1, 'brut4', 'jagt']] },
      { text: 'Der Schrift im Schnee', richtig: true, funk: [['edda', 'GUT. ICH BIN UNTER DEM BUG, AN DER KLAPPE ZUM LADERAUM.']] } ] },
    { art: 'geh', ort: 'bug', ziel: 'Geh zu Edda unter den Bug' },
    { art: 'szene', id: 's17_passagier' },
    { art: 'kampf', ziel: 'Vertreib den blinden Passagier', wellen: [[['jaeger', 1, 'brut1', 'jagt']], [['jaeger', 1, 'brut4', 'jagt'], ['laeufer', 2, 'brut2', 'jagt']]], danach: { gib: { bolzen: 6, munition: 24 }, funk: [['edda', 'EINER FEHLT NOCH. ER IST DEM LICHT NACH, RICHTUNG LAGER.']] } },
    { art: 'nutze', orte: ['lotsenkern'], ziel: 'Bau Lotses Kern aus', knopf: 'Kern lösen', halten: 8, danach: { funk: [['lotse', 'Wenn ich gleich kurz still bin, ist das kein schlechtes Zeichen. Es ist nur …'], ['falk', 'Dein Schiff hat mitten im Satz aufgehört. Das macht mich nervös.']], neu: [['laeufer', 3, 'brut3', 'jagt']] } },
    { art: 'halte', sekunden: 100, alle: 30, ziel: 'Deck Edda, bis Falk sie auf die Raupe gehoben hat', wellen: [[['laeufer', 3, 'brut1', 'jagt']], [['speier', 1, 'brut2', 'jagt'], ['laeufer', 2, 'brut4', 'jagt']], [['laeufer', 4, 'brut3', 'jagt']]], danach: { gib: { bolzen: 6, gas: 40 }, funk: [['falk', 'Sie wiegt ja gar nichts. Festhalten, Frau Doktor.']] } },
    { art: 'ausgang', ziel: 'Steig auf die Raupe' },
  ] },

  { id: 'sturm', teil: 2, titel: 'Sturm', raum: 'lager', variante: 'sturm', ort: 'Bohrlager Nyx-1 im Sturm', kaelte: 120, waerme: ['falk', 'heizung', 'generator', 'wohnmodul', 'labor', 'werkstatt'], funde: [
    { ort: 'wohnmodul', knopf: 'Vorratskiste öffnen', gib: { bolzen: 8, munition: 24, granaten: 2 } },
  ], ereignisse: [
    { ort: 'werkstatt', weite: 6, ab: 2, neu: [['koloss', 1, 'brut4', 'zieht']], funk: [['falk', 'Nicht bewegen. Der Große zieht vorbei. Er flieht, und ich will gar nicht wissen, wovor.']] },
  ], schritte: [
    { art: 'funk', zeilen: [['falk', 'Edda liegt am Ofen. Sie hat mir einen Zettel geschrieben: Bohnen gern, Reden nein.'], ['edda', 'ES IST AUFGEWACHT. ES SPEIST DAS SCHILDWERK. SOLANGE DER KERN LEBT, DARF NICHTS STARTEN.']] },
    { art: 'nutze', orte: ['logbuch3', 'labor'], ziel: 'Finde heraus, wie Mirna den Kern verbrennen wollte', knopf: 'Mirnas Notizen suchen', halten: 4, je: [{ gib: { gas: 40 } }, { log: 'm_probe', neu: [['laeufer', 3, 'brut2', 'jagt']] }] },
    { art: 'nutze', orte: ['schall'], ziel: 'Nimm das Echolot aus der Werkstatt', knopf: 'Schallwerfer nehmen', halten: 3, danach: { gib: { waffe: 'schall', zellen: 4 }, funk: [['falk', 'Damit hat Mirna durchs Eis gehört. Es brüllt einmal, danach ist alles taub. Und dann kommt alles.']] } },
    { art: 'folge', orte: ['generator', 'werkstatt', 'bohrturm'], ziel: 'Leg Strom auf den Bohrturm: Generator, Werkstatt, Turm', knopf: 'Umlegen', halten: 4, falsch: [['falk', 'Falsche Reihenfolge, jetzt ist die Sicherung raus. Erst Generator, dann Werkstatt, dann Turm.']], je: [
      { neu: [['graeber', 1, 'brut1', 'jagt']] },
      { neu: [['laeufer', 4, 'brut3', 'jagt']], gib: { bolzen: 6, zellen: 1 } },
      { neu: [['speier', 2, 'brut2', 'jagt']], gib: { gas: 40 } } ] },
    { art: 'halte', sekunden: 200, alle: 32, ziel: 'Halte das Lager, bis der Korb oben ist', wellen: [[['laeufer', 4, 'brut1', 'jagt']], [['graeber', 1, 'brut3', 'jagt'], ['speier', 1, 'brut2', 'jagt']], [['laeufer', 4, 'brut4', 'jagt']], [['speier', 2, 'brut1', 'jagt'], ['laeufer', 2, 'brut3', 'jagt']], [['graeber', 1, 'brut2', 'jagt'], ['laeufer', 3, 'brut4', 'jagt']], [['laeufer', 4, 'brut2', 'jagt']]], danach: { gib: { bolzen: 8, gas: 60, zellen: 2, munition: 24, granaten: 2 } } },
    { art: 'geh', ort: 'bohrturm', ziel: 'Geh zu Falk an die Winde' },
    { art: 'szene', id: 's18_falks_ende' },
    { art: 'nutze', orte: ['falk'], ziel: 'Sag Edda, was passiert ist', knopf: 'Hinsetzen', halten: 4, danach: { funk: [['edda', 'ICH HABE ES GESEHEN. NIMM KAJAS REKORDER MIT.'], ['edda', 'ICH BRINGE LOTSE MIT DER RAUPE ZUM HAFEN. DAS SCHAFFE ICH AUF EINEM BEIN.']] } },
    { art: 'ausgang', ziel: 'Steig am Bohrturm in den Korb' },
  ] },

  { id: 'tiefe', teil: 2, titel: 'Die Stimme darunter', raum: 'hoehle', ort: 'Unter dem Bohrloch', funde: [
    { ort: 'probe', knopf: 'Mirnas Tasche öffnen', gib: { bolzen: 8, gas: 60, zellen: 2, granaten: 2 } },
  ], ereignisse: [
    { ort: 'nest1', weite: 7, funk: [['falkecho', ['Kaffee ist alle.', 'Setz dich trotzdem.']]] },
    { ort: 'nest3', weite: 7, funk: [['falkecho', ['Komm zum Turm, da ist Licht.']], ['echo', ['Da unten ist es dunkel.']]] },
    { ort: 'kern', weite: 9, ab: 5, funk: [['falkecho', ['Mirna?']], ['falkecho', ['Mirna?']]] },
  ], schritte: [
    { art: 'funk', zeilen: [['edda', 'ICH BIN UNTERWEGS. WENN FALK MIT DIR SPRICHT, IST ER ES NICHT.']] },
    { art: 'weg', orte: ['probe', 'nest1'], weite: 4, ziel: 'Folge den Lampen der Bohrmannschaft', je: [{ neu: [['kriecher', 3, 'brut1', 'lauert']] }, { neu: [['jaeger', 1, 'brut2', 'streift']] }] },
    { art: 'nutze', orte: ['nest1', 'nest2', 'nest3'], ziel: 'Verbrenn die Nester, die den Kern bewachen', knopf: 'Nest anzünden', halten: 6, je: [
      { neu: [['kriecher', 5, 'brut3', 'jagt']], gib: { gas: 40, munition: 24 } },
      { neu: [['speier', 2, 'brut1', 'jagt'], ['kriecher', 2, 'brut4', 'jagt']], gib: { bolzen: 6, zellen: 1 } },
      { neu: [['jaeger', 2, 'brut2', 'jagt']], gib: { gas: 40, munition: 24, granaten: 1 } } ] },
    { art: 'kampf', ziel: 'Es ruft alles zusammen, was es hat', wellen: [[['kriecher', 5, 'brut1', 'jagt']], [['jaeger', 1, 'brut3', 'jagt'], ['speier', 1, 'brut4', 'jagt']], [['jaeger', 2, 'brut2', 'jagt'], ['kriecher', 3, 'brut1', 'jagt']]], danach: { gib: { bolzen: 8, gas: 60, zellen: 2, munition: 24 } } },
    { art: 'folge', orte: ['nest2', 'nest1', 'nest3'], ziel: 'Flick Mirnas Zündleitung vom mittleren Nest nach außen: 2, 1, 3', knopf: 'Leitung verbinden', halten: 5, falsch: [['edda', 'KEIN STROM. FANG BEIM MITTLEREN NEST AN.']], je: [
      { neu: [['kriecher', 4, 'brut4', 'jagt']] }, { neu: [['jaeger', 1, 'brut1', 'jagt']], gib: { bolzen: 4, gas: 30 } }, { funk: [['falkecho', ['Geh weg vom Turm.', 'Bitte.']], ['edda', 'ES HAT ANGST.']] } ] },
    { art: 'geh', ort: 'kern', weite: 4, ziel: 'Geh zum Kern' },
    { art: 'wahl', ziel: 'Es hört nur zu, wenn es etwas Neues bekommt. Was spielst du ihm vor?', optionen: [
      { text: 'Okoyes Durchsage', funk: [['chor', 'Alle auf ihre Stationen.'], ['edda', 'DAS KENNT ES SCHON.']], neu: [['kriecher', 3, 'brut2', 'jagt']] },
      { text: 'Eddas Gießlied', funk: [['edda', 'NEIN. DAS HAT ES VON MIR GELERNT.']], neu: [['kriecher', 3, 'brut3', 'jagt']] },
      { text: 'Kajas Band vom Baumhaus', richtig: true, funk: [['edda', 'DAS IST ALLES, WAS DU VON IHR HAST.']] } ] },
    { art: 'nutze', orte: ['rekorder'], ziel: 'Lass Kajas Rekorder am Kern zurück', knopf: 'Rekorder abstellen', halten: 6 },
    { art: 'szene', id: 's19_kern' },
    { art: 'geh', ort: 'ausgang', weite: 3, frist: 90, zuspaet: 'Das Feuer war schneller als du.', ziel: 'Lauf zum Korb', start: { neu: [['speier', 1, 'brut3', 'jagt']], funk: [['edda', 'KEINE STIMMEN MEHR AM FUNK. KEINE EINZIGE. LAUF!']] } },
    { art: 'ausgang', ziel: 'Fahr hinauf' },
  ] },

  ...KAPITEL_WELT,

  { id: 'heim', teil: 2, titel: 'Nach Hause', raum: 'hafen', ort: 'Weltraumhafen Nyx', kaelte: 260, waerme: ['schiff', 'tank', 'kiste'], funde: [
    { ort: 'kiste', knopf: 'Notvorrat nehmen', griff: 'klappe', gib: { bolzen: 10, gas: 80, zellen: 3, munition: 36, granaten: 3, kerne: 60, spulen: 4 } },
  ], ereignisse: [
    { ort: 'turm', weite: 8, funk: [['lotse', 'Der Tower meldet: Ankunft Flug Nyx 7, verspätet. Seit neun Wochen verspätet.']] },
  ], schritte: [
    { art: 'funk', zeilen: [['lotse', 'Ich bin schon da. Edda hat mich in die Fähre eingebaut. Ich habe jetzt Flügel. Endlich.'], ['lotse', 'Die Halden ist über uns. Wir haben ein Startfenster, danach eine sehr lange Nacht.']] },
    { art: 'nutze', orte: ['hallentor'], ziel: 'Öffne das Tor der Schiffshalle', knopf: 'Tor aufkurbeln', griff: 'kurbel', halten: 6, danach: { neu: [['laeufer', 3, 'brut4', 'jagt']], funk: [['lotse', 'Da bin ich. Bitte beachte die Flügel.']] } },
    { art: 'nutze', orte: ['schiff'], ziel: 'Setz das Navigationsmodul in die Fähre ein', knopf: 'Modul einsetzen', griff: 'einsetzen', halten: 5, danach: { funk: [['lotse', 'Ah. Jetzt weiß ich wieder, wo oben ist.']], neu: [['laeufer', 2, 'brut1', 'jagt']] } },
    { art: 'nutze', orte: ['tank'], ziel: 'Tau die Tankleitung auf', knopf: 'Leitung auftauen', griff: 'rad', halten: 7, danach: { neu: [['laeufer', 3, 'brut1', 'jagt'], ['graeber', 1, 'brut2', 'jagt']] } },
    { art: 'nutze', orte: ['energie1', 'energie2', 'energie3'], ziel: 'Setz die drei Energiezellen ein', knopf: 'Zelle einsetzen', griff: 'einsetzen', halten: 5, je: [
      { neu: [['laeufer', 2, 'brut3', 'jagt']], gib: { bolzen: 6, munition: 24 } },
      { neu: [['speier', 1, 'brut4', 'jagt'], ['laeufer', 1, 'brut1', 'jagt']], gib: { gas: 50, munition: 24 } },
      { neu: [['laeufer', 2, 'brut2', 'jagt'], ['graeber', 1, 'brut3', 'jagt']], gib: { bolzen: 6, zellen: 2, kerne: 30 } } ] },
    { art: 'halte', sekunden: 180, alle: 36, ziel: 'Beschütze die Fähre, bis sie betankt ist', wellen: [[['laeufer', 2, 'brut1', 'jagt']], [['speier', 1, 'brut3', 'jagt'], ['laeufer', 1, 'brut4', 'jagt']], [['laeufer', 2, 'brut4', 'jagt'], ['graeber', 1, 'brut2', 'jagt']], [['speier', 1, 'brut1', 'jagt'], ['laeufer', 2, 'brut3', 'jagt']], [['laeufer', 4, 'brut2', 'jagt']]], danach: { gib: { bolzen: 8, gas: 60, zellen: 2, munition: 36, granaten: 2, kerne: 40, spulen: 3 }, funk: [['lotse', 'Betankt. Merkwürdig. Die Tiere laufen weg. Alle auf einmal.']] } },
    { art: 'nutze', orte: ['funk'], ziel: 'Ruf die Halden', knopf: 'Funkpult einschalten', griff: 'schalter', halten: 3, danach: { funk: [['falkecho', ['Kaffee ist alle.', 'Setz dich trotzdem.']], ['falkecho', ['Stehen bleiben.']], ['edda', 'DER KERN IST TOT. ES HAT SICH VORHER EINEN KÖRPER GEHOLT.']] } },
    { art: 'wahl', ziel: 'Falks Stimme bittet darum, die Fähre zu öffnen. Was tust du?', optionen: [
      { text: 'Die Fähre öffnen, vielleicht lebt er', funk: [['falkecho', ['Setz dich trotzdem.']], ['lotse', 'Das hat er schon einmal gesagt. Die Tür bleibt zu.']], neu: [['laeufer', 2, 'brut1', 'jagt']] },
      { text: 'Die Fähre verriegeln', richtig: true, funk: [['lotse', 'Verriegelt. Es tut mir leid um ihn. Ich mochte seine Bohnen.']] } ] },
    { art: 'szene', id: 's20_koloss' },
    { art: 'kampf', ziel: 'Besiege den Koloss', start: { gib: { bolzen: 8, zellen: 3, gas: 60, munition: 36, granaten: 2, kerne: 60, spulen: 4 }, funk: [['edda', 'DREI KERNE, OBEN AUF DEM RÜCKEN. LASS IHN GEGEN DEN FELS RENNEN, DANN KLAPPT DER PANZER AUF.']] }, wellen: [[['koloss_befallen', 1, 'brut1', 'jagt']]], danach: { gib: { bolzen: 6, gas: 40 }, funk: [['edda', 'JETZT IST ES STILL.']] } },
    { art: 'nutze', orte: ['energie2', 'funk'], frist: 180, zuspaet: 'Die Halden ist vorbeigezogen.', ziel: 'Gib den Start frei', knopf: 'Startfreigabe', griff: 'schalter', halten: 5, je: [
      { funk: [['lotse', 'Zündung vorbereitet. Drei Minuten im Fenster, dann ist die Halden vorbei.']] }, { funk: [['lotse', 'Alles bereit. Es fehlt nur noch einer.']] } ] },
    { art: 'geh', ort: 'schiff', frist: 90, zuspaet: 'Die Halden ist vorbeigezogen.', ziel: 'Steig in die Fähre' },
    { art: 'szene', id: 's21_ende' },
  ] },
];
