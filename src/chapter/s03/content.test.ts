import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as INHALT from './content';
import { antwortLecks, antwortTokens, nennt } from '../../tasks/kit/antwortLecks';
import { frageTexte, lernpfadSeite } from '../../tasks/kit/lernpfadSeite';
import { rStyleProblems } from '../../tasks/kit/rStyle';
import { judge } from '../answers';
import { parseMarks } from '../workshop/editor';
import { rScript } from '../../../scripts/chapter-r-export';
import {
  BUECHER20, DH04, EP04, ERROR_HELP, HINTS, HOUSEHOLDS9, K1B_Q, K1C_Q, K2B_Q, K3A_Q, K3C_Q, K4_Q, LA01, MIDDLE_ROWS, MISSING_CODES, PREDICTIONS,
  QUESTIONS, REQUIRED, SCRIPT, SCRIPT_PARTS, SELF_TEST, STONES_ALL, STONES_VALID, TEMPLATES, TOWER12, hintFor, middleFeedback,
  largestRemainder, PV01, WIPPE, DW15, DW15_OST, STICHPROBEN, ZUEGE_30, ZUEGE_1000, KERN_FRAGEN, QUESTIONS_LERNPFAD, HINTS_LERNPFAD, SELF_TEST_LERNPFAD, SCRIPT_LERNPFAD, NUR_LERNPFAD,
} from './content';

const KEYS = ['start', 'r_frequency', 'r_describe', 'r_rechnen', 'a1', 'a1r', 'a2', 'a2r', 'a3', 'a3f', 'a4', 'a4r', 'a5', 'frei_a1', 'frei_a2', 'frei_a3', 'frei_a4', 'frei_a5'];
const ALL_QUESTIONS = [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3, ...QUESTIONS.a4];
const q = (id: string) => [...ALL_QUESTIONS, K1B_Q, K1C_Q, K2B_Q, K3A_Q, K3C_Q, K4_Q].find(x => x.id === id)!;

test('all templates of the plan are there, the four free ones marked as try-out', () => {
  assert.deepEqual(Object.keys(TEMPLATES).sort(), [...KEYS].sort());
  for (const [key, t] of Object.entries(TEMPLATES)) {
    assert.ok(t.title.length > 0, key);
    assert.equal(!!t.tryOut, key.startsWith('frei_'), key);
  }
});

test('every template stands verbatim as an R block in the plan sitzung03.md', () => {
  const plan = readFileSync(new URL('../../../docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/sitzung03.md', import.meta.url), 'utf8');
  for (const [key, t] of Object.entries(TEMPLATES)) assert.ok(plan.includes('```r\n' + t.code.replace(/\n+$/, '') + '\n```'), key);
});

test('every template passes the R style check of the learning path', () => {
  for (const [key, t] of Object.entries(TEMPLATES)) assert.deepEqual(rStyleProblems(parseMarks(t.code).code), [], key);
});

test('templates follow the conventions: %>%, no |>, no !is.na, no ifelse, start block order', () => {
  for (const [key, t] of Object.entries(TEMPLATES)) {
    assert.doesNotMatch(t.code, /\|>/, key);
    assert.doesNotMatch(t.code, /!\s*is\.na/, key);
    assert.doesNotMatch(t.code, /ifelse/, key);
  }
  assert.match(TEMPLATES.start.code, /library\(tidyverse\)\nlibrary\(mariposa\)/);
});

test('lecturer ruling: no filter code for missing values; filter() only selects a group (try-out of exercise 3, core task 3 since 27.11.2026)', () => {
  for (const [key, t] of Object.entries(TEMPLATES)) {
    assert.doesNotMatch(t.code, /drop_na|untag_na|na_frequencies|!=\s*-?\d/, key);
    if (key !== 'frei_a3' && key !== 'a5') assert.doesNotMatch(t.code, /filter\(/, key);
    // every filter() keeps one group by a positive code, never drops missing codes
    for (const m of t.code.matchAll(/filter\(([^)]*)\)/g)) assert.match(m[1], /^\w+ == [1-9]\d*$/, key);
  }
  assert.match(TEMPLATES.frei_a3.code, /frauen <- allbus %>%\n  filter\(sex == 2\)/);
  assert.match(TEMPLATES.a5.code, /osten <- allbus %>%\n  filter\(eastwest == 2\)/);
});

test('every template only uses objects it creates itself (besides allbus)', () => {
  for (const [key, t] of Object.entries(TEMPLATES)) {
    const code = parseMarks(t.code).code;
    const made = new Set(['allbus']);
    for (const line of code.split('\n')) {
      const assign = line.match(/^(\w+) <-/);
      const used = line.match(/^(\w+) %>%$/);
      if (used) assert.ok(made.has(used[1]), `${key}: ${used[1]} is not created in the template`);
      if (assign) made.add(assign[1]);
    }
    assert.doesNotMatch(code, /\bpfad\b/, key);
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

test('marks sit where the plan has them: the calculator templates carry an example, never the solution', () => {
  const words = (k: string) => parseMarks(TEMPLATES[k].code).marks.map(m => m.word);
  assert.deepEqual(words('a1r'), ['0.66', '15.67']);
  assert.deepEqual(words('a2r'), ['988']);
  assert.deepEqual(words('a4r'), ['67.42']);
  for (const k of ['start', 'r_frequency', 'r_describe', 'r_rechnen', 'a1', 'a2', 'a3', 'a3f', 'a4', 'a5']) assert.deepEqual(words(k), [], k);
  // The example of each calculator template is a special case of its question, not the target.
  assert.equal(judge(q('a1e'), String(0.66 + 15.67)), 'wrong');
  assert.equal(judge(q('a2e'), String(988 / (3984 + 603) * 100)), 'wrong');
  assert.equal(judge(q('a4b'), String(100 - 67.42)), 'wrong');
});

test('aggregates are internally consistent', () => {
  assert.equal(LA01.rows.reduce((a, r) => a + r.n, 0), LA01.valid);
  assert.equal(LA01.missing.reduce((a, r) => a + r.n, 0), LA01.totalMissing);
  assert.equal(LA01.valid + LA01.totalMissing, LA01.total);
  let cum = 0;
  for (const r of LA01.rows) { cum += r.n; assert.equal(Math.round(cum / LA01.valid * 10000) / 100, r.cum, r.label); }
  assert.equal(EP04.rows.reduce((a, r) => a + r.n, 0), EP04.valid);
  assert.equal(EP04.missing.dataError + EP04.missing.noAnswer + EP04.missing.dontKnow, EP04.totalMissing);
  assert.equal(Math.round((EP04.rows[3].valid + EP04.rows[4].valid) * 100) / 100, 48.28);
  assert.deepEqual(STONES_ALL, [17, 23, 28, 0, 32]);
  assert.deepEqual(STONES_VALID, [24, 35, 41, 0]);
  assert.deepEqual(largestRemainder([33.4, 33.3, 33.3]), [34, 33, 33]);
  assert.equal(DH04.describe.n + DH04.describe.missing, 5246);
  assert.equal(Math.round((100 - DH04.cum[4]) * 100) / 100, DH04.sixPlus);
  assert.equal(Math.round((100 - DH04.cum[1]) * 100) / 100, DH04.aboveMean);
  assert.equal(TOWER12.length, 12);
  assert.equal(TOWER12.filter(v => v === null).length, 1);
  assert.equal(HOUSEHOLDS9.reduce((a, b) => a + b, 0), 22);
});

test('questions: targets of the plan, unique ids, each choice target is an option', () => {
  const targets = (k: keyof typeof QUESTIONS) => QUESTIONS[k].map(x => x.target);
  assert.deepEqual(targets('a1'), [5188, 58, 'es', 'gl', 48.28, 'knapp']);
  assert.deepEqual(targets('a2'), ['m8', 1262, 18.83, 24.8, 13.15, 'ungenau']);
  assert.deepEqual(targets('a3'), [54.708, 26, 514, 'filter', 'median', 'median']);
  assert.deepEqual(targets('a4'), [75.29, 24.71, 'viertel']);
  assert.deepEqual(REQUIRED, [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3]);
  const ids = [...ALL_QUESTIONS, K1B_Q, K1C_Q, K2B_Q, K3A_Q, K3C_Q, K4_Q].map(x => x.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const x of [...ALL_QUESTIONS, K1C_Q, K2B_Q, K3A_Q, K3C_Q]) {
    if (x.kind === 'choice') {
      assert.ok(x.options.some(o => o.value === x.target), x.id);
      for (const k of Object.keys(x.wrongBy ?? {})) assert.ok(x.options.some(o => o.value === k) && k !== x.target, `${x.id} ${k}`);
    }
    assert.ok(x.label && x.right && x.hint, x.id);
  }
  for (const x of ALL_QUESTIONS) assert.ok(x.short, x.id);
});

test('answers in R and German notation, tolerances as in the plan', () => {
  assert.equal(judge(q('a1a'), '5.188'), 'right');
  assert.equal(judge(q('a1a'), '5188 Befragte'), 'right');
  assert.equal(judge(q('a1e'), '48,28 %'), 'right');
  assert.equal(judge(q('a1e'), '48.3'), 'right');
  assert.equal(judge(q('a2b'), '1.262'), 'right');
  assert.equal(judge(q('a2d'), '24,8'), 'right');
  assert.equal(judge(q('a2e'), '13.14585'), 'right');
  assert.equal(judge(q('a3a'), '54.708'), 'right');
  assert.equal(judge(q('a3a'), '55'), 'right');
  assert.equal(judge(q('a3a'), '54'), 'wrong');
  assert.equal(judge(q('a3b'), '26.000'), 'right');
  assert.equal(judge(q('a4a'), '75,29'), 'right');
  assert.equal(judge(q('a4a'), '75,1'), 'wrong');
  assert.equal(judge(q('a4b'), '24.71'), 'right');
  assert.equal(judge(K1B_Q, '47,96'), 'right');
  assert.equal(judge(K1B_Q, '47,76'), 'wrong');
  assert.equal(judge(K4_Q, '32,6'), 'right');
});

test('special cases: typical wrong numbers and options get their own hint', () => {
  const special = (id: string, input: string) => hintFor(q(id), input);
  assert.match(special('a1e', '47,75'), /^Das sind Raw %/);
  assert.match(special('a1e', '16.33'), /besser“-Zeilen/);
  assert.equal(special('a1e', '50'), q('a1e').hint);
  assert.match(special('a1d', 'es'), /^Das ist der Modus/);
  assert.equal(special('a1d', 'wb'), q('a1d').hint);
  assert.match(special('a2e', '15,14'), /selbst zur Basis/);
  assert.match(special('a2e', '11,49'), /Raw % von „weiß nicht“/);
  assert.match(special('a2e', '21.53913'), /CDU\/CSU aus der Vorlage/);
  assert.match(special('a3a', '26'), /^Das ist der Median/);
  assert.match(special('a3b', '54,7'), /^Das ist der Mittelwert/);
  assert.match(special('a3c', '4732'), /Missing/);
  assert.match(special('a3c', '5.246'), /alle Befragten/);
  assert.match(special('a4a', '74,71'), /Zeile 52/);
  assert.match(special('a4a', '75,10'), /Zeile 53/);
  assert.match(special('a4a', '75.49'), /schon über dem Mittelwert/);
  assert.match(special('a4b', '32,58'), /Beispiel aus Grundlage 4/);
  assert.match(special('k1b-frage', '18,27'), /nur NIE/);
  assert.match(special('k1b-frage', '81,73'), /SELTENER/);
  assert.match(special('k1b-frage', '47,76'), /Raw %/);
  assert.match(special('k4-frage', '67,42'), /100 minus diese Zahl/);
  assert.match(special('k4-frage', '50'), /genau in der Mitte/);
  assert.match(special('k1c-frage', 's'), /Modus/);
  assert.match(special('k3a-frage', 'median'), /^Andersherum/);
  assert.match(special('k2b-frage', 'beide'), /Beide sind richtig gerechnet/);
});

test('missing codes and middles: seven codes on three shelves; feedback per row of 3b', () => {
  assert.deepEqual(MISSING_CODES.map(c => c.code), [-11, -10, -9, -8, -7, -42, -41]);
  assert.deepEqual(MISSING_CODES.map(c => c.shelf), [1, 1, 2, 2, 2, 3, 3]);
  const [wahl, gesundheit, alter] = MIDDLE_ROWS;
  assert.deepEqual(middleFeedback(wahl, ['modus']), { ok: true, text: 'Parteien sind nominal: nur der Modus.' });
  assert.match(middleFeedback(wahl, ['modus', 'median']).text, /keine Reihenfolge/);
  assert.match(middleFeedback(wahl, ['modus', 'mittelwert']).text, /Parteicodes/);
  assert.ok(middleFeedback(gesundheit, ['median', 'modus']).ok);
  assert.match(middleFeedback(gesundheit, ['modus']).text, /Reihenfolge; die Mitte/);
  assert.match(middleFeedback(gesundheit, ['modus', 'median', 'mittelwert']).text, /Darum hier Modus und Median/);
  assert.ok(middleFeedback(alter, ['modus', 'median', 'mittelwert']).ok);
  assert.match(middleFeedback(alter, ['modus', 'median']).text, /Ein Jahr ist überall gleich lang/);
  assert.match(middleFeedback(alter, ['mittelwert']).text, /erst recht/);
  assert.equal(middleFeedback(wahl, []).text, 'Parteien sind nominal: nur der Modus.');
});

test('hints, predictions, self-test, error help and script are complete', () => {
  for (const [k, steps] of Object.entries(HINTS)) {
    assert.equal(steps.length, 3, k);
    for (const s of steps) assert.doesNotMatch(s, /<\/?code>|&gt;|&lt;/, k);
  }
  for (const p of Object.values(PREDICTIONS)) assert.equal(p.options.length, 3, p.id);
  assert.equal(SELF_TEST.length, 5);
  assert.deepEqual(SELF_TEST.map(s => s.answer), [0, 1, 1, 1, 0]);
  assert.equal(ERROR_HELP.length, 9);
  assert.match(SCRIPT, /^# Sitzung 3: Erste Auszählung\n# Statistikatlas, Methoden Ib, ALLBUS 2023 \(ZA8831 v1\.3\.0\)\n/);
  assert.doesNotMatch(SCRIPT, /⟦|⟧|Probier-Werkstatt|Eine Idee/);
  for (const k of SCRIPT_PARTS) assert.ok(SCRIPT.includes(`# ---- ${TEMPLATES[k].title} ----\n`), k);
  assert.ok(SCRIPT.includes('0.66 + 15.67') && SCRIPT.includes('988 / (3984 + 603) * 100') && SCRIPT.includes('100 - 67.42'));
});

test('texts: no „(fiktiv)“, no middle dot next to numbers', () => {
  const all = JSON.stringify([QUESTIONS, HINTS, SELF_TEST, ERROR_HELP, K1B_Q, K1C_Q, K2B_Q, K3A_Q, K3C_Q, K4_Q, MIDDLE_ROWS, MISSING_CODES]);
  assert.doesNotMatch(all, /fiktiv/);
  assert.doesNotMatch(all, /·/);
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

test('learning path „Zum Anfassen“: the twenty book readers give the table, mode and median the element shows', () => {
  const r2 = (x: number) => Math.round(x * 100) / 100;
  const n = (c: number) => BUECHER20.filter(v => v === c).length;
  assert.equal(BUECHER20.length, 20);
  assert.deepEqual([1, 2, 3, 4, 5, -8, -9].map(n), [3, 2, 4, 5, 1, 4, 1]);
  const valid = BUECHER20.filter(v => v > 0);
  assert.equal(valid.length, 15);
  assert.deepEqual([1, 2, 3, 4, 5, -8, -9].map(c => r2(n(c) / 20 * 100)), [15, 10, 20, 25, 5, 20, 5]);
  assert.equal(r2(valid.length / 20 * 100), 75);
  const pct = [1, 2, 3, 4, 5].map(c => r2(n(c) / 15 * 100));
  assert.deepEqual(pct, [20, 13.33, 26.67, 33.33, 6.67]);
  const cum = [1, 2, 3, 4, 5].map((_, i) => r2([1, 2, 3, 4, 5].slice(0, i + 1).reduce((a, c) => a + n(c), 0) / 15 * 100));
  assert.deepEqual(cum, [20, 33.33, 60, 93.33, 100]);
  const sorted = [...valid].sort((a, b) => a - b);
  assert.equal(sorted[7], 3);                                        // median: person 8 of 15
  assert.equal(cum.findIndex(c => c >= 50) + 1, 3);                 // first Cum. % from 50
  assert.equal([1, 2, 3, 4, 5].reduce((m, c) => (n(c) > n(m) ? c : m)), 4); // mode, unique
  // task 2: one numerator (5 × SELTENER), three bases
  assert.deepEqual([20, 15 + 4, 15 + 1, 15].map(b => r2(5 / b * 100)), [25, 26.32, 31.25, 33.33]);
  assert.equal(r2(n(-8) / 20 * 100), 20);                           // far from the prediction border of a2-p (15 %)
});

test('learning path „Zum Anfassen“: CDU/CSU on every base the switches allow lies between Raw % and Valid %', () => {
  const m = PV01.missing, r2 = (x: number) => Math.round(x * 100) / 100;
  const reasons = [m.notEligible, m.dataError, m.noAnswer, m.dontKnow, m.refused];
  assert.equal(reasons.reduce((a, b) => a + b, 0), PV01.totalMissing);
  assert.equal(PV01.valid + PV01.totalMissing, PV01.total);
  for (let mask = 0; mask < 32; mask++) {
    const base = PV01.valid + reasons.reduce((s, k, i) => s + (mask & (1 << i) ? k : 0), 0);
    const p = r2(PV01.cdu.n / base * 100);
    assert.ok(p >= PV01.cdu.raw && p <= PV01.cdu.valid, String(mask));
  }
  assert.equal(r2(PV01.cdu.n / PV01.total * 100), PV01.cdu.raw);
  assert.equal(r2(PV01.cdu.n / PV01.valid * 100), PV01.cdu.valid);
  assert.equal(r2(PV01.cdu.n / (PV01.valid + m.dontKnow) * 100), 21.54);
  assert.equal(r2(PV01.cdu.n / (PV01.total - m.notEligible) * 100), 19.53);
});

/* ---------- Kursplan (26.11.2026): Kern und Übungen im Lernpfad ---------- */

test('Kursplan: the seesaw (Wippe) gives mean, median, deviations and the outlier the element states', () => {
  const w = WIPPE.werte, sum = w.reduce((a, b) => a + b, 0);
  const med = (x: number[]) => { const s = [...x].sort((a, b) => a - b); return (s[4] + s[5]) / 2; };
  assert.equal(w.length, 10);
  assert.equal(sum, WIPPE.summe);
  assert.equal(sum / 10, WIPPE.mittel);
  assert.equal(med(w), WIPPE.median);
  assert.equal(w.filter(v => v < WIPPE.mittel).reduce((s, v) => s + WIPPE.mittel - v, 0), WIPPE.links);
  assert.equal(w.filter(v => v > WIPPE.mittel).reduce((s, v) => s + v - WIPPE.mittel, 0), WIPPE.rechts);
  assert.notEqual(WIPPE.mittel, WIPPE.median); // mean and median are distinguishable by the tolerance
  assert.ok(Math.abs(WIPPE.mittel - WIPPE.median) > WIPPE.tol);
  const nach = w.map((v, i) => (i === WIPPE.ausreisser.index ? WIPPE.ausreisser.nachher : v));
  assert.equal(w[WIPPE.ausreisser.index], WIPPE.ausreisser.vorher);
  assert.equal(nach.reduce((a, b) => a + b, 0) / 10, WIPPE.mittelNachher);
  assert.equal(med(nach), WIPPE.medianNachher);
  assert.ok(Math.abs(WIPPE.mittelNachher - WIPPE.mittel) > 2 * WIPPE.tol); // the old mean is not accepted in part 2
  assert.ok(WIPPE.vSchritt <= 2 * WIPPE.tol);
  for (const v of [...w, ...nach]) assert.ok(v >= WIPPE.von && v <= WIPPE.bis);
});

test('Kursplan: describe(dw15) numbers and the questions of task 3', () => {
  const [a5a, a5b] = QUESTIONS_LERNPFAD.a5;
  assert.equal(a5a.target, DW15.mean);
  assert.equal(judge(a5a, '37,9'), 'right');
  assert.equal(judge(a5a, '37.889'), 'right');
  assert.equal(judge(a5a, '40'), 'wrong');
  assert.equal(a5b.target, 'teilzeit');
  assert.ok(DW15.mean < DW15.median);
  assert.equal(DW15.n + DW15.missing, 5246);
  // the stem of a5b names the median, never the mean asked by a5a
  assert.doesNotMatch(a5b.label, /37/);
  assert.match(a5b.right, /Jede fünfte Person arbeitet 30 Stunden oder weniger/);
  assert.ok(DW15.cum30 >= 20 && DW15.cum30 < 21);
});

test('Funktionen im Kern (27.11.2026): the task-3 template looks dw15 up with codebook() and describes the new Länder with filter()', () => {
  const code = TEMPLATES.a5.code;
  assert.match(code, /^codebook\(allbus, dw15\)$/m);
  assert.match(code, /^osten <- allbus %>%\n  filter\(eastwest == 2\)$/m);
  assert.match(code, /^osten %>%\n  describe\(dw15\)$/m);
  // whoever reads the second describe() output gets told which output is meant
  const [a5a] = QUESTIONS_LERNPFAD.a5;
  assert.equal(judge(a5a, '38.462'), 'wrong');
  assert.match(hintFor(a5a, '38.462'), /neuen Bundesländer/);
  assert.match(hintFor(a5a, '38,5'), /neuen Bundesländer/);
  assert.ok(DW15_OST.mean < DW15_OST.median && Math.abs(DW15_OST.mean - DW15.mean) > 0.3);
  // the hint names neither the mean of all respondents nor the median
  assert.doesNotMatch(hintFor(a5a, '38.462'), /37|40/);
});

test('Kursplan: questions of core and exercises exist, every task has three-step help', () => {
  const ids = (k: 'a1' | 'a2') => QUESTIONS[k].map(x => x.id);
  for (const k of ['a1', 'u1'] as const) for (const id of KERN_FRAGEN[k]) assert.ok(ids('a1').includes(id), id);
  for (const k of ['a2', 'u2'] as const) for (const id of KERN_FRAGEN[k]) assert.ok(ids('a2').includes(id), id);
  const kern = [...KERN_FRAGEN.a1, ...KERN_FRAGEN.a2, ...QUESTIONS_LERNPFAD.a5.map(x => x.id)];
  assert.ok(kern.length >= 6 && kern.length <= 8, String(kern.length));
  for (const [k, steps] of Object.entries(HINTS_LERNPFAD)) {
    assert.equal(steps.length, 3, k);
    for (const st of steps) assert.doesNotMatch(st, /<\/?code>|&gt;|&lt;/, k);
  }
  // Stage 1 of the core help gives no solution numbers.
  assert.doesNotMatch(HINTS_LERNPFAD.a1[0], /5\.188|39,84|51,72/);
  assert.doesNotMatch(HINTS_LERNPFAD.a2[0], /603|18,83|24,80/);
  assert.doesNotMatch(HINTS_LERNPFAD.a5[0], /37|40/);
  assert.equal(SELF_TEST_LERNPFAD.length, 6);
  for (const t of SELF_TEST_LERNPFAD) assert.doesNotMatch(t.why, /Grundlage/);
  assert.doesNotMatch(JSON.stringify([QUESTIONS_LERNPFAD, HINTS_LERNPFAD, SELF_TEST_LERNPFAD]), /fiktiv|·/);
});

test('Kursplan: exercise 5 draws shares of 30 and 1,000 from ep04 with a fixed seed; the solution bounds hold almost all', () => {
  const wahr = STICHPROBEN.anteile[STICHPROBEN.kategorie] / STICHPROBEN.anteile.reduce((a, b) => a + b, 0) * 100;
  assert.equal(Math.round(wahr * 100) / 100, STICHPROBEN.wahr);
  assert.equal(STICHPROBEN.wahr, EP04.rows[3].valid);
  for (const [z, g] of [[ZUEGE_30, STICHPROBEN.klein], [ZUEGE_1000, STICHPROBEN.gross]] as const) {
    assert.equal(z.length, STICHPROBEN.anzahl);
    for (const v of z) assert.ok(v >= STICHPROBEN.von && v <= STICHPROBEN.bis, String(v));
    const drin = z.filter(v => v >= g.loesung[0] && v <= g.loesung[1]).length / z.length;
    assert.ok(drin >= 0.9 && drin <= 0.98, `${g.n}: ${drin}`);
  }
  // fixed sequence (what the texts claim)
  const r1 = (x: number) => Math.round(x * 10) / 10;
  assert.deepEqual([Math.min(...ZUEGE_30), Math.max(...ZUEGE_30)].map(r1), [23.3, 56.7]);
  assert.deepEqual([Math.min(...ZUEGE_1000), Math.max(...ZUEGE_1000)].map(r1), [36.7, 42.2]);
  assert.ok(ZUEGE_30.some(v => Math.abs(v - STICHPROBEN.wahr) > 15)); // „einzelne liegen über 15 Prozentpunkte daneben“
  assert.ok(ZUEGE_1000.every(v => Math.abs(v - STICHPROBEN.wahr) < 5));
  // shares of 30 are multiples of 1/30: a reachable boundary position gives 90 to 98 %
  for (const v of ZUEGE_30) assert.ok(Math.abs(v * 30 / 100 - Math.round(v * 30 / 100)) < 1e-9);
  const breite30 = STICHPROBEN.klein.loesung[1] - STICHPROBEN.klein.loesung[0], breite1000 = STICHPROBEN.gross.loesung[1] - STICHPROBEN.gross.loesung[0];
  assert.ok(breite1000 < breite30 / 4); // „viel enger, nur noch ein kleiner Teil der Breite“
});

test('Kursplan: the learning-path script holds every template of the page, the atlas script stays as it was', () => {
  for (const k of Object.keys(TEMPLATES).filter(k => !TEMPLATES[k].tryOut)) assert.ok(SCRIPT_LERNPFAD.includes(`# ---- ${TEMPLATES[k].title} ----\n`), k);
  assert.ok(SCRIPT_LERNPFAD.includes('describe(dw15)'));
  assert.doesNotMatch(SCRIPT, /dw15/);
  assert.doesNotMatch(SCRIPT_LERNPFAD, /⟦|⟧|Probier-Werkstatt|Eine Idee/);
  assert.deepEqual(NUR_LERNPFAD, ['a5', 'frei_a5']);
});

test('Nachbesserung: help stage 3 of exercise 5 names bounds that pass, a5b offers a mirrored distractor', () => {
  const zw = (z: number[], a: number, b: number) => z.filter(v => v >= a && v <= b).length / z.length;
  assert.match(HINTS_LERNPFAD.u5[2], /zwischen etwa 25 und 57 %/);
  const a30 = zw(ZUEGE_30, 25, 57), a1000 = zw(ZUEGE_1000, 37, 42);
  assert.ok(a30 >= 0.9 && a30 <= 0.98, String(a30));
  assert.ok(a1000 >= 0.9 && a1000 <= 0.98, String(a1000));
  const a5b = QUESTIONS_LERNPFAD.a5[1];
  assert.deepEqual(a5b.kind === 'choice' ? a5b.options.map(o => o.value) : [], ['teilzeit', 'fehlend', 'viel']);
  assert.ok(a5b.wrongBy?.viel && a5b.wrongBy.fehlend);
  assert.doesNotMatch(JSON.stringify(a5b), /nicht so weit/);
  assert.doesNotMatch(HINTS_LERNPFAD.u1[0], /mehr als die Hälfte/);
});

test('Endprüfung Kursplan: keine Frage, keine Rückmeldung, keine Hilfe und kein Seitentext des Lernpfads nennt die Antwort einer anderen Frage', () => {
  // Gemeinsame Prüfung aus src/tasks/kit/antwortLecks.ts, alles im Wortlaut des Lernpfads (kapitel.js ausgewertet, Kern und Übungen).
  const S = lernpfadSeite('k03', INHALT);
  type F = (typeof S.fragen)[number];
  // Modus und Median von ep04 sind Kategoriennamen; sie stehen in jeder Aufzählung der Kategorien (auch als Optionen der Nachbarfrage).
  // Als Leck zählen sie darum nur zusammen mit dem Kennwert.
  const KATEGORIE: Record<string, string[]> = {
    a1c: ['Modus: „etwas schlechter“', 'Modus „etwas schlechter“', '„etwas schlechter“ ist nur die häufigste', '„etwas schlechter“ ist die häufigste'],
    a1d: ['Median: „gleichbleibend“', 'Median „gleichbleibend“', 'liegt bei „gleichbleibend“', 'erwartet „gleichbleibend“'],
  };
  const antwort = (x: F) => KATEGORIE[x.id] ?? antwortTokens(x);
  // Ausnahme mit Grund: Übung 4 ist die Fortsetzung von Übung 3 (dieselbe Variable dw19, „Liegt die Hälfte über dem Mittelwert?“).
  // Sie nennt Mittelwert, Median und N aus Übung 3 als Ausgangspunkt, damit sie für sich lösbar bleibt.
  const ausUebung3 = (wo: string, geber: string) => /^(a4[a-z] |kapitel\.js (a4[.-]|FREI\.a4)|Hilfe Stufe \d a4)/.test(wo) && geber.startsWith('a3');
  const immer: [string, string][] = [...Object.entries(S.hilfen).map(([k, h]) => [`Hilfe Stufe 1 ${k}`, h[0]] as [string, string]), ...S.texte];
  const lecks = antwortLecks({ fragen: S.fragen, texte: frageTexte, antwort, immer })
    .filter(l => { const m = /^(.*) nennt die Antwort von (\S+):/.exec(l)!; return !ausUebung3(m[1], m[2]); });
  assert.deepEqual(lecks, []);
  // Hilfe Stufe 2 und 3 ist zugeklappt, aber jederzeit offen: Sie darf nur Antworten ihrer eigenen Aufgabe nennen.
  const fremd: string[] = [];
  for (const [k, h] of Object.entries(S.hilfen)) for (const x of S.fragen.filter(f => f.aufgabe !== k)) for (const tok of antwort(x)) {
    for (const [i, t] of h.entries()) if (i > 0 && nennt(t, tok) && !ausUebung3(`Hilfe Stufe ${i + 1} ${k}`, x.id)) fremd.push(`Hilfe ${k} Stufe ${i + 1} nennt ${x.id}: ${tok}`);
  }
  assert.deepEqual(fremd, []);
  assert.ok(S.fragen.length >= 20 && S.texte.length > 300, `${S.fragen.length} Fragen, ${S.texte.length} Texte`);
  // Gegenprobe: Im Wortlaut der Atlas-Seite schlägt die Prüfung an (a3e nennt Median und Mittelwert, nach denen a3a und a3b fragen).
  const atlas = antwortLecks({ fragen: ALL_QUESTIONS, texte: frageTexte, antwort: x => KATEGORIE[x.id] ?? antwortTokens(x) });
  assert.ok(atlas.some(l => l.startsWith('a3e options[1].label nennt die Antwort von a3b')), 'Gegenprobe');
});
