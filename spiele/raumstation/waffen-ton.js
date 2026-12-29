// Klänge der Waffen, im Browser erzeugt. Alles läuft über eine eigene Summe mit Begrenzer, damit Knall und Kulisse sich vertragen.
export function waffenton(klang) {
  let ctx, bus, rauschen, zerre, feuer = null, summen = null;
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
  // ---------- Waffen des Planeten ----------
  const schleife = (f, art, q, g, dauer = .06) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = rauschen; s.loop = true; b.type = art; b.frequency.value = f; b.Q.value = q; a.gain.value = 0; a.gain.setTargetAtTime(g, ctx.currentTime, dauer); s.connect(b).connect(a).connect(bus); s.start(0, Math.random() * 3); return { s, b, a }; };
  const aus = (l, dauer) => { for (const x of l) { x.a.gain.cancelScheduledValues(0); x.a.gain.setTargetAtTime(0, ctx.currentTime, dauer); x.s.stop(ctx.currentTime + dauer * 7); } };
  Object.assign(T, {
    // Druckluft: kurz und dumpf, kein Knall
    bolzen() { const m = mitte(), v = z(.95, 1.06); rausch(m, 1500 * v, 260, 'lowpass', .8, .34, .11, .16); rausch(m, 5200, 2400, 'bandpass', 1.2, .1, .2, .08, .012); tonfall(m, 150 * v, 58, .4, .1, .1); klick(.22, 1700, .03, .1); },
    spannen() { klick(.26, 1500, 0, .15); klick(.34, 2300, .17, .2); const m = mitte(); rausch(m, 1200, 2600, 'bandpass', 2.4, .09, .16, .08, .02); tonfall(m, 3100, 5200, .018, .22, .1, .16, 'triangle'); },
    bolzenTrifft(ort, kam, stoff) { const m = platz(ort, kam, 7); if (stoff === 'weich') { rausch(m, 700, 160, 'lowpass', .9, 1, .13, .2); tonfall(m, 190, 70, .5, .1, .1); return; } rausch(m, 3200, 900, 'bandpass', 1, .55, .06, .5); tonfall(m, 210, 120, .6, .1, .4); const f = z(620, 760); for (const [q, g] of [[1, .16], [2.74, .1], [5.3, .05]]) tonfall(m, f * q, f * q * .99, g, z(.35, .6), .5, .004); },
    bolzenNehmen() { klick(.2, 2600); const m = mitte(); tonfall(m, 2100, 2080, .05, .22, .2, .02); },
    ventil() { const m = mitte(); rausch(m, 6200, 3000, 'highpass', .7, .22, .32, .15); klick(.24, 1500); },
    zuenden() { const m = mitte(); for (const w of [0, .08]) klick(.2, 5200, w, .1); rausch(m, 420, 900, 'lowpass', .7, .42, .28, .2, .13); },
    zischen(ort, kam) { rausch(platz(ort, kam, 5), 7000, 3200, 'highpass', .6, .2, z(.3, .6), .25); },
    flamme(an) {
      if (!an) { if (feuer) { aus(feuer, .07); feuer = null; rausch(mitte(), 900, 140, 'lowpass', .7, .35, .4, .3); } return; }
      if (feuer) return; const m = mitte(); rausch(m, 260, 1300, 'lowpass', .8, .9, .3, .4); feuer = [schleife(420, 'lowpass', .8, .75), schleife(1500, 'bandpass', .5, .3), schleife(5200, 'highpass', .5, .05)];
      const t = ctx.currentTime; for (let i = 0; i < 200; i++) { feuer[0].b.frequency.linearRampToValueAtTime(z(300, 620), t + i * .09); feuer[1].b.frequency.linearRampToValueAtTime(z(1000, 2100), t + i * .07); }
    },
    aufladen(an) {
      if (!an) { if (summen) { aus(summen, .03); summen = null; } return; }
      if (summen) return; const t = ctx.currentTime; summen = [[92, 370, .2, 'sawtooth'], [184, 742, .07, 'triangle'], [736, 2960, .025, 'sine']].map(([f0, f1, g, art]) => { const s = ctx.createOscillator(), b = ctx.createBiquadFilter(), a = ctx.createGain(); s.type = art; s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + 1.35); b.type = 'lowpass'; b.frequency.setValueAtTime(500, t); b.frequency.exponentialRampToValueAtTime(4200, t + 1.35); a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(g, t + 1.1); s.connect(b).connect(a).connect(bus); s.start(t); return { s, b, a }; });
    },
    schall(k) { const m = mitte(), l = .34 + .24 * k; tonfall(m, 260, 34, 2.1 * l, .5 + .3 * k, .6); tonfall(m, 74, 24, 1.8 * l, 1.1, .4, .02); rausch(m, 2400, 160, 'lowpass', .8, 1.5 * l, .34, .9, 0, true); rausch(m, 700, 90, 'bandpass', .7, 1.1 * l, .9, 1.1, .05); for (const f of [1760, 2217, 2960]) tonfall(m, f, f * .62, .07 * l, .7, .9, .02); },
    impuls(hitze) { const m = mitte(), v = z(.95, 1.05) * (1 + hitze * .12); rausch(m, 3800 * v, 500, 'lowpass', .7, .5, .07, .22, 0, true); tonfall(m, 1250 * v, 190, .34, .075, .16, 0, 'sawtooth'); tonfall(m, 170 * v, 60, .5, .07, .1); klick(.07, 3400 * v, .03, .05); },
    schiene() { const m = mitte(); rausch(m, 9000, 700, 'lowpass', .5, 1.9, .16, 1, 0, true); rausch(m, 1200, 70, 'lowpass', .7, 1.7, .9, 1.1, .01, true); tonfall(m, 2600, 70, .7, .28, .7, 0, 'sawtooth'); tonfall(m, 130, 26, 2.2, .8, .5); for (let i = 0; i < 6; i++) tonfall(m, z(2400, 5200), z(900, 1800), .05, z(.1, .4), .9, z(.03, .4)); },
    hochfahren() { const m = mitte(); tonfall(m, 220, 880, .1, .3, .3, 0, 'triangle'); tonfall(m, 880, 890, .05, .2, .4, .28); },
  });
  return new Proxy(T, { get: (t, k) => (...a) => { if (bereit()) t[k](...a); } });
}
