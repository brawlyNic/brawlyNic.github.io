// Welche Räume es gibt, wo das Spiel beginnt und wohin die Türen führen. Reihenfolge = Raumfolge der Handlung.
export const RAEUME = ['deck'];
export const START = 'deck';
export const TUEREN = {            // 'raum.tuer': Zielraum. Führt eine Tür in einen Raum, der noch fehlt, bleibt sie zu.
  'training.ausgang': 'deck',
  'deck.quartiertuer': 'gang',
  'gang.ausgang': 'fracht',
  'fracht.ausgang': 'garten',
  'garten.ausgang': 'labor',
  'labor.ausgang': 'reaktor',
  'reaktor.ausgang': 'deck',
};
