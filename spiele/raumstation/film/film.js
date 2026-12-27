// Zwischenszenen anmelden. Benutzen: await spiel.film('s01_funkspruch')
import { abspieler } from './abspieler.js';
import { s01 } from './szene1.js';
import { s02 } from './szene2.js';

export async function einrichten(spiel) {
  spiel.film = abspieler(spiel, { [s01.id]: s01, [s02.id]: s02 });
  const wunsch = new URLSearchParams(location.search).get('film');           // Vorschau: index.html?film=s02_anflug
  if (wunsch && spiel.film.hat(wunsch)) spiel.an('start', () => spiel.film(wunsch));
}
