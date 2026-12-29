// Klänge der Fahrzeuge, im Browser erzeugt: Motor mit Gängen, Reifen auf Schnee, Eis und Fels, Fahrtwind, Anlassen, Landung, Aufprall.
export function fahrzeugton(klang) {
  let ctx, bus, rauschen, lauf = null; const z = (a, b) => a + Math.random() * (b - a);
  // Zwei Zylinder zünden ungleich: Das gibt dem Motorrad das Blubbern. Der Jeep läuft runder und tiefer
  const MOTOR = { motorrad: { leer: 21, voll: 88, stufen: [0, .20, .40, .62, .82, 1.02], ober: [0, 1, .62, .5, .3, .24, .12, .16, .07, .05, .06, .03], laut: .30, hell: 1700 }, jeep: { leer: 25, voll: 72, stufen: [0, .26, .50, .76, 1.03], ober: [0, .5, .9, .28, .42, .12, .2, .06, .09, .03], laut: .34, hell: 1050 } };
  function bereit() {
    if (!klang.ctx || klang.ctx.state !== 'running') return false; if (ctx === klang.ctx) return true;
    ctx = klang.ctx; bus = ctx.createGain(); const k = ctx.createDynamicsCompressor(); k.threshold.value = -16; k.ratio.value = 6; bus.connect(k).connect(klang.ausgang);
    rauschen = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate); const d = rauschen.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return true;
  }
  function stoss(f0, f1, art, q, g, dauer, wann = 0) { const t = ctx.currentTime + wann, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = rauschen; b.type = art; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + dauer); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + .006); a.gain.exponentialRampToValueAtTime(.0001, t + dauer); s.connect(b).connect(a).connect(bus); s.start(t, Math.random() * 2); s.stop(t + dauer + .02); }
  function ton(f0, f1, g, dauer, wann = 0, art = 'sine') { const t = ctx.currentTime + wann, o = ctx.createOscillator(), a = ctx.createGain(); o.type = art; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dauer); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + .004); a.gain.exponentialRampToValueAtTime(.0001, t + dauer); o.connect(a).connect(bus); o.start(t); o.stop(t + dauer + .02); }
  function schleife(f, art, q) { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = rauschen; s.loop = true; b.type = art; b.frequency.value = f; b.Q.value = q; a.gain.value = 0; s.connect(b).connect(a).connect(lauf.aus); s.start(0, Math.random() * 2); lauf.quellen.push(s); return { b, a }; }
  const T = {
    /** Motor starten. weit: Lautstärke folgt später setze() */
    an(art, still) {
      if (!bereit()) return; T.aus(true); const M = MOTOR[art], t = ctx.currentTime; lauf = { art, M, gang: 1, quellen: [], aus: ctx.createGain(), dreh: 0 }; lauf.aus.gain.value = 1; lauf.pan = ctx.createStereoPanner?.() || ctx.createGain(); lauf.aus.connect(lauf.pan).connect(bus);
      const w = ctx.createPeriodicWave(new Float32Array(M.ober.map((g, i) => g * Math.sin(i * 1.7))), new Float32Array(M.ober.map((g, i) => g * Math.cos(i * 1.7)))), o = lauf.o = ctx.createOscillator(), p = lauf.p = ctx.createOscillator(); o.setPeriodicWave(w); p.type = 'sawtooth'; o.frequency.value = p.frequency.value = M.leer;
      const zerre = ctx.createWaveShaper(), k = new Float32Array(512); for (let i = 0; i < 512; i++) { const x = i / 256 - 1; k[i] = Math.tanh(x * 2.6 + .22) - Math.tanh(.22); } zerre.curve = k; const pg = ctx.createGain(); pg.gain.value = .28; lauf.f = ctx.createBiquadFilter(); lauf.f.type = 'lowpass'; lauf.f.Q.value = 1.1; lauf.f.frequency.value = 300; lauf.g = ctx.createGain(); lauf.g.gain.setValueAtTime(0, t); lauf.g.gain.setTargetAtTime(M.laut, t + (still ? 0 : .62), .09);
      o.connect(zerre); p.connect(pg).connect(zerre); zerre.connect(lauf.f).connect(lauf.g).connect(lauf.aus); o.start(); p.start(); lauf.quellen.push(o, p); lauf.zug = schleife(900, 'bandpass', .7); lauf.reifen = schleife(260, 'lowpass', .7); lauf.kratz = schleife(2600, 'bandpass', 1.2); lauf.wind = schleife(520, 'bandpass', .5); lauf.start = still ? 0 : t + .62;
      if (!still) { for (let i = 0; i < 5; i++) { stoss(420, 210, 'bandpass', 2, .30, .085, i * .115); ton(92, 70, .22, .09, i * .115, 'sawtooth'); } stoss(700, 90, 'lowpass', .8, .8, .5, .60); }
    },
    aus(sofort) { if (!lauf) return; const l = lauf, t = ctx.currentTime; lauf = null; l.aus.gain.cancelScheduledValues(0); l.aus.gain.setTargetAtTime(0, t, sofort ? .02 : .16); if (!sofort) { l.o.frequency.setTargetAtTime(9, t, .2); stoss(260, 70, 'lowpass', 1, .25, .4, .1); } for (const q of l.quellen) q.stop(t + 1.2); },
    /** k: Anteil am Höchsttempo, gas 0 bis 1, rutscht 0 bis 1, fern: Abstand des Hörers in Metern */
    setze({ k, gas, rutscht, grund, luft, fern = 0, seite = 0 }, dt) {
      if (!lauf || !bereit()) return; const M = lauf.M, S = M.stufen, t = ctx.currentTime, s = (p, v, z = .06) => p.setTargetAtTime(v, t, z);
      while (lauf.gang < S.length - 1 && k > S[lauf.gang] + .015) { lauf.gang++; lauf.schalt = .16; } while (lauf.gang > 1 && k < S[lauf.gang - 1] - .035) lauf.gang--;
      lauf.schalt = Math.max(0, (lauf.schalt || 0) - dt); const unten = lauf.gang === 1 ? 0 : S[lauf.gang - 1] * .62, in1 = Math.max(0, Math.min(1.1, (k - unten) / (S[lauf.gang] - unten))), last = lauf.schalt ? .1 : gas, soll = luft && gas > .3 ? 1.08 : Math.max(in1, k < .04 ? gas * .35 : 0); lauf.dreh += (soll - lauf.dreh) * (1 - Math.exp(-dt * 9));
      const f = (M.leer + (M.voll - M.leer) * lauf.dreh) * (1 + (Math.random() - .5) * .012); s(lauf.o.frequency, f, .03); s(lauf.p.frequency, f * .5, .03); s(lauf.f.frequency, 240 + M.hell * (.25 + .75 * last) * (.2 + .8 * lauf.dreh), .05); if (t > lauf.start) s(lauf.g.gain, M.laut * (.55 + .45 * last) * (.75 + .35 * lauf.dreh)); s(lauf.zug.b.frequency, 500 + 1500 * lauf.dreh); s(lauf.zug.a.gain, last * lauf.dreh * .07);
      const hart = grund === 'fels' || grund === 'platte', eis = grund === 'eis', b = luft ? 0 : Math.min(1, k); s(lauf.reifen.b.frequency, hart ? 420 : eis ? 900 : 210); s(lauf.reifen.a.gain, b * (hart ? .22 : eis ? .05 : .30)); s(lauf.kratz.b.frequency, eis ? 3400 : 1500); s(lauf.kratz.a.gain, luft ? 0 : rutscht * Math.min(1, k * 4) * (eis ? .20 : .26) + (eis ? b * .035 : 0)); s(lauf.wind.a.gain, k * k * .22 * (fern ? 0 : 1), .2); s(lauf.wind.b.frequency, 380 + k * 500, .2);
      s(lauf.aus.gain, 1 / (1 + (fern / 12) ** 2)); if (lauf.pan.pan) s(lauf.pan.pan, seite);
    },
    landung(k) { if (!bereit()) return; k = Math.min(1, k / 9); stoss(320, 70, 'lowpass', .8, .3 + k, .22 + .2 * k); ton(82, 38, .2 + .6 * k, .22); stoss(2200, 700, 'bandpass', 1, .12 + .2 * k, .3, .02); if (k > .45) stoss(1300, 500, 'bandpass', 4, .3 * k, .1, .03); },
    aufprall(k) { if (!bereit()) return; k = Math.min(1, k / 14); stoss(3000, 300, 'lowpass', .7, .5 + 1.1 * k, .25 + .25 * k); ton(110, 36, .5 + .7 * k, .28); for (let i = 0; i < 2 + 5 * k; i++) ton(z(300, 1500), z(250, 1100), .07 * k + .03, z(.1, .4), z(0, .16), 'triangle'); },
    schalter() { if (!bereit()) return; stoss(2600, 1800, 'bandpass', 3, .22, .03); ton(1500, 1300, .05, .04, 0, 'triangle'); },
    aufsitzen(jeep) { if (!bereit()) return; stoss(500, 1300, 'bandpass', .8, .12, .28); stoss(jeep ? 260 : 700, 160, 'lowpass', 1, .34, .16, .42); if (jeep) stoss(1800, 900, 'bandpass', 3, .2, .06, .46); },
  };
  return T;
}
