// Zwischenszenen anmelden. Benutzen: await spiel.film('s01_funkspruch')
import { abspieler } from './abspieler.js';
import { sprecher } from './funk.js';
import { s01 } from './szene1.js';
import { s02 } from './szene2.js';
import { s03 } from './szene3.js';
import { s04 } from './szene4.js';
import { containertuer, s05 } from './szene5.js';
import { s06 } from './szene6.js';
import { s07 } from './szene7.js';
import { s08 } from './szene8.js';
import { s09 } from './szene9.js';
import { s10 } from './szene10.js';
import { s11 } from './szene11.js';
import { s12 } from './szene12.js';
import { s13 } from './szene13.js';
import { s14 } from './szene14.js';
import { s15 } from './szene15.js';
import { s16 } from './szene16.js';
import { s17 } from './szene17.js';
import { s18 } from './szene18.js';
import { s19 } from './szene19.js';
import { s20 } from './szene20.js';
import { s21 } from './szene21.js';

export async function einrichten(spiel) {
  spiel.stimme = await sprecher(spiel);
  spiel.film = abspieler(spiel, Object.fromEntries([s01, s02, s03, s04, s05, s06, s07, s08, s09, s10, s11, s12, s13, s14, s15, s16, s17, s18, s19, s20, s21].map(s => [s.id, s])));
  // Container 112 bleibt zu, bis seine Szene gelaufen ist. Ein neues Spiel beginnt mit s01.
  const film = spiel.film; spiel.film = Object.assign(async id => { if (id === 's01_funkspruch') spiel.merker.setze('film.container', false); const lief = await film(id); if (id === 's05_container' && lief) spiel.merker.setze('film.container', true); return lief; }, film);
  spiel.an('raum', r => { if (r.name === 'fracht' && !spiel.merker.lies('film.container')) containertuer(r, 0, 0); });
  const wunsch = new URLSearchParams(location.search).get('film');           // Vorschau: index.html?film=s02_anflug
  if (wunsch && spiel.film.hat(wunsch)) spiel.an('start', () => spiel.film(wunsch));
}
