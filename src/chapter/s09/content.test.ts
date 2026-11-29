import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import * as INHALT from './content';
import { rStyleProblems } from '../../tasks/kit/rStyle';
import { ols } from '../../tasks/kit/ols';
import { judge } from '../answers';
import { parseMarks } from '../workshop/editor';
import { rScript } from '../../../scripts/chapter-r-export';
import { feedbackFor } from './check';
import { antwortLecks, antwortTokens, ersetze, veralteteErsetzungen } from '../../tasks/kit/antwortLecks';
import {
  A1_FIT, A3_STAGES, A4_FIT, ANFASSEN_GERADE, EIGHT, EIGHT_LINE, ERROR_HELP, FAN, HINTS, K1B_Q, K1C_Q, K2C_Q, K3A_Q, K3B_Q, K4_Q, LAGE_CROSSTAB, LAGE_FIT,
  LAGE_PREDICTIONS, LAGE_STAGES, NINE_LINE, NINTH, PREDICTIONS, QUESTIONS, REQUIRED, ROOMS, ROOMS_LINE, SCRIPT, SCRIPT_PARTS, SELF_TEST,
  SLOPES, SSE_BY_SLOPE, TEMPLATES, type S9Question,
  ANFASSEN_KURSPLAN, HINTS_LERNPFAD, KERN_FRAGEN, PREDICTIONS_LERNPFAD, QUESTIONS_LERNPFAD, SELF_TEST_LERNPFAD, TEXT_LERNPFAD,
} from './content';

const KEYS = ['start', 'r_kurz', 'r_summary', 'a1p', 'a1', 'a1r', 'frei_a1', 'a2', 'frei_a2', 'a3', 'frei_a3', 'a4', 'a4r', 'frei_a4'];
const ALL_Q: S9Question[] = [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3, ...QUESTIONS.a4, K1B_Q, K1C_Q, K2C_Q, K3A_Q, K3B_Q, K4_Q];

test('all templates of the plan are there, the four free ones marked as try-out', () => {
  assert.deepEqual(Object.keys(TEMPLATES), KEYS);
  for (const [key, t] of Object.entries(TEMPLATES)) {
    assert.ok(t.title.length > 0, key);
    assert.equal(!!t.tryOut, key.startsWith('frei_'), key);
  }
});

test('every template stands word for word in sitzung09.md', () => {
  const plan = readFileSync(new URL('../../../docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/sitzung09.md', import.meta.url), 'utf8');
  for (const [key, t] of Object.entries(TEMPLATES)) assert.ok(plan.includes(t.code.replace(/\n+$/, '')), key);
});

test('every template passes the R style check of the learning path', () => {
  for (const [key, t] of Object.entries(TEMPLATES)) assert.deepEqual(rStyleProblems(parseMarks(t.code).code), [], key);
});

test('templates follow the session conventions: %>%, drop_na(), no ifelse', () => {
  for (const [key, t] of Object.entries(TEMPLATES)) {
    assert.doesNotMatch(t.code, /\|>/, key);
    assert.doesNotMatch(t.code, /!\s*is\.na/, key);
    assert.doesNotMatch(t.code, /ifelse/, key);
  }
  assert.match(TEMPLATES.start.code, /library\(tidyverse\)\nlibrary\(mariposa\)/);
});

/** ALLBUS variables the templates read (everything else must be built in the same template). */
const ALLBUS_VARS = new Set(['ls01', 'ep03', 'ps03', 'pt03', 'id02', 'pa01', 'ep01', 'wghtpew']);

/** Names a template uses but does not build: identifiers outside strings and comments, not called, not an argument name. */
function foreignObjects(code: string): string[] {
  const clean = parseMarks(code).code.split('\n').map(l => l.replace(/#.*$/, '').replace(/^library\([^)]*\)$/, '')).join('\n').replace(/"[^"]*"/g, '""');
  const built = new Set<string>(['allbus']);
  for (const m of clean.matchAll(/([A-Za-z_][A-Za-z0-9_.]*)\s*<-/g)) built.add(m[1]);
  for (const m of clean.matchAll(/mutate\(([\s\S]*?)\n?\s*\)\s*(%>%|$)/g)) for (const d of m[1].matchAll(/([A-Za-z_][A-Za-z0-9_]*)\s*=(?!=)/g)) built.add(d[1]);
  const used: string[] = [];
  for (const m of clean.replace(/\d+\.\d+/g, s => '0'.repeat(s.length)).matchAll(/[A-Za-z_][A-Za-z0-9_.]*/g)) {
    const name = m[0], after = clean.slice(m.index! + name.length);
    if (/^\s*\(/.test(after) || /^\s*=(?!=)/.test(after) || /^\d/.test(name)) continue;
    if (!built.has(name) && !ALLBUS_VARS.has(name)) used.push(name);
  }
  return used;
}

test('every template uses only objects it builds itself (besides allbus and its variables)', () => {
  for (const [key, t] of Object.entries(TEMPLATES)) assert.deepEqual(foreignObjects(t.code), [], key);
  // the checker notices a missing recode (the werkstatt resets allbus before every run)
  assert.deepEqual(foreignObjects('allbus %>%\n  linear_regression(demo ~ pt03, weights = wghtpew)'), ['demo']);
  assert.deepEqual(foreignObjects('summary(modell)'), ['modell']);
  // Every template that needs demo recodes ps03 itself.
  for (const [key, t] of Object.entries(TEMPLATES)) if (/\bdemo\b/.test(t.code)) assert.match(t.code, /demo\s*= rec\(ps03, rules = "rev"\)/, key);
  for (const [key, t] of Object.entries(TEMPLATES)) if (/\blage\b/.test(t.code.replace(/#.*$/gm, ''))) assert.match(t.code, /lage = rec\(ep03, rules = "rev"\)/, key);
});

test('every try-out template starts with an executable suggestion', () => {
  for (const [key, t] of Object.entries(TEMPLATES).filter(([, t]) => t.tryOut)) {
    const lines = t.code.split('\n').map(l => l.trim()).filter(Boolean);
    assert.ok(lines[0].startsWith('# Eine Idee'), key);
    assert.ok(lines.some(l => !l.startsWith('#')), key);
    assert.doesNotMatch(t.code, /⟦/, key);
  }
});

test('marks sit where the plan has them', () => {
  const words = (k: string) => parseMarks(TEMPLATES[k].code).marks.map(m => m.word);
  assert.deepEqual(words('a1r'), ['3.570', '1.073', '4']);
  assert.deepEqual(words('a4r'), ['3.570', '1.073', '4']);
  assert.deepEqual(words('a2'), ['pt03']);
  assert.deepEqual(words('a3'), ['3.570', '1.073']);
  for (const k of ['start', 'r_kurz', 'r_summary', 'a1p', 'a1', 'a4']) assert.deepEqual(words(k), [], k);
});

test('constructed examples: eight persons, the ninth person, ten rooms (least squares in TS)', () => {
  const fit = (pts: { x: number; y: number }[]) => ols(pts.map(p => p.y), [pts.map(p => p.x)]);
  const eight = fit(EIGHT);
  assert.deepEqual(eight.coef.map(v => Math.round(v * 1e9) / 1e9), [EIGHT_LINE.intercept, EIGHT_LINE.slope]);
  assert.ok(Math.abs(eight.ssResidual - EIGHT_LINE.sse) < 1e-9);
  assert.ok(Math.abs(eight.ssTotal - EIGHT_LINE.sseMean) < 1e-9);
  assert.equal(Math.round(eight.r2 * 100) / 100, EIGHT_LINE.r2);
  assert.deepEqual([EIGHT.reduce((s, p) => s + p.x, 0) / 8, EIGHT.reduce((s, p) => s + p.y, 0) / 8], [EIGHT_LINE.centre.x, EIGHT_LINE.centre.y]);
  // residuals: six of length 1, two on the line
  assert.deepEqual(eight.residuals.map(r => Math.round(r)), [-1, 0, 1, -1, 1, 0, 1, -1]);
  // slider: 18 − 24 b + 12 b² through the centre
  SLOPES.forEach((b, i) => {
    const s = EIGHT.reduce((a, p) => a + (p.y - (7 - 3 * b) - b * p.x) ** 2, 0);
    assert.equal(s, SSE_BY_SLOPE[i], `b = ${b}`);
    assert.equal(18 - 24 * b + 12 * b * b, SSE_BY_SLOPE[i]);
  });
  assert.equal(Math.min(...SSE_BY_SLOPE), 6);
  assert.equal(SLOPES[SSE_BY_SLOPE.indexOf(6)], 1);
  const nine = fit([...EIGHT, NINTH]);
  assert.deepEqual(nine.coef.map(v => Math.round(v * 1000) / 1000), [NINE_LINE.intercept, NINE_LINE.slope]);
  assert.equal(Math.round(nine.r2 * 1000) / 1000, NINE_LINE.r2Exact);
  assert.equal(Math.round(nine.r2 * 100) / 100, NINE_LINE.r2);
  assert.equal((NINTH.y - (EIGHT_LINE.intercept + EIGHT_LINE.slope * NINTH.x)) ** 2, 49);
  const rooms = fit(ROOMS);
  assert.deepEqual(rooms.coef.map(v => Math.round(v * 1e9) / 1e9), [ROOMS_LINE.intercept, ROOMS_LINE.slope]);
  assert.ok(Math.abs(rooms.r2) < 1e-12);
  assert.equal(FAN.length, 10);
});

test('learning path, „Zum Anfassen“: start line, residuals, sums and the split of one person (eight persons)', () => {
  const sse = (f: (x: number) => number) => EIGHT.reduce((s, p) => s + (p.y - f(p.x)) ** 2, 0);
  const [h1, h5] = ANFASSEN_GERADE.start;
  assert.equal(sse(x => h1 + (h5 - h1) * (x - 1) / 4), ANFASSEN_GERADE.startSse);
  const line = (x: number) => EIGHT_LINE.intercept + EIGHT_LINE.slope * x, mean = EIGHT_LINE.centre.y;
  // the line through the two handles at Lage 1 and 5 is the best line for heights 5 and 9
  assert.deepEqual([line(1), line(5)], [5, 9]);
  assert.deepEqual(EIGHT.map(p => p.y - line(p.x)), ANFASSEN_GERADE.residualsLine);
  assert.deepEqual(EIGHT.map(p => p.y - mean), ANFASSEN_GERADE.residualsMean);
  assert.equal(ANFASSEN_GERADE.residualsLine.reduce((s, r) => s + r * r, 0), EIGHT_LINE.sse);
  assert.equal(ANFASSEN_GERADE.residualsMean.reduce((s, r) => s + r * r, 0), EIGHT_LINE.sseMean);
  assert.equal(EIGHT.reduce((s, p) => s + (line(p.x) - mean) ** 2, 0), ANFASSEN_GERADE.sseExplained);
  assert.equal(EIGHT_LINE.sseMean - EIGHT_LINE.sse, ANFASSEN_GERADE.sseExplained);
  assert.equal(Math.round(ANFASSEN_GERADE.sseExplained / EIGHT_LINE.sseMean * 100), 67);
  const { index, total, explained, residual } = ANFASSEN_GERADE.split, p = EIGHT[index];
  assert.deepEqual([p.x, p.y], [1, 4]);
  assert.deepEqual([p.y - mean, line(p.x) - mean, p.y - line(p.x)], [total, explained, residual]);
  assert.equal(explained + residual, total);
  // no other line has a smaller sum: a grid of heights in steps of 0.1 around the best line
  for (let a = 4; a <= 6; a += 0.1) for (let b = 8; b <= 10; b += 0.1) assert.ok(sse(x => a + (b - a) * (x - 1) / 4) >= EIGHT_LINE.sse - 1e-9);
});

test('ALLBUS aggregates are internally consistent', () => {
  assert.equal(LAGE_CROSSTAB.length, 11);
  for (const row of LAGE_CROSSTAB) assert.equal(row.length, 5);
  const colSums = [0, 1, 2, 3, 4].map(k => LAGE_CROSSTAB.reduce((s, r) => s + r[k], 0));
  assert.deepEqual(colSums, [77, 436, 1491, 2751, 377], 'crosstab totals (rounded cells; describe() shows 435 and 378)');
  assert.equal(Math.max(...LAGE_CROSSTAB.flat()), 908);
  // each describe() N is a rounded weighted count: together 5.132, the model prints round(Σw) = 5.133
  assert.ok(Math.abs(LAGE_STAGES.n.reduce((a, b) => a + b, 0) - LAGE_FIT.n) <= 1);
  // predictions with the printed coefficients
  LAGE_PREDICTIONS.forEach((p, i) => assert.equal(Math.round((LAGE_FIT.intercept + LAGE_FIT.slope * (i + 1)) * 1000) / 1000, p));
  assert.equal(Math.round((LAGE_PREDICTIONS[4] - LAGE_PREDICTIONS[0]) * 100) / 100, 4.29);
  assert.equal(Math.round((LAGE_FIT.intercept + 6 * LAGE_FIT.slope) * 1000) / 1000, 10.008);
  assert.equal(Math.round((1 - LAGE_FIT.ssResidual / LAGE_FIT.ssTotal) * 1000) / 1000, LAGE_FIT.r2);
  assert.equal(Math.round((1 - (LAGE_FIT.sigma / LAGE_FIT.sdY) ** 2) * 100) / 100, 0.2);
  assert.equal(Math.round(100 * LAGE_FIT.ssRegression / LAGE_FIT.ssTotal * 10) / 10, 20.3);
  assert.ok(2.715 / 1.269 > 2, 'Faustregel bei lage erfüllt');
  // task 1
  assert.equal(Math.round((A1_FIT.intercept + 7 * A1_FIT.slope) * 1000) / 1000, A1_FIT.predict7);
  assert.equal(Math.round((A1_FIT.intercept + A1_FIT.slope) * 1000) / 1000, A1_FIT.predict1);
  assert.equal(Math.round(6 * A1_FIT.slope * 100) / 100, A1_FIT.diff1to7);
  assert.equal(Math.round((A1_FIT.intercept + A1_FIT.slope) * 7 * 1000) / 1000, 19.271);
  assert.equal(Math.round(A1_FIT.slope * A1_FIT.swapped.slope * 1000) / 1000, 0.345);
  // task 3
  assert.equal(Math.round(A3_STAGES.sd[0] / A3_STAGES.sd[5] * 100) / 100, 1.86);
  assert.ok(A3_STAGES.sd[0] / A3_STAGES.sd[5] < 2, 'Faustregel bei pt03 knapp nicht erfüllt');
  assert.equal(Math.min(...A3_STAGES.sd), A3_STAGES.sd[5]);
  assert.equal(Math.max(...A3_STAGES.sd), A3_STAGES.sd[0]);
  assert.equal(Math.round((A1_FIT.intercept + 7 * A1_FIT.slope - A3_STAGES.demo7) * 1000) / 1000, -A3_STAGES.mean[6]);
  // task 4
  assert.equal(Math.round((A4_FIT.intercept + A4_FIT.slope) * 1000) / 1000, A4_FIT.predict1);
  assert.equal(Math.round((A4_FIT.intercept + 10 * A4_FIT.slope) * 1000) / 1000, A4_FIT.predict10);
  assert.equal(Math.round((A4_FIT.mean[0] - A4_FIT.predict1) * 1000) / 1000, -0.853);
  assert.equal(Math.round((A4_FIT.mean[9] - A4_FIT.predict10) * 1000) / 1000, -0.921);
  assert.equal(Math.round((A4_FIT.mean[8] - (A4_FIT.intercept + 9 * A4_FIT.slope)) * 1000) / 1000, -0.821);
  for (const k of [3, 4, 5, 6]) {
    const d = A4_FIT.mean[k - 1] - (A4_FIT.intercept + k * A4_FIT.slope);
    assert.ok(d > 0 && d < 0.2, `Stufe ${k}`);
  }
  assert.deepEqual([A4_FIT.nStage[8], A4_FIT.nStage[9]], [37, 38]);
});

test('questions: ids unique, targets as in the plan, choice targets among the options', () => {
  const ids = ALL_Q.map(q => q.id);
  assert.equal(new Set(ids).size, ids.length);
  const targets = (qs: S9Question[]) => qs.map(q => q.target);
  assert.deepEqual(targets(QUESTIONS.a1), [2.288, 0.465, 5.543, 'a', 'a', 3575]);
  assert.deepEqual(targets(QUESTIONS.a2), [0.346, 'a', 1.031, 0.06, 0.412, 'a']);
  assert.deepEqual(targets(QUESTIONS.a3), ['s6', 1.325, -0.405, 'a', 'a']);
  assert.deepEqual(targets(QUESTIONS.a4), [-0.14, 4.717, 3.864, 'a', 'a']);
  assert.deepEqual(REQUIRED, [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3]);
  for (const q of ALL_Q) {
    assert.ok(q.label && q.right && q.hint && q.short, q.id);
    if (q.kind === 'choice') {
      assert.ok(q.options.some(o => o.value === q.target), q.id);
      for (const k of Object.keys(q.wrong ?? {})) assert.ok(q.options.some(o => o.value === k) && k !== q.target, `${q.id} ${k}`);
    }
    for (const s of q.special ?? []) for (const v of s.at) assert.equal(judge(q, String(v)), 'wrong', `${q.id}: special ${v} is not right`);
  }
  const tol = (id: string) => { const q = ALL_Q.find(x => x.id === id)!; return q.kind === 'number' ? q.tolerance : undefined; };
  assert.deepEqual(['a1a', 'a1b', 'a1c', 'a1f', 'a3c', 'a4b'].map(tol), [0.001, 0.001, 0.005, undefined, 0.01, 0.005]);
});

test('answers in R and German notation, minus signs and special feedback (decision 12)', () => {
  const q = (id: string) => ALL_Q.find(x => x.id === id)!;
  const right = (id: string, ...xs: string[]) => { for (const x of xs) assert.equal(judge(q(id), x), 'right', `${id}: ${x}`); };
  right('a1a', '2.288', '2,288'); right('a1b', '0.465', '0,465'); right('a1c', '5.543', '5,545', '5.54');
  right('a1f', '3575', '3.575'); right('a2d', '0.06', '0,060'); right('a3c', '-0.405', '−0,405', '-0,4');
  right('a4a', '-0.140', '−0,14'); right('a4b', '4.717'); right('a4c', '3,864');
  assert.equal(judge(q('a1f'), '3574'), 'wrong');
  assert.equal(judge(q('a3c'), '-0.442'), 'wrong');
  assert.equal(judge(q('a1a'), ''), 'open');
  const fb = (id: string, x: string) => feedbackFor(q(id), x).text;
  assert.match(fb('a1a', '0.046'), /Standardfehler/);
  assert.match(fb('a1a', '2.168'), /ohne Gewicht/);
  assert.match(fb('a1b', '-0.465'), /Vorzeichen ist gedreht/);
  assert.match(fb('a1b', '0,743'), /getauschten Seiten/);
  assert.match(fb('a1c', '7.862'), /Beispiel aus Grundlage 1/);
  assert.match(fb('a1c', '19,271'), /Erst mal, dann plus/);
  assert.match(fb('a1f', '5.246'), /alle Befragten/);
  assert.match(fb('a2a', '34,6'), /In Prozent richtig gedacht/);
  assert.match(fb('a2c', '1.274'), /Standardabweichung von demo/);
  assert.match(fb('a2d', '0.346'), /noch das Ergebnis für pt03/);
  assert.match(fb('a2e', '2.966'), /Konstante/);
  assert.match(fb('a3b', '-2.179'), /Mittelwert \(Mean\)/);
  assert.match(fb('a3b', '−0,289'), /Mittelwert \(Mean\)/);
  assert.match(fb('a3c', '-5.943'), /Zahlen aus Grundlage 1/);
  assert.match(fb('a3c', '0.405'), /Minuszeichen/);
  assert.match(fb('a3c', '0.952'), /Das ist SD/);
  assert.match(fb('a4a', '0.14'), /Achte auf das Minus/);
  assert.match(fb('a4b', '4.997'), /Steigung ist negativ/);
  assert.match(fb('a3a', 's7'), /Eine Tabelle davor/);
  assert.equal(fb('a3a', 's3'), q('a3a').hint);
  assert.match(fb('a1d', 'c'), /behauptet eine ⟪Ursache\|kausalitaet⟫/);
  assert.equal(fb('a1b', '0.5'), q('a1b').hint);
});

test('predictions, hints, self-test and error help are complete', () => {
  for (const [k, p] of Object.entries(PREDICTIONS)) {
    assert.equal(p.id, k);
    assert.ok(p.options.length >= 3 && p.resolution && p.prompt, k);
  }
  for (const [k, steps] of Object.entries(HINTS)) {
    assert.equal(steps.length, 3, k);
    for (const s of steps) assert.doesNotMatch(s, /<\/?code>|&gt;|&lt;|·/, k);
  }
  assert.equal(SELF_TEST.length, 5);
  assert.deepEqual(SELF_TEST.map(s => s.answer), [0, 0, 1, 1, 1]);
  for (const s of SELF_TEST) assert.ok(s.answer >= 0 && s.answer < s.options.length && s.why, s.question);
  assert.equal(ERROR_HELP.length, 10);
});

test('no „·“ and no „(fiktiv)“ in any text of the session', () => {
  const texts = JSON.stringify([ALL_Q, PREDICTIONS, HINTS, SELF_TEST, ERROR_HELP]);
  assert.doesNotMatch(texts, /·/);
  assert.doesNotMatch(texts, /fiktiv/i);
});

test('take-away script: header, parts in order, the note above a3, no try-outs, no marks', () => {
  assert.match(SCRIPT, /^# Sitzung 9: Lineare Regression\n# Statistikatlas, Methoden Ib, ALLBUS 2023 \(ZA8831 v1\.3\.0\), gewichtet mit wghtpew\n# Markierte Stellen aus dem Atlas stehen hier mit ihrem Beispielwert\.\n/);
  assert.deepEqual(SCRIPT_PARTS, ['start', 'r_kurz', 'r_summary', 'a1p', 'a1', 'a1r', 'a2', 'a3', 'a4', 'a4r']);
  const titles = [...SCRIPT.matchAll(/^# ---- (.*) ----$/gm)].map(m => m[1]);
  assert.deepEqual(titles, SCRIPT_PARTS.map(k => TEMPLATES[k].title));
  assert.match(SCRIPT, /# ---- Aufgabe 3: Residuen je Stufe und Levene-Test ----\n# Tausch 3\.570 und 1\.073 gegen Konstante und Steigung aus Aufgabe 1\.\n/);
  assert.doesNotMatch(SCRIPT, /⟦|⟧|Eine Idee/);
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

/* ---------- Lernpfad, Kursplan (26.11.2026) ---------- */

/** Alle Fragen des Lernpfads: Kern, Übungen und die Lernpfad-Frage a1g. */
const LP_Q: S9Question[] = [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3, ...QUESTIONS.a4, ...QUESTIONS_LERNPFAD.a1];
const lq = (id: string) => LP_Q.find(x => x.id === id)!;
/** Wortlaut wie im Lernpfad (kapitel.js): TEXT_LERNPFAD Ersetzung für Ersetzung. */
const um = (id: string, t: string) => ersetze(t, TEXT_LERNPFAD[id]);

test('Kursplan: the constructed numbers of „Zum Anfassen“ (eight persons) and the checks of each part', () => {
  const K = ANFASSEN_KURSPLAN;
  const sse = (f: (x: number) => number) => EIGHT.reduce((s, p) => s + (p.y - f(p.x)) ** 2, 0);
  const durch = (a: number, b: number) => (x: number) => a + (b - a) * (x - 1) / 4;
  const fit = ols(EIGHT.map(p => p.y), [EIGHT.map(p => p.x)]);
  // Aufgabe 1: Teil 1 verlangt eine Gerade mit höchstens 12, Teil 2 höchstens 7; die beste hat 6.
  assert.equal(K.passtSse, 2 * EIGHT_LINE.sse);
  assert.ok(sse(durch(5, 5)) > K.passtSse && sse(durch(7, 7)) > K.passtSse, 'Start und waagerechte Linien reichen in Teil 1 nicht');
  assert.ok(K.zielSse > EIGHT_LINE.sse && K.zielSse < K.passtSse);
  // VoiceOver: Griffe in Schritten von 0,5 erreichen beide Ziele.
  const halbe = Array.from({ length: 21 }, (_, i) => i / 2);
  assert.ok(halbe.some(a => halbe.some(b => sse(durch(a, b)) <= K.zielSse)));
  // Teil 3: Steigung 1 und Konstante 4 stehen unter den Optionen; die anderen Optionen sind andere Zahlen der Geraden.
  assert.deepEqual([K.steigung, K.konstante], [EIGHT_LINE.slope, EIGHT_LINE.intercept]);
  assert.ok(Math.abs(fit.coef[0] - 4) < 1e-9 && Math.abs(fit.coef[1] - 1) < 1e-9);
  assert.ok(K.steigungOptionen.includes(K.steigung) && K.konstanteOptionen.includes(K.konstante));
  assert.ok(!K.konstanteOptionen.includes(EIGHT_LINE.centre.y), 'keine Option nennt den Mittelwert 7 (Lösung von Aufgabe 2, Teil 1)');
  // Aufgabe 2, Teil 1: Die waagerechte Linie mit den kleinsten Quadraten liegt beim Mittelwert 7; Quadratsumme 18.
  const mean = EIGHT.reduce((s, p) => s + p.y, 0) / EIGHT.length;
  assert.equal(mean, EIGHT_LINE.centre.y);
  assert.equal(sse(() => mean), K.sq);
  for (let c = 0; c <= 10; c += 0.1) assert.ok(sse(() => c) >= K.sq - 1e-9);
  assert.ok(Math.abs(K.linieStart - mean) > K.linieTol && 0.5 <= 2 * K.linieTol, 'Start ist falsch; VoiceOver-Schritt 0,5 erreicht 7');
  // Varianz und Standardabweichung (÷ n − 1), Fehlervarianz und typischer Fehler (÷ n − 2).
  assert.equal(K.varianz, Math.round(K.sq / (EIGHT.length - 1) * 1000) / 1000);
  assert.equal(K.sd, Math.round(Math.sqrt(K.sq / (EIGHT.length - 1)) * 1000) / 1000);
  assert.equal(K.sqGerade, EIGHT_LINE.sse);
  assert.equal(K.fehlerVarianz, K.sqGerade / (EIGHT.length - 2));
  assert.equal(K.fehler, Math.sqrt(K.fehlerVarianz));
  // Teil 2: R² = 12/18 = 67 %; mit Schritten von 5 % sind 60 bis 75 richtig, 55 und 80 nicht.
  assert.equal(K.r2Prozent, Math.round((K.sq - K.sqGerade) / K.sq * 100));
  // Pearsons r der acht (Auffrischen aus Sitzung 6): r² = R², 0,82 × 0,82 ≈ 0,67.
  const mx = EIGHT.reduce((s, p) => s + p.x, 0) / EIGHT.length, my = EIGHT.reduce((s, p) => s + p.y, 0) / EIGHT.length;
  const sxy = EIGHT.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0), sxx = EIGHT.reduce((s, p) => s + (p.x - mx) ** 2, 0), syy = EIGHT.reduce((s, p) => s + (p.y - my) ** 2, 0);
  assert.equal(K.r, Math.round(sxy / Math.sqrt(sxx * syy) * 1000) / 1000);
  assert.equal(Math.round(0.82 * 0.82 * 100) / 100, Math.round((K.sq - K.sqGerade) / K.sq * 100) / 100);
  const r2 = (K.sq - K.sqGerade) / K.sq * 100, ok = (e: number) => Math.abs(e - r2) <= K.r2Tol;
  assert.deepEqual(Array.from({ length: 21 }, (_, i) => i * 5).filter(ok), [60, 65, 70, 75]);
  // Teil 3: im Band ± SD um den Mittelwert 6 von 8, im Band ± 1 um die Gerade alle 8, davon 6 auf dem Rand.
  assert.equal(EIGHT.filter(p => Math.abs(p.y - mean) <= K.sd).length, K.imBandMittel);
  const rest = EIGHT.map(p => p.y - (EIGHT_LINE.intercept + EIGHT_LINE.slope * p.x));
  assert.equal(rest.filter(r => Math.abs(r) <= K.fehler + 1e-9).length, K.imBandGerade);
  assert.equal(rest.filter(r => Math.abs(Math.abs(r) - K.fehler) < 1e-9).length, K.aufRandGerade);
  assert.ok(K.fehler < K.sd, 'das Band um die Gerade ist schmaler');
  // Keine gezeigte Zahl ist eine Antwort einer Zahlenfrage des Lernpfads.
  const gezeigt = [K.sq, K.sqGerade, K.varianz, K.sd, K.fehler, K.fehlerVarianz, r2 / 100, K.r, 12, 4, 1, 7];
  for (const x of LP_Q.filter(q => q.kind === 'number')) assert.ok(!gezeigt.some(g => Math.abs(g - (x.target as number)) <= Math.max(0.002, x.tolerance ?? 0)), x.id);
});

test('Kursplan: question cuts, the learning-path question a1g, predictions and the self-test', () => {
  const ids = (k: 'a1' | 'a2') => QUESTIONS[k].map(x => x.id).sort();
  assert.deepEqual([...KERN_FRAGEN.a1, ...KERN_FRAGEN.u3].filter(id => id !== 'a1g').sort(), ids('a1'));
  assert.deepEqual([...KERN_FRAGEN.a2, ...KERN_FRAGEN.u4].sort(), ids('a2'));
  assert.ok(KERN_FRAGEN.a1.includes('a1g'));
  const kern = KERN_FRAGEN.a1.length + KERN_FRAGEN.a2.length;
  assert.ok(kern >= 6 && kern <= 8, `Kern: ${kern} Fragen`);
  const g = QUESTIONS_LERNPFAD.a1[0];
  assert.equal(judge(g, 'a'), 'right');
  assert.match(feedbackFor(g, 'b').text, /Welt ohne Zusammenhang/);
  assert.doesNotMatch(JSON.stringify(g), /Zufall ist|·|fiktiv/);
  for (const k of ['a1', 'a2'] as const) {
    assert.equal(PREDICTIONS_LERNPFAD[k].prompt, PREDICTIONS[k].prompt);
    assert.notEqual(PREDICTIONS_LERNPFAD[k].resolution, PREDICTIONS[k].resolution);
  }
  assert.equal(SELF_TEST_LERNPFAD.length, SELF_TEST.length + 1);
  SELF_TEST_LERNPFAD.slice(0, SELF_TEST.length).forEach((t, i) => { assert.equal(t.question, SELF_TEST[i].question); assert.equal(t.answer, SELF_TEST[i].answer); });
  for (const t of SELF_TEST_LERNPFAD) { assert.ok(t.answer >= 0 && t.answer < t.options.length); assert.doesNotMatch(t.why, /Grundlage|Aufgabe [34]/); }
  // Die neue Frage: −2, −1, +1, +2 ergeben 10 ÷ 3.
  assert.equal([-2, -1, 1, 2].reduce((s, v) => s + v * v, 0) / 3, 10 / 3);
  for (const [k, h] of Object.entries(HINTS_LERNPFAD)) { assert.equal(h.length, 3, k); for (const t of h) assert.doesNotMatch(t, /Grundlage|·/, k); }
  assert.doesNotMatch(JSON.stringify([TEXT_LERNPFAD, HINTS_LERNPFAD, PREDICTIONS_LERNPFAD, SELF_TEST_LERNPFAD]), /fiktiv|·/);
});

test('Kursplan: no text of a question (stem, options, help, feedback), no hint level 1 and no prediction names the answer of another question', () => {
  // Gemeinsame Prüfung aus src/tasks/kit/antwortLecks.ts: Kern und Übungen, alles im Wortlaut des Lernpfads.
  const texte = (x: S9Question): [string, string][] => ([
    ['Stamm', x.label], ['Hilfe', x.help ?? ''], ['Hinweis', x.hint], ['richtig', x.right],
    ...(x.kind === 'choice' ? x.options.map(o => [`Option ${o.value}`, o.label] as [string, string]) : []),
    ...(x.special ?? []).map(sp => [`Rückmeldung ${sp.at.join('/')}`, sp.text] as [string, string]),
    ...Object.entries(x.wrong ?? {}).map(([o, t]) => [`Rückmeldung ${o}`, t] as [string, string]),
  ] as [string, string][]).map(([w, t]) => [w, um(x.id, t)]);
  // a3a hat Optionen wie „6“: Die Antwort verrät, wer „Stufe 6“ nennt.
  const antwort = (x: S9Question) => (x.id === 'a3a' ? ['Stufe 6'] : antwortTokens(x, t => um(x.id, t)));
  const immer: [string, string][] = [
    ...Object.entries(HINTS_LERNPFAD).map(([k, h]) => [`Hilfe Stufe 1 ${k}`, h[0]] as [string, string]),
    ...Object.entries(PREDICTIONS_LERNPFAD).map(([k, p]) => [`Festlegung ${k}`, `${p.prompt} ${p.options.join(' ')} ${p.resolution}`] as [string, string]),
    ...seitenTexte(),
  ];
  assert.deepEqual(antwortLecks({ fragen: LP_Q, texte, antwort, immer }), []);
  // Gegenprobe: Ohne die Ersetzungen schlägt die Prüfung an (etwa a1d mit „0,465“ im Stamm).
  const roh = antwortLecks({ fragen: LP_Q, texte: x => texte(x).map(([w]) => [w, ''] as [string, string]).map(([w], i) => [w, [x.label, x.help ?? '', x.hint, x.right, ...(x.kind === 'choice' ? x.options.map(o => o.label) : []), ...(x.special ?? []).map(sp => sp.text), ...Object.values(x.wrong ?? {})][i]] as [string, string]), antwort: x => (x.id === 'a3a' ? ['Stufe 6'] : antwortTokens(x)) });
  assert.ok(roh.some(l => l.startsWith('a1d Stamm nennt die Antwort von a1b')), 'Gegenprobe');
  // Jede Ersetzung trifft auch etwas (sonst ist ein Wortlaut aus content.ts veraltet).
  assert.deepEqual(veralteteErsetzungen(TEXT_LERNPFAD, id => {
    const x = lq(id);
    return [x.label, x.help, x.hint, x.right, x.short, ...(x.kind === 'choice' ? x.options : []).map(o => o.label), ...(x.special ?? []).map(sp => sp.text), ...Object.values(x.wrong ?? {})].join('\n');
  }), []);
});

/**
 * Was der Lernpfad außerhalb der Fragen jederzeit zeigt, als Daten: Schritttexte, „?“-Fenster (denk/warum: kurz, denken,
 * verwechslung, zusatz, html), Einleitungen, Ziele, Plenum und FREI-Tipps aus kapitel.js (mit Attrappen-Hilfen ausgewertet), dazu der
 * Quelltext von anfassen.tsx (alle Texte in „Zum Anfassen“), inhalt.tsx (Verstehen) und mitnehmen.tsx als Ganzes.
 * Nicht dabei: die Festlegungen der Übungen 1 und 2 (ihre Auflösung erscheint erst, wenn alle Fragen der Übung richtig sind) und die
 * Fragen selbst (oben einzeln geprüft).
 */
function seitenTexte(): [string, string][] {
  const D = JSON.parse(JSON.stringify(INHALT)) as Record<string, unknown>;
  const ctx: Record<string, unknown> = { console };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(readFileSync(new URL('../../../lernpfad/kapitel/k09/kapitel.js', import.meta.url), 'utf8'), ctx);
  const kap = (ctx.window as { KAPITEL: (h: unknown) => { TASKS: Record<string, unknown>[]; FREI: Record<string, unknown> } }).KAPITEL({
    D, T: D.TEMPLATES, esc: (x: string) => String(x),
    warum: (label: string, html: string) => ({ label, html }), denk: (label: string, o: unknown) => ({ label, o }),
  });
  const aus: [string, string][] = [];
  const sammle = (x: unknown, wo: string) => {
    if (typeof x === 'string') aus.push([wo, x]);
    else if (Array.isArray(x)) x.forEach((v, i) => sammle(v, `${wo}[${i}]`));
    else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (k !== 'fragen' && k !== 'vorhersage') sammle(v, `${wo}.${k}`);
  };
  for (const t of kap.TASKS) sammle(t, `kapitel.js ${t.id}`);
  sammle(kap.FREI, 'kapitel.js FREI');
  // Festlegungen der Übungen 3 und 4 (Kern-Antworten dürfen auch in ihrer Auflösung nicht stehen)
  for (const t of kap.TASKS.filter(x => x.id === 'u3' || x.id === 'u4')) sammle((t.schritte as { vorhersage?: unknown }[]).map(s => s.vorhersage), `kapitel.js ${t.id} Festlegung`);
  for (const f of ['anfassen.tsx', 'inhalt.tsx', 'mitnehmen.tsx']) aus.push([f, readFileSync(new URL(`../../../lernpfad/kapitel/k09/${f}`, import.meta.url), 'utf8')]);
  assert.ok(aus.length > 150, `Seitentexte gefunden: ${aus.length}`);
  return aus;
}

test('Funktionen im Kern (27.11.2026): die Lernpfad-Vorlage zu A2 besteht die Stilprüfung, läuft für sich und steht wörtlich im Zahlen-Skript', () => {
  const L = INHALT.TEMPLATES_LERNPFAD;
  assert.deepEqual(Object.keys(L), ['a2b_lp']);
  const skript = readFileSync(new URL('../../../docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/sitzung09-zahlen.R', import.meta.url), 'utf8');
  for (const [key, t] of Object.entries(L)) {
    assert.ok(!(key in TEMPLATES), key);
    const code = parseMarks(t.code).code;
    assert.deepEqual(parseMarks(t.code).marks, [], key);
    assert.deepEqual(rStyleProblems(code), [], key);
    assert.doesNotMatch(code, /\|>|ifelse|!\s*is\.na|<-/, key);
    assert.match(code, /^allbus %>%/m, key);
    // fun = mean übergibt die R-Funktion mean() als Wert, kein eigenes Objekt.
    assert.deepEqual(foreignObjects(t.code).filter(n => n !== 'mean'), [], key);
    assert.ok(skript.includes(code), `${key} steht wörtlich in sitzung09-zahlen.R`);
  }
  assert.match(L.a2b_lp.code, /lage = rec\(ep03, rules = "rev"\)/);
  assert.match(L.a2b_lp.code, /to_label\(lage\) %>%\n  ggplot\(aes\(x = lage, y = ls01\)\) \+\n  geom_boxplot\(\) \+\n  stat_summary\(fun = mean, geom = "point"/);
  // Lösungsschutz: keine Boxen je Stufe von pt03 (Übung 1, a3a fragt die Stufe mit der kleinsten Streuung).
  assert.doesNotMatch(L.a2b_lp.code, /pt03|ps03|demo/);
});
