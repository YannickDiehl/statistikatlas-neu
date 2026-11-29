import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import * as INHALT from './content';
import { rStyleProblems } from '../../tasks/kit/rStyle';
import { ols } from '../../tasks/kit/ols';
import { answerNumbers, judge } from '../answers';
import { parseMarks } from '../workshop/editor';
import { rScript } from '../../../scripts/chapter-r-export';
import { wrongText } from './Check';
import { antwortLecks, antwortTokens, ersetze, nennt, veralteteErsetzungen } from '../../tasks/kit/antwortLecks';
import {
  A1, A2, A3, ANFASSEN_BEISPIEL, ANFASSEN_VERSCHIEBEN, ASSIGN, ASSIGN_OPTIONS, B1, DICE, ERROR_HELP, HINTS, INFLUENCE_POINTS, INFLUENCE_STATES, MSTAT_PREDICTIONS, OUTPUT_BLOCKS,
  OUTPUT_LINES, PREDICTIONS, QUESTIONS, REFERENCES, REQUIRED, RESOLUTIONS, SCRIPT, SELF_TEST, TEMPLATES, THINK, solve, type S10Question,
  ANFASSEN_DUMMY, ANFASSEN_KURSPLAN, FESTLEGUNG_LERNPFAD, HINTS_LERNPFAD, KERN_FRAGEN, SELBSTTEST_OST, SELF_TEST_LERNPFAD, TEXT_LERNPFAD,
} from './content';

const PLAN = readFileSync(new URL('../../../docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/sitzung10.md', import.meta.url), 'utf8');
const ALL_TASK = [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3, ...QUESTIONS.a4];
const ALL = [...ALL_TASK, ...Object.values(THINK)];
const q = (id: string) => ALL.find(x => x.id === id)!;

const KEYS = ['start', 'r_modell', 'r_dummy', 'a1', 'a2', 'a2_rechnen', 'a3', 'a3_ost', 'a4', 'a4_rechnen', 'frei_a1', 'frei_a2', 'frei_a3', 'frei_a4'];

test('all templates of the plan are there, the four free ones marked as try-out', () => {
  assert.deepEqual(Object.keys(TEMPLATES).sort(), [...KEYS].sort());
  for (const [key, t] of Object.entries(TEMPLATES)) {
    assert.ok(t.title.length > 0, key);
    assert.equal(!!t.tryOut, key.startsWith('frei_'), key);
  }
});

test('every template stands word for word in the plan (a3_ost without its optional mark, E13)', () => {
  for (const [key, t] of Object.entries(TEMPLATES)) {
    const code = key === 'a3_ost' ? t.code.replace('demo ~ ost,', 'demo ~ ⟦ost⟧,') : t.code;
    assert.ok(PLAN.includes('```r\n' + code + '\n```'), key);
  }
  assert.deepEqual(parseMarks(TEMPLATES.a3_ost.code).marks, []);
});

test('every template passes the R style check: %>%, no |>, no !is.na, no ifelse', () => {
  for (const [key, t] of Object.entries(TEMPLATES)) {
    const code = parseMarks(t.code).code;
    assert.deepEqual(rStyleProblems(code), [], key);
    assert.doesNotMatch(code, /\|>/, key);
    assert.doesNotMatch(code, /!\s*is\.na/, key);
    assert.doesNotMatch(code, /ifelse/, key);
  }
  assert.match(TEMPLATES.start.code, /library\(tidyverse\)\nlibrary\(mariposa\)/);
});

/** Objects a template creates: variables in mutate(), dummies from to_dummy(x). */
function made(code: string): Set<string> {
  const out = new Set<string>();
  for (const m of code.matchAll(/^\s*(\w+)\s*=\s*rec\(/gm)) out.add(m[1]);
  for (const m of code.matchAll(/to_dummy\((\w+)\)/g)) for (let k = 1; k <= 9; k++) out.add(`${m[1]}_${k}`);
  return out;
}
const DATA = new Set(['ls01', 'age', 'agec', 'hs01', 'mstat', 'ps03', 'ep03', 'ep01', 'ep04', 'eastwest', 'educ', 'dg03', 'pa01', 'wghtpew']);

test('every template only uses objects it creates itself (besides allbus and its variables)', () => {
  for (const [key, t] of Object.entries(TEMPLATES)) {
    const code = parseMarks(t.code).code;
    if (key === 'start') continue;
    assert.doesNotMatch(code, /<-/, `${key}: no objects with <-`);
    const own = made(code);
    for (const f of code.matchAll(/linear_regression\(([^,]+),/g)) {
      for (const v of f[1].split(/[~+*\s]+/).filter(Boolean)) assert.ok(own.has(v) || DATA.has(v), `${key}: ${v}`);
    }
    for (const f of code.matchAll(/frequency\((\w+)/g)) assert.ok(own.has(f[1]) || DATA.has(f[1]), `${key}: ${f[1]}`);
    if (/rechnen$/.test(key)) assert.doesNotMatch(code, /allbus/, key);
    else assert.match(code, /^allbus %>%$/m, key);
  }
  assert.deepEqual([...made(TEMPLATES.a2.code)].filter(v => v.startsWith('dg03_')).slice(0, 4), ['dg03_1', 'dg03_2', 'dg03_3', 'dg03_4']);
});

test('marks sit where the plan has them (line numbers for screen readers)', () => {
  const marks = (k: string) => parseMarks(TEMPLATES[k].code).marks.map(m => `${m.line + 1}:${m.word}`);
  assert.deepEqual(marks('a1'), ['9:lage']);
  assert.deepEqual(marks('a2'), ['9:dg03_1']);
  assert.deepEqual(marks('a2_rechnen'), ['3:7.042', '3:0.652']);
  assert.deepEqual(marks('a4'), ['9:+']);
  assert.deepEqual(marks('a4_rechnen'), ['3:1.091', '3:-1.035']);
  for (const k of ['start', 'r_modell', 'r_dummy', 'a3', 'a3_ost', 'frei_a1', 'frei_a2', 'frei_a3', 'frei_a4']) assert.deepEqual(marks(k), [], k);
  assert.match(solve('a1', 'lage + dlage'), /demo ~ lage \+ dlage,/);
  assert.match(solve('a4', '*'), /demo ~ ost \* abitur,/);
});

test('every try-out template starts with a comment and an executable suggestion', () => {
  for (const [key, t] of Object.entries(TEMPLATES).filter(([, t]) => t.tryOut)) {
    const lines = t.code.split('\n').map(l => l.trim()).filter(Boolean);
    assert.ok(lines[0].startsWith('# Eine Idee:'), key);
    assert.ok(lines.some(l => !l.startsWith('#')), key);
  }
});

test('questions: targets and tolerances as in the plan; no special case within its tolerance', () => {
  const nums = (qs: S10Question[]) => qs.filter(x => x.kind === 'number').map(x => [x.id, x.target, x.kind === 'number' ? x.tolerance : 0]);
  assert.deepEqual(nums(QUESTIONS.a1), [['a1a', 0.461, 0.005], ['a1b', 0.198, 0.005], ['a1c', 0.668, 0.005], ['a1d', 0.228, 0.005]]);
  assert.deepEqual(nums(QUESTIONS.a2), [['a2a', 4.243, 0.005], ['a2b', -0.705, 0.005], ['a2c', 4.077, 0.01], ['a2f', 3.537, 0.005]]);
  assert.deepEqual(nums(QUESTIONS.a3), [['a3b', 0.110, 0.002], ['a3d', 0.258, 0.0004], ['a3f', -0.624, 0.005]]);
  assert.deepEqual(nums(QUESTIONS.a4), [['a4a', 0.060, 0.005], ['a4b', -0.571, 0.01]]);
  assert.deepEqual(nums(Object.values(THINK)), [['k1b', 1.722, 0.01], ['k2a', 7.694, 0.01], ['k2b', -0.653, 0.005], ['k4b', 0.056, 0.01]]);
  const choices = (qs: S10Question[]) => qs.filter(x => x.kind === 'choice').map(x => [x.id, x.target]);
  assert.deepEqual(choices(ALL_TASK), [['a1e', 'gleich'], ['a1f', 'zusammen'], ['a2d', 'weder'], ['a2e', 'null'], ['a3a', 'dlage'], ['a3c', 'lage'], ['a3e', 'gut'], ['a4c', 'nein'], ['a4d', 'einfluss']]);
  for (const x of ALL) {
    if (x.kind === 'number') for (const c of x.cases ?? []) {
      assert.equal(judge(x, String(c.value)), 'wrong', `${x.id}: special case ${c.value} must stay outside`);
      assert.equal(wrongText(x, String(c.value)), `${c.text} ${x.hint}`, `${x.id}: ${c.value}`);
    }
    if (x.kind === 'choice') {
      assert.ok(x.options.some(o => o.value === x.target), x.id);
      for (const o of x.options) if (o.value !== x.target) assert.ok(x.wrong?.[o.value], `${x.id}: text for ${o.value}`);
    }
    assert.ok(x.label && x.right && x.hint, x.id);
  }
  const ids = ALL.map(x => x.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(REQUIRED.map(x => x.id), [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3].map(x => x.id));
});

test('answers in R and German notation, with and without sign', () => {
  assert.equal(judge(q('a2a'), '4.243'), 'right');
  assert.equal(judge(q('a2a'), '4,243'), 'right');
  assert.equal(judge(q('a2a'), '4,24'), 'right');
  for (const v of ['-0.705', '−0,705', '-0,705', '-0,70']) assert.equal(judge(q('a2b'), v), 'right', v);
  assert.equal(judge(q('a2b'), '0.705'), 'wrong');
  assert.match(wrongText(q('a2b'), '0,705'), /^Das Vorzeichen fehlt/);
  assert.match(wrongText(q('a2b'), '-0.202'), /^Das ist Beta\./);
  assert.equal(judge(q('a3d'), '0.258'), 'right');
  assert.equal(judge(q('a3d'), '0,259'), 'wrong');
  assert.match(wrongText(q('a3d'), '0.259'), /^Das ist R Square ohne Korrektur\./);
  assert.equal(judge(q('a1a'), '0,46'), 'right');
  assert.match(wrongText(q('a1a'), '2.500'), /^Das ist die Konstante/);
  assert.match(wrongText(q('a1a'), '0,29'), /^Das ist Beta, gefragt ist B\./);
  assert.equal(judge(q('a4b'), '-0.571'), 'right');
  assert.match(wrongText(q('a4b'), '-0.604'), /^Das ist B von `ost` aus Schritt 1/);
  assert.match(wrongText(q('a4b'), '-0.631'), /^Das ist der Unterschied ohne Abitur/);
  assert.equal(judge(q('k1b'), '1,72'), 'right');
  assert.equal(judge(q('k2b'), '−0,653'), 'right');
  assert.equal(wrongText(q('a1e'), 'macht'), q('a1e').kind === 'choice' ? q('a1e').wrong!.macht : '');
  assert.ok(answerNumbers('4.077').includes(4.077));
});

test('aggregates are consistent: references, predictions, B1 shares, output blocks', () => {
  REFERENCES.forEach((r, k) => {
    assert.equal(r.b[k], null);
    r.b.forEach((b, j) => assert.ok(Math.abs(r.intercept + (b ?? 0) - MSTAT_PREDICTIONS[j]) <= 0.0011, `${k}/${j}`));
  });
  for (const row of B1.shares) assert.equal(row.reduce((a, b) => a + b, 0), 100);
  assert.equal(Math.round((A2.west.intercept + A2.west.b[1]) * 1000) / 1000, A2.prediction);
  assert.equal(Math.round((A2.east.intercept + A2.east.b2) * 1000) / 1000, A2.prediction);
  assert.equal(OUTPUT_BLOCKS[0].from, 0);
  OUTPUT_BLOCKS.forEach((b, i) => { if (i) assert.equal(b.from, OUTPUT_BLOCKS[i - 1].to, b.block); });
  assert.equal(OUTPUT_BLOCKS.at(-1)!.to, OUTPUT_LINES.length);
  for (const b of OUTPUT_BLOCKS.slice(1)) assert.equal(OUTPUT_LINES[b.from].trim(), b.name, b.block);
  // Die Ausgabe steht wörtlich im Plan (Bild R2)
  assert.ok(PLAN.includes(OUTPUT_LINES.join('\n')));
});

test('constructed examples: the influence lines are least squares, the dice follow the adjusted R² formula', () => {
  for (const s of INFLUENCE_STATES) {
    const pts = s.l ? [...INFLUENCE_POINTS, s.l] : INFLUENCE_POINTS;
    const fit = ols(pts.map(p => p[1]), [pts.map(p => p[0])]);
    assert.equal(Math.round(fit.coef[0] * 100) / 100, s.intercept, s.key);
    assert.equal(Math.round(fit.coef[1] * 1000) / 1000, s.b, s.key);
  }
  DICE.forEach((d, k) => {
    const adj = 1 - (1 - d.r2) * 29 / (30 - (k + 1) - 1);
    assert.ok(Math.abs(adj - d.adj) <= 0.011, `${k} dice: ${adj}`);
  });
  assert.equal(Math.round((1 - 0.70 * 39 / 31) * 100) / 100, 0.12, 'self-test 4');
});

test('Lernpfad „Zum Anfassen“: the constructed example is least squares, the shift keeps the net model', () => {
  const B = ANFASSEN_BEISPIEL, r = (v: number, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
  const { nicht, erwerb } = B;
  const pts = [...nicht.x.map((x, i) => [x, nicht.y[i]]), ...erwerb.x.map((x, i) => [x, erwerb.y[i]])];
  assert.equal(new Set(pts.map(p => p.join('/'))).size, 16, 'no two persons on the same spot');
  for (const [x, y] of pts) assert.ok(Number.isInteger(y) && y >= 0 && y <= 10 && x > 0 && x <= 5);
  const x = [...nicht.x, ...erwerb.x], y = [...nicht.y, ...erwerb.y], z = [...nicht.x.map(() => 0), ...erwerb.x.map(() => 1)];
  const mean = (v: number[]) => v.reduce((s, a) => s + a, 0) / v.length;
  assert.equal(r(ols(y, [x]).coef[1]), B.brutto);
  assert.deepEqual([r(ols(nicht.y, [nicht.x]).coef[1]), r(ols(erwerb.y, [erwerb.x]).coef[1])], B.jeGruppe);
  const m = ols(y, [x, z]).coef;
  assert.deepEqual([r(m[0]), r(m[1]), r(m[2])], [B.modell.konstante, B.modell.netto, B.modell.dummy]);
  assert.deepEqual([mean(nicht.x), mean(erwerb.x), mean(nicht.y), mean(erwerb.y)], [...B.mittelX, ...B.mittelY]);
  assert.equal(r(ols(y, [z]).coef[1]), B.luecke);
  const inBand = (g: { x: number[]; y: number[] }) => mean(g.y.filter((_, i) => g.x[i] >= B.band.von && g.x[i] <= B.band.bis));
  assert.deepEqual([inBand(nicht), inBand(erwerb)], B.band.mittelY);
  assert.equal(r(ols(z, [x]).coef[1], 3), B.zAusX);
  assert.equal(r(ols(y, [x]).coef[1] - m[1]), B.umweg);
  assert.ok(Math.abs(ols(y, [x]).coef[1] - (m[1] + m[2] * ols(z, [x]).coef[1])) < 1e-9, 'brutto = netto + umweg');
  // Verschieben: beide Gruppen rücken je zur Hälfte entlang ihrer Modelllinie; der Nettoeffekt bleibt, der Bruttoeffekt nicht.
  assert.equal(ANFASSEN_VERSCHIEBEN.at(-1)!.abstand, B.mittelX[1] - B.mittelX[0]);
  for (const s of ANFASSEN_VERSCHIEBEN) {
    const d = (B.mittelX[1] - B.mittelX[0] - s.abstand) / 2;
    const xs = x.map((v, i) => v + (z[i] ? -d : d)), ys = y.map((v, i) => v + B.modell.netto * (z[i] ? -d : d));
    assert.ok(xs.every(v => v >= 0 && v <= 5) && ys.every(v => v >= 0 && v <= 10), `${s.abstand} im Bild`);
    const n = ols(ys, [xs, z]).coef;
    assert.deepEqual([r(n[1]), r(n[2])], [B.modell.netto, B.modell.dummy], `${s.abstand} netto`);
    assert.equal(r(ols(ys, [xs]).coef[1]), s.brutto, `${s.abstand} brutto`);
    assert.equal(r(ols(ys, [z]).coef[1]), s.luecke, `${s.abstand} lücke`);
  }
  // Die gesperrten letzten Stufen nennen die echten Zahlen aus Aufgabe 1 und 3 und den Anteil, der bleibt.
  assert.deepEqual([A1.one.lage, A1.two.lage, r(A1.two.lage / A1.one.lage)], [0.461, 0.198, 0.43]);
  assert.deepEqual([A3.ostAlone.b, A3.b.ost, r(A3.b.ost / A3.ostAlone.b)], [-0.624, -0.521, 0.83]);
  assert.deepEqual([r(m[1] / ols(y, [x]).coef[1]), r(m[2] / B.luecke)], [0.51, 0.67]);
});

test('predictions, resolutions, hints, error help, overview, self-test', () => {
  assert.deepEqual(Object.keys(PREDICTIONS), ['a1', 'a2', 'a3', 'a4']);
  for (const p of Object.values(PREDICTIONS)) assert.equal(p.options.length, 3);
  assert.deepEqual(Object.keys(RESOLUTIONS), ['a1', 'a2', 'a3', 'a4']);
  for (const [k, steps] of Object.entries(HINTS)) {
    assert.equal(steps.length, 3, k);
    for (const s of steps) assert.doesNotMatch(s, /<\/?code>|&gt;|&lt;/, k);
  }
  assert.equal(ERROR_HELP.length, 10);
  assert.equal(ASSIGN.length, 3);
  for (const a of ASSIGN) assert.ok(a.answer >= 0 && a.answer < ASSIGN_OPTIONS.length);
  assert.equal(SELF_TEST.length, 6);
  for (const s of SELF_TEST) {
    assert.ok(s.answer >= 0 && s.answer < s.options.length, s.question);
    for (const o of s.options) assert.ok(o.why, s.question);
  }
});

test('no „(fiktiv)“, no „·“ next to numbers, no role scenario wording in texts', () => {
  const texts = JSON.stringify([QUESTIONS, THINK, HINTS, RESOLUTIONS, ERROR_HELP, SELF_TEST, ASSIGN, PREDICTIONS]);
  assert.doesNotMatch(texts, /fiktiv/);
  assert.doesNotMatch(texts, /·/);
});

test('the script sitzung10.R follows the plan: solved templates in order, no marks', () => {
  assert.match(SCRIPT, /^# Sitzung 10: Regression vertiefen\n# ALLBUS 2023, gewichtet mit wghtpew\n\n# Pakete laden/);
  assert.doesNotMatch(SCRIPT, /⟦|⟧/);
  const order = ['# --- R lesen ---', '# --- Aufgabe 1 ---', 'demo ~ lage + dlage,', '# --- Aufgabe 2 ---', 'demo ~ dg03_1 + dg03_2', '4.243 + -0.166',
    '# Referenz Ost-Bleibende: dg03_1 fehlt', 'demo ~ dg03_4 + dg03_2', '3.537 + 0.540', '# --- Aufgabe 3 ---', 'demo ~ lage + dlage + ost + abitur',
    'demo ~ ost,', '# --- Aufgabe 4 (Zusatz) ---', 'demo ~ ost * abitur', '-0.631 + 0.060', '# --- Ideen zum Weiterdenken ---', 'zukunft', 'dg03_3 + abitur', 'demo ~ lage + ost + abitur', 'ost * links'];
  let at = -1;
  for (const s of order) { const i = SCRIPT.indexOf(s, at + 1); assert.ok(i > at, s); at = i; }
  assert.doesNotMatch(SCRIPT, /\|>|is\.na|ifelse/);
  for (const line of SCRIPT.split('\n')) assert.ok(line.length <= 100 || /rules =/.test(line), line);
  assert.deepEqual(rStyleProblems(SCRIPT), []);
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

test('Kursplan: „Zum Anfassen“ in Aufgabe 1 und Übung 1, die Prüfungen der Teile (16 Personen)', () => {
  const B = ANFASSEN_BEISPIEL, K = ANFASSEN_KURSPLAN;
  // Aufgabe 1, Teil 1: richtig ist ein Bereich um den Nettoeffekt, der beide Gruppensteigungen enthält, den Bruttoeffekt aber nicht.
  const lo = B.modell.netto - K.steigungTol, hi = B.modell.netto + K.steigungTol;
  assert.ok(B.jeGruppe.every(b => b >= lo && b <= hi), 'Steigungen je Gruppe im richtigen Bereich');
  assert.ok(B.brutto > hi + 0.2, 'Bruttoeffekt deutlich außerhalb');
  // VoiceOver-Schritt 0,1 ist höchstens doppelt so groß wie die Toleranz; im Raster 0,05 liegen 9 richtige Stellungen.
  assert.ok(0.1 <= 2 * K.steigungTol);
  assert.equal(Array.from({ length: 25 }, (_, i) => i * 0.05).filter(v => Math.abs(v - B.modell.netto) <= K.steigungTol + 1e-9).length, 9);
  // Aufgabe 1, Teil 2: genau eine Reglerstellung macht Brutto = Netto, und sie heißt „gleich viel“.
  const gleich = ANFASSEN_VERSCHIEBEN.filter(v => v.brutto === B.modell.netto);
  assert.equal(gleich.length, 1);
  assert.equal(ANFASSEN_VERSCHIEBEN.indexOf(gleich[0]), K.gleichIndex);
  assert.equal(gleich[0].abstand, 0);
  // Übung 1, Teil 1: Netto 1,5 und der Unterschied im Band (2,0) sind richtig, der Bruttounterschied 2,25 nicht.
  const im = (v: number) => Math.abs(v - B.modell.dummy) <= K.abstandTol + 1e-9;
  assert.ok(im(B.modell.dummy) && im(B.band.mittelY[1] - B.band.mittelY[0]) && !im(B.luecke));
  assert.ok(0.25 <= 2 * K.abstandTol);
  // Übung 1, Teil 2: etwa zwei Drittel bleiben.
  assert.equal(Math.round(B.modell.dummy / B.luecke * 100) / 100, 0.67);
});

test('Kursplan: das Rechenbeispiel mit vier Gruppen (Aufgabe 2): B, Standardfehler, Konfidenzintervalle, die Klammer über der 0', () => {
  const D = ANFASSEN_DUMMY, r = (v: number, d: number) => Math.round(v * 10 ** d) / 10 ** d;
  assert.equal(D.gruppen.length, 4);
  assert.equal(new Set(D.mittel).size, 4, 'alle Mittelwerte verschieden (jeder Pfeil hat eine Länge)');
  const andere = [1, 2, 3];
  andere.forEach((g, k) => {
    assert.equal(D.b[k], D.mittel[g] - D.mittel[D.referenz]);
    const se = D.sd * Math.sqrt(1 / D.n[g] + 1 / D.n[D.referenz]);
    assert.equal(r(se, 3), D.se[k], `SE ${D.gruppen[g]}`);
    assert.deepEqual([r(D.b[k] - 1.96 * se, 2), r(D.b[k] + 1.96 * se, 2)], D.ki[k], `KI ${D.gruppen[g]}`);
  });
  // Genau eine Klammer reicht über die 0: die der kleinsten Gruppe. „bei den Eltern“ liegt gleich weit weg, aber ihre Klammer nicht.
  const ueber = andere.filter((_, k) => D.ki[k][0] < 0 && D.ki[k][1] > 0);
  assert.deepEqual(ueber, [D.ueberNull]);
  assert.equal(D.n[D.ueberNull], Math.min(...D.n));
  assert.equal(Math.abs(D.b[1]), Math.abs(D.b[2]), 'WG und Eltern gleich weit vom Maßstab');
  // Pfeile: VoiceOver-Schritt 0,25 höchstens doppelt so groß wie die Toleranz; jede Spitze liegt auf der Achse 5 bis 8,5.
  assert.ok(0.25 <= 2 * D.pfeilTol);
  for (const m of D.mittel) assert.ok(m >= 5 && m <= 8.5);
  for (const [lo, hi] of D.ki) assert.ok(D.mittel[0] + lo >= 5 && D.mittel[0] + hi <= 8.5);
  // Gesperrter Teil 4: die echten Zahlen aus Aufgabe 2 (A2.west), die Klammern der Umzugsgruppen reichen über die 0, die der Ost-Bleibenden nicht.
  assert.deepEqual(A2.west.lower.map((l, i) => l < 0 && A2.west.upper[i] > 0), [false, true, true]);
  for (let i = 0; i < 3; i++) assert.ok(A2.west.intercept + A2.west.lower[i] >= 3.3 && A2.west.intercept + A2.west.upper[i] <= 4.7);
});

test('Kursplan: Fragen je Abschnitt, Hilfen, Selbsttest', () => {
  const ids = (k: 'a1' | 'a2') => QUESTIONS[k].map(x => x.id).sort();
  assert.deepEqual([...KERN_FRAGEN.a1, ...KERN_FRAGEN.u4].sort(), ids('a1'));
  assert.deepEqual([...KERN_FRAGEN.a2, ...KERN_FRAGEN.u3].sort(), ids('a2'));
  const kern = KERN_FRAGEN.a1.length + KERN_FRAGEN.a2.length;
  assert.ok(kern >= 6 && kern <= 8, `Kern: ${kern} Fragen`);
  for (const [k, h] of Object.entries(HINTS_LERNPFAD)) { assert.equal(h.length, 3, k); for (const t of h) assert.doesNotMatch(t, /Grundlage|·|<\/?code>/, k); }
  assert.equal(SELF_TEST_LERNPFAD.length, SELF_TEST.length + 1);
  SELF_TEST_LERNPFAD.slice(0, SELF_TEST.length).forEach((t, i) => assert.deepEqual(t, SELF_TEST[i]));
  for (const t of SELF_TEST_LERNPFAD) { assert.ok(t.answer >= 0 && t.answer < t.options.length); for (const o of t.options) assert.ok(o.why); }
  assert.equal(Math.round((SELBSTTEST_OST.konstante + SELBSTTEST_OST.b) * 1000) / 1000, SELBSTTEST_OST.mittelOst, 'neue Selbsttest-Frage');
  assert.match(SELF_TEST_LERNPFAD.at(-1)!.question, /7,446.*−0,281/);
  assert.match(SELF_TEST_LERNPFAD.at(-1)!.options[0].text, /7,165/);
  assert.doesNotMatch(JSON.stringify([TEXT_LERNPFAD, HINTS_LERNPFAD, SELF_TEST_LERNPFAD, ANFASSEN_DUMMY]), /fiktiv|·/);
});

/** Was der Lernpfad außerhalb der Fragen zeigt, als Daten: kapitel.js (mit Attrappen-Hilfen ausgewertet), dazu der Quelltext von
 *  anfassen.tsx, inhalt.tsx und mitnehmen.tsx. Nicht dabei: die Festlegungen von Übung 1 und 2 (ihre Auflösung erscheint erst,
 *  wenn alle Fragen der Übung richtig sind) und die Fragen selbst (unten einzeln geprüft). */
function seitenTexte(): [string, string][] {
  const D = JSON.parse(JSON.stringify(INHALT)) as Record<string, unknown>;
  const ctx: Record<string, unknown> = { console };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(readFileSync(new URL('../../../lernpfad/kapitel/k10/kapitel.js', import.meta.url), 'utf8'), ctx);
  const kap = (ctx.window as { KAPITEL: (h: unknown) => { TASKS: Record<string, unknown>[]; FREI: Record<string, unknown> } }).KAPITEL({
    D, T: D.TEMPLATES, esc: (x: string) => String(x),
    warum: (label: string, html: string) => ({ label, html }), denk: (label: string, o: unknown) => ({ label, o }),
    probier: (label: string, html: string) => ({ label, html }),
  });
  const aus: [string, string][] = [];
  const sammle = (x: unknown, wo: string) => {
    if (typeof x === 'string') aus.push([wo, x]);
    else if (Array.isArray(x)) x.forEach((v, i) => sammle(v, `${wo}[${i}]`));
    else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (k !== 'fragen' && k !== 'vorhersage') sammle(v, `${wo}.${k}`);
  };
  for (const t of kap.TASKS) sammle(t, `kapitel.js ${t.id}`);
  sammle(kap.FREI, 'kapitel.js FREI');
  for (const f of ['anfassen.tsx', 'inhalt.tsx', 'mitnehmen.tsx']) aus.push([f, readFileSync(new URL(`../../../lernpfad/kapitel/k10/${f}`, import.meta.url), 'utf8')]);
  assert.ok(aus.length > 150, `Seitentexte gefunden: ${aus.length}`);
  return aus;
}

test('Kursplan: kein Text einer Frage (Stamm, Optionen, Hilfe, Rückmeldungen), keine Hilfe der Stufe 1 und kein Seitentext nennt die Antwort einer anderen Frage', () => {
  // Gemeinsame Prüfung aus src/tasks/kit/antwortLecks.ts: Kern und Übungen, alles im Wortlaut des Lernpfads.
  const LP_Q = [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3, ...QUESTIONS.a4];
  const um = (id: string, t: string) => ersetze(t, TEXT_LERNPFAD[id]);
  const roh = (x: S10Question): [string, string][] => [
    ['Stamm', x.label], ['Hilfe', x.help ?? ''], ['Hinweis', x.hint], ['richtig', x.right], ['kurz', x.short ?? ''],
    ...(x.kind === 'choice' ? x.options.map(o => [`Option ${o.value}`, o.label] as [string, string]) : []),
    ...(x.cases ?? []).map(c => [`Rückmeldung ${c.value}`, c.text] as [string, string]),
    ...Object.entries(x.wrong ?? {}).map(([o, t]) => [`Rückmeldung ${o}`, t] as [string, string]),
  ];
  const texte = (x: S10Question): [string, string][] => roh(x).map(([w, t]) => [w, um(x.id, t)]);
  // a3a hat Optionen wie „`dlage`“, die als Variablenname überall stehen; die Antwort verrät, wer ihr Beta nennt.
  const antwort = (x: S10Question) => (x.id === 'a3a' ? ['0,394', '0.394'] : antwortTokens(x, t => um(x.id, t)));
  const immer: [string, string][] = [
    ...Object.entries(HINTS_LERNPFAD).map(([k, h]) => [`Hilfe Stufe 1 ${k}`, h[0]] as [string, string]),
    ...seitenTexte(),
  ];
  assert.deepEqual(antwortLecks({ fragen: LP_Q, texte, antwort, immer }), []);
  // Gegenprobe: Ohne die Ersetzungen schlägt die Prüfung an (a1e nennt im Stamm die Antwort von a1b).
  const ohne = antwortLecks({ fragen: LP_Q, texte: roh, antwort: x => (x.id === 'a3a' ? ['0,394'] : antwortTokens(x)) });
  assert.ok(ohne.some(l => l.startsWith('a1e Stamm nennt die Antwort von a1b')), 'Gegenprobe');
  // Jede Ersetzung trifft auch etwas (sonst ist ein Wortlaut aus content.ts veraltet).
  assert.deepEqual(veralteteErsetzungen(TEXT_LERNPFAD, id => roh(LP_Q.find(x => x.id === id)!).map(([, t]) => t).join('\n')), []);
});

test('Funktionen im Kern (27.11.2026): die Lernpfad-Vorlage zu A2 besteht die Stilprüfung, läuft für sich und steht wörtlich im Zahlen-Skript', async () => {
  const { TEMPLATES_LERNPFAD: L } = await import('./content');
  assert.deepEqual(Object.keys(L), ['a2f_lp']);
  const skript = readFileSync(new URL('../../../docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/sitzung10-zahlen.R', import.meta.url), 'utf8');
  for (const [key, t] of Object.entries(L)) {
    assert.ok(!(key in TEMPLATES), key);
    const code = parseMarks(t.code).code;
    assert.deepEqual(parseMarks(t.code).marks, [], key);
    assert.deepEqual(rStyleProblems(code), [], key);
    assert.doesNotMatch(code, /\|>|ifelse|!\s*is\.na|<-/, key);
    assert.match(code, /^allbus %>%/m, key);
    assert.ok(skript.includes(code), `${key} steht wörtlich in sitzung10-zahlen.R`);
  }
  // demo wird in der Vorlage selbst gebildet wie in a2; gezählt (ohne Gewicht), nur der Dummy dg03_2, kein Modell.
  assert.ok(L.a2f_lp.code.includes('demo = rec(ps03, rules = "rev")'));
  assert.match(L.a2f_lp.code, /drop_na\(demo\) %>%\n {2}to_dummy\(dg03\) %>%\n {2}frequency\(dg03_2\)$/);
  assert.doesNotMatch(L.a2f_lp.code, /weights|linear_regression/);
});

test('Aufgaben-Abgleich: Festlegungen der Übungen 3 und 4 (neue Ids, Auflösung passt zu den Zahlen, keine Antwort einer Frage)', () => {
  const { u3, u4 } = FESTLEGUNG_LERNPFAD;
  const alt = Object.values(PREDICTIONS).map(p => p.id);
  for (const f of [u3, u4]) assert.ok(!alt.includes(f.id) && f.options.length === 3, f.id);
  // Übung 3: Mit Referenz Ost-Bleibende sind alle drei B positiv (West-Bleibende, Ost→West, West→Ost).
  assert.ok([A2.east.west, A2.east.b2, A2.east.b3].every(b => b > 0) && u3.resolution.startsWith('Alle positiv') && u3.options.includes('alle positiv'));
  // Dieselben drei Abstände, aus dem Modell mit Referenz West-Bleibende abgeleitet (Differenzen der B).
  const w = A2.west.b;
  assert.ok(Math.abs(-w[0] - A2.east.west) < 0.002 && Math.abs(w[1] - w[0] - A2.east.b2) < 0.002 && Math.abs(w[2] - w[0] - A2.east.b3) < 0.002);
  // Übung 4: B von dlage ist mehr als doppelt so groß wie B von lage (beide 1 bis 5).
  assert.ok(A1.two.dlage > 2 * A1.two.lage && u4.resolution.startsWith('Deutlich größer') && u4.options.includes('deutlich größer'));
  // Stamm und Optionen stehen gleich da, die Auflösung nach den Fragen der eigenen Übung: keine Antwort einer anderen Frage
  // (die Auflösung von Übung 4 darf ihre eigene Antwort a1c nennen; Übung 3 nennt gar keine Zahl).
  const LP_Q = [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3, ...QUESTIONS.a4];
  const um = (id: string, t: string) => ersetze(t, TEXT_LERNPFAD[id]);
  const antwort = (x: S10Question) => (x.id === 'a3a' ? ['0,394', '0.394'] : antwortTokens(x, t => um(x.id, t)));
  const zuU3 = new Set<string>(KERN_FRAGEN.u3), zuU4 = new Set<string>(KERN_FRAGEN.u4);
  const pruef = (f: typeof u3, eigene: Set<string>, wo: string) => {
    const sichtbar = [f.prompt, ...f.options];
    for (const x of LP_Q) for (const tok of antwort(x)) {
      for (const t of sichtbar) assert.ok(!nennt(t, tok), `${wo} Stamm/Option nennt ${x.id}: ${tok}`);
      if (!eigene.has(x.id)) assert.ok(!nennt(f.resolution, tok), `${wo} Auflösung nennt ${x.id}: ${tok}`);
    }
  };
  pruef(u3, zuU3, 'Übung 3');
  pruef(u4, zuU4, 'Übung 4');
  assert.doesNotMatch(u3.resolution, /\d[,.]\d/);
  assert.doesNotMatch(JSON.stringify(FESTLEGUNG_LERNPFAD), /fiktiv|·/);
});

test('Nachbesserung Aufgaben-Abgleich (Gegenlesung Befund 3): Festlegungen mit neuem Gegenstand haben eigene Schritt-Ids', () => {
  // Die Engine merkt sich „erledigt“ je Schritt-Id; mit der alten Id sähe die neue Festlegung bei altem Speicherstand erledigt aus, ohne Wahl.
  const js = readFileSync(new URL('../../../lernpfad/kapitel/k10/kapitel.js', import.meta.url), 'utf8');
  const inhalt = readFileSync(new URL('../../../lernpfad/kapitel/k10/inhalt.tsx', import.meta.url), 'utf8');
  assert.match(js, /\{ id: 'u3-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: vorL\('u3'\)/);
  assert.match(js, /\{ id: 'u4-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: vorL\('u4'\)/);
  assert.match(inhalt, /'#u3-p'/);
  assert.match(inhalt, /'#u4-p'/);
  assert.doesNotMatch(js, /id: 'a[12]-p'/);
  assert.doesNotMatch(inhalt, /#a[12]-p\b/);
  // Befund 5: Das „?“-Fenster der Festlegung von Übung 3 schickt nicht zur Ausgabe aus Aufgabe 2.
  const fest = js.slice(js.indexOf("{ id: 'u3-p'"), js.indexOf("{ id: 'u3-z'"));
  assert.doesNotMatch(fest, /Wo lagen die Ost-Bleibenden/);
});
