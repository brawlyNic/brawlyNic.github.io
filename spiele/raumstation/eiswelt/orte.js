// Orte der offenen Eiswelt in Metern. x und z laufen von 0 bis UMFANG und fangen dann wieder von vorn an.
export const UMFANG = 12288;

/** platz: Halbmesser der ebenen Fläche, dreh: Grad, tuer: Innenraum, der hier betreten wird, name und kurz stehen auf Karte und Kompass */
export const ORTE = {
  absturz: { x: 6144, z: 6144, platz: 26, dreh: 0, name: 'Absturzstelle', kurz: 'Lumen' },
  werkstatt: { x: 6392, z: 5968, platz: 24, dreh: 215, name: 'Werkstatt Talstation', kurz: 'Werkstatt' },
  nyx1: { x: 5640, z: 5700, platz: 42, dreh: 60, name: 'Bohrlager Nyx-1', kurz: 'Nyx-1' },
  kraftwerk: { x: 7480, z: 5010, platz: 46, dreh: 200, name: 'Erdwärmewerk', kurz: 'Kraftwerk' },
  mine: { x: 4720, z: 6990, platz: 34, dreh: 40, name: 'Mine Tiefenrausch', kurz: 'Mine' },
  bunker: { x: 5310, z: 8480, platz: 26, dreh: 170, name: 'Waffenlager der Wache', kurz: 'Waffenlager' },
  wrack: { x: 8250, z: 7380, platz: 44, dreh: 290, name: 'Schildwerk unter dem Wrack', kurz: 'Wrack' },
  sternwarte: { x: 6900, z: 2640, platz: 36, dreh: 180, name: 'Sternwarte Nordkamm', kurz: 'Sternwarte' },
  depot: { x: 8610, z: 3960, platz: 32, dreh: 250, name: 'Fahrzeughalle Süd', kurz: 'Fahrzeughalle' },
  hafen: { x: 10240, z: 9600, platz: 95, dreh: 310, name: 'Weltraumhafen Nyx', kurz: 'Hafen' },
};

/** Pisten mit Wegstangen. Zahlenpaare sind Zwischenpunkte. Die Meridianpiste führt einmal um den ganzen Planeten */
export const PISTEN = [
  ['absturz', [6270, 6030], 'werkstatt'], ['absturz', [5980, 5960], [5800, 5890], 'nyx1'], ['nyx1', [5400, 6050], [5080, 6500], [4980, 6800], 'mine'],
  ['werkstatt', [6700, 5700], [7000, 5300], [7300, 5230], 'kraftwerk'], ['kraftwerk', [7900, 4700], [8250, 4300], 'depot'], ['mine', [4650, 7500], [4950, 8000], 'bunker'],
  ['absturz', [6700, 6350], [7300, 6900], [7900, 7150], 'wrack'], ['wrack', [8900, 7900], [9500, 8500], [9900, 9200], 'hafen'],
  ['kraftwerk', [7350, 4300], [7000, 3600], [7050, 3000], 'sternwarte'], ['sternwarte', [6700, 1900], [6300, 900], [6050, 0], [5900, -1200], [5500, -2500], [5250, -3300], [5310, 8480 - UMFANG]],
  ['depot', [9300, 4100], [10400, 3500], [11500, 3900], [12700, 4400], [14000, 5000], [15600, 5600], [17000, 5500], [5640 + UMFANG, 5700]],
];
