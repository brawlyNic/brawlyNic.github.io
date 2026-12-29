// Die offene Eiswelt als Daten: Einsätze, Logbücher und Kapitel der Gebäude. Gehört zu geschichte.js, dort werden sie eingereiht.
// Fünf Schildwerke halten den Quarantäneschild. Erst wenn alle aus sind, kann das Schiff im Weltraumhafen starten.

/** art: 'haupt' | 'neben' | 'flucht'. ort: Gebäude (eiswelt/orte.js), an dessen Tür der Einsatz beginnt. kapitel: laufen hintereinander, danach steht man wieder draußen.
 *  braucht: Einsätze, die vorher fertig sein müssen. werk: Schildwerk, das danach aus ist. gibt: Fahrzeug, das danach draußen bereitsteht. zurueck: anderer Ort, an dem man danach steht */
export const EINSAETZE = [
  { id: 'bohrlager', art: 'haupt', ort: 'nyx1', name: 'Der Mann mit den Bohnen', satz: 'In Nyx-1 brennt noch Licht. Das Tor ist zugeschneit, der Weg hinein führt durch die Schlucht dahinter.', tuer: 'In die Schlucht absteigen', kapitel: ['schlucht', 'lager'] },
  { id: 'wrack', art: 'haupt', ort: 'wrack', name: 'Was vom Himmel fiel', satz: 'Ein Stück Erebos liegt auf einem Schildwerk und versorgt es mit Strom. Drei Energiezellen, und Okoyes Tresor.', tuer: 'Ins Wrack klettern', kapitel: ['wrack', 'passagier'], braucht: ['bohrlager'], werk: 'wrack', zurueck: 'nyx1' },
  { id: 'kern', art: 'haupt', ort: 'nyx1', name: 'Die Stimme darunter', satz: 'Unter dem Bohrturm speist etwas Lebendiges das Schildwerk von Nyx-1.', tuer: 'Zu Falk ins Lager', kapitel: ['sturm', 'tiefe'], braucht: ['wrack'], werk: 'nyx1' },
  { id: 'mine', art: 'haupt', ort: 'mine', name: 'Stollen 4', satz: 'Eine verlassene Mine. Aus einem Stollen, den nie jemand gegraben hat, kommt Strom.', tuer: 'In die Mine gehen', kapitel: ['mine'], werk: 'mine' },
  { id: 'kraftwerk', art: 'haupt', ort: 'kraftwerk', name: 'Unter Druck', satz: 'Das Erdwärmewerk läuft seit Wochen ohne Menschen. Bring es dazu, sich selbst zu überlasten.', tuer: 'Ins Kraftwerk gehen', kapitel: ['kraftwerk'], werk: 'kraftwerk' },
  { id: 'sternwarte', art: 'haupt', ort: 'sternwarte', name: 'Das falsche Licht', satz: 'Die Sternwarte bündelt Licht auf ihren Schildkern. Mit dem großen Teleskop könnte man ihn verbrennen.', tuer: 'In die Sternwarte gehen', kapitel: ['sternwarte'], werk: 'sternwarte' },
  { id: 'werkstatt', art: 'neben', ort: 'werkstatt', name: 'Zwei Räder', satz: 'In der Talstation steht ein Motorrad. Jemand hat es liebevoll zerlegt und nicht mehr zusammengebaut.', tuer: 'In die Werkstatt gehen', kapitel: ['werkstatt'], gibt: 'motorrad' },
  { id: 'depot', art: 'neben', ort: 'depot', name: 'Vier Räder', satz: 'In der Fahrzeughalle Süd steht ein Jeep hinter einem Container.', tuer: 'In die Fahrzeughalle gehen', kapitel: ['depot'], gibt: 'jeep' },
  { id: 'bunker', art: 'neben', ort: 'bunker', name: 'Drei Marken', satz: 'Die Wache hat ihre besten Waffen in einen Tresor gesperrt und die Marken dazu verloren.', tuer: 'Ins Waffenlager gehen', kapitel: ['bunker'] },
  { id: 'hafen', art: 'flucht', ort: 'hafen', name: 'Nach Hause', satz: 'Der Schild ist aus. Im Weltraumhafen steht noch ein Schiff.', tuer: 'Auf das Landefeld gehen', kapitel: ['heim'], braucht: ['wrack', 'kern', 'mine', 'kraftwerk', 'sternwarte'] },
];
export const WERKE = EINSAETZE.filter(e => e.werk).map(e => e.werk);

export const LOGS_WELT = {
  b_stollen: { wer: 'brandl', tag: 196, titel: 'Schichtbuch, Brandl', text: [
    'Schichtbuch, Brandl. Wir haben drei Stollen. Eins, zwei, drei. Ich kann zählen, ich war dabei.',
    'Seit Montag klopft es aus Stollen 4. Wir haben nie einen Stollen 4 gegraben.',
    'Yusuf hat zurückgeklopft. Das hätte er lassen sollen.'] },
  b_ladung: { wer: 'brandl', tag: 201, titel: 'Letzte Schicht', text: [
    'Ich habe den Zugang verschüttet. Mit Absicht, falls das jemand für einen Unfall hält.',
    'Der Schild hängt mit drin, die Halden Company hat das Werk einfach in den neuen Stollen gestellt. War ja schon ein Loch da.',
    'Drei Ladungen liegen noch in der Sprengkammer. Wer sie benutzt, muss danach schneller sein als ich.'] },
  k_werk: { wer: 'okoye', tag: 213, titel: 'Der Schild', text: [
    'An alle Werke. Ich habe den Quarantäneschild eingeschaltet. Nichts landet mehr auf Nyx, und nichts startet.',
    'Fünf Werke halten ihn. Fällt eines aus, übernehmen die anderen. Man müsste schon alle fünf zerstören.',
    'Ich hoffe, dass niemand einen guten Grund dafür findet. Und wenn doch, dann hoffe ich, dass er recht hat.'] },
  k_ventile: { wer: 'kaja', tag: 172, titel: 'Zettel im Kraftwerk', text: [
    'Kaja Voss, zu Besuch im Kraftwerk. Wer immer hier die Ventile beschriftet hat, war betrunken.',
    'Zum Abschalten immer zuerst Blau, dann Rot, zuletzt Gelb. Andersherum fliegt euch der Kessel um die Ohren.',
    'Das ist keine Redensart. Schaut euch das Dach an.'] },
  a_sterne: { wer: 'ada', tag: 199, titel: 'Beobachtungsbuch', text: [
    'Ada Lindqvist, Sternwarte Nordkamm. Heute Nacht fehlen drei Sterne. Sie stehen auf der Karte, aber nicht am Himmel.',
    'Ich habe die Linse geputzt. Dann habe ich begriffen, dass sich etwas davor bewegt. Nicht am Himmel. Auf der Kuppel.'] },
  a_spiegel: { wer: 'ada', tag: 211, titel: 'Drei Spiegel', text: [
    'Das Teleskop sammelt genug Licht, um ein Loch in Stahl zu brennen. Ich habe es mit meiner Kaffeetasse bewiesen.',
    'Drei Spiegel lenken den Strahl. Stehen sie richtig, trifft er den Schildkern genau in die Mitte.',
    'Okoye sagt, ich soll die Spiegel verstellen, damit niemand auf dumme Ideen kommt. Also gut. Jetzt sind sie verstellt.'] },
  m_motorrad: { wer: 'kaja', tag: 173, titel: 'An den Nächsten', text: [
    'Das Motorrad in der Talstation gehört jetzt mir. Falk weiß noch nichts davon.',
    'Es fehlen nur Zündkerze, Reifen und Sprit. Also alles.',
    'Wenn man es immer geradeaus laufen lässt, ist man in zehn Minuten einmal um den ganzen Planeten. Ich schwöre, Jona, das machen wir.'] },
  w_marken: { wer: 'brandl', tag: 202, titel: 'Übergabe der Wache', text: [
    'Die Wache hat ihre schweren Waffen weggesperrt. Drei Leute, drei Marken, nur zusammen geht der Tresor auf.',
    'Gute Regel. Schlecht ist nur, dass die drei nicht mehr miteinander reden. Oder nur noch das, was andere gesagt haben.'] },
};

export const HUB = { id: 'welt', teil: 2, titel: 'Die Eiswelt', raum: 'welt', ort: 'Nyx IV', hub: true, schritte: [{ art: 'frei' }] };
// Was Lotse und Edda sagen, wenn man nach einem Einsatz wieder hinausgeht
export const DANACH = {
  start: [['lotse', 'Ich markiere dir die fünf Werke. Du erkennst sie an der Lichtsäule, sie sind nicht sehr bescheiden.'], ['lotse', 'Such dir zuerst ein Fahrzeug. In der Talstation gleich hier steht eines. Zu Fuß ist dieser Planet eine schlechte Idee.']],
  bohrlager: [['falk', 'Ich fahre mit der Raupe voraus zum Wrack. Komm nach, wenn du so weit bist. Ich habe es nicht eilig, ich habe Bohnen.']],
  wrack: [['falk', 'Ich habe Edda am Ofen. Und der Himmel hat kurz geflackert. Das warst du, oder?'], ['edda', 'KOMM HEREIN, WENN DU KANNST. ES GEHT UM DAS BOHRLOCH.']],
  kern: [['edda', 'ER HAT GEWUSST, WAS ER TUT.'], ['lotse', 'Nyx-1 ist aus dem Netz. Ich habe eine Gedenkminute eingelegt. Bei mir dauert die eine Tausendstelsekunde, aber ich habe es ernst gemeint.']],
  mine: [['lotse', 'Die Mine liefert keinen Strom mehr. Das Klopfen hat auch aufgehört. Mir gefällt nur eines davon.']],
  kraftwerk: [['lotse', 'Das war ein Kraftwerk. Ich schreibe es in die Vergangenheitsform.']],
  sternwarte: [['lotse', 'Der Strahl war von hier aus zu sehen. Ich fand ihn schön. Bitte sag das nicht weiter.']],
  werkstatt: [['lotse', 'Kaja hat ausgerechnet, dass man damit in zehn Minuten um den Planeten fährt. Immer geradeaus. Ich habe nachgerechnet. Sie hat recht.']],
  depot: [['lotse', 'Vier Räder, ein Dach und eine Heizung. Das ist fast ein Raumschiff.']],
  bunker: [['lotse', 'Zwei Waffen, die niemand je benutzen wollte. Ich hoffe, du findest sie auch unangenehm.']],
};
// nach dem wievielten zerstörten Werk
export const WERKFUNK = [null,
  [['lotse', 'Eines von fünf Werken ist aus. Die anderen halten den Schild noch, aber er hat jetzt Löcher.']],
  [['lotse', 'Zwei Werke aus. Ich höre zum ersten Mal wieder Rauschen von draußen.']],
  [['lotse', 'Drei von fünf. Die Tiere sind unruhig. Sie sehen das Licht auch schwächer werden.']],
  [['lotse', 'Noch eines. Der Schild flackert wie eine kaputte Lampe.']],
  [['lotse', 'Der Schild ist aus. Jona, der Himmel ist wieder offen.'], ['halden', 'Hier Halden. Wir sehen Sie. Landen können wir nicht, aber im alten Weltraumhafen steht laut Liste noch eine Fähre.'], ['edda', 'GEHEN WIR NACH HAUSE.']]];

export const KAPITEL_WELT = [
  { id: 'mine', teil: 2, titel: 'Stollen 4', raum: 'mine', licht: .25, ort: 'Mine Tiefenrausch', funde: [
    { ort: 'wagen', knopf: 'Lore durchsuchen', gib: { munition: 24, bolzen: 4 } },
  ], ereignisse: [
    { ort: 'klopfen', weite: 5, bis: 5, funk: [['lotse', 'Hörst du das? Dreimal kurz. Hinter dem Geröll klopft jemand.'], ['lotse', 'Es antwortet auf deine Schritte.']] },
    { ort: 'vorrat1', weite: 6, neu: [['kriecher', 2, 'brut1', 'lauert']] },
  ], schritte: [
    { art: 'funk', zeilen: [['lotse', 'Dreißig Leute haben hier gearbeitet. Im Schichtbuch steht: alle ausgefahren. Draußen stand aber kein einziger Stiefel.']] },
    { art: 'nutze', orte: ['generator'], ziel: 'Bring Licht in die Grube', knopf: 'Generator anwerfen', griff: 'kurbel', halten: 5, danach: { licht: 1, neu: [['kriecher', 2, 'brut2', 'lauert']] } },
    { art: 'nutze', orte: ['tafel'], ziel: 'Lies das Schichtbuch an der Grubentafel', knopf: 'Lesen', griff: 'lesen', halten: 2, danach: { log: 'b_stollen' } },
    { art: 'nutze', orte: ['vorrat1', 'vorrat2', 'vorrat3'], ziel: 'Hol drei Sprengladungen aus der Sprengkammer im Westen', knopf: 'Ladung nehmen', griff: 'nehmen', halten: 2, je: [
      { log: 'b_ladung' }, { neu: [['kriecher', 3, 'brut1', 'jagt']], gib: { munition: 12 } }, { neu: [['jaeger', 1, 'brut2', 'streift']] } ] },
    { art: 'kampf', ziel: 'Du bist nicht allein im Stollen', wellen: [[['kriecher', 3, 'brut1', 'jagt']], [['jaeger', 1, 'brut2', 'jagt'], ['kriecher', 2, 'brut1', 'jagt']]], danach: { gib: { munition: 24, bolzen: 6, gas: 30 } } },
    { art: 'nutze', orte: ['geroell'], ziel: 'Bring die Ladungen am Geröll an', knopf: 'Ladungen anbringen', griff: 'einsetzen', halten: 7, danach: { funk: [['lotse', 'Jetzt klopft es nicht mehr. Jetzt wartet es.']] } },
    { art: 'nutze', orte: ['zuender'], ziel: 'Geh zurück zum Zünder und spreng den Weg frei', knopf: 'Zündhebel drücken', griff: 'hebel', halten: 3, danach: { neu: [['kriecher', 4, 'brut3', 'jagt']], funk: [['chor', 'Ist da jemand?'], ['lotse', 'Das waren sehr viele Leute auf einmal.']] } },
    { art: 'kampf', ziel: 'Halt sie im Durchgang auf', wellen: [[['kriecher', 4, 'brut3', 'jagt']], [['jaeger', 1, 'brut4', 'jagt'], ['kriecher', 3, 'brut3', 'jagt']], [['jaeger', 2, 'brut4', 'jagt']]], danach: { gib: { munition: 24, bolzen: 6, gas: 40, granaten: 1 } } },
    { art: 'geh', ort: 'stollen4', weite: 3, ziel: 'Geh in den Stollen, den niemand gegraben hat', danach: { log: 'k_werk' } },
    { art: 'nutze', orte: ['klemme1', 'klemme2', 'klemme3'], ziel: 'Löse die drei Klemmen am Schildkern', knopf: 'Klemme lösen', griff: 'hebel', halten: 5, je: [
      { neu: [['kriecher', 3, 'brut3', 'jagt']] }, { neu: [['jaeger', 1, 'brut4', 'jagt']], gib: { bolzen: 4, munition: 12 } }, { funk: [['lotse', 'Er überlädt! Zurück! Zurück ist hier ungefähr überall!']] } ] },
    { art: 'geh', ort: 'halle', weite: 4, frist: 75, zuspaet: 'Der Stollen ist über dir eingestürzt.', ziel: 'Raus aus Stollen 4', start: { neu: [['kriecher', 3, 'brut4', 'jagt']] } },
    { art: 'ausgang', knopf: 'Hinaus aufs Eis', ziel: 'Verlass die Mine' },
  ] },

  { id: 'kraftwerk', teil: 2, titel: 'Unter Druck', raum: 'kraftwerk', licht: .35, ort: 'Erdwärmewerk', funde: [
    { ort: 'kammer', knopf: 'Spind öffnen', griff: 'klappe', gib: { munition: 24, granaten: 1, gas: 30 } },
  ], ereignisse: [
    { ort: 'pult', weite: 4, bis: 3, funk: [['lotse', 'Auf dem Schirm steht: Schichtleiter bitte melden. Seit einundvierzig Tagen.']] },
  ], schritte: [
    { art: 'funk', zeilen: [['lotse', 'Das Werk zapft die Hitze unter dem Eis an. Es läuft tadellos. Das ist unser Problem.']] },
    { art: 'nutze', orte: ['sicherung'], ziel: 'Schalte das Hallenlicht ein', knopf: 'Hebel umlegen', griff: 'hebel', halten: 2, danach: { licht: 1, neu: [['kriecher', 3, 'brut3', 'lauert']] } },
    { art: 'nutze', orte: ['zettel'], ziel: 'Such an der Pinnwand nach der Reihenfolge der Ventile', knopf: 'Zettel lesen', griff: 'lesen', halten: 2, danach: { log: 'k_ventile' } },
    { art: 'folge', orte: ['ventil3', 'ventil1', 'ventil2'], ziel: 'Schließ die Kühlventile in Kajas Reihenfolge', knopf: 'Ventil zudrehen', griff: 'rad', halten: 5, falsch: [['lotse', 'Das war falsch, sie sind alle wieder aufgesprungen. Blau, Rot, Gelb.']], je: [
      { neu: [['kriecher', 3, 'brut2', 'jagt']] }, { neu: [['jaeger', 1, 'brut1', 'jagt']], gib: { munition: 12, bolzen: 4 } }, { funk: [['lotse', 'Die Kühlung ist zu. Jetzt wird den Turbinen warm.']] } ] },
    { art: 'kampf', ziel: 'Der Lärm hat sie geweckt', wellen: [[['kriecher', 4, 'brut1', 'jagt']], [['jaeger', 1, 'brut4', 'jagt'], ['kriecher', 2, 'brut2', 'jagt']]], danach: { gib: { munition: 24, bolzen: 6, gas: 30 } } },
    { art: 'nutze', orte: ['regler1', 'regler2', 'regler3'], ziel: 'Dreh die drei Turbinen auf', knopf: 'Regler aufdrehen', griff: 'rad', halten: 5, je: [
      { neu: [['kriecher', 3, 'brut3', 'jagt']], gib: { munition: 12 } }, { neu: [['jaeger', 1, 'brut2', 'jagt']], gib: { bolzen: 4 } }, { funk: [['lotse', 'Hundertvierzig Prozent. Ab hier gibt es keine Anleitung mehr.']] } ] },
    { art: 'nutze', orte: ['pult'], ziel: 'Leite die ganze Last auf den Schildkern', knopf: 'Last umleiten', griff: 'tippen', halten: 6, danach: { neu: [['jaeger', 1, 'brut1', 'jagt'], ['kriecher', 2, 'brut4', 'jagt']] } },
    { art: 'halte', sekunden: 90, alle: 28, ziel: 'Halte durch, bis der Druck hoch genug ist', wellen: [[['kriecher', 4, 'brut3', 'jagt']], [['jaeger', 1, 'brut2', 'jagt'], ['kriecher', 2, 'brut1', 'jagt']], [['jaeger', 2, 'brut4', 'jagt']]], danach: { gib: { munition: 24, bolzen: 8, gas: 40, granaten: 1 }, funk: [['lotse', 'Jetzt! Die Klemmen sind weich wie Butter. Sehr heiße Butter.']] } },
    { art: 'nutze', orte: ['klemme1', 'klemme2', 'klemme3'], ziel: 'Löse die drei Klemmen am Schildkern', knopf: 'Klemme lösen', griff: 'hebel', halten: 4, je: [
      { neu: [['kriecher', 3, 'brut2', 'jagt']] }, { neu: [['kriecher', 3, 'brut1', 'jagt']], gib: { munition: 12 } }, { funk: [['lotse', 'Kern überlädt. Kaja hatte recht mit dem Dach.']] } ] },
    { art: 'geh', ort: 'ausgang', weite: 3, frist: 60, zuspaet: 'Der Kessel ist dir um die Ohren geflogen.', ziel: 'Lauf zum Ausgang' },
    { art: 'ausgang', knopf: 'Hinaus aufs Eis', ziel: 'Verlass das Kraftwerk' },
  ] },

  { id: 'sternwarte', teil: 2, titel: 'Das falsche Licht', raum: 'sternwarte', licht: .4, ort: 'Sternwarte Nordkamm', funde: [
    { ort: 'buch3', knopf: 'Hinter die Bücher greifen', griff: 'suchen', gib: { munition: 24, bolzen: 6 } },
  ], ereignisse: [
    { ort: 'karte', weite: 3, bis: 4, funk: [['lotse', 'Jemand hat die Sterne auf der Karte durchgestrichen. Einen nach dem anderen, mit Datum.']] },
  ], schritte: [
    { art: 'funk', zeilen: [['lotse', 'Hier hat eine einzige Person gearbeitet. Es stehen zwei benutzte Tassen auf dem Tisch.']] },
    { art: 'nutze', orte: ['sicherung'], ziel: 'Gib der Kuppel Strom', knopf: 'Hebel umlegen', griff: 'hebel', halten: 2, danach: { licht: 1, neu: [['kriecher', 2, 'brut1', 'lauert']] } },
    { art: 'nutze', orte: ['buch1', 'buch2'], ziel: 'Such in den Regalen nach Adas Aufzeichnungen', knopf: 'Regal durchsuchen', griff: 'suchen', halten: 4, je: [{ log: 'a_sterne', neu: [['jaeger', 1, 'brut2', 'streift']] }, { log: 'a_spiegel' }] },
    { art: 'kampf', ziel: 'Es kommt von der Kuppel herunter', wellen: [[['kriecher', 4, 'brut1', 'jagt']], [['jaeger', 1, 'brut3', 'jagt'], ['kriecher', 2, 'brut4', 'jagt']]], danach: { gib: { munition: 24, bolzen: 6, gas: 30 } } },
    { art: 'peile', ort: 'funk', richtung: [.6, -2.2, 2.4], halten: 3, ziel: 'Peil am Funkpult die drei fehlenden Sterne an', je: [{ funk: [['lotse', 'Stern eins. Er ist noch da, er wird nur verdeckt.']] }, { neu: [['kriecher', 3, 'brut2', 'jagt']] }, { funk: [['lotse', 'Alle drei. Jetzt weiß das Teleskop, wo Licht herkommt.']] }] },
    { art: 'nutze', orte: ['spiegel1', 'spiegel2', 'spiegel3'], ziel: 'Stell die drei Spiegel wieder richtig', knopf: 'Spiegel drehen', griff: 'schieben', halten: 5, je: [
      { neu: [['kriecher', 3, 'brut3', 'jagt']] }, { neu: [['jaeger', 1, 'brut4', 'jagt']], gib: { munition: 12, bolzen: 4 } }, { funk: [['lotse', 'Der Weg zum Kern ist frei. Stell dich bitte nirgends dazwischen.']] } ] },
    { art: 'nutze', orte: ['fernrohr'], ziel: 'Schwenk das Teleskop auf den Schildkern', knopf: 'Teleskop schwenken', griff: 'tippen', halten: 6, danach: { neu: [['jaeger', 1, 'brut1', 'jagt'], ['kriecher', 2, 'brut3', 'jagt']] } },
    { art: 'halte', sekunden: 80, alle: 26, ziel: 'Beschütz das Teleskop, bis die Klemmen glühen', wellen: [[['kriecher', 4, 'brut2', 'jagt']], [['jaeger', 1, 'brut4', 'jagt'], ['kriecher', 2, 'brut1', 'jagt']], [['jaeger', 2, 'brut3', 'jagt']]], danach: { gib: { munition: 24, bolzen: 6, gas: 40, granaten: 1 } } },
    { art: 'nutze', orte: ['klemme1', 'klemme2', 'klemme3'], ziel: 'Löse die drei Klemmen am Schildkern', knopf: 'Klemme lösen', griff: 'hebel', halten: 4, je: [
      { neu: [['kriecher', 3, 'brut2', 'jagt']] }, { neu: [['kriecher', 3, 'brut4', 'jagt']], gib: { munition: 12 } }, { funk: [['lotse', 'Lauf. Das ist jetzt der hellste Stern im Raum.']] } ] },
    { art: 'geh', ort: 'ausgang', weite: 3, frist: 50, zuspaet: 'Das Licht hat dich eingeholt.', ziel: 'Lauf zum Ausgang' },
    { art: 'ausgang', knopf: 'Hinaus aufs Eis', ziel: 'Verlass die Sternwarte' },
  ] },

  { id: 'werkstatt', teil: 2, titel: 'Zwei Räder', raum: 'werkstatt', licht: .3, ort: 'Werkstatt Talstation', funde: [], ereignisse: [], schritte: [
    { art: 'nutze', orte: ['sicherung'], ziel: 'Leg den Notstrom um', knopf: 'Hebel umlegen', griff: 'hebel', halten: 2, danach: { licht: 1, log: 'm_motorrad' } },
    { art: 'nutze', orte: ['schublade'], ziel: 'Such im Werkzeugwagen nach einer Zündkerze', knopf: 'Schublade durchsuchen', griff: 'schublade', halten: 4, danach: { gib: { munition: 12 }, funk: [['lotse', 'Zündkerze, gebraucht. Kaja hat ein Herz darauf gemalt. Vermutlich für das Motorrad.']] } },
    { art: 'nutze', orte: ['regal', 'kanister'], ziel: 'Hol einen Reifen aus dem Regal und den Benzinkanister', knopf: 'Nehmen', griff: 'nehmen', halten: 3, je: [
      { neu: [['laeufer', 2, 'brut1', 'jagt']] }, { funk: [['lotse', 'Sie sind durch das Rolltor gekommen. Es hatte wohl eine Lücke.']], neu: [['laeufer', 2, 'brut2', 'jagt']] } ] },
    { art: 'kampf', ziel: 'Verteidige die Werkstatt', wellen: [[['laeufer', 2, 'brut4', 'jagt']], [['laeufer', 3, 'brut1', 'jagt']]], danach: { gib: { munition: 24, bolzen: 6 } } },
    { art: 'nutze', orte: ['motorrad'], ziel: 'Bau das Motorrad zusammen', knopf: 'Schrauben', griff: 'kurbel', halten: 8, danach: { funk: [['lotse', 'Der Motor läuft. Die Tiere draußen wissen das jetzt auch.']] } },
    { art: 'ausgang', knopf: 'Motorrad hinausschieben', ziel: 'Schieb das Motorrad hinaus' },
  ] },

  { id: 'depot', teil: 2, titel: 'Vier Räder', raum: 'depot', licht: .3, ort: 'Fahrzeughalle Süd', funde: [
    { ort: 'schublade', knopf: 'Schublade durchsuchen', griff: 'schublade', gib: { munition: 24, granaten: 1 } },
  ], ereignisse: [
    { ort: 'rad', weite: 5, bis: 3, neu: [['kriecher', 2, 'brut1', 'lauert']] },
  ], schritte: [
    { art: 'nutze', orte: ['sicherung'], ziel: 'Schalte den Strom der Halle ein', knopf: 'Hebel umlegen', griff: 'hebel', halten: 2, danach: { licht: 1, funk: [['lotse', 'Drei Planen, drei Fahrzeuge. Zwei davon sind nur noch Planen.']] } },
    { art: 'nutze', orte: ['batterie', 'rad'], ziel: 'Such eine Batterie und ein Ersatzrad', knopf: 'Nehmen', griff: 'nehmen', halten: 3, je: [
      { neu: [['kriecher', 3, 'brut2', 'jagt']], gib: { munition: 12 } }, { neu: [['jaeger', 1, 'brut1', 'jagt']], gib: { bolzen: 4 } } ] },
    { art: 'nutze', orte: ['kranpult'], ziel: 'Heb den Container mit dem Kran weg', knopf: 'Kran steuern', griff: 'hebel', halten: 8, danach: { neu: [['kriecher', 3, 'brut3', 'jagt']], funk: [['lotse', 'Laut. Sehr laut. Ich glaube, das war für niemanden eine Überraschung.']] } },
    { art: 'halte', sekunden: 60, alle: 22, ziel: 'Halte die Halle', wellen: [[['kriecher', 3, 'brut4', 'jagt']], [['jaeger', 1, 'brut1', 'jagt'], ['kriecher', 2, 'brut3', 'jagt']], [['kriecher', 4, 'brut2', 'jagt']]], danach: { gib: { munition: 24, bolzen: 6, gas: 30 } } },
    { art: 'nutze', orte: ['jeep'], ziel: 'Mach den Jeep startklar', knopf: 'Batterie einbauen', griff: 'einsetzen', halten: 7, danach: { funk: [['lotse', 'Der Jeep meldet sich mit: Bitte anschnallen. Endlich jemand mit Manieren.']] } },
    { art: 'ausgang', knopf: 'Mit dem Jeep hinausfahren', ziel: 'Fahr den Jeep hinaus' },
  ] },

  { id: 'bunker', teil: 2, titel: 'Drei Marken', raum: 'bunker', licht: .3, ort: 'Waffenlager der Wache', funde: [
    { ort: 'schublade', knopf: 'Munitionsregal durchsuchen', griff: 'suchen', gib: { munition: 36, granaten: 2 } },
  ], ereignisse: [
    { ort: 'marke3', weite: 3, funk: [['okoye', 'Wache, hier Okoye. Niemand öffnet den Tresor. Ich wiederhole: niemand.']] },
  ], schritte: [
    { art: 'nutze', orte: ['sicherung'], ziel: 'Schalte das Licht im Wachraum ein', knopf: 'Hebel umlegen', griff: 'hebel', halten: 2, danach: { licht: 1, neu: [['kriecher', 2, 'brut1', 'lauert']] } },
    { art: 'nutze', orte: ['pult'], ziel: 'Lies die Übergabe am Wachpult', knopf: 'Lesen', griff: 'lesen', halten: 2, danach: { log: 'w_marken' } },
    { art: 'nutze', orte: ['marke1', 'marke2', 'marke3'], ziel: 'Such die drei Marken der Wache', knopf: 'Marke nehmen', griff: 'nehmen', halten: 2, je: [
      { neu: [['kriecher', 3, 'brut2', 'jagt']] }, { neu: [['jaeger', 1, 'brut1', 'jagt']], gib: { munition: 24 } }, { funk: [['lotse', 'Drei Marken, drei Namen. Ich habe sie mir gemerkt. Das macht sonst keiner mehr.']] } ] },
    { art: 'nutze', orte: ['tresor'], ziel: 'Öffne den Tresor', knopf: 'Marken einstecken', griff: 'einsetzen', halten: 4, danach: { neu: [['jaeger', 1, 'brut3', 'lauert']] } },
    { art: 'nutze', orte: ['vitrine1', 'vitrine2'], ziel: 'Nimm die beiden Waffen aus den Vitrinen', knopf: 'Vitrine öffnen', griff: 'klappe', halten: 3, je: [
      { gib: { waffe: 'salve', kerne: 60 }, neu: [['kriecher', 4, 'brut1', 'jagt']], funk: [['lotse', 'Ein Impulsgewehr. Es schießt sehr oft und fragt sehr selten.']] },
      { gib: { waffe: 'schiene', spulen: 5 }, neu: [['jaeger', 1, 'brut2', 'jagt']], funk: [['lotse', 'Ein Schienengewehr. Es geht durch Panzer. Und durch das dahinter.']] } ] },
    { art: 'kampf', ziel: 'Probier die neuen Waffen aus', wellen: [[['kriecher', 5, 'brut1', 'jagt']], [['jaeger', 2, 'brut2', 'jagt']], [['jaeger', 2, 'brut1', 'jagt'], ['kriecher', 3, 'brut2', 'jagt']]], danach: { gib: { kerne: 60, spulen: 4, munition: 24, granaten: 2 } } },
    { art: 'ausgang', knopf: 'Hinaus aufs Eis', ziel: 'Verlass das Waffenlager' },
  ] },
];
