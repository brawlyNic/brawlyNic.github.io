// Zwischenszenen anmelden. Benutzen: await spiel.film('s01_funkspruch')
import { abspieler } from './abspieler.js';
import { s01 } from './szene1.js';
import { s02 } from './szene2.js';
import { s03 } from './szene3.js';
import { s04 } from './szene4.js';
import { s05 } from './szene5.js';
import { s06 } from './szene6.js';
import { s07 } from './szene7.js';
import { s08 } from './szene8.js';
import { s09 } from './szene9.js';
import { s10 } from './szene10.js';
import { s11 } from './szene11.js';

export async function einrichten(spiel) {
  spiel.film = abspieler(spiel, Object.fromEntries([s01, s02, s03, s04, s05, s06, s07, s08, s09, s10, s11].map(s => [s.id, s])));
  const wunsch = new URLSearchParams(location.search).get('film');           // Vorschau: index.html?film=s02_anflug
  if (wunsch && spiel.film.hat(wunsch)) spiel.an('start', () => spiel.film(wunsch));
}
