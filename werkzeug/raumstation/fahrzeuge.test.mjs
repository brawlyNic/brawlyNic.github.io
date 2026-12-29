// Fahrverhalten ohne 3D: node --test werkzeug/raumstation/fahrzeuge.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { fahrwerk, absteigeplatz, UMFANG, RUNDE } from '../../spiele/raumstation/fahrphysik.js';

const flach = (o = {}) => ({ boden: () => 0, untergrund: () => 'schnee', kollision: [], ...o });
const huegel = (x, z) => 3.2 * Math.sin(x / 31) * Math.cos(z / 37) + 1.1 * Math.sin(x / 9 + z / 13);
const fahre = (f, welt, sekunden, ein, dt = 1 / 60) => { const m = { aufprall: 0, landung: 0 }; for (let t = 0; t < sekunden; t += dt) { const e = f.takt(dt, typeof ein === 'function' ? ein(t) : ein, welt); m.aufprall = Math.max(m.aufprall, e.aufprall); m.landung = Math.max(m.landung, e.landung); } return m; };
const runde = (welt, dt) => { const f = fahrwerk('motorrad'); let t = 0; while (-f.z < (welt.umfang || UMFANG) && t < 2000) { f.takt(dt, { gas: 1 }, welt); t += dt; } return t; };

test('Eine Runde mit dem Motorrad dauert 10 Minuten', () => {
  for (const dt of [1 / 60, 1 / 20]) { const t = runde(flach(), dt); assert.ok(Math.abs(t - RUNDE) < 6, `flach ${t}`); }
  const t = runde(flach({ boden: huegel }), 1 / 60); assert.ok(Math.abs(t - RUNDE) < 25, `Hügel ${t}`);
  const k = runde(flach({ umfang: 9000 }), 1 / 30); assert.ok(Math.abs(k - RUNDE) < 6, `kleiner Planet ${k}`);
});
test('Der Jeep ist langsamer als das Motorrad', () => {
  const m = fahrwerk('motorrad'), j = fahrwerk('jeep'); fahre(m, flach(), 20, { gas: 1 }); fahre(j, flach(), 20, { gas: 1 }); assert.ok(m.v > 19.5 && m.v < 20.5, m.v); assert.ok(j.v > 14.5 && j.v < 15.5, j.v);
});
test('Lenken: rechts dreht nach rechts, rückwärts geht auch', () => {
  for (const art of ['motorrad', 'jeep']) {
    const f = fahrwerk(art); fahre(f, flach(), 4, { gas: .5, lenk: 1 }); assert.ok(f.drehung < -.5, art + f.drehung); const g = fahrwerk(art); fahre(g, flach(), 3, { gas: -1 }); assert.ok(g.z > .5, art);
    const l = fahrwerk(art); fahre(l, flach(), 1, { gas: .6, lenk: -1 }); assert.ok(l.drehung > 0 && l.x < 0, art);
  }
});
test('Eis: längerer Bremsweg und mehr Rutschen als auf Schnee', () => {
  for (const art of ['motorrad', 'jeep']) {
    const weg = {}, quer = {};
    for (const u of ['schnee', 'eis', 'fels']) { const w = flach(), f = fahrwerk(art); fahre(f, w, 12, { gas: 1 }); w.untergrund = () => u; const z = f.z; fahre(f, w, 14, { gas: 0, hand: true }); weg[u] = z - f.z; const g = fahrwerk(art); w.untergrund = () => 'schnee'; fahre(g, w, 10, { gas: 1 }); w.untergrund = () => u; quer[u] = 0; fahre(g, w, 3, () => { quer[u] = Math.max(quer[u], Math.abs(g.q)); return { gas: 1, lenk: 1 }; }); }
    assert.ok(weg.eis > weg.schnee * 2 && weg.schnee > weg.fels, JSON.stringify(weg)); assert.ok(quer.eis > quer.schnee * 1.5 && quer.schnee > quer.fels, JSON.stringify(quer));
  }
});
test('Wände halten auf, auch bei Vollgas und schlechter Bildrate', () => {
  for (const art of ['motorrad', 'jeep']) for (const dt of [1 / 60, 1 / 20]) {
    const f = fahrwerk(art), w = flach({ kollision: [[0, -150, 20, .15, 0, 3, true]] }), m = fahre(f, w, 25, { gas: 1 }, dt); assert.ok(f.z > -149.9, `${art} ${f.z}`); assert.ok(m.aufprall > 10);
    const g = fahrwerk(art); w.kollision[0][6] = false; fahre(g, w, 25, { gas: 1 }, dt); assert.ok(g.z < -200);
  }
});
test('Steile Wände im Gelände sind nicht befahrbar, Hügel schon', () => {
  const w = flach({ boden: (x, z) => z < -40 ? Math.min(30, (-40 - z) * 2.5) : 0 }), f = fahrwerk('motorrad'); fahre(f, w, 12, { gas: 1 }); assert.ok(f.z > -44, f.z);
  const h = fahrwerk('jeep'); fahre(h, flach({ boden: (x, z) => z < -40 ? Math.min(12, (-40 - z) * .45) : 0 }), 14, { gas: 1 }); assert.ok(h.z < -80, h.z);
});
test('Schanze: hebt ab, landet wieder und bleibt am Boden', () => {
  const w = flach({ boden: (x, z) => z < -100 && z > -110 ? (-100 - z) * .35 : 0 }), f = fahrwerk('motorrad'); let hoch = 0, luft = 0; const m = fahre(f, w, 14, () => { hoch = Math.max(hoch, f.y); luft = Math.max(luft, f.luft); return { gas: 1 }; });
  assert.ok(luft > .5 && hoch > 3.6, `${luft} ${hoch}`); assert.ok(m.landung > 3); assert.equal(f.luft, 0); assert.ok(Math.abs(f.y) < .01);
});
test('Steht am Hang still und hält ohne Gas an', () => {
  const f = fahrwerk('jeep'); fahre(f, flach({ boden: (x, z) => z * .2 }), 4, {}); assert.ok(Math.hypot(f.x, f.z) < .3); const g = fahrwerk('motorrad'); fahre(g, flach(), 8, { gas: 1 }); fahre(g, flach(), 40, {}); assert.ok(Math.abs(g.v) < .05, g.v);
});
test('Absteigen findet eine freie Seite', () => {
  const f = fahrwerk('jeep'); assert.ok(absteigeplatz(f, flach())[0] < 0); assert.ok(absteigeplatz(f, flach({ kollision: [[-2, 0, .5, 9, 0, 2, true]] }))[0] > 0); assert.equal(absteigeplatz(f, flach({ kollision: [[0, 0, 9, 9, 0, 2, true]] })), null);
});
