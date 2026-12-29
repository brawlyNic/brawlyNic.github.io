// Pistole und Granaten: Modelle, Bewegung, Schuss, Wurf, Anzeige und Bedienung. Die drei Waffen von Nyx IV stehen in waffen-planet.js und hängen sich hier ein. Schnittstelle für die anderen Teile: SCHNITTSTELLEN.md, Abschnitt Waffen.
// Modelle und Texturen entstehen in werkzeug/raumstation/waffen.py.
import * as T from './three.min.js';
import { weltstrahlen } from './welt.js';
import { waffenton } from './waffen-ton.js';
import { teilchen, spuren, muendungsfeuer, bahn } from './waffen-effekte.js';
import { planetwaffen, PLANET } from './waffen-planet.js';

export const BELEGUNG = [
  { id: 'feuer', name: 'Schießen', taste: 'Linke Maustaste', touch: 'Großer Knopf rechts, beim Halten weiter umschauen', knopf: 'w-feuer' },
  { id: 'zielen', name: 'Zielen', taste: 'Rechte Maustaste halten', touch: 'Knopf mit dem Visier, antippen', knopf: 'w-zielen' },
  { id: 'laden', name: 'Nachladen', taste: 'R', touch: 'Knopf mit dem Magazin', knopf: 'w-laden' },
  { id: 'granate', name: 'Granate werfen', taste: 'G halten, loslassen wirft', touch: 'Granatenknopf halten, loslassen wirft', knopf: 'w-granate' },
  { id: 'wechsel', name: 'Waffe wechseln', taste: '1 bis 6, Q oder Mausrad', touch: 'Knopf mit der nächsten Waffe, erscheint ab der zweiten', knopf: 'w-wechsel' },
];
export const REIHE = ['pistole', ...Object.keys(PLANET)], NAMEN = { pistole: 'Pistole', ...Object.fromEntries(Object.entries(PLANET).map(([k, p]) => [k, p.name])) };
/** Teile der Waffen zum Hinlegen, dazu Vorräte: 'pfeile' (ein Bolzen), 'flasche', 'zelle' */
const MODELLE = { bolzen: ['bolzen', 'bo_koerper', 'bo_spanner', 'bo_halter', 'bo_abzug'], brenner: ['br_koerper', 'br_flasche', 'br_abzug'], schall: ['sc_koerper', 'sc_ring1', 'sc_ring2', 'sc_ring3', 'sc_abzug', 'sc_zelle'], pfeile: ['bolzen'], flasche: ['br_flasche'], zelle: ['sc_zelle'], salve: ['sa_koerper', 'sa_abzug', 'sa_schlitten', 'sa_block'], schiene: ['si_koerper', 'si_abzug', 'si_oben', 'si_unten', 'si_magazin'], kern: ['sa_block'], spule: ['si_magazin'] };
const LEER = { bolzen: 'Keine Bolzen mehr', brenner: 'Kein Gas mehr', schall: 'Keine Energiezellen mehr', salve: 'Keine Impulskerne mehr', schiene: 'Keine Spulen mehr' };
const MAGAZIN = 12, MAX_SCHUSS = 84, MAX_GRANATEN = 4, SCHADEN = 25, FOLGE = .14, ZUENDER = 2.6, RADIUS = 4.5, WUCHT = 160;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), zf = (a, b) => a + Math.random() * (b - a), klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sanft = (x, a = 0, b = 1) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const zieh = (ist, soll, tempo, dt) => ist + (soll - ist) * (1 - Math.exp(-tempo * dt));

/** Fertiges Übungsziel: Kugel mit Radius. treffer(punkt, art, schaden) */
export function kugelZiel(mitte, radius, treffer) {
  const m = V();
  return {
    mitte, radius,
    strahl(o, d, weite) { m.subVectors(mitte, o); const b = m.dot(d), h = radius * radius - m.lengthSq() + b * b; if (h < 0) return null; const t = b - Math.sqrt(h); if (t < 0 || t > weite) return null; const punkt = o.clone().addScaledVector(d, t); return { abstand: t, punkt, normale: punkt.clone().sub(mitte).normalize() }; },
    schaden(t, menge, richtung, wirkung) { treffer(t.punkt, wirkung?.art || 'pistole', menge); },
    explosion(ort, r, menge) { const d = Math.max(0, ort.distanceTo(mitte) - radius); if (d < r) treffer(mitte.clone(), 'granate', menge * (1 - d / r)); },
    kegel(ort, richtung, weite, winkel, menge, wirkung) { m.subVectors(mitte, ort); const d = m.length(); if (d - radius > weite || m.angleTo(richtung) - Math.atan(radius / d) > winkel) return 0; treffer(mitte.clone(), wirkung.art, menge); return 1; },
  };
}

// ---------- Modelle ----------
async function modelle(spiel) {
  const hole = async n => { const a = await fetch('daten/' + n); if (!a.ok) throw new Error(n); return a.blob(); };
  const bild = async (n, farbe) => { const o = { imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }; let b = await createImageBitmap(await hole(n), o); if (spiel.geraet.leicht && b.width > 1024) { const k = await createImageBitmap(b, { ...o, resizeWidth: b.width / 2, resizeHeight: b.height / 2, resizeQuality: 'medium' }); b.close(); b = k; }
    const t = new T.Texture(b); t.flipY = false; t.anisotropy = spiel.geraet.feinheit; if (farbe) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; };
  const SAETZE = ['waffe', 'hand', 'planet', 'wache'], holeNetze = n => hole(`waffen/${n}.bin`).then(d => new Response(d.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const [erste, zweite, dritte, ...b] = await Promise.all([holeNetze('waffen'), holeNetze('planet'), holeNetze('wache'), ...SAETZE.flatMap(n => [bild(`waffen/${n}_f.webp`, true), bild(`waffen/${n}_m.webp`), bild(`waffen/${n}_n.webp`)])]), geo = {}, stoffVon = {};
  for (const roh of [erste, zweite, dritte]) {
    const l = new DataView(roh).getUint32(0, true), kopf = JSON.parse(new TextDecoder().decode(new Uint8Array(roh, 4, l))), ab = 4 + l;
    for (const t of kopf.teile) {
      const g = new T.BufferGeometry(), d = new Int32Array(roh, ab + t.index, t.anzahl), ix = new Uint16Array(d.length), p = new Int16Array(roh, ab + t.felder.position, t.ecken * 4), glut = new Uint8Array(t.ecken); for (let i = 0, s = 0; i < d.length; i++) ix[i] = s += d[i];
      for (let i = 0; i < t.ecken; i++) glut[i] = p[i * 4 + 3] / 32767 * 255 + .5;
      g.setIndex(new T.BufferAttribute(ix, 1)); g.setAttribute('position', new T.BufferAttribute(p, 4, true)); g.setAttribute('normal', new T.BufferAttribute(new Int16Array(roh, ab + t.felder.normal, t.ecken * 4), 4, true)); g.setAttribute('uv', new T.BufferAttribute(new Uint16Array(roh, ab + t.felder.uv, t.ecken * 2), 2, true)); g.setAttribute('glut', new T.BufferAttribute(glut, 1, true));
      geo[t.name] = g; stoffVon[t.name] = t.stoff;
    }
  }
  // Waffe in der Hand: eigener Blickwinkel, und die Tiefe wird gestaucht, damit sie nicht in Wände ragt
  const sicht = { zoomW: { value: 1 } }, ring = { value: 1 }, glut = { value: .05 }, kalt = { value: .4 }, hitze = { value: .05 }, strom = { value: .4 };      // Leuchtteile: Granate, Düse des Brenners, Ringe des Schallwerfers
  const projektion = { kopf: 'uniform float zoomW;', ende: 'gl_Position.xy *= zoomW; gl_Position.z = (gl_Position.z + gl_Position.w) * .3 - gl_Position.w;' };
  const stoffe = {};
  SAETZE.forEach((n, i) => {
    for (const nah of [true, false]) {
      const m = new T.MeshStandardMaterial({ map: b[i * 3], roughnessMap: b[i * 3 + 1], metalnessMap: b[i * 3 + 1], aoMap: b[i * 3 + 1], normalMap: b[i * 3 + 2], roughness: 1, metalness: 1, aoMapIntensity: 1 }); m.normalScale.set(1, -1);
      m.onBeforeCompile = s => {
        s.uniforms.ringGlut = n === 'planet' ? glut : n === 'wache' ? hitze : ring; s.uniforms.kaltGlut = n === 'wache' ? strom : kalt; if (nah) s.uniforms.zoomW = sicht.zoomW;
        s.vertexShader = s.vertexShader.replace('#include <common>', `attribute float glut; varying float vGlut; ${nah ? projektion.kopf : ''}\n#include <common>`).replace('#include <project_vertex>', `#include <project_vertex>\nvGlut = glut; ${nah ? projektion.ende : ''}`);
        s.fragmentShader = s.fragmentShader.replace('#include <common>', 'varying float vGlut; uniform float ringGlut, kaltGlut;\n#include <common>')
          .replace('#include <emissivemap_fragment>', 'if (vGlut > .75) totalEmissiveRadiance = vec3(.12, 1.3, .55); else if (vGlut > .6) totalEmissiveRadiance = vec3(.16, 1.05, 1.9) * kaltGlut; else if (vGlut > .25) totalEmissiveRadiance = vec3(3.4, .42, .07) * ringGlut;');
        // Lampe am Helm sitzt dicht an der Waffe: Abstand strecken, damit sie nicht ausbrennt
        if (nah) s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replace('#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )', `geometryPosition = - vViewPosition * ${n === 'waffe' ? '8.' : 'vec3(4.5, 4.5, 8.)'};\n#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )`));
      };
      m.customProgramCacheKey = () => 'waffe' + nah + (n === 'waffe'); stoffe[n + nah] = m;
    }
  });
  const netz = (name, nah) => { const m = new T.Mesh(geo[name], stoffe[stoffVon[name] + nah]); m.scale.setScalar(.5); m.frustumCulled = !nah; m.name = name; return m; };
  const gruppe = (namen, nah) => { const g = new T.Group(); for (const n of namen) g.add(netz(n, nah)); return g; };
  return { netz, gruppe, sicht, ring, glut, kalt, hitze, strom, projektion };
}

// ---------- Anzeige und Knöpfe ----------
const ZEICHEN = {
  feuer: '<path d="M4 9h17v4h-8l-1 3h-3l-1 5H4l1-8H4z"/>', zielen: '<path d="M12 3v5M12 16v5M3 12h5M16 12h5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="1.6"/>',
  laden: '<path d="M8 3h8l-1 15H7zM6 19.500h10V22H6z"/>', granate: '<path d="M9 2h7l3 4v5h-1.500V7L15 4.500h-1V7H9zM7 8h9a6.500 6.500 0 0 1 1 7c-1 4-3 7-5.500 7S7 19 6 15a6.500 6.500 0 0 1 1-7z"/>',
  pistole: '<path d="M4 9h17v4h-8l-1 3h-3l-1 5H4l1-8H4z"/>', bolzen: '<path d="M2 11h13V8.500l7 3.500-7 3.500V13H9v2l-1 5H4l1-5H2z"/>',
  brenner: '<path d="M12 2c1 4 6 6.500 6 12a6 6 0 0 1-12 0c0-2.500 1.500-4 2.500-5.500.3 1.500 1 2.300 1.800 2.500C10 8 10.500 5 12 2z"/>', schall: '<path d="M3 9h4l5-4v14l-5-4H3z"/><path d="M15 8.500a5 5 0 0 1 0 7M18 5.500a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  salve: '<path d="M2 8h14l2 2h4v3h-4l-1 1h-4l-1 6H9l-1-6H7l-1 4H3l1-5H2z"/>', schiene: '<path d="M1 8h22v2H1zM1 12h22v2h-9l-1 5h-3l-1-5H6l-1 4H2l1-4H1z"/>',
};
ZEICHEN.wechsel = ZEICHEN.pistole;
const svg = n => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ZEICHEN[n]}</svg>`;
function anzeige(hud) {
  const st = document.createElement('style'); st.textContent = `
#w-kreuz{position:absolute;left:50%;top:50%;transition:opacity .12s;--s:10px}
#w-kreuz i{position:absolute;background:#eef6f4;box-shadow:0 0 3px #000c}
#w-kreuz i:nth-child(1),#w-kreuz i:nth-child(2){width:2px;height:9px;left:-1px}#w-kreuz i:nth-child(3),#w-kreuz i:nth-child(4){width:9px;height:2px;top:-1px}
#w-kreuz i:nth-child(1){bottom:var(--s)}#w-kreuz i:nth-child(2){top:var(--s)}#w-kreuz i:nth-child(3){right:var(--s)}#w-kreuz i:nth-child(4){left:var(--s)}
#w-treffer{position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-13px;opacity:0;transform:rotate(45deg);background:linear-gradient(#fff,#fff) 50% 0/2px 8px,linear-gradient(#fff,#fff) 50% 100%/2px 8px,linear-gradient(#fff,#fff) 0 50%/8px 2px,linear-gradient(#fff,#fff) 100% 50%/8px 2px;background-repeat:no-repeat;filter:drop-shadow(0 0 2px #000)}
#w-treffer.an{animation:w-t .24s}@keyframes w-t{0%{opacity:1;scale:1.35}100%{opacity:0;scale:1}}
#w-anzeige{position:absolute;right:max(28px,env(safe-area-inset-right));bottom:max(24px,env(safe-area-inset-bottom));display:flex;align-items:flex-end;gap:22px;text-shadow:0 1px 6px #000c;font-variant-numeric:tabular-nums}
#w-anzeige div{display:flex;align-items:baseline;gap:7px}#w-anzeige b{font-size:46px;line-height:.9;font-weight:600}#w-anzeige span{font-size:22px;color:#c5d2d2}#w-anzeige svg{width:24px;height:24px;align-self:center;filter:drop-shadow(0 1px 3px #000a)}
#w-anzeige .knapp b{color:#ff8650}#w-anzeige .gr b{font-size:30px}
.w-knopf{position:absolute;width:58px;height:58px;border-radius:50%;padding:0;background:#0a101480;color:#eef3f2;border:2px solid #ffffff4d;display:grid;place-items:center;pointer-events:auto;touch-action:none}
.w-knopf svg{width:27px;height:27px;pointer-events:none}.w-knopf.an{background:#e2682a;color:#140a05;border-color:#ff9458}.w-knopf.leer{opacity:.38}
#w-feuer{width:88px;height:88px;right:calc(max(20px,env(safe-area-inset-right)) + 46px);bottom:calc(max(18px,env(safe-area-inset-bottom)) + 46px);background:#e2682a59;border-color:#ff945899}#w-feuer svg{width:42px;height:42px}
#w-zielen{right:calc(max(20px,env(safe-area-inset-right)) + 4px);bottom:calc(max(18px,env(safe-area-inset-bottom)) + 142px)}
#w-laden{right:calc(max(20px,env(safe-area-inset-right)) + 146px);bottom:calc(max(18px,env(safe-area-inset-bottom)) + 8px)}
#w-granate{right:calc(max(20px,env(safe-area-inset-right)) + 134px);bottom:calc(max(18px,env(safe-area-inset-bottom)) + 118px)}
#w-wechsel{right:calc(max(20px,env(safe-area-inset-right)) + 78px);bottom:calc(max(18px,env(safe-area-inset-bottom)) + 184px)}
#w-reihe{position:absolute;right:max(28px,env(safe-area-inset-right));bottom:calc(max(24px,env(safe-area-inset-bottom)) + 62px);display:flex;flex-direction:column;align-items:flex-end;gap:5px;font-size:19px;text-shadow:0 1px 6px #000c;opacity:0;transition:opacity .35s}#w-reihe.an{opacity:1}
#w-reihe div{display:flex;align-items:center;gap:9px;padding:3px 9px;color:#b9c8c8}#w-reihe div.da{background:#0a1014b3;color:#fff;border-right:3px solid #e2682a}#w-reihe svg{width:22px;height:22px}#w-reihe i{font-style:normal;color:#8fa3a5;min-width:.6em;text-align:center}
.w-touch #w-reihe{right:calc(max(20px,env(safe-area-inset-right)) + 150px);bottom:calc(max(18px,env(safe-area-inset-bottom)) + 188px)}.w-touch #w-reihe div:not(.da),.w-touch #w-reihe i{display:none}
.w-touch #w-anzeige{right:calc(max(12px,env(safe-area-inset-right)) + 66px);bottom:auto;top:max(16px,env(safe-area-inset-top));gap:16px;align-items:center}.w-touch #w-anzeige b{font-size:32px}.w-touch #w-anzeige .gr b{font-size:26px}.w-touch #w-anzeige span{font-size:18px}`;
  document.head.append(st);
  const w = document.createElement('div'); w.innerHTML = `<div id="w-kreuz"><i></i><i></i><i></i><i></i></div><div id="w-treffer"></div>
    <div id="w-anzeige"><div class="gr">${svg('granate')}<b></b></div><div class="mu"><b></b><span></span></div></div><div id="w-reihe"></div>
    ${BELEGUNG.map(b => `<button class="w-knopf" id="${b.knopf}" aria-label="${b.name}">${svg(b.id)}</button>`).join('')}`;
  hud.append(w); const q = s => w.querySelector(s); return { w, kreuz: q('#w-kreuz'), treffer: q('#w-treffer'), mu: q('.mu'), gr: q('.gr'), reihe: q('#w-reihe'), knopf: Object.fromEntries(BELEGUNG.map(b => [b.id, q('#' + b.knopf)])) };
}

export async function einrichten(spiel) {
  const { szene, kamera, ich } = spiel, welt = spiel.welt = weltstrahlen(spiel), klang = waffenton(spiel.klang), mod = await modelle(spiel), hud = anzeige(spiel.hud);
  const horcher = {}, melde = (n, w = {}) => { for (const f of horcher[n] || []) try { f(w); } catch (x) { console.error('waffen', n, x); } };
  const b = { pistole: false, granate: false, magazin: MAGAZIN, schuss: 0, granaten: 0, aktiv: 'pistole' }; for (const k in PLANET) Object.assign(b, { [k]: false, [k + 'Magazin']: 0, [k + 'Vorrat']: 0 });
  let naechste = null, zuvor = null, warSchuss = false, gespannt = true, reihenUhr = 0; const PI = () => PLANET[b.aktiv], hat = () => !!b[b.aktiv];      // naechste: Waffe, zu der gerade gewechselt wird
  let gesperrt = false, zielt = false, halt = null, schlag = 0, seitSchuss = 9, vormerk = 0, laden = null, ziehen = 1, wurf = null, wackeln = 0, streu = 0, zeit = 0, offen = false;

  // ---------- Aufbau in der Hand ----------
  const halter = new T.Group(), waffe = new T.Group(), n = {}; kamera.add(halter); halter.add(waffe); halter.traverse(o => { o.userData.ohneSpiegel = true; }); halter.visible = false;
  for (const t of ['rahmen', 'schlitten', 'abzug', 'magazin', 'hand_r', 'hand_l']) waffe.add(n[t] = mod.netz(t, true));
  const linke = new T.Group(), inHand = mod.gruppe(['granate', 'buegel', 'stift'], true), magHand = mod.netz('magazin', true), stift = inHand.children[2]; linke.add(mod.netz('hand_greif', true), inHand, magHand); magHand.position.set(0, .068, -.029); halter.add(linke); linke.visible = false;
  spiel.beleuchte(halter, { anker: kamera, hoehe: 0 });
  const feuer = muendungsfeuer(mod.projektion, mod.sicht); feuer.gruppe.position.set(0, .038, -.152); waffe.add(feuer.gruppe);
  const vorn = mod.netz('hand_greif', true); waffe.add(vorn); vorn.visible = false;      // linke Hand am Haltegriff der Waffen des Planeten
  // Munitionsanzeige auf der Rückplatte
  const tafel = document.createElement('canvas'); tafel.width = 144; tafel.height = 112; const stiftz = tafel.getContext('2d'), tafelBild = new T.CanvasTexture(tafel); tafelBild.colorSpace = T.SRGBColorSpace;
  const nahStoff = (uniforms, vertex, fragment, extra) => new T.ShaderMaterial({ uniforms: { ...mod.sicht, ...uniforms }, vertexShader: `${mod.projektion.kopf} varying vec2 vU; varying vec3 vL; void main(){ vU = uv; vL = position + versatz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); ${mod.projektion.ende} }`.replace('versatz', vertex), fragmentShader: fragment, ...extra });
  const schirm = new T.Mesh(new T.PlaneGeometry(.018, .014), nahStoff({ bild: { value: tafelBild } }, 'vec3(0.)', 'uniform sampler2D bild; varying vec2 vU; void main(){ vec3 c = texture2D(bild, vU).rgb; gl_FragColor = vec4(c * 2.1 * (.86 + .14 * cos(vU.y * 260.)) + .003, 1.); }')); schirm.position.set(0, .036, .0466); n.schlitten.add(schirm); schirm.scale.setScalar(2); schirm.position.multiplyScalar(2);
  // Leuchtpunkt: liegt optisch im Unendlichen, wandert also nicht mit dem Auge
  /** ort: Mitte der Scheibe an der Waffe */
  const visier = (ort, breite, hoehe) => { const auge = { value: V() }, mesh = new T.Mesh(new T.PlaneGeometry(breite, hoehe), nahStoff({ auge }, `vec3(${ort.map(x => x.toFixed(4)).join(', ')})`, `uniform vec3 auge; varying vec2 vU; varying vec3 vL; void main(){ vec3 d = vL - auge; vec2 w = d.xy / max(-d.z, .001); float r = length(w), s = fwidth(r) + .0004;
    float punkt = smoothstep(.0052 + s, .0052 - s, r), ring = smoothstep(.0022 + s, .0022 - s, abs(r - .034)) * step(.24, abs(fract(atan(w.y, w.x) * .63662 + .5) - .5) + .1); vec2 e = abs(vU - .5) * 2.; float rand = pow(max(e.x, e.y), 7.);
    gl_FragColor = vec4(vec3(7., .75, .22) * (punkt + ring * .5) + vec3(.02, .05, .075) * (.25 + rand + .5 * smoothstep(.5, 1., vU.y + vU.x * .3)), .04 + rand * .12); }`,
    { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); mesh.position.set(...ort); mesh.renderOrder = 5; return { mesh, auge }; };
  const { mesh: glas, auge } = visier([0, .0698, .008], .0272, .0198); glas.position.multiplyScalar(2); glas.scale.setScalar(2); n.schlitten.add(glas);

  const stoss = { z: 0, x: 0, r: 0 }, blick = { v: 0, x: 0 };        // Rückstoß der Waffe und des Blicks

  // ---------- Dinge in der Welt ----------
  const funken = teilchen(520), narben = spuren(56), wurfbahn = bahn(46), draussen = new T.Group(), licht = new T.PointLight('#ffb27a', 0, 16, 1.8); draussen.userData.ohneSpiegel = true;
  szene.add(funken.mesh, narben.mesh, wurfbahn.gruppe, draussen, licht); let lichtDauer = 1, lichtAlt = 9, lichtKraft = 0;
  const stuecke = [], lose = (g, anzahl) => { const alle = Array.from({ length: anzahl }, () => { const s = { o: g(), v: V(), w: V(), alter: 99, dauer: 6, r: .006, klang: 0 }; s.o.visible = false; draussen.add(s.o); stuecke.push(s); return s; }); let k = 0; return () => alle[k++ % anzahl]; };
  const huelse = lose(() => mod.gruppe(['huelse'], false), 10), altesMagazin = lose(() => { const g = new T.Group(), m = mod.netz('magazin', false); m.position.set(0, .068, -.029); g.add(m); return g; }, 2), buegel = lose(() => mod.gruppe(['buegel'], false), 2);
  const granaten = Array.from({ length: 5 }, () => { const o = mod.gruppe(['granate'], false), schatten = new T.Mesh(new T.PlaneGeometry(.2, .2), new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { k: { value: 1 } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float k; varying vec2 vU; void main(){ gl_FragColor = vec4(0., 0., 0., smoothstep(1., .1, length(vU)) * .6 * k); }' })); schatten.rotation.x = -Math.PI / 2; schatten.visible = o.visible = false; schatten.renderOrder = 2; draussen.add(o, schatten); return { o, schatten, p: V(), v: V(), achse: V(1, 0, 0), dreh: 0, zeit: -1, piep: 0, ruht: false }; });
  spiel.beleuchte(draussen, { anker: kamera, hoehe: -.4 });
  const leuchte = (ort, farbe, kraft, dauer) => { licht.position.copy(ort); licht.color.set(farbe); lichtKraft = kraft; lichtDauer = dauer; lichtAlt = 0; };
  const umgebung = (p, f = 1) => { const w = spiel.raum.probe(p.x, p.y, p.z), s = [0, 0, 0]; for (let i = 0; i < 18; i++) s[i % 3] += w[i] / 6 * f; return s; };
  const v1 = V(), v2 = V(), v3 = V(), q1 = new T.Quaternion(), HOCH = V(0, 1, 0);
  /** Punkt an der Waffe dorthin rechnen, wo er im Bild der Welt erscheint */
  const sichtbar = (x, y, z, aus = V()) => { waffe.localToWorld(aus.set(x, y, z)); kamera.worldToLocal(aus); aus.x *= mod.sicht.zoomW.value; aus.y *= mod.sicht.zoomW.value; return kamera.localToWorld(aus); };
  const zielStrahl = (o, d, weite) => { let best = null, ziel = null; for (const z of waffen.ziele) { const t = z.strahl?.(o, d, best ? best.abstand : weite); if (t && t.abstand < (best ? best.abstand : weite)) { best = t; ziel = z; } } return best && { treffer: best, ziel }; };
  const boden = p => { const t = welt.strahl(v3.copy(p).addScaledVector(HOCH, .05), V(0, -1, 0), 6); return Math.max(t ? t.punkt.y : -9, spiel.raum.boden(p.x, p.z)); };
  // ---------- Waffen des Planeten ----------
  const zeigeTreffer = (laut = 1) => { hud.treffer.classList.remove('an'); void hud.treffer.offsetWidth; hud.treffer.classList.add('an'); if (laut === 1) klang.treffer(); };
  const streuen = d => { const w = streu * Math.sqrt(Math.random()), a = Math.random() * 6.283; return d.addScaledVector(v1.setFromMatrixColumn(kamera.matrixWorld, 0), Math.cos(a) * w).addScaledVector(v2.setFromMatrixColumn(kamera.matrixWorld, 1), Math.sin(a) * w).normalize(); };
  /** Mit dem Daumen zielt es sich schwerer: knapp daneben zählt */
  function daumen(o, d) {
    if (!hud.w.classList.contains('w-touch') || zielStrahl(o, d, welt.strahl(o, d, 90)?.abstand ?? 90)) return null; const rechts = V().setFromMatrixColumn(kamera.matrixWorld, 0), hoch = V().setFromMatrixColumn(kamera.matrixWorld, 1);
    for (let i = 0; i < 8; i++) { const e = d.clone().addScaledVector(rechts, Math.cos(i * .785) * .022).addScaledVector(hoch, Math.sin(i * .785) * .022).normalize(), t = zielStrahl(o, e, 25); if (t && !(welt.strahl(o, e, t.treffer.abstand)?.abstand < t.treffer.abstand)) return { ...t, richtung: e }; }
    return null;
  }
  const planet = planetwaffen({
    spiel, mod, klang, b, funken, narben, draussen, stoss, blick, sichtbar, zielStrahl, umgebung, boden, leuchte, streuen, daumen, zeigeTreffer, melde, waffen: () => waffen, frei: () => frei(), seit: () => seitSchuss, zahlen: () => zahlen(), nachladen: () => nachladen(),
    laerm: (o, w) => laerm(o, w), ruetteln: k => ruetteln(k), einschlag: (t, d) => einschlag(t, d), getroffen(t, art) { zeigeTreffer(); melde('treffer', { ort: t.treffer.punkt, ziel: t.ziel, art }); },
    geschossen(dauernd) { seitSchuss = 0; if (!dauernd) { warSchuss = true; gespannt = false; } },
    nachfuellen() { const k = b.aktiv, rein = Math.min(Math.ceil(PLANET[k].magazin - b[k + 'Magazin']), b[k + 'Vorrat']); b[k + 'Magazin'] = Math.min(PLANET[k].magazin, b[k + 'Magazin'] + rein); b[k + 'Vorrat'] -= rein; zahlen(); },
  });
  const visierBolzen = visier([0, .074, -.003], .029, .025); planet.waffen.bolzen.gruppe.add(visierBolzen.mesh); for (const k of ['salve', 'schiene']) { const v = visierBolzen.mesh.clone(); planet.waffen[k].gruppe.add(v); }
  for (const k in PLANET) { const w = planet.waffen[k], a = schirm.clone(); const { schirm: hinten, pult } = PLANET[k]; a.scale.setScalar(pult ? 1.15 : 1); a.position.set(...(pult || hinten)); if (pult) a.rotation.x = -Math.PI / 3; w.gruppe.add(a); waffe.add(w.gruppe); }
  const laerm = (ort, weite) => { for (const z of waffen.ziele) z.laerm?.(ort, weite); melde('laerm', { ort, reichweite: weite }); };

  // ---------- Schießen ----------
  function einschlag(t, d) {
    const { punkt: p, normale: N, stoff } = t, hell = umgebung(v1.copy(p).addScaledVector(N, .15)), mittel = (hell[0] + hell[1] + hell[2]) / 3, b = boden(p), r = d.clone().reflect(N), weich = stoff === 'weich';
    narben.setze(stoff === 'glas' ? 1 : 0, p, N, stoff === 'glas' ? zf(.24, .36) : zf(.075, .1), stoff === 'glas' ? klemm(mittel * 1.6, .1, 1) : klemm(mittel, .02, .8));
    const v = V(), streuen = (k, l) => v.copy(N).multiplyScalar(.6).addScaledVector(r, .7).add(v2.set(zf(-1, 1), zf(-1, 1), zf(-1, 1)).multiplyScalar(k)).multiplyScalar(l);
    if (!weich) for (let i = 0; i < 15; i++) funken.setze(p, streuen(.75, zf(1.2, 5.5)), b, 0, zf(.004, .009), .002, zf(.18, .6), [9, 4.6, 1.7], 1);
    for (let i = 0; i < (weich ? 5 : 3); i++) funken.setze(v3.copy(p).addScaledVector(N, .03), streuen(.35, zf(.25, 1.1)), b, 1, .04, zf(.26, .55), zf(.5, 1.3), hell.map(c => c * .55 + .004), .5);
    for (let i = 0; i < 6; i++) funken.setze(p, streuen(.8, zf(.8, 2.8)), b, 3, zf(.006, .017), .004, zf(.7, 1.6), hell.map(c => c * (stoff === 'glas' ? .9 : .28)), 1);
    klang.einschlag(p, kamera, stoff);
  }
  function schiessen() {
    if (!b.pistole || laden || wurf || halt || ziehen > 0 || naechste || seitSchuss < FOLGE) { vormerk = halt || wurf ? 0 : .16; return; }
    vormerk = 0;
    if (!b.magazin) { seitSchuss = 0; schlag = 9; if (b.schuss) nachladen(); else { klang.leer(); melde('leer'); } return; }
    b.magazin--; seitSchuss = 0; schlag = 0; offen = b.magazin === 0; zahlen(); klang.schuss(); feuer.zuenden();
    const o = kamera.getWorldPosition(V()), d = kamera.getWorldDirection(V()), w = streu * Math.sqrt(Math.random()), a = Math.random() * 6.283, rechts = v1.setFromMatrixColumn(kamera.matrixWorld, 0), hoch = v2.setFromMatrixColumn(kamera.matrixWorld, 1);
    const grade = d.clone(); d.addScaledVector(rechts, Math.cos(a) * w).addScaledVector(hoch, Math.sin(a) * w).normalize();
    let wand = welt.strahl(o, d, 90), t = zielStrahl(o, d, wand?.abstand ?? 90);
    if (!t) { const k = daumen(o, grade); if (k) { t = k; d.copy(k.richtung); } }
    const m = sichtbar(0, .038, -.19); leuchte(m.addScaledVector(d, .3), '#ffb070', 13, .07);
    for (let i = 0; i < 2; i++) funken.setze(sichtbar(0, .038, -.16), v3.copy(d).multiplyScalar(zf(.5, 1.6)).add(v2.set(zf(-.2, .2), zf(0, .35), zf(-.2, .2))), -9, 1, .03, zf(.18, .34), zf(.5, .9), umgebung(o, .7), .22);
    if (t) { t.ziel.schaden?.(t.treffer, SCHADEN, d); zeigeTreffer(); melde('treffer', { ort: t.treffer.punkt, ziel: t.ziel, art: 'pistole' }); }
    else if (wand) einschlag(wand, d);
    // Hülse nach rechts oben
    const h = huelse(); sichtbar(.016, .046, -.05, h.o.position); h.v.copy(v1.setFromMatrixColumn(kamera.matrixWorld, 0)).multiplyScalar(zf(1.3, 1.9)).addScaledVector(HOCH, zf(1.1, 1.7)).addScaledVector(d, zf(-.5, .1)); h.v.x += ich.vx; h.v.z += ich.vz; h.w.set(zf(-25, 25), zf(-25, 25), zf(-25, 25)); h.o.quaternion.copy(kamera.quaternion); h.alter = 0; h.dauer = 7; h.r = .005; h.klang = 3; h.o.visible = true; h.o.scale.setScalar(1);
    // Rückstoß: Waffe federt, Blick wandert ein wenig nach oben
    stoss.z += zielt ? .55 : .8; stoss.x += zielt ? 2.3 : 4.6; stoss.r += zf(-1, 1) * (zielt ? .5 : 1.4); ich.neigung = Math.min(1.45, ich.neigung + (zielt ? .0045 : .008)); ich.drehung += zf(-1, 1) * .003; blick.v += zielt ? .32 : .5; glut = Math.min(.05, glut + .014);
    laerm(o, 25); melde('schuss', { ort: o, richtung: d }); if (!b.magazin && !b.schuss) spiel.hinweis('Keine Munition mehr');
  }
  /** Abzug: Pistole und Bolzenwerfer schießen beim Drücken, der Brenner brennt, solange man hält, der Schallwerfer lädt und schießt beim Loslassen */
  let gedrueckt = false;
  function abzug(an = true) {
    gedrueckt = an; const w = planet.waffen[b.aktiv]; if (!an) { w?.loslassen(); return; } if (!w) { schiessen(); return; }
    if (!hat() || laden || wurf || halt || ziehen > 0 || naechste || seitSchuss < PI().folge) { vormerk = halt || wurf ? 0 : .2; return; }
    vormerk = 0; if (b[b.aktiv + 'Magazin'] > 0) w.druecken(); else if (b[b.aktiv + 'Vorrat']) nachladen(); else { klang.leer(); melde('leer'); spiel.hinweis(LEER[b.aktiv]); }
  }
  const besitz = () => REIHE.filter(k => b[k]);
  function wechseln(name) {
    if (!b[name] || wurf || (naechste || b.aktiv) === name) { if (name === b.aktiv) naechste = null; return; }
    halt = null; wurfbahn.gruppe.visible = false; laden = null; vormerk = 0; zielen(false); ruhen(); naechste = name; klang.stoff(); zahlen(); reiheZeigen();
  }
  const ruhen = () => { for (const k in planet.waffen) (planet.waffen[k].abbrechen || planet.waffen[k].loslassen)(); };
  const weiter = (n = 1) => { const l = besitz(); if (l.length > 1) wechseln(l[(l.indexOf(naechste || b.aktiv) + n + l.length) % l.length]); };
  function nachladen() {
    if (b.aktiv === 'pistole') { pistoleLaden(); return; } if (halt) { halt = null; wurfbahn.gruppe.visible = false; return; }
    const k = b.aktiv; if (!hat() || laden || wurf || ziehen > 0 || naechste || b[k + 'Magazin'] >= PLANET[k].magazin || !b[k + 'Vorrat'] || seitSchuss < PLANET[k].folge * .5) return; ruhen(); warSchuss = false; laden = { t: 0, stufe: 0 }; zielen(false); klang.stoff();
  }
  function pistoleLaden() { if (halt) { halt = null; wurfbahn.gruppe.visible = false; return; } if (naechste || !b.pistole || laden || wurf || ziehen > 0 || b.magazin >= MAGAZIN || !b.schuss) return; laden = { t: 0, leer: b.magazin === 0, stufe: 0 }; zielen(false); klang.stoff(); }

  // ---------- Granaten ----------
  const wurfTempo = aus => kamera.getWorldDirection(aus).multiplyScalar(11.5).addScaledVector(HOCH, 2.5).add(v3.set(ich.vx * .6, 0, ich.vz * .6));
  const wurfOrt = aus => { const o = kamera.getWorldPosition(V()), h = kamera.localToWorld(aus.set(-.16, -.04, -.38)), r = v1.subVectors(h, o), l = r.length(), t = welt.strahl(o, r.divideScalar(l), l + .05); return t ? aus.copy(o).addScaledVector(r, Math.max(.02, t.abstand - .08)) : h; };
  /** Ein Schritt Flug mit Abprallen. Liefert die Aufprallstärke oder 0 */
  function flug(g, dt, r = .034) {
    let wucht = 0, rest = dt; g.v.y -= 9.81 * dt; const grund = spiel.raum.boden(g.p.x, g.p.z) + r, [x0, x1, z0, z1] = spiel.raum.grenzen;
    // Gitter und Plattenfugen haben Löcher: Der Boden der Raumdaten hält, was der Strahl nicht trifft. Ebenso die Raumgrenzen
    if (g.p.y < grund) { g.p.y = grund; g.n = HOCH; if (g.v.y < 0) { wucht = -g.v.y; g.v.y *= wucht < .7 ? 0 : -.36; const k = wucht < .7 ? Math.exp(-dt * 3.2) : .72; g.v.x *= k; g.v.z *= k; } if (g.v.length() < .16) { g.v.set(0, 0, 0); g.ruht = true; return wucht; } }
    if (g.p.x < x0 - 1.2 || g.p.x > x1 + 1.2) { g.p.x = klemm(g.p.x, x0 - 1.2, x1 + 1.2); g.v.x *= -.3; } if (g.p.z < z0 - 1.2 || g.p.z > z1 + 1.2) { g.p.z = klemm(g.p.z, z0 - 1.2, z1 + 1.2); g.v.z *= -.3; }
    for (let i = 0; i < 3 && rest > 1e-5; i++) {
      const s = g.v.length(); if (s < 1e-4) break; const d = v2.copy(g.v).divideScalar(s), weg = s * rest; let t = welt.strahl(g.p, d, weg + r); const z = zielStrahl(g.p, d, t ? t.abstand : weg + r); if (z) t = { ...z.treffer, normale: z.treffer.normale || d.clone().negate() };
      if (!t) { g.p.addScaledVector(d, weg); break; }
      const vor = Math.max(0, t.abstand - r); g.p.addScaledVector(d, Math.min(weg, vor)); rest -= vor / s; const a = g.v.dot(t.normale); g.n = t.normale; if (a >= 0) { g.p.addScaledVector(t.normale, .004); continue; }
      wucht = Math.max(wucht, -a); g.v.addScaledVector(t.normale, -a * (-a < .7 ? 1 : 1.36)); g.v.addScaledVector(v3.copy(g.v).addScaledVector(t.normale, -g.v.dot(t.normale)), -a > .7 ? -.28 : -Math.min(1, dt * 3.2)); g.p.addScaledVector(t.normale, .002);
      if (t.normale.y > .7 && g.v.length() < .16) { g.v.set(0, 0, 0); g.ruht = true; break; }
    }
    return wucht;
  }
  const probe = { p: V(), v: V(), n: HOCH, ruht: false };
  function vorschau() { probe.ruht = false; wurfOrt(probe.p); wurfTempo(probe.v); const l = [probe.p.clone()]; let prall = 0; for (let t = 0; t < ZUENDER && !probe.ruht && prall < 2; t += .03) { if (flug(probe, .03) > .7) prall++; l.push(probe.p.clone()); } wurfbahn.zeige(l, probe.n); }
  function halten() { if (!b.granate || halt || wurf || laden || ziehen > 0 || naechste) return; ruhen(); if (!b.granaten) { klang.leer(); spiel.hinweis('Keine Granaten'); return; } halt = { t: 0, los: false, gezogen: false }; zielen(false); klang.stoff(); }
  const loslassen = () => { if (halt) halt.los = true; };
  function werfen() {
    halt = null; wurf = { t: 0, weg: false }; wurfbahn.gruppe.visible = false; b.granaten--; zahlen(); klang.wurf();
  }
  function abwurf() {
    const g = granaten.find(x => x.zeit < 0) || granaten[0]; wurfOrt(g.p); wurfTempo(g.v); g.zeit = 0; g.piep = .3; g.ruht = false; g.dreh = 13; g.achse.set(zf(-1, 1), zf(-.3, .3), zf(-1, 1)).normalize(); g.o.quaternion.copy(kamera.quaternion); g.o.visible = g.schatten.visible = true; g.o.position.copy(g.p);
    const s = buegel(); s.o.position.copy(g.p); s.o.quaternion.copy(kamera.quaternion); s.v.copy(g.v).multiplyScalar(.45).add(v3.set(zf(-1, 1), 1.6, zf(-1, 1))); s.w.set(zf(-14, 14), zf(-14, 14), zf(-14, 14)); s.alter = 0; s.dauer = 8; s.r = .008; s.klang = 2; s.o.visible = true; s.o.scale.setScalar(1); melde('wurf', { ort: g.p.clone(), granate: g.o });
  }
  function sprengen(ort, radius = RADIUS, menge = WUCHT) {
    const p = ort.clone(), unten = boden(p), hell = umgebung(p), mitte = p.clone(); mitte.y = Math.max(p.y + .12, unten + .22); const v = V(), rund = l => { v.set(zf(-1, 1), zf(-.3, 1), zf(-1, 1)).normalize().multiplyScalar(l); return v; };
    leuchte(v1.copy(mitte).addScaledVector(HOCH, .35), '#ffa050', 190, .55);
    for (let i = 0; i < 26; i++) funken.setze(v2.copy(mitte).add(rund(zf(0, .25))), rund(zf(1.5, 7.5)), unten, 2, .3, zf(.9, 1.9), zf(.28, .62), [1, 1, 1], zf(.8, 1.3));
    for (let i = 0; i < 80; i++) funken.setze(mitte, rund(zf(4, 15)), unten, 0, zf(.008, .02), .003, zf(.4, 1.5), [11, 5, 1.6], 1);
    for (let i = 0; i < 30; i++) funken.setze(mitte, rund(zf(3, 10)), unten, 3, zf(.015, .06), .01, zf(1.2, 2.6), hell.map(c => c * .22 + .002), 1);
    for (let i = 0; i < 22; i++) funken.setze(v2.copy(mitte).add(rund(zf(0, .5))), rund(zf(.8, 4.2)), unten, 1, .5, zf(1.5, 2.9), zf(2.2, 4.8), hell.map(c => c * .5 + .012), zf(.75, 1.2), zf(.05, .35));
    if (mitte.y - unten < 1) { for (let i = 0; i < 18; i++) { const w = i / 18 * 6.283; funken.setze(v2.set(p.x, unten + .1, p.z), v.set(Math.cos(w) * zf(5, 9), .25, Math.sin(w) * zf(5, 9)), unten, 1, .25, zf(.8, 1.4), zf(.7, 1.5), hell.map(c => c * .5 + .004), .45); } narben.setze(2, v2.set(p.x, unten, p.z), HOCH, zf(1.7, 2.2), .1); }
    klang.explosion(p, kamera); const d = p.distanceTo(kamera.position); ruetteln(klemm(1.25 - d / 13)); for (const z of [...waffen.ziele]) z.explosion?.(p, radius, menge); laerm(p, 40); melde('explosion', { ort: p, radius });
  }

  // ---------- Bewegung ----------
  const lage = { z: 0, x: 0, r: 0 }; let glut = 0, ads = 0, renn = 0, tr = 0, traeg = { x: 0, y: 0 }, letzteD = 0, letzteN = 0, traum = 0, greif = 0, senken = 0;
  const ruetteln = k => { traum = klemm(traum + k * ich.bewegung); };
  function zielen(an) { an = an && hat() && !laden && !halt && !wurf && !naechste && ziehen < .3; if (an === zielt) return; zielt = an; hud.knopf.zielen.classList.toggle('an', an); klang.zielen(an); melde('zielen', { an }); }
  function bewegen(dt) {
    const tempo = Math.hypot(ich.vx, ich.vz), c = Math.cos(ich.drehung), si = Math.sin(ich.drehung), quer = ich.vx * c - ich.vz * si; let dd = ich.drehung - letzteD; if (Math.abs(dd) > 1) dd = 0; const dn = ich.neigung - letzteN; letzteD = ich.drehung; letzteN = ich.neigung;
    ads = zieh(ads, zielt ? 1 : 0, 15, dt); renn = zieh(renn, tempo > 3 && !zielt && !laden && !halt && !wurf && seitSchuss > .5 ? 1 : 0, 8, dt); ich.ruhe = 1 - .45 * ads; if (ads < .02) ich.ruhe = 1;
    if (dt > 0) { traeg.x = zieh(traeg.x, klemm(dd / dt * .012, -.07, .07), 10, dt); traeg.y = zieh(traeg.y, klemm(dn / dt * .012, -.06, .06), 10, dt); }
    { const n = Math.ceil(dt / .017), h = dt / n; for (let i = 0; i < n; i++) for (const k in lage) { stoss[k] += (-lage[k] * (k === 'z' ? 420 : 360) - stoss[k] * (k === 'z' ? 30 : 27)) * h; lage[k] += stoss[k] * h; } }      // in kleinen Schritten, sonst schaukelt sich die Feder unter 25 Bildern je Sekunde auf
    blick.v += (-blick.x * 190 - blick.v * 23) * dt; blick.x += blick.v * dt; glut = zieh(glut, 0, 5, dt); streu = (.016 + Math.min(tempo, 4) * .007 + glut) * (1 - ads) + (.0012 + glut * .22) * ads; if (PI()) streu *= PI().streu / .016;
    // Grundhaltung: Hüfte, im Anschlag liegt das Visier genau in der Bildmitte
    const a = sanft(ads), schmal = kamera.aspect < 1, w = ich.phase * Math.PI, wi = ich.wippen * (1 - .8 * a), atem = Math.sin(zeit * 1.4) * (1 - .75 * a), P = waffe.position, R = waffe.rotation, hx = schmal ? .05 : .098;
    const art = PI(), pw = planet.waffen[b.aktiv]; if (art) { const [x0, y0, z0] = art.huefte, [x1, y1, z1] = art.anschlag; P.set(T.MathUtils.lerp(schmal ? x0 * .55 : x0, schmal ? x1 * .5 : x1, a), T.MathUtils.lerp(y0, y1, a), T.MathUtils.lerp(z0, z1, a)); }
    else P.set(hx * (1 - a), T.MathUtils.lerp(-.148, -.0698, a), T.MathUtils.lerp(-.3, -.205, a)); R.set(.012 * (1 - a), .06 * (1 - a), -.02 * (1 - a));
    P.x += Math.cos(w) * .009 * wi - traeg.x * -.22 * (1 - .7 * a) - quer * .0018 * (1 - a); P.y += -Math.abs(Math.sin(w)) * .010 * wi + atem * .0016 + traeg.y * .16 * (1 - .7 * a); R.y += traeg.x * .9 * (1 - .85 * a); R.x += -traeg.y * .8 * (1 - .85 * a) + atem * .003; R.z += -quer * .013 * (1 - .6 * a) + traeg.x * .6 * (1 - a) + Math.cos(w) * .012 * wi;
    const e = renn; P.x -= .035 * e; P.y -= .035 * e; P.z += .03 * e; R.y += .62 * e; R.x -= .2 * e; R.z += .16 * e;
    P.z += lage.z * (1 - .2 * a); P.y += lage.x * .03 * (1 - a); R.x += lage.x * (1 - .45 * a); R.z += lage.r * .5; R.y += lage.r * .25;
    if (naechste) { senken = Math.min(1, senken + dt / .2); const k = senken * senken; P.y -= .3 * k; R.x -= .8 * k; R.z += .25 * k; if (senken >= 1) { zuvor = b.aktiv; b.aktiv = naechste; naechste = null; senken = 0; ziehen = 1; seitSchuss = schlag = 9; warSchuss = false; gespannt = true; ads = 0; if (b.aktiv === 'schall' || PI()?.visier) klang.hochfahren(); else if (b.aktiv === 'brenner') klang.zuenden(); else klang.schlitten(); zahlen(); melde('wechsel', { waffe: b.aktiv }); } } else senken = 0;
    if (ziehen > 0) { ziehen = Math.max(0, ziehen - dt / .5); const k = ziehen * ziehen; P.y -= .26 * k; R.x -= 1. * k; R.z += .35 * k; }
    // Schlitten, Abzug
    const s = seitSchuss, f = schlag < 1 ? (s < .035 ? s / .035 : offen ? 1 : 1 - sanft(s, .05, .115)) : offen ? 1 : 0; n.schlitten.position.z = .034 * (offen && s > .035 ? .94 : f); n.abzug.position.z = .0045 * (s < .11 ? 1 - sanft(s, .05, .11) : 0);
    // Nachladen
    let lw = 0; n.magazin.visible = true; n.magazin.position.set(0, 0, 0); magHand.visible = false; inHand.visible = false;
    if (laden && pw) {
      const t = laden.t += dt, [dx, dy, dz, kipp] = pw.ladeweg(t); P.x += dx * kipp; P.y += (dy + .09) * kipp; P.z += dz * kipp; R.z -= .3 * kipp; R.x += .26 * kipp; R.y -= .32 * kipp;
      while (laden && laden.stufe < pw.ladestufen.length && t > pw.ladestufen[laden.stufe][0]) pw.ladestufen[laden.stufe++][1](); if (t >= art.laden) { laden = null; melde('nachgeladen', { magazin: b[b.aktiv + 'Magazin'] }); }
    } else if (laden) {
      const t = laden.t += dt, ende = laden.leer ? 1.75 : 1.45, kipp = sanft(t, 0, .22) * (1 - sanft(t, ende - .3, ende)); lw = sanft(t, .05, .28) * (1 - sanft(t, 1.12, 1.4));
      P.x -= .035 * kipp; P.y += .1 * kipp; P.z -= .035 * kipp; R.z -= .42 * kipp; R.x += .34 * kipp; R.y += .22 * kipp;
      const raus = klemm((t - .24) / .22), weg = raus * raus * .16; if (t < 1) n.magazin.position.set(0, -weg, weg * .17); n.magazin.visible = t < .46 || t > 1;
      if (t > .24 && laden.stufe === 0) { laden.stufe = 1; klang.magazinRaus(); stoss.x -= .6; }
      if (t > .46 && laden.stufe === 1) { laden.stufe = 2; const m = altesMagazin(); sichtbar(0, -.24, .06, m.o.position); waffe.getWorldQuaternion(m.o.quaternion); m.v.set(ich.vx, -1.9, ich.vz); m.w.set(zf(-3, 3), 0, zf(-3, 3)); m.alter = 0; m.dauer = 9; m.r = .012; m.klang = 2; m.o.visible = true; m.o.scale.setScalar(1); }
      if (t > .98 && laden.stufe === 2) { laden.stufe = 3; klang.magazinRein(); stoss.x += 1.5; stoss.z -= .25; const rein = Math.min(MAGAZIN - b.magazin, b.schuss); b.magazin += rein; b.schuss -= rein; zahlen(); }
      if (laden.leer && t > 1.36 && laden.stufe === 3) { laden.stufe = 4; offen = false; seitSchuss = .05; schlag = 0; klang.schlitten(); stoss.z -= .3; stoss.x -= 1; }
      const k = t < 1 ? 1 - sanft(t, .44, .76) * .84 - sanft(t, .88, .985) * .16 : sanft(t, 1.06, 1.3); if (linke.parent !== waffe) waffe.add(linke); linke.visible = t > .46 && t < 1.32; magHand.visible = t < 1; linke.position.set(-.05 * k, -.068 - .27 * k, .029 + .09 * k); linke.rotation.set(-.17, 0, .25 * k); if (t > 1) magHand.visible = false;
      if (t >= ende) { laden = null; linke.visible = false; melde('nachgeladen', { magazin: b.magazin }); }
    }
    // Granate in der linken Hand
    greif = zieh(greif, halt || wurf && wurf.t < .45 ? 1 : 0, halt ? 13 : 9, dt); if (!laden) {
      const k = sanft(greif), wt = wurf ? wurf.t : 0; if (linke.parent !== halter) halter.add(linke); linke.visible = k > .02 && !(wurf && wt > .42); lw = Math.max(lw, k); if (wurf) wurf.t += dt;
      const hol = wurf ? sanft(wt, 0, .12) * (1 - sanft(wt, .1, .2)) : 0, vor = wurf ? sanft(wt, .1, .26) : 0;
      linke.position.set((schmal ? -.075 : -.135) + .05 * vor, -.115 - .28 * (1 - k) + .1 * hol + .06 * vor - .3 * sanft(wt, .24, .42), -.37 + .16 * hol - .2 * vor + .08 * (1 - k)); linke.rotation.set(.18 + .7 * hol - 1.2 * vor, -.2, -.22 + Math.sin(zeit * 2) * .006); inHand.visible = !(wurf && wurf.weg);
      P.x += .035 * k; P.y -= .045 * k; R.z -= .22 * k; R.x += .1 * k;
      if (halt) { halt.t += dt; if (halt.t > .3 && !halt.gezogen) { halt.gezogen = true; klang.stift(); } stift.position.set(-.2 * sanft(halt.t, .28, .42), .02 * sanft(halt.t, .28, .42), 0); stift.visible = halt.t < .42; mod.ring.value = halt.gezogen ? .7 + .5 * Math.sin(zeit * 9) : .25; if (halt.t > .3) vorschau(); if (halt.los && halt.t > .42) werfen(); }
      else if (!wurf) { stift.visible = true; stift.position.set(0, 0, 0); }
      if (wurf && wurf.t > .17 && !wurf.weg) { wurf.weg = true; abwurf(); } if (wurf && wurf.t > .6) wurf = null;
    }
    const h = lw; n.hand_l.visible = h < .97; n.hand_l.position.set(-.1 * h, -.3 * h, .12 * h); n.hand_l.rotation.x = -.3 * h;
    const pist = b.pistole && !art; for (const t of ['rahmen', 'schlitten', 'abzug']) n[t].visible = pist; n.hand_r.visible = hat(); if (!pist) n.hand_l.visible = n.magazin.visible = false; if (art) feuer.gruppe.visible = false;
    for (const k in planet.waffen) planet.waffen[k].gruppe.visible = k === b.aktiv && b[k]; vorn.visible = !!art && hat() && h < .97; if (art) { const [x, y, z] = art.hand, zst = { seitSchuss, warSchuss, laden, gespannt }, mag = pw.bewegen(zst), g = laden ? sanft(laden.t, .03, .24) * (1 - sanft(laden.t, art.laden - .55, art.laden - .2)) : 0, [gx, gy, gz, gr] = art.greif, zu = (p, q) => p + (q - p) * g; gespannt = zst.gespannt; vorn.position.set(zu(x, gx + mag.x) - .1 * h - .06 * Math.sin(g * Math.PI), zu(y, gy + mag.y) - .3 * h, zu(z, gz + mag.z) + .12 * h); vorn.rotation.x = gr * g - .3 * h; }
    // Blick: Rückstoß, Zielvergrößerung, Erschütterung
    traum = Math.max(0, traum - dt * 1.15); const r = traum * traum; kamera.rotation.x += blick.x + r * .055 * Math.sin(zeit * 47); kamera.rotation.y += r * .045 * Math.sin(zeit * 39 + 2); kamera.rotation.z += r * .07 * Math.sin(zeit * 33 + 4); kamera.position.y += r * .03 * Math.sin(zeit * 51);
    const zo = 1 + (art ? art.zoom : .28) * a; if (Math.abs(kamera.zoom - zo) > 1e-4) { kamera.zoom = zo; kamera.updateProjectionMatrix(); } kamera.updateMatrixWorld();
    mod.sicht.zoomW.value = Math.min(1.85, kamera.aspect * 1.9) * (1 + .1 * a) / kamera.projectionMatrix.elements[5]; auge.value.copy(kamera.getWorldPosition(v1)); waffe.updateMatrixWorld(); waffe.worldToLocal(auge.value); visierBolzen.auge.value.copy(auge.value); auge.value.z -= n.schlitten.position.z;
    hud.kreuz.style.setProperty('--s', (4 + streu * innerHeight * .62).toFixed(1) + 'px'); hud.kreuz.style.opacity = hat() ? klemm(1 - (art && b.aktiv !== 'bolzen' && !art.visier ? 0 : ads * 2) - renn) * (laden ? .25 : .9) : halt ? .8 : 0;
  }
  function welttakt(dt) {
    funken.takt(dt); feuer.takt(dt); lichtAlt += dt; const l = klemm(1 - lichtAlt / lichtDauer); licht.intensity = lichtKraft * l * l;
    for (const s of stuecke) {
      if (!s.o.visible) continue; s.alter += dt; if (s.alter > s.dauer) { s.o.visible = false; continue; } if (s.alter > s.dauer - .4) s.o.scale.setScalar(Math.max(.01, (s.dauer - s.alter) / .4)); if (s.fest) { if (s.alter < .1) s.fest = false; else continue; }
      s.p = s.o.position; s.ruht = false; const w = flug(s, dt, s.r); if (w > .5) { if (s.klang-- > 0) klang.huelse(s.p, kamera, klemm(w / 3)); s.w.multiplyScalar(.5); } if (s.ruht) { s.fest = true; continue; } const o = s.w.length(); if (o > .01) s.o.quaternion.premultiply(q1.setFromAxisAngle(v1.copy(s.w).divideScalar(o), o * dt));
    }
    for (const g of granaten) {
      if (g.zeit < 0) continue; g.zeit += dt; g.piep -= dt;
      if (!g.ruht) { const w = flug(g, dt); if (w > .6) { klang.aufprall(g.p, kamera, klemm(w / 7, .12, 1)); if (w > 1.5) laerm(g.p, 8); g.dreh *= .55; g.achse.set(zf(-1, 1), zf(-1, 1), zf(-1, 1)).normalize(); } g.o.quaternion.premultiply(q1.setFromAxisAngle(g.achse, g.dreh * dt)); }
      if (g.v.lengthSq() < 5 && g.n?.y > .7) { v1.set(0, 1, 0).applyQuaternion(g.o.quaternion); v2.set(v1.x, 0, v1.z); if (v2.lengthSq() < .01) v2.set(1, 0, 0); q1.setFromUnitVectors(v1, v2.normalize()); q1.slerp(new T.Quaternion(), Math.exp(-dt * 9)); g.o.quaternion.premultiply(q1); g.dreh *= Math.exp(-dt * 5); }
      g.o.position.copy(g.p); const u = boden(g.p), h = g.p.y - u; g.schatten.position.set(g.p.x, u + .004, g.p.z); g.schatten.material.uniforms.k.value = klemm(1 - h / 1.6); g.schatten.scale.setScalar(1 + h);
      const rest = ZUENDER - g.zeit; if (g.piep < 0) { g.piep = Math.max(.07, rest * .17); klang.piep(g.p, kamera); g.blitz = .06; } g.blitz = (g.blitz || 0) - dt; mod.ring.value = g.blitz > 0 ? 3.2 : .3;
      if (rest <= 0) { g.zeit = -1; g.o.visible = g.schatten.visible = false; sprengen(g.p); }
    }
  }
  spiel.an('takt', dt => {
    zeit += dt; seitSchuss += dt; welttakt(dt); for (const k in planet.waffen) planet.waffen[k].takt(dt, k === b.aktiv && b[k] && !naechste); if (reihenUhr > 0 && (reihenUhr -= dt) <= 0) hud.reihe.classList.remove('an');
    const film = !!spiel.kameraFuehrung, da = (hat() || b.granate) && !waffen.versteckt; halter.visible = da && !film && waffen.ablage < 1; halter.position.y = -.34 * waffen.ablage ** 1.5; halter.rotation.x = -.5 * waffen.ablage; hud.w.hidden = !da;
    if (film || ich.gesperrt || ich.beschaeftigt) { if (zielt) zielen(false); halt = null; wurfbahn.gruppe.visible = false; vormerk = 0; } if (film) { if (kamera.zoom !== 1) { kamera.zoom = 1; kamera.updateProjectionMatrix(); } ads = 0; ich.ruhe = 1; return; }
    if (vormerk > 0) { vormerk -= dt; if (frei() && seitSchuss >= (PI()?.folge ?? FOLGE) && !laden && !wurf && !halt && !naechste && ziehen <= 0 && (gedrueckt || b.aktiv === 'pistole' || b.aktiv === 'bolzen')) { const g = gedrueckt; abzug(true); gedrueckt = g; } }
    const dauer = b.aktiv === 'brenner' || b.aktiv === 'salve'; if (gedrueckt && dauer && b[b.aktiv + 'Magazin'] > 0 && !planet.waffen[b.aktiv].laeuft && !laden && !wurf && !halt && !naechste && ziehen <= 0 && frei()) planet.waffen[b.aktiv].druecken(); bewegen(dt);
  });
  spiel.an('raum', () => { for (const k in planet.waffen) planet.waffen[k].leeren(); narben.leeren(); funken.leeren(); for (const s of stuecke) s.o.visible = false; for (const g of granaten) { g.zeit = -1; g.o.visible = g.schatten.visible = false; } wurfbahn.gruppe.visible = false; halt = wurf = null; lichtAlt = 9; });

  // ---------- Zahlen und Bedienung ----------
  let knopfBild = '', zahlWaffen = 0;       // Feuerknopf zeigt die Waffe in der Hand, der Wechselknopf die nächste
  function zahlen() {
    const k = b.aktiv, art = PI(), mag = art ? Math.ceil(b[k + 'Magazin']) : b.magazin, vor = art ? b[k + 'Vorrat'] : b.schuss, voll = art ? art.magazin : MAGAZIN, rot = mag <= (art ? art.knapp : 3), touch = hud.w.classList.contains('w-touch'), da = hat();
    hud.mu.querySelector('b').textContent = mag; hud.mu.querySelector('span').textContent = vor; hud.mu.classList.toggle('knapp', rot); hud.gr.querySelector('b').textContent = b.granaten; hud.mu.hidden = !da; hud.gr.hidden = !b.granate;
    for (const t of ['feuer', 'zielen', 'laden']) hud.knopf[t].hidden = !da || !touch; hud.knopf.granate.hidden = !b.granate || !touch; hud.knopf.wechsel.hidden = !touch || besitz().length < 2; hud.knopf.granate.classList.toggle('leer', !b.granaten); hud.knopf.laden.classList.toggle('leer', !vor); if (knopfBild !== (naechste || k) || zahlWaffen !== besitz().length) { zahlWaffen = besitz().length; knopfBild = naechste || k; const l = besitz(); hud.knopf.feuer.innerHTML = svg(knopfBild === 'pistole' ? 'feuer' : knopfBild); if (l.length > 1) hud.knopf.wechsel.innerHTML = svg(l[(l.indexOf(knopfBild) + 1) % l.length]); }
    // Bild auf der Rückplatte der Waffe
    const g = stiftz, lad = planet.waffen[k]?.ladung || 0, f = rot && !lad ? '#ff4a22' : '#8fe9ff'; g.fillStyle = '#03080a'; g.fillRect(0, 0, 144, 112); g.fillStyle = f; g.font = '600 86px Saira, "Arial Narrow", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(art ? String(mag) : String(mag).padStart(2, '0'), 72, 48);
    const n = k === 'pistole' ? MAGAZIN : k === 'brenner' || lad ? 12 : k === 'salve' ? 15 : voll, an = lad ? lad * n : mag / voll * n, w = 128.4 / n; for (let i = 0; i < n; i++) { g.globalAlpha = i < an ? 1 : .18; g.fillRect(9 + i * w, 93, w - 3.2, 11); } g.globalAlpha = 1; tafelBild.needsUpdate = true;
  }
  /** Liste der Waffen kurz einblenden */
  function reiheZeigen() { hud.reihe.innerHTML = besitz().map(k => `<div class="${k === (naechste || b.aktiv) ? 'da' : ''}">${svg(k)}<span>${NAMEN[k]}</span><i>${REIHE.indexOf(k) + 1}</i></div>`).join(''); hud.reihe.classList.add('an'); reihenUhr = 2.2; }
  document.fonts?.load('600 80px Saira').then(zahlen).catch(() => {});
  const frei = () => spiel.laeuft && !spiel.kameraFuehrung && !gesperrt && !ich.gesperrt && !ich.beschaeftigt && !waffen.versteckt, TUN = { wechsel: () => weiter(1), feuer: () => abzug(true), zielen: () => zielen(!zielt), laden: nachladen, granate: halten };
  spiel.canvas ??= spiel.renderer.domElement; const c = spiel.canvas, gefangen = () => document.pointerLockElement === c;
  addEventListener('mousedown', e => { if (!gefangen() || !frei()) return; if (e.button === 0) abzug(true); else if (e.button === 2) zielen(true); });
  addEventListener('mouseup', e => { if (e.button === 2) zielen(false); else if (e.button === 0 && gedrueckt) abzug(false); });
  let radAb = 0; addEventListener('wheel', e => { if (!gefangen() || !frei() || !e.deltaY || radAb > performance.now()) return; radAb = performance.now() + 160; weiter(Math.sign(e.deltaY)); }, { passive: true });
  addEventListener('keydown', e => { if (e.repeat || !frei()) return; if (e.code === 'KeyR') nachladen(); else if (e.code === 'KeyG') halten(); else if (e.code === 'KeyQ') { if (b[zuvor]) wechseln(zuvor); else weiter(1); } else if (/^Digit[1-9]$/.test(e.code)) wechseln(REIHE[e.code[5] - 1]); });
  addEventListener('keyup', e => { if (e.code === 'KeyG') loslassen(); });
  const abbrechen = () => { gedrueckt = false; vormerk = 0; ruhen(); halt = null; wurfbahn.gruppe.visible = false; zielen(false); }; spiel.an('pause', abbrechen); addEventListener('blur', abbrechen);
  const bedienung = touch => { hud.w.classList.toggle('w-touch', touch); zahlen(); }; bedienung(spiel.geraet.touch); spiel.geraet.beiWechsel(bedienung);
  for (const [k, knopf] of Object.entries(hud.knopf)) {
    let x = 0, y = 0, id = null;
    knopf.addEventListener('pointerdown', e => { e.preventDefault(); if (!frei()) return; id = e.pointerId; x = e.clientX; y = e.clientY; knopf.setPointerCapture(id); if (k !== 'zielen') knopf.classList.add('an'); TUN[k](); });
    knopf.addEventListener('pointermove', e => { if (e.pointerId !== id || k !== 'feuer' && k !== 'granate') return; ich.schauen(e.clientX - x, e.clientY - y); x = e.clientX; y = e.clientY; });
    const los = e => { if (e.pointerId !== id) return; id = null; if (k !== 'zielen') knopf.classList.remove('an'); if (k === 'feuer') { if (e.type === 'pointerup') abzug(false); else abbrechen(); } if (k === 'granate') { if (e.type === 'pointerup') loslassen(); else abbrechen(); } }; knopf.addEventListener('pointerup', los); knopf.addEventListener('pointercancel', los); knopf.addEventListener('contextmenu', e => e.preventDefault());
  }

  // ---------- Für die anderen Teile ----------
  const ganz = (x, max) => klemm(Math.round(+x || 0), 0, max);
  const waffen = spiel.waffen = {
    ziele: new Set(), BELEGUNG, versteckt: false, /** 0 bis 1: Waffe nach unten weggesteckt, solange die Hände etwas tun */ ablage: 0, sprengen, ruetteln,
    auf(name, f) { (horcher[name] ||= new Set()).add(f); return () => horcher[name].delete(f); },
    /** Neue Waffen des Planeten kommen geladen und gleich in die Hand */
    geben(name) { if (!REIHE.includes(name) && name !== 'granate' || b[name] === true) return; const leer = !hat(); b[name] = true; if (name in PLANET) { b[name + 'Magazin'] = PLANET[name].magazin; if (leer) { b.aktiv = name; ziehen = 1; } else wechseln(name); } else if (name === 'pistole' && leer) b.aktiv = name; if (name === 'pistole') { ziehen = 1; klang.schlitten(); } zahlen(); },
    nehmen(name) { if (!REIHE.includes(name) && name !== 'granate') return; b[name] = false; if (naechste === name) naechste = null; if (b.aktiv === name) { zielen(false); laden = null; ruhen(); const l = besitz(); if (l.length) { b.aktiv = l[0]; naechste = null; ziehen = 1; } } halt = null; wurfbahn.gruppe.visible = false; zahlen(); },
    vorrat(schuss, granaten) { b.schuss = ganz(schuss, MAX_SCHUSS); b.granaten = ganz(granaten, MAX_GRANATEN); zahlen(); },
    /** mehr: { waffe, bolzen, gas, zellen }. Liefert, was wirklich eingesteckt wurde, waffe als Name und nur, wenn sie neu ist */
    sammeln(schuss = 0, granaten = 0, mehr) { const s = Math.min(ganz(schuss, 999), MAX_SCHUSS - b.schuss), g = Math.min(ganz(granaten, 99), MAX_GRANATEN - b.granaten); b.schuss += s; b.granaten += g; const dazu = { schuss: s, granaten: g };
      if (mehr) { const w = mehr.waffe; if (REIHE.includes(w) && !b[w]) { waffen.geben(w); dazu.waffe = NAMEN[w]; } for (const [k, p] of Object.entries(PLANET)) { const m = Math.min(ganz(mehr[p.menge], 999), p.max - b[k + 'Vorrat']); if (m > 0) { b[k + 'Vorrat'] += m; dazu[p.menge] = m; } } }
      zahlen(); return dazu; },
    bestand: () => ({ ...b }), wechseln, weiter, abzug, schmelzbar: planet.schmelzbar, get aktiv() { return b.aktiv; }, get flamme() { return planet.waffen.brenner.laeuft; },
    setzen(s) { b.pistole = !!s.pistole; b.granate = !!s.granate; b.magazin = ganz(s.magazin, MAGAZIN); b.schuss = ganz(s.schuss, MAX_SCHUSS); b.granaten = ganz(s.granaten, MAX_GRANATEN); for (const [k, p] of Object.entries(PLANET)) { b[k] = !!s[k]; b[k + 'Magazin'] = klemm(+s[k + 'Magazin'] || 0, 0, p.magazin); b[k + 'Vorrat'] = ganz(s[k + 'Vorrat'], p.max); }
      ruhen(); naechste = null; warSchuss = false; b.aktiv = b[s.aktiv] && REIHE.includes(s.aktiv) ? s.aktiv : besitz()[0] || 'pistole'; offen = b.magazin === 0; laden = halt = wurf = null; ziehen = 1; zahlen(); },
    /** Modell zum Hinlegen, bekommt das Licht des Raums */
    modell(name) { const g = mod.gruppe(MODELLE[name] || (name === 'pistole' ? ['rahmen', 'schlitten', 'abzug', 'magazin'] : name === 'granate' ? ['granate', 'buegel', 'stift'] : [name]), false); if (name === 'bolzen') g.children[0].position.set(0, .046, -.262); if (name === 'kern') g.children[0].position.set(0, .072, .12); if (name === 'spule') g.children[0].position.set(.024, -.017, .06); if (name === 'magazin') g.children[0].position.set(0, .068, -.029); g.userData.lichtAus = spiel.beleuchte(g, { hoehe: .08 }); return g; },
    /** Ganze Waffe für eine Vitrine */
    schaustueck(name) { return MODELLE[name] ? waffen.modell(name) : null; },
    get gesperrt() { return gesperrt; }, set gesperrt(v) { gesperrt = !!v; if (v) abbrechen(); },
    schiessen: () => abzug(true), nachladen, zielen, halten, loslassen,
  };
  // Bis der Trainingsraum die Waffen ausgibt, ist man von Anfang an bewaffnet
  b.pistole = b.granate = true; b.schuss = 36; b.granaten = 2; zahlen();
  // Alle Shader jetzt übersetzen, sonst ruckelt der erste Schuss
  const zu = []; for (const g of [halter, draussen, wurfbahn.gruppe]) g.traverse(o => { if (!o.visible) { o.visible = true; zu.push(o); } }); spiel.renderer.compile(szene, kamera); zu.forEach(o => { o.visible = false; });
  spiel.melde('waffen', waffen);
}
