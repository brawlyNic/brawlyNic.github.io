// Filmmusik und Geräusche der Zwischenszenen, im Browser erzeugt. Alles läuft über einen eigenen Ausgang, damit Überspringen sauber ausblendet.
export function filmton(klang) {
  const c = klang.ctx; if (!c) return null;
  const aus = c.createGain(), halb = c.createGain(), hall = c.createConvolver(), z = (a, b) => a + Math.random() * (b - a);
  const bett = c.createGain(); bett.connect(aus);                    // Musik und Geräusche: treten leiser zurück, wenn jemand spricht
  const druck = c.createDynamicsCompressor(); druck.threshold.value = -14; druck.ratio.value = 4; druck.attack.value = .005; druck.release.value = .25; aus.connect(druck).connect(klang.ausgang);
  const ir = c.createBuffer(2, c.sampleRate * 4.5, c.sampleRate); for (let k = 0; k < 2; k++) { const q = ir.getChannelData(k); let l = 0; for (let i = 0; i < q.length; i++) { const t = i / c.sampleRate; l += (Math.random() * 2 - 1 - l) * (.6 * Math.exp(-t * 1.1) + .04); q[i] = l * Math.exp(-t * 1.25) * Math.min(1, t * 60); } }
  hall.buffer = ir; halb.gain.value = .8; hall.connect(halb).connect(bett);
  const rausch = c.createBuffer(1, c.sampleRate * 4, c.sampleRate); { const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const messer = c.createAnalyser(); messer.fftSize = 512; const werte = new Float32Array(512);
  const nach = (n, nass = .4, seite = 0) => { const p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); if (p.pan) p.pan.value = seite; n.connect(p); p.connect(bett); const g = c.createGain(); g.gain.value = nass; p.connect(g).connect(hall); };
  const kurve = (p, t, punkte) => { p.setValueAtTime(Math.max(punkte[0][1], .0001), t + punkte[0][0]); for (const [d, v] of punkte.slice(1)) p.linearRampToValueAtTime(Math.max(v, .0001), t + d); };
  const f = {
    aus, get zeit() { return c.currentTime; },
    pegel() { messer.getFloatTimeDomainData(werte); let s = 0; for (const v of werte) s += v * v; return Math.min(1, Math.sqrt(s / werte.length) * 4.5); },
    stimme(puffer, { laut = 1, nass = .12 } = {}) { const s = c.createBufferSource(), g = c.createGain(); s.buffer = puffer; g.gain.value = laut; s.connect(g); g.connect(messer); g.connect(aus); const h = c.createGain(); h.gain.value = nass; g.connect(h).connect(hall); s.start(); const t = c.currentTime; bett.gain.cancelScheduledValues(t); bett.gain.setTargetAtTime(.42, t, .08); bett.gain.setTargetAtTime(1, t + puffer.duration, .35); },
    /** stehende Klangfläche: mehrere leicht verstimmte Stimmen durch einen wandernden Filter */
    flaeche(toene, dauer, { laut = .1, ein = 3, weg = 4, hell = [300, 900, 400], art = 'sawtooth', schwebung = 6 } = {}) {
      const t = c.currentTime, b = c.createBiquadFilter(), g = c.createGain(); b.type = 'lowpass'; b.Q.value = .9; kurve(b.frequency, t, hell.map((h, i) => [dauer * i / (hell.length - 1), h])); kurve(g.gain, t, [[0, 0], [ein, laut], [Math.max(ein, dauer - weg), laut], [dauer, 0]]);
      for (const n of toene) for (const v of [-1, 1]) { const o = c.createOscillator(), a = c.createGain(); o.type = art; o.frequency.value = n; o.detune.value = v * schwebung + z(-2, 2); a.gain.value = 1 / toene.length / (1 + n / 500); o.connect(a).connect(b); o.start(t); o.stop(t + dauer + .1); }
      b.connect(g); nach(g, .7);
    },
    /** Streicher, die sich gegeneinander schieben */
    cluster(mitte, dauer, { laut = .05, spann = 3, ziel = 0 } = {}) {
      const t = c.currentTime, g = c.createGain(), b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = mitte * 2.2; b.Q.value = .5; kurve(g.gain, t, [[0, 0], [dauer * .85, laut], [dauer, 0]]);
      for (let i = 0; i < 7; i++) { const o = c.createOscillator(), v = c.createOscillator(), va = c.createGain(); o.type = 'sawtooth'; const f0 = mitte * Math.pow(2, z(-spann, spann) / 12); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(mitte * Math.pow(2, (ziel + (i - 3) * .55) / 12), t + dauer); v.frequency.value = z(4.5, 7); va.gain.value = f0 * .008; v.connect(va).connect(o.frequency); o.connect(b); o.start(t); v.start(t); o.stop(t + dauer); v.stop(t + dauer); }
      b.connect(g); nach(g, 1);
    },
    schlag(laut = 1, tief = 46) { const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(tief * 2.6, t); o.frequency.exponentialRampToValueAtTime(tief, t + .16); o.frequency.exponentialRampToValueAtTime(tief * .62, t + 3.4); kurve(g.gain, t, [[0, 0], [.008, laut * .8], [.5, laut * .3], [3.6, 0]]); o.connect(g); nach(g, .5); o.start(t); o.stop(t + 3.7); f.stoss(220, 'lowpass', laut * .5, .5, 1); },
    stoss(freq, art, laut, dauer, nass = .4, { q = .8, seite = 0, an = .004, nachFreq = freq } = {}) { const t = c.currentTime, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = rausch; s.loop = true; b.type = art; b.Q.value = q; b.frequency.setValueAtTime(freq, t); b.frequency.exponentialRampToValueAtTime(Math.max(20, nachFreq), t + dauer); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + an); g.gain.exponentialRampToValueAtTime(.0001, t + dauer); s.connect(b).connect(g); nach(g, nass, seite); s.start(t, z(0, 3)); s.stop(t + dauer + .05); },
    /** gleichmäßiges Rauschen: Funk, Triebwerk, Luft */
    strom(freq, art, dauer, { laut = .1, ein = .5, weg = 1, q = .7, bis = freq, nass = .2 } = {}) { const t = c.currentTime, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = rausch; s.loop = true; b.type = art; b.Q.value = q; b.frequency.setValueAtTime(freq, t); b.frequency.linearRampToValueAtTime(bis, t + dauer); kurve(g.gain, t, [[0, 0], [ein, laut], [Math.max(ein, dauer - weg), laut], [dauer, 0]]); s.connect(b).connect(g); nach(g, nass); s.start(t, z(0, 3)); s.stop(t + dauer + .1); },
    metall(laut = .3, grund = 90, dauer = 2.4, seite = 0) { const t = c.currentTime; for (const [m, a] of [[1, 1], [2.31, .6], [3.87, .45], [5.12, .3], [7.43, .2]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = grund * m * z(.985, 1.015); g.gain.setValueAtTime(laut * a * .4, t); g.gain.exponentialRampToValueAtTime(.0001, t + dauer / Math.sqrt(m)); o.connect(g); nach(g, .7, seite); o.start(t); o.stop(t + dauer); } f.stoss(grund * 9, 'bandpass', laut * .7, .12, .6, { seite }); },
    /** reißendes, ächzendes Blech */
    reissen(laut = .3, dauer = 2.5, tief = 70) { const t = c.currentTime, b = c.createBiquadFilter(), g = c.createGain(), w = c.createWaveShaper(), k = new Float32Array(257); for (let i = 0; i < 257; i++) k[i] = Math.tanh((i / 128 - 1) * 6); w.curve = k; b.type = 'bandpass'; b.Q.value = 5; const n = 16, pf = [], pg = []; for (let i = 0; i <= n; i++) { pf.push([dauer * i / n, tief * z(4, 16)]); pg.push([dauer * i / n, i === n ? 0 : laut * z(.15, 1)]); } kurve(b.frequency, t, pf); kurve(g.gain, t, pg);
      for (const m of [1, 1.503, 2.02]) { const o = c.createOscillator(); o.type = 'sawtooth'; kurve(o.frequency, t, Array.from({ length: 9 }, (_, i) => [dauer * i / 8, tief * m * z(.7, 1.6)])); o.connect(w); o.start(t); o.stop(t + dauer); } w.connect(b).connect(g); nach(g, .6); f.stoss(2600, 'bandpass', laut * .5, dauer * .8, .5, { nachFreq: 700 }); },
    herz(laut = .5) { for (const [d, a] of [[0, 1], [.24, .7]]) { const t = c.currentTime + d, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(74, t); o.frequency.exponentialRampToValueAtTime(38, t + .14); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut * a, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + .3); o.connect(g); nach(g, .08); o.start(t); o.stop(t + .32); } },
    atem(ein = true, laut = .1) { f.stoss(ein ? 900 : 520, 'bandpass', laut, ein ? 1.3 : 1.7, .05, { q: .9, an: ein ? .8 : .3, nachFreq: ein ? 1500 : 330 }); },
    klick(laut = .2, seite = 0) { f.stoss(2400, 'bandpass', laut, .035, .15, { q: 2, seite }); f.stoss(420, 'bandpass', laut * .8, .05, .15, { q: 2, seite }); },
    piep(hz = 880, laut = .05, dauer = .12) { const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.frequency.value = hz; kurve(g.gain, t, [[0, 0], [.006, laut], [dauer * .8, laut], [dauer, 0]]); o.connect(g); nach(g, .25); o.start(t); o.stop(t + dauer); },
    sog(dauer = 3, laut = .3) { const t = c.currentTime, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = rausch; s.loop = true; b.type = 'bandpass'; b.Q.value = 1.2; b.frequency.setValueAtTime(180, t); b.frequency.exponentialRampToValueAtTime(3200, t + dauer); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + dauer * .97); g.gain.linearRampToValueAtTime(.0001, t + dauer); s.connect(b).connect(g); nach(g, .5); s.start(t); s.stop(t + dauer + .05); },
    ende(dauer = .5) { aus.gain.setTargetAtTime(0, c.currentTime, dauer / 3); setTimeout(() => { aus.disconnect(); druck.disconnect(); }, dauer * 1000 + 600); },
  };
  return f;
}
