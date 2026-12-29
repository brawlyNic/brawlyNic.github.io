// Werkstatt der Talstation: Auf der Hebebühne steht das Motorrad, bis man es auf die Piste schiebt.
import { fahrzeugImRaum } from '../fahrzeug-raum.js';
import { allgemein } from '../material.js';

let zeit = 0;
export default {
  titel: 'Werkstatt Talstation', untertitel: 'Notstrom aus',
  aufbauen(spiel, raum) {
    const b = raum.beweglich; zeit = 0;
    raum.sicherung = k => { b.sicherung.userData.dreh.rotation.x = k * 1.5; };
    raum.schublade = k => { b.schublade.position.copy(b.schublade.userData.schub).multiplyScalar(Math.sin(Math.min(1, k * 1.25) * Math.PI / 2)); };
    raum.kanister = k => { b.kanister.visible = k < 1; };
  },
  async betreten(spiel, raum) { raum.maschine = await fahrzeugImRaum(spiel, raum, 'motorrad', raum.punkte.maschine, Math.PI, !spiel.fahrzeuge?.hat('motorrad')); },
  takt(dt) { zeit += dt; allgemein.flackern.value = .85 + .15 * Math.sin(zeit * 9.1) * Math.sin(zeit * 5.3) + .06 * Math.sin(zeit * 23); },
};
