// Prüft die Geräteerkennung: node --test werkzeug/raumstation/geraet.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
Object.assign(globalThis, { matchMedia: () => ({ matches: false }), location: { search: '' }, screen: { width: 1920, height: 1080 }, document: { documentElement: { classList: { toggle() {} }, dataset: {} } }, addEventListener() {} });
const { erkenne } = await import('../../spiele/raumstation/geraet.js');
const WIN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0.0.0 Safari/537.36', MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.5 Safari/605.1.15';
const FAELLE = [
  ['iPhone', 'handy', { agent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) Mobile/15E148', finger: 5, grob: true, kurz: 393 }],
  ['Android-Handy', 'handy', { agent: 'Mozilla/5.0 (Linux; Android 10; K) Chrome/143.0.0.0 Mobile Safari/537.36', mobil: true, finger: 5, grob: true, kurz: 412 }],
  ['Samsung mit Stift', 'handy', { agent: 'Mozilla/5.0 (Linux; Android 10; K) Chrome/143.0.0.0 Mobile Safari/537.36', mobil: true, finger: 5, grob: true, maus: true, kurz: 412 }],
  ['Handy mit Desktopwebsite', 'handy', { agent: 'Mozilla/5.0 (X11; Linux x86_64) Chrome/143.0.0.0 Safari/537.36', finger: 5, grob: true, kurz: 412 }],
  ['Android-Tablet', 'tablet', { agent: 'Mozilla/5.0 (Linux; Android 10; K) Chrome/143.0.0.0 Safari/537.36', mobil: false, finger: 10, grob: true, kurz: 800 }],
  ['Tablet mit Desktopwebsite', 'tablet', { agent: 'Mozilla/5.0 (X11; Linux x86_64) Chrome/143.0.0.0 Safari/537.36', finger: 10, grob: true, kurz: 800 }],
  ['iPad als Mac', 'tablet', { agent: MAC, finger: 5, grob: true, kurz: 820 }],
  ['Windows-Tablet ohne Tastatur', 'tablet', { agent: WIN, finger: 10, grob: true, kurz: 800 }],
  ['Laptop', 'laptop', { agent: WIN, maus: true, kurz: 864 }],
  ['Laptop mit Touchscreen', 'laptop', { agent: WIN, finger: 10, maus: true, kurz: 864 }],
  ['Laptop mit Touchscreen, Finger zuerst gemeldet', 'laptop', { agent: WIN, finger: 10, grob: true, maus: true, kurz: 512 }],
  ['MacBook', 'laptop', { agent: MAC, maus: true, kurz: 900 }],
  ['Linux-Laptop', 'laptop', { agent: 'Mozilla/5.0 (X11; Linux x86_64) Firefox/145.0', maus: true, kurz: 1080 }],
  ['Chromebook mit Touchscreen', 'laptop', { agent: 'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) Chrome/143.0.0.0', finger: 10, maus: true, kurz: 768 }],
];
for (const [name, soll, daten] of FAELLE) test(name, () => assert.equal(erkenne(daten), soll));
