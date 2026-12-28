// Spuren der Kreaturen: Blut, Lachen, Schatten unter dem Körper und Stacheln, die aus dem Boden brechen.
import * as T from './three.min.js';
import { allgemein } from './material.js';
const z = (a, b) => a + Math.random() * (b - a), HOCH = new T.Vector3(0, 1, 0);

function fleck(schatten) {      // Schatten weich, Blut mit Ausläufern
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  if (schatten) { const v = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 8; i++) v.addColorStop(i / 8, `rgba(0,0,0,${(Math.cos(i / 8 * Math.PI) * .5 + .5) ** 1.3})`); g.fillStyle = v; g.fillRect(0, 0, 128, 128); }
  else { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i <= 60; i++) { const w = i / 60 * 6.283, r = 34 + 7 * Math.sin(w * 3 + 1) + 5 * Math.sin(w * 7) + (i % 60 ? z(-2, 2) : 0); g.lineTo(64 + Math.cos(w) * r, 64 + Math.sin(w) * r); } g.fill(); for (let i = 0; i < 26; i++) { const w = z(0, 6.283), r = z(40, 58), s = z(1, 5); g.beginPath(); g.ellipse(64 + Math.cos(w) * r, 64 + Math.sin(w) * r, s * 1.6, s * .8, w, 0, 7); g.fill(); } }
  const t = new T.CanvasTexture(c); return t;
}
const qd = new T.Quaternion(), vn = new T.Vector3();
const kachel = () => { const g = new T.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); return g; };

export function alienEffekte(spiel) {
  const szene = spiel.szene, m = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3();
  // Schatten am Boden: die Räume haben kein Echtzeitlicht mit Schattenwurf
  const schatten = new T.InstancedMesh(kachel(), new T.MeshBasicMaterial({ map: fleck(true), color: '#000000', transparent: true, opacity: .72, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 72);
  // Lachen: glänzend schwarzrot
  const LN = 56, lache = new T.InstancedMesh(kachel(), new T.MeshStandardMaterial({ alphaMap: fleck(false), color: '#ffffff', roughness: .07, metalness: 0, transparent: true, opacity: .93, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), LN), lachen = [];
  const SN = 28, geo = new T.CylinderGeometry(.004, .085, 1.5, 7, 6); { const a = geo.attributes.position; for (let i = 0; i < a.count; i++) { const h = a.getY(i) / 1.5 + .5; a.setX(i, a.getX(i) + h * h * .26 + Math.sin(h * 19) * .008); a.setY(i, a.getY(i) + .75); } geo.computeVertexNormals(); }
  const stachel = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ color: '#0c0a0c', roughness: .26, metalness: 0 }), SN), stacheln = []; let li = 0; const ROT = new T.Color('#160203'), BLAU = new T.Color('#041a2c'); for (let i = 0; i < LN; i++) lache.setColorAt(i, ROT);
  /** Flecken folgen dem Hang. An Kanten und auf ebenem Boden bleiben sie waagrecht */
  const neige = (x, z, e) => { const B = spiel.raum.boden, dx = B(x + e, z) - B(x - e, z), dz = B(x, z + e) - B(x, z - e); return Math.abs(dx) + Math.abs(dz) < e * 1.6 ? q.setFromUnitVectors(HOCH, vn.set(-dx, 2 * e, -dz).normalize()) : q.identity(); };
  const anker = new T.Object3D(); szene.add(anker); for (const [i, o] of [schatten, lache, stachel].entries()) { o.frustumCulled = false; o.count = 0; o.renderOrder = i === 2 ? 0 : 1; o.userData.ohneSpiegel = true; szene.add(o); }
  for (const o of [lache, stachel]) spiel.beleuchte?.(o, { anker, hoehe: .5 });
  // Tropfen: Flugbahn rechnet die Grafikkarte
  const N = 320, g = new T.BufferGeometry(), po = new Float32Array(N * 3), ve = new Float32Array(N * 3), ei = new Float32Array(N * 3).fill(-99); let pi = 0;
  g.setAttribute('position', new T.BufferAttribute(po, 3)); g.setAttribute('v0', new T.BufferAttribute(ve, 3)); g.setAttribute('ei', new T.BufferAttribute(ei, 3));
  const tropfen = new T.Points(g, new T.ShaderMaterial({ uniforms: { zeit: allgemein.zeit, gr: allgemein.punkt }, transparent: true, depthWrite: false,
    vertexShader: `attribute vec3 v0, ei; uniform float zeit, gr; varying float vA, vB; void main(){ vB = step(ei.y, 0.); float t = zeit - ei.x; vec3 p = position + v0 * t * (1. - .25 * min(t, 1.)) + vec3(0., -4.9, 0.) * t * t; float l = step(ei.z, p.y); vec4 v = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = clamp(gr * abs(ei.y) / max(-v.z, .05), 1.5, 40.); vA = l * step(0., t) * (1. - smoothstep(.7, 1.3, t)) * smoothstep(.12, .3, -v.z); }`,
    fragmentShader: `varying float vA, vB; void main(){ vec2 u = gl_PointCoord * 2. - 1.; float d = dot(u, u); if (d > 1. || vA < .01) discard; float gl = smoothstep(.35, .0, length(u + vec2(.35, .4))); gl_FragColor = vec4(mix(vec3(.030, .0035, .004), vec3(.004, .045, .085), vB) + gl * .16, vA * smoothstep(1., .6, d)); }` })); tropfen.frustumCulled = false; tropfen.renderOrder = 3; tropfen.userData.ohneSpiegel = true; szene.add(tropfen);
  const fx = {
    /** blau: Tiere von Nyx */
    blut(ort, richtung, menge = 1, blau = false) {
      const n = Math.round(9 + menge * 16), b = spiel.raum.boden(ort.x, ort.z); for (let i = 0; i < n; i++) { const j = pi++ % N, r = i < n * .35 ? -z(.4, 1.6) : z(.6, 3.6) * (.7 + menge * .4); po.set([ort.x, ort.y, ort.z], j * 3); ve.set([richtung.x * r + z(-1, 1), richtung.y * r + z(-.4, 1.7), richtung.z * r + z(-1, 1)], j * 3); ei.set([allgemein.zeit.value, z(.012, .034) * (.8 + menge * .5) * (blau ? -1 : 1), b], j * 3); }
      for (const k of ['position', 'v0', 'ei']) g.attributes[k].needsUpdate = true; if (Math.random() < .35 + menge * .4) { const w = z(.4, 1.6); fx.lache(ort.x + richtung.x * w + z(-.2, .2), ort.z + richtung.z * w + z(-.2, .2), z(.22, .5) * (.7 + menge * .5), .12, blau); }
    },
    lache(x, zz, groesse, dauer = 3, blau = false) { lachen[li++ % LN] = { x, z: zz, y: spiel.raum.boden(x, zz) + .004 + (li % 9) * .0006, gr: groesse, t: 0, dauer, w: z(0, 6.28), blau }; },
    /** Warnung am Boden, nach 1,1 s brechen Stacheln heraus */
    stacheln(x, zz, treffer) { fx.lache(x, zz, 2.3, 1); for (let i = 0; i < 7; i++) { const w = i ? i / 6 * 6.283 + z(-.3, .3) : 0, r = i ? z(.35, .75) : 0; if (stacheln.length < SN) stacheln.push({ x: x + Math.cos(w) * r, z: zz + Math.sin(w) * r, t: -1.1 - z(0, .06), h: i ? z(.55, 1) : 1.25, w: -w + Math.PI, k: i ? z(.15, .5) : .05, treffer: i ? null : treffer }); } },
    leeren() { lachen.length = stacheln.length = li = 0; ei.fill(-99); g.attributes.ei.needsUpdate = true; schatten.count = lache.count = stachel.count = 0; },
    takt(dt, wesen) {
      anker.position.copy(spiel.kamera.position); anker.position.y = spiel.raum.boden(anker.position.x, anker.position.z); anker.updateMatrixWorld(); let n = 0;
      const lege = (x, y, zz, a, b, w) => { if (n < 72) schatten.setMatrixAt(n++, m.compose(p.set(x, y + .003 + n * .0001, zz), neige(x, zz, Math.max(a, .3) * .35).multiply(qd.setFromAxisAngle(HOCH, w)), s.set(a, 1, b))); };
      for (const w of wesen) { if (!w.netz.visible || w.anDecke || w.u.vergehen.value > .5) continue; const y = w.boden(w.ort.x, w.ort.z), hoch = Math.max(0, w.ort.y - y), k = 1 / (1 + hoch * 1.2), G = w.schatten ?? (w.art === 'brutmutter' ? 5.4 : w.art === 'jaeger' ? 1.25 : .82); if (!G) continue; if (G > 2.5 && spiel.raum.untergrund) for (let i = 0; i < 9; i++) { const u = (i % 3 - 1) * G * .12, v = ((i / 3 | 0) - 1) * G * .17, c = Math.cos(w.drehung), e = Math.sin(w.drehung), x = w.ort.x + u * c + v * e, z2 = w.ort.z - u * e + v * c; lege(x, w.boden(x, z2) + .02, z2, G * .46 * k, G * .46 * k, i); }      // im Gelände aus Stücken, die dem Boden folgen
        else lege(w.ort.x, y, w.ort.z, G * k, G * k * (w.art === 'kriecher' ? 1.3 : 1.1), w.drehung); if (!w.tot && hoch < .3) for (const t of w.tritte || []) if (n < 60 && !t.neu && (w.art === 'kriecher' || w.schatten || (w.vierIst || 0) > .4 || t === w.tritte[0] || t === w.tritte[1])) { const f = 1 - Math.min(1, (t.ort.y - y) * 4); if (f > .05) lege(t.ort.x, w.boden(t.ort.x, t.ort.z), t.ort.z, (w.sohle || .34) * f, (w.sohle || .34) * f, 0); } }
      schatten.count = n; schatten.instanceMatrix.needsUpdate = true; n = 0;
      for (const l of lachen) { l.t += dt; lache.setColorAt(n, l.blau ? BLAU : ROT); const k = Math.min(1, l.t / l.dauer), g2 = l.gr * (1 - (1 - k) ** 2.4); lache.setMatrixAt(n++, m.compose(p.set(l.x, l.y, l.z), neige(l.x, l.z, .5).multiply(qd.setFromAxisAngle(HOCH, l.w)), s.set(g2, 1, g2))); } lache.count = n; if (n) lache.instanceMatrix.needsUpdate = lache.instanceColor.needsUpdate = true; n = 0;
      for (let i = stacheln.length - 1; i >= 0; i--) { const a = stacheln[i], vor = a.t; a.t += dt; if (vor < 0 && a.t >= 0) a.treffer?.(); if (a.t > 2.6) { stacheln.splice(i, 1); continue; } const h = a.t < 0 ? .02 * Math.max(0, 1 + a.t * 2) : a.t < .09 ? a.t / .09 : a.t < 1.7 ? 1 : 1 - (a.t - 1.7) / .9; q.setFromAxisAngle(HOCH, a.w); const q2 = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -a.k); stachel.setMatrixAt(n++, m.compose(p.set(a.x, spiel.raum.boden(a.x, a.z) - (1 - h) * 1.5 * a.h, a.z), q.multiply(q2), s.set(a.h, a.h, a.h))); }
      stachel.count = n; if (n) stachel.instanceMatrix.needsUpdate = true;
    },
  };
  return fx;
}
