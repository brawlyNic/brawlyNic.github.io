// Verbindet die Handlung (ablauf.js, geschichte.js) mit dem Gerüst. Beschreibung für andere Teile: SCHNITTSTELLEN.md, Abschnitt Handlung
import { ablauf } from './ablauf.js';
import { anzeige } from './anzeige.js';
import { KAPITEL } from './geschichte.js';
import { handgriffe } from './handgriffe.js';
import { leitung } from './eiswelt/leitung.js';

export async function einrichten(spiel) {
  const { ich, merker, allgemein } = spiel; let h, frisch = true, strom = 1; const griffe = handgriffe(spiel), draussen = spiel.eiswelt = leitung(spiel); spiel.weltstand = draussen.stand;
  const text = anzeige(spiel, () => h.laden(), () => spiel.titel());
  // Im Beobachtungsdeck heißt die Tür zum nächsten Raum anders
  const tuer = () => spiel.raum.tueren.ausgang || spiel.raum.tueren.quartiertuer;
  const welt = {
    raeume: spiel.raeume, ich, get punkte() { return spiel.raum.punkte; }, get aliens() { return spiel.aliens; }, get vorrat() { return spiel.waffen; },
    blick: () => [-Math.sin(ich.drehung), -Math.cos(ich.drehung)],
    lies: () => merker.lies('handlung'), setze: d => merker.setze('handlung', d),
    licht: v => { allgemein.strom.value = strom = v; }, bewege: griffe.bewege, gefunden: n => spiel.erfolge?.logs(n), fortschritt: griffe.fortschritt,
    get hand() { return spiel.aktion; },
    schaden: (menge, satz) => spiel.leben?.schaden(menge, null, satz),
    schmelzbar: name => !!spiel.raum.eis?.[name] && !!spiel.waffen?.bestand?.().brenner,      // Raum: eis = { ortsname: … }, Waffen: spiel.melde('geschmolzen', ortsname)
    schone(k) { if (spiel.leben) spiel.leben.haerte = k; },       // wer oft hintereinander stirbt, steckt etwas mehr ein
    heile(menge) { if (menge) spiel.leben?.heilen(menge); },
    tuer(offen, ziel) {
      const t = tuer(); if (!t) return false;
      if (offen && t.ziel === ziel) return t.freigeben();
      t.sperren(offen ? '' : 'Verriegelt'); return false;
    },
    async wechsle(raum, variante) {
      if (spiel.raum.name !== raum) await spiel.wechseln(raum);
      else if (!frisch) { await spiel.blende(0, .3); ich.betreten(spiel.raum, spiel.raum.punkte.start, spiel.raum.punkte.blick || 0); spiel.blende(1, .6); }
      frisch = false; spiel.melde('variante', variante || '');
    },
    tuerort: draussen.tuerort, verfolgter: draussen.verfolgter, draussen: draussen.draussen, zurueck: draussen.zurueck, kalt: draussen.kalt, warm: draussen.warm,
    async szene(id) { const da = await spiel.film?.(id); allgemein.strom.value = strom; return da; },     // Filme leuchten den Raum selbst aus
  };
  h = spiel.handlung = Object.assign(ablauf(welt, text), { text }); draussen.verbinden(h);

  const endet = text.ende; text.ende = (ganz, zeit) => { if (ganz) spiel.melde('durchgespielt'); endet(ganz, zeit); };
  spiel.an('raum', r => { frisch = true; h.angekommen(r.name); });
  spiel.an('takt', dt => { if (!spiel.laeuft) return; if (!spiel.kameraFuehrung) h.takt(dt); text.takt(dt); });
  spiel.an('start', () => {
    const stand = h.stand(), hier = spiel.raum.name;          // ?raum=… beginnt beim ersten Kapitel dieses Raums
    if (stand && KAPITEL[stand.kap].raum === hier) h.laden(); else { const k = KAPITEL.findIndex(q => q.raum === hier); h.neu(k < 0 ? undefined : k); }
  });
  spiel.an('geschmolzen', name => h.melde('geschmolzen/' + name));
  spiel.an('tot', grund => h.verloren(grund));
  spiel.an('pause', () => { h.nutzen = false; });

  const druecken = an => { h.nutzen = an && spiel.laeuft; if (h.nutzen) h.druck = true; }, knopf = document.getElementById('benutzen');
  addEventListener('keydown', e => { if (e.code === 'KeyE' && !e.repeat) druecken(true); });
  addEventListener('keyup', e => { if (e.code === 'KeyE') druecken(false); });
  addEventListener('blur', () => druecken(false));
  knopf.addEventListener('pointerdown', () => druecken(true));
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) knopf.addEventListener(t, () => druecken(false));
}
