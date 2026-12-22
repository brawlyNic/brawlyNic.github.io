// Update-Dialog der Spielesammlung. Wird beim Hochladen automatisch in jedes Spiel eingebaut (einbauen.ps1).
// Merkt sich pro Spieler (localStorage) den letzten Besuch jedes Spiels und zeigt beim naechsten
// Oeffnen alles, was seitdem in updates.json dazugekommen ist. Spielstaende werden nie angefasst.
// Zum Ausprobieren: #updates an die Spieladresse haengen, dann erscheinen alle Eintraege.
(function () {
  'use strict';
  const skript = document.currentScript;
  const spiel = skript && skript.dataset.spiel;
  // Nicht in eingebetteten Fenstern (HTL-Labyrinth online) und nicht doppelt starten
  if (!spiel || window.top !== window || window.__updateDialog) return;
  if (!/^https?:$/.test(location.protocol) || !window.HTMLDialogElement) return;
  window.__updateDialog = true;

  const SCHLUESSEL = 'spielesammlung:besuch:' + spiel;
  const allesZeigen = location.hash === '#updates';
  let offen = null;

  // Solange der Dialog offen ist, soll das Spiel keine Tasten bekommen.
  // Schon hier registriert, damit wir vor den Tasten-Funktionen des Spiels drankommen.
  for (const art of ['keydown', 'keyup', 'keypress']) {
    window.addEventListener(art, e => {
      if (!offen) return;
      e.stopImmediatePropagation();
      if (art === 'keydown' && e.key === 'Escape') { e.preventDefault(); offen.close(); }
    }, true);
  }

  const domFertig = new Promise(ok => {
    if (document.readyState !== 'loading') ok();
    else document.addEventListener('DOMContentLoaded', ok, { once: true });
  });

  fetch(new URL('updates.json', skript.src), { cache: 'no-cache' })
    .then(r => r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status)))
    .then(daten => domFertig.then(() => pruefen(daten)))
    .catch(() => { /* offline oder Liste fehlt: Spiel laeuft einfach normal */ });

  function pruefen(daten) {
    const liste = ((daten.spiele || {})[spiel] || {}).updates || [];
    const neueste = liste.reduce((m, u) => u.zeit > m ? u.zeit : m, '');
    let alt = null;
    try { alt = JSON.parse(localStorage.getItem(SCHLUESSEL)); } catch (e) { /* kaputt: wie erster Besuch */ }
    const merken = () => {
      try { localStorage.setItem(SCHLUESSEL, JSON.stringify({ gesehen: neueste, besuch: Date.now() })); } catch (e) { /* Speicher gesperrt */ }
    };
    // "gesehen" ist der neueste gezeigte Eintrag, nicht die Uhr des Spielers: so geht kein Update verloren
    const neu = allesZeigen ? liste : alt ? liste.filter(u => u.zeit > (alt.gesehen || '')) : [];
    if (!neu.length) { merken(); return; }
    zeigen(neu.slice().sort((a, b) => a.zeit < b.zeit ? 1 : -1), alt && alt.besuch, merken);
  }

  const datum = t => new Date(t).toLocaleDateString('de-AT', { day: 'numeric', month: 'long', year: 'numeric' });

  function el(name, klasse, text) {
    const e = document.createElement(name);
    if (klasse) e.className = klasse;
    if (text) e.textContent = text;
    return e;
  }

  // Haelt die Spielschleife an und liefert die Funktion zum Fortsetzen
  function anhalten() {
    const raf = window.requestAnimationFrame, caf = window.cancelAnimationFrame;
    const wartend = new Map(), echte = new Map();
    let nr = 0;
    window.requestAnimationFrame = cb => { wartend.set(--nr, cb); return nr; };
    window.cancelAnimationFrame = id => {
      if (id < 0) {
        wartend.delete(id);
        if (echte.has(id)) caf.call(window, echte.get(id));
      } else caf.call(window, id);
    };
    return () => {
      window.requestAnimationFrame = raf;
      for (const [id, cb] of wartend) echte.set(id, raf.call(window, cb));
      wartend.clear();
    };
  }

  function zeigen(neu, besuch, merken) {
    const huelle = el('div');
    huelle.style.cssText = 'all:initial';
    const wurzel = huelle.attachShadow({ mode: 'open' });
    const stil = el('style');
    stil.textContent = CSS_TEXT;
    const d = el('dialog');
    d.setAttribute('aria-labelledby', 'titel');

    const kopf = el('header');
    const name = document.title.split(/\s+[–—|·-]\s+/)[0].trim() || 'diesem Spiel';
    const titel = el('h2', '', 'Neu in ' + name);
    titel.id = 'titel';
    kopf.append(titel, el('p', '', besuch
      ? 'Das hat sich seit deinem letzten Besuch am ' + datum(besuch) + ' geändert:'
      : 'Das hat sich geändert:'));

    const inhalt = el('div', 'inhalt');
    let letzterTag = '', ul;
    for (const u of neu) {
      const tag = datum(u.zeit.replace(' ', 'T') + 'Z');
      if (tag !== letzterTag) {
        ul = el('ul');
        inhalt.append(el('h3', '', tag), ul);
        letzterTag = tag;
      }
      for (const text of u.neu) ul.append(el('li', '', text));
    }

    const fuss = el('footer');
    const los = el('button', '', 'Weiterspielen');
    los.type = 'button';
    los.autofocus = true;
    los.onclick = () => d.close();
    fuss.append(los);
    d.append(kopf, inhalt, fuss);
    wurzel.append(stil, d);

    // Klicks und Beruehrungen im Dialog nicht ans Spiel weitergeben
    for (const art of ['click', 'mousedown', 'mouseup', 'pointerdown', 'pointerup', 'pointermove', 'mousemove',
      'touchstart', 'touchmove', 'touchend', 'wheel', 'contextmenu']) {
      huelle.addEventListener(art, e => e.stopPropagation(), { passive: true });
    }

    document.body.append(huelle);
    const weiter = anhalten();
    try { d.showModal(); } catch (e) { weiter(); huelle.remove(); return; }
    offen = d;
    d.addEventListener('close', () => {
      offen = null;
      merken();
      huelle.remove();
      weiter();
    }, { once: true });
  }

  const CSS_TEXT = `
    *{box-sizing:border-box;margin:0;padding:0}
    dialog{margin:auto;width:min(460px,calc(100vw - 24px));max-height:min(620px,calc(100vh - 24px));
      max-height:min(620px,calc(100dvh - 24px));border:1px solid #2a2a4d;border-radius:18px;overflow:hidden;
      background:#15152a;color:#ecebff;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
      text-align:left;box-shadow:0 24px 70px #000a;cursor:auto;user-select:none;-webkit-user-select:none;touch-action:auto}
    dialog[open]{display:flex;flex-direction:column}
    dialog::backdrop{background:#05050ccc}
    header{padding:20px 22px 14px;border-bottom:1px solid #2a2a4d}
    h2{font-size:22px;line-height:1.25;font-weight:800;overflow-wrap:anywhere}
    header p{margin-top:6px;color:#b3b1d6;font-size:15px}
    .inhalt{padding:16px 22px;overflow-y:auto;flex:1 1 auto;min-height:0;overscroll-behavior:contain;touch-action:pan-y}
    h3{font-size:14px;font-weight:600;color:#b3b1d6;margin-bottom:6px}
    ul{padding-left:20px;margin-bottom:16px}
    ul:last-child{margin-bottom:0}
    li{margin-bottom:6px;overflow-wrap:anywhere}
    li::marker{color:#22d3ee}
    footer{padding:14px 22px 18px;border-top:1px solid #2a2a4d}
    button{display:block;width:100%;min-height:46px;border:0;border-radius:12px;background:#6d4aff;color:#fff;
      font:700 16px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;cursor:pointer}
    button:hover{background:#7c5cff}
    button:focus-visible{outline:3px solid #22d3ee;outline-offset:2px}
    @media (max-height:420px){header{padding:12px 18px 8px}.inhalt{padding:10px 18px}footer{padding:8px 18px 10px}}
  `;
})();
