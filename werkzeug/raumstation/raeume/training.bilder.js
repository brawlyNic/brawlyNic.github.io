// Aufkleber und Schirme des Trainingsraums. Läuft in aufkleber.html, benutzt dessen Helfer txt, abrieb, kopf und Z.
const nummer = n => (g, b, h) => { txt(g, n, b / 2, h / 2 + 5, 92, DUNKEL, 'center'); abrieb(g, b, h, 20); };
const meter = n => (g, b, h) => { txt(g, n + ' m', b / 2, h / 2 + 3, 62, HELL, 'center'); abrieb(g, b, h, 60); };
const platz = (zahl, name, zusatz) => (g, b, h) => {
  g.fillStyle = ORANGE; g.fillRect(0, 0, 104, h); txt(g, zahl, 52, h / 2 + 6, 112, HELL, 'center');
  txt(g, name, 124, 48, 58, DUNKEL); txt(g, zusatz, 125, 95, 30, DUNKEL); abrieb(g, b, h, 50);
};
Object.assign(K, {
  schuss(g) {                      // Einschläge: dunkler Krater, blanker Rand
    for (let i = 0; i < 26; i++) {
      const a = Z(0, 6.28), d = Math.pow(R(), .7) * 210, x = 256 + Math.cos(a) * d, y = 256 + Math.sin(a) * d, r = Z(3.5, 7);
      const q = g.createRadialGradient(x, y, r * .5, x, y, r * 4); q.addColorStop(0, 'rgba(10,9,8,.55)'); q.addColorStop(1, 'rgba(10,9,8,0)'); g.fillStyle = q; g.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
      g.fillStyle = '#b5b9b8'; g.beginPath(); for (let k = 0; k < 11; k++) { const w = k / 11 * 6.283, s = r * Z(1.05, 1.6); g.lineTo(x + Math.cos(w) * s, y + Math.sin(w) * s); } g.fill();
      g.fillStyle = '#0a0909'; g.beginPath(); g.arc(x, y, r * .9, 0, 7); g.fill();
    }
  },
  start(g, b, h) {
    g.translate(256, 256); g.strokeStyle = HELL; g.lineWidth = 12; g.beginPath(); g.arc(0, 0, 236, 0, 7); g.stroke();
    g.lineWidth = 26; g.strokeStyle = ORANGE; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0, 0, 208, i * 1.5708 + .35, i * 1.5708 + 1.22); g.stroke(); }
    txt(g, 'START', 0, 8, 128, HELL, 'center'); g.fillStyle = HELL; g.beginPath(); g.moveTo(0, -128); g.lineTo(34, -82); g.lineTo(-34, -82); g.fill();
    g.translate(-256, -256); abrieb(g, b, h, 420);
  },
  t01(g, b, h) { g.fillStyle = ORANGE; g.fillRect(8, 14, 30, h - 28); txt(g, 'TRAINING', 60, 92, 132, DUNKEL); txt(g, 'Deck 2, Raum 01', 62, 196, 62, DUNKEL); abrieb(g, b, h, 120); },
  lumen(g, b, h) {                 // Zeichen: Lichtkegel über einem Rumpf
    g.fillStyle = ORANGE; g.beginPath(); g.arc(128, 128, 104, Math.PI, 0); g.fill(); g.fillStyle = DUNKEL; g.beginPath(); g.moveTo(24, 142); g.lineTo(232, 142); g.lineTo(178, 206); g.lineTo(78, 206); g.fill();
    g.globalCompositeOperation = 'destination-out'; g.lineWidth = 9; for (const x of [-52, 0, 52]) { g.beginPath(); g.moveTo(128 + x * .3, 134); g.lineTo(128 + x * 1.5, 16); g.stroke(); } g.globalCompositeOperation = 'source-over';
    txt(g, 'LUMEN', 276, 104, 176, DUNKEL); txt(g, 'Bergungsschiff', 282, 212, 62, DUNKEL); g.fillStyle = ORANGE; g.fillRect(700, 24, 10, 206); txt(g, 'BS 47', 738, 86, 100, DUNKEL); txt(g, 'Heimathafen Triton', 740, 180, 44, DUNKEL); abrieb(g, b, h, 200);
  },
  platz1: platz('1', 'PISTOLE', 'Lauf zeigt zur Bahn'), platz2: platz('2', 'GRANATEN', 'Nur in die Grube'),
  pfeil(g, b, h) { g.fillStyle = HELL; for (const y of [18, 62]) { g.beginPath(); g.moveTo(64, y); g.lineTo(114, y + 40); g.lineTo(114, y + 62 - 16); g.lineTo(64, y + 24); g.lineTo(14, y + 46); g.lineTo(14, y + 40); g.fill(); } abrieb(g, b, h, 60); },
  ausgang(g, b, h) { g.fillStyle = ORANGE; g.fillRect(0, 0, 90, h); g.fillStyle = HELL; g.beginPath(); g.moveTo(45, 24); g.lineTo(76, 70); g.lineTo(56, 70); g.lineTo(56, 104); g.lineTo(34, 104); g.lineTo(34, 70); g.lineTo(14, 70); g.fill(); txt(g, 'SCHLEUSE', 116, h / 2 + 7, 112, HELL); abrieb(g, b, h, 90); },
  halt(g, b, h) { txt(g, 'HALT', 14, h / 2 + 5, 100, DUNKEL); g.fillStyle = ORANGE; g.fillRect(212, 14, 8, 100); txt(g, 'Schießbahn', 238, 42, 52, DUNKEL); txt(g, 'Tor öffnet nach der Übung', 239, 92, 25, DUNKEL); abrieb(g, b, h, 80); },
  leitstand(g, b, h) { txt(g, 'BORDRECHNER LOTSE', b / 2, h / 2 + 3, 56, HELL, 'center'); abrieb(g, b, h, 50); },
  fracht(g, b, h) { txt(g, 'LUMEN 08', 10, 28, 38, DUNKEL); g.fillStyle = DUNKEL; for (let x = 10; x < 180; x += Z(3, 8)) g.fillRect(x, 54, Z(1, 4), 32); abrieb(g, b, h, 20); },
  strich(g, b, h) { g.fillStyle = HELL; g.fillRect(0, 0, b, h); abrieb(g, b, h, 40); },
  nummer1: nummer('1'), nummer2: nummer('2'), nummer3: nummer('3'), nummer4: nummer('4'), meter4: meter(4), meter6: meter(6), meter8: meter(8),
});
Object.assign(S, {
  anflug(g) {
    kopf(g, 'ANFLUG', C, 'NYX IV'); const q = g.createRadialGradient(470, 190, 20, 430, 220, 150); q.addColorStop(0, '#0b3a4c'); q.addColorStop(1, '#2f8fae'); g.fillStyle = q; g.beginPath(); g.arc(440, 226, 118, 0, 7); g.fill();
    g.strokeStyle = C; g.lineWidth = 2.5; g.setLineDash([9, 8]); g.beginPath(); g.moveTo(30, 218); g.quadraticCurveTo(190, 208, 306, 104); g.stroke(); g.setLineDash([]);
    g.fillStyle = W; g.beginPath(); g.moveTo(24, 206); g.lineTo(52, 217); g.lineTo(24, 228); g.fill(); g.strokeStyle = ROT; g.lineWidth = 3; g.strokeRect(294, 80, 34, 34); g.fillStyle = ROT; g.fillRect(307, 93, 8, 8); txt(g, 'EREBOS', 340, 92, 26, W); txt(g, 'keine Antwort', 340, 116, 20, '#ffb39c');
    txt(g, 'Ankunft', 18, 74, 24, C); txt(g, '40 min', 18, 112, 46, W);
  },
  auftrag(g) {
    kopf(g, 'EINSATZ', A, 'LUMEN'); [['Ziel', 'Orbitalstation Erebos'], ['Besatzung', '41 Personen'], ['Letzter Funk', 'vor 2 Tagen'], ['Auftrag', 'Suchen und bergen']].forEach(([a, b], i) => { const y = 72 + i * 44; txt(g, a, 16, y, 26, A); txt(g, b, 178, y, 30, i === 2 ? '#ffb39c' : W); g.fillStyle = A; g.globalAlpha = .18; g.fillRect(14, y + 20, 484, 1.5); g.globalAlpha = 1; });
  },
});
