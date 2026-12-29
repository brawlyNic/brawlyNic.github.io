// Motorrad oder Jeep als Ausstellungsstück in einem Innenraum. Gefahren wird draußen, dort übernimmt fahrzeuge.js
import { modell, fahrzeugstoff } from './fahrzeug-modelle.js';

export async function fahrzeugImRaum(spiel, raum, art, ort, drehung, sichtbar = true) {
  try {
    const m = await modell(art, fahrzeugstoff(spiel.bilder)); if (spiel.raum !== raum) { m.weg(); return null; }
    const g = m.gruppe; g.position.fromArray(ort); g.rotation.y = drehung; g.visible = sichtbar; m.besetzt(false, false); m.tafel.zeige(0, 0, false, '', 0); raum.gruppe.add(g); const aus = spiel.beleuchte?.(g, { hoehe: 1 }); spiel.an('verlassen', () => aus?.()); return m;
  } catch (f) { console.warn('Fahrzeug im Raum', f); return null; }
}
