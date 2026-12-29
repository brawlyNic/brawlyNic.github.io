// Impulsgewehr und Schienengewehr aus dem Tresor der Wache auf Nyx (Nebenauftrag „Drei Marken“). Hängen sich wie die drei anderen in waffen-planet.js ein.
// Modelle und Texturen: SATZ=wache python werkzeug/raumstation/waffen.py
import * as T from './three.min.js';

export const WACHE = {
  salve: { name: 'Impulsgewehr', magazin: 30, max: 180, menge: 'kerne', folge: .085, laden: 1.7, hand: [0, -.034, -.205], greif: [0, -.06, -.115, -.2], huefte: [.1, -.146, -.3], anschlag: [0, -.074, -.19], zoom: .45, streu: .011, schirm: [0, .034, .0842], muendung: [0, .04, -.4], knapp: 8, dauer: true, visier: true },
  schiene: { name: 'Schienengewehr', magazin: 3, max: 15, menge: 'spulen', folge: 1.1, laden: 2.2, hand: [0, -.034, -.205], greif: [-.044, .0, -.06, 0], huefte: [.104, -.15, -.29], anschlag: [0, -.074, -.19], zoom: 1.5, streu: .003, schirm: [0, .034, .0862], muendung: [0, .04, -.47], knapp: 1, visier: true },
};
export const SALVE = { schaden: 21, hitze: .034, kuehlen: .5, weite: 110 }, SCHIENE = { schaden: 460, laden: .75, weite: 240, ziele: 5 };
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), zf = (a, b) => a + Math.random() * (b - a), klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sanft = (x, a = 0, b = 1) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Leuchtender Strich von a nach b, der verglüht */
function strich(kern, saum) {
  const u = { k: { value: 0 }, kern: { value: new T.Color(...kern) }, saum: { value: new T.Color(...saum) }, zeit: { value: 0 }, lang: { value: 1 } }, geo = new T.PlaneGeometry(1, 1, 1, 1); geo.translate(0, .5, 0);
  const mesh = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: { ...u, a: { value: V() }, b: { value: V() }, dick: { value: .02 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    vertexShader: 'uniform vec3 a, b; uniform float dick; varying vec2 vU; void main(){ vU = uv; vec3 p = mix(a, b, position.y), d = normalize(b - a), s = normalize(cross(d, cameraPosition - p)); p += s * position.x * dick * 2.; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }',
    fragmentShader: 'uniform float k, zeit, lang; uniform vec3 kern, saum; varying vec2 vU; void main(){ float x = abs(vU.x * 2. - 1.), w = .5 + .5 * sin(vU.y * lang * 9. - zeit * 30.); gl_FragColor = vec4((kern * smoothstep(.28, .0, x) + saum * pow(1. - x, 2.4) * (.55 + .45 * w)) * k, 1.); }' }));
  mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 6; mesh.userData.ohneSpiegel = true; const m = mesh.material.uniforms; let alter = 0, dauer = 1;
  return { mesh, start(a, b, dick, d) { m.a.value.copy(a); m.b.value.copy(b); m.dick.value = dick; m.lang.value = a.distanceTo(b); dauer = d; alter = 0; mesh.visible = true; }, takt(dt) { if (!mesh.visible) return; alter += dt; m.zeit.value = alter; m.k.value = Math.max(0, 1 - alter / dauer) ** 1.6; if (alter > dauer) mesh.visible = false; } };
}

/** g: wie in waffen-planet.js, dazu bau, mitte, muendung */
export function wachewaffen(g) {
  const { spiel, mod, klang, b, funken, narben, stoss, blick, bau, mitte, muendung } = g, p1 = V(), p2 = V(), p3 = V();
  // ---------- Impulsgewehr ----------
  const sa = bau('sa_koerper', 'sa_abzug', 'sa_schlitten', 'sa_block'), spuren = Array.from({ length: 6 }, () => { const s = strich([2.4, 7, 9], [.12, .8, 1.5]); spiel.szene.add(s.mesh); return s; }); let feuert = false, spur = 0, hitze = 0, pfiff = false;
  function salvenSchuss() {
    const [o, d] = mitte(); g.streuen(d); d.x += zf(-1, 1) * hitze * .012; d.y += zf(-1, 1) * hitze * .010; d.normalize(); const wand = spiel.welt.strahl(o, d, SALVE.weite), w = g.daumen(o, d), t = w || g.zielStrahl(o, d, wand ? wand.abstand : SALVE.weite); if (w) d.copy(w.richtung);
    b.salveMagazin--; g.zahlen(); g.geschossen(); klang.impuls(hitze); hitze = Math.min(1, hitze + SALVE.hitze); const m = muendung('salve'), ende = t ? t.treffer.punkt : wand ? wand.punkt : p1.copy(o).addScaledVector(d, SALVE.weite).clone();
    spuren[spur++ % spuren.length].start(m, ende, .035, .075); g.leuchte(p2.copy(m).addScaledVector(d, .25), '#7fdcff', 12, .07); for (let i = 0; i < 3; i++) funken.setze(m, p1.copy(d).multiplyScalar(zf(1, 4)).add(p2.set(zf(-.9, .9), zf(-.6, .9), zf(-.9, .9))), -9, 0, zf(.005, .01), .002, zf(.06, .16), [2.2, 7, 10], 1);
    if (t) { t.ziel.schaden?.(t.treffer, SALVE.schaden, d.clone(), { art: 'impuls', durchschlag: .35 }); g.getroffen(t, 'salve'); for (let i = 0; i < 5; i++) funken.setze(t.treffer.punkt, p1.set(zf(-3, 3), zf(-1, 3), zf(-3, 3)), -99, 0, zf(.006, .012), .002, zf(.1, .3), [2.2, 7, 10], 1); }
    else if (wand) { narben.setze(2, wand.punkt, wand.normale, zf(.10, .16), .1); const u = g.boden(wand.punkt); for (let i = 0; i < (spiel.geraet.leicht ? 4 : 8); i++) funken.setze(wand.punkt, p1.copy(wand.normale).multiplyScalar(zf(1, 4)).add(p2.set(zf(-2, 2), zf(-.6, 2), zf(-2, 2))), u, 0, zf(.005, .011), .002, zf(.12, .4), [2.2, 7, 10], 1); if (spur % 2) klang.einschlag(wand.punkt, spiel.kamera, wand.stoff); }
    stoss.z += .34; stoss.x += zf(.5, 1.3); stoss.r += zf(-1, 1) * .8; blick.v += .16; spiel.ich.neigung = Math.min(1.45, spiel.ich.neigung + .0028); spiel.ich.drehung += zf(-1, 1) * .0022; g.laerm(o, 26); g.melde('schuss', { ort: o, richtung: d, art: 'salve' });
  }
  const salve = {
    ...sa, druecken() { feuert = true; salvenSchuss(); }, loslassen() { if (feuert && hitze > .55 && !pfiff) { pfiff = true; klang.zischen(muendung('salve'), spiel.kamera); } feuert = false; }, get laeuft() { return feuert; }, leeren() { feuert = false; hitze = 0; spuren.forEach(s => { s.mesh.visible = false; }); },
    takt(dt, aktiv) {
      spuren.forEach(s => s.takt(dt)); hitze = Math.max(0, hitze - dt * SALVE.kuehlen * (feuert ? .35 : 1)); if (hitze < .2) pfiff = false; if (aktiv) { mod.hitze.value = .04 + hitze ** 2 * 1.7; mod.strom.value = .35 + .3 * b.salveMagazin / 30; if (hitze > .5 && Math.random() < dt * 14 * hitze) { const m = muendung('salve', -.12); funken.setze(m, p1.set(zf(-.1, .1), zf(.3, .8), zf(-.1, .1)), -9, 1, .02, zf(.12, .24), zf(.4, .9), g.umgebung(m, .8), .22); } }
      if (!feuert) return; if (!aktiv || !g.frei()) { feuert = false; return; } if (b.salveMagazin <= 0) { salve.loslassen(); if (b.salveVorrat) g.nachladen(); else { klang.leer(); spiel.hinweis('Keine Impulskerne mehr'); } return; } if (g.seit() >= WACHE.salve.folge) salvenSchuss();
    },
    bewegen(z) { const s = z.seitSchuss; sa.t.sa_abzug.position.z = feuert ? .0045 : 0; sa.t.sa_schlitten.position.z = z.warSchuss ? .03 * (s < .02 ? s / .02 : 1 - sanft(s, .02, .075)) : 0; const raus = z.laden ? sanft(z.laden.t, .25, .5) * (1 - sanft(z.laden.t, .78, 1.1)) : 0; sa.t.sa_block.position.set(-.05 * raus, -.24 * raus, .05 * raus); return sa.t.sa_block.position; },
    ladeweg: t => [-.03, .02, -.02, sanft(t, .02, .2) * (1 - sanft(t, 1.25, 1.55))],
    ladestufen: [[.22, () => klang.magazinRaus()], [1.05, () => { klang.magazinRein(); g.nachfuellen(); }], [1.3, () => { klang.hochfahren(); hitze *= .3; }]],
  };

  // ---------- Schienengewehr ----------
  const si = bau('si_koerper', 'si_abzug', 'si_oben', 'si_unten', 'si_magazin'), strahl = strich([7, 9, 12], [.5, 1.3, 3.2]), schein = strich([.5, 1.2, 2.6], [.1, .3, .9]); spiel.szene.add(strahl.mesh, schein.mesh); let ladung = -1, puls = 0;
  function aus() { if (ladung < 0) return; ladung = -1; klang.aufladen(false); }
  function schienenSchuss() {
    aus(); const [o, d] = mitte(), wand = spiel.welt.strahl(o, d, SCHIENE.weite), weit = wand ? wand.abstand : SCHIENE.weite, m = muendung('schiene'), daumen = g.daumen(o, d); if (daumen) d.copy(daumen.richtung); b.schieneMagazin--; puls = 1; g.zahlen(); g.geschossen(); klang.schiene();
    // Geht durch alles Lebende bis zur nächsten Wand
    let ab = 0, traf = 0; const start = o.clone(), schon = new Set(); for (let i = 0; i < SCHIENE.ziele * 3 && ab < weit; i++) { const t = g.zielStrahl(start, d, weit - ab); if (!t) break; const w = t.treffer.wesen || t.ziel; if (!schon.has(w)) { schon.add(w); t.ziel.schaden?.(t.treffer, SCHIENE.schaden * .8 ** traf, d.clone(), { art: 'schiene', durchschlag: 1 }); g.getroffen(t, 'schiene'); if (++traf >= SCHIENE.ziele) break; } ab += t.treffer.abstand + .35; start.copy(o).addScaledVector(d, ab); }
    const ende = p1.copy(o).addScaledVector(d, weit).clone(); strahl.start(m, ende, .022, .32); schein.start(m, ende, .11, .75); const n = Math.min(spiel.geraet.leicht ? 40 : 90, weit * 4); for (let i = 0; i < n; i++) { const a = i * .62, r = .07, l = i / n * Math.min(weit, 26) + .5; p2.setFromMatrixColumn(spiel.kamera.matrixWorld, 0).multiplyScalar(Math.cos(a) * r); p3.setFromMatrixColumn(spiel.kamera.matrixWorld, 1).multiplyScalar(Math.sin(a) * r); funken.setze(p1.copy(m).addScaledVector(d, l).add(p2).add(p3), p2.add(p3).multiplyScalar(zf(3, 6)), -99, 0, zf(.006, .012), .002, zf(.4, .9), [1.2, 3.2, 8], 1); }
    if (wand) { narben.setze(2, wand.punkt, wand.normale, zf(.5, .8), .1); g.einschlag(wand, d); const u = g.boden(wand.punkt); for (let i = 0; i < 40; i++) funken.setze(wand.punkt, p1.copy(wand.normale).multiplyScalar(zf(1, 7)).add(p2.set(zf(-4, 4), zf(-1, 5), zf(-4, 4))), u, 0, zf(.006, .016), .002, zf(.3, 1), [6, 7, 11], 1); }
    g.leuchte(p2.copy(m).addScaledVector(d, .4), '#a9c8ff', 90, .22); g.ruetteln(.55); stoss.z += 2.2; stoss.x += 8; stoss.r += zf(-2, 2); blick.v += 2.2; spiel.ich.neigung = Math.min(1.45, spiel.ich.neigung + .02); g.laerm(o, 50); g.melde('schuss', { ort: o, richtung: d, art: 'schiene', treffer: traf });
  }
  const schiene = {
    ...si, druecken() { if (ladung < 0) { ladung = 0; klang.aufladen(true); } }, loslassen: aus, abbrechen: aus, leeren() { aus(); strahl.mesh.visible = schein.mesh.visible = false; }, get ladung() { return ladung < 0 ? 0 : klemm(ladung / SCHIENE.laden); },
    takt(dt, aktiv) {
      strahl.takt(dt); schein.takt(dt); puls = Math.max(0, puls - dt * 1.6); if (ladung >= 0) { if (!aktiv || !g.frei()) aus(); else { const alt = Math.ceil(schiene.ladung * 12); ladung += dt; if (Math.ceil(schiene.ladung * 12) !== alt) g.zahlen(); g.leuchte(muendung('schiene', -.1), '#86b6ff', 5 * schiene.ladung, .08); if (ladung >= SCHIENE.laden) schienenSchuss(); } } if (aktiv) { mod.strom.value = (b.schieneMagazin || ladung >= 0 ? .3 : .05) + 1.6 * schiene.ladung ** 2 + 1.4 * puls; mod.hitze.value = .05; }
    },
    bewegen(z) { const k = schiene.ladung, zit = k * .0008; si.t.si_abzug.position.z = ladung >= 0 ? .0045 : 0; const auf = .004 * sanft(k) + .007 * puls; si.t.si_oben.position.set(zf(-zit, zit), auf, .012 * puls); si.t.si_unten.position.set(zf(-zit, zit), -auf, .012 * puls); const raus = z.laden ? sanft(z.laden.t, .35, .65) * (1 - sanft(z.laden.t, 1, 1.4)) : 0; si.t.si_magazin.position.set(-.18 * raus, -.22 * raus, .05 * raus); si.t.si_magazin.rotation.z = .5 * raus; return si.t.si_magazin.position; },
    ladeweg: t => [-.045, 0, -.02, sanft(t, .02, .26) * (1 - sanft(t, 1.7, 2))],
    ladestufen: [[.3, () => klang.magazinRaus()], [1.35, () => { klang.magazinRein(); g.nachfuellen(); }], [1.66, () => { klang.spannen(); stoss.x -= .8; }]],
  };
  return { salve, schiene };
}
