// Verbindet die Schritte der Handlung mit dem, was sich im Raum bewegt: Schotts, Kran, Ventile, Klappen, Stäbe, Hebel, Klammern.
// ablauf.js ruft bewege(schritt, ort, k) mit k von 0 (Ausgang) bis 1 (fertig), auch beim Laden für alles, was schon erledigt ist.

const nummer = ort => +ort.slice(-1);
/** Raum: { Anfang des Ortsnamens: (raum, ort, k, schritt, spiel) } */
// Zuerst die Gebiete auf Nyx IV, darunter die Räume der Station
const PLANET = {
  lager: { generator: (r, o, k) => r.generator(k), schall: (r, o, k) => r.nimmSchall(k) },
  wrack: { zelle: (r, o, k) => r.nimm(o, k), navigation: (r, o, k) => r.nimm(o, k) },
  hoehle: { nest: (r, o, k, s) => { if (s.art === 'nutze') r.nest(nummer(o), k); else if (s.art === 'folge') r.zuender(nummer(o), k); }, rekorder: (r, o, k) => r.stelleRekorder(k) },
  hafen: { hallentor: (r, o, k, s, spiel) => r.hallentor(k, k === 1 && !spiel.handlung?.laeuft), kiste: (r, o, k) => r.kistendeckel(k), energie: (r, o, k) => r.zelle(nummer(o), k), tank: (r, o, k, s) => { if (s.art === 'nutze') r.frost(k); } },
  schlucht: { seil: (r, o, k) => r.seil(k), sonde: (r, o, k) => r.klappe(k), brenner: (r, o, k) => { r.beweglich.brenner.visible = k < 1; }, eiswand: (r, o, k) => r.schmelzen(k) },
};
const WERK = { klemme: (r, o, k) => r.kernwerk.klemme(nummer(o), k), sicherung: (r, o, k) => r.sicherung?.(k) };
/** Die Gebäude der offenen Eiswelt */
const GEBAEUDE = {
  mine: { ...WERK, generator: (r, o, k) => r.generator(k), vorrat: (r, o, k) => r.nimmLadung(nummer(o), k), geroell: (r, o, k) => { for (const n of [1, 2, 3]) r.setzeLadung(n, k * 3 >= n - .01 ? 1 : 0); }, zuender: (r, o, k, s, spiel) => r.zuenden(k, k === 1 && !spiel.handlung?.laeuft) },
  kraftwerk: { ...WERK, ventil: (r, o, k) => r.ventil(nummer(o), k), regler: (r, o, k) => r.regler(nummer(o), k), pult: (r, o, k) => r.ueberdruck(k) },
  sternwarte: { ...WERK, spiegel: (r, o, k) => r.spiegel(nummer(o), k), fernrohr: (r, o, k) => { r.teleskop(3, k); r.strahlAn(k); } },
  werkstatt: { sicherung: WERK.sicherung, schublade: (r, o, k) => r.schublade(k), kanister: (r, o, k) => r.kanister(k) },
  depot: { sicherung: WERK.sicherung, schublade: (r, o, k) => r.schublade(k), kranpult: (r, o, k) => r.last(k), batterie: (r, o, k) => r.nimm(o, k), rad: (r, o, k) => r.nimm(o, k) },
  bunker: { sicherung: WERK.sicherung, marke: (r, o, k) => r.marke(nummer(o), k), tresor: (r, o, k) => r.tresor(k), vitrine: (r, o, k) => r.vitrine(nummer(o), k) },
};
const RAEUME = {
  gang: { schott: (r, o, k) => r.schott(nummer(o), k) },
  fracht: { kran: (r, o, k, s, spiel) => { if (s.art === 'nutze' && k === 1 && !spiel.merker.lies('fracht.kran') && !r.kranLaeuft) { r.kranLaeuft = true; r.kranHeben(); } } },
  garten: { ventil: (r, o, k) => r.ventil(o, k), helm: (r, o, k) => { r.beweglich[o].userData.dreh.rotation.y = k * Math.PI; } },
  labor: { schleuse: (r, o, k) => r.hebel(k) },
  reaktor: {
    kuehlung: (r, o, k) => r.klappe(nummer(o), k),
    stab: (r, o, k) => r.stab(nummer(o), k),
    steuerstab: (r, o, k, s) => { if (s.art === 'nutze') r.steuerstab(k); },
  },
  hangar: { klammer: (r, o, k) => r.klammer(nummer(o), k), tor: (r, o, k) => r.tor?.(k), kuehlkreis: (r, o, k) => r.kuehlkreis?.(k) },
  schacht: { klappe: (r, o, k) => r.klappe(nummer(o), k), luefter: (r, o, k) => r.luefter(nummer(o), k) },
  zentrale: {
    kartentisch: (r, o, k) => { r.karte(k); if (!k) r.eingesteckt(0); },
    schluessel: (r, o, k) => r.fund(nummer(o), k),
    schluesselpult: (r, o, k, s) => { if (s.art !== 'bringe') r.schluessel(k); else if (k === 1) r.eingesteckt(r.beweglich.schluessel_l.visible ? 2 : 1); },
    barrikade: (r, o, k) => r.barrikade(k),
  },
};

export function handgriffe(spiel) {
  return {
    bewege(schritt, ort, k) {
      const r = spiel.raum, f = (RAEUME[r.name] || PLANET[r.name] || GEBAEUDE[r.name])?.[ort.replace(/\d$/, '')];
      try { f?.(r, ort, k, schritt, spiel); } catch (x) { console.warn('Handgriff', ort, x); }
    },
    /** Anteil des Kapitels, 0 bis 1: der Reaktor wird heißer, der Hangar taucht tiefer in die Atmosphäre */
    fortschritt(k) {
      const r = spiel.raum; if (r.name === 'reaktor') r.last = .3 + .7 * k; else if (r.name === 'hangar') r.glut = .3 + .7 * k;
    },
  };
}
