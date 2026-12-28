// Vollbild: Das Spiel füllt von der ersten Berührung an den ganzen Bildschirm, am Handy quer.
// Browser erlauben das nur direkt nach einem Tipp, Klick oder Tastendruck. Wer das Vollbild verlässt (Zurück-Geste, Escape),
// bekommt es mit der nächsten Berührung wieder, solange es in den Einstellungen an ist.
import { geraet } from './geraet.js';

const wurzel = document.documentElement;
export const vollbild = {
  moeglich: !!(document.fullscreenEnabled || document.webkitFullscreenEnabled), gewollt: false, wechselt: false,
  get an() { return !!(document.fullscreenElement || document.webkitFullscreenElement); },
  async rein() {
    if (!vollbild.moeglich || !vollbild.gewollt || vollbild.wechselt || navigator.userActivation && !navigator.userActivation.isActive) return;
    try { vollbild.wechselt = !vollbild.an; if (!vollbild.an) await (wurzel.requestFullscreen ? wurzel.requestFullscreen({ navigationUI: 'hide' }) : wurzel.webkitRequestFullscreen()); } catch { return; /* vom Gerät verweigert: es geht auch ohne */ } finally { vollbild.wechselt = false; }
    if (geraet.art !== 'laptop') screen.orientation?.lock?.('landscape').catch(() => {});
  },
  async raus() { try { if (vollbild.an) await (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch { /* schon draußen */ } },
  /** Einstellung aus dem Menü: true schaltet sofort ein */
  setze(w) { vollbild.gewollt = w; return w ? vollbild.rein() : vollbild.raus(); },
};
// Mit den Fingern zählt jede Berührung, mit der Maus nur Klicks auf Knöpfe: im Spiel gehört der Klick dem Schuss
addEventListener('pointerup', e => { if (e.pointerType !== 'mouse' && !e.target.closest?.('#o-vollbild')) vollbild.rein(); }, true);
