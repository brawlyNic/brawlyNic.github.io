// Hintergrund des Hauptmenüs: Nyx IV, die Station und die Lumen in Echtzeit. Das Bild folgt dem Spielstand:
//   'anflug'   noch nicht auf der Station          'station'  die Station von nahem, Notlicht im aufgerissenen Ring
//   'absturz'  die Station stürzt in die Atmosphäre  'planet'   Erebos ist weg, nur Trümmer treiben über Nyx IV
//   'bild'     Vorschaubild des Raums (daten/menue/<Raum>.webp), so sehen die Kapitel auf dem Planeten aus
// Ein Kapitel kann in geschichte.js mit kulisse: '…' selbst eine wählen, sonst entscheidet lageVon().
import * as T from './three.min.js';
import { allgemein } from './material.js';
import { draussen } from './film/draussen.js';
import { triebwerke } from './film/szene2.js';

export function lageVon(kapitel, nr) {
  if (kapitel?.kulisse) return kapitel.kulisse; if (!kapitel || nr <= 1) return 'anflug';
  return kapitel.variante === 'absturz' || kapitel.raum === 'hangar' ? 'absturz' : ['deck', 'gang', 'fracht', 'garten', 'labor', 'schacht', 'zentrale', 'reaktor'].includes(kapitel.raum) ? 'station' : 'bild';
}

const v = new T.Vector3();
const LAGEN = {
  anflug: { von: [-54, 60, 330], nach: [0, 4, 0], mm: 44, stelle(w, f, t) { w.lumen.visible = true; w.lumen.position.set(-34 + Math.sin(t * .11) * 1.5, 45 + Math.sin(t * .17) * .8, 268); w.lumen.rotation.set(-.12, -.2, .05 * Math.sin(t * .13)); w.lumen.updateMatrixWorld(); w.schatten(v.set(0, 0, 0), 95); triebwerke(f, .7, t); } },
  station: { von: [128, 34, 150], nach: [36, 2, 30], mm: 34, stelle(w, f, t) { w.lumen.visible = false; w.schatten(v.set(10, 0, 20), 100); const z = Math.max(0, Math.sin(t * 7.3) * Math.sin(t * 4.1) * Math.sin(t * 1.7)); w.lampe(0, [Math.cos(.8) * 64, 0, Math.sin(.8) * 64], 30, 70, 16, 3); w.lampe(1, [Math.cos(1.1) * 70, 4, Math.sin(1.1) * 70], 26, 120 * z, 150 * z, 190 * z); } },
  absturz: { von: [150, 46, 250], nach: [0, -4, 0], mm: 38, stelle(w, f, t) {
    w.himmel(300, -900, 500, 26); w.ring.visible = false; w.lumen.visible = false; w.station.rotation.set(.22, t * .004, -.3); w.truemmer.rotation.copy(w.station.rotation); w.station.updateMatrixWorld(); w.schatten(v.set(0, 0, 0), 110);
    w.licht.hitze.value.set(.55, -.8, .2).normalize().multiplyScalar(.42 + .06 * Math.sin(t * 3.1)); for (let i = 0; i < 7; i++) { const a = 3.4 - i * .52, h = .55 + .45 * Math.sin(t * (1.3 + i * .37) + i * 2); v.set(Math.cos(a) * 68, 0, Math.sin(a) * 68).applyMatrix4(w.station.matrixWorld); w.lichter.an(v, 2.6 * h, .8 * h, .2 * h, 13); } } },
  planet: { von: [120, 26, 120], nach: [44, 0, 44], mm: 34, stelle(w, f, t) { w.station.visible = w.lumen.visible = false; w.truemmer.rotation.y = t * .01; w.truemmer.updateMatrixWorld(); w.schatten(v.set(50, 0, 50), 80); } },
};

/** Liefert { bild(dt), weg() } */
export function kulisse(spiel, name) {
  const { post, renderer } = spiel, w = draussen(renderer, spiel.bilder.planet), f = { aussen: w }, kam = new T.PerspectiveCamera(30, 1, 1, 9000), u = post.ende.uniforms, mitte = new T.Vector3(), L = LAGEN[name] || LAGEN.anflug, werfen = w.schatten; let t = 0, n = 0;
  // Der Schattenwurf kostet so viel wie das Bild, und alles bewegt sich langsam: nur jedes 60. Mal neu
  w.schatten = (ort, r) => { if (n++ % 60) w.licht.schattenAn.value = 1; else werfen(ort, r); };
  w.cockpit.gruppe.visible = w.tor.gruppe.visible = false;
  return {
    bild(dt) {
      t += dt; const b = innerWidth, h = innerHeight, hoch = h > b, alt = { dunst: u.dunst.value.w, sfarbe: u.sfarbe.value.clone(), belichtung: u.belichtung.value, blende: post.blende, strom: allgemein.strom.value, punkt: allgemein.punkt.value };
      allgemein.zeit.value += dt; allgemein.strom.value = 1; u.dunst.value.w = 0; u.sfarbe.value.multiplyScalar(0); u.belichtung.value = 2; post.blende = Math.min(1, t / 1.6);
      w.dunkel(); w.station.visible = w.truemmer.visible = true; w.truemmer.rotation.set(0, 0, 0); w.all.takt(t); L.stelle(w, f, t);
      // Langsam um die Mitte schweben. Das Menü steht links (hochkant unten), das Motiv rückt auf die freie Seite.
      mitte.fromArray(L.nach); const s = Math.sin(t * .045) * .09; kam.position.fromArray(L.von).sub(mitte).applyAxisAngle(T.Object3D.DEFAULT_UP, s); kam.position.y *= 1 + .1 * Math.sin(t * .061); kam.position.add(mitte); kam.lookAt(mitte);
      const tan = 12 / L.mm * (hoch ? 1.25 : 1); kam.fov = Math.atan(tan) * 360 / Math.PI; kam.aspect = b / h; kam.setViewOffset(b, h, hoch ? 0 : -b * .19, hoch ? h * .2 : 0, b, h); kam.updateMatrixWorld(); allgemein.punkt.value = post.bild.height / tan * .5;
      w.lichter.fertig(); w.streifen.fertig(); post.zeichne(w.szene, kam);
      u.dunst.value.w = alt.dunst; u.sfarbe.value.copy(alt.sfarbe); u.belichtung.value = alt.belichtung; post.blende = alt.blende; allgemein.strom.value = alt.strom; allgemein.punkt.value = alt.punkt;
    },
    weg() { w.dunkel(); w.licht.schattenBild.value = null; w.weg(); },
  };
}
