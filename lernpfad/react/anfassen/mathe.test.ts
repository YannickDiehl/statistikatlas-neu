// Aufruf: node --import tsx --test lernpfad/react/anfassen/*.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { deZahl, klemmen, kopfBeschriftung, normalDichte, stapeln } from './mathe';

test('normalDichte: Gipfel, Symmetrie und Fläche 1', () => {
  assert.equal(Math.round(normalDichte(0, 0, 1) * 1e4) / 1e4, 0.3989);
  assert.equal(normalDichte(3.3 - 0.7, 3.3, 1.49), normalDichte(3.3 + 0.7, 3.3, 1.49));
  let flaeche = 0;
  for (let x = -10; x < 20; x += 0.001) flaeche += normalDichte(x, 5, 1.35) * 0.001;
  assert.ok(Math.abs(flaeche - 1) < 1e-6, String(flaeche));
});

test('stapeln: Punkte bleiben bei ihrem Wert, neue stapeln sich darüber, frühere rutschen nicht', () => {
  assert.deepEqual(stapeln([10, 30, 12, 50, 11, 31], 5), [0, 0, 1, 0, 2, 1]);
  // Ein Präfix stapelt genauso wie der Anfang der ganzen Folge.
  const xs = [5, 7, 9, 5, 100, 6];
  assert.deepEqual(stapeln(xs.slice(0, 4), 3), stapeln(xs, 3).slice(0, 4));
});

test('deZahl und klemmen', () => {
  assert.equal(deZahl(-0.6, 2), '−0,60');
  assert.equal(deZahl(1530.25, 1), '1.530,3');
  assert.equal(klemmen(9, 0, 7), 7);
  assert.equal(klemmen(-1, 0, 7), 0);
});

test('kopfBeschriftung: weg von der Bezugslinie, im Bild, bei Enge eine Zeile höher (K05: 0 und 4,2 Prozentpunkte)', () => {
  const ref = { x: 340, text: 'kein Zusammenhang' };
  // breit: weit genug rechts der 0, eine Zeile
  assert.deepEqual(kopfBeschriftung({ ref, obs: { x: 476, text: 'deine Tabelle' }, links: 16, rechts: 664 }), { anker: 'start', x: 481, zweiteZeile: false });
  // schmal (390 px, Achse −10 bis 10): 4,2 liegt bei 270, die Beschriftung der 0 endet bei 253: noch eine Zeile
  assert.equal(kopfBeschriftung({ ref: { x: 195, text: 'kein Zusammenhang' }, obs: { x: 270, text: 'deine Tabelle' }, links: 16, rechts: 374 }).zweiteZeile, false);
  // näher an der 0 (etwa 2 Prozentpunkte): überlappt, also eine Zeile höher
  assert.deepEqual(kopfBeschriftung({ ref: { x: 195, text: 'kein Zusammenhang' }, obs: { x: 230, text: 'deine Tabelle' }, links: 16, rechts: 374 }),
    { anker: 'start', x: 235, zweiteZeile: true });
  // eine Zeile höher und über der 0 (K05 bei 390 px): an den rechten Rand, die Linie des Werts liegt unter dem Text
  assert.deepEqual(kopfBeschriftung({ ref: { x: 135, text: 'kein Zusammenhang' }, obs: { x: 185, text: 'deine Tabelle' }, links: 16, rechts: 254 }),
    { anker: 'end', x: 254, zweiteZeile: true, fuehrung: false });
  // am rechten Rand: auf die andere Seite der Linie
  assert.equal(kopfBeschriftung({ obs: { x: 360, text: 'deine Tabelle' }, links: 16, rechts: 374 }).anker, 'end');
  // links der Bezugslinie: nach links
  assert.equal(kopfBeschriftung({ ref, obs: { x: 200, text: 'deine Tabelle' }, links: 16, rechts: 664 }).anker, 'end');
  // links der Bezugslinie, aber am linken Rand: doch nach rechts
  assert.equal(kopfBeschriftung({ ref, obs: { x: 60, text: 'deine Tabelle' }, links: 16, rechts: 664 }).anker, 'start');
});
