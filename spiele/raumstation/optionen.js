// Einstellungen: gespeichert im Browser, sofort wirksam, im Hauptmenü und in der Pause dieselben.
const bau = (tag, eltern, text) => { const e = document.createElement(tag); if (text != null) e.textContent = text; eltern.append(e); return e; };

/** merken(name, wert?) liest oder speichert. wirken: { name: fn(wert) } setzt die Einstellung im Spiel um */
export function einstellungen(merken, wirken) {
  const LISTE = {
    Steuerung: [
      { id: 'tempo', titel: 'Umschauen', art: 'regler', von: .3, bis: 2.5, schritt: .1, sonst: 1 },
      { id: 'umkehren', titel: 'Oben und unten tauschen', art: 'wahl', wahl: [['0', 'Aus'], ['1', 'An']], sonst: '0' },
    ],
    Bild: [
      { id: 'hell', titel: 'Helligkeit', hilfe: 'Dunkle Ecken sollen gerade noch erkennbar sein.', art: 'regler', von: .7, bis: 1.5, schritt: .05, sonst: 1 },
      { id: 'grafik', titel: 'Grafik', art: 'wahl', wahl: [['auto', 'Automatisch'], ['hoch', 'Hoch'], ['sparsam', 'Sparsam']], sonst: 'auto' },
      { id: 'bewegung', titel: 'Wackeln der Kamera', hilfe: 'Aus hilft, wenn dir beim Spielen schwindlig wird.', art: 'wahl', wahl: [['1', 'An'], ['0', 'Aus']], sonst: '1' },
    ],
    'Ton und Text': [
      { id: 'laut', titel: 'Lautstärke', art: 'regler', von: 0, bis: 1, schritt: .05, sonst: .8 },
      { id: 'schrift', titel: 'Untertitel', art: 'wahl', wahl: [['normal', 'Normal'], ['gross', 'Groß']], sonst: 'normal' },
    ],
  };
  const alle = Object.values(LISTE).flat(), wert = o => { const w = merken(o.id); if (o.art === 'regler') { const z = parseFloat(w); return z >= o.von && z <= o.bis ? z : o.sonst; } return o.wahl.some(([k]) => k === w) ? w : o.sonst; };
  for (const o of alle) { o.lies = () => wert(o); o.setze = w => { merken(o.id, w); wirken[o.id]?.(w); }; }

  function felder(eltern, liste, titel) {
    bau('h3', eltern, titel); const g = bau('div', eltern); g.className = 'm-regler';
    for (const o of liste) {
      const n = bau('label', g, o.titel), id = 'o-' + (o.id || 'schwere'); n.id = id + '-t'; if (o.hilfe) bau('small', n, o.hilfe);
      if (o.art === 'regler') { const r = bau('input', g); Object.assign(r, { type: 'range', id, min: o.von, max: o.bis, step: o.schritt, value: o.lies() }); n.htmlFor = id; r.oninput = () => o.setze(+r.value); continue; }
      const w = bau('div', g); w.className = 'wahl'; w.id = id; w.setAttribute('role', 'group'); w.setAttribute('aria-labelledby', n.id);
      const zeigen = () => { for (const b of w.children) b.setAttribute('aria-pressed', b.dataset.w === o.lies()); }; for (const [k, name] of o.wahl) { const b = bau('button', w, name); b.dataset.w = k; b.onclick = () => { o.setze(k); zeigen(); }; } zeigen();
    }
    return g;
  }
  return {
    felder, lies: id => wert(alle.find(o => o.id === id)), anwenden() { for (const o of alle) wirken[o.id]?.(wert(o)); },
    seite(eltern) {
      for (const [titel, liste] of Object.entries(LISTE)) {
        const g = felder(eltern, liste, titel);
        if (titel === 'Bild' && document.fullscreenEnabled) { bau('span', g, 'Vollbild'); const b = bau('button', g, document.fullscreenElement ? 'Beenden' : 'Einschalten'); b.className = 'neben'; b.onclick = async () => { try { await (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' })); } catch { /* vom Gerät verweigert */ } b.textContent = document.fullscreenElement ? 'Beenden' : 'Einschalten'; }; }
      }
    },
  };
}
