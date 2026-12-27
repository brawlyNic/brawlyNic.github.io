// Klangkulisse, komplett im Browser erzeugt: Brummen der Station, Dampf, Knistern, Schritte und fernes Ächzen.
export function ton() {
  let ctx, aus, hall, rauschen, dampf, pan, laut = .8;
  const z = (a, b) => a + Math.random() * (b - a);
  function starten() {
    if (ctx) { ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ctx = new A(); aus = ctx.createGain(); aus.gain.value = 0; aus.connect(ctx.destination); aus.gain.linearRampToValueAtTime(laut, ctx.currentTime + 2.5);
    rauschen = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate); const d = rauschen.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const ir = ctx.createBuffer(2, ctx.sampleRate * 2.6, ctx.sampleRate);
    for (let k = 0; k < 2; k++) { const q = ir.getChannelData(k); let l = 0; for (let i = 0; i < q.length; i++) { const t = i / ctx.sampleRate; l += (Math.random() * 2 - 1 - l) * (.5 * Math.exp(-t * 1.6) + .06); q[i] = l * Math.exp(-t * 2.4); } }
    hall = ctx.createConvolver(); hall.buffer = ir; const hg = ctx.createGain(); hg.gain.value = .9; hall.connect(hg).connect(aus);
    for (const [f, g, v] of [[41, .16, .07], [41.6, .13, .05], [82.3, .035, .11], [123.4, .012, .17]]) {
      const o = ctx.createOscillator(), a = ctx.createGain(), lfo = ctx.createOscillator(), la = ctx.createGain();
      o.type = f > 100 ? 'triangle' : 'sine'; o.frequency.value = f; a.gain.value = g; lfo.frequency.value = v; la.gain.value = g * .45; lfo.connect(la).connect(a.gain); o.connect(a).connect(aus); o.start(); lfo.start();
    }
    schleife(260, 'lowpass', .7, .055).connect(aus); schleife(900, 'bandpass', .5, .007).connect(aus);
    dampf = schleife(4200, 'highpass', .4, 0); pan = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(); dampf.connect(pan).connect(aus); dampf.connect(hall);
    aechzen();
  }
  function schleife(f, art, q, g) { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = rauschen; s.loop = true; b.type = art; b.frequency.value = f; b.Q.value = q; a.gain.value = g; s.connect(b).connect(a); s.start(0, Math.random() * 2); return a; }
  function stoss(f, art, q, g, dauer, nass = .3, wann = 0) {
    const t = ctx.currentTime + wann, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), a = ctx.createGain(), n = ctx.createGain();
    s.buffer = rauschen; b.type = art; b.frequency.value = f; b.Q.value = q; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .004); a.gain.exponentialRampToValueAtTime(.0001, t + dauer);
    n.gain.value = nass; s.connect(b).connect(a); a.connect(aus); a.connect(n).connect(hall); s.start(t, Math.random() * 2, dauer + .05);
  }
  function klang(f, g, dauer, nass) { const t = ctx.currentTime, o = ctx.createOscillator(), a = ctx.createGain(), n = ctx.createGain(); o.frequency.value = f; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0001, t + dauer); n.gain.value = nass; o.connect(a); a.connect(aus); a.connect(n).connect(hall); o.start(t); o.stop(t + dauer); }
  function aechzen() {
    setTimeout(() => {
      if (ctx.state === 'running') {
        const t = ctx.currentTime, o = ctx.createOscillator(), b = ctx.createBiquadFilter(), a = ctx.createGain(), f = z(52, 105), l = z(1.8, 4);
        o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * z(.7, 1.3), t + l); b.type = 'bandpass'; b.Q.value = 9; b.frequency.setValueAtTime(f * z(3, 6), t); b.frequency.linearRampToValueAtTime(f * z(2, 7), t + l);
        a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(z(.05, .13), t + l * .4); a.gain.linearRampToValueAtTime(0, t + l); o.connect(b).connect(a).connect(hall); o.start(t); o.stop(t + l);
        if (Math.random() < .5) for (let i = 0; i < 3; i++) stoss(z(140, 320), 'bandpass', 6, .35, .22, 1.6, l + i * z(.18, .4));
      }
      aechzen();
    }, z(9000, 24000));
  }
  return {
    starten, pause: () => ctx?.suspend(), lautstaerke(v) { laut = v; if (ctx) { aus.gain.cancelScheduledValues(0); aus.gain.setTargetAtTime(v, ctx.currentTime, .05); } },
    get ctx() { return ctx; }, get ausgang() { return aus; }, get hall() { return hall; }, stoss: (...a) => { if (ctx) stoss(...a); }, klang: (...a) => { if (ctx) klang(...a); },
    tuer() { if (!ctx) return; stoss(900, 'bandpass', .8, .22, .5, .6); stoss(180, 'lowpass', 1, .5, 1.0, .5, .05); stoss(110, 'lowpass', 2, .9, .25, .8, .95); },
    schritt(k, grund) {
      if (!ctx) return; const g = .16 + k * .2, gitter = grund === 'gitter';
      if (grund === 'erde') { stoss(z(140, 220), 'lowpass', .8, g * 1.5, .16, .05); stoss(z(1800, 3200), 'bandpass', .6, g * .22, .12, .05); return; }
      stoss(z(95, 130), 'lowpass', 1.2, g * 1.9, .13, .15); stoss(gitter ? z(1500, 2300) : z(520, 820), 'bandpass', gitter ? 2.5 : 1.3, g * .5, .07, .35);
      if (gitter) for (const f of [612, 1130, 1874]) klang(f * z(.96, 1.05), g * .035, z(.12, .3), .5); else klang(z(150, 185), g * .1, .16, .3);
    },
    // Funk: kurzes Knacken vor jeder Zeile, Eddas Schrift bleibt stumm. Die nachgeahmte Kaja knackt etwas tiefer.
    funk(wer) { if (ctx && wer !== 'edda') { const f = wer === 'echo' ? 1150 : 1900; stoss(f, 'bandpass', 3, .16, .07, .1); stoss(f * 1.3, 'bandpass', 5, .07, .22, .15, .06); } },
    erledigt() { if (ctx) { klang(392, .05, .35, .5); klang(587, .035, .5, .5); } },
    funke() { if (ctx) for (let i = 0; i < 5; i++) stoss(z(2500, 6500), 'bandpass', 1.5, z(.05, .22), z(.02, .06), .4, i * z(.01, .05)); },
    takt(kam, ort) {
      if (!ctx) return; if (!ort) { dampf.gain.setTargetAtTime(0, ctx.currentTime, .1); return; } const dx = ort[0] - kam.position.x, dz = ort[2] - kam.position.z, d = Math.hypot(dx, dz), w = kam.rotation.y;
      dampf.gain.setTargetAtTime(.05 / (1 + d * d * .5), ctx.currentTime, .1); pan.pan?.setTargetAtTime(Math.max(-1, Math.min(1, (dx * Math.cos(w) - dz * Math.sin(w)) / (d + .3))) * .8, ctx.currentTime, .05);
    },
  };
}
