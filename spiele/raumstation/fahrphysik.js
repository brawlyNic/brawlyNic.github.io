// Fahrverhalten von Motorrad und Jeep auf Schnee, Eis und Fels. Kennt weder 3D noch HTML, geprüft von werkzeug/raumstation/fahrzeuge.test.mjs
// Achsen wie im Spiel: Drehung 0 schaut nach -z, positiv dreht nach links. Längen in Metern, Zeiten in Sekunden.
export const RUNDE = 600;              // Sekunden, die das Motorrad mit Vollgas für eine Runde um den Planeten braucht
export const UMFANG = 12288;           // gilt, solange der Raum keinen eigenen umfang nennt
const G = 9.4;

/** anteil: Höchsttempo im Verhältnis zum Motorrad. kreise: Umriss für die Kollision [quer, längs, Radius]. gewicht bremst das Einlenken */
export const WERTE = {
  motorrad: { name: 'Motorrad', anteil: 1, kraft: 7.5, bremse: 9, rueck: 1.6, radstand: 1.56, spur: 0, lenkung: .60, flink: 7.5, neigen: 1, stoss: 90, kreise: [[0, -.74, .30], [0, -.25, .34], [0, .25, .34], [0, .74, .30]] },
  jeep: { name: 'Jeep', anteil: .75, kraft: 5.2, bremse: 8, rueck: 4.5, radstand: 2.7, spur: 1.64, lenkung: .56, flink: 4.6, neigen: 0, stoss: 220, kreise: [[-.5, -1.45, .5], [.5, -1.45, .5], [-.5, -.48, .5], [.5, -.48, .5], [-.5, .48, .5], [.5, .48, .5], [-.5, 1.45, .5], [.5, 1.45, .5]] },
};
/** seit: wie schnell Rutschen aufhört, kurve: höchste Querbeschleunigung, zug: Antrieb, halt: Bremse, traege: wie schnell das Fahrzeug eindreht */
export const GRUND = {
  schnee: { seit: 4.6, kurve: 7.5, zug: 1, halt: .8, traege: 1, rau: .25 },
  eis: { seit: .85, kurve: 3.4, zug: .42, halt: .26, traege: .5, rau: .04 },
  platte: { seit: 9, kurve: 9, zug: 1.05, halt: 1.1, traege: 1.1, rau: .08 },
  fels: { seit: 9, kurve: 9, zug: 1.05, halt: 1.1, traege: 1.1, rau: 1 },
};
const klemme = (x, a, b) => Math.max(a, Math.min(b, x)), nach = (dt, k) => 1 - Math.exp(-dt * k);

export function fahrwerk(art, ort = {}) {
  const W = WERTE[art], g = { ...GRUND.schnee };
  const f = {
    art, W, x: ort.x || 0, z: ort.z || 0, y: null, drehung: ort.drehung || 0,
    v: 0, q: 0, dreh: 0, lenk: 0, vy: 0, luft: 0,             // Tempo längs und quer, Drehrate, Lenkeinschlag, Steigen, Zeit in der Luft
    nick: 0, roll: 0, feder: 0, federV: 0, rutscht: 0, grund: 'schnee', gas: 0, bremst: false,
    /** Höchsttempo in m/s: Das Motorrad kommt damit in RUNDE Sekunden einmal herum */
    spitze: welt => W.anteil * (welt.umfang || UMFANG) / RUNDE,
    vorn: () => [-Math.sin(f.drehung), -Math.cos(f.drehung)],
    stellen(x, z, drehung = f.drehung) { f.x = x; f.z = z; f.drehung = drehung; f.y = null; f.v = f.q = f.dreh = f.vy = f.lenk = f.luft = f.feder = f.federV = 0; },
    versetzen(dx, dz) { f.x += dx; f.z += dz; },
    takt,
  };

  /** Kästen in der Nähe, einmal je Bild ausgesucht */
  const nahe = (kasten, weg) => { const l = [], r = 2.2 + weg; for (const k of kasten || []) if (k[6] !== false) { const m = k[2] + k[3] + r; if (Math.abs(k[0] - f.x) < m && Math.abs(k[1] - f.z) < m) l.push(k); } return l; };
  /** Umriss aus den Kästen schieben. Liefert die Richtung, aus der es drückt, oder null */
  function schieben(kaesten) {
    let nx = 0, nz = 0, da = false;
    for (let n = 0; n < 3; n++) for (const [cx, cz, hx, hz, w] of kaesten) for (const [qx, qz, r] of W.kreise) {
      const s = Math.sin(f.drehung), c = Math.cos(f.drehung), px = f.x + qx * c + qz * s, pz = f.z - qx * s + qz * c;
      const kc = Math.cos(w), ks = Math.sin(w), dx = px - cx, dz = pz - cz, lx = dx * kc - dz * ks, lz = dx * ks + dz * kc;
      const ax = lx - klemme(lx, -hx, hx), az = lz - klemme(lz, -hz, hz), d = Math.hypot(ax, az); if (d >= r) continue;
      let ux, uz; if (d > 1e-5) { ux = ax * (r - d) / d; uz = az * (r - d) / d; }
      else if (hx - Math.abs(lx) < hz - Math.abs(lz)) { ux = (Math.sign(lx) || 1) * (hx - Math.abs(lx) + r); uz = 0; } else { uz = (Math.sign(lz) || 1) * (hz - Math.abs(lz) + r); ux = 0; }
      const wx = ux * kc + uz * ks, wz = -ux * ks + uz * kc; f.x += wx; f.z += wz; nx += wx; nz += wz; da = true;
    }
    const l = Math.hypot(nx, nz); return da && l > 1e-6 ? [nx / l, nz / l] : null;
  }

  /** ein: { gas (-1 bis 1), lenk (-1 links bis 1 rechts), hand (Handbremse) }. welt: { boden, untergrund, kollision, grenzen, umfang }.
   *  Liefert { aufprall, landung } in m/s */
  function takt(dt, ein, welt) {
    const B = welt.boden, erg = { aufprall: 0, landung: 0 }; if (!(dt > 0)) return erg;
    if (f.y === null) f.y = B(f.x, f.z);
    f.grund = welt.untergrund?.(f.x, f.z) || 'fels'; const ziel = GRUND[f.grund] || GRUND.fels; for (const k in g) g[k] += (ziel[k] - g[k]) * nach(dt, 9);
    const luft = f.luft > .08, spitze = f.spitze(welt), gas = klemme(ein.gas || 0, -1, 1), hand = !!ein.hand; f.gas = gas; f.bremst = hand || gas < -.1 && f.v > .5;

    // ---------- Antrieb und Bremse ----------
    let a = 0;
    if (!luft) {
      if (gas > .02) a = f.v < -.3 ? W.bremse * g.halt : klemme((spitze * gas - f.v) * 1.3, -2.5, W.kraft * g.zug);
      else if (gas < -.02) a = f.v > .5 ? W.bremse * g.halt * gas : klemme((W.rueck * gas - f.v) * 2, -W.kraft * g.zug, 2);
      else a = -Math.sign(f.v) * Math.min(Math.abs(f.v) / dt, .7 + Math.abs(f.v) * .07);
      if (hand) a = -Math.sign(f.v) * Math.min(Math.abs(f.v) / dt, W.bremse * .7 * g.halt);
      // Hügel sollen bremsen, aber die Runde nicht verlängern. Erst steile Hänge halten auf
      const s = Math.sin(f.nick), steil = Math.abs(f.nick), still = Math.abs(f.v) < .15 && Math.abs(gas) < .02; if (!still || steil > .45) a -= G * s * (.22 + .9 * klemme((steil - .4) * 4, 0, 1));
    }
    f.v += a * dt;

    // ---------- Lenken: Die Bewegung behält ihre Richtung, die Reifen ziehen sie nach ----------
    const v = Math.abs(f.v), eng = W.lenkung / (1 + (v / 7.5) ** 2 * .75); f.lenk += (klemme(ein.lenk || 0, -1, 1) * eng - f.lenk) * nach(dt, W.flink);
    let w = -f.v * Math.tan(f.lenk) / W.radstand; const halt = g.kurve * (hand ? 1.5 : 1) / Math.max(v, 1); w = klemme(w, -halt, halt);
    f.dreh += (w - f.dreh) * nach(dt, luft ? .4 : W.flink * g.traege); const win = f.dreh * dt, c = Math.cos(win), s = Math.sin(win), v0 = f.v, q0 = f.q; f.drehung += win; f.v = v0 * c - q0 * s; f.q = v0 * s + q0 * c;
    if (!luft) { const weg = f.q * nach(dt, g.seit * (hand ? .35 : 1)); f.q -= weg; if (Math.abs(gas) > .1 && !hand) f.v += Math.sign(f.v) * Math.min(Math.abs(weg) * .55, Math.max(0, spitze - v)); }
    f.rutscht = luft ? 0 : klemme((Math.abs(f.q) - .5) / 3.5 + (hand && v > 2 ? .5 : 0) + (f.bremst && v > 4 ? .35 : 0) + (gas > .6 && v < 5 && f.grund === 'eis' ? .5 : 0), 0, 1);

    // ---------- Weg in kurzen Stücken ----------
    const tempo = Math.hypot(f.v, f.q), n = Math.max(1, Math.ceil(tempo * dt / .25)), kaesten = nahe(welt.kollision, tempo * dt);
    for (let i = 0; i < n; i++) {
      const h = dt / n, si = Math.sin(f.drehung), co = Math.cos(f.drehung), vx = -si * f.v + co * f.q, vz = -co * f.v - si * f.q, ax = f.x, az = f.z, l = Math.hypot(vx, vz);
      f.x += vx * h; f.z += vz * h;
      if (l > .05 && f.luft < .08) {            // Steilwand voraus
        const e = W.radstand * .5, ux = vx / l * e, uz = vz / l * e; if ((B(f.x + ux, f.z + uz) - B(f.x - ux * .4, f.z - uz * .4)) / (e * 1.4) > 1.15) { f.x = ax; f.z = az; erg.aufprall = Math.max(erg.aufprall, l * .7); f.v *= -.12; f.q *= .2; break; }
      }
      const N = schieben(kaesten);
      if (N) { const vn = vx * N[0] + vz * N[1]; if (vn < 0) { erg.aufprall = Math.max(erg.aufprall, -vn); const wx = vx - N[0] * vn * 1.15, wz = vz - N[1] * vn * 1.15; f.v = (-wx * si - wz * co) * .985; f.q = wx * co - wz * si; } }
      const r = welt.grenzen; if (r) { const x = klemme(f.x, r[0], r[1]), z = klemme(f.z, r[2], r[3]); if (x !== f.x || z !== f.z) { f.x = x; f.z = z; f.v *= .5; f.q *= .5; } }
    }

    // ---------- Höhe, Sprünge und Lage am Hang ----------
    const [ox, oz] = f.vorn(), e = W.radstand / 2, hv = B(f.x + ox * e, f.z + oz * e), hh = B(f.x - ox * e, f.z - oz * e);
    let hl = 0, hr = 0; if (W.spur) { const b = W.spur / 2; hl = B(f.x + oz * b, f.z - ox * b); hr = B(f.x - oz * b, f.z + ox * b); }
    const boden = W.spur ? (hv + hh + hl + hr) / 4 : (hv + hh) / 2, frei = f.y + (f.vy - G * dt) * dt;
    if (frei > boden + .03) { f.vy -= G * dt; f.y = frei; f.luft += dt; f.nick += (klemme(Math.atan2(f.vy, Math.max(tempo, 4)), -.5, .5) - f.nick) * nach(dt, 1.2); }
    else {
      // Nach einem Sprung zählt der Hang, auf dem man aufsetzt
      const steigt = f.luft > .12 ? klemme((hv - hh) / W.radstand * f.v, -14, 9) : klemme((boden - f.y) / dt, -14, 9); if (f.luft > .12) { erg.landung = Math.max(0, steigt - f.vy); f.federV -= Math.min(erg.landung, 9) * .5; } else f.federV -= klemme(steigt - f.vy, -2, 2) * .22;
      f.vy = steigt; f.y = boden; f.luft = 0; f.nick += (Math.atan2(hv - hh, W.radstand) - f.nick) * nach(dt, 16);
    }
    f.federV += (-f.feder * 130 - f.federV * 12) * dt; f.feder = klemme(f.feder + f.federV * dt, -.16, .12);
    // Zweiräder legen sich in die Kurve, der Jeep wankt nach außen
    const quer = -f.v * f.dreh, soll = W.neigen ? -klemme(Math.atan(quer / G) * 1.05, -.78, .78) : Math.atan2(hr - hl, W.spur) + klemme(quer * .011, -.09, .09);
    f.roll += (soll - f.roll) * nach(dt, W.neigen ? 6.5 : 9);
    return erg;
  }
  return f;
}

/** Wo man absteigen kann: links, rechts, dann hinten und vorn, jeweils frei von Kästen und nicht am Abgrund */
export function absteigeplatz(f, welt) {
  const s = Math.sin(f.drehung), c = Math.cos(f.drehung), b = f.W.spur ? 1.75 : .95, l = f.W.spur ? 2.7 : 1.7, hier = welt.boden(f.x, f.z);
  const frei = (x, z) => Math.abs(welt.boden(x, z) - hier) < 1.3 && (!welt.grenzen || x > welt.grenzen[0] && x < welt.grenzen[1] && z > welt.grenzen[2] && z < welt.grenzen[3]) && (welt.kollision || []).every(([cx, cz, hx, hz, w, , an]) => { if (an === false) return true; const kc = Math.cos(w), ks = Math.sin(w), dx = x - cx, dz = z - cz; return Math.hypot(Math.max(0, Math.abs(dx * kc - dz * ks) - hx), Math.max(0, Math.abs(dx * ks + dz * kc) - hz)) > .36; });
  for (const [q, v] of [[-b, .1], [b, .1], [-b, l * .6], [b, l * .6], [0, l], [0, -l]]) { const x = f.x + q * c + v * s, z = f.z - q * s + v * c; if (frei(x, z)) return [x, z]; }
  return null;
}
