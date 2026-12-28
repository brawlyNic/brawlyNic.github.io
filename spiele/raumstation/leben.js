// Lebenspunkte des Spielers: Treffer, Blut am Rand des Blickfelds, Herzschlag, Erholung und Tod.
const MAX = 100, ERHOLUNG = 45, PAUSE = 6;          // von allein heilt man nur bis ERHOLUNG
const CSS = `
#leben{position:absolute;left:max(24px,env(safe-area-inset-left));bottom:max(22px,env(safe-area-inset-bottom));width:min(188px,26vw);transition:opacity .5s;text-shadow:0 1px 6px #000c}
#leben.voll{opacity:.28}#leben b{display:block;font-size:26px;line-height:1;font-weight:600}
#leben i{display:block;height:4px;margin-top:6px;background:#ffffff2e}#leben i::before{content:"";display:block;height:100%;width:calc(var(--l,1)*100%);background:#dfe8e6;transition:width .2s}
#leben.wenig b{color:#ff6a4a}#leben.wenig i::before{background:#ff4a2a}
#blut{position:fixed;inset:0;pointer-events:none;opacity:0}#blut canvas{position:absolute;inset:0;width:100%;height:100%}
#trefferseite{position:fixed;left:50%;top:50%;width:min(64vh,64vw);height:min(64vh,64vw);margin:calc(min(64vh,64vw)/-2) 0 0 calc(min(64vh,64vw)/-2);pointer-events:none;opacity:0;border-radius:50%;
  background:conic-gradient(from -34deg,#d3200c00 0,#d3200ccc 34deg,#d3200c00 68deg,#d3200c00 360deg);-webkit-mask:radial-gradient(closest-side,#0000 86%,#000 90%,#000 96%,#0000 100%);mask:radial-gradient(closest-side,#0000 86%,#000 90%,#000 96%,#0000 100%)}
.touch #leben{left:50%;bottom:auto;top:max(14px,env(safe-area-inset-top));transform:translateX(-50%);width:150px;text-align:center}.touch #leben b{font-size:20px}.touch #leben.voll{opacity:0}
@media(orientation:portrait){.touch #leben{left:auto;right:max(12px,env(safe-area-inset-right));top:calc(max(14px,env(safe-area-inset-top)) + 62px);transform:none;width:110px;text-align:right}}
@media print{#blut,#trefferseite{display:none}}`;

function blutbild() {          // Spritzer und Schlieren am Rand, die Mitte bleibt frei
  const c = document.createElement('canvas'); c.width = 640; c.height = 360; const g = c.getContext('2d'), z = (a, b) => a + Math.random() * (b - a), v = g.createRadialGradient(320, 180, 120, 320, 180, 380);
  v.addColorStop(0, 'rgba(70,2,2,0)'); v.addColorStop(.55, 'rgba(70,2,2,.35)'); v.addColorStop(1, 'rgba(34,0,0,.95)'); g.fillStyle = v; g.fillRect(0, 0, 640, 360);
  for (let i = 0; i < 120; i++) { const a = z(0, 6.283), r = z(.82, 1.15), x = 320 + Math.cos(a) * 320 * r, y = 180 + Math.sin(a) * 180 * r, s = z(2, 22) * Math.random(); g.fillStyle = `rgba(${z(60, 110) | 0},0,0,${z(.25, .7)})`; g.beginPath(); for (let k = 0; k <= 9; k++) { const w = k / 9 * 6.283, q = s * z(.6, 1.3); g.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q * 1.3); } g.fill(); if (Math.random() < .2) g.fillRect(x, y, z(1, 3), z(10, 60)); }
  return c;
}

export function lebenspunkte(spiel, ton) {
  const stil = document.createElement('style'); stil.textContent = CSS; document.head.append(stil);
  const el = document.createElement('div'); el.id = 'leben'; el.innerHTML = '<b></b><i></i>'; el.setAttribute('aria-label', 'Lebenspunkte'); const rand = document.createElement('div'); rand.id = 'blut'; rand.append(blutbild()); const seite = document.createElement('div'); seite.id = 'trefferseite'; spiel.hud.append(rand, seite, el);
  let punkte = MAX, seit = 99, rot = 0, zeiger = 0, ort = null, herz = 0, tot = false, kipp = 0, sturz = null; const ich = spiel.ich;
  const zeigen = () => { const p = Math.ceil(punkte); el.firstElementChild.textContent = p; el.style.setProperty('--l', punkte / MAX); el.classList.toggle('voll', p >= MAX); el.classList.toggle('wenig', p <= 30); }; zeigen();
  function puls(laut) { const c = spiel.klang.ctx; if (!c || c.state !== 'running') return; for (const [w, g] of [[0, 1], [.16, .7]]) { const t = c.currentTime + w, o = c.createOscillator(), a = c.createGain(); o.frequency.setValueAtTime(62, t); o.frequency.exponentialRampToValueAtTime(34, t + .12); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(laut * g, t + .012); a.gain.exponentialRampToValueAtTime(.0001, t + .2); o.connect(a).connect(spiel.klang.ausgang); o.start(t); o.stop(t + .22); } }
  const leben = {
    max: MAX, unverwundbar: false, haerte: 1, get punkte() { return punkte; }, get tot() { return tot; },
    /** ort: woher der Schaden kommt (Vector3), satz: Text, falls der Spieler daran stirbt */
    schaden(menge, von, satz) {
      if (tot || leben.unverwundbar || spiel.kameraFuehrung || !(menge > 0)) return; menge *= leben.haerte * spiel.schwere * (spiel.geraet.touch ? .75 : 1); punkte = Math.max(0, punkte - menge); seit = 0; rot = Math.min(1, rot + .25 + menge / 45); ort = von ? { x: von.x, z: von.z } : null; zeiger = von ? 1 : 0; kipp += (Math.random() < .5 ? -1 : 1) * Math.min(.16, menge / 260) * ich.bewegung;
      spiel.waffen?.ruetteln?.(Math.min(.8, menge / 45)); if (spiel.amHandy) navigator.vibrate?.(Math.min(120, 20 + menge * 2)); ton.spiele('schlag', null, { laut: Math.min(1, .35 + menge / 60), hall: .2 }); zeigen(); spiel.melde('verletzt', menge, von); if (punkte <= 0) sterben(satz);
    },
    heilen(menge) { if (tot) return 0; const v = punkte; punkte = Math.min(MAX, punkte + menge); zeigen(); return punkte - v; },
    voll() { punkte = MAX; tot = false; rot = zeiger = kipp = 0; seit = 99; if (sturz) { if (spiel.kameraFuehrung === sturz) spiel.kameraFuehrung = null; sturz = null; } if (spiel.waffen) spiel.waffen.gesperrt = false; zeigen(); malen(); },
  };
  function sterben(satz = 'Es hat dich gehört.') {
    tot = true; if (spiel.waffen) spiel.waffen.gesperrt = true; const k = spiel.kamera, p = k.position.clone(), r = k.rotation.clone(), b = spiel.raum.boden(ich.x, ich.z), s = Math.random() < .5 ? -1 : 1; let t = 0, gesagt = false; ich.loslassen?.();
    // Der Blick kippt zur Seite auf den Boden
    sturz = (dt, kam) => { t += dt; const f = Math.min(1, t / .85), e = f * f; kam.position.set(p.x, p.y + (b + .17 - p.y) * e, p.z); kam.rotation.set(r.x * (1 - e) + .1 * e, r.y + s * .2 * e, s * 1.35 * e + (t > .85 ? s * .05 * Math.sin((t - .85) * 14) * Math.exp(-(t - .85) * 6) : 0)); if (t > 1.9 && !gesagt) { gesagt = true; spiel.melde('tot', satz); if (!spiel.handlung && !leben.beiTod) neustart(); else leben.beiTod?.(satz); } };
    spiel.kameraFuehrung = sturz; ton.spiele('beben', null, { laut: .7 });
  }
  /** Nur ohne Handlung: den Raum von vorn beginnen */
  async function neustart() { const n = spiel.raum.name; await spiel.wechseln(n); leben.voll(); }
  function malen() { const not = Math.max(0, 1 - punkte / 38); rand.style.opacity = Math.min(1, Math.max(rot * .85, not * (.62 + .16 * Math.sin(herz * 6.283)))).toFixed(3); seite.style.opacity = Math.min(1, zeiger * 1.4).toFixed(3); }
  spiel.an('raum', () => leben.voll());
  spiel.an('takt', dt => {
    seit += dt; if (!tot && seit > PAUSE && punkte < ERHOLUNG) { punkte = Math.min(ERHOLUNG, punkte + dt * 6); zeigen(); }
    const vorher = rot + zeiger; rot *= Math.exp(-dt * 1.7); zeiger = Math.max(0, zeiger - dt * .7); if (punkte < 38 && !tot) { const alt = herz; herz += dt * (1.15 + (38 - punkte) / 34); if (Math.floor(herz) !== Math.floor(alt)) puls(.5 * (1 - punkte / 60)); }
    if (ort && zeiger > 0) { const w = Math.atan2(ort.x - ich.x, -(ort.z - ich.z)) + ich.drehung; seite.style.transform = `rotate(${w}rad)`; } if (vorher > .01 || punkte < 38) malen();
    if (Math.abs(kipp) > .0005 && !spiel.kameraFuehrung) { kipp *= Math.exp(-dt * 7); spiel.kamera.rotation.z += kipp; spiel.kamera.rotation.x -= Math.abs(kipp) * .5; }
  });
  return leben;
}
