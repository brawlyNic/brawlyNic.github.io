// Fahrzeughalle Süd: Der Kran hebt den Container von der Ausfahrt, dahinter steht der Jeep.
import { fahrzeugImRaum } from '../fahrzeug-raum.js';
import { allgemein } from '../material.js';

let zeit = 0, stoerung = 0, naechste = 3;
export default {
  titel: 'Fahrzeughalle Süd', untertitel: 'Drei Planen, ein Motor',
  aufbauen(spiel, raum) {
    const b = raum.beweglich, weich = k => k * k * (3 - 2 * k); zeit = stoerung = 0; naechste = 3;
    raum.sicherung = k => { b.sicherung.userData.dreh.rotation.x = k * 1.5; };
    raum.last = k => { b.last.position.y = 2.0 * weich(k); b.last.rotation.y = 0; raum.kasten.last[6] = k < .9; };
    raum.schublade = k => { b.schublade.position.copy(b.schublade.userData.schub).multiplyScalar(Math.sin(Math.min(1, k * 1.25) * Math.PI / 2)); };
    raum.nimm = (o, k) => { b[o].visible = k < 1; };
  },
  async betreten(spiel, raum) { raum.maschine = await fahrzeugImRaum(spiel, raum, 'jeep', raum.punkte.maschine, 0, !spiel.fahrzeuge?.hat('jeep')); },
  takt(dt) { zeit += dt; if (zeit > naechste) { stoerung = .2 + Math.random() * .7; naechste = zeit + stoerung + 1 + Math.random() * 6; } stoerung -= dt; allgemein.flackern.value = stoerung > 0 ? (Math.sin(zeit * 71) * Math.sin(zeit * 43.7) > 0 ? .85 : .08) : .95; },
};
