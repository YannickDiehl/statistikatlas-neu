// Aufruf: node --import tsx --test lernpfad/react/anfassen/*.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { pruefAnteilDrin, pruefBaender, pruefFastAlle, pruefZweiVonDrei } from './pruefen';

test('pruefBaender: Richtung je Band, ohne Lösung', () => {
  const g = [{ name: 'Gruppe A', soll: 1.49 }, { name: 'Gruppe B', soll: 1.35 }];
  assert.deepEqual(pruefBaender(g.map((b, i) => ({ ...b, halb: [1.5, 1.4][i] })), 0.3), { ok: true });
  assert.deepEqual(pruefBaender(g.map((b, i) => ({ ...b, halb: [2.5, 2][i] })), 0.3),
    { ok: false, hinweis: 'Gruppe A: dein Band ist zu breit. Gruppe B: dein Band ist zu breit.' });
  assert.deepEqual(pruefBaender(g.map((b, i) => ({ ...b, halb: [0.8, 1.4][i] })), 0.3), { ok: false, hinweis: 'Gruppe A: dein Band ist zu schmal.' });
  assert.deepEqual(pruefBaender([{ halb: 3, soll: 1 }], 0.3), { ok: false, hinweis: 'Dein Band ist zu breit.' });
});

test('pruefZweiVonDrei: Texte wie K07 (Stichproben ziehen)', () => {
  assert.deepEqual(pruefZweiVonDrei({ drin: 3, gesamt: 3, noetig: 50, was: 'Unterschieden' }), {
    ok: false, unvollstaendig: true, hinweis: 'Zieh zuerst alle 50 Stichproben, damit genug Punkte zum Abzählen da sind. Bisher sind es 3.',
  });
  assert.deepEqual(pruefZweiVonDrei({ drin: 12, gesamt: 50, noetig: 50, was: 'Unterschieden' }),
    { ok: false, hinweis: 'In deinem Band liegen 12 von 50 Unterschieden. Das sind zu wenige: Dein Band ist zu schmal.' });
  assert.deepEqual(pruefZweiVonDrei({ drin: 49, gesamt: 50, was: 'Unterschieden' }),
    { ok: false, hinweis: 'In deinem Band liegen 49 von 50 Unterschieden. Das sind zu viele: Dein Band ist zu breit.' });
  // Grenzen 55 % und 80 % zählen mit.
  for (const drin of [28, 34, 40]) assert.equal(pruefZweiVonDrei({ drin, gesamt: 50, was: 'x' }).ok, true, String(drin));
  for (const drin of [27, 41]) assert.equal(pruefZweiVonDrei({ drin, gesamt: 50, was: 'x' }).ok, false, String(drin));
});

test('pruefFastAlle und eigene Grenzen', () => {
  assert.equal(pruefFastAlle({ drin: 95, gesamt: 100, was: 'Unterschieden' }).ok, true);
  assert.deepEqual(pruefFastAlle({ drin: 80, gesamt: 100, was: 'Unterschieden' }),
    { ok: false, hinweis: 'Zwischen deinen Grenzen liegen 80 von 100 Unterschieden. Das sind zu wenige: Deine Grenzen liegen zu eng.' });
  assert.deepEqual(pruefFastAlle({ drin: 100, gesamt: 100, was: 'Unterschieden' }),
    { ok: false, hinweis: 'Zwischen deinen Grenzen liegen 100 von 100 Unterschieden. Das sind zu viele: Deine Grenzen liegen zu weit auseinander.' });
  assert.equal(pruefAnteilDrin({ drin: 9, gesamt: 10, was: 'Befragten', min: 0.6, max: 0.75 }).ok, false);
  assert.equal(pruefAnteilDrin({ drin: 0, gesamt: 0, was: 'Befragten', min: 0.6, max: 0.75 }).ok, false);
});
