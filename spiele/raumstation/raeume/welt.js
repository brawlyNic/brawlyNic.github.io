// Die offene Eiswelt. Das meiste steht in eiswelt/, hier hängt sie am Gerüst der Räume.
export default {
  titel: 'Nyx IV', untertitel: 'Die Eiswelt',
  aufbauen(spiel, raum) { raum.beginnen(spiel); },
  betreten() {},
  takt(dt, spiel, raum) { raum.takt(dt, spiel); },
  verlassen(spiel, raum) { raum.enden(spiel); },
};
