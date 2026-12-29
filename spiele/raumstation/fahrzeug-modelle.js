// Motorrad, Jeep und Fahrer: lädt die Modelle aus daten/fahrzeuge (gebaut von werkzeug/raumstation/fahrzeuge.mjs) und setzt sie zusammen.
import * as T from './three.min.js';
import { WERTE } from './fahrphysik.js';

const HANDGELENK = new T.Vector3(0, .034, .126), OBEN = .30, UNTEN = .275;      // wie in fahrzeuge.mjs
const HOCH = new T.Vector3(0, 1, 0);

/** Lack, Metall, Gummi und Stoff in einem Stoff. bilder: gemeinsame Texturen des Spiels (lack_n, lack_m), dürfen fehlen */
export function fahrzeugstoff(bilder = {}) {
  const m = new T.MeshStandardMaterial(), u = m.userData.u = { schein: { value: 0 }, bremse: { value: 0 }, anzeigen: { value: 0 }, eisschicht: { value: .35 }, lackN: { value: bilder.lack_n || null }, lackM: { value: bilder.lack_m || null } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `attribute vec4 farbe, eig; attribute vec2 tuv; varying vec4 vF, vE; varying vec2 vT; varying vec3 vL, vNl;
#include <common>`).replace('#include <uv_vertex>', `vF = vec4(farbe.rgb * farbe.rgb, farbe.a); vE = eig; vT = tuv; vL = position; vNl = normalize(mat3(modelMatrix) * normal);
#include <uv_vertex>`);
    const f = (a, b) => { s.fragmentShader = s.fragmentShader.replace(`#include <${a}>`, b); };
    f('common', `uniform float schein, bremse, anzeigen, eisschicht; uniform sampler2D lackN, lackM; varying vec4 vF, vE; varying vec2 vT; varying vec3 vL, vNl; float fzRau, fzMet; vec3 fzLicht;
float fz21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float fzW(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(fz21(i), fz21(i + vec2(1, 0)), f.x), mix(fz21(i + vec2(0, 1)), fz21(i + vec2(1, 1)), f.x), f.y); }
#include <common>`);
    f('map_fragment', `{ vec3 alb = vF.rgb; fzRau = vE.r; fzMet = vE.g; fzLicht = vec3(0.); float an = vF.a, ta = an > .004 ? 0. : vE.b, ao = vE.a;
  if (an > .004) { float g = vE.b < .3 ? schein : vE.b < .5 ? bremse : anzeigen; fzLicht = vF.rgb * an * g; alb *= .5; fzRau = .25; }
  float grob = fzW(vT * 3.1) * .6 + fzW(vT * 11.) * .4;
${bilder.lack_m ? `  vec3 mu = texture2D(lackM, vT * .9).rgb, mg = texture2D(lackM, vT * .21 + .3).rgb;
  float ab = smoothstep(.70, .86, mu.g * .5 + mg.g * .34 + (1. - ao) * .22) * ta * step(fzMet, .5); alb *= mix(1., .62 + .76 * mu.r, .55 * ta); alb = mix(alb, vec3(.26, .27, .27), ab * .8); fzMet = mix(fzMet, .85, ab * .8); fzRau = clamp(fzRau + (mu.b - .4) * .28 * ta, .06, 1.);
` : ''}
  float dreck = clamp((1. - ao) * .75 + grob * .45 - .32, 0., 1.) * min(1., ta + .35); alb = mix(alb, alb * vec3(.36, .34, .32), dreck * .7); fzRau = mix(fzRau, .85, dreck * .5);
  // Schnee klebt unten am Fahrzeug und liegt auf waagrechten Flächen
  float sn = smoothstep(.70, 1.02, vNl.y * .62 + fzW(vT * 1.7 + 5.) * .42 + grob * .14 + (.85 - ao) * .5) * eisschicht * 1.6 + smoothstep(.55, .85, (1. - smoothstep(.15, .75, vL.y + .1)) * .5 + grob * .62) * eisschicht * .8; if (an > .004 || fzRau < .13) sn = 0.;
  alb = mix(alb, vec3(.60, .66, .72), clamp(sn, 0., .92)); fzRau = mix(fzRau, .85, clamp(sn, 0., 1.)); fzMet *= 1. - clamp(sn, 0., 1.); diffuseColor.rgb = alb * mix(.35, 1., ao); }`);
    f('roughnessmap_fragment', 'float roughnessFactor = fzRau;'); f('metalnessmap_fragment', 'float metalnessFactor = fzMet;'); f('emissivemap_fragment', 'totalEmissiveRadiance = fzLicht;');
    if (bilder.lack_n) f('normal_fragment_maps', `if (vE.b > .05 && vF.a < .004) { vec3 a1 = dFdx(-vViewPosition), a2 = dFdy(-vViewPosition); vec2 d1 = dFdx(vT * .9), d2 = dFdy(vT * .9); vec3 a = cross(a2, normal), b = cross(normal, a1), t = a * d1.x + b * d2.x, bt = a * d1.y + b * d2.y; float g = max(dot(t, t), dot(bt, bt)); if (g > 0.) { g = inversesqrt(g); vec2 n = (texture2D(lackN, vT * .9).rg * 2. - 1.) * .55 * vE.b; normal = normalize(normal * sqrt(max(1. - dot(n, n), .05)) + t * g * n.x + bt * g * n.y); } }`);
    f('aomap_fragment', 'reflectedLight.indirectDiffuse *= vE.a; reflectedLight.indirectSpecular *= mix(vE.a * vE.a, 1., .15); reflectedLight.directDiffuse *= mix(vE.a, 1., .5);');
  };
  m.customProgramCacheKey = () => 'fahrzeug' + (bilder.lack_m ? 1 : 0); return m;
}

const geholt = new Map();
/** Datei lesen: { teile: { name: { punkt, achse, an, gleich, spiegel, geometrie } } } */
function laden(name) {
  if (!geholt.has(name)) {
    const p = (async () => {
      const a = await fetch(`daten/fahrzeuge/${name}.bin`); if (!a.ok) throw new Error('Modell fehlt: ' + name);
      const b = await new Response(a.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), l = new DataView(b).getUint32(0, true), kopf = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, l))), ab = 4 + l;
      for (const t of Object.values(kopf.teile)) {
        if (t.gleich) continue; const g = t.geometrie = new T.BufferGeometry(), n = t.ecken, setze = (k, A, o, je, norm) => g.setAttribute(k, new T.BufferAttribute(new A(b, ab + o, n * je), je, norm)), roh = new Int16Array(b, ab + t.pos, n * 3), pos = new Float32Array(n * 3);
        for (let i = 0; i < pos.length; i++) pos[i] = roh[i] * t.mass; g.setAttribute('position', new T.BufferAttribute(pos, 3)); setze('normal', Int8Array, t.nrm, 4, true); setze('tuv', Float32Array, t.uv, 2, false); setze('farbe', Uint8Array, t.farbe, 4, true); setze('eig', Uint8Array, t.eig, 4, true);
        g.setIndex(new T.BufferAttribute(new (t.gross ? Uint32Array : Uint16Array)(b, ab + t.index, t.zahl), 1)); g.computeBoundingSphere();
      }
      return kopf.teile;
    })(); geholt.set(name, p); p.catch(() => geholt.delete(name));
  }
  return geholt.get(name);
}

/** Anzeige im Fahrzeug: Tempo, Kompass und Untergrund auf einer kleinen Leinwand */
function anzeigetafel(b, h) {
  const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 * h / b); const g = c.getContext('2d'), tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const mesh = new T.Mesh(new T.PlaneGeometry(b, h), new T.MeshBasicMaterial({ map: tex })); mesh.userData.ohneSpiegel = true; let alt = '';
  return { mesh, zeige(kmh, grad, an, grund, k) {
    const s = [kmh, grad, an, grund, Math.round(k * 24)].join(); if (s === alt) return; alt = s; const H = c.height; g.fillStyle = '#04090b'; g.fillRect(0, 0, 256, H); if (an) {
      g.textAlign = 'right'; g.fillStyle = '#ffe9d2'; g.font = `600 ${H * .58}px Saira, "Arial Narrow", sans-serif`; g.fillText(kmh, 158, H * .64); g.textAlign = 'left'; g.font = `600 ${H * .19}px Saira, "Arial Narrow", sans-serif`; g.fillStyle = '#ff9a5c'; g.fillText('km/h', 168, H * .64); g.fillStyle = '#9fdbe4'; g.fillText(['N', 'NO', 'O', 'SO', 'S', 'SW', 'W', 'NW'][Math.round(grad / 45) % 8] + ' ' + String(grad).padStart(3, '0'), 168, H * .36); if (grund === 'eis') { g.fillStyle = '#7fe6ff'; g.fillText('EIS', 14, H * .3); }
      for (let i = 0; i < 24; i++) { g.fillStyle = i < k * 24 ? i > 19 ? '#ff5a2a' : '#ffb27a' : '#1c2a2e'; g.fillRect(14 + i * 9.6, H * .78, 6.6, H * .12); }
    } tex.needsUpdate = true;
  }, weg() { tex.dispose(); mesh.material.dispose(); mesh.geometry.dispose(); } };
}

/** Lage der Hände: am Lenker, je Seite [Ort, Drehung] in den Koordinaten des Teils lenker */
const GRIFF = {
  motorrad: s => ({ ort: [s * .338, .1715, .046], dreh: [.10, -s * .27, 0], schulter: [s * .195, 1.392, .160] }),
  jeep: s => ({ ort: [s * .1715, 0, .0], dreh: [.0, 0, -s * Math.PI / 2], schulter: [-.40 + s * .195, 1.355, .325] }),
};
const TAFEL = { motorrad: { mass: [.152, .076], ort: [0, .222, -.050], neigung: -Math.PI / 2 + .80, an: 'lenker' }, jeep: { mass: [.205, .084], ort: [-.085, 1.228, -.462], neigung: -.36, an: 'koerper' } };
export const AUGE = { motorrad: new T.Vector3(0, 1.50, .20), jeep: new T.Vector3(-.40, 1.535, .29) };

/** Ein fertiges Fahrzeug. gruppe steht am Boden, federung trägt alles außer den Rädern des Jeeps */
export async function modell(art, stoff) {
  const [teile, leute] = await Promise.all([laden(art), laden('person')]), W = WERTE[art], gruppe = new T.Group(), federung = new T.Group(), K = {}; gruppe.add(federung); gruppe.rotation.order = 'YXZ'; federung.rotation.order = 'YXZ';
  const netz = t => { const m = new T.Mesh(t.geometrie, stoff); m.castShadow = m.receiveShadow = true; return m; };
  for (const [n, t] of Object.entries(teile)) { const g = K[n] = new T.Group(); g.position.fromArray(t.punkt); if (t.achse) { g.userData.achse = new T.Vector3().fromArray(t.achse).normalize(); } const m = netz(t.gleich ? teile[t.gleich] : t); if (t.spiegel) m.rotation.y = Math.PI; g.add(m); (/^rad_[vh][lr]$/.test(n) ? gruppe : federung).add(g); }
  if (K.lenker && K.rad_v) { K.rad_v.position.sub(K.lenker.position); K.lenker.add(K.rad_v); } if (K.schwinge) { K.rad_h.position.sub(K.schwinge.position); K.schwinge.add(K.rad_h); }
  const a = TAFEL[art], tafel = anzeigetafel(...a.mass); tafel.mesh.position.fromArray(a.ort); tafel.mesh.rotation.x = a.neigung; K[a.an].add(tafel.mesh); tafel.mesh.userData.basis = tafel.mesh.position.clone();
  // Arme: Hände sitzen fest am Lenker, Ober- und Unterarm folgen mit gebeugtem Ellbogen
  const arme = [-1, 1].map(s => { const g = GRIFF[art](s), h = new T.Group(), o = new T.Group(), u = new T.Group(); h.position.fromArray(g.ort); h.rotation.order = 'ZYX'; h.rotation.set(...g.dreh); h.add(netz(leute[s < 0 ? 'hand_l' : 'hand_r'])); o.add(netz(leute.oberarm)); u.add(netz(leute.unterarm)); K.lenker.add(h); federung.add(o, u); return { s, h, o, u, ruhe: new T.Vector3().fromArray(g.schulter), schulter: new T.Vector3() }; });
  const v = new T.Vector3(), w = new T.Vector3(), e = new T.Vector3(), pol = new T.Vector3(), q = new T.Quaternion(); let drehV = 0, drehH = 0, sitzt = false, ich = false;
  const M = {
    art, gruppe, federung, K, stoff,
    /** Fahrer zeigen. innen: aus den eigenen Augen, dann fehlen Kopf und Rumpf */
    besetzt(an, innen) { sitzt = an; ich = innen; K.fahrer.visible = an && !innen; K.beine.visible = an; for (const a of arme) a.h.visible = a.o.visible = a.u.visible = an; if (K.staender) K.staender.rotation.x = an ? -1.35 : 0; },
    arme() {
      if (!sitzt) return; K.lenker.updateMatrix(); for (const a of arme) {
        a.schulter.copy(a.ruhe); if (ich) { a.schulter.y -= .13; a.schulter.z += .05; }          // aus den eigenen Augen: Oberarme aus dem Bildrand halten
        a.h.updateMatrix(); v.copy(HANDGELENK).applyMatrix4(a.h.matrix).applyMatrix4(K.lenker.matrix); w.subVectors(v, a.schulter); const D = OBEN + UNTEN, d = Math.min(w.length(), D * .995); w.normalize();
        const x = (OBEN * OBEN - UNTEN * UNTEN + d * d) / (2 * d), h = Math.sqrt(Math.max(0, OBEN * OBEN - x * x)); pol.set(a.s * .75, -.8, .25).addScaledVector(w, -pol.dot(w)).normalize(); e.copy(a.schulter).addScaledVector(w, x).addScaledVector(pol, h);
        a.o.position.copy(a.schulter); a.o.quaternion.copy(q.setFromUnitVectors(HOCH, pol.subVectors(e, a.schulter).normalize())); a.u.position.copy(e); a.u.quaternion.copy(q.setFromUnitVectors(HOCH, pol.subVectors(v, e).normalize()));
      }
    },
    /** Alles Bewegliche nach dem Fahrwerk stellen. boden(x, z) für die Räder des Jeeps */
    stelle(f, dt, boden) {
      gruppe.position.set(f.x, f.y ?? boden(f.x, f.z), f.z); const c = Math.cos(f.drehung), s = Math.sin(f.drehung);
      if (W.neigen) { gruppe.rotation.set(f.nick, f.drehung, f.roll, 'YXZ'); federung.position.y = f.feder * .6; K.schwinge.rotation.x = -f.feder * 1.1; K.rad_v.position.y = -.59 - f.feder * .6; } else { gruppe.rotation.set(0, f.drehung, 0); federung.position.y = f.feder; federung.rotation.set(f.nick - f.gas * .012 * Math.min(1, Math.abs(f.v) / 3) + (f.bremst ? -.018 : 0), 0, f.roll); }
      const dreh = f.lenk; if (W.neigen) K.lenker.quaternion.setFromAxisAngle(K.lenker.userData.achse, -dreh); else K.lenker.quaternion.setFromAxisAngle(K.lenker.userData.achse, -dreh * 3);
      const rv = (f.bremst && f.rutscht > .3 ? .5 : 1) * f.v * dt, rh = f.gas > .5 && Math.abs(f.v) < 5 && f.grund !== 'fels' ? rv + (5 - Math.abs(f.v)) * dt : rv, R = W.neigen ? .36 : .465; drehV = (drehV - rv / R) % (Math.PI * 2); drehH = (drehH - rh / R) % (Math.PI * 2);
      if (W.neigen) { K.rad_v.rotation.x = drehV; K.rad_h.rotation.x = drehH; }
      else for (const [n, x, z, vorn] of [['rad_vl', -.82, -1.35, 1], ['rad_vr', .82, -1.35, 1], ['rad_hl', -.82, 1.35, 0], ['rad_hr', .82, 1.35, 0]]) { const r = K[n], wx = f.x + x * c + z * s, wz = f.z - x * s + z * c, soll = f.luft > .05 ? .39 + (x * Math.sin(f.roll) - z * Math.sin(f.nick)) : boden(wx, wz) - gruppe.position.y + .455; r.position.y += (Math.max(.18, Math.min(.80, soll)) - r.position.y) * (1 - Math.exp(-dt * 26)); r.rotation.set(vorn ? drehV : drehH, vorn ? -dreh : 0, 0, 'YXZ'); }
      M.arme();
    },
    tafel, lichter: stoff.userData.u,
    weg() { gruppe.removeFromParent(); tafel.weg(); },
  };
  K.fahrer.visible = false; M.besetzt(false, false); return M;
}
