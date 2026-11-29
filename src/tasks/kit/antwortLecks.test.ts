import test from 'node:test';
import assert from 'node:assert/strict';
import { antwortLecks, antwortTokens, ersetze, nennt, veralteteErsetzungen, zahlTokens } from './antwortLecks';

test('zahlTokens: R and German notation within the tolerance, thousands, real minus', () => {
  assert.ok(zahlTokens(0.465, 0.001).includes('46,5') && zahlTokens(0.346, 0.001).includes('34,6'));
  assert.ok(zahlTokens(0.06, 0.001).includes('0.060') && zahlTokens(0.06, 0.001).includes('6 %'));
  assert.ok(zahlTokens(-0.14, 0.001).includes('0,140') && zahlTokens(-0.14, 0.001).includes('−0.140') && zahlTokens(-0.405, 0.01).includes('0,405'));
  assert.ok(!zahlTokens(0.06, 0.001).includes('6'), 'keine einzelne Ziffer');
  assert.ok(zahlTokens(5.543, 0.005).includes('5,54'));
  assert.ok(!zahlTokens(0.346, 0.001).includes('0,35'));
  assert.ok(zahlTokens(3575).includes('3.575'));
  assert.ok(zahlTokens(-0.14, 0.001).includes('−0,140') && zahlTokens(-0.14, 0.001).includes('-0,14'));
});

test('nennt: whole numbers only, not inside a longer number', () => {
  assert.ok(nennt('Steigung 0,465 Punkte', '0,465'));
  assert.ok(!nennt('Steigung 0,4652', '0,465'));
  assert.ok(!nennt('10,465', '0,465'));
  assert.ok(nennt('in Stufe 6.', 'Stufe 6'));
});

test('antwortLecks finds a stem, an option and a feedback that name another answer; allowed pairs and own texts are fine', () => {
  type Q = { id: string; kind: string; target: unknown; tolerance?: number; options?: { value: string; label: string }[]; label: string; right: string };
  const fragen: Q[] = [
    { id: 'x', kind: 'number', target: 0.465, tolerance: 0.001, label: 'Wie groß ist die Steigung?', right: 'Genau: 0,465.' },
    { id: 'y', kind: 'choice', target: 'a', options: [{ value: 'a', label: 'je Stufe höher' }, { value: 'b', label: 'um 0,465 Prozent' }], label: 'Was heißt die Steigung 0,465?', right: 'Ja, je Stufe höher.' },
    { id: 'z', kind: 'number', target: 2, label: 'Wie viele?', right: 'Zwei, und die Antwort je Stufe höher.' },
  ];
  const texte = (q: Q): [string, string][] => [['Stamm', q.label], ['richtig', q.right], ...(q.options ?? []).map(o => [`Option ${o.value}`, o.label] as [string, string])];
  const lecks = antwortLecks({ fragen, texte, immer: [['Hilfe', 'Nimm 0,465.']] });
  assert.deepEqual(lecks.sort(), [
    'Hilfe nennt die Antwort von x: „0,465“',
    'y Option b nennt die Antwort von x: „0,465“',
    'y Stamm nennt die Antwort von x: „0,465“',
    'z richtig nennt die Antwort von y: „je Stufe höher“',
  ].sort());
  assert.deepEqual(antwortLecks({ fragen, texte, erlaubt: (q, g) => g.id === 'x' || q.id === 'z' }), []);
  assert.deepEqual(antwortTokens(fragen[1], t => t.toUpperCase()), ['JE STUFE HÖHER']);
});

test('ersetze and veralteteErsetzungen', () => {
  assert.equal(ersetze('a b a', [['a', 'c']]), 'c b c');
  assert.deepEqual(veralteteErsetzungen({ q: [['gibt es', 'x'], ['fehlt', 'y']] }, () => 'das gibt es'), ['q: „fehlt“ kommt nicht vor']);
});
