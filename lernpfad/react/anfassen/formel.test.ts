// Formel zum Einsetzen: Rechenteil (formel.ts). Beispiele: Cramér-V aus K06 und der Beitrag einer Zelle zu Chi-Quadrat aus K05,
// in dem „erwartet“ zweimal steht.
import test from 'node:test';
import assert from 'node:assert/strict';
import { anzahlIn, aufzaehlen, falschePlaetze, fehlendePlaetze, naechsterFreier, plaetzeIn, type FormelPlatz, type FormelTeil } from './formel';

const V: FormelTeil[] = [{ wurzel: [{ bruch: [[{ platz: 'chi' }], [{ platz: 'n' }, '×', { klammer: [{ platz: 'k' }, '−', '1'] }]] }] }];
const BEITRAG: FormelTeil[] = [{ bruch: [[{ hoch: [{ klammer: [{ platz: 'b' }, '−', { platz: 'e' }] }], exponent: '2' }], [{ platz: 'e' }]] }];
const P: Record<string, FormelPlatz> = {
  chi: { name: 'Chi-Quadrat', zeichen: 'χ²', farbe: 'lila', richtig: 18.95, text: '18,95', toleranz: 0.001 },
  n: { name: 'n, die Befragten', zeichen: 'n', farbe: 'blau', richtig: 100, text: '100' },
  k: { name: 'k', farbe: 'gelb', richtig: 2, text: '2' },
};

test('Formel: Plätze in der Reihenfolge der Formel, jeder einmal; mehrfach stehende Plätze werden gezählt', () => {
  assert.deepEqual(plaetzeIn(V), ['chi', 'n', 'k']);
  assert.deepEqual(plaetzeIn(BEITRAG), ['b', 'e']);
  assert.equal(anzahlIn(BEITRAG, 'e'), 2);
  assert.equal(anzahlIn(V, 'k'), 1);
});

test('Formel: der nächste freie Platz läuft im Kreis und überspringt volle', () => {
  const r = ['chi', 'n', 'k'];
  assert.equal(naechsterFreier(r, {}), 'chi');
  assert.equal(naechsterFreier(r, { chi: { wert: 1, text: '1' } }, 'chi'), 'n');
  assert.equal(naechsterFreier(r, { n: { wert: 1, text: '1' } }, 'k'), 'chi');
  assert.equal(naechsterFreier(r, { chi: { wert: 1, text: '1' }, k: { wert: 1, text: '1' } }, 'k'), 'n');
  assert.equal(naechsterFreier(r, { chi: { wert: 1, text: '1' }, n: { wert: 1, text: '1' }, k: { wert: 1, text: '1' } }, 'n'), null);
});

test('Formel: fehlende und falsche Plätze, Toleranz für gerundete Werte', () => {
  const r = plaetzeIn(V);
  assert.deepEqual(fehlendePlaetze(r, { n: { wert: 100, text: '100' } }), ['chi', 'k']);
  const w = { chi: { wert: 18.95, text: '18,95' }, n: { wert: 80, text: '80' }, k: { wert: 3, text: '3' } };
  assert.deepEqual(falschePlaetze(r, P, w), ['n', 'k']);
  assert.deepEqual(falschePlaetze(r, P, { ...w, n: { wert: 100, text: '100' }, k: { wert: 2, text: '2' } }), []);
  assert.deepEqual(falschePlaetze(r, P, { chi: { wert: 18.9505, text: '18,95' } }), []);
  assert.equal(aufzaehlen(['A', 'B', 'C']), 'A, B und C');
  assert.equal(aufzaehlen(['A']), 'A');
});
