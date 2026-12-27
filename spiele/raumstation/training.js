// Der Ablauf des Trainings: Übungen, Texte und Anzeigen. Die beweglichen Dinge im Raum (Marken, Ziele, Bildwand) stehen in raeume/training.js.
// Texte: was Lotse sagt (sagt), was zu tun ist (ziel) und womit (taste am Rechner, touch am Handy).

/** Reihenfolge der Übungen. griffe: Bild der Bedienung auf Bildwand und Anzeige, geste: was am Handy vorgemacht wird, knopf: Knopf, der leuchtet */
export const UEBUNGEN = {
  umschauen: { titel: 'Umschauen', ziel: 'Sieh die drei Lichter an', taste: 'Maus bewegen', touch: 'Rechts über den Bildschirm wischen', griffe: ['maus'], geste: 'blick',
    sagt: ['Guten Morgen, Jona. Hier ist Lotse.', 'Noch vierzig Minuten bis Erebos. Wir prüfen, ob du wach bist.', 'Sieh dir die drei Lichter an.'] },
  laufen: { titel: 'Laufen', ziel: 'Lauf von Marke zu Marke', taste: 'Mit W A S D', touch: 'Linken Daumen auflegen und ziehen', griffe: ['wasd'], geste: 'lauf',
    sagt: ['Augen gut. Jetzt die Beine.'] },
  rennen: { titel: 'Rennen', ziel: 'Renn eine Runde auf der dunklen Bahn', taste: 'Umschalt halten und laufen', touch: 'Linken Daumen weit nach außen ziehen', griffe: ['umschalt', 'wasd'], geste: 'rennen',
    sagt: ['Und jetzt schnell.', 'Rennen ist laut. Merk dir das für später.'] },
  terminal: { titel: 'Benutzen', ziel: 'Schalte am Terminal die Schießbahn ein', taste: 'E drücken', touch: 'Knopf unten in der Mitte antippen', griffe: ['e'],
    sagt: ['Die Schießbahn ist aus. Das Terminal steht unter meinem Fenster.'] },
  pistole: { titel: 'Pistole', ziel: 'Nimm die Pistole von Platz 1', taste: 'E drücken', touch: 'Knopf unten in der Mitte antippen', griffe: ['e'],
    sagt: ['Danke. Ich hatte sie eigentlich wegen des Stroms aus.', 'Auf Platz 1 liegt etwas für dich.'] },
  schiessen: { titel: 'Schießen', ziel: 'Triff drei Scheiben', taste: 'Linke Maustaste', touch: 'Feuer antippen, dabei weiter umschauen', griffe: ['mauslinks'], knopf: 'w-feuer', geste: 'blick',
    sagt: ['Lauf nach vorn, Finger lang. Du kennst das.', 'Drei Scheiben.'] },
  zielen: { titel: 'Zielen', ziel: 'Triff beide hinteren Scheiben, während du zielst', taste: 'Rechte Maustaste halten, dann schießen', touch: 'Zielen antippen, dann Feuer', griffe: ['mausrechts', 'mauslinks'], knopf: 'w-zielen',
    sagt: ['Jetzt die hinteren. Zielen macht ruhig.'] },
  nachladen: { titel: 'Nachladen', ziel: 'Lade die Pistole nach', taste: 'R drücken', touch: 'Nachladen antippen', griffe: ['r'], knopf: 'w-laden',
    sagt: ['Zwölf Schuss im Magazin. Lade nach, bevor es leer ist.'] },
  granaten: { titel: 'Granaten', ziel: 'Hol die Granaten von Platz 2', taste: 'E drücken', touch: 'Knopf unten in der Mitte antippen', griffe: ['e'],
    sagt: ['Platz 2. Bitte vorsichtig, ich wohne hier.'] },
  werfen: { titel: 'Werfen', ziel: 'Wirf eine Granate in die Grube', taste: 'G halten, zielen, loslassen', touch: 'Granate halten, zielen, loslassen', griffe: ['g'], knopf: 'w-granate',
    sagt: ['Solange du hältst, siehst du die Flugbahn.', 'In die Grube. Nicht auf mich.'] },
  schleuse: { titel: 'Bereit', ziel: 'Geh durch das Tor zur Schleuse', taste: 'Mit W A S D', touch: 'Linken Daumen auflegen und ziehen', griffe: ['tor'],
    sagt: ['Alle Werte in Ordnung. Die Schleuse ist offen.'] },
};
export const LOB = { rennen: 'Puls hundertvierzig. Bestanden.', schiessen: 'Drei von drei.', zielen: 'Sauber.', werfen: 'Die Grube war ohnehin fällig.' };
export const NACHSCHUB = 'Leer. Ich lege dir etwas nach.';
export const DANEBEN = 'Daneben. Ich habe Ersatz. Noch einmal.';
const REIHE = Object.keys(UEBUNGEN);

const CSS = `
#tr{position:absolute;left:50%;top:max(16px,env(safe-area-inset-top));transform:translate(-50%,-14px);display:flex;align-items:center;gap:16px;max-width:min(620px,calc(100vw - 150px));padding:11px 20px 13px 14px;background:#071017c7;opacity:0;transition:opacity .35s,transform .35s;pointer-events:none;
  clip-path:polygon(0 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%)}
#tr.an{opacity:1;transform:translate(-50%,0)}
#tr canvas{position:static;width:auto;height:58px;flex:none}
#tr b{display:block;font-size:23px;line-height:1.12;font-weight:600;color:#f3f7f6}
#tr span{display:block;font-size:17px;line-height:1.25;color:#9fdcec;margin-top:2px}
#tr i{position:absolute;left:0;bottom:0;height:3px;width:100%;background:#e2682a;transform-origin:0 0;transform:scaleX(0);transition:transform .2s}
#tr.gut{background:#0b2a22d9}#tr.gut i{background:#7dffb0;transform:scaleX(1)}
#tr-hand{position:absolute;width:62px;height:62px;margin:-31px 0 0 -31px;border-radius:50%;border:3px solid #7fe6ff;background:#7fe6ff38;opacity:0;pointer-events:none}
#tr-hand::before{content:"";position:absolute;inset:-34px;border:2px dashed #7fe6ff88;border-radius:50%}
#tr-hand.blick::before{inset:50% auto auto 50%;width:150px;height:0;border:0;border-top:2px dashed #7fe6ff88;border-radius:0;transform:translate(-50%,-50%)}
@media(max-height:460px){#tr{padding:7px 14px 9px 10px;gap:10px}#tr canvas{height:42px}#tr b{font-size:19px}#tr span{font-size:15px}}
@media(max-width:560px){#tr{left:12px;top:calc(max(22px,env(safe-area-inset-top)) + 72px);transform:translate(0,-14px);max-width:calc(100vw - 84px)}#tr.an{transform:none}}
.tr-puls{animation:trpuls 1.1s ease-in-out infinite}
@keyframes trpuls{50%{box-shadow:0 0 0 7px #7fe6ff66,0 0 26px #7fe6ffaa}}
@media(prefers-reduced-motion:reduce){.tr-puls{animation:none;box-shadow:0 0 0 5px #7fe6ff99}}`;

const BLAU = '#7fe6ff', WEISS = '#eef6f5', ORANGE = '#e2682a', GRUEN = '#7dffb0';
const schrift = (g, s, f, a = 'left', w = 600) => { g.font = `${w} ${s}px Saira,"Arial Narrow",sans-serif`; g.fillStyle = f; g.textAlign = a; g.textBaseline = 'middle'; };

/** Zeichnet die Bedienung als Bild, Höhe 100 Einheiten. Liefert die Breite. t läuft weiter und bewegt die Tasten */
export function griffbild(g, griffe, touch, geste, knopf, t) {
  let x = 0;
  const taste = (name, tx, ty, b, an) => { g.fillStyle = an ? BLAU : '#12242d'; g.strokeStyle = BLAU; g.lineWidth = 3; g.beginPath(); g.roundRect(tx, ty + (an ? 2 : 0), b, 44, 7); g.fill(); g.stroke(); schrift(g, name.length > 2 ? 23 : 29, an ? '#06222b' : WEISS, 'center'); g.fillText(name, tx + b / 2, ty + 24 + (an ? 2 : 0)); };
  if (griffe[0] === 'tor') { const s = Math.sin(t * 3) * 5; g.strokeStyle = GRUEN; g.lineWidth = 7; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(14, 90); g.lineTo(14, 24); g.lineTo(30, 10); g.lineTo(66, 10); g.lineTo(82, 24); g.lineTo(82, 90); g.moveTo(48, 84 + s); g.lineTo(48, 42 + s); g.moveTo(33, 57 + s); g.lineTo(48, 42 + s); g.lineTo(63, 57 + s); g.stroke(); return 96; }
  if (touch) {                    // Handy quer mit Daumen
    g.strokeStyle = BLAU; g.lineWidth = 4; g.fillStyle = '#0c1b22'; g.beginPath(); g.roundRect(3, 7, 164, 86, 13); g.fill(); g.stroke();
    g.strokeStyle = '#7fe6ff55'; g.lineWidth = 2; g.setLineDash([5, 6]); g.beginPath(); g.moveTo(76, 16); g.lineTo(76, 84); g.stroke(); g.setLineDash([]);
    const punkt = (px, py, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); }, puls = .5 + .5 * Math.sin(t * 5);
    if (geste === 'lauf' || geste === 'rennen') { const w = geste === 'rennen' ? 27 : 13, a = t * 1.6; g.strokeStyle = geste === 'rennen' ? '#ff9458' : BLAU; g.lineWidth = 3; g.beginPath(); g.arc(40, 56, 18, 0, 7); g.stroke(); geste === 'rennen' ? punkt(40, 56 - w * Math.min(1, (t * .8 % 1) * 2), 11, ORANGE) : punkt(40 + Math.cos(a) * w, 56 + Math.sin(a) * w, 10, BLAU); }
    if (geste === 'blick') punkt(116 + Math.sin(t * 2) * 24, 42, 10, BLAU);
    const ort = { 'w-feuer': [146, 72], 'w-zielen': [118, 78], 'w-laden': [146, 44], 'w-granate': [122, 52] }[knopf] || (geste ? null : [85, 76]);
    if (ort) { punkt(...ort, 9 + puls * 6, '#e2682a66'); punkt(...ort, 9, ORANGE); }
    return 172;
  }
  for (const n of griffe) {
    if (n === 'wasd') { const k = Math.floor(t * 1.4) % 4; taste('W', x + 50, 2, 44, k === 0); taste('A', x, 52, 44, k === 1); taste('S', x + 50, 52, 44, k === 2); taste('D', x + 100, 52, 44, k === 3); x += 160; }
    else if (n === 'umschalt') { taste('Umschalt', x, 28, 112, true); schrift(g, 34, BLAU, 'center'); g.fillText('+', x + 132, 52); x += 152; }
    else if (n.startsWith('maus')) {
      const s = n === 'maus' ? Math.sin(t * 2.4) * 11 : 0, mx = x + 14 + s; g.strokeStyle = BLAU; g.lineWidth = 3.5; g.fillStyle = '#12242d'; g.beginPath(); g.roundRect(mx, 8, 58, 84, 29); g.fill(); g.stroke();
      if (n !== 'maus') { const an = n === 'mausrechts' || Math.sin(t * 7) > -.2; g.save(); g.beginPath(); g.roundRect(mx, 8, 58, 84, 29); g.clip(); g.fillStyle = an ? ORANGE : '#5c3018'; g.fillRect(n === 'mauslinks' ? mx : mx + 29, 8, 29, 36); g.restore(); g.stroke(); }
      g.beginPath(); g.moveTo(mx, 44); g.lineTo(mx + 58, 44); g.moveTo(mx + 29, 8); g.lineTo(mx + 29, 44); g.stroke(); x += 92;
    } else { taste(n.toUpperCase(), x + 8, 26, 50, Math.sin(t * 4) > 0); x += 72; }
  }
  return x;
}

/** Steuert die Übungen. raum liefert die Aktionen im Raum, siehe raeume/training.js */
export function lehrgang(spiel, buehne) {
  const stil = document.createElement('style'); stil.textContent = CSS; document.head.append(stil);
  const karte = document.createElement('div'); karte.id = 'tr'; karte.setAttribute('role', 'status');
  karte.innerHTML = '<canvas width="330" height="116"></canvas><div><b></b><span></span></div><i></i>';
  const hand = document.createElement('div'); hand.id = 'tr-hand'; hand.setAttribute('aria-hidden', 'true'); spiel.hud.append(karte, hand);
  const g = karte.querySelector('canvas').getContext('2d'), [titel, wie, balken] = [karte.querySelector('b'), karte.querySelector('span'), karte.querySelector('i')];
  let nr = -1, u = null, name = '', zeit = 0, still = 1.2, anteil = 0, bildUhr = 0, puls = null, touch = null, lob = null, fertig = false, zu = false;

  const sagen = zeilen => { const text = spiel.handlung?.text; if (text) { text.stille(); text.funk(zeilen.map(z => ['lotse', z])); } else zeilen.reduce((p, z) => p.then(() => { if (zu) return; spiel.hinweis('Lotse: ' + z, 3); return new Promise(f => setTimeout(f, 2900)); }), Promise.resolve()); };
  function weiter() {
    name = REIHE[++nr]; u = UEBUNGEN[name]; zeit = 0; anteil = 0; spiel.merker.setze('training', nr); karte.classList.remove('gut'); karte.classList.add('an'); beschriften(); sagen(lob ? [lob, ...u.sagt] : u.sagt); lob = null; buehne.beginne(name);
  }
  function beschriften() {
    touch = spiel.ich.touch || spiel.amHandy; titel.textContent = u.ziel; wie.textContent = touch ? u.touch : u.taste; bildUhr = 0;
    puls?.classList.remove('tr-puls'); puls = touch && u.knopf ? document.getElementById(u.knopf) : null; puls?.classList.add('tr-puls'); hand.className = u.geste === 'blick' ? 'blick' : '';
  }
  function vormachen() {                         // durchsichtiger Daumen zeigt die Geste, bis man sie selbst macht
    const an = touch && u.geste && !u.knopf && !fertig && anteil < .05 && zeit > .6; if (!an) { hand.style.opacity = 0; return; }
    const k = (zeit * .55) % 1, e = k < .7 ? k / .7 : 1, w = e * e * (3 - 2 * e), b = innerWidth, h = innerHeight; hand.style.opacity = k < .12 ? k / .12 : k > .85 ? (1 - k) / .15 : 1;
    if (u.geste === 'blick') { hand.style.left = b * .72 + (w - .5) * 150 + 'px'; hand.style.top = h * .5 + 'px'; }
    else { hand.style.left = b * .2 + 'px'; hand.style.top = h * .68 - w * (u.geste === 'rennen' ? 96 : 46) + 'px'; }
  }
  return {
    get name() { return name; }, get fertig() { return fertig; }, get touch() { return !!touch; }, get stand() { return { nr, zahl: REIHE.length, u, anteil, gut: still > 0 && nr >= 0 }; },
    /** Fortschritt 0 bis 1. Bei 1 gilt die Übung als geschafft */
    fortschritt(k) {
      if (!u || still > 0 || k <= anteil) return; anteil = k; balken.style.transform = `scaleX(${k})`;
      if (k >= 1) { karte.classList.add('gut'); still = name === 'schleuse' ? 0 : 1.1; puls?.classList.remove('tr-puls'); spiel.klang.klang?.(660, .12, .5, .5); setTimeout(() => spiel.klang.klang?.(990, .1, .7, .6), 110); lob = LOB[name]; buehne.beende(name); if (name === 'schleuse') { fertig = true; karte.classList.remove('an'); } }
    },
    sagen,
    takt(dt) {
      if (fertig) return; zeit += dt;
      if (still > 0) { still -= dt; if (still <= 0) { balken.style.transform = 'scaleX(0)'; weiter(); } }
      if (!u) return; if ((spiel.ich.touch || spiel.amHandy) !== touch) beschriften(); vormachen();
      if ((bildUhr -= dt) < 0) { bildUhr = .08; const c = g.canvas; g.clearRect(0, 0, c.width, c.height); g.save(); g.scale(1.12, 1.12); g.translate(2, 2); const b = griffbild(g, u.griffe, touch, u.geste, u.knopf, zeit); g.restore(); const w = Math.ceil(b * 1.12 + 8); if (Math.abs(w - c.width) > 3) c.width = w; }
    },
    /** Mit einer späteren Übung weitermachen (Nummer aus dem Spielstand oder Infinity für die letzte) */
    springen(n) { if (fertig) return; nr = Math.max(0, Math.min(n, REIHE.length - 1)) - 1; spiel.handlung?.text.stille(); still = .4; u = null; name = ''; },
    vorbei: n => REIHE.indexOf(n) < (still > 0 && !u ? nr + 1 : nr),
    weg() { zu = true; puls?.classList.remove('tr-puls'); karte.remove(); hand.remove(); stil.remove(); },
  };
}

/** Bildwand über der Theke: Übung, Bild der Bedienung, Fortschritt. g: 1024 x 256 */
export function bildwand(g, s, touch, t) {
  const B = 1024, H = 256; g.fillStyle = '#04141b'; g.fillRect(0, 0, B, H); g.fillStyle = '#0a2630'; g.fillRect(0, 0, B, 46); schrift(g, 27, BLAU); g.fillText('LUMEN  TRAINING', 22, 25);
  if (!s.u) { schrift(g, 74, WEISS); g.fillText('Guten Morgen, Jona', 40, 138); schrift(g, 34, BLAU, 'left', 400); g.fillText('Ankunft in 40 Minuten', 42, 200); return; }
  for (let i = 0; i < s.zahl; i++) { g.fillStyle = i < s.nr || i === s.nr && s.gut ? GRUEN : i === s.nr ? ORANGE : '#1d4250'; g.fillRect(B - 22 - (s.zahl - i) * 34, 17, 26, 12); }
  g.save(); g.translate(40, 78); g.scale(1.42, 1.42); const b = griffbild(g, s.u.griffe, touch, s.u.geste, s.u.knopf, t) * 1.42; g.restore();
  const x = 40 + b + 38, breit = B - x - 30, passt = (text, gr) => { do schrift(g, gr, WEISS); while (g.measureText(text).width > breit && --gr > 18); };
  passt(s.u.titel, 78); g.fillStyle = s.gut ? GRUEN : WEISS; g.fillText(s.u.titel, x, 112); const wie = touch ? s.u.touch : s.u.taste; passt(wie, 38); g.fillStyle = BLAU; g.fillText(wie, x, 176);
  g.fillStyle = '#123440'; g.fillRect(x, 214, breit, 10); g.fillStyle = s.gut ? GRUEN : ORANGE; g.fillRect(x, 214, breit * (s.gut ? 1 : s.anteil), 10);
}

/** Bildschirm am Terminal. g: 512 x 264 */
export function terminalbild(g, an, t) {
  g.fillStyle = an ? '#04231b' : '#04141b'; g.fillRect(0, 0, 512, 264); schrift(g, 34, an ? GRUEN : BLAU); g.fillText('SCHIESSBAHN', 26, 40); g.fillStyle = an ? GRUEN : BLAU; g.globalAlpha = .3; g.fillRect(24, 66, 464, 2); g.globalAlpha = 1;
  if (an) { schrift(g, 92, GRUEN); g.fillText('Bereit', 26, 146); schrift(g, 30, WEISS, 'left', 400); g.fillText('Platz 1 und 2 freigegeben', 28, 220); return; }
  schrift(g, 92, WEISS); g.fillText('Aus', 26, 136); g.globalAlpha = .55 + .45 * Math.sin(t * 5); g.fillStyle = ORANGE; g.fillRect(24, 188, 464, 56); g.globalAlpha = 1; schrift(g, 36, '#140a05', 'center'); g.fillText('Einschalten', 256, 218);
}
