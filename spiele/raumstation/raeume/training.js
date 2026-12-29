// Trainingsraum auf der Lumen: Marken, Ziele, Bildwand, Licht der Schießbahn und das Tor. Texte und Reihenfolge der Übungen stehen in ../training.js
import * as T from '../three.min.js';
import { allgemein } from '../material.js';
import { lehrgang, bildwand, terminalbild, DANEBEN, NACHSCHUB } from '../training.js';

const RUNDE = [[-3.6, 7.6], [-3.6, 1.6], [3.6, 1.6]], BAHN = [[3.6, 7.6], [-3.6, 7.6], [-3.6, 1.6], [3.6, 1.6]];
const LICHTER = [[-4.9, 3.3, 5.2], [4.7, 2.5, 3.2], [0, 4.0, 6.1]];
let s = null;                     // alles, was zu einem Besuch gehört

const flaeche = (stoff, b, h = b) => new T.Mesh(new T.PlaneGeometry(b, h), stoff);
const leucht = (fragment, u = {}) => new T.ShaderMaterial({ uniforms: { zeit: allgemein.zeit, k: { value: 0 }, an: { value: 1 }, ...u }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
  vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform float zeit, k, an; varying vec2 vU; ${fragment}` });

function bodenmarke() {
  const g = new T.Group(), m = leucht(`void main(){ vec2 p = vU * 2. - 1.; float r = length(p), a = atan(p.x, -p.y) / 6.2832 + .5;
    float ring = smoothstep(.05, .02, abs(r - .86)), innen = smoothstep(.04, .015, abs(r - .66)) * step(.5, fract(a * 12. + zeit * .3)), w = fract(zeit * .7), welle = smoothstep(.07, 0., abs(r - w * .8)) * (1. - w);
    gl_FragColor = vec4(vec3(.25, 1.1, 1.5) * (ring * 1.6 + innen * .8 + welle * .9 + .05 * step(r, .86)) * an, 1.); }`), b = flaeche(m, 1.5); b.rotation.x = -Math.PI / 2; b.position.y = .02;
  const s1 = leucht('void main(){ float h = 1. - vU.y; gl_FragColor = vec4(vec3(.2, .85, 1.2) * h * h * (.32 + .1 * sin(vU.y * 40. - zeit * 6.)) * an, 1.); }'), z = new T.Mesh(new T.CylinderGeometry(.65, .65, 1.5, 40, 1, true), s1); z.position.y = .77;
  g.add(b, z); g.userData.an = v => { m.uniforms.an.value = s1.uniforms.an.value = v; g.visible = v > .01; }; return g;
}
function blicklicht() {
  const m = leucht(`void main(){ vec2 p = vU * 2. - 1.; float r = length(p), a = atan(p.x, p.y) / 6.2832; a = fract(a + 1.);
    float kern = smoothstep(.34, .24, r) * (.7 + .3 * sin(zeit * 4.)), ring = smoothstep(.07, .03, abs(r - .62)), voll = ring * step(a, k), hof = pow(max(1. - r, 0.), 2.) * .5;
    vec3 c = mix(vec3(.3, 1.1, 1.5), vec3(.3, 1.8, .8), step(1., k)); gl_FragColor = vec4(c * (kern * 1.8 + ring * .35 + voll * 2.4 + hof) * an, 1.); }`);
  return flaeche(m, .62);
}
/** Wegweiser: kleiner Pfeil, der über einem Gegenstand schwebt */
function zeiger() {
  const m = leucht('void main(){ vec2 p = vU * 2. - 1.; float y = p.y + .15 * sin(zeit * 4.), d = max(abs(p.x) * 1.1 + y * .9 - .1, -y - .75); float v = smoothstep(.06, 0., d) * (.45 + .55 * smoothstep(-.22, 0., d)); gl_FragColor = vec4(vec3(2.2, .75, .2) * v * an, 1.); }');
  return flaeche(m, .2);
}

const scheibenbild = () => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 384; const g = c.getContext('2d'); g.fillStyle = '#d9d8cf'; g.fillRect(0, 0, 256, 384); g.fillStyle = '#20262a';
  g.beginPath(); g.ellipse(128, 76, 44, 54, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(108, 116); g.lineTo(148, 116); g.lineTo(158, 138); g.lineTo(226, 168); g.lineTo(236, 384); g.lineTo(20, 384); g.lineTo(30, 168); g.lineTo(98, 138); g.fill();
  for (const [r, f] of [[74, '#d9621f'], [58, '#d9d8cf'], [42, '#d9621f'], [25, '#d9d8cf'], [11, '#d9621f']]) { g.fillStyle = f; g.beginPath(); g.arc(128, 232, r, 0, 7); g.fill(); }
  g.fillStyle = '#d9621f'; g.fillRect(0, 0, 256, 10); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
};

/** Klappscheibe: steht auf, wird getroffen und fällt nach hinten */
function scheibe(x, z, bild, stahl, y = 0) {
  const g = new T.Group(), arm = new T.Group(), vorn = new T.MeshStandardMaterial({ map: bild, roughness: .55, metalness: .1 });
  const tafel = new T.Mesh(new T.BoxGeometry(.62, .93, .03), [stahl, stahl, stahl, stahl, vorn, stahl]); tafel.position.y = .98;
  const fuss = new T.Mesh(new T.BoxGeometry(.5, .07, .26), stahl); fuss.position.y = .035; const rohr = new T.Mesh(new T.BoxGeometry(.06, .5, .04), stahl); rohr.position.y = .28;
  arm.position.y = .06; arm.add(tafel, rohr); g.add(fuss, arm); g.position.set(x, y, z); arm.rotation.x = -1.5;
  const o = { gruppe: g, x, y, z, soll: 0, lage: 0, tempo: 0, steht: false, los: null };
  o.auf = () => { o.soll = 1; o.steht = true; }; o.ab = () => { o.soll = 0; o.steht = false; };
  o.takt = dt => { o.tempo += ((o.soll - o.lage) * 120 - o.tempo * (o.soll ? 13 : 16)) * dt; o.lage = Math.max(0, Math.min(1.12, o.lage + o.tempo * dt)); arm.rotation.x = -1.5 * (1 - o.lage); };
  // Schnittstelle der Waffen: Strahl gegen die Tafel
  o.mitte = new T.Vector3(x, y + 1.04, z);
  o.strahl = (u, r, weite) => {
    if (!o.steht || r.z > -1e-4) return null; const d = (z + .016 - u.z) / r.z; if (d < 0 || d > weite) return null;
    const px = u.x + r.x * d, py = u.y + r.y * d; if (Math.abs(px - x) > .31 || py < y + .1 || py > y + 1.51 || py < y + .57 && Math.abs(px - x) > .04) return null;
    return { punkt: new T.Vector3(px, py, z + .016), normale: new T.Vector3(0, 0, 1), abstand: d, weite: d, zone: 'scheibe' };
  };
  o.schaden = () => { if (!o.steht) return; o.ab(); spiel_.klang.stoss?.(1700, 'bandpass', 3, .5, .16, .9); spiel_.klang.klang?.(1240, .16, .5, .8); o.los?.(o); };
  o.explosion = (ort, radius) => { if (o.steht && ort.distanceTo(o.mitte) < radius) o.schaden(); };
  return o;
}
let spiel_ = null;

function aufbauen(spiel, raum) {
  spiel_ = spiel; const p = raum.punkte, g = raum.gruppe, weg = [], oben = new T.Vector3();
  const leinwand = (b, h) => { const c = document.createElement('canvas'); c.width = b; c.height = h; const t = new T.CanvasTexture(c); t.minFilter = T.LinearFilter; t.generateMipmaps = false; return [c.getContext('2d'), t]; };
  const bildstoff = t => new T.ShaderMaterial({ uniforms: { bild: { value: t }, strom: allgemein.strom }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform sampler2D bild; uniform float strom; varying vec2 vU; void main(){ vec3 c = pow(texture2D(bild, vU).rgb, vec3(2.2)); float l = fract(vU.y * 128.); gl_FragColor = vec4((c * (.93 + .07 * cos(l * 6.283)) * 1.15 + vec3(.002, .006, .008)) * strom, 1.); }' });
  const [wg, wt] = leinwand(1024, 256), wand = flaeche(bildstoff(wt), 4.2, 1.05); wand.position.fromArray(p.bildwand);
  const [tg, tt] = leinwand(512, 264), term = flaeche(bildstoff(tt), .58, .3); term.matrixAutoUpdate = false; term.matrix.fromArray(p.terminalbild);
  const marke = bodenmarke(), lichter = LICHTER.map(o => { const m = blicklicht(); m.position.fromArray(o); m.userData.zeit = 0; m.visible = false; return m; }), pfeil = zeiger(); marke.userData.an(0); pfeil.visible = false;
  for (const o of [marke, pfeil, ...lichter]) { o.renderOrder = 4; o.userData.ohneSpiegel = true; }
  const dinge = new T.Group(); dinge.userData.ohneSpiegel = true; const stahl = new T.MeshStandardMaterial({ color: '#5a6266', roughness: .45, metalness: .8 }), bild = scheibenbild();
  const scheiben = p.zielplaetze.map(([x, , z]) => scheibe(x, z, bild, stahl)), dummys = [[2.7, -8.4], [3.6, -7.4], [2.9, -6.1]].map(([x, z]) => scheibe(x, z, bild, stahl, p.wurfziel[1]));
  [...scheiben, ...dummys].forEach(o => dinge.add(o.gruppe)); g.add(wand, term, marke, pfeil, ...lichter, dinge);
  s = { spiel, raum, weg, wg, wt, tg, tt, marke, lichter, pfeil, dinge, scheiben, dummys, oben, wandUhr: 0, bahn: 0, bahnSoll: 0, schritt: 0, renn: 0, treffer: 0, tor: 0, torSoll: 0, griffe: [], modelle: {}, lehre: null, zielt: false, gemeldet: false };
  s.weg.push(spiel.beleuchte(dinge, { anker: scheiben[0].gruppe }));
  allgemein.abnutzung.value = .1; allgemein.flackern.value = 0; raum.tueren.ausgang?.sperren('Erst das Training abschließen');
}

function waffenda() {              // die Waffen melden sich nach dem ersten Raum an
  const w = s.spiel.waffen; if (!w || s.waffen) return; s.waffen = w;
  for (const [n, art, dreh] of [['waffe', 'pistole', [0, .5, Math.PI / 2]], ['granaten', 'granate', [Math.PI / 2, 0, .4]]]) {
    const o = new T.Group(), zahl = art === 'granate' ? 2 : 1;
    for (let i = 0; i < zahl; i++) { const m = w.modell(art); m.rotation.set(...dreh); m.position.set(zahl > 1 ? i * .2 - .1 : 0, art === 'granate' ? .035 : .025, 0); o.add(m); }
    o.position.fromArray(s.raum.punkte[n]); s.raum.gruppe.add(o); s.modelle[art] = o; if (s.raum.griffe?.[n]) s.raum.griffe[n].ding = o; s.weg.push(() => o.children.forEach(m => m.userData.lichtAus?.()));
  }
  waffenstand();
  [...s.scheiben, ...s.dummys].forEach(z => { w.ziele.add(z); s.weg.push(() => w.ziele.delete(z)); });
  const ab = (e, f) => { const a = w.auf(e, f); if (typeof a === 'function') s?.weg.push(a); };
  ab('zielen', e => { if (s) s.zielt = e.an; });
  ab('leer', () => { if (s?.lehre && !s.gemeldet) { waffenstand(); s.lehre.sagen([NACHSCHUB]); } });
  ab('nachgeladen', () => { if (s?.lehre?.name === 'nachladen') s.lehre.fortschritt(1); });
  ab('explosion', e => {
    if (s?.lehre?.name !== 'werfen') return; const o = e.ort, [x, , z] = s.raum.punkte.wurfziel;
    if (Math.abs(o.x - x) < 2.2 && Math.abs(o.z - z) < 2.9) { s.dummys.forEach(d => d.ab()); s.lehre.fortschritt(1); } else { s.lehre.sagen([DANEBEN]); waffenstand(); }
  });
}
/** Etwas zum Benutzen anbieten: gemeinsamer Baustein der Handlung, sonst selbst */
function griff(ort, text, tun, name) {
  const ge = s.spiel.handlung; let los = null;
  const einmal = () => { los?.(); tun(); };
  if (ge?.benutzen) { los = ge.benutzen(ort, text, einmal, 0, { ort: name }); s.griffe.push(los); return; }
  const b = { text, tun: einmal }; los = () => { if (s.spiel.benutzen === b) s.spiel.benutzen = null; s.nahe = null; };
  s.nahe = () => { const i = s.spiel.ich, nah = Math.hypot(i.x - ort[0], i.z - ort[2]) < 1.9; if (nah && s.spiel.benutzen !== b) s.spiel.benutzen = b; else if (!nah && s.spiel.benutzen === b) s.spiel.benutzen = null; }; s.griffe.push(los);
}
const zeigeAuf = (o, h = .32) => { s.pfeil.visible = !!o; if (o) s.pfeil.position.set(o[0], o[1] + h, o[2]); };
const bahnAn = sofort => { s.bahnSoll = 1; if (sofort) s.bahn = 1; else { s.spiel.klang.stoss?.(140, 'lowpass', 1, .9, .5, .9); s.spiel.klang.stoss?.(140, 'lowpass', 1, .7, .5, .9, .45); } };

const buehne = {
  beginne(n) {
    const p = s.raum.punkte, w = s.waffen, l = s.lehre; s.schritt = s.renn = s.treffer = 0; zeigeAuf(null); s.spiel.handlung?.text.ziel(''); waffenstand();
    if (n === 'umschauen') s.lichter.forEach(m => { m.visible = true; });
    if (n === 'terminal') { zeigeAuf(p.terminal, .5); griff(p.terminal, 'Schießbahn einschalten', () => { bahnAn(); l.fortschritt(1); }, 'terminal'); }
    if (n === 'pistole') { zeigeAuf(p.waffe); griff(p.waffe, 'Pistole nehmen', () => { if (s.modelle.pistole) s.modelle.pistole.visible = false; w?.geben('pistole'); l.fortschritt(1); }, 'waffe'); }
    if (n === 'schiessen') { s.scheiben.slice(0, 3).forEach((o, i) => { o.los = () => l.fortschritt(++s.treffer / 3); setTimeout(() => o.auf(), 250 + i * 260); }); }
    if (n === 'zielen') s.scheiben.slice(2).forEach((o, i) => { o.los = () => { if (s.zielt || !w) l.fortschritt(++s.treffer / 2); else { s.spiel.hinweis(l.touch ? 'Erst Zielen antippen, dann Feuer' : 'Halte beim Schießen die rechte Maustaste'); setTimeout(() => s && o.auf(), 900); } }; setTimeout(() => o.auf(), 250 + i * 260); });
    if (n === 'nachladen' && w?.bestand().magazin > 6) w.setzen({ ...w.bestand(), magazin: 5 });      // sonst gäbe es nichts nachzuladen
    if (n === 'granaten') { zeigeAuf(p.granaten, .5); griff(p.granaten, 'Granaten nehmen', () => { if (s.modelle.granate) s.modelle.granate.visible = false; w?.geben('granate'); l.fortschritt(1); }, 'granaten'); }
    if (n === 'werfen') { zeigeAuf([p.wurfziel[0], 0, p.wurfziel[2]], 1.0); s.dummys.forEach((o, i) => { o.los = null; setTimeout(() => o.auf(), 200 + i * 200); }); }
    if (n === 'schleuse') { bahnAn(true); oeffnen(); s.raum.tueren.ausgang.grund = ''; zeigeAuf(p.ausgang, .8); }
  },
  beende(n) {
    zeigeAuf(null); s.marke.userData.an(0); if (n === 'umschauen') setTimeout(() => s?.lichter.forEach(m => { m.visible = false; }), 700);
  },
};
function oeffnen() { s.torSoll = 1; s.raum.kasten.tor[6] = false; if (!s.spiel.handlung) s.raum.tueren.ausgang?.freigeben(); s.spiel.klang.tuer?.(); }

function pruefen(dt) {
  const n = s.lehre.name, i = s.spiel.ich, kam = s.spiel.kamera, l = s.lehre;
  if (n === 'umschauen') {
    let summe = 0;
    for (const m of s.lichter) {
      s.oben.copy(m.position).sub(kam.position).normalize(); const d = -(s.oben.x * kam.matrixWorld.elements[8] + s.oben.y * kam.matrixWorld.elements[9] + s.oben.z * kam.matrixWorld.elements[10]);
      if (m.userData.zeit < 1 && d > .985) { m.userData.zeit = Math.min(1, m.userData.zeit + dt / .45); if (m.userData.zeit === 1) s.spiel.klang.klang?.(880, .1, .4, .5); }
      m.material.uniforms.k.value = m.userData.zeit; summe += m.userData.zeit === 1 ? 1 : 0;
    }
    if (summe) l.fortschritt(summe / 3);
  } else if (n === 'laufen' || n === 'rennen') {
    const weg = n === 'laufen' ? RUNDE : BAHN, [x, z] = weg[Math.min(s.schritt, weg.length - 1)]; s.marke.position.set(x, 0, z); s.marke.userData.an(1);
    const tempo = Math.hypot(i.vx, i.vz); if (n === 'rennen') s.renn = Math.max(0, Math.min(1, s.renn + (tempo > 3.2 ? dt * 2 : -dt * .8)));
    if (Math.hypot(i.x - x, i.z - z) < (n === 'rennen' ? 1.3 : .75) && s.schritt < weg.length) {
      if (n === 'rennen' && s.renn < .35) { if (!s.gesagt) { s.gesagt = true; s.spiel.hinweis(l.touch ? 'Zieh den linken Daumen weiter nach außen' : 'Halte Umschalt gedrückt'); setTimeout(() => { if (s) s.gesagt = false; }, 4000); } }
      else { s.schritt++; s.spiel.klang.klang?.(740, .08, .3, .4); l.fortschritt(s.schritt / weg.length); }
    }
  } else if (n === 'schleuse' && i.z < s.raum.punkte.ausgang[2] + 1.1) l.fortschritt(1);
}

export default {
  titel: 'Trainingsraum', untertitel: 'Bergungsschiff Lumen',
  aufbauen,
  betreten(spiel) {
    const stand = spiel.merker.lies('training') || 0;       // angefangenes Training geht bei der letzten Übung weiter
    s.lehre = lehrgang(spiel, buehne); if (stand) { s.lehre.springen(stand); nachholen(); }
    // Wer die Steuerung kennt, überspringt das Training im Pausenmenü
    const b = document.createElement('button'); b.className = 'neben'; b.textContent = 'Training überspringen'; b.onclick = () => { b.remove(); document.getElementById('weiter').click(); ueberspringen(); };
    document.getElementById('pause').append(b); s.weg.push(() => b.remove());
  },
  takt(dt, spiel) {
    if (!s) return; waffenda(); const t = spiel.zeit, kam = spiel.kamera, l = s.lehre;
    if (l && !l.fertig && spiel.laeuft && !spiel.kameraFuehrung && !spiel.ich.gesperrt && spiel.handlung?.laeuft !== false) { l.takt(dt); pruefen(dt); s.nahe?.(); }
    // Danach übernimmt die Handlung: Sie zeigt den Anflug, öffnet die Schleuse und wechselt den Raum
    if (l?.fertig && !s.gemeldet) { s.gemeldet = true; spiel.handlung?.melde('training'); }
    // Lampen der Schießbahn springen nacheinander an
    if (s.bahn < s.bahnSoll) { s.bahn = Math.min(1, s.bahn + dt / 1.3); allgemein.flackern.value = s.bahn > .75 ? 1 : s.bahn * (Math.sin(t * 60) * Math.sin(t * 37) > .05 ? 1 : .1); } else allgemein.flackern.value = s.bahn;
    s.tor += (s.torSoll - s.tor) * (1 - Math.exp(-dt * 2.6)); const tor = s.raum.beweglich.tor; tor.position.copy(tor.userData.schub).multiplyScalar(s.tor);
    for (const o of s.scheiben) o.takt(dt); for (const o of s.dummys) o.takt(dt);
    for (const m of [...s.lichter, s.pfeil]) if (m.visible) m.quaternion.copy(kam.quaternion);
    if ((s.wandUhr -= dt) < 0) { s.wandUhr = .14; bildwand(s.wg, l ? l.stand : {}, l?.touch, t); s.wt.needsUpdate = true; terminalbild(s.tg, s.bahnSoll > 0, t); s.tt.needsUpdate = true; }
  },
  verlassen(spiel) { if (s.gemeldet) spiel.merker.setze('training', 0); s.griffe.forEach(f => f()); s.weg.forEach(f => f()); s.lehre?.weg(); s.wt.dispose(); s.tt.dispose(); s = null; },
};
function ueberspringen() {
  s.griffe.forEach(f => f()); s.griffe = []; s.lichter.forEach(m => { m.visible = false; }); [...s.scheiben, ...s.dummys].forEach(o => o.ab()); s.marke.userData.an(0);
  s.lehre.springen(Infinity); nachholen();
}
function nachholen() { if (s.lehre.vorbei('terminal')) bahnAn(true); waffenstand(); }
/** Waffen und Munition so, wie es zur laufenden Übung passt */
function waffenstand() {
  const w = s.waffen, vorbei = s.lehre.vorbei; if (!w) return;
  for (const [art, n] of [['pistole', 'pistole'], ['granate', 'granaten']]) { const da = vorbei(n); da ? w.geben(art) : w.nehmen(art); s.modelle[art].visible = !da; }
  w.vorrat(vorbei('pistole') ? 36 : 0, vorbei('granaten') ? 2 : 0);
}
