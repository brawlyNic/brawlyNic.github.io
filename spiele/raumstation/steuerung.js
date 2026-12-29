// Ich-Perspektive: WASD + Maus, am Handy links laufen und rechts umschauen. Dazu Kollision und Schrittbewegung.
const AUGE = 1.68, RADIUS = .3, ENG = RADIUS * .92, GEHEN = 2.5, LAUFEN = 4.3;

export function steuerung(canvas) {
  let raum = null, kollision = [];
  const s = { x: 0, z: 0, drehung: 0, neigung: -.03, gesperrt: false, tempo: 1, aktiv: false, schritt: null, vx: 0, vz: 0, hoehe: 0, phase: 0, wippen: 0, ruhe: 1, bewegung: 1, umkehren: false, bremse: 1 };
  const tasten = new Set(), ring = document.getElementById('ring'), knubbel = ring.firstElementChild;
  const RICHTUNG = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
  addEventListener('keydown', e => { if (!s.aktiv) return; if (e.code in RICHTUNG || e.code.startsWith('Shift')) { tasten.add(e.code); e.preventDefault(); } });
  addEventListener('keyup', e => tasten.delete(e.code));

  let lauf = null, blick = null, maus = null, sx = 0, sy = 0, jx = 0, jy = 0;
  s.loslassen = () => { tasten.clear(); lauf = blick = maus = null; jx = jy = 0; ring.hidden = true; };
  addEventListener('blur', s.loslassen);
  const schauen = (dx, dy, f) => {
    f *= s.tempo * s.ruhe;                          // ruhe < 1: beim Zielen langsamer umschauen und laufen
    s.drehung -= dx * f; s.neigung = Math.max(-1.45, Math.min(1.45, s.neigung - dy * f * (s.umkehren ? -1 : 1)));
  };
  s.schauen = (dx, dy) => schauen(dx, dy, 2.9 / Math.min(innerWidth, innerHeight * 1.8, 900));
  // Maus: mit Zeigersperre; wo der Browser sie verweigert, mit gedrückter Taste ziehen
  addEventListener('mousemove', e => { if (s.aktiv && document.pointerLockElement === canvas) schauen(Math.max(-200, Math.min(200, e.movementX)), Math.max(-200, Math.min(200, e.movementY)), .0021); });

  canvas.addEventListener('pointerdown', e => {
    if (!s.aktiv) return;
    if (e.pointerType === 'mouse') { if (document.pointerLockElement !== canvas) { maus = { id: e.pointerId, x: e.clientX, y: e.clientY }; s.sperren?.(); } return; }
    canvas.setPointerCapture(e.pointerId);
    if (e.clientX < innerWidth * .45 && !lauf) {
      lauf = { id: e.pointerId }; sx = Math.max(74, e.clientX); sy = Math.min(innerHeight - 74, e.clientY);
      ring.style.left = sx + 'px'; ring.style.top = sy + 'px'; ring.hidden = false; ziehen(e);
    } else if (!blick) blick = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  function ziehen(e) {
    let dx = (e.clientX - sx) / 54, dy = (e.clientY - sy) / 54; const l = Math.hypot(dx, dy);
    if (l > 1) { dx /= l; dy /= l; }
    knubbel.style.transform = `translate(${dx * 42}px,${dy * 42}px)`;
    const k = Math.min(l, 1), t = k < .14 ? 0 : (k - .14) / .86 / Math.max(k, .001);
    jx = dx * t; jy = -dy * t; s.sprint = l > 1.45; ring.classList.toggle('lauf', s.sprint);
  }
  canvas.addEventListener('pointermove', e => {
    if (lauf?.id === e.pointerId) ziehen(e);
    else if (blick?.id === e.pointerId) { schauen(e.clientX - blick.x, e.clientY - blick.y, 2.9 / Math.min(innerWidth, innerHeight * 1.8, 900)); blick.x = e.clientX; blick.y = e.clientY; }
    else if (maus?.id === e.pointerId && document.pointerLockElement !== canvas) { schauen(e.clientX - maus.x, e.clientY - maus.y, .004); maus.x = e.clientX; maus.y = e.clientY; }
  });
  const ende = e => {
    if (lauf?.id === e.pointerId) { lauf = null; jx = jy = 0; s.sprint = false; ring.hidden = true; }
    if (blick?.id === e.pointerId) blick = null;
    if (maus?.id === e.pointerId) maus = null;
  };
  canvas.addEventListener('pointerup', ende); canvas.addEventListener('pointercancel', ende);
  canvas.addEventListener('contextmenu', e => e.preventDefault());

  /** In einen Raum stellen: start = [x, y, z], blick in Grad (0 schaut nach -z) */
  s.betreten = (r, start, blick = 0) => { raum = r; kollision = r.kollision; s.x = start[0]; s.z = start[2] ?? 0; s.drehung = blick * Math.PI / 180; s.neigung = -.03; s.vx = s.vz = 0; s.hoehe = r.boden(s.x, s.z); };
  function schieben() {
    for (let n = 0; n < 3; n++) for (const [cx, cz, hx, hz, w, , an] of kollision) {
      if (an === false) continue;
      const c = Math.cos(w), si = Math.sin(w), dx = s.x - cx, dz = s.z - cz, lx = dx * c - dz * si, lz = dx * si + dz * c;
      const nx = Math.max(-hx, Math.min(hx, lx)), nz = Math.max(-hz, Math.min(hz, lz));
      let ax = lx - nx, az = lz - nz, d = Math.hypot(ax, az);
      if (d >= RADIUS) continue;
      if (d > 1e-5) { const k = RADIUS / d; ax *= k; az *= k; }
      else if (hx - Math.abs(lx) < hz - Math.abs(lz)) { ax = (Math.sign(lx) || 1) * (hx - Math.abs(lx) + RADIUS); az = 0; }
      else { az = (Math.sign(lz) || 1) * (hz - Math.abs(lz) + RADIUS); ax = 0; }
      const px = nx + ax, pz = nz + az;
      s.x = cx + px * c + pz * si; s.z = cz - px * si + pz * c;
    }
    const g = raum.grenzen; s.x = Math.max(g[0], Math.min(g[1], s.x)); s.z = Math.max(g[2], Math.min(g[3], s.z));
  }

  // Wo sich zwei Kästen schräg überschneiden, schiebt der eine in den anderen und man landet hinter der Wand. Durch zu enge Spalten käme man
  // in Winkel, aus denen man nicht mehr herausfindet. In beiden Fällen bleibt man lieber stehen
  const frei = (x, z, r) => kollision.every(([cx, cz, hx, hz, w, , an]) => { if (an === false) return true; const c = Math.cos(w), si = Math.sin(w), dx = x - cx, dz = z - cz; return Math.hypot(Math.max(0, Math.abs(dx * c - dz * si) - hx), Math.max(0, Math.abs(dx * si + dz * c) - hz)) > r; });

  s.takt = (dt, kamera) => {
    if (!raum) return;
    let r = jx, v = jy;
    if (s.aktiv) for (const t of tasten) if (RICHTUNG[t]) { r += RICHTUNG[t][0]; v += RICHTUNG[t][1]; }
    s.will = Math.hypot(r, v) > .3; if (s.gesperrt || s.beschaeftigt) r = v = 0;          // beschaeftigt: Hände sind an einer Aufgabe, siehe aktion.js
    if (s.fahrer) { s.fahrer(dt, kamera, r, v); return; }             // am Steuer übernimmt fahrzeuge.js Bewegung und Kamera
    const l = Math.hypot(r, v); if (l > 1) { r /= l; v /= l; }
    const rennt = s.sprint || tasten.has('ShiftLeft') || tasten.has('ShiftRight'), eile = s.ruhe < 1 ? GEHEN * .62 : rennt ? LAUFEN : GEHEN, zaeh = s.bremse ?? 1, c = Math.cos(s.drehung), si = Math.sin(s.drehung);
    const k = 1 - Math.exp(-dt * (l > .01 ? 9 : 12));
    s.vx += ((r * c - v * si) * eile * zaeh - s.vx) * k; s.vz += ((-r * si - v * c) * eile * zaeh - s.vz) * k;
    if (raum.steigung) { const f = raum.steigung(s.x, s.z, s.vx, s.vz); s.vx *= f; s.vz *= f; }      // offene Welt: steile Hänge halten auf
    const ax = s.x, az = s.z, teile = Math.ceil(Math.hypot(s.vx, s.vz) * dt / .1) || 1;
    for (let i = 0; i < teile; i++) { const x = s.x, z = s.z; s.x += s.vx * dt / teile; s.z += s.vz * dt / teile; schieben(); if (!frei(s.x, s.z, ENG) && frei(x, z, ENG) || Math.hypot(s.x - x, s.z - z) > .25 && frei(x, z, RADIUS * .8)) { s.x = x; s.z = z; } }
    const weg = Math.hypot(s.x - ax, s.z - az), tempo = dt > 0 ? weg / dt : 0;
    s.hoehe += (raum.boden(s.x, s.z) - s.hoehe) * (1 - Math.exp(-dt * 14));
    const alt = Math.floor(s.phase); s.phase += weg / (eile === LAUFEN ? 1.05 : .78);
    if (Math.floor(s.phase) !== alt && tempo > .4) s.schritt?.(Math.min(1, tempo / LAUFEN), s.x, s.z);
    s.wippen += (Math.min(1, tempo / GEHEN) * s.bewegung - s.wippen) * (1 - Math.exp(-dt * 7));
    const w = s.phase * Math.PI, t = performance.now() / 1000;
    kamera.position.set(s.x + Math.cos(w) * .016 * s.wippen * c, s.hoehe + AUGE - Math.abs(Math.sin(w)) * .038 * s.wippen + Math.sin(t * 1.3) * .004, s.z - Math.cos(w) * .016 * s.wippen * si);
    kamera.rotation.set(s.neigung + Math.sin(t * .9) * .0012, s.drehung, Math.cos(w) * .0022 * s.wippen);
  };
  return s;
}
