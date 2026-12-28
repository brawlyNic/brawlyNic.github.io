// Prüft Spielstände und Kapitelwahl: node --test werkzeug/raumstation/spielstand.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { spielstaende } from '../../spiele/raumstation/spielstand.js';

const schritte = [{ art: 'funk' }, { ziel: 'A' }, { ziel: 'B' }], K = ['probelauf', 'fracht', 'chor'].map(id => ({ id, titel: id, raum: id, schritte }));
const laden = (daten = {}, kapitel = K) => { const st = spielstaende({ lies: k => daten[k] ?? null, setze: (k, v) => { daten[k] = String(v); } }, kapitel); st.daten = daten; return st; };
const h = (kapitel, schritt, mehr) => ({ kapitel, schritt, logs: [], funde: [], welle: 0, zeit: 60, ...mehr });

test('leer, neu, weiterspielen nach Neuladen', () => {
  const st = laden(); assert.equal(st.info(), null); assert.equal(st.vorbereiten(), null);
  st.neu(2, 'schwer'); assert.equal(st.info(), null); st.setze('handlung', h('probelauf', 0)); st.setze('handlung', h('fracht', 1));
  const n = laden(st.daten); assert.equal(n.platz, 2); assert.equal(n.schwere, 'schwer'); assert.equal(n.info().ziel, 'A'); assert.equal(n.vorbereiten(), 'fracht'); assert.equal(n.info(1), null);
});
test('Kapitel wiederholen behält den weitesten Stand', () => {
  const st = laden(); st.neu(1, 'normal'); st.setze('handlung', h('probelauf', 0)); st.setze('fracht.kran', 0); st.setze('handlung', h('fracht', 0, { vorrat: { schuss: 7 } })); st.setze('fracht.kran', true); st.setze('handlung', h('chor', 0)); st.setze('handlung', h('chor', 2));
  assert.equal(st.weit, null); st.springe('fracht'); assert.equal(st.lies('fracht.kran'), 0); assert.equal(st.lies('handlung').vorrat.schuss, 7); assert.equal(st.weit.id, 'chor'); assert.equal(st.kapitel().length, 3);
  st.setze('handlung', h('fracht', 1)); assert.equal(st.weit.id, 'chor'); st.zurueck(); assert.equal(st.lies('handlung').schritt, 2); assert.equal(st.lies('fracht.kran'), true); assert.equal(st.weit, null);
});
test('Stand aus der alten Fassung', () => {
  const st = laden({ stand: JSON.stringify({ raum: 'chor', handlung: h('chor', 1, { logs: ['x'] }) }) });
  assert.equal(st.info().nummer, 3); assert.equal(st.kapitel().length, 3); st.springe('fracht'); assert.ok(st.lies('handlung').vorrat.pistole); assert.equal(st.lies('film.container'), false);
  const fertig = laden({ stand: '{"handlung":null}' }); assert.equal(fertig.info().durch, true); assert.equal(fertig.info().kapitel, null); assert.equal(fertig.vorbereiten(), null); assert.equal(fertig.kapitel().length, 3);
});
test('Durchgespielt, dann kommen Kapitel dazu', () => {
  const st = laden(); st.neu(1, 'normal'); st.setze('handlung', h('chor', 2)); st.setze('handlung', null); assert.equal(st.info().durch, true); assert.equal(st.vorbereiten(), null);
  const n = laden(st.daten, [...K, { id: 'planet', titel: 'P', raum: 'planet', schritte }]); assert.equal(n.info().kapitel.id, 'planet'); assert.equal(n.vorbereiten(), 'planet'); assert.equal(n.lies('handlung').kapitel, 'planet');
});
test('Umgebaute Geschichte und kaputte Daten', () => {
  const st = laden({ stand: JSON.stringify({ handlung: h('fracht', 40) }) }); assert.equal(st.vorbereiten(), 'fracht'); assert.equal(st.lies('handlung').schritt, 0);
  assert.equal(laden({ stand: '{kaputt', platz: '9' }).info(), null); assert.equal(laden({ stand: '[]' }).info(), null);
  const probe = laden(); probe.nurProbe(); probe.setze('handlung', h('chor', 0)); assert.equal(probe.daten.stand, undefined);
});
