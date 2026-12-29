// Zwei bewegliche Handschuhe mit Armen für alles, was man anfasst. Ein Netz (daten/waffen/griff.bin, gebaut von waffen_modell.py hand_offen),
// gebogen über Knochen; die linke Hand ist das Spiegelbild der rechten. Maße in Metern, Hand flach: Finger nach -z, Handfläche nach -y, Handgelenk im Ursprung.
import * as T from './three.min.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sanft = (x, a = 0, b = 1) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// Gelenke wie in waffen_modell.py (dort in mm, y nach vorn): Wurzel, Mittelgelenk, Endgelenk, Spitze
const FINGER = [[-31, 92, [42, 25, 19], -.07], [-10, 96, [46, 28, 20], -.02], [11, 92, [43, 26, 19], .03], [31, 83, [34, 20, 17], .09]].map(([x, y, l, s]) => { const p = [V(x, 0, -y)]; for (const d of l) p.push(p.at(-1).clone().add(V(d * Math.sin(s), 0, -d * Math.cos(s)))); return p; });
const KETTEN = [[V(-27, -8, -30), V(-50, -13, -58), V(-61, -14, -85), V(-67, -14, -107)], ...FINGER].map(k => k.map(p => p.multiplyScalar(.001)));
const UNTERARM = .31, OBERARM = .31;

/** Fingerhaltungen. d: Daumen [Gegenstellung, Beugung vorn, Beugung hinten], f: je Finger Beugung am Knöchel und in den beiden Gelenken, s: Spreizung */
export const HALTUNG = {
  locker: { d: [.35, .15, .2], f: [[.25, .35], [.32, .42], [.38, .48], [.45, .5]], s: .02 },
  flach: { d: [.12, 0, .05], f: [[.04, .06], [.03, .06], [.03, .06], [.05, .08]], s: .05 },
  offen: { d: [.3, .0, .1], f: [[.12, .22], [.1, .2], [.12, .22], [.16, .26]], s: .1 },
  greif: { d: [1.15, .35, .5], f: [[.95, 1.15], [1, 1.2], [1.05, 1.2], [1.1, 1.2]], s: 0 },        // Stange, Hebel, Radkranz
  haken: { d: [.5, .3, .4], f: [[.55, 1.25], [.55, 1.3], [.6, 1.3], [.65, 1.3]], s: 0 },            // Schubladengriff
  umfasst: { d: [1.0, .1, .3], f: [[.55, .72], [.58, .75], [.6, .78], [.65, .8]], s: .02 },         // Zelle, Flasche, Zylinder mit 5 bis 7 cm
  zange: { d: [.95, .42, .38], f: [[.78, .62], [.85, .72], [1.05, 1.0], [1.15, 1.1]], s: 0 },       // Daumen gegen Zeigefinger: Schlüssel, Papier, Regler
  zeigt: { d: [.95, .5, .6], f: [[.10, .12], [1.15, 1.35], [1.25, 1.4], [1.3, 1.4]], s: 0 },        // Taste
  faust: { d: [1.05, .55, .7], f: [[1.3, 1.45], [1.32, 1.5], [1.34, 1.5], [1.36, 1.5]], s: 0 },
};
const mischen = (a, b, k) => ({ d: a.d.map((v, i) => v + (b.d[i] - v) * k), f: a.f.map((v, i) => v.map((w, j) => w + (b.f[i][j] - w) * k)), s: a.s + (b.s - a.s) * k });

/** Die Helmlampe sitzt dicht an allem, was man in Händen hält: Abstand strecken, damit helle Flächen nicht ausbrennen */
export function nahlicht(stoff, k = 3.2) {
  const vorher = stoff.onBeforeCompile, schluessel = stoff.customProgramCacheKey;
  stoff.onBeforeCompile = function (s, r) { vorher.call(this, s, r); s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replace('#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )', `geometryPosition = - vViewPosition * ${k.toFixed(1)};\n#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )`)); };
  stoff.customProgramCacheKey = function () { return schluessel.call(this) + 'nah' + k; }; return stoff;
}

async function laden(spiel) {
  const hole = async n => { const a = await fetch('daten/waffen/griff' + n); if (!a.ok) throw new Error('griff' + n); return a.blob(); };
  const bild = async (n, farbe) => { const t = new T.Texture(await createImageBitmap(await hole(n), { imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); t.flipY = false; t.anisotropy = spiel.geraet.feinheit; if (farbe) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; };
  const [roh, map, werte, normalMap] = await Promise.all([hole('.bin').then(d => new Response(d.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), bild('_f.webp', true), bild('_m.webp'), bild('_n.webp')]);
  const l = new DataView(roh).getUint32(0, true), t = JSON.parse(new TextDecoder().decode(new Uint8Array(roh, 4, l))).teile[0], ab = 4 + l, n = t.ecken, q = new Int16Array(roh, ab + t.felder.position, n * 4), d = new Int32Array(roh, ab + t.index, t.anzahl), ix = new Uint16Array(d.length);
  for (let i = 0, s = 0; i < d.length; i++) ix[i] = s += d[i];
  const pos = new Float32Array(n * 3), platte = new Uint8Array(n), knochen = new Uint8Array(n * 4), gewicht = new Float32Array(n * 4), mitten = new Map();
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) pos[i * 3 + k] = q[i * 4 + k] / 32767; const p = platte[i] = Math.round(q[i * 4 + 3] / 32767 * 255); if (p) { const m = mitten.get(p) || mitten.set(p, [0, 0, 0, 0]).get(p); for (let k = 0; k < 3; k++) m[k] += pos[i * 3 + k]; m[3]++; } }
  // Knochen: 0 Oberarm, 1 Unterarm, 2 Hand, dann je Finger drei (Daumen zuerst)
  const a = V(), b = V(), p = V();
  const zuteilen = starr => {
    const armab = p.z; if (armab > .012) { const k = sanft(armab, UNTERARM - .05, UNTERARM + .05); return k > 0 ? [0, k, 1, 1 - k] : [1, 1, 0, 0]; }
    let best = 1, wer = -1, stelle = 0;
    KETTEN.forEach((kette, f) => { for (let j = 0; j < 3; j++) { a.subVectors(kette[j + 1], kette[j]); b.subVectors(p, kette[j]); const u = klemm(b.dot(a) / a.lengthSq()), e = b.addScaledVector(a, -u).length() - (f ? 0 : .002); if (e < best) { best = e; wer = f; stelle = j + u; } } });
    const [w0, w1] = [KETTEN[wer][0], KETTEN[wer][1]], vorn = a.subVectors(w1, w0).normalize().dot(b.subVectors(p, w0));      // wie weit vor dem Knöchel
    if (vorn < -.010 || best > .02) { const k = sanft(armab, -.02, .012); return starr || k <= 0 ? [2, 1, 0, 0] : [1, k, 2, 1 - k]; }
    const j = Math.min(2, Math.floor(stelle)), u = stelle - j, basis = 3 + wer * 3; if (starr) return [basis + j, 1, 0, 0];
    if (vorn < .010 && j === 0) { const k = sanft(vorn, -.010, .010); return [basis, k, 2, 1 - k]; }
    if (u > .8 && j < 2) { const k = .5 * sanft(u, .8, 1); return [basis + j, 1 - k, basis + j + 1, k]; } if (u < .25 && j > 0) { const k = .5 * (1 - sanft(u, 0, .25)); return [basis + j, 1 - k, basis + j - 1, k]; }
    return [basis + j, 1, 0, 0];
  };
  const starre = new Map([...mitten].map(([k, m]) => { p.set(m[0] / m[3], m[1] / m[3], m[2] / m[3]); return [k, zuteilen(true)]; }));
  for (let i = 0; i < n; i++) { p.fromArray(pos, i * 3); const w = platte[i] ? starre.get(platte[i]) : zuteilen(false); knochen[i * 4] = w[0]; gewicht[i * 4] = w[1]; knochen[i * 4 + 1] = w[2]; gewicht[i * 4 + 1] = w[3]; }
  const g = new T.BufferGeometry(); g.setIndex(new T.BufferAttribute(ix, 1)); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(new Int16Array(roh, ab + t.felder.normal, n * 4), 4, true)); g.setAttribute('uv', new T.BufferAttribute(new Uint16Array(roh, ab + t.felder.uv, n * 2), 2, true));
  g.setAttribute('skinIndex', new T.BufferAttribute(knochen, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(gewicht, 4));
  const stoff = new T.MeshStandardMaterial({ map, roughnessMap: werte, metalnessMap: werte, aoMap: werte, normalMap, roughness: 1, metalness: 1 }); stoff.normalScale.set(1, -1);
  return { g, stoff: nahlicht(stoff) };
}

const X = V(1), Y = V(0, 1), Z = V(0, 0, 1), q1 = new T.Quaternion(), q2 = new T.Quaternion(), m1 = new T.Matrix4();
/** Ein Arm. seite: 1 rechts, -1 links. Alles wird in Weltkoordinaten gestellt */
class Hand {
  constructor({ g, stoff }, seite) {
    this.seite = seite; this.gruppe = new T.Group(); this.gruppe.scale.x = seite; const K = this.K = Array.from({ length: 18 }, () => new T.Bone()), netz = this.netz = new T.SkinnedMesh(g, stoff);
    const [ober, unter, hand] = K; netz.add(ober, unter, hand); KETTEN.forEach((kette, f) => { let e = hand; for (let j = 0; j < 3; j++) { const b = K[3 + f * 3 + j]; b.position.copy(kette[j]); if (j) b.position.sub(kette[j - 1]); e.add(b); e = b; } });
    ober.position.z = UNTERARM; netz.frustumCulled = false; netz.updateMatrixWorld(true); netz.bind(new T.Skeleton(K)); this.gruppe.add(netz); this.gruppe.visible = false; this.gruppe.userData.ohneSpiegel = netz.userData.ohneSpiegel = true;
    this.haelt = new T.Group(); hand.add(this.haelt); this.haltung = HALTUNG.locker; this.stelle(HALTUNG.locker);
  }
  /** Finger biegen */
  stelle(h) {
    this.haltung = h; const K = this.K; K[3].quaternion.setFromAxisAngle(Z, h.d[0]).multiply(q1.setFromAxisAngle(Y, -h.d[1])); K[4].quaternion.setFromAxisAngle(Y, -h.d[2]); K[5].quaternion.setFromAxisAngle(Y, -h.d[2] * .8);
    h.f.forEach(([a, b], i) => { const e = 6 + i * 3; K[e].quaternion.setFromAxisAngle(Y, -(i - 1.4) * h.s).multiply(q1.setFromAxisAngle(X, -a)); K[e + 1].quaternion.setFromAxisAngle(X, -b); K[e + 2].quaternion.setFromAxisAngle(X, -b * .62); });
  }
  /** Punkt der Hand in ihren eigenen Koordinaten (rechte Hand): 'griff' Mitte der geschlossenen Finger, 'spitze' Zeigefinger, 'zange' zwischen Daumen und Zeigefinger, 'ballen' Handfläche */
  punkt(name, h = this.haltung) {
    if (name === 'griff') return V(.002, -.034, -.088); if (name === 'ballen') return V(0, -.022, -.070);
    const alt = this.haltung; this.stelle(h); const spitze = f => { const p = V(...KETTEN[f][3].clone().sub(KETTEN[f][2]).toArray()); if (name !== 'spitze') p.y -= f ? .007 : 0; for (let j = 2; j >= 0; j--) { const b = this.K[3 + f * 3 + j]; p.applyQuaternion(b.quaternion).add(b.position); } return p; };
    const p = name === 'spitze' ? spitze(1).add(V(0, 0, -.006)) : spitze(1).lerp(spitze(0), .5); this.stelle(alt); return p;
  }
  /** Hand stellen: Handgelenk, Drehung (rechte Hand), Schulter, alles in der Welt */
  setze(ort, dreh, schulter) {
    const s = this.seite, [ober, unter, hand] = this.K, w = V(ort.x * s, ort.y, ort.z), sch = V(schulter.x * s, schulter.y, schulter.z);      // im Spiegel rechnen, die Gruppe spiegelt zurück
    hand.position.copy(w); hand.quaternion.copy(dreh); if (s < 0) { hand.quaternion.y *= -1; hand.quaternion.z *= -1; }
    const r = sch.clone().sub(w), l = r.length(), f = Math.max(1, l / (UNTERARM + OBERARM - .01)), U = UNTERARM * f, O = OBERARM * f; ober.scale.z = unter.scale.z = f;      // zu weit weg: Der Arm wird unmerklich länger, damit sein Ende nie ins Bild kommt
    // Ellbogen: nach unten und außen
    r.divideScalar(l); const e = (U ** 2 - O ** 2 + l * l) / (2 * l), hoch = Math.sqrt(Math.max(0, U ** 2 - e * e)), aus = V(.55, -1, .1); aus.addScaledVector(r, -aus.dot(r)).normalize(); const ell = w.clone().addScaledVector(r, e).addScaledVector(aus, hoch);
    const oben = Y.clone().applyQuaternion(hand.quaternion), hinten = Z.clone().applyQuaternion(hand.quaternion);
    const richte = (b, von, nach) => { const z = nach.clone().sub(von).normalize(), y = oben.clone().addScaledVector(z, -oben.dot(z)); if (y.lengthSq() < .04) y.copy(hinten).negate().addScaledVector(z, hinten.dot(z)); y.normalize(); const x = V().crossVectors(y, z); b.quaternion.setFromRotationMatrix(m1.makeBasis(x, y, z)); };
    unter.position.copy(w); richte(unter, w, ell); ober.position.copy(ell); richte(ober, ell, sch);
  }
}
/** Drehung der Hand aus Fingerrichtung und Richtung, in die die Handfläche zeigt */
export function richtung(finger, flaeche, aus = new T.Quaternion()) { const z = finger.clone().normalize().negate(), y = flaeche.clone().negate(); y.addScaledVector(z, -y.dot(z)).normalize(); return aus.setFromRotationMatrix(m1.makeBasis(V().crossVectors(y, z), y, z)); }

export async function haende(spiel) {
  const teile = await laden(spiel), rechts = new Hand(teile, 1), links = new Hand(teile, -1), gruppe = new T.Group(); gruppe.add(rechts.gruppe, links.gruppe); gruppe.userData.ohneSpiegel = true; spiel.szene.add(gruppe);
  spiel.beleuchte(gruppe, { anker: spiel.kamera, hoehe: -.25 });
  return { rechts, links, gruppe, mischen };
}
