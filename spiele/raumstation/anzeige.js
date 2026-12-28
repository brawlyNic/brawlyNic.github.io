// Text auf dem Schirm: Ziel, Wegmarken, Funk und Untertitel, Logbücher, Ende. Baut seine Elemente selbst.
import { Vector3 } from './three.min.js';
import { SPRECHER, LOGS } from './geschichte.js';

const STIL = `
#h-ziel{position:fixed;left:max(28px,env(safe-area-inset-left));top:max(22px,env(safe-area-inset-top));max-width:min(26em,56vw);pointer-events:none;text-shadow:0 1px 8px #000c;transition:opacity .4s}
#h-ziel b{display:block;font-size:21px;line-height:1.25;font-weight:600;text-wrap:balance}
#h-ziel span{display:block;font-size:30px;line-height:1.2;font-weight:600;font-variant-numeric:tabular-nums}
#h-ziel span.eilig{color:#ff7a5c}
#h-ziel.fertig b{opacity:.45;text-decoration:line-through}
#h-unten{position:fixed;left:50%;bottom:max(20px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(660px,calc(100vw - 56px));display:flex;flex-direction:column;align-items:center;gap:12px;pointer-events:none}
#h-funk{margin:0;padding:9px 16px 10px;background:#05080ad9;font-size:20px;line-height:1.35;text-align:center;text-wrap:pretty}
#h-funk small{display:block;font-size:16px;color:#aebdbd}
#h-funk b{font-weight:600}
#h-funk.schrift{font-size:23px;letter-spacing:.03em}
#h-wahl{margin:0;padding:12px 16px 14px;background:#05080aeb;width:100%;pointer-events:auto;text-wrap:pretty}
#h-wahl p{margin:0 0 8px;font-size:18px;color:#aebdbd}
#h-wahl button{display:block;width:100%;min-height:48px;margin:6px 0 0;padding:8px 14px;border:0;background:#ffffff14;color:inherit;font:inherit;font-size:20px;line-height:1.3;text-align:left;cursor:pointer}
#h-wahl button:hover,#h-wahl button:focus-visible{background:#ffffff2b}
#h-wahl kbd{font:inherit;font-weight:600;color:#ffb35c;margin-right:10px}
.touch #h-wahl kbd{display:none}
#h-pegel{width:min(300px,60vw);height:12px;background:#05080ad9;position:relative}
#h-pegel i{position:absolute;inset:0;background:#7fe6ff;transform-origin:0 50%}
#h-pegel i+i{background:#ffb35c;top:auto;height:4px}
#h-frost{position:fixed;inset:0;pointer-events:none;opacity:0;box-shadow:inset 0 0 26vmin 6vmin #cfeaf5}
#h-kapitel{position:fixed;left:50%;top:26%;transform:translateX(-50%);width:calc(100vw - 56px);text-align:center;font-size:clamp(38px,6vw,64px);line-height:1;font-weight:600;text-wrap:balance;text-shadow:0 2px 24px #000c;opacity:0;transition:opacity 1s}
#h-kapitel.an{opacity:1}
#h-schluss{background:#05080a;z-index:7}
#pause{background:#05080ad9;overflow-y:auto;touch-action:pan-y;justify-content:safe center}
#pause>*{flex:none}
.h-marke{position:fixed;left:0;top:0;pointer-events:none;text-align:center;font-size:16px;line-height:1.2;text-shadow:0 1px 6px #000;font-variant-numeric:tabular-nums}
.h-marke::before{content:"";display:block;width:13px;height:13px;margin:0 auto 5px;background:#ffb35c;box-shadow:0 0 0 2px #05080acc;transform:rotate(45deg)}
#archiv{touch-action:pan-y;width:min(620px,100%)}
#archiv details{border-top:1px solid #ffffff26}
#archiv summary{min-height:44px;display:flex;align-items:center;gap:12px;cursor:pointer;font-weight:600}
#archiv summary small{font-size:16px;font-weight:400;color:#aebdbd}
#archiv p{margin:0 0 10px}
@media(max-height:480px){#h-funk{font-size:18px;padding:6px 14px}#h-ziel b{font-size:18px}#h-unten{gap:7px;bottom:12px;width:min(480px,50vw)}}
@media(orientation:landscape){.touch #h-ziel{max-width:calc(50vw - 110px)}}
@media(orientation:portrait){.touch #h-unten{bottom:270px}.touch #hinweis{bottom:400px}}`;

const bau = (tag, id, eltern, html = '') => { const e = document.createElement(tag); if (id) e.id = id; e.innerHTML = html; eltern.append(e); return e; };
const DAUER = t => 1.5 + t.length * .062;       // Lesezeit eines Untertitels in Sekunden

/** spiel: Gerüst. laden() setzt am Speicherpunkt fort, neu() führt nach dem Ende ins Hauptmenü */
export function anzeige(spiel, laden, neu) {
  const $ = id => document.getElementById(id), { kamera, klang, hud } = spiel, knopf = $('benutzen');
  bau('style', '', document.head, STIL);
  const zielFeld = bau('div', 'h-ziel', hud, '<b></b><span hidden></span>'), titelFeld = bau('div', 'h-kapitel', hud), unten = bau('div', 'h-unten', hud);
  const funkFeld = bau('p', 'h-funk', unten); funkFeld.hidden = true; funkFeld.setAttribute('aria-live', 'polite');
  // Kurze Hinweise („+ 24 Schuss“) rücken über den Untertitel, statt darauf zu liegen
  new ResizeObserver(() => { const h = $('hinweis'); h.style.bottom = ''; if (unten.offsetHeight) h.style.bottom = `max(${getComputedStyle(h).bottom}, ${Math.round(innerHeight - unten.getBoundingClientRect().top + 10)}px)`; }).observe(unten);
  const wahlFeld = bau('div', 'h-wahl', unten), pegelFeld = bau('div', 'h-pegel', unten, '<i></i><i></i>'), frostFeld = bau('div', 'h-frost', hud); wahlFeld.hidden = pegelFeld.hidden = true; let waehlen = null;
  // Zahlentasten gehören während einer Frage der Antwort, sonst würden sie die Waffe wechseln
  addEventListener('keydown', e => { const n = /^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1]; if (!waehlen || !n || !spiel.laeuft) return; e.preventDefault(); e.stopImmediatePropagation(); if (n <= wahlFeld.querySelectorAll('button').length && !e.repeat) waehlen(n - 1); }, true);
  const schluss = bau('div', 'h-schluss', document.body, '<h2></h2><p></p><button class="haupt"></button>'); schluss.className = 'schirm'; schluss.hidden = true;
  const archivFeld = $('archiv');                // Seite „Logbücher“ in menue.js
  const p = new Vector3(), marken = []; let reihe = [], jetzt = null, rest = 0, orte = [], meiner = null, titelUhr;

  const a = {
    /** Zeilen: [Sprecher, Text oder Liste von Schnipseln]. Das Promise ist erfüllt, wenn alles gezeigt wurde. */
    funk: (zeilen, kopf) => new Promise(fertig => {
      zeilen.forEach(([wer, t], i) => reihe.push({ wer, kopf, text: Array.isArray(t) ? t.join(' … ') : t, fertig: i === zeilen.length - 1 ? fertig : null }));
      if (!zeilen.length) fertig();
    }),
    /** Ist alles gesagt? */
    leer: () => !jetzt && !reihe.length,
    stille() { spiel.stimme?.stopp?.(); const alle = [jetzt, ...reihe]; reihe = []; jetzt = null; rest = 0; funkFeld.hidden = true; alle.forEach(z => z?.fertig?.()); },
    ziel(t) { zielFeld.classList.remove('fertig'); zielFeld.firstChild.textContent = t || ''; },
    erledigt() { zielFeld.classList.add('fertig'); klang?.erledigt?.(); },
    uhr(sek, eilig) { const u = zielFeld.lastChild; u.hidden = sek == null; if (sek == null) return; const n = Math.ceil(sek), t = `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; if (u.textContent !== t) u.textContent = t; u.classList.toggle('eilig', eilig); },
    marken(l) { orte = l; },
    /** Frage mit Antworten, fn(Nummer ab 0). null schließt sie. Am Rechner mit den Zifferntasten, am Handy mit dem Finger */
    wahl(frage, texte, fn) {
      waehlen = frage ? fn : null; wahlFeld.hidden = !frage; wahlFeld.textContent = ''; if (!frage) return;
      bau('p', '', wahlFeld).textContent = frage;
      texte.forEach((t, i) => { const b = bau('button', '', wahlFeld, `<kbd>${i + 1}</kbd>`); b.type = 'button'; b.append(t); b.onclick = () => waehlen?.(i); });
    },
    /** Signalstärke 0 bis 1 und wie lange die Richtung schon gehalten wird, null blendet aus */
    pegel(k, halt = 0) { pegelFeld.hidden = k == null; if (k == null) return; pegelFeld.firstChild.style.transform = `scaleX(${k.toFixed(2)})`; pegelFeld.lastChild.style.transform = `scaleX(${halt.toFixed(2)})`; },
    frost(k) { frostFeld.style.opacity = (k * .8).toFixed(2); },
    // Der gemeinsame Knopf gehört auch den Türen: fremde Einträge bleiben stehen
    griff(g) {
      if (meiner && spiel.benutzen !== meiner) meiner = null;
      if (!g) { if (meiner) { spiel.benutzen = meiner = null; knopf.style.backgroundImage = ''; } return; }
      if (!meiner && spiel.benutzen) return;
      if (meiner?.text !== g.text) spiel.benutzen = meiner = { text: g.text, tun() {} };
      const k = (g.anteil * 100).toFixed(1); knopf.style.backgroundImage = g.anteil ? `linear-gradient(90deg,#e2682a ${k}%,#0000 ${k}%)` : '';
    },
    meldung: t => spiel.hinweis(t),
    kapitel(titel) { clearTimeout(titelUhr); titelFeld.textContent = titel; titelFeld.classList.add('an'); zielFeld.style.opacity = 0; titelUhr = setTimeout(() => { titelFeld.classList.remove('an'); titelUhr = setTimeout(() => { zielFeld.style.opacity = 1; }, 2600); }, 5000); /* dann ist der Ortsname oben links weg */ },
    archiv(ids) {
      archivFeld.textContent = '';
      for (const id of [...ids].reverse()) {
        const l = LOGS[id], d = bau('details', '', archivFeld, '<summary><span></span><small></small></summary>');
        d.querySelector('span').textContent = l.titel; d.querySelector('small').textContent = `${SPRECHER[l.wer].name}, Tag ${l.tag}`;
        for (const t of l.text) bau('p', '', d).textContent = t;
      }
    },
    schirm(titel, text, knopfText, tun) {
      if (spiel.laeuft) $('menue').click();         // hält Spiel und Ton an, der Schirm liegt über der Pause
      schluss.querySelector('h2').textContent = titel; schluss.querySelector('p').textContent = text; schluss.hidden = false;
      const b = schluss.querySelector('button'); b.textContent = knopfText; b.onclick = () => { schluss.hidden = true; $('weiter').click(); tun(); };
    },
    verloren: grund => a.schirm('Verloren', grund, 'Vom Speicherpunkt weiter', laden),
    ende(ganz, zeit) {
      const min = Math.max(1, Math.round(zeit / 60)), dauer = min === 1 ? '1 Minute' : `${min} Minuten`;
      a.schirm(ganz ? 'Es ist still auf Nyx' : 'Fortsetzung folgt', ganz ? `Du hast die Geschichte in ${dauer} durchgespielt.` : `Hier endet die Geschichte vorerst. Gespielt: ${dauer}.`, 'Zum Hauptmenü', neu);
    },

    takt(dt) {
      if ((rest -= dt) <= 0 && (jetzt || reihe.length)) {
        const alt = jetzt; jetzt = reihe.shift() || null; funkFeld.hidden = !jetzt;
        if (jetzt) {
          const w = SPRECHER[jetzt.wer]; funkFeld.textContent = ''; funkFeld.className = w.art === 'schrift' ? 'schrift' : ''; rest = DAUER(jetzt.text);
          const d = w.art === 'stimme' ? spiel.stimme?.(jetzt.wer, jetzt.text) || 0 : 0; if (d) rest = Math.max(rest, d + .5); if (reihe[0]) spiel.stimme?.bereit?.(reihe[0].wer, reihe[0].text);
          if (jetzt.kopf) bau('small', '', funkFeld).textContent = jetzt.kopf;
          if (w.art !== 'schrift' || jetzt.kopf) { const b = bau('b', '', funkFeld); b.textContent = w.name + ': '; b.style.color = w.farbe; } else funkFeld.style.color = w.farbe;
          if (w.art !== 'schrift') funkFeld.style.color = ''; funkFeld.append(jetzt.text); klang?.funk?.(jetzt.wer);
        }
        alt?.fertig?.();
      }
      const b = innerWidth, hh = innerHeight; while (marken.length < orte.length) { const m = bau('div', '', hud); m.className = 'h-marke'; marken.push(m); }
      marken.forEach((m, i) => {
        const o = orte[i]; m.hidden = !o; if (m.hidden) return;
        p.set(o[0], o[1] + .35, o[2]); const d = Math.hypot(o[0] - kamera.position.x, o[2] - kamera.position.z);
        if (d < 1.9) { m.hidden = true; return; }
        p.applyMatrix4(kamera.matrixWorldInverse); const hinten = p.z > -.1; p.applyMatrix4(kamera.projectionMatrix);
        let x = hinten ? (p.x > 0 ? -2 : 2) : p.x, y = hinten ? 0 : p.y;          // hinter dem Rücken: an den näheren Rand
        x = Math.max(28, Math.min(b - 28, (x + 1) / 2 * b)); y = Math.max(90, Math.min(hh - 120, (1 - y) / 2 * hh));
        m.style.transform = `translate(${x}px,${y}px) translate(-50%,-10px)`; const t = Math.round(d) + ' m'; if (m.textContent !== t) m.textContent = t;
      });
    },
  };
  return a;
}
