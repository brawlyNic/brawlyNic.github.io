// Bohrlager Nyx-1: warme Hütten um einen verschneiten Hof, Bohrturm, Generator. Fassung 'sturm': Schneesturm mit Blitzen, der Ausgang ist dann der Förderkorb.
import { allgemein } from '../material.js';
import { KAPITEL } from '../geschichte.js';
import { rauch } from '../himmel.js';
import { dampf } from '../effekte.js';
import { gebiet } from '../draussen.js';

let abgas, atem, tuer = 0, laeuft = 0, flimmern = 0, naechstes = 5;
/** Falk macht erst nach der Szene an seiner Tür auf. Ohne Handlung ist offen */
function offen(spiel) {
  const s = spiel.handlung?.stand?.(), k = s && KAPITEL[s.kap]; if (!k || k.id !== 'lager') return true;
  const i = k.schritte.findIndex(q => q.art === 'szene' && q.id === 's15_falk'); return i < 0 || s.schritt > i;
}
export default gebiet({
  titel: 'Nyx-1', untertitel: 'Bohrlager, sieben Personen', berge: { berge: 66, nah: 72, saat: 14 },
  fassungen: {
    '': { himmel: { sonne: [-.72, .30, .42], sonnenfarbe: [2.6, 1.5, .85], horizont: [.30, .31, .35], zenit: [.05, .09, .17], glut: [.60, .30, .15], wolken: .7, wolkenfarbe: [.19, .20, .24], sterne: .4, ring: .7 }, schnee: .16, wehen: .15 },
    sturm: {
      himmel: { sonne: [-.72, .30, .42], sonnenfarbe: [.1, .1, .1], horizont: [.070, .084, .104], zenit: [.030, .038, .052], glut: [0, 0, 0], wolken: 1, wolkenfarbe: [.045, .054, .068], sterne: 0, ring: 0, blitz: 1.6 },
      dunst: [.070, .084, .104, .052], ton: [.15, .19, .25], grau: .85, schein: 0, schnee: 1, wind: [5.5, 1.8], wehen: .42, luft: .34, laut: 3, leitlicht: [-.6, .8, .1], lampen: 1.25, weite: 70, belichtung: 2.2,
    },
  },
  aufbauen(spiel, raum) {
    const p = raum.punkte, b = raum.beweglich; p.tag = { ausgang: p.ausgang, falk: p.falk }; abgas = rauch([[...p.abgas, .55]], { hoch: 9, wind: [7, 2], je: 22, farbe: [.05, .05, .055], schein: [0, 0, 0] }); raum.gruppe.add(abgas);
    atem = dampf([p.korb[0], .5, p.korb[2] - 2.4]); atem.renderOrder = 6; atem.userData.ohneSpiegel = true; raum.gruppe.add(atem);
    /** Generator: beim Anlassen flackern die Lampen, danach raucht der Auspuff */
    raum.generator = k => { laeuft = k >= 1 ? 1 : 0; flimmern = k > 0 && k < 1 ? 1 : 0; };
    raum.nimmSchall = k => { b.schall.visible = k < 1; };
    raum.falktuer = k => { b.falktuer.position.copy(b.falktuer.userData.schub).multiplyScalar(k * k * (3 - 2 * k)); raum.kasten.falktuer[6] = k < .7; };
    tuer = 0; laeuft = 1; flimmern = 0; raum.falktuer(0);
  },
  fassung(name, spiel, raum) {
    const p = raum.punkte, s = name === 'sturm'; p.ausgang = s ? p.korb : p.tag.ausgang; p.falk = s ? p.ofen : p.tag.falk;
  },
  takt(dt, spiel, raum, zeit) {
    const ziel = offen(spiel) && Math.hypot(spiel.ich.x - raum.punkte.tag.falk[0], spiel.ich.z - raum.punkte.tag.falk[2]) < 4.5 ? 1 : offen(spiel) ? Math.max(0, tuer - dt) : 0;
    if (ziel > 0 && tuer === 0) spiel.klang.tuer?.(); tuer += Math.max(-dt, Math.min(dt, ziel - tuer)); raum.falktuer(tuer);
    abgas.visible = !!laeuft;
    if (flimmern) allgemein.flackern.value *= .6 + 1.6 * Math.max(0, Math.sin(zeit * 31) * Math.sin(zeit * 7.3));
    else if (raum.fassung === 'sturm' && (naechstes -= dt) < .5) { allgemein.flackern.value *= .45 + .5 * Math.random(); if (naechstes < 0) naechstes = 6 + Math.random() * 12; }
  },
});
