// Hauptmenü, Pause, Unterseiten und Ladebild. Spielstände: spielstand.js, Hintergrund: kulisse.js, Aussehen: menue.css
import { PLAETZE, SCHWERE } from './spielstand.js';
import { BELEGUNG } from './waffen.js';
import { BEDIENUNG } from './fahrzeuge.js';
import { karte } from './eiswelt/karte.js';

const $ = id => document.getElementById(id);
const bau = (tag, eltern, { text, ...o } = {}) => { const e = Object.assign(document.createElement(tag), o); if (text != null) e.textContent = text; eltern.append(e); return e; };
const spielzeit = s => { const m = Math.round(s / 60); return m < 1 ? 'gerade begonnen' : m < 60 ? `${m} min gespielt` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min gespielt`; };
const wann = t => { if (!t) return ''; const tag = d => new Date(d).setHours(0, 0, 0, 0), n = Math.round((tag(Date.now()) - tag(t)) / 864e5); return n <= 0 ? 'heute' : n === 1 ? 'gestern' : new Date(t).toLocaleDateString('de-AT', { day: 'numeric', month: 'long', year: 'numeric' }); };
const TIPPS = [
  'Sie sind blind. Rennen hören sie etwa zwölf Meter weit, Gehen nur drei.', 'Ein Schuss ist weiter zu hören als jeder Schritt.', 'Treffer am Kopf zählen doppelt. Ein offener, leuchtender Kern zählt dreifach.',
  'Kriecher kommen aus den Schächten und von der Decke. Schau nach oben.', 'Von allein erholst du dich nur zur Hälfte. Erst wenn alles still ist, kommst du ganz zu Atem.', 'Halte den Wurf einer Granate, dann siehst du ihre Bahn.', 'Kisten, Zettel und Kühlfächer am Wegrand sind freiwillig. Oft liegt Munition dabei.',
];

const VORSPANN = 'Seit zwei Tagen antwortet die Station nicht mehr. Deine Schwester war an Bord.';
/** tun: { starten(Vorbereitung), weiter(), speicherpunkt(), titel(), klang() }, optionen aus optionen.js, staende aus spielstand.js */
export function menue(spiel, staende, optionen, tun) {
  const seite = $('m-seite'), inhalt = $('m-inhalt'), kopf = $('m-kopf').querySelector('h2'); let woher = null, vorige = null, tippNr = Math.random() * TIPPS.length | 0;
  const zeile = (liste, text, fn) => bau('button', liste, { className: 'm-zeile', text, onclick: fn });
  const bild = (eltern, raum) => { const i = bau('img', eltern, { alt: '', decoding: 'async', src: `daten/menue/${raum}.webp` }); i.onerror = () => i.remove(); return i; };
  const beschreibung = i => !i.kapitel ? 'Durchgespielt' : i.offen ? `${i.kapitel.titel}, ${i.werke} von 5 Schildwerken aus` : `Kapitel ${i.nummer}: ${i.kapitel.titel}`;

  // ---------- Hauptmenü ----------
  function start() {
    const l = $('m-liste'), i = staende.info(), knopf = $('los'), belegt = PLAETZE.filter(p => staende.info(p)); l.querySelectorAll('.m-zeile').forEach(e => e.remove()); knopf.disabled = false; knopf.textContent = '';
    $('m-satz').textContent = i?.kapitel && i.ziel ? `Dein Ziel: ${i.ziel}.` : i?.kapitel ? i.kapitel.ort : i ? 'Die Station ist gefallen.' : VORSPANN;
    if (spiel.probe) { bau('b', knopf, { text: 'Betreten' }); bau('span', knopf, { text: `Probe: ${spiel.probe}. Es wird nichts gespeichert.` }); knopf.onclick = () => tun.starten(() => spiel.probe); return; }
    if (i?.kapitel) { bau('b', knopf, { text: 'Fortsetzen' }); bau('span', knopf, { text: beschreibung(i) }); bau('span', knopf, { text: [spielzeit(i.zeit), wann(i.zuletzt)].filter(Boolean).join(', ') }); knopf.onclick = () => tun.starten(() => staende.vorbereiten()); }
    else if (i) { bau('b', knopf, { text: 'Kapitel wählen' }); bau('span', knopf, { text: 'Du hast die Geschichte durchgespielt.' }); knopf.onclick = () => zeigen('kapitel'); }
    else { bau('b', knopf, { text: 'Spiel beginnen' }); knopf.onclick = () => zeigen('neu'); }
    if (i?.kapitel) zeile(l, 'Kapitel', () => zeigen('kapitel'));
    if (belegt.length) zeile(l, 'Neues Spiel', () => zeigen('neu'));
    if (belegt.length > 1 || belegt.length && !i) zeile(l, 'Spielstände', () => zeigen('staende'));
    if (i?.logs.length) zeile(l, 'Logbücher', () => zeigen('logs'));
    zeile(l, 'Einstellungen', () => zeigen('einstellungen'));
  }

  // ---------- Unterseiten ----------
  const SEITEN = {
    kapitel: ['Kapitel', () => {
      const alle = staende.kapitel(), weit = staende.weit; bau('p', inhalt, { text: 'Jedes Kapitel beginnt mit der Ausrüstung, die du damals hattest. Dein weitester Stand bleibt erhalten.' });
      if (weit) bau('button', inhalt, { className: 'neben', text: `Zurück zum weitesten Stand: ${weit.titel}`, onclick: () => tun.starten(() => { staende.zurueck(); return staende.vorbereiten(); }) }).style.margin = '0 0 18px';
      let teil = null, g = null;
      for (const { kapitel: k, nummer, hier } of alle) {
        if (!g || k.teil && k.teil !== teil) { teil = k.teil; if (teil) bau('h3', inhalt, { text: { 1: 'Raumstation Erebos', 2: 'Nyx IV' }[teil] || teil }); g = bau('div', inhalt, { className: 'm-kapitel' }); }
        const b = bau('button', g, { className: 'm-karte' + (hier ? ' hier' : ''), onclick: () => tun.starten(() => { staende.springe(k.id); return staende.vorbereiten(); }) }); bild(b, k.raum);
        const s = bau('span', b, { text: '' }); bau('b', s, { text: nummer ? `${nummer}. ${k.titel}` : k.titel }); s.append(hier ? `${k.ort}, hier bist du gerade` : k.ort);
      }
    }],
    neu: ['Neues Spiel', () => {
      let schwere = 'normal', platz = PLAETZE.find(p => !staende.info(p)) || 0; const belegt = PLAETZE.filter(p => staende.info(p)), waehlen = (l, fn) => { for (const b of l.children) b.setAttribute('aria-pressed', fn(b)); };
      bau('h3', inhalt, { text: 'Schwierigkeit' }); const a = bau('div', inhalt, { className: 'm-auswahl' });
      for (const [id, s] of Object.entries(SCHWERE)) { const b = bau('button', a, { onclick: () => { schwere = id; waehlen(a, x => x.dataset.w === id); } }); b.dataset.w = id; bau('b', b, { text: s.name }); b.append(s.satz); }
      waehlen(a, x => x.dataset.w === schwere); let l;
      if (belegt.length) {
        bau('h3', inhalt, { text: 'Speicherplatz' }); l = bau('div', inhalt, { className: 'm-auswahl' });
        for (const p of PLAETZE) { const i = staende.info(p), b = bau('button', l, { onclick: () => { platz = p; zeigenPlatz(); } }); b.dataset.w = p; bau('b', b, { text: 'Platz ' + p }); b.append(i ? `${beschreibung(i)}, ${spielzeit(i.zeit)}` : 'Leer'); }
      }
      const los = bau('button', inhalt, { className: 'm-haupt', id: 'm-beginnen', onclick: () => tun.starten(() => { staende.neu(platz, schwere); return null; }) }), schild = bau('b', los);
      const zeigenPlatz = () => { if (l) waehlen(l, x => +x.dataset.w === platz); los.disabled = !platz; schild.textContent = !platz ? 'Platz zum Überschreiben wählen' : staende.info(platz) ? `Platz ${platz} überschreiben und beginnen` : 'Beginnen'; }; zeigenPlatz();
    }],
    staende: ['Spielstände', () => {
      for (const p of PLAETZE) {
        const i = staende.info(p), z = bau('div', inhalt, { className: 'm-platz' }), t = bau('p', z); bau('b', t, { text: i ? beschreibung(i) : 'Leer' }); t.append(`Platz ${p}` + (i ? `, ${[SCHWERE[i.schwere].name, spielzeit(i.zeit), wann(i.zuletzt)].filter(Boolean).join(', ')}` : '')); if (!i) continue;
        if (i.kapitel) bau('button', z, { className: 'neben', text: 'Laden', onclick: () => tun.starten(() => { staende.waehle(p); return staende.vorbereiten(); }) });
        else bau('button', z, { className: 'neben', text: 'Kapitel', onclick: () => { staende.waehle(p); zeigen('kapitel'); } });
        const weg = bau('button', z, { className: 'neben', text: 'Löschen', onclick: () => { if (!weg.classList.contains('ernst')) { weg.classList.add('ernst'); weg.textContent = 'Wirklich löschen'; return; } staende.loesche(p); zeigen('staende'); } });
      }
    }],
    karte: ['Karte von Nyx', () => karte(spiel, inhalt, tun.weiter)],
    erfolge: ['Auszeichnungen', () => spiel.erfolge.seite(inhalt)],
    logs: ['Logbücher', () => { const a = $('archiv'); if (!spiel.laeuft && woher === 'start') spiel.handlung?.text.archiv(staende.info()?.logs || []); a.hidden = false; inhalt.append(a); }],
    einstellungen: ['Einstellungen', () => {
      if (woher === 'pause' || staende.info()?.kapitel) optionen.felder(inhalt, [{ titel: 'Schwierigkeit', art: 'wahl', wahl: Object.entries(SCHWERE).map(([k, s]) => [k, s.name]), lies: () => staende.schwere, setze: w => { staende.schwere = w; } }], 'Spiel');
      optionen.seite(inhalt); bau('h3', inhalt, { text: spiel.geraet.touch ? 'Bedienung' : 'Tasten' }); const d = bau('dl', inhalt, { id: 'm-tasten' }), t = spiel.geraet.touch;
      for (const [was, wie] of [['Laufen', t ? 'Linker Daumen, weit ziehen zum Rennen' : 'W A S D'], ...t ? [] : [['Rennen', 'Umschalt']], ['Umschauen', t ? 'Rechter Daumen' : 'Maus'], ['Benutzen', t ? 'Knopf in der Mitte' : 'E, bei manchen Dingen halten'], ...BELEGUNG.map(b => [b.name, t ? b.touch : b.taste]), ...['motorrad', 'jeep'].some(a => spiel.fahrzeuge?.hat(a)) ? BEDIENUNG.map(b => ['Fahrzeug: ' + b.name, t ? b.touch : b.taste]) : [], ['Karte (in der Eiswelt)', t ? 'Kompass antippen' : 'M'], ['Pause', t ? 'Knopf oben rechts' : 'Esc oder P']]) { bau('dt', d, { text: was }); bau('dd', d, { text: wie }); }
    }],
  };
  function ablegen() { const a = $('archiv'); a.hidden = true; document.body.append(a); inhalt.textContent = ''; }     // das Archiv gehört anzeige.js und bleibt bestehen
  function zeigen(name) {
    if (seite.hidden) { woher = $('pause').hidden ? 'start' : 'pause'; vorige = document.activeElement; } ablegen(); const [titel, fuellen] = SEITEN[name]; kopf.textContent = titel; seite.hidden = false; seite.scrollTop = 0; seite.classList.toggle('durch', name === 'einstellungen'); $(woher).inert = true; fuellen();
    const ziel = ['.m-karte.hier', '[aria-pressed=true]', 'summary', 'button'].map(q => inhalt.querySelector(q)).find(Boolean) || $('m-zurueck'); ziel.focus({ preventScroll: true }); if (ziel.matches('.m-karte')) ziel.scrollIntoView({ block: 'nearest' });
  }
  function schliessen() { if (seite.hidden) return; seite.hidden = true; ablegen(); $(woher).inert = false; if (woher === 'start') start(); (vorige?.isConnected ? vorige : $(woher).querySelector('button')).focus(); }
  $('m-zurueck').onclick = schliessen;

  // ---------- Pause ----------
  function pause() {
    const l = $('p-liste'), i = staende.info(), film = spiel.film?.laeuft(); l.querySelectorAll('.m-zeile').forEach(e => e.remove());
    $('p-stand').textContent = spiel.probe || !i?.kapitel ? '' : `${beschreibung(i)}. Das Spiel speichert nach jedem Ziel von selbst.`;
    if (spiel.handlung && !film && !spiel.probe) zeile(l, 'Letzten Speicherpunkt laden', tun.speicherpunkt);
    if (!film && spiel.eiswelt?.offen) zeile(l, 'Karte und Einsätze', () => zeigen('karte'));
    if (!film && spiel.handlung?.laeuft && spiel.handlung.einsatz()) zeile(l, 'Zurück in die Eiswelt', () => { tun.weiter(); spiel.handlung.abbrechen(); });
    if ($('archiv').childElementCount) zeile(l, 'Logbücher', () => zeigen('logs')); if (spiel.erfolge) zeile(l, 'Auszeichnungen', () => zeigen('erfolge'));
    zeile(l, 'Einstellungen', () => zeigen('einstellungen')); zeile(l, 'Zum Hauptmenü', tun.titel); if (!spiel.geraet.touch) $('weiter').focus({ preventScroll: true });
  }
  $('weiter').onclick = tun.weiter;

  // Pfeiltasten wie am Gamepad: durch alles Bedienbare im offenen Bild. Escape geht zurück.
  addEventListener('keydown', e => {
    if (spiel.laeuft || !$('laden').hidden) return; const offen = !seite.hidden ? seite : !$('pause').hidden ? $('pause') : !$('start').hidden ? $('start') : null; if (!offen) return;
    if (e.key === 'Escape' && offen === seite) { schliessen(); return; }
    const vor = ['ArrowDown', 'ArrowRight'].includes(e.key), rueck = ['ArrowUp', 'ArrowLeft'].includes(e.key); if (!vor && !rueck || document.activeElement?.type === 'range' && /Left|Right/.test(e.key)) return;
    const l = [...offen.querySelectorAll('button, input, summary')].filter(x => !x.disabled && x.getClientRects().length), n = l.indexOf(document.activeElement); if (!l.length) return; e.preventDefault(); l[n < 0 ? 0 : (n + (vor ? 1 : l.length - 1)) % l.length].focus();
  });
  for (const id of ['start', 'pause', 'm-seite']) $(id).addEventListener('click', e => { if (e.target.closest('button')) { tun.klang(); spiel.klang.stoss(1700, 'bandpass', 4, .09, .06, .2); } }, true);

  return {
    start, pause, zeigen, schliessen,
    /** Ladebild. kapitel: { kapitel, nummer } oder null */
    laden(k) {
      const l = $('laden'); l.classList.remove('weg'); l.querySelector('img')?.remove(); l.prepend(bild(l, k?.raum || 'training')); $('l-titel').textContent = k?.titel || 'Erebos'; $('l-ort').textContent = k?.ort || ''; $('l-tipp').textContent = TIPPS[tippNr++ % TIPPS.length];
      l.hidden = false; seite.hidden = true; ablegen(); $('start').inert = false;
    },
    fertig() { const l = $('laden'); $('start').hidden = true; $('m-bild')?.remove(); l.classList.add('weg'); setTimeout(() => { l.hidden = true; }, 520); },
    /** Vorschaubild statt 3D hinter dem Menü. Liefert false, wenn es keines gibt */
    hintergrundbild: raum => new Promise(fertig => { const i = bild(document.body, raum); $('start').before(i); i.id = 'm-bild'; i.onload = () => fertig(true); i.onerror = () => { i.remove(); fertig(false); }; }),
    fehler(text) { $('laden').hidden = $('pause').hidden = true; if (!seite.hidden) { seite.hidden = true; ablegen(); } $('start').inert = false; $('start').hidden = false; $('m-satz').textContent = text; $('m-liste').querySelectorAll('.m-zeile').forEach(e => e.remove()); const b = $('los'); b.disabled = false; b.textContent = ''; bau('b', b, { text: 'Neu laden' }); b.onclick = () => location.reload(); },
  };
}
