// Die Teile des Spiels. Jedes Modul liefert einrichten(spiel), siehe SCHNITTSTELLEN.md. Je Teil eine Zeile.
import * as waffen from './waffen.js';
import * as aliens from './aliens.js';
import * as fahrzeuge from './fahrzeuge.js';
import * as film from './film/film.js';
import * as handlung from './handlung.js';
import * as erfolge from './erfolge.js';

export const TEILE = [
  waffen,
  aliens,
  fahrzeuge,
  film,
  handlung,
  erfolge,
];
