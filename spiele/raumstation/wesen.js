// Die Körper der Kreaturen: Laden, nasse Haut, Skelett und Bewegung. Alle Bewegung wird gerechnet (Schritte, Greifen, Atmen), es gibt keine Filmdaten.
// Modelle und Texturen entstehen in werkzeug/raumstation/aliens.
import * as T from './three.min.js';
import { allgemein } from './material.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = () => new T.Quaternion();
export const klemme = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), misch = (a, b, k) => a + (b - a) * k, weich = (a, b, x) => { x = klemme((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const welle = (t, s) => Math.sin(t * 1.31 + s) * .5 + Math.sin(t * 2.77 + s * 2.1) * .3 + Math.sin(t * 5.93 + s * 3.7) * .2;

// ---------- Laden ----------
const vorrat = {};
/** sparsam: halbe Texturen und einfachere Haut fürs Handy */
export const vorlage = (art, renderer, sparsam = false) => vorrat[art] ||= laden(art, renderer, sparsam);
async function laden(art, renderer, sparsam) {
  const url = n => new URL(`daten/aliens/${n}`, import.meta.url), hol = async n => { const a = await fetch(url(n)); if (!a.ok) throw new Error(n); return a.blob(); };
  const bild = async n => {
    const o = { imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }; let b = await createImageBitmap(await hol(n), o); if (sparsam && b.width > 1024) { const k = await createImageBitmap(b, { ...o, resizeWidth: b.width / 2, resizeHeight: b.height / 2, resizeQuality: 'medium' }); b.close(); b = k; }
    const t = new T.Texture(b);
    t.flipY = false; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t;
  };
  const [roh, f, e, n] = await Promise.all([hol(art + '.bin'), bild(art + '_f.webp'), bild(art + '_e.webp'), bild(art + '_n.webp')]);
  const p = await new Response(roh.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), l = new DataView(p).getUint32(0, true), k = JSON.parse(new TextDecoder().decode(new Uint8Array(p, 4, l))), ab = 4 + l, F = k.felder;
  const g = new T.BufferGeometry(), roh16 = new Uint16Array(p, ab + F.pos[0], F.pos[1]), pos = new Float32Array(k.ecken * 3);
  for (let i = 0; i < k.ecken; i++) for (let j = 0; j < 3; j++) pos[i * 3 + j] = k.ur[j] + roh16[i * 4 + j] / 65535 * k.spanne;
  g.setIndex(new T.BufferAttribute(new (k.gross ? Uint32Array : Uint16Array)(p, ab + F.index[0], F.index[1]), 1)); g.setAttribute('position', new T.BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.BufferAttribute(new Int8Array(p, ab + F.nrm[0], F.nrm[1]), 4, true)); g.setAttribute('uv', new T.BufferAttribute(new Uint16Array(p, ab + F.uv[0], F.uv[1]), 2, true));
  g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(p, ab + F.knochen[0], F.knochen[1]), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(new Uint8Array(p, ab + F.gewicht[0], F.gewicht[1]), 4, true));
  g.boundingSphere = new T.Sphere(V(), 1e4); return { art, g, k, f, e, n, sparsam };
}

/** Farben von Licht, Blut und durchscheinender Haut: Station warm und rot, Nyx kalt und blau */
const STATION = { glut: '2.6, .42, .05', wunde: '.030, .004, .005', saum: '.95, .30, .22', rand: '.55, .22, .18', zahn: '.62, .58, .50', matt: '1.' }, NYX = { glut: '.16, 1.55, 1.75', wunde: '.004, .014, .036', saum: '.26, .62, .88', rand: '.20, .44, .55', zahn: '.62, .70, .74', matt: '0.' }, BEFALLEN = { ...NYX, glut: STATION.glut };
const FARBEN = { laeufer: NYX, speier: NYX, graeber: NYX, koloss: NYX, koloss_befallen: BEFALLEN };

// ---------- Haut: nass, durchscheinend, mit eingebackenen Falten ----------
function hautStoff(v, u) {
  const h = FARBEN[v.art] || STATION;
  const m = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 1, metalness: 0 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u, { bildF: { value: v.f }, bildE: { value: v.e }, bildN: { value: v.n }, zeit: allgemein.zeit });
    s.vertexShader = s.vertexShader.replace('#include <common>', 'varying vec2 vHu; varying mat3 vHaut; varying vec3 vRuhe;\n#include <common>')
      .replace('#include <skinning_vertex>', '#include <skinning_vertex>\nvHu = uv; vRuhe = position; vHaut = normalMatrix * mat3(skinMatrix);');
    const f = (a, b) => { s.fragmentShader = s.fragmentShader.replace(`#include <${a}>`, b); };
    f('common', `varying vec2 vHu; varying mat3 vHaut; varying vec3 vRuhe; uniform sampler2D bildF, bildE, bildN; uniform float glut, wunde, vergehen, zeit; vec3 eig3; float dHaut, dGlut;
      float hs(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
      float hn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(hs(i), hs(i + vec3(1,0,0)), f.x), mix(hs(i + vec3(0,1,0)), hs(i + vec3(1,1,0)), f.x), f.y), mix(mix(hs(i + vec3(0,0,1)), hs(i + vec3(1,0,1)), f.x), mix(hs(i + vec3(0,1,1)), hs(i + vec3(1,1,1)), f.x), f.y), f.z); }
      #include <common>`);
    f('map_fragment', `
      if (vergehen > 0.) { float r = hn(vRuhe * 34.) * .7 + hn(vRuhe * 90.) * .3; if (r < vergehen * 1.05) discard; }
      eig3 = texture2D(bildE, vHu).rgb; diffuseColor.rgb = pow(texture2D(bildF, vHu).rgb, vec3(2.2)); { float g = dot(diffuseColor.rgb, vec3(.3, .55, .15)), rot = clamp((diffuseColor.r - g) / (diffuseColor.r + .001) * 1.6, 0., 1.); diffuseColor.rgb = mix(diffuseColor.rgb * .8, mix(vec3(g), diffuseColor.rgb, mix(.72, 1., rot)) * mix(.74, .60, rot), ${h.matt}); if (vHu.y > 1. - 1. / 16.) diffuseColor.rgb *= vec3(${h.zahn}) * (.55 + .8 * hn(vRuhe * 130.)); } dGlut = smoothstep(.5, .62, eig3.b) * (eig3.b * 2. - 1.); dHaut = eig3.b < .5 ? eig3.b * 2. : 0.;
      float ${v.sparsam ? 'fein = .5' : 'fein = hn(vRuhe * 420.)'}, tropf = smoothstep(.56, .75, hn(vRuhe * vec3(70., 26., 70.) + vec3(0., zeit * .12, 0.)));
      if (wunde > 0.) { float w = smoothstep(1. - wunde * .55, 1.05 - wunde * .45, hn(vRuhe * 9.) * .7 + hn(vRuhe * 31.) * .3); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${h.wunde}), w * .9); eig3.g = mix(eig3.g, .12, w); }${h === STATION ? '' : `
      diffuseColor.rgb *= mix(.16, 1., smoothstep(.35, 2.4, length(vViewPosition)));     // helle Haut überstrahlt sonst im Helmlicht`}`);
    f('roughnessmap_fragment', 'float roughnessFactor = clamp(eig3.g + (fein - .5) * .22 - tropf * .20 * (1. - dGlut), .07, 1.);');
    f('metalnessmap_fragment', 'float metalnessFactor = 0.;');
    f('normal_fragment_maps', `
      if (vHu.y < 1. - 1. / 16.) { normal = normalize(vHaut * (texture2D(bildN, vHu).rgb * 2. - 1.)); if (dot(normal, normalize(vViewPosition)) < -.25) normal = -normal; }
${v.sparsam ? '' : `{ float nah = smoothstep(2.6, .7, length(vViewPosition)); if (nah > 0.) { vec3 e = vRuhe * 420.; normal = normalize(normal + vHaut * (vec3(hn(e + vec3(.9,0,0)), hn(e + vec3(0,.9,0)), hn(e + vec3(0,0,.9))) - fein) * .34 * nah); } }`}`);
    f('emissivemap_fragment', `
      if (dGlut > 0.) { float kr = hn(vRuhe * 22. + vec3(0., -zeit * .35, zeit * .2)); totalEmissiveRadiance = vec3(${h.glut}) * dGlut * glut * (.35 + 1.3 * kr * kr); }`);
    // Licht dringt in dünne Haut ein: die Schattengrenze wird rot und weich statt hart
    s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { float nv = clamp(dot(normal, normalize(vViewPosition)), 0., 1.), rand = pow(1. - nv, 3.);
        #if NUM_SPOT_LIGHTS > 0
        { vec3 zl = spotLights[0].position + vViewPosition; float ab = length(zl), nl = dot(normal, zl / ab), hell = getSpotAttenuation(spotLights[0].coneCos, spotLights[0].penumbraCos, dot(zl / ab, spotLights[0].direction)) * getDistanceAttenuation(ab, spotLights[0].distance, spotLights[0].decay);
          float um = clamp((nl + .45) / 1.45, 0., 1.) - clamp(nl, 0., 1.); reflectedLight.directDiffuse += spotLights[0].color * hell * um * dHaut * diffuseColor.rgb * vec3(${h.saum}) * RECIPROCAL_PI * 2.2; }
        #endif
        reflectedLight.indirectDiffuse += irradiance * diffuseColor.rgb * vec3(${h.rand}) * rand * dHaut * .35; }
      { float schatten = mix(eig3.r, 1., dGlut); reflectedLight.indirectDiffuse *= schatten; reflectedLight.indirectSpecular *= clamp(schatten * 1.25 - .1, 0., 1.); reflectedLight.directDiffuse *= mix(1., schatten, .55); reflectedLight.directSpecular *= mix(1., schatten, .7); }`);
  };
  m.customProgramCacheKey = () => 'alienhaut' + (v.sparsam ? '-s' : '') + h.matt + h.glut; return m;
}

// ---------- Skelett ----------
const a1 = V(), a2 = V(), a3 = V(), m1 = new T.Matrix4(), m2 = new T.Matrix4(), q1 = Q(), q2 = Q(), EINS = V(1, 1, 1);
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
/** Drehung, die die Achse d nach z und die Beugeachse n nach x legt */
function gestell(aus, d, n) { a1.copy(d).normalize(); a2.copy(n).addScaledVector(a1, -n.dot(a1)).normalize(); a3.crossVectors(a1, a2); m1.makeBasis(a2, a3, a1); return aus.setFromRotationMatrix(m1); }
const eul = new T.Euler(), dreh = (aus, x, y, z) => aus.setFromEuler(eul.set(x, y, z, 'YXZ'));

export class Rig {
  constructor(v) {
    this.k = v.k.knochen; this.nr = {}; this.k.forEach((b, i) => { this.nr[b.n] = i; });
    this.o = this.k.map(b => V(...b.o)); this.s = this.k.map(b => V(...b.s)); this.p = this.k.map(() => V()); this.q = this.k.map(Q); this.l = this.k.map(Q); this.gr = this.k.map(() => 1); this.rel = this.k.map((b, i) => b.e < 0 ? this.o[i].clone() : this.o[i].clone().sub(this.o[b.e]));
    this.knochen = this.k.map(() => { const b = new T.Bone(); b.matrixAutoUpdate = b.matrixWorldAutoUpdate = false; return b; });
    this.skelett = new T.Skeleton(this.knochen, this.o.map(o => new T.Matrix4().makeTranslation(-o.x, -o.y, -o.z)));
  }
  i(n) { return this.nr[n]; }
  lok(n, x, y = 0, z = 0) { dreh(this.l[this.nr[n]], x, y, z); }
  /** Knochen i aus dem Elternknochen und seiner eigenen Drehung */
  folge(i) { const e = this.k[i].e; this.q[i].multiplyQuaternions(this.q[e], this.l[i]); this.p[i].copy(this.rel[i]).multiplyScalar(this.gr[e]).applyQuaternion(this.q[e]).add(this.p[e]); }
  folgeN(...n) { for (const x of n) this.folge(this.nr[x]); }
  /** Zwei Knochen so beugen, dass ihr Ende auf ziel liegt; pol zeigt, wohin das Gelenk knickt */
  greife(oben, unten, ende, ziel, pol) {
    const A = this.nr[oben], B = this.nr[unten], C = this.nr[ende], r = this.ruhe ||= {}, k = r[oben] ||= this.ruheVon(A, B, C); const e = this.k[A].e;
    this.p[A].copy(this.rel[A]).multiplyScalar(this.gr[e]).applyQuaternion(this.q[e]).add(this.p[e]);
    const d = g1.copy(ziel).sub(this.p[A]); let l = d.length(); const L = klemme(l, Math.abs(k.a - k.b) * 1.02 + .02, (k.a + k.b) * .998); d.normalize();
    const h = g2.copy(pol).addScaledVector(d, -pol.dot(d)).normalize(), c = (k.a * k.a + L * L - k.b * k.b) / (2 * k.a * L), s = Math.sqrt(Math.max(0, 1 - c * c));
    const knie = g3.copy(this.p[A]).addScaledVector(d, c * k.a).addScaledVector(h, s * k.a), n = g4.crossVectors(h, d).multiplyScalar(k.vz);
    gestell(q1, g5.copy(knie).sub(this.p[A]), n); this.q[A].multiplyQuaternions(q1, k.qa); this.p[B].copy(knie);
    g6.copy(this.p[A]).addScaledVector(d, L); gestell(q1, g5.copy(g6).sub(knie), n); this.q[B].multiplyQuaternions(q1, k.qb); this.p[C].copy(g6);
  }
  ruheVon(A, B, C) {
    const u = this.o[B].clone().sub(this.o[A]), v = this.o[C].clone().sub(this.o[B]), n = V().crossVectors(u, v).normalize(), qa = gestell(Q(), u, n).invert(), qb = gestell(Q(), v, n).invert();
    return { a: u.length(), b: v.length(), qa, qb, vz: 1 };
  }
  /** Knochen i mit seiner Ruherichtung nach d ausrichten, n hält die Verdrehung */
  richte(i, d, n) {
    const r = (this.richt ||= {})[i] ||= (() => { const u = this.s[i].clone().sub(this.o[i]).normalize(), x = Math.abs(u.x) > .8 ? Z : X; return gestell(Q(), u, x).invert(); })();
    gestell(q1, d, n); this.q[i].multiplyQuaternions(q1, r);
  }
  fertig(M) { for (let i = 0; i < this.k.length; i++) { m2.compose(this.p[i], this.q[i], a1.setScalar(this.gr[i])); this.knochen[i].matrixWorld.multiplyMatrices(M, m2); } }
}
const g1 = V(), g2 = V(), g3 = V(), g4 = V(), g5 = V(), g6 = V(), h1 = V(), h2 = V(), h3 = V(), h4 = V();

/** Fuß oder Hand, die am Boden haftet und nachsetzt */
export class Tritt {
  constructor(phase, heim) { this.phase = phase; this.heim = heim; this.ort = V(); this.von = V(); this.nach = V(); this.t = 1; this.dauer = .3; this.hub = .1; this.neu = true; }
}

// ---------- Gemeinsames aller Kreaturen ----------
export class Wesen {
  constructor(v, szene, spiel) {
    this.v = v; this.art = v.art; this.rig = new Rig(v); this.ort = V(); this.lauf = V(); this.drehung = 0; this.kipp = 0; this.rollen = 0; this.oben = 1; this.zeit = Math.random() * 90; this.saat = Math.random() * 50; this.hoehe = 0;
    this.blick = null; this.maul = 0; this.kiefer = 0; this.maulIst = 0; this.kieferIst = 0; this.tempo = 0; this.phase = Math.random(); this.akt = null; this.tot = 0; this.zuck = V(); this.zuckV = V(); this.atem = Math.random() * 6; this.erregt = 0; this.boden = () => 0;
    this.kopfQ = Q(); this.gier = V(0, 1.6, 4); this.M = new T.Matrix4(); this.Mi = new T.Matrix4(); this.rumpfQ = Q(); this.tick = 0; this.tickAb = 1;
    this.u = { glut: { value: 1 }, wunde: { value: 0 }, vergehen: { value: 0 } };
    this.netz = new T.SkinnedMesh(v.g, hautStoff(v, this.u)); this.netz.bindMode = 'detached'; this.netz.bind(this.rig.skelett, new T.Matrix4()); this.netz.frustumCulled = false; this.netz.matrixAutoUpdate = false; this.netz.userData.ohneSpiegel = true;
    this.anker = new T.Object3D(); szene.add(this.anker, this.netz); this.abmelden = spiel?.beleuchte ? spiel.beleuchte(this.netz, { anker: this.anker, hoehe: this.licht || .8 }) : () => {};
  }
  setze(x, y, z, drehung) { this.ort.set(x, y ?? this.boden(x, z), z); this.hoehe = this.ort.y; if (drehung !== undefined) this.drehung = drehung; for (const t of this.tritte || []) t.neu = true; this.lauf.set(0, 0, 0); return this; }
  weg() { this.abmelden(); this.netz.removeFromParent(); this.anker.removeFromParent(); this.rig.skelett.dispose(); this.fort = true; }
  spiele(name, e = {}) { const a = this.akte[name]; if (!a) return; this.akt = { name, t: 0, dauer: e.dauer || a, seite: e.seite ?? (Math.random() < .5 ? 1 : -1), ziel: e.ziel, los: e.los, ...e }; return this.akt; }
  schau(p) { this.blick = p; }
  /** Weltpunkt in den Raum des Wesens */
  innen(p, aus) { return aus.copy(p).applyMatrix4(this.Mi); }
  welt(p, aus) { return aus.copy(p).applyMatrix4(this.M); }
  knochenOrt(n, aus = V()) { return this.welt(this.rig.p[this.rig.nr[n]], aus); }
  grund(x, z) { return this.anDecke ? this.deckeY : this.boden(x, z); }
  stoss(x, y, z) { this.zuckV.x += x; this.zuckV.y += y; this.zuckV.z += z; }
  rahmen(dt) {
    this.zeit += dt; this.atem += dt * (1.5 + this.erregt * 3.4); this.maulIst += (this.maul - this.maulIst) * (1 - Math.exp(-dt * 9)); this.kieferIst += (this.kiefer - this.kieferIst) * (1 - Math.exp(-dt * 14));
    this.zuckV.addScaledVector(this.zuck, -dt * 150).multiplyScalar(Math.exp(-dt * 11)); this.zuck.addScaledVector(this.zuckV, dt);
    // Unruhe: kurze Rucke, wie bei einem Insekt
    this.tickAb -= dt; if (this.tickAb < 0) { this.tickAb = .15 + Math.random() * (this.erregt > .5 ? .8 : 3); this.tick = (Math.random() - .5) * (Math.random() < .3 ? 1 : .35); }
    if (this.akt) { this.akt.t += dt; if (this.akt.t >= this.akt.dauer && this.akt.name !== 'sterben') { const a = this.akt; this.akt = null; a.ende?.(); } }
    this.tempo = Math.hypot(this.lauf.x, this.lauf.z); this.ort.x += this.lauf.x * dt; this.ort.z += this.lauf.z * dt;
    this.anker.position.copy(this.ort); this.anker.updateMatrixWorld();
  }
  matrix() { dreh(q2, 0, this.drehung, 0); if (this.kipp || this.rollen || this.ueber) q2.multiply(dreh(q1, this.kipp, 0, this.rollen + (this.ueber || 0))); this.M.compose(this.ort, q2, EINS); this.Mi.copy(this.M).invert(); }
  /** Schritte: jeder Fuß bleibt am Boden, bis seine Phase kommt oder er zu weit zurückbleibt */
  schreiten(dt, takt, stand, hub, weitMax, dauerMin) {
    this.phase += this.tempo * dt / takt; const T0 = this.tempo > .05 ? takt / this.tempo : 1;
    let frei = 0; for (const t of this.tritte) if (t.t < 1) frei++;
    for (const t of this.tritte) {
      this.welt(t.heim, h1); h1.y = this.grund(h1.x, h1.z);
      if (t.neu) { t.ort.copy(h1); t.neu = false; t.t = 1; }
      if (t.t < 1) {
        t.t = Math.min(1, t.t + dt / t.dauer); h2.copy(h1).addScaledVector(this.lauf, T0 * stand * .5 * klemme(this.tempo * 2)); h2.y = this.grund(h2.x, h2.z); t.nach.lerp(h2, 1 - Math.exp(-dt * 18));
        const k = t.t, e = k * k * (3 - 2 * k); t.ort.lerpVectors(t.von, t.nach, e); t.ort.y += Math.sin(k * Math.PI) * t.hub * (this.anDecke ? -1 : 1); if (t.t >= 1) { t.ort.copy(t.nach); this.beiTritt?.(t); }
      } else {
        const p = ((this.phase + t.phase) % 1 + 1) % 1, fern = Math.hypot(t.ort.x - h1.x, t.ort.z - h1.z), los = this.tempo > .15 ? (p > stand && t.letzte <= stand) || fern > weitMax * 1.35 : fern > weitMax * .3 && frei < this.tritte.length / 2 - .5;
        if (los) { t.t = 0; frei++; t.von.copy(t.ort); t.nach.copy(h1); t.dauer = Math.max(dauerMin, Math.min(.42, T0 * (1 - stand))); t.hub = hub * (.6 + .4 * Math.min(1, fern / weitMax)); }
      }
      t.letzte = ((this.phase + t.phase) % 1 + 1) % 1;
    }
  }
  nimmKopf(dt, von, sx, sy, tempo = 7) {
    // Kopf zum Ziel drehen, mit begrenztem Winkel zum Rumpf und kleinen Rucken
    const ziel = this.blick ? this.innen(this.blick, h3) : h3.set(0, von.y - .15, von.z + 3); h3.sub(von); const y = klemme(Math.atan2(h3.x, h3.z), -sx, sx), x = klemme(-Math.atan2(h3.y, Math.hypot(h3.x, h3.z)), -sy, sy);
    dreh(q1, x + this.zuck.x * .6, y + this.tick * .5, this.tick * .8 + this.neigen * .45 + this.zuck.z); this.kopfQ.slerp(q1, 1 - Math.exp(-dt * tempo)); return ziel;
  }
  neigen = 0;
  /** Strahl gegen die Knochen; liefert Abstand und Zone */
  strahl(o, d, max) {
    let best = null; h4.copy(this.ort).sub(o); const q = h4.dot(d); if (h4.lengthSq() - q * q > this.weite * this.weite || q < -this.weite) return null;
    for (let i = 0; i < this.rig.k.length; i++) {
      const b = this.rig.k[i]; if (!b.r) continue; const M = this.rig.knochen[i].matrixWorld; k1.copy(this.rig.o[i]).sub(this.rig.o[i]).applyMatrix4(M); k2.copy(this.rig.s[i]).sub(this.rig.o[i]).applyMatrix4(M);
      const r = b.r * 1.12 + .012, t = kapsel(o, d, k1, k2, r); if (t === null || t >= max || !this.trifft(b.n)) continue; const rang = t - (b.n.startsWith('kern') ? this.weite * .16 : 0);     // der Kern liegt tiefer, gilt aber als getroffen
      if (!best || rang < best.rang) best = { wesen: this, abstand: t, rang, knochen: i, zone: this.zone(b.n) };
    }
    if (best) { best.punkt = o.clone().addScaledVector(d, best.abstand); best.normale = d.clone().negate(); }
    return best;
  }
  trifft() { return true; }
}
const k1 = V(), k2 = V(), k3 = V(), k4 = V();
function kapsel(o, d, a, b, r) {
  const ba = k3.copy(b).sub(a), oa = k4.copy(o).sub(a), baba = ba.dot(ba), bard = ba.dot(d), baoa = ba.dot(oa), rdoa = d.dot(oa), oaoa = oa.dot(oa), A = baba - bard * bard; let B = baba * rdoa - baoa * bard, C = baba * oaoa - baoa * baoa - r * r * baba, h = B * B - A * C;
  if (h >= 0 && A > 1e-9) { const t = (-B - Math.sqrt(h)) / A, y = baoa + t * bard; if (y > 0 && y < baba && t > 0) return t; const e = y <= 0 ? oa : k3.copy(o).sub(b); B = d.dot(e); C = e.dot(e) - r * r; h = B * B - C; if (h > 0) { const s = -B - Math.sqrt(h); if (s > 0) return s; } }
  return null;
}

// ---------- Jäger ----------
export class Jaeger extends Wesen {
  weite = 1.9; licht = 1.2; akte = { bruellen: 2.4, schlag: .95, umarmung: 1.7, sprung: 1.0, wittern: 2.6, aufrichten: 1.4, getroffen: .5, taumeln: 1.5, sterben: 1e9 };
  constructor(v, szene, spiel) {
    super(v, szene, spiel); this.vier = 0; this.vierIst = 0; this.hocke = 0; this.hockeIst = 0;
    this.tritte = [new Tritt(0, V(.17, 0, .02)), new Tritt(.5, V(-.17, 0, .02)), new Tritt(.55, V(.30, 0, .9)), new Tritt(.05, V(-.30, 0, .9))]; this.haende = [V(.5, .9, .3), V(-.5, .9, .3)]; this.handZiel = [V(), V()];
  }
  zone(n) { return n === 'kern' ? 'kern' : /kopf|kiefer|hals2/.test(n) ? 'kopf' : /becken|lende|bauch|brust|hals1|klappe|schulter/.test(n) ? 'rumpf' : 'glied'; }
  trifft(n) { return n === 'kern' ? this.maulIst > .45 : !(n.startsWith('klappe') && this.maulIst > .45); }
  takt(dt) {
    this.rahmen(dt); const r = this.rig, t = this.zeit, a = this.akt, n = a?.name, at = a ? a.t : 0, i = x => r.nr[x]; let maul = this.maulIst, kiefer = this.kieferIst;
    this.vierIst += (this.vier - this.vierIst) * (1 - Math.exp(-dt * 5)); this.hockeIst += (this.hocke - this.hockeIst) * (1 - Math.exp(-dt * 4)); const v = weich(0, 1, this.vierIst), at_ = Math.sin(this.atem);
    let auf = 0, vor = 0, tief = this.hockeIst * .34, arme = 0, schl = 0, umf = 0, sprung = 0, schuettel = 0, schlaff = 0; const S = a?.seite || 1;
    if (n === 'bruellen') { const h = weich(0, .45, at) * (1 - weich(1.8, 2.4, at)); auf = h; maul = Math.max(maul, h); kiefer = Math.max(kiefer, h * 1.15); arme = h; schuettel = h * weich(.4, .7, at); tief += weich(0, .25, at) * (1 - weich(.25, .5, at)) * .22; }
    if (n === 'schlag') { schl = at < .36 ? -weich(0, .34, at) : misch(-1, 1, weich(.36, .52, at)) * (1 - weich(.62, .95, at)); vor = weich(.30, .5, at) * (1 - weich(.6, .95, at)) * .5; kiefer = Math.max(kiefer, weich(.1, .4, at) * (1 - weich(.6, .9, at)) * .8); }
    if (n === 'umarmung') { umf = weich(0, .5, at) * (1 - weich(1.35, 1.7, at)); maul = Math.max(maul, weich(0, .4, at) * (1 - weich(.72, .85, at)) + .7 * weich(.9, 1., at) * (1 - weich(1.3, 1.6, at))); kiefer = 1.1 * umf; vor = weich(.4, .7, at) * (1 - weich(1.3, 1.7, at)) * .6; }
    if (n === 'sprung') { sprung = weich(0, .22, at) * (1 - weich(.8, 1., at)); kiefer = sprung; maul = Math.max(maul, sprung * .8); }
    if (n === 'taumeln') { const h = weich(0, .15, at) * (1 - weich(.9, 1.5, at)); vor = -.7 * h; tief += .25 * h; maul = Math.max(maul, h); kiefer = h * .8; arme = h * .4; }
    if (n === 'wittern') { this.neigen = Math.sin(at * 2.4) * weich(0, .4, at) * (1 - weich(2.1, 2.6, at)) * 2.2; kiefer = Math.max(kiefer, .25 + .2 * Math.sin(at * 23)); } else this.neigen *= Math.exp(-dt * 5);
    if (n === 'sterben') { schlaff = weich(0, 1.1, at); maul = Math.max(maul, weich(.1, .5, at) * .75); kiefer = weich(0, .4, at); tief = 0; if (at > .9 && at < 3) this.zuckV.x += (Math.random() - .5) * 2.2 * (3 - at); }
    const ph = this.phase * Math.PI * 2, geh = klemme(this.tempo / 1.2) * (1 - v), renn = v * klemme(this.tempo / 3);
    // Becken und Wirbelsäule
    const B = i('becken'), hoch = misch(misch(1.02, .80, v) - tief, .17, schlaff) + at_ * .008 + Math.cos(ph * 2) * .022 * geh + Math.sin(ph) * .07 * renn - Math.abs(vor) * .08 + auf * .06;
    r.p[B].set(Math.sin(ph) * .035 * geh + welle(t * .6, this.saat) * .02, hoch, misch(-.05, -.42, v) + vor * .22 + umf * .1); const lag = schlaff * 1.45;
    dreh(r.q[B], misch(.16, .92, v) + tief * .5 + vor * .22 - auf * .12 + Math.sin(ph) * .12 * renn - sprung * .2 + lag, Math.sin(ph) * .10 * geh + this.zuck.y * .3 + schlaff * .3, Math.sin(ph) * .05 * geh + (a?.seite || 0) * schlaff * .5);
    const buck = misch(.19, .06, v) + tief * .32 - auf * .24 + vor * .20 + umf * .12, dre = -Math.sin(ph) * .07 * geh + schl * .30 * S + this.zuck.y;
    r.lok('lende', buck * .8 + this.zuck.x * .4, dre * .7, 0); r.lok('bauch', buck + this.zuck.x * .5 + Math.sin(ph + .7) * .10 * renn, dre, welle(t * .5, this.saat + 3) * .04); r.lok('brust', buck * .9 + at_ * .022 + this.zuck.x * .6 - Math.sin(ph) * .08 * renn, dre * .8, welle(t * .4, this.saat + 5) * .05 + this.zuck.z); r.folgeN('lende', 'bauch', 'brust');
    // Hals und Kopf
    r.lok('hals1', 0); r.folgeN('hals1'); if (n === 'sterben') this.kopfQ.slerp(dreh(q1, 1.9, .7 * S, .5), 1 - Math.exp(-dt * 3)); else this.nimmKopf(dt, r.p[i('hals1')], 1.25, .9, this.erregt > .5 ? 11 : 5);
    if (schuettel) this.kopfQ.multiply(dreh(q1, (-.30 - Math.sin(t * 31) * .05) * schuettel * dt * 12, Math.sin(t * 27) * .10 * schuettel, Math.sin(t * 22) * .10 * schuettel));
    const H1 = i('hals1'), H2 = i('hals2'), K = i('kopf'); q2.copy(r.q[i('brust')]).slerp(this.kopfQ, .42); r.q[H1].copy(q2); q2.copy(r.q[i('brust')]).slerp(this.kopfQ, .74); r.q[H2].copy(q2); r.p[H2].copy(r.rel[H2]).applyQuaternion(r.q[H1]).add(r.p[H1]); r.p[K].copy(r.rel[K]).applyQuaternion(r.q[H2]).add(r.p[H2]); r.q[K].copy(this.kopfQ);
    r.lok('kiefer', kiefer * .78 + .03 + Math.max(0, Math.sin(t * 1.7 + this.saat)) * .05); r.folgeN('kiefer');
    // Brustkorb: die Rippen klappen auf, einzeln versetzt und mit Zittern
    const zi = maul > .1 ? Math.sin(t * 38) * .02 * maul : 0; for (const [s, z] of [['L', 1], ['R', -1]]) { r.lok('klappeO' + s, -maul * .22, z * (maul * 1.22 + zi + at_ * .025), z * maul * .20); r.lok('klappeU' + s, maul * .26, z * (maul * 1.05 - zi + at_ * .025), -z * maul * .16); r.folgeN('klappeO' + s, 'klappeU' + s); }
    const kn = i('kern'), puls = Math.pow(Math.max(0, Math.sin(t * (3.2 + this.erregt * 4))), 6); r.l[kn].identity(); r.folge(kn); r.gr[kn] = 1 + .10 * puls + maul * .10; this.u.glut.value = this.tot ? this.u.glut.value * Math.exp(-dt * 1.2) : .45 + .9 * puls + maul * 1.3;
    // Beine
    this.matrix(); const T_ = this.tritte; T_[0].heim.set(.17, 0, misch(.02, -.25, v)); T_[1].heim.set(-.17, 0, misch(.02, -.25, v)); T_[2].heim.set(.27, 0, .62); T_[3].heim.set(-.27, 0, .62);
    if (!(n === 'sprung' && at > .2 && at < .75)) this.schreiten(dt, misch(1.25, 2.5, v), misch(.62, .42, v), misch(.13, .26, v), misch(.42, .7, v), .13); else for (const q of T_) { this.welt(q.heim, h1); q.ort.lerp(h1, 1 - Math.exp(-dt * 14)); q.ort.y = this.ort.y + .1; q.neu = at > .7; }
    ['L', 'R'].forEach((s, j) => {
      const z = j ? -1 : 1, tr = T_[j], b = this.innen(tr.ort, h1), u = tr.t < 1 ? Math.sin(tr.t * Math.PI) : 0, F = i('fuss' + s), Ze = i('zehen' + s); if (schlaff) b.lerp(h2.set(z * .42, .05, -.75 + j * .35), schlaff);
      b.y += .05; const hebe = h2.set(z * .01, .235 - u * .03, -.17 - u * .10); if (schlaff) hebe.lerp(h3.set(0, .10, -.26), schlaff); g6.copy(b).add(hebe); const kne = r.greife('oberschenkel' + s, 'unterschenkel' + s, 'fuss' + s, k1.copy(g6), k2.set(z * (.25 + tief * .8 + v * .45), .1, 1)); r.p[F].copy(r.p[F]);
      r.richte(F, k1.copy(b).sub(r.p[F]), X); r.p[Ze].copy(r.rel[Ze]).applyQuaternion(r.q[F]).add(r.p[F]); dreh(r.q[Ze], u * .55, z * .15, 0);
    });
    // Arme
    ['L', 'R'].forEach((s, j) => {
      const z = j ? -1 : 1, tr = T_[2 + j]; r.lok('schulter' + s, 0, z * (-.12 * v), z * (.10 * auf - .10 * v) + z * at_ * .015); r.folgeN('schulter' + s); const lang = h1.set(z * (.40 + Math.sin(t * .8 + j * 2) * .02), hoch - .13, .30 + tief * .3 - Math.sin(ph + j * Math.PI) * -.24 * geh);
      lang.x += welle(t * .9, this.saat + j * 9) * .05; lang.y += welle(t * .7, this.saat + 4 + j * 7) * .05 + tief * .1; let k = 1;
      if (v > .02 && !schlaff) { const b = this.innen(tr.ort, h2); b.y += .15; lang.lerp(b, v); }
      if (arme) lang.lerp(h2.set(z * .98, 1.55 + Math.sin(t * 33 + j) * .02, -.05), arme); if (umf) lang.lerp(h2.set(z * misch(.85, .22, weich(.45, .75, at)), 1.35, misch(.45, .95, weich(.45, .75, at))), umf);
      if (schl && z === S) { const w = Math.min(1, Math.abs(schl) * 1.6); lang.lerp(h2.set(z * misch(.95, -.55, schl * .5 + .5), misch(2.05, 1.05, schl * .5 + .5), misch(-.15, .78, Math.sin((schl * .5 + .5) * Math.PI * .8)) + vor * .5), w); k = 1 - w * .5; }
      if (sprung) lang.lerp(h2.set(z * .38, hoch + .55, 1.05), sprung); if (schlaff) lang.lerp(h2.set(z * (.55 + j * .2), .10, .55 + j * .3), weich(.2, .9, schlaff));
      const H = this.haende[j]; H.lerp(lang, 1 - Math.exp(-dt * (n ? 26 : v > .4 ? 40 : 9))); const am = v * (1 - arme) * (1 - Math.min(1, Math.abs(schl) * (z === S))) * (1 - sprung);
      r.greife('oberarm' + s, 'unterarm' + s, 'hand' + s, k1.copy(H), k2.set(z * misch(.9, .75, v), misch(-.15, .55, v) + arme * .3, misch(-1, -.6, v))); const W = i('hand' + s), U = i('unterarm' + s), dirU = h3.copy(r.p[W]).sub(r.p[U]).normalize();
      // Hand: hängt in Verlängerung des Arms, am Boden liegt sie flach
      q2.copy(r.q[U]); if (!am && k) q2.multiply(dreh(q1, -.15, 0, z * .1)); if (am > .01) { const d0 = h4.set(z * .22, -.42 - (1 - Math.min(1, tr.t)) * .5, 1).normalize(); r.richte(W, d0, k1.set(-1, 0, .22 * z)); r.q[W].slerp(q2, 1 - am); } else r.q[W].copy(q2);
      const krall = misch(.10 + .10 * welle(t * 1.4, j * 5 + this.saat), .05, am) + arme * -.22 + umf * .35 + (schl > 0 && z === S ? .35 : schl < 0 && z === S ? -.25 : 0) - sprung * .2 + schlaff * .5;
      for (const f of [0, 1, 2, 3, 9]) { const A = r.nr[`handf${f}a${s}`]; if (A === undefined) continue; const g = krall + Math.sin(t * 2.1 + f * 1.3 + j * 3 + this.saat) * .06 * (1 - am); fingerAchse(r, W, A, z, g); fingerAchse(r, A, r.nr[`handf${f}b${s}`], z, g * 1.25 + .05 - am * .15); }
    });
    r.fertig(this.M);
  }
}
/** Finger um die Querachse der Hand beugen */
function fingerAchse(r, e, i, z, g) {
  const c = (r.fa ||= {})[i] ||= (() => { const W = i => r.o[i], h = r.k[e].n.startsWith('handf') ? r.k[e].e : e, d = V().copy(r.o[r.nr['handf1a' + (z > 0 ? 'L' : 'R')]]).sub(W(h)).normalize(); return V().crossVectors(d, Z).cross(d).normalize().multiplyScalar(-z); })();
  r.l[i].setFromAxisAngle(c, g); r.folge(i);
}

// ---------- Kriecher ----------
export class Kriecher extends Wesen {
  weite = .95; licht = .35; akte = { bruellen: 1.1, schlag: .6, sprung: .72, wittern: 1.6, getroffen: .35, aufrichten: 1., taumeln: .9, sterben: 1e9 };
  constructor(v, szene, spiel) {
    super(v, szene, spiel); this.tritte = []; this.flug = 0;
    for (let j = 0; j < 3; j++) for (const s of [1, -1]) { const t = new Tritt((j % 2 ? .5 : 0) + (s > 0 ? 0 : .5), V(s * [.40, .47, .42][j], 0, [.40, .0, -.42][j])); t.s = s > 0 ? 'L' : 'R'; t.j = j; this.tritte.push(t); }
  }
  zone(n) { return /kopf|hals/.test(n) ? 'kopf' : /rumpf|vorn|hinten|steiss/.test(n) ? 'rumpf' : 'glied'; }
  takt(dt) {
    this.rahmen(dt); const r = this.rig, t = this.zeit, a = this.akt, n = a?.name, at = a ? a.t : 0, ph = this.phase * Math.PI * 2, i = x => r.nr[x]; let maul = Math.max(this.maulIst, this.kieferIst) + .06 + .05 * Math.max(0, Math.sin(t * 5 + this.saat)), auf = 0, tief = 0, schlaff = 0;
    if (n === 'bruellen') { auf = weich(0, .25, at) * (1 - weich(.8, 1.1, at)); maul = auf * (1 + .12 * Math.sin(t * 44)); } if (n === 'schlag') { auf = weich(0, .2, at) * (1 - weich(.35, .6, at)); maul = weich(0, .2, at) * (1 - weich(.26, .36, at)); }
    if (n === 'sprung') { tief = weich(0, .2, at) * (1 - weich(.2, .3, at)); auf = weich(.2, .35, at) * (1 - weich(.6, .72, at)) * .6; maul = weich(.1, .3, at) * (1 - weich(.62, .72, at)); } if (n === 'taumeln') { tief = Math.sin(klemme(at / .9) * Math.PI); maul = tief; }
    if (n === 'wittern') { auf = .35 * weich(0, .3, at) * (1 - weich(1.2, 1.6, at)); this.neigen = Math.sin(at * 7) * 1.3; maul = .15 + .15 * Math.sin(t * 40); } else this.neigen *= Math.exp(-dt * 6);
    if (n === 'sterben') { schlaff = weich(0, .5, at); maul = .8 * weich(0, .2, at); this.rollen += (Math.PI * .93 * a.seite - this.rollen) * (1 - Math.exp(-dt * 5)); }
    const luft = this.flug, R = i('rumpf'); r.p[R].set(Math.sin(ph) * .015, .285 + Math.sin(t * 2.6 + this.saat) * .008 + Math.cos(ph * 2) * .012 * klemme(this.tempo) + auf * .16 - tief * .14, -.04 - auf * .05); if (schlaff) r.p[R].y = misch(r.p[R].y, -.13, schlaff);
    dreh(r.q[R], -auf * .75 + tief * .1 + this.zuck.x, Math.sin(ph) * .05, Math.sin(ph) * .06 * klemme(this.tempo) + this.zuck.z); r.lok('vorn', -auf * .2 + Math.sin(this.atem) * .03, -Math.sin(ph) * .09, 0); r.lok('hinten', auf * .5 - .06, Math.sin(ph) * .10, 0); r.lok('steiss', Math.sin(t * 1.9) * .12 - .15 - auf * .4, Math.sin(t * 2.7 + this.saat) * .3, 0); r.folgeN('vorn', 'hinten', 'steiss'); r.l[i('hals')].identity(); r.folgeN('hals');
    const H = i('hals'), K = i('kopf'); this.matrix(); this.nimmKopf(dt, r.p[H], 1.1, .8, 12); r.q[H].copy(r.q[i('vorn')]).slerp(this.kopfQ, .5); r.p[K].copy(r.rel[K]).applyQuaternion(r.q[H]).add(r.p[H]); r.q[K].copy(this.kopfQ); if (schlaff) r.q[K].slerp(r.q[H], .7);
    maul = klemme(maul, 0, 1.2); r.lok('kopfL', -maul * .10, maul * .78, -maul * .12); r.lok('kopfR', -maul * .10, -maul * .78, maul * .12); r.folgeN('kopfL', 'kopfR'); this.u.glut.value = 1;
    if (!luft && !schlaff) this.schreiten(dt, .62, .55, .10, .30, .07);
    for (const q of this.tritte) {
      const z = q.s === 'L' ? 1 : -1, m = q.j + q.s, b = h1; if (luft || schlaff) { const st = V(z * (q.j === 1 ? .52 : .40), q.j === 0 ? .30 : .10, [.62, .1, -.62][q.j]); if (schlaff) st.set(z * (.13 + .05 * q.j), -.42 + .05 * Math.sin(t * 9 + q.j) * Math.max(0, 2.5 - at), [.22, .02, -.20][q.j]); q.frei ||= V().copy(this.innen(q.ort, h2)); q.frei.lerp(st, 1 - Math.exp(-dt * 9)); b.copy(q.frei); q.ort.copy(this.welt(b, h2)); if (!schlaff) q.neu = true; }
      else { q.frei = null; this.innen(q.ort, b); if (q.j === 0 && auf > .02) b.lerp(h2.set(z * .30, .55 + Math.sin(t * 17 + z) * .05, .45), auf); }
      const Hn = i('hand' + m); b.y += .075; r.greife('ober' + m, 'unter' + m, 'hand' + m, k1.copy(b), k2.set(z * .55, schlaff ? -.4 : 1.1, [.25, 0, -.3][q.j]));
      // Hände liegen flach nach außen, in der Luft folgen sie dem Arm
      const u = q.t < 1 ? Math.sin(q.t * Math.PI) : 0; dreh(r.q[Hn], 0, 0, -z * u * .5); if (luft || schlaff) r.q[Hn].slerp(r.q[i('unter' + m)], .7); else if (q.j === 0 && auf > .02) r.q[Hn].slerp(r.q[i('unter' + m)], auf);
    }
    r.fertig(this.M);
  }
}

// ---------- Brutmutter ----------
export class Brutmutter extends Wesen {
  weite = 4.6; licht = 2.2; akte = { bruellen: 3.6, schlag: 1.7, wurzeln: 2.2, rufen: 2.6, wittern: 2.6, getroffen: .5, taumeln: 2.2, aufrichten: 3, sterben: 1e9 };
  constructor(v, szene, spiel) { super(v, szene, spiel); this.haende = {}; this.kerne = [1, 1, 1]; v.k.knochen.find(b => b.n === 'sack').r = .8; this.wendung = 0; }
  zone(n) { return n.startsWith('kern') ? 'kern' : /kopf|kiefer|hals2/.test(n) ? 'kopf' : /ober|unter|hand/.test(n) ? 'glied' : 'rumpf'; }
  trifft(n) { return n === 'wurzel' ? false : !n.startsWith('kern') || this.kerne[+n[4]] > 0; }
  takt(dt) {
    this.rahmen(dt); const r = this.rig, t = this.zeit, a = this.akt, n = a?.name, at = a ? a.t : 0, i = x => r.nr[x], atm = Math.sin(this.atem * .55); let auf = 0, vor = 0, arme = 0, schl = 0, kiefer = this.kieferIst, schuettel = 0, schlaff = 0, chor = this.erregt * .5; const S = a?.seite || 1; this.matrix();
    if (n === 'bruellen' || n === 'rufen') { const e = a.dauer; auf = weich(0, .7, at) * (1 - weich(e - .8, e, at)); arme = auf; kiefer = Math.max(kiefer, auf); schuettel = weich(.5, .9, at) * (1 - weich(e - 1, e - .5, at)); chor = 1; }
    if (n === 'schlag') { schl = at < .75 ? -weich(0, .7, at) : misch(-1, 1, weich(.75, .92, at)); vor = schl < 0 ? schl * .5 : weich(.75, .95, at) * (1 - weich(1.2, 1.7, at)); kiefer = Math.max(kiefer, .7); } const ab = n === 'schlag' ? 1 - weich(1.2, 1.7, at) : 1;
    if (n === 'wurzeln') { vor = weich(0, .5, at) * (1 - weich(1.5, 2.2, at)) * 1.1; kiefer = .5; chor = 1; } if (n === 'taumeln') { const h = weich(0, .2, at) * (1 - weich(1.4, 2.2, at)); vor = -.6 * h; arme = .5 * h; kiefer = h; schuettel = h; }
    if (n === 'sterben') { schlaff = weich(.8, 3.4, at); auf = weich(0, .5, at) * (1 - weich(.8, 1.6, at)); kiefer = .9; schuettel = 1 - weich(1.5, 3, at); chor = 1 - weich(2, 4, at); }
    const z0 = this.blick ? this.innen(this.blick, h1) : h1.set(0, 1, 5), wend = klemme(Math.atan2(z0.x, z0.z), -1.5, 1.5); this.wendung += (wend - this.wendung) * (1 - Math.exp(-dt * 1.8)); const w = this.wendung * (1 - schlaff);
    r.p[0].copy(r.o[0]); r.q[0].identity(); r.lok('sack', atm * .015 + schlaff * .10, 0, welle(t * .5, 1) * .015); r.gr[i('sack')] = 1 + atm * .018 + this.zuck.length() * .1 - schlaff * .12; r.folgeN('sack');
    r.lok('lende', vor * .28 - auf * .14 + welle(t * .5, 2) * .05 + schlaff * .55 + this.zuck.x * .5, w * .30, welle(t * .42, 4) * .06); r.lok('bauch', vor * .30 - auf * .16 + atm * .02 + schlaff * .6, w * .32, welle(t * .5, 7) * .05 + this.zuck.z); r.lok('brust', vor * .26 - auf * .14 + atm * .03 + schlaff * .5, w * .30 + schl * .22 * S * ab, welle(t * .37, 9) * .05); r.folgeN('lende', 'bauch', 'brust'); r.l[i('hals1')].identity(); r.folgeN('hals1');
    if (schlaff) this.kopfQ.slerp(dreh(q1, 2.1, .5 * S, .6), 1 - Math.exp(-dt * 2.5 * schlaff)); else this.nimmKopf(dt, r.p[i('hals1')], 1.9, 1, 4); if (schuettel) this.kopfQ.multiply(dreh(q1, -.22 * auf * dt * 10, Math.sin(t * 19) * .09 * schuettel, Math.sin(t * 23) * .08 * schuettel));
    const H1 = i('hals1'), H2 = i('hals2'), K = i('kopf'), Br = i('brust'); r.q[H1].copy(r.q[Br]).slerp(this.kopfQ, .4); r.q[H2].copy(r.q[Br]).slerp(this.kopfQ, .72); r.p[H2].copy(r.rel[H2]).applyQuaternion(r.q[H1]).add(r.p[H1]); r.p[K].copy(r.rel[K]).applyQuaternion(r.q[H2]).add(r.p[H2]); r.q[K].copy(this.kopfQ); r.lok('kiefer', .05 + kiefer * .72); r.folgeN('kiefer');
    for (let j = 0; j < 8; j++) { const m = 'mund' + j, red = Math.max(0, Math.sin(t * (5 + j * .7) + j * 4) * Math.sin(t * 1.3 + j * 2.3)); r.lok(m, .06 + (.55 * red + .12 * Math.sin(t * 30 + j)) * chor + .10 * red + schlaff * .4, 0, 0); r.folgeN(m); }
    for (let j = 0; j < 3; j++) { const c = i('kern' + j), p = Math.pow(Math.max(0, Math.sin(t * 2.4 + j * .5)), 4); r.l[c].identity(); r.folge(c); r.gr[c] = this.kerne[j] > 0 ? 1 + .09 * p : misch(r.gr[c], .55, 1 - Math.exp(-dt * 3)); }
    this.u.glut.value = this.tot ? this.u.glut.value * Math.exp(-dt * .8) : .5 + .8 * Math.pow(Math.max(0, Math.sin(t * 2.4)), 4) + chor * .6;
    for (const j of [0, 1]) for (const s of ['L', 'R']) {
      const m = j + s, z = s === 'L' ? 1 : -1, q = h2.copy(j ? a4.set(z * .58, 1.95, 1.05) : a4.set(z * 1.45, 1.35, 1.0)); q.x += welle(t * .8, j * 4 + z) * .14; q.y += welle(t * .65, j * 5 + z * 2) * .16; q.z += welle(t * .7, j * 3 + z * 3) * .12; q.applyAxisAngle(Y, w * .85);
      if (arme) q.lerp(h3.set(z * (j ? 1.3 : 2.1), j ? 2.6 : 3.4, .3).applyAxisAngle(Y, w * .85), arme);
      if (n === 'schlag' && !j && z === S) { const hoch = h3.set(z * 1.5, 4.1, -.1).applyAxisAngle(Y, w), tr = a.ziel ? this.innen(a.ziel, h4) : h4.set(0, .1, 2.6); const l = Math.hypot(tr.x, tr.z), f = Math.min(1, 3.0 / l); tr.x *= f; tr.z *= f; tr.y = .28; const k = schl * .5 + .5; hoch.lerp(tr, k); hoch.y += Math.sin(k * Math.PI) * .8; q.lerp(hoch, Math.min(1, Math.abs(schl) * 2.2 + (schl > -.4 && at > .7 ? 1 : 0)) * ab); }
      if (n === 'wurzeln' && !j) q.lerp(h3.set(z * .95, .32, 1.75), klemme(vor)); if (schlaff) q.lerp(h3.set(z * (1.3 + j * .2), .3, 1.6 - j * .7), schlaff);
      const Hd = this.haende[m] ||= q.clone(); Hd.lerp(q, 1 - Math.exp(-dt * (n === 'schlag' ? 22 : 4))); r.greife('ober' + m, 'unter' + m, 'hand' + m, k1.copy(Hd), k2.set(z, j ? -.7 : .7, -.35)); const hi = i('hand' + m); r.q[hi].copy(r.q[i('unter' + m)]); r.l[hi].setFromAxisAngle(X, -.25 + .12 * Math.sin(t * 1.6 + z + j)); r.q[hi].multiply(r.l[hi]);
    }
    r.fertig(this.M);
  }
}
const a4 = V();
export { V, Q, dreh, welle, X, Y, Z };
/** Weitere Arten melden sich hier an: planet-wesen.js */
export const KLASSEN = { jaeger: Jaeger, kriecher: Kriecher, brutmutter: Brutmutter };
