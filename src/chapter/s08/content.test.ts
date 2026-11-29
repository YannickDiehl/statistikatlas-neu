import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rStyleProblems } from '../../tasks/kit/rStyle';
import { judge } from '../answers';
import { parseMarks } from '../workshop/editor';
import { rScript } from '../../../scripts/chapter-r-export';
import { verdict } from './Checks';
import { reliability } from '../../tasks/kit/reliability';
import { antwortLecks, antwortTokens, ersetze, veralteteErsetzungen } from '../../tasks/kit/antwortLecks';
import {
  ANFASSEN_INDEX_TOLERANZ, ANFASSEN_MIN_VALID, ANFASSEN_REIHE, FESTLEGUNG_LERNPFAD, HINTS_LERNPFAD, KERN_FRAGEN, PA_COR, PA_REL, SELF_TEST_LERNPFAD, TEXT_LERNPFAD,
  ALPHA_EXAMPLES, ALT, ANFASSEN, CHECKS, PA_IDS, ERROR_HELP, FIVE_ROWS, HINTS, LAB, MP_INDEX, MP_INDEX_N, MP_VALID, PN_COR, PN_MEAN_COR, PN_RBAR, POP,
  PREDICTIONS, QUESTIONS, REQUIRED, SCRIPT, SCRIPT_PARTS, SELF_TEST, TEMPLATES, THREE_ROWS, alphaLabel, alphaStd, type S8Question,
} from './content';

const ALL_Q = [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3, ...QUESTIONS.a4];
const q = (id: string) => ALL_Q.find(x => x.id === id)!;
const KEYS = ['start', 'r_rev', 'r_rowmeans', 'r_reliability', 'a1', 'a1w', 'frei_a1', 'a2', 'a2ohne', 'frei_a2', 'a3', 'a3um', 'frei_a3', 'a4', 'frei_a4'];
const PLAN = new URL('../../../docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/sitzung08.md', import.meta.url);

test('all templates of the plan are there, the four free ones marked as try-out', () => {
  assert.deepEqual(Object.keys(TEMPLATES).sort(), [...KEYS].sort());
  for (const [key, t] of Object.entries(TEMPLATES)) {
    assert.ok(t.title.length > 0, key);
    assert.equal(!!t.tryOut, key.startsWith('frei_'), key);
  }
});

test('every template stands word for word in the plan (with its marks)', () => {
  let plan: string;
  try { plan = readFileSync(PLAN, 'utf8'); } catch { return; }
  for (const [key, t] of Object.entries(TEMPLATES)) assert.ok(plan.includes(t.code.replace(/\n$/, '')), key);
});

test('every template passes the R style check of the learning path', () => {
  for (const [key, t] of Object.entries(TEMPLATES)) assert.deepEqual(rStyleProblems(parseMarks(t.code).code), [], key);
});

test('templates follow the session conventions: %>%, no !is.na, no ifelse, tidyverse before mariposa', () => {
  for (const [key, t] of Object.entries(TEMPLATES)) {
    assert.doesNotMatch(t.code, /\|>/, key);
    assert.doesNotMatch(t.code, /!\s*is\.na/, key);
    assert.doesNotMatch(t.code, /ifelse/, key);
  }
  assert.match(TEMPLATES.start.code, /library\(tidyverse\)\nlibrary\(mariposa\)/);
});

test('each template uses only objects it builds itself (besides allbus)', () => {
  const built = (code: string) => [...code.matchAll(/^\s*(\w+)\s*=\s*(?:rec|row_means|row_sums)\(/gm)].map(m => m[1]);
  const all = Object.values(TEMPLATES).flatMap(t => built(t.code));
  for (const [key, t] of Object.entries(TEMPLATES)) {
    const own = new Set(built(t.code));
    const code = parseMarks(t.code).code.split('\n').filter(l => !l.trim().startsWith('#')).join('\n');
    for (const name of new Set(all)) {
      if (new RegExp(`\\b${name}\\b`).test(code)) assert.ok(own.has(name), `${key} uses ${name} without building it`);
    }
    // Nothing is stored for later templates: only the start block assigns with <-.
    if (key !== 'start') assert.doesNotMatch(code, /<-/, key);
  }
});

test('every try-out template starts with an executable suggestion and has no marks', () => {
  for (const [key, t] of Object.entries(TEMPLATES).filter(([, t]) => t.tryOut)) {
    const lines = t.code.split('\n').map(l => l.trim()).filter(Boolean);
    assert.ok(lines[0].startsWith('#'), key);
    assert.ok(lines.some(l => !l.startsWith('#')), key);
    assert.doesNotMatch(t.code, /⟦/, key);
  }
});

test('marks sit where the plan has them', () => {
  const words = (k: string) => parseMarks(TEMPLATES[k].code).marks.map(m => m.word);
  assert.deepEqual(words('a1'), ['7']);
  assert.deepEqual(words('a2ohne'), ['pa29, ']);
  assert.deepEqual(words('a3um'), ['mm02', 'mm05']);
  assert.deepEqual(words('a4'), ['zustimmungen']);
  for (const k of ['start', 'r_rev', 'r_rowmeans', 'r_reliability', 'a1w', 'a2', 'a3']) assert.deepEqual(words(k), [], k);
});

test('questions carry the targets and tolerances of the plan', () => {
  const targets = (qs: S8Question[]) => qs.map(x => x.target);
  assert.deepEqual(targets(QUESTIONS.a1), [2.646, 'zu', 3427, 3595, 'eins']);
  assert.deepEqual(targets(QUESTIONS.a2), [0.833, 'pa29', 'stimmig', 0.842, 'inhalt']);
  assert.deepEqual(targets(QUESTIONS.a3), ['mm02-mm05', 0.177, 0.840, 'vorb', 'richtung']);
  assert.deepEqual(targets(QUESTIONS.a4), [14.2, 21.71, 'ausgleich']);
  const tol = (id: string) => { const x = q(id); return x.kind === 'number' ? x.tolerance ?? 0 : null; };
  assert.deepEqual(['a1a', 'a1b', 'a1d', 'a2a', 'a2d', 'a3b', 'a3c', 'a4a', 'a4b'].map(tol), [0, 0, 0.005, 0.0015, 0.0005, 0.0015, 0.0015, 0.1, 0.1]);
  assert.deepEqual(REQUIRED, [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3]);
  const ids = [...ALL_Q, ...Object.values(CHECKS)].map(x => x.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const x of [...ALL_Q, ...Object.values(CHECKS)]) {
    if (x.kind === 'choice') {
      assert.ok(x.options.some(o => o.value === x.target), x.id);
      for (const s of x.special ?? []) assert.ok(x.options.some(o => o.value === s.match), `${x.id}: ${s.match}`);
    }
    assert.ok(x.label && x.right && x.hint, x.id);
  }
});

test('answers in R and German notation are read as planned, special cases get their own text', () => {
  assert.equal(judge(q('a1a'), '3.427'), 'right');
  assert.equal(judge(q('a1a'), '3427 Befragte'), 'right');
  assert.match(verdict(q('a1a'), '3416').text, /Summe der Gewichte/);
  assert.match(verdict(q('a1a'), '3.595').text, /min_valid = 5/);
  assert.equal(judge(q('a1d'), '2,646'), 'right');
  assert.equal(judge(q('a1d'), '2,648'), 'right');
  assert.equal(judge(q('a1d'), '2,65'), 'right');
  assert.match(verdict(q('a1d'), '2,604').text, /ohne Gewicht/);
  assert.match(verdict(q('a1d'), '2.714').text, /Median/);
  assert.equal(judge(q('a2a'), '0.833'), 'right');
  assert.equal(judge(q('a2a'), '0,833'), 'right');
  assert.match(verdict(q('a2a'), '0,83').text, /standardized/);
  assert.match(verdict(q('a2a'), '0,841').text, /McDonalds ω/);
  assert.match(verdict(q('a2d'), '0,348').text, /Trennschärfe/);
  assert.equal(judge(q('a2d'), '0,842'), 'right');
  assert.notEqual(judge(q('a2d'), '0,841'), 'right');
  assert.match(verdict(q('a2d'), '0,841').text, /McDonalds ω/);
  assert.match(TEMPLATES.a3.code, /# Wie zuverlässig messen die sechs Aussagen zu Islam und Muslimen zusammen, /);
  assert.match(verdict(q('a3c'), '0,540').text, /nur mm02/);
  assert.match(verdict(q('a3c'), '0,62').text, /nur mm05/);
  assert.match(verdict(q('a4a'), '15,44').text, /ohne Gewicht/);
  assert.match(verdict(q('a4b'), '7,61 %').text, /genau 2/);
  assert.equal(judge(q('a4b'), '21,7 %'), 'right');
  assert.match(verdict(q('a2b'), 'pa34').text, /zweitschwächste/);
  assert.match(verdict(q('a2b'), 'pa31').text, /kleinste Zahl/);
  assert.equal(verdict(q('a1a'), '').result, 'open');
});

test('foundation checks: targets, special cases and the second right answer in 3b', () => {
  assert.equal(judge(CHECKS.g1b, '1,33'), 'right');
  assert.match(verdict(CHECKS.g1b, '1').text, /als 0/);
  assert.equal(judge(CHECKS.g1c, '66'), 'right');
  assert.match(verdict(CHECKS.g1c, '78,5').text, /genau 3/);
  assert.equal(judge(CHECKS.g2b, '0,844'), 'right');
  assert.match(verdict(CHECKS.g2b, '0,731').text, /vier Items/);
  assert.equal(judge(CHECKS.g3a, '6'), 'right');
  assert.match(verdict(CHECKS.g3a, '5').text, /7 − 2/);
  assert.equal(verdict(CHECKS.g3b, 'fr07-fr08').result, 'right');
  assert.match(verdict(CHECKS.g3b, 'fr07-fr08').text, /^Auch richtig/);
  assert.match(verdict(CHECKS.g3b, 'alle').text, /−0,210/);
  assert.match(verdict(CHECKS.g3b, 'fr07-fr03b').text, /−1,610/);
  assert.equal(verdict(CHECKS.g2a, 'eu').result, 'right');
  assert.match(verdict(CHECKS.g2a, 'gemeinde').text, /^Fast/);
  assert.equal(verdict(CHECKS.g4b, 'mat-misch').result, 'right');
});

test('help texts keep code in backticks, three levels each, numbers as in the plan', () => {
  for (const [k, steps] of Object.entries(HINTS)) {
    assert.equal(steps.length, 3, k);
    for (const s of steps) assert.doesNotMatch(s, /<\/?code>|&gt;|&lt;/, k);
  }
  assert.match(HINTS.a1[2], /3\.427.*3\.595.*2,646/);
  assert.match(HINTS.a2[2], /0,833.*0,348.*0,842/);
  assert.match(HINTS.a3[2], /−0,373.*−0,411.*0,177.*0,840/);
  assert.match(HINTS.a4[2], /14,20.*21,71/);
});

test('predictions before all four tasks, with options', () => {
  assert.deepEqual(Object.keys(PREDICTIONS), ['a1', 'a2', 'a3', 'a4']);
  assert.equal(PREDICTIONS.a2.options.length, 7);
  assert.deepEqual(PREDICTIONS.a3.options, ['mm01 und mm04', 'mm02 und mm05', 'mm03 und mm06']);
});

test('aggregates are internally consistent', () => {
  assert.equal(MP_INDEX.values.length, 17);
  assert.equal(MP_INDEX.percent.length, 17);
  let cum = 0;
  MP_INDEX.percent.forEach((p, i) => { cum += p; assert.ok(Math.abs(cum - MP_INDEX.cum[i]) < 0.03, String(MP_INDEX.values[i])); });
  assert.equal(MP_INDEX.cum[7], MP_INDEX.below3);
  assert.equal(Math.round((100 - MP_INDEX.cum[8]) * 100) / 100, MP_INDEX.above3);
  assert.equal(MP_VALID.all4 + MP_VALID.three + MP_VALID.two + MP_VALID.one, MP_INDEX_N.none);
  assert.equal(MP_VALID.all4 + MP_VALID.three, MP_INDEX_N.min3);
  // Mittlere Korrelationen aus der Tabelle
  PN_MEAN_COR.forEach((m, i) => assert.equal(Math.round(PN_COR[i].filter((_, j) => j !== i).reduce((a, b) => a + b, 0) / 3 * 1000) / 1000, m));
  const six = [PN_COR[0][1], PN_COR[0][2], PN_COR[0][3], PN_COR[1][2], PN_COR[1][3], PN_COR[2][3]];
  assert.equal(Math.round(six.reduce((a, b) => a + b, 0) / 6 * 1000) / 1000, PN_RBAR);
  for (const [k, r, a] of ALPHA_EXAMPLES) assert.equal(Math.round(alphaStd(k, r) * 1000) / 1000, a, `${k} ${r}`);
  assert.deepEqual([0.9, 0.8, 0.7, 0.6, 0.59, -0.1].map(alphaLabel), ['Excellent', 'Good', 'Acceptable', 'Questionable', 'Poor', 'negative; check item coding']);
  // Umpol-Labor: 16 Zustände, je zwei gespiegelte gleich
  assert.equal(Object.keys(LAB).length, 16);
  const mirror = (k: string) => k.split('').map(c => (c === 'U' ? '-' : 'U')).join('');
  for (const [k, v] of Object.entries(LAB)) assert.deepEqual(LAB[mirror(k)].slice(0, 1), v.slice(0, 1), k);
  // Beispiele: Mittelwerte der konstruierten Reihen
  const mean = (vs: (number | null)[]) => { const g = vs.filter((x): x is number => x !== null); return g.reduce((a, b) => a + b, 0) / g.length; };
  assert.deepEqual(THREE_ROWS.map(r => Math.round(mean(r.values) * 100) / 100), [2.75, 1.33, 4]);
  assert.deepEqual(FIVE_ROWS.slice(0, 3).map(r => Math.round(mean(r) * 100) / 100), [2.43, 2.33, 1.4]);
  assert.deepEqual(FIVE_ROWS.map(r => r.filter(x => x !== null).length), [7, 6, 5, 2, 0]);
});

test('Zum Anfassen: the constructed persons give the numbers the steps name', () => {
  const sum = (vs: readonly number[]) => vs.reduce((a, b) => a + b, 0);
  const r2 = (x: number) => Math.round(x * 100) / 100;
  const A = ANFASSEN.personA, B = ANFASSEN.personB;
  assert.deepEqual([...A], FIVE_ROWS[0]);
  assert.equal(A.length, 7); assert.equal(B.length, 7);
  assert.ok([...A, ...B].every(v => Number.isInteger(v) && v >= 1 && v <= 5));
  assert.equal(sum(A), 17); assert.equal(r2(sum(A) / 7), 2.43);
  assert.equal(sum(B), 29); assert.equal(r2(sum(B) / 7), 4.14);
  // Ausrutscher: eine Stufe mehr bei pa31 verschiebt den Wert um ein Siebtel
  const { stelle, wert } = ANFASSEN.ausrutscher;
  assert.equal(PA_IDS[stelle], 'pa31'); assert.equal(A[stelle], 3); assert.equal(wert, 4);
  assert.equal(r2((sum(A) - A[stelle] + wert) / 7), 2.57); assert.equal(r2(1 / 7), 0.14);
  // Aufgabe 3: pa33 andersherum gefragt, Antwort 6 − 2 = 4; einfach gemittelt 2,71, umgepolt wieder 2,43
  const s = ANFASSEN.andersherum.stelle;
  assert.equal(PA_IDS[s], 'pa33'); assert.equal(A[s], 2);
  const roh = A.map((v, i) => (i === s ? 6 - v : v));
  assert.equal(roh[s], 4); assert.equal(sum(roh), 19); assert.equal(r2(sum(roh) / 7), 2.71);
  assert.equal(r2(sum(roh.map((v, i) => (i === s ? 6 - v : v))) / 7), 2.43);
  // Die ungesperrten Stufen nennen nur diese Zahlen; keine davon ist eine Antwort aus Aufgabe 1 bis 4.
  const gezeigt = [2.43, 2.57, 0.14, 4.14, 2.71, 17, 18, 19, 29];
  for (const q of ALL_Q.filter(x => x.kind === 'number')) assert.ok(!gezeigt.includes(q.target as number), q.id);
});

test('Kursplan, Aufgabe 1: tolerance of the own mark and the five rows of part 3', () => {
  const r2 = (x: number) => Math.round(x * 100) / 100;
  const mA = 17 / 7;
  // Die Marke muss den Indexwert treffen, nicht den einfach gemittelten Wert aus Übung 1 und nicht die Antwort 2 oder 3.
  for (const daneben of [19 / 7, 2, 3]) assert.ok(Math.abs(daneben - mA) > ANFASSEN_INDEX_TOLERANZ, String(daneben));
  // Mit einem Schritt von 0,05 liegen mehrere Stellen der Marke im erlaubten Bereich (VoiceOver-Schritt 0,1 ≤ 2 × Toleranz).
  assert.ok(0.1 <= 2 * ANFASSEN_INDEX_TOLERANZ);
  const gueltig = FIVE_ROWS.map(r => r.filter((v): v is number => v !== null));
  assert.deepEqual(gueltig.map(g => g.length), [7, 6, 5, 2, 0]);
  assert.deepEqual(gueltig.map((g, i) => i).filter(i => gueltig[i].length >= ANFASSEN_MIN_VALID.regel), [...ANFASSEN_MIN_VALID.mitWert]);
  assert.deepEqual(ANFASSEN_MIN_VALID.mitWert.map(i => r2(gueltig[i].reduce((a, b) => a + b, 0) / gueltig[i].length)), [2.43, 2.33, 1.4]);
});

test('Kursplan, Aufgabe 2: the constructed six persons give the numbers the four parts name', () => {
  const r3 = (x: number) => Math.round(x * 1000) / 1000;
  const R = ANFASSEN_REIHE;
  assert.equal(R.personen.length, 6); assert.equal(R.aussagen.length, 4);
  assert.ok(R.personen.every(p => p.werte.length === 4 && p.werte.every(v => Number.isInteger(v) && v >= 1 && v <= 5)));
  const spalte = (w: number[][], j: number) => w.map(r => r[j]);
  const roh = R.personen.map(p => [...p.werte]);
  const um = roh.map(r => r.map((v, j) => (j === R.andersherum ? 6 - v : v)));
  const relRoh = reliability([0, 1, 2, 3].map(j => spalte(roh, j)), null, { omega: false });
  const relUm = reliability([0, 1, 2, 3].map(j => spalte(um, j)), null, { omega: false });
  // Wie gefragt: nur die andersherum gefragte Aussage hat eine negative Trennschärfe, α ist negativ.
  assert.equal(r3(relRoh.items[R.andersherum].corrected), R.trennRoh);
  assert.ok(relRoh.items.every((it, j) => (j === R.andersherum ? it.corrected < -0.7 : it.corrected > 0)));
  assert.equal(r3(relRoh.alpha), R.alphaRoh);
  // Die Trennschärfe ist dasselbe r wie mit dem Mittelwert der übrigen drei (Teil 2 zeichnet den Mittelwert).
  const mitte = roh.map(r => (r.reduce((a, b) => a + b, 0) - r[R.andersherum]) / 3);
  const y = spalte(roh, R.andersherum), mx = mitte.reduce((a, b) => a + b) / 6, my = y.reduce((a, b) => a + b) / 6;
  const rM = mitte.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0) / Math.sqrt(mitte.reduce((s, v) => s + (v - mx) ** 2, 0) * y.reduce((s, v) => s + (v - my) ** 2, 0));
  assert.equal(r3(rM), R.trennRoh);
  // Nach dem Umpolen: Matrix, Trennschärfen, α; die schwächste Aussage ist klar die schwächste (Trennschärfe und Zeile der Matrix).
  R.r.forEach((row, i) => row.forEach((r, j) => assert.equal(r3(relUm.cor[i][j]), r, `${i} × ${j}`)));
  assert.deepEqual(relUm.items.map(it => r3(it.corrected)), [...R.trenn]);
  assert.equal(r3(relUm.alpha), R.alpha);
  const zeile = (i: number) => (R.r[i].reduce((a, b) => a + b, 0) - 1) / 3;
  for (let j = 0; j < 4; j++) if (j !== R.schwaechste) {
    assert.ok(R.trenn[j] - R.trenn[R.schwaechste] > 0.15, `Trennschärfe ${j}`);
    assert.ok(zeile(j) - zeile(R.schwaechste) > 0.1, `Zeile ${j}`);
  }
  // Ohne die schwächste steigt α (Teil 4: „steigt“), ohne jede andere fällt es.
  relUm.items.forEach((it, j) => assert.ok(j === R.schwaechste ? it.alphaIfDeleted > relUm.alpha : it.alphaIfDeleted < relUm.alpha, String(j)));
  assert.equal(r3(relUm.items[R.schwaechste].alphaIfDeleted), R.alphaOhne);
  // Die Schätzung in Teil 2 trifft mit der Toleranz nicht die 0 und nicht das falsche Vorzeichen; VoiceOver-Schritt 0,1 reicht.
  assert.ok(Math.abs(R.trennRoh) > R.toleranzR && 0.1 <= 2 * R.toleranzR);
  // Keine dieser Zahlen ist eine Antwort einer Frage des Kapitels.
  const gezeigt = [R.trennRoh, R.alphaRoh, R.alpha, R.alphaOhne, ...R.trenn];
  for (const q of ALL_Q.filter(x => x.kind === 'number')) assert.ok(!gezeigt.some(g => Math.abs(g - (q.target as number)) < 0.002), q.id);
});

test('Kursplan: question cuts, self-test of the learning path and the real correlation matrix', () => {
  const ids = (k: 'a1' | 'a2') => QUESTIONS[k].map(x => x.id).sort();
  assert.deepEqual([...KERN_FRAGEN.a1, ...KERN_FRAGEN.u3].sort(), ids('a1'));
  assert.deepEqual([...KERN_FRAGEN.a2, ...KERN_FRAGEN.u4].sort(), ids('a2'));
  assert.equal(SELF_TEST_LERNPFAD.length, SELF_TEST.length);
  SELF_TEST_LERNPFAD.forEach((t, i) => {
    assert.equal(t.question, SELF_TEST[i].question); assert.equal(t.answer, SELF_TEST[i].answer);
    assert.ok(!/Grundlage|Aufgabe 3|Aufgabe 4/.test(t.why), `Frage ${i + 1}`);
  });
  assert.equal(PA_COR.length, 7);
  PA_COR.forEach((row, i) => { assert.equal(row[i], 1); row.forEach((r, j) => assert.equal(r, PA_COR[j][i], `${i} × ${j}`)); });
  // Die Zeile von pa29 hat die kleinsten Korrelationen, passend zur schwächsten Trennschärfe.
  const mittel = PA_COR.map((row, i) => (row.reduce((a, b) => a + b, 0) - 1) / 6);
  assert.equal(mittel.indexOf(Math.min(...mittel)), PA_REL.corrected.indexOf(Math.min(...PA_REL.corrected)));
});

test('Aufgaben-Abgleich: Festlegungen der Übungen 3 und 4 (neue Ids, Auflösung mit geprüften Zahlen, Stamm und Optionen ohne Antwort)', () => {
  const { u3, u4 } = FESTLEGUNG_LERNPFAD;
  const alt = Object.values(PREDICTIONS).map(p => p.id);
  for (const f of [u3, u4]) assert.ok(!alt.includes(f.id) && f.options.length === 3, f.id);
  // Übung 3: Es kommen POP.extra = 168 dazu (3.595 − 3.427), also „zwischen 50 und 500“.
  assert.equal(POP.nMin5 - POP.nMin7, POP.extra);
  assert.ok(POP.extra > 50 && POP.extra < 500 && u3.resolution.startsWith('Zwischen 50 und 500'));
  assert.ok(u3.resolution.includes('168') && u3.resolution.includes('3.595') && u3.resolution.includes('3.427'), u3.resolution);
  // Übung 4: ohne pa29 rechnen 3.441 statt 3.427 Befragte mit, also „etwas mehr“.
  assert.ok(PA_REL.without29.n > PA_REL.n && u4.resolution.startsWith('Etwas mehr') && u4.resolution.includes('3.441') && u4.resolution.includes('die 14,'), u4.resolution);
  // Stamm und Optionen stehen neben den Fragen der Übung: keine Antwortzahl, kein Name der schwächsten Aussage (Kernfrage a2b).
  for (const t of [u3.prompt, ...u3.options, u4.prompt, ...u4.options]) assert.ok(!/3\.?427|3\.?595|168|3\.?441|0[.,]842|pa29/.test(t), t);
});

test('Kursplan: in a core block no stem, option or hint level 1 names the answer of another question', () => {
  // Lernpfad-Wortlaut wie in lernpfad/kapitel/k08/kapitel.js: TEXT_LERNPFAD Ersetzung für Ersetzung, auch in den Optionen.
  const um = (id: string, t: string) => ersetze(t, TEXT_LERNPFAD[id]);
  /** Was die Antwort einer Frage verrät: die Zahl in den Schreibweisen, die die Toleranz trifft, oder die richtige Option (und bei a2b der Name). */
  const antwort = (x: S8Question) => [...antwortTokens(x, t => um(x.id, t)), ...(x.id === 'a2b' ? [String(x.target)] : [])];
  for (const [block, ids] of [['a1', KERN_FRAGEN.a1], ['a2', KERN_FRAGEN.a2]] as const) {
    const qs = ids.map(id => q(id));
    const texte = (x: S8Question): [string, string][] => [['Stamm', um(x.id, x.label)],
      ...(x.kind === 'choice' ? x.options.map(o => [`Option ${o.value}`, um(x.id, o.label)] as [string, string]) : [])];
    assert.deepEqual(antwortLecks({ fragen: qs, texte, antwort, immer: [['Hilfe Stufe 1', HINTS_LERNPFAD[block][0]]] }), [], block);
  }
  // Jede Ersetzung trifft auch etwas (sonst ist ein Wortlaut aus content.ts veraltet).
  assert.deepEqual(veralteteErsetzungen(TEXT_LERNPFAD, id => {
    const x = q(id);
    return [x.label, x.help, x.hint, x.right, x.short, ...(x.kind === 'choice' ? x.options : []).map(o => o.label), ...(x.special ?? []).map(sp => sp.text)].join('\n');
  }), []);
});

test('Kursplan: no text of a question (stem, options, help, feedback) and no hint level 1 names the answer of another question', () => {
  // Gemeinsame Prüfung aus src/tasks/kit/antwortLecks.ts; hier nur, was K08 eigen ist.
  const um = (id: string, t: string) => ersetze(t, TEXT_LERNPFAD[id]);
  // Abgeleitete Lecks: Aus 168 (mehr mit 5 als mit 7) und 3.595 folgt a1a, aus 7,5 Prozentpunkten und 21,71 folgt a4a.
  const abgeleitet: Record<string, string[]> = { a1a: ['168'], a4a: ['7,5'] };
  const antwort = (x: S8Question) => [...antwortTokens(x, t => um(x.id, t)), ...(x.id === 'a2b' ? ['pa29'] : [])];
  // Erlaubt, weil die Vorlage des Schritts den Namen ohnehin zeigt: Übung 4 löscht pa29 (a2ohne, nach Aufgabe 2), Übung 1 polt mm02 und mm05 um (a3um).
  const erlaubt = (x: S8Question, geber: S8Question) => (x.id === 'a2d' && geber.id === 'a2b') || (['a3c', 'a3d'].includes(x.id) && geber.id === 'a3a');
  const texte = (x: S8Question): [string, string][] => ([
    ['Stamm', x.label], ['Hilfe', x.help ?? ''], ['Hinweis', x.hint], ['richtig', x.right],
    ...(x.kind === 'choice' ? x.options.map(o => [`Option ${o.value}`, o.label] as [string, string]) : []),
    ...(x.special ?? []).map(sp => [`Rückmeldung ${sp.match}`, sp.text] as [string, string]),
    ...(x.alsoRight ?? []).map(a => [`auch richtig ${a.value}`, a.text] as [string, string]),
  ] as [string, string][]).map(([w, t]) => [w, um(x.id, t)]);
  const immer: [string, string][] = [['a1', HINTS_LERNPFAD.a1[0]], ['a2', HINTS_LERNPFAD.a2[0]], ['a3', HINTS.a3[0]], ['a4', HINTS.a4[0]], ['u3', HINTS_LERNPFAD.u3[0]], ['u4', HINTS_LERNPFAD.u4[0]]]
    .map(([k, t]) => [`Hilfe Stufe 1 ${k}`, t]);
  assert.deepEqual(antwortLecks({ fragen: ALL_Q, texte, antwort, abgeleitet, erlaubt, immer }), []);
});

test('text versions of all pictures have at least 40 characters', () => {
  for (const [k, v] of Object.entries(ALT)) assert.ok(v.length >= 40, k);
});

test('self-test, error help and take-away script are complete', () => {
  assert.equal(SELF_TEST.length, 5);
  for (const s of SELF_TEST) assert.ok(s.answer >= 0 && s.answer < s.options.length && s.why, s.question);
  assert.equal(ERROR_HELP.length, 15);
  assert.match(SCRIPT, /^# Sitzung 8: Index und Skala\n/);
  assert.match(SCRIPT, /# In Aufgabe 3 \(a3um\) musst du mm02 und mm05/);
  assert.doesNotMatch(SCRIPT, /⟦|⟧/);
  assert.deepEqual(SCRIPT_PARTS, ['start', 'r_rev', 'r_rowmeans', 'r_reliability', 'a1w', 'a1', 'a2', 'a2ohne', 'a3', 'a3um', 'a4']);
  for (const k of SCRIPT_PARTS) assert.ok(SCRIPT.includes(`# ---- ${TEMPLATES[k].title} ----\n`), k);
  assert.doesNotMatch(SCRIPT, /Probier-Werkstatt|t_test|crosstab/);
});

test('no middle dot and no „(fiktiv)“ in the chapter data', () => {
  const all = JSON.stringify([QUESTIONS, CHECKS, HINTS, ERROR_HELP, SELF_TEST, ALT, PREDICTIONS]);
  assert.doesNotMatch(all, /·/);
  assert.doesNotMatch(all, /fiktiv/);
});

test('the R export holds every template without marks and reads the file from ALLBUS_SAV', () => {
  const r = rScript(TEMPLATES);
  assert.doesNotMatch(r, /⟦|⟧/);
  assert.equal(r.match(/read_spss\(/g)?.length, 1);
  assert.match(r, /allbus <- read_spss\(Sys\.getenv\("ALLBUS_SAV"\)\)/);
  for (const [key, t] of Object.entries(TEMPLATES)) {
    const body = parseMarks(t.code).code.split('\n').filter(l => l.trim() && !/^library\(|read_spss\(/.test(l));
    for (const line of body) assert.ok(r.includes(line), `${key}: ${line}`);
  }
});

test('Funktionen im Kern (27.11.2026): Lernpfad-Vorlagen zu A1 und A2 bestehen die Stilprüfung, laufen für sich und stehen wörtlich im Zahlen-Skript', async () => {
  const { TEMPLATES_LERNPFAD: L } = await import('./content');
  assert.deepEqual(Object.keys(L), ['a1t_lp', 'a2k_lp']);
  const skript = readFileSync(new URL('../../../docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/sitzung08-zahlen.R', import.meta.url), 'utf8');
  for (const [key, t] of Object.entries(L)) {
    assert.ok(!(key in TEMPLATES), key);
    const code = parseMarks(t.code).code;
    assert.deepEqual(parseMarks(t.code).marks, [], key);
    assert.deepEqual(rStyleProblems(code), [], key);
    assert.doesNotMatch(code, /\|>|ifelse|!\s*is\.na|<-/, key);
    assert.match(code, /^allbus %>%/m, key);
    assert.ok(skript.includes(code), `${key} steht wörtlich in sitzung08-zahlen.R`);
  }
  // Der Index wird in der Vorlage selbst gebildet, wie in a1w; t-Test gewichtet.
  assert.ok(L.a1t_lp.code.includes('populismus = row_means(pick(pa29, pa30, pa31, pa32, pa33, pa34, pa35), min_valid = 5)'));
  assert.match(L.a1t_lp.code, /t_test\(populismus, group = eastwest, weights = wghtpew\)$/);
  // Kurzausgabe ohne summary(): keine Gruppenmittelwerte (Richtung bleibt der Frage a1e).
  assert.doesNotMatch(L.a1t_lp.code, /summary\(\)/);
  // Kreuztabelle ungewichtet wie reliability(), ohne pa29 (Antwort von a2b).
  assert.match(L.a2k_lp.code, /crosstab\(pa32, pa35, percentages = "row"\)$/);
  assert.doesNotMatch(L.a2k_lp.code, /pa29|weights/);
});

test('Nachbesserung Aufgaben-Abgleich (Gegenlesung Befund 3): Festlegungen mit neuem Gegenstand haben eigene Schritt-Ids', () => {
  // Die Engine merkt sich „erledigt“ je Schritt-Id; mit der alten Id sähe die neue Festlegung bei altem Speicherstand erledigt aus, ohne Wahl.
  const js = readFileSync(new URL('../../../lernpfad/kapitel/k08/kapitel.js', import.meta.url), 'utf8');
  const inhalt = readFileSync(new URL('../../../lernpfad/kapitel/k08/inhalt.tsx', import.meta.url), 'utf8');
  assert.match(js, /\{ id: 'u3-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: vorL\('u3'\)/);
  assert.match(js, /\{ id: 'u4-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: vorL\('u4'\)/);
  assert.match(inhalt, /'#u3-p'/);
  assert.match(inhalt, /'#u4-p'/);
  assert.doesNotMatch(js, /id: 'a[12]-p'/);
  assert.doesNotMatch(inhalt, /#a[12]-p\b/);
  // Befund 1: Verstehen nimmt die Festlegung von Übung 4 nicht vorweg (zugeklappt, Folgerung erst nach a2d), das „?“-Fenster nennt die Regel nicht.
  assert.match(inhalt, /<MoreDetail summary="Warum ändert sich N\? \(zum Nachlesen nach Schritt 2\)">[\s\S]*?<NachU4 [\s\S]*?Darum ist N ohne ein Item etwas größer\.[\s\S]*?<\/NachU4>/);
  assert.match(inhalt, /QUESTIONS\.a2\.filter\(q => q\.id === 'a2d'\)/);
  const fest = js.slice(js.indexOf("{ id: 'u4-p'"), js.indexOf("{ id: 'a2-2'"));
  assert.doesNotMatch(fest, /rechnet nur mit Befragten, die alle genannten Aussagen beantwortet haben/);
});
