// Klänge der Waffen, im Browser erzeugt. Alles läuft über eine eigene Summe mit Begrenzer, damit Knall und Kulisse sich vertragen.
export function waffenton(klang) {
  let ctx, bus, rauschen, zerre;
  const z = (a, b) => a + Math.random() * (b - a);
  function bereit() {
    if (!klang.ctx || klang.ctx.state !== 'running') return false;
    if (ctx === klang.ctx) return true;
    ctx = klang.ctx; bus = ctx.createGain(); const k = ctx.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 9; k.attack.value = .001; k.release.value = .16; bus.connect(k).connect(klang.ausgang);
    rauschen = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate); const d = rauschen.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    zerre = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; zerre[i] = Math.tanh(x * 3.2); }
    return true;
  }
  /** Ort zu Lautstärke und Seite: Quelle relativ zum Spieler */
  function platz(ort, kam, reich = 9) {
    const g = ctx.createGain(), p = ctx.createStereoPanner?.() || ctx.createGain(); g.connect(p).connect(bus); let nass = 1;
    if (ort) { const dx = ort.x - kam.position.x, dz = ort.z - kam.position.z, d = ort.distanceTo(kam.position), w = kam.rotation.y; g.gain.value = 1 / (1 + (d / reich) ** 2 * 3); if (p.pan) p.pan.value = Math.max(-1, Math.min(1, (dx * Math.cos(w) - dz * Math.sin(w)) / (d + .4))) * .85; nass = 1 + d / 6; }
    g.nass = nass; return g;
  }
  function rausch(ziel, f0, f1, art, q, g, dauer, nass = .2, wann = 0, hart = false) {
    const t = ctx.currentTime + wann, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = rauschen; b.type = art; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + dauer);
    a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + .0012); a.gain.exponentialRampToValueAtTime(.0001, t + dauer); let e = s.connect(b);
    if (hart) { const w = ctx.createWaveShaper(); w.curve = zerre; e = e.connect(w); } e.connect(a).connect(ziel);
    if (nass) { const n = ctx.createGain(); n.gain.value = nass * (ziel.nass || 1) * ziel.gain.value; a.connect(n).connect(klang.hall); } s.start(t, Math.random() * 3); s.stop(t + dauer + .02);
  }
  function tonfall(ziel, f0, f1, g, dauer, nass = 0, wann = 0, art = 'sine') {
    const t = ctx.currentTime + wann, o = ctx.createOscillator(), a = ctx.createGain(); o.type = art; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dauer); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + .002); a.gain.exponentialRampToValueAtTime(.0001, t + dauer);
    o.connect(a).connect(ziel); if (nass) { const n = ctx.createGain(); n.gain.value = nass * ziel.gain.value; a.connect(n).connect(klang.hall); } o.start(t); o.stop(t + dauer + .02);
  }
  const mitte = () => platz();
  const klick = (g, f, wann = 0, n = .12) => { const m = mitte(); rausch(m, f, f * .7, 'bandpass', 3, g, .035, n, wann); tonfall(m, f * .52, f * .45, g * .25, .05, n, wann, 'triangle'); };
  const T = {
    schuss() {
      const m = mitte(), v = z(.94, 1.06);
      rausch(m, 5200 * v, 700, 'lowpass', .5, 1.5, .13, .55, 0, true); rausch(m, 2100 * v, 320, 'bandpass', .8, 1.1, .2, .9, .004); rausch(m, 420, 90, 'lowpass', .7, 1.4, .3, .8, .006);
      tonfall(m, 210 * v, 42, 1.5, .17, .3); tonfall(m, 1150 * v, 260, .32, .03, 0, 0, 'square');
      klick(.16, 3100 * v, .045); klick(.13, 2300 * v, .075);
    },
    leer() { klick(.3, 2600); },
    magazinRaus() { klick(.3, 1900); const m = mitte(); rausch(m, 1500, 3200, 'bandpass', 2, .11, .16, .1, .05); },
    magazinRein() { const m = mitte(); rausch(m, 2600, 1300, 'bandpass', 2, .13, .1, .1); klick(.5, 1250, .1, .25); tonfall(m, 170, 90, .4, .07, .1, .1); },
    schlitten() { klick(.35, 2100); klick(.5, 1500, .055, .3); },
    zielen(an) { const m = mitte(); rausch(m, an ? 700 : 1100, an ? 1300 : 600, 'bandpass', .8, .05, .14, .02); },
    stoff() { const m = mitte(); rausch(m, 600, 1500, 'bandpass', .7, .1, .22, .03); },
    stift() { klick(.35, 4200, 0, .25); const m = mitte(); tonfall(m, 5200, 4900, .09, .35, .4, .02); tonfall(m, 7300, 7100, .05, .25, .4, .03); },
    wurf() { const m = mitte(); rausch(m, 500, 1700, 'bandpass', .9, .28, .2, .05); klick(.2, 3300, .05); },
    huelse(ort, kam, k) { const m = platz(ort, kam, 3); for (const f of [5100, 7600]) tonfall(m, f * z(.93, 1.08), f * .97, .06 * k, z(.05, .14), .5); },
    einschlag(ort, kam, stoff) {
      const m = platz(ort, kam, 7);
      if (stoff === 'weich') { rausch(m, 900, 200, 'lowpass', .8, .7, .1, .2); return; }
      rausch(m, 4200, 1500, 'bandpass', .9, .6, .06, .5); tonfall(m, 240, 110, .4, .08, .3);
      if (stoff === 'glas') for (let i = 0; i < 6; i++) tonfall(m, z(2600, 7200), z(2400, 6500), .07, z(.05, .2), .5, z(0, .09));
      else { const f = z(780, 1500); for (const [q, g] of [[1, .13], [2.41, .08], [3.9, .05]]) tonfall(m, f * q, f * q * .985, g, z(.12, .34), .6); if (Math.random() < .3) tonfall(m, z(2600, 3600), z(900, 1500), .09, .32, .7, .02); }
    },
    aufprall(ort, kam, k) { const m = platz(ort, kam, 5), f = z(420, 520); rausch(m, 1300, 500, 'bandpass', 1.6, .75 * k, .06, .5); tonfall(m, f, f * .96, .3 * k, .16, .5, 0, 'triangle'); tonfall(m, f * 2.76, f * 2.7, .13 * k, .1, .5); },
    piep(ort, kam) { const m = platz(ort, kam, 5); tonfall(m, 2350, 2350, .13, .05, .3, 0, 'square'); },
    explosion(ort, kam) {
      const m = platz(ort, kam, 13); rausch(m, 7000, 500, 'lowpass', .4, 2.4, .3, .7, 0, true); rausch(m, 900, 60, 'lowpass', .7, 3, 1.5, 1.1, .01, true); rausch(m, 260, 40, 'lowpass', 1, 2.6, 2.4, .7, .03);
      tonfall(m, 120, 24, 2.6, 1.1, .5); tonfall(m, 62, 20, 1.6, 1.9, .3, .05); for (let i = 0; i < 14; i++) rausch(m, z(1800, 5200), z(900, 2200), 'bandpass', 3, z(.05, .2), z(.02, .07), .6, z(.35, 1.9));
      if (ort.distanceTo(kam.position) < 6) tonfall(mitte(), 3900, 3860, .05, 2.6, 0, .15);
    },
    treffer(tot) { const m = mitte(); tonfall(m, tot ? 900 : 1500, tot ? 420 : 1250, .13, .07, 0, 0, 'triangle'); },
  };
  return new Proxy(T, { get: (t, k) => (...a) => { if (bereit()) t[k](...a); } });
}
