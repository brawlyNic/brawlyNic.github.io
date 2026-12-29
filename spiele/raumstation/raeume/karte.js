// Welche Räume es gibt, wo das Spiel beginnt und wohin die Türen führen. Reihenfolge = Raumfolge der Handlung.
export const RAEUME = ['training', 'deck', 'gang', 'fracht', 'garten', 'labor', 'schacht', 'zentrale', 'reaktor', 'hangar', 'absturz', 'welt', 'schlucht', 'lager', 'wrack', 'hoehle', 'mine', 'kraftwerk', 'sternwarte', 'werkstatt', 'depot', 'bunker', 'hafen', 'rampe'];
export const START = 'training';
export const TUEREN = {            // 'raum.tuer': Zielraum. Führt eine Tür in einen Raum, der noch fehlt, bleibt sie zu.
  'training.ausgang': 'deck',
  'deck.quartiertuer': 'gang',
  'gang.ausgang': 'fracht',
  'fracht.ausgang': 'garten',
  'garten.ausgang': 'labor',
  'labor.ausgang': 'schacht',
  'schacht.ausgang': 'zentrale',
  'zentrale.ausgang': 'reaktor',
  'reaktor.ausgang': 'deck',
};
