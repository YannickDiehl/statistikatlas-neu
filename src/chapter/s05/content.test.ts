import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import * as INHALT from './content';
import { antwortLecks, antwortTokens, nennt } from '../../tasks/kit/antwortLecks';
import { frageTexte, lernpfadSeite } from '../../tasks/kit/lernpfadSeite';
import { rStyleProblems } from '../../tasks/kit/rStyle';
import { parseMarks } from '../workshop/editor';
import { rScript } from '../../../scripts/chapter-r-export';
import { judge5, wholeNumber, withWholeNumbers, wrongText } from './check';
import { countOf } from './figures/Tables';
import { random } from '../../tasks/kit/stats';
import {
  A3_BEISPIEL, A3_GRUPPEN, ALT, ANFASSEN_BRILLEN, ANFASSEN_BRILLE_FRAGE, ANFASSEN_LEITBRILLE, ANFASSEN_RAND, ANFASSEN_SPALTEN, ANFASSEN_VERGLEICH, ANFASSEN_WORTE,
  ANFASSEN_ZEILEN_TOL, ANFASSEN_PERSONEN, GRUPPENGROESSE, HINTS_LERNPFAD, KERN_FRAGEN, NULLWELT, SELF_TEST_LERNPFAD, ANFASSEN_VORGELEGT, ZUFALL, ZUFALL_FRAGEN,
  anfassenWorte, beispielMit, chiQuadrat, erwartet, zieheBeispieltabelle, ANFASSEN_TABELLE, CHI, CUTS, MISS_NW_VOLL, EP01, ERROR_HELP, G1_Q, G2_Q, G3_Q1, G3_Q2, G4_Q, HINTS, MISSTRAUEN, MISS_NW, NICHTWAHL, PE01, PE01_WITH_VOTE,
  PE05_NW, PE05_UM, PREDICTIONS, QUESTIONS, REQUIRED, SCRIPT, SELF_TEST, SEX_TEILZEIT, TEILZEIT, TEMPLATES, U1, U1_OPTIONS, WORK,
  margins, percent, round1, type Basis, type Q5,
} from './content';

const KEYS = ['start', 'r2_rec', 'r3_ct', 'a1_ct', 'frei_a1', 'a2_ct', 'a2_all', 'frei_a2',
  'a3_freq', 'a3_misstrauen', 'a3_nichtwahl', 'a3_ct', 'frei_a3', 'a4_um', 'a4_mutate', 'a4_ohne', 'frei_a4', 'ueb_chi', 'a5_chi'];
const code = (k: string) => parseMarks(TEMPLATES[k].code).code;

test('all templates of the plan are there, the four free ones marked as try-out', () => {
  assert.deepEqual(Object.keys(TEMPLATES), KEYS);
  for (const [key, t] of Object.entries(TEMPLATES)) {
    assert.ok(t.title.length > 0, key);
    assert.equal(!!t.tryOut, key.startsWith('frei_'), key);
  }
  assert.equal(TEMPLATES.r2_rec.title, 'Vorlage: eine neue Variable bauen');
  assert.equal(TEMPLATES.r3_ct.title, 'Vorlage: eine Kreuztabelle');
});

test('every template and the script pass the R style check of the learning path', () => {
  for (const k of KEYS) assert.deepEqual(rStyleProblems(code(k)), [], k);
  assert.deepEqual(rStyleProblems(SCRIPT), []);
});

test('templates follow the session conventions: %>%, drop_na(), no ifelse, tidyverse before mariposa', () => {
  for (const text of [...KEYS.map(k => TEMPLATES[k].code), SCRIPT]) {
    assert.doesNotMatch(text, /\|>/);
    assert.doesNotMatch(text, /!\s*is\.na/);
    assert.doesNotMatch(text, /ifelse/);
    assert.doesNotMatch(text, /%in%/);
  }
  assert.match(TEMPLATES.start.code, /library\(tidyverse\)\nlibrary\(mariposa\)/);
  assert.match(SCRIPT, /library\(tidyverse\)\nlibrary\(mariposa\)/);
});

/** New variables of this session; each template must build those it uses in its own chain. */
const NEW = ['teilzeit', 'misstrauen', 'nichtwahl', 'pe05_um', 'misstrauen_pe05', 'misstrauen_ohne', 'misstrauen_pa35'];

test('every template builds the objects it uses itself (the workshop starts with a fresh allbus), no <- except the start block', () => {
  for (const k of KEYS) {
    const c = code(k).split('\n').filter(l => !l.trim().startsWith('#')).join('\n');
    if (k !== 'start') assert.doesNotMatch(c, /<-/, `${k}: no <-`);
    const built = [...c.matchAll(/^\s+(\w+)\s+=\s+rec\(/gm)].map(m => m[1]);
    for (const v of NEW) {
      const used = new RegExp(`\\b${v}\\b`).test(c.replace(/^\s+\w+\s+=\s+/gm, ''));
      if (used) assert.ok(built.includes(v), `${k} uses ${v} without building it`);
    }
    // in the order of use: a variable is built before rec() reads it
    built.forEach((v, i) => {
      const reads = [...c.matchAll(/rec\((\w+),/g)].map(m => m[1]);
      if (NEW.includes(reads[i])) assert.ok(built.indexOf(reads[i]) < i, `${k}: ${reads[i]} built before ${v}`);
    });
    // only allbus, packages and functions: no other object names
    assert.ok(c.trim() === '' || /^(library|allbus)/m.test(c), k);
  }
  assert.match(SCRIPT, /^allbus <- allbus %>%\n {2}mutate\(/m);
});

test('marks sit where the plan has them, placeholders run and give the wrong-but-runnable result', () => {
  const words = (k: string) => parseMarks(TEMPLATES[k].code).marks.map(m => `${m.line + 1}:${m.word}`);
  assert.deepEqual(words('a3_misstrauen'), ['4:1', '4:2:4']);
  assert.deepEqual(words('a2_ct'), ['8:row']);
  assert.deepEqual(words('a3_ct'), ['8:col']);
  assert.deepEqual(words('a4_mutate'), ['6:1', '6:2:4']);
  for (const k of KEYS.filter(k => !['a3_misstrauen', 'a2_ct', 'a3_ct', 'a4_mutate'].includes(k))) assert.deepEqual(words(k), [], k);
});

test('task 1 shows counts only: the prepared groups with the solved rules, no percentages, no new R technique to adapt', () => {
  assert.match(TEMPLATES.a1_ct.code, /crosstab\(misstrauen, nichtwahl, percentages = "none"\)$/);
  assert.match(TEMPLATES.a1_ct.code, /^# Vorbereitung: zwei Gruppen bilden \(wie das geht, entscheidest du in Aufgabe 3\)$/m);
  assert.match(TEMPLATES.a1_ct.code, /misstrauen = rec\(pe01, rules = "1:2=1 \[misstraut\]; 3:4=0 \[misstraut nicht\]; else=NA"\)/);
  assert.equal(TEMPLATES.start.code, '# Pakete laden und Daten einlesen\nlibrary(tidyverse)\nlibrary(mariposa)\n\nallbus <- read_spss("ZA8831_v1-3-0.sav")', 'the start block only loads the packages and the ALLBUS');
  const texts = [PREDICTIONS.a1.prompt, PREDICTIONS.a1.resolve!, ...PREDICTIONS.a1.options, ...HINTS.a1,
    ...QUESTIONS.a1.flatMap(q => [q.label, q.right, q.hint, q.help ?? '', ...Object.values(q.wrong ?? {}), ...(q.kind === 'choice' ? q.options.map(o => o.label) : [])])];
  for (const t of texts) assert.doesNotMatch(t, /\d\s*(%|Prozent)/, t);
});

test('every try-out template starts with a comment and an executable suggestion', () => {
  for (const k of KEYS.filter(k => TEMPLATES[k].tryOut)) {
    const lines = TEMPLATES[k].code.split('\n').map(l => l.trim()).filter(Boolean);
    assert.ok(lines[0].startsWith('# Eine Idee'), k);
    assert.ok(lines.some(l => !l.startsWith('#')), k);
  }
});

test('the script is the one of the plan: all new variables once on top, solved rules, no try-out', () => {
  assert.match(SCRIPT, /^# Sitzung 5: Kreuztabellen\n/);
  assert.doesNotMatch(SCRIPT, /⟦|⟧|Eine Idee/);
  for (const v of NEW.filter(v => v !== 'misstrauen_pa35')) assert.equal(SCRIPT.match(new RegExp(`^ +${v} += rec\\(`, 'gm'))?.length, 1, v);
  assert.match(SCRIPT, /misstrauen {6}= rec\(pe01, rules = "1:2=1 \[misstraut\]; 3:4=0 \[misstraut nicht\]; else=NA"\)/);
  assert.match(SCRIPT, /chi_square\(misstrauen, nichtwahl\)\n$/);
});

test('the R export holds every template without marks and reads the file from ALLBUS_SAV', () => {
  const r = rScript(TEMPLATES);
  assert.doesNotMatch(r, /⟦|⟧/);
  assert.equal(r.match(/read_spss\(/g)?.length, 1);
  assert.match(r, /allbus <- read_spss\(Sys\.getenv\("ALLBUS_SAV"\)\)/);
  for (const k of KEYS) {
    const body = code(k).split('\n').filter(l => l.trim() && !/^library\(|read_spss\(/.test(l));
    for (const line of body) assert.ok(r.includes(line), `${k}: ${line}`);
  }
});

/* ---------- Zahlen ---------- */

const pctTable = (basis: Basis) => SEX_TEILZEIT.rows.map((_, i) => [0, 1, 2].map(j => round1(percent(SEX_TEILZEIT, basis, i, j))));

test('sex × teilzeit: counts and all three bases as printed in the plan', () => {
  const m = margins(SEX_TEILZEIT);
  assert.deepEqual(m.rowSums, [1680, 1665, 14]);
  assert.deepEqual(m.colSums, [2192, 1167]);
  assert.equal(m.n, 3359);
  assert.deepEqual(pctTable('row'), [[82.1, 17.9, 100], [48.3, 51.7, 100], [57.1, 42.9, 100]]);
  assert.deepEqual(pctTable('col'), [[62.9, 25.8, 50.0], [36.7, 73.7, 49.6], [0.4, 0.5, 0.4]]);
  assert.deepEqual(pctTable('total'), [[41.1, 9.0, 50.0], [24.0, 25.6, 49.6], [0.2, 0.2, 0.4]]);
  assert.deepEqual([0, 1].map(j => round1(percent(SEX_TEILZEIT, 'row', 3, j))), [65.3, 34.7]);
  assert.equal(round1(51.7 - 17.9), 33.8);
  assert.equal(Math.round(51.7 / 17.9 * 10) / 10, 2.9);
  assert.equal(TEILZEIT.teilzeit - m.colSums[1], 2, 'two part-timers without valid sex');
});

test('misstrauen × nichtwahl: counts, the 87 % and its two sisters', () => {
  const m = margins(MISS_NW), at = (b: Basis, i: number, j: number) => round1(percent(MISS_NW, b, i, j));
  assert.deepEqual(m.rowSums, [829, 1956]);
  assert.deepEqual(m.colSums, [2639, 146]);
  assert.equal(m.n, 2785);
  assert.deepEqual([at('row', 1, 1), at('col', 1, 1), at('total', 1, 1)], [6.5, 87.0, 4.6]);
  assert.deepEqual([at('row', 0, 0), at('row', 0, 1), at('row', 1, 0), at('row', 2, 0), at('row', 2, 1)], [97.7, 2.3, 93.5, 94.8, 5.2]);
  assert.deepEqual([at('col', 0, 0), at('col', 0, 1), at('col', 0, 2), at('col', 1, 0), at('col', 1, 2)], [30.7, 13.0, 29.8, 69.3, 70.2]);
  assert.deepEqual([at('total', 0, 0), at('total', 0, 1), at('total', 1, 0)], [29.1, 0.7, 65.7]);
  assert.equal(round1(6.5 - 2.3), 4.2);
  assert.equal(Math.round(6.5 / 2.3 * 10) / 10, 2.8);
  const expected = Math.min(...m.rowSums.flatMap(r => m.colSums.map(c => r * c / m.n)));
  assert.equal(round1(expected), CHI.minExpected);
  assert.equal(MISS_NW.missing + m.n, 5246);
});

test('learning path „Zum Anfassen“: the 16 people of the example give the table, its bases and the percentage points', () => {
  const t = ANFASSEN_TABELLE, P = ANFASSEN_PERSONEN;
  assert.equal(P.length, 16);
  const zelle = (i: number, j: number) => P.filter(p => p.wohnort === t.rows[i] && p.auto === t.cols[j]).length;
  assert.deepEqual(t.cells, [[zelle(0, 0), zelle(0, 1)], [zelle(1, 0), zelle(1, 1)]]);
  assert.equal(P.filter(p => p.auto === null).length, t.missing);
  assert.equal(P.findIndex(p => p.auto === null), 11, 'person 12 has no answer');
  const m = margins(t), at = (b: Basis, i: number, j: number) => round1(percent(t, b, i, j));
  assert.deepEqual([m.rowSums, m.colSums, m.n], [[10, 5], [8, 7], 15]);
  assert.deepEqual([at('row', 0, 1), at('row', 1, 1), at('col', 0, 1), at('col', 1, 1), at('total', 0, 1)], [30, 80, 42.9, 57.1, 20]);
  assert.equal(at('row', 1, 1) - at('row', 0, 1), 50, 'percentage points');
  assert.equal(round1(at('row', 1, 1) / at('row', 0, 1)), 2.7, 'ratio');
  // the gated stage shows the real table: the answers of a3f, a3g, a3h
  const r = (i: number) => round1(percent(MISS_NW, 'row', i, 1));
  const q = Object.fromEntries(QUESTIONS.a3.map(x => [x.id, x.target]));
  assert.deepEqual([r(1), r(0), round1(r(1) - r(0))], [q.a3f, q.a3g, q.a3h]);
});

test('the narrower rule (only „stimme voll zu“): prediction of task 3 and feedback values', () => {
  const m = margins(MISS_NW_VOLL), row = (i: number) => round1(percent(MISS_NW_VOLL, 'row', i, 1));
  assert.equal(m.n, margins(MISS_NW).n, 'same people in the table');
  assert.deepEqual(m.colSums, margins(MISS_NW).colSums);
  assert.equal(Math.round(PE01_WITH_VOTE.validPct[0] * PE01_WITH_VOTE.valid / 100), m.rowSums[1], '„stimme voll zu“ among those in the table');
  assert.deepEqual([row(1), row(0), round1(row(1) - row(0))], [8.8, 3.7, 5.1]);
  assert.ok(round1(row(1) - row(0)) > 4.2, 'the gap is larger with the narrower rule');
  assert.match(PREDICTIONS.a3.resolve!, /^Mit der engeren Regel wird der Unterschied größer\./);
  assert.doesNotMatch(PREDICTIONS.a3.resolve!, /\d|Prozentpunkt|Zeile|Basis/, 'the resolution shows after the first block: no number, no base, no gap of the second block');
});

test('frequencies: work, teilzeit, pe01, misstrauen, nichtwahl, ep01, pe05_um are consistent', () => {
  assert.deepEqual(WORK.map(w => w.n), [2193, 784, 385, 1849, 35]);
  assert.equal(WORK.reduce((a, w) => a + w.n, 0), 5246);
  assert.equal(TEILZEIT.teilzeit, 784 + 385);
  assert.equal(TEILZEIT.valid + TEILZEIT.system, 5246);
  assert.equal(TEILZEIT.system, 1849 + 35);
  assert.equal(Math.round(TEILZEIT.teilzeit / TEILZEIT.valid * 10000) / 100, TEILZEIT.validPct[1]);
  assert.equal(PE01.counts.reduce((a, b) => a + b, 0), PE01.valid);
  assert.deepEqual(PE01.counts.map(c => Math.round(c / PE01.valid * 10000) / 100), PE01.validPct);
  assert.equal(PE01.valid + PE01.missing, 5246);
  assert.equal(MISSTRAUEN.yes, PE01.counts[0] + PE01.counts[1]);
  assert.equal(MISSTRAUEN.placeholderYes, PE01.counts[0]);
  assert.equal(round1(MISSTRAUEN.yes / MISSTRAUEN.valid * 100), MISSTRAUEN.share);
  assert.equal(NICHTWAHL.yes + NICHTWAHL.no, NICHTWAHL.valid);
  assert.equal(NICHTWAHL.valid + NICHTWAHL.system, 5246);
  assert.equal(PE01_WITH_VOTE.valid, MISS_NW.cells.flat().reduce((a, b) => a + b, 0));
  assert.equal(EP01.counts.reduce((a, b) => a + b, 0), EP01.n);
  assert.equal(Math.round(EP01.counts.reduce((a, c, i) => a + c * (i + 1), 0) / EP01.n * 100) / 100, EP01.mean);
  assert.equal(Math.round((6 - EP01.mean) * 100) / 100, EP01.meanRev);
  assert.equal(PE05_NW.solved.no.n + PE05_NW.solved.yes.n, PE05_NW.solved.valid);
  assert.equal(round1(PE05_NW.solved.yes.count / PE05_NW.solved.yes.n * 100), PE05_NW.solved.yes.pct);
  assert.deepEqual([PE05_NW.without.yes, PE05_NW.without.no], [PE05_NW.solved.no.pct, PE05_NW.solved.yes.pct]);
  assert.equal(PE05_UM.counts.length, 4);
});

test('cutting groups: the shares of the six named cuts follow from the counts', () => {
  for (const c of CUTS) {
    const sum = (g: string) => WORK.reduce((a, w, i) => a + (c.groups[i] === g ? w.n : 0), 0);
    assert.equal(round1(sum('1') / (sum('1') + sum('0')) * 100), c.share, c.id);
    assert.match(c.text, new RegExp(`^${String(c.share).replace('.', ',')} %`), c.id);
  }
  assert.equal(new Set(CUTS.map(c => c.groups.join())).size, CUTS.length);
});

/* ---------- Fragen ---------- */

const ALL: Q5[] = [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3, ...QUESTIONS.a4, G1_Q, G2_Q, G3_Q1, G3_Q2, G4_Q];

test('questions carry the targets of the plan, ids are unique, every choice target is an option', () => {
  const targets = (k: keyof typeof QUESTIONS) => QUESTIONS[k].map(q => q.target);
  assert.deepEqual(targets('a1'), [1956, 127, 19, 'gross', '45']);
  assert.deepEqual(targets('a2'), ['col', 'prozent', 146, '6.5', '87.0', '4.6', 'ja']);
  assert.deepEqual(targets('a3'), [2630, 236, 'na', 'anteil', 'row', 6.5, 2.3, 4.2, 'etwas', 'nein']);
  assert.deepEqual(QUESTIONS.a3.slice(0, 4).map(q => q.id), A3_GRUPPEN, 'first block of task 3: the two groups');
  const m = margins(MISS_NW);
  assert.deepEqual([m.rowSums[1], MISS_NW.cells[1][1], MISS_NW.cells[0][1], m.rowSums[0], MISS_NW.cells[1][0]], [1956, 127, 19, 829, 1829], 'task 1 counts from the table');
  assert.equal(Math.round(MISS_NW.cells[0][1] * m.rowSums[1] / m.rowSums[0]), 45, 'a1e: expected count with the share of the others');
  assert.deepEqual(targets('a4'), ['garnicht', 6.9, 3.2, 'vertauscht', 'ja']);
  assert.deepEqual([G1_Q, G2_Q, G3_Q1, G3_Q2, G4_Q].map(q => q.target), [22.3, 25.8, 33.8, 'teilzeit', 4]);
  const ids = ALL.map(q => q.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const q of ALL) {
    if (q.kind === 'choice') {
      assert.ok(q.options.some(o => o.value === q.target), q.id);
      for (const k of Object.keys(q.wrong ?? {})) assert.ok(q.options.some(o => o.value === k && k !== q.target), `${q.id} ${k}`);
    }
    assert.ok(q.label && q.right && q.hint && q.short, q.id);
  }
  assert.deepEqual(REQUIRED, [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3]);
});

test('percent answers: ±0,1, whole numbers ±0,55; counts exact; German and R notation', () => {
  const q = (id: string) => ALL.find(x => x.id === id)!;
  assert.equal(judge5(q('a3f'), '6,5'), 'right');
  assert.equal(judge5(q('a3f'), '6.5%'), 'right');
  assert.equal(judge5(q('a3f'), '6,6'), 'right');
  assert.equal(judge5(q('a3f'), '6,7'), 'wrong');
  assert.equal(judge5(q('a3f'), '7'), 'right');
  assert.equal(judge5(q('a3f'), '7,0'), 'wrong');
  assert.equal(judge5(q('a3h'), '4'), 'right');
  assert.equal(judge5(q('g1-frage'), '22'), 'right');
  assert.equal(judge5(q('g1-frage'), '22,3'), 'right');
  assert.equal(judge5(q('g1-frage'), '22,4'), 'wrong', 'grouping D (missing left out) is not the else=0 result');
  assert.equal(judge5(q('g1-frage'), '22.4%'), 'wrong');
  assert.equal(judge5(q('a3a'), '2.630'), 'right');
  assert.equal(judge5(q('a3a'), '2,630'), 'right');
  assert.equal(judge5(q('a3a'), '2630 Befragte'), 'right');
  assert.equal(judge5(q('a3a'), '2631'), 'wrong');
  assert.equal(judge5(q('a3a'), ''), 'open');
  assert.equal(judge5(q('a1a'), '1.956'), 'right');
  assert.equal(judge5(q('a1a'), '1,956'), 'right');
  assert.equal(judge5(q('a1b'), '127'), 'right');
  assert.equal(judge5(q('a1c'), '19'), 'right');
  assert.equal(judge5(q('g4-frage'), '4'), 'right');
  assert.equal(wholeNumber('34 %'), 34);
  assert.equal(wholeNumber('34,0'), null);
  // no reading of a target hits another target of the same task
  for (const k of ['a1', 'a2', 'a3', 'a4'] as const) {
    const nums = QUESTIONS[k].filter(x => x.kind === 'number');
    for (const a of nums) for (const b of nums) if (a !== b && b.kind === 'number') assert.notEqual(judge5(a, String(b.target).replace('.', ',')), 'right', `${a.id} vs ${b.id}`);
  }
});

test('feedback per typical wrong value', () => {
  const q = (id: string) => ALL.find(x => x.id === id)!;
  assert.match(wrongText(q('a3a'), '1144'), /^1\.144 sind nur/);
  assert.match(wrongText(q('a3a'), '968'), /^968 ist die Kategorie/);
  assert.match(wrongText(q('a3a'), '12'), /^Lies in frequency\(misstrauen\)/);
  assert.match(wrongText(q('a3f'), '87,0'), /Spaltenprozente/);
  assert.match(wrongText(q('a3f'), '93.5'), /würden wählen/);
  assert.match(wrongText(q('a3h'), '2,8'), /Verhältnis/);
  assert.match(wrongText(q('a1a'), '1829'), /nur eine Zelle/);
  assert.match(wrongText(q('a1b'), '146'), /Summe am Rand/);
  assert.match(wrongText(q('a1c'), '829'), /Summe der ganzen Zeile/);
  assert.match(wrongText(q('a1d'), 'ja'), /gleich groß/);
  assert.match(wrongText(q('g2-frage'), '9'), /Gesamtprozent/);
  assert.match(wrongText(q('g2-frage'), '9,0'), /Gesamtprozent/);
  assert.match(wrongText(q('a4b'), '10,6'), /nur Code 1/);
  assert.match(wrongText(q('a2a'), 'total'), /alle 2\.785 in der Tabelle 100 %\. Gesucht ist die Einstellung, bei der die Nichtwählenden 100 % sind/);
  assert.match(wrongText(q('a4c'), '4,2'), /nur Code 1/);
  assert.match(wrongText(q('g3-frage1'), '2,9'), /Verhältnis/);
  assert.match(wrongText(q('g1-frage'), '22,4'), /^22,4 % ergibt sich, wenn ‚ohne gültige Angabe‘ leer bleibt\. Mit else=0 kommt auch sie in Kategorie 0\.$/);
  assert.match(wrongText(q('g1-frage'), '22.4'), /ohne gültige Angabe/);
});

test('choice questions whose wrong options all have feedback keep only a minimal fallback hint', () => {
  for (const q of ALL) {
    if (q.kind !== 'choice') continue;
    const covered = q.options.every(o => o.value === q.target || q.wrong?.[o.value]);
    if (covered) assert.ok(q.hint.length <= 40, `${q.id}: hint never shows, keep it minimal`);
  }
});

test('whole-number answers count in the session status as in the feedback', () => {
  const st = withWholeNumbers({ predictions: {}, answers: { a3f: '7', a3g: '2', a3a: '2630' } }, REQUIRED);
  assert.deepEqual([st.answers.a3f, st.answers.a3g, st.answers.a3a], ['6.5', '2.3', '2630']);
});

test('predictions, hints, error help, self-test and overview are complete', () => {
  assert.deepEqual(Object.keys(PREDICTIONS), ['a1', 'a2', 'a3', 'a4']);
  assert.match(PREDICTIONS.a1.resolve!, /127 der 1\.956 Misstrauenden/);
  for (const [k, steps] of Object.entries(HINTS)) {
    assert.equal(steps.length, 3, k);
    for (const s of steps) assert.doesNotMatch(s, /<\/?code>|&gt;|&lt;/, k);
  }
  assert.equal(ERROR_HELP.length, 13);
  assert.equal(SELF_TEST.length, 6);
  for (const s of SELF_TEST) assert.ok(s.answer >= 0 && s.answer < s.options.length && s.why, s.question);
  assert.deepEqual(U1.map(u => U1_OPTIONS[u.answer]), ['alle im Osten', 'alle Misstrauenden', 'alle Befragten in der Tabelle', 'West und Ost je für sich']);
  for (const [k, v] of Object.entries(ALT)) assert.ok(v.length >= 40, k);
});

/* ---------- Lernpfad, Kursplan 26.11.2026: Aufgabe 3 „Zufall oder Zusammenhang?“ und Übung 5 ---------- */

test('Nullwelt: Anteil, beobachtete Anteile, Unterschied und erwartete Häufigkeiten aus den vier Zellen', () => {
  const { rowSums, colSums, n } = margins(MISS_NW);
  assert.equal(NULLWELT.nichtwahl, colSums[1]);
  assert.equal(NULLWELT.n, n);
  const r4 = (x: number) => Math.round(x * 1e4) / 1e4;
  assert.equal(r4(100 * colSums[1] / n), NULLWELT.anteil);
  assert.deepEqual(NULLWELT.beobachtet, [0, 1].map(i => r4(100 * MISS_NW.cells[i][1] / rowSums[i])));
  assert.equal(r4(100 * (MISS_NW.cells[1][1] / rowSums[1] - MISS_NW.cells[0][1] / rowSums[0])), NULLWELT.diff);
  assert.deepEqual(NULLWELT.erwartet, rowSums.map(r => Math.round(r * colSums[1] / n * 1000) / 1000));
  assert.equal(Math.round(19 / 829 * 1956 * 100) / 100, NULLWELT.wieUebrige);
  // die kleinste erwartete Häufigkeit ist die aus dem Überblick (CHI.minExpected)
  assert.equal(Math.round(Math.min(...NULLWELT.erwartet) * 10) / 10, CHI.minExpected);
});

test('Nullwelt: Standardfehler, 95-von-100-Grenzen und z² = Chi-Quadrat', () => {
  const p = NULLWELT.nichtwahl / NULLWELT.n, v = p * (1 - p);
  const se = (n1: number, n2: number) => 100 * Math.sqrt(v * (1 / n1 + 1 / n2));
  assert.equal(Math.round(se(100, 100) * 1e4) / 1e4, ZUFALL.seKlein);
  assert.equal(Math.round(se(...ZUFALL.nEcht) * 1e5) / 1e5, ZUFALL.seEcht);
  assert.equal(Math.round(1.96 * se(100, 100) * 1000) / 1000, ZUFALL.grenzeKlein);
  assert.equal(Math.round(1.96 * se(...ZUFALL.nEcht) * 1000) / 1000, ZUFALL.grenzeEcht);
  const z = (MISS_NW.cells[1][1] / 1956 - MISS_NW.cells[0][1] / 829) * 100 / se(...ZUFALL.nEcht);
  assert.equal(Math.round(z * 1000) / 1000, ZUFALL.z);
  assert.equal(Math.round(z * z * 1000) / 1000, CHI.chi2);
  assert.deepEqual(ZUFALL.nEcht, [margins(MISS_NW).rowSums[0], margins(MISS_NW).rowSums[1]]);
});

test('Übung 5: Grenzen je Gruppengröße und die kleinste, bei der 4,2 Prozentpunkte draußen liegen', () => {
  const p = NULLWELT.nichtwahl / NULLWELT.n;
  const G = GRUPPENGROESSE;
  assert.equal(G.n.length, G.grenze.length);
  G.n.forEach((n, i) => assert.equal(Math.round(1.96 * 100 * Math.sqrt(p * (1 - p) * 2 / n) * 1000) / 1000, G.grenze[i], String(n)));
  assert.equal(G.n.find((_, i) => G.grenze[i] < NULLWELT.diff), G.kleinste);
  assert.ok(G.grenze[G.n.indexOf(G.kleinste) - 1] > NULLWELT.diff, 'eine Stufe kleiner liegt die Linie noch dazwischen');
  assert.equal(G.grenze[G.n.indexOf(100)], ZUFALL.grenzeKlein);
});

test('Lernpfad: Kernfragen, Fragen und Festlegung zu Aufgabe 3, eigene Hilfen', () => {
  const ids = (k: 'a1' | 'a3') => QUESTIONS[k].map(q => q.id);
  for (const k of ['a1', 'a3'] as const) for (const id of KERN_FRAGEN[k]) assert.ok(ids(k).includes(id), id);
  assert.ok(KERN_FRAGEN.a3.every(id => !A3_GRUPPEN.includes(id)), 'Kernfragen von Aufgabe 2 sind aus dem Vergleichsblock');
  // Budget: 6 bis 8 Fragen im Kern
  const kern = KERN_FRAGEN.a1.length + KERN_FRAGEN.a3.length + ZUFALL_FRAGEN.length;
  assert.ok(kern >= 6 && kern <= 8, String(kern));
  const alle = [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3, ...QUESTIONS.a4].map(q => q.id);
  for (const q of ZUFALL_FRAGEN) {
    assert.ok(!alle.includes(q.id), q.id);
    assert.equal(q.kind, 'choice');
    if (q.kind !== 'choice') continue;
    assert.ok(q.options.some(o => o.value === q.target));
    for (const o of q.options) if (o.value !== q.target) assert.ok(q.wrong?.[o.value], `${q.id}: ${o.value}`);
    assert.equal(judge5(q, q.target), 'right');
  }
  // der Ablenker aus dem Plan
  const a5a = ZUFALL_FRAGEN[0];
  assert.ok(a5a.kind === 'choice' && /Mit über 99 % Wahrscheinlichkeit gibt es einen Zusammenhang/.test(a5a.options.map(o => o.label).join(' ')));
  // „mindestens so groß“ in Option und Hilfe (Teil 3 zählt „mindestens so weit“)
  assert.match(ZUFALL_FRAGEN[0].right, /mindestens so großer/);
  assert.match(HINTS_LERNPFAD.a5[2], /mindestens so großer/);
  // keine Fehldeutung „wahrscheinlich kein Zufall“ in den Antworten und Hilfen
  for (const t of [...ZUFALL_FRAGEN.flatMap(q => [q.right, ...Object.values(q.wrong ?? {})]), ...HINTS_LERNPFAD.a5]) assert.doesNotMatch(t, /wahrscheinlich kein Zufall/);
  for (const [k, h] of Object.entries(HINTS_LERNPFAD)) {
    assert.equal(h.length, 3, k);
    for (const s of h) assert.doesNotMatch(s, /<\/?code>|&gt;|&lt;/, k);
  }
  // Stufe 1 der Hilfe enthält keine Lösung
  for (const k of ['a1', 'a3', 'a5', 'u1'] as const) assert.doesNotMatch(HINTS_LERNPFAD[k][0], /6,5|4,2|2,3|0,001|0\.001|2\.630|1\.956|127|1:2|signifikant/, k);
  // Auftrag 2: a1a (Randverteilung) statt a1e im Kern
  assert.deepEqual(KERN_FRAGEN.a1, ['a1a', 'a1b', 'a1d']);
});

test('Lernpfad: die Vorlage zum Chi-Quadrat-Test bildet beide Gruppen selbst und testet sie', () => {
  assert.match(TEMPLATES.a5_chi.code, /chi_square\(misstrauen, nichtwahl\)$/);
  assert.match(TEMPLATES.a5_chi.code, /misstrauen = rec\(pe01, rules = "1:2=1 \[misstraut\]; 3:4=0 \[misstraut nicht\]; else=NA"\)/);
  assert.deepEqual(parseMarks(TEMPLATES.a5_chi.code).marks, []);
});

test('Lernpfad: Prüf dich selbst mit einer Frage zum p-Wert; acht Befragte liegen vorab in ihrer Zelle', () => {
  assert.equal(SELF_TEST_LERNPFAD.length, SELF_TEST.length + 1);
  const p = SELF_TEST_LERNPFAD[SELF_TEST_LERNPFAD.length - 1];
  assert.equal(p.answer, 0);
  assert.match(p.options[0], /mindestens so großer Unterschied in etwa 3 von 100/);
  assert.equal(ANFASSEN_VORGELEGT, 8);
  // unter den übrigen acht ist Person 12 (ohne Angabe): Wer selbst einsortiert, trifft auch auf den fehlenden Wert
  assert.ok(ANFASSEN_PERSONEN.slice(ANFASSEN_VORGELEGT).some(x => x.auto === null));
  assert.ok(ANFASSEN_PERSONEN.slice(0, ANFASSEN_VORGELEGT).every(x => x.auto !== null));
});

/** Die Fragen und Rückmeldungen der Teile zum Anfassen (Auftrag 2, 29.11.2026): jederzeit offen, also im Lecktest wie Seitentexte. */
const ANFASSEN_TEXTE: [string, string][] = [
  ...ANFASSEN_RAND.flatMap((f, k) => [[`A1 Teil 3, Frage ${k + 1}`, f.frage], [`A1 Teil 3, Rückmeldung ${k + 1}`, f.falsch]] as [string, string][]),
  ['A1 Teil 4, Frage', ANFASSEN_VERGLEICH.frage], ...ANFASSEN_VERGLEICH.optionen.map(([k, t]) => [`A1 Teil 4, Option ${k}`, t] as [string, string]),
  ...Object.entries(ANFASSEN_VERGLEICH.falsch).map(([k, t]) => [`A1 Teil 4, Rückmeldung ${k}`, t] as [string, string]),
  ...ANFASSEN_BRILLEN.map(b => [`A2 Teil 2, ${b.name}`, b.erklaert] as [string, string]),
  ['A2 Teil 2, Frage', ANFASSEN_BRILLE_FRAGE.frage], ...Object.entries(ANFASSEN_BRILLE_FRAGE.falsch).map(([k, t]) => [`A2 Teil 2, Rückmeldung ${k}`, t] as [string, string]),
  ['A2 Teil 3, Frage', ANFASSEN_LEITBRILLE.frage], ...ANFASSEN_LEITBRILLE.optionen.map(([k, t]) => [`A2 Teil 3, Option ${k}`, t] as [string, string]),
  ...Object.entries(ANFASSEN_LEITBRILLE.falsch).map(([k, t]) => [`A2 Teil 3, Rückmeldung ${k}`, t] as [string, string]),
  ...A3_BEISPIEL.wahlen.map(([k, t]) => [`A3 Teil 4, Option ${k}`, t] as [string, string]),
  // Der Quelltext der Teile zum Anfassen (K05 hat bausteine.tsx statt anfassen.tsx, das lernpfadSeite liest), ohne Kommentare,
  // ohne SVG-Maße (r={8}) und ohne die Bildunterschrift des Nenner-Bilds aus Übung 2: Sie steht hinter der Sperre (Aufdecken mit den
  // Fragen von Übung 2) und zeigt die echte Zelle.
  ['bausteine.tsx', readFileSync(new URL('../../../lernpfad/kapitel/k05/bausteine.tsx', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|\s)\/\/.*$/gm, '$1').replace(/\b(r|cx|cy|x|y)=\{[\d.]+\}/g, '').replace(/<DenominatorFigure[^\n]*/, '')],
];

const binom = (n: number, k: number): number => (k < 0 || k > n ? 0 : k === 0 ? 1 : binom(n, k - 1) * (n - k + 1) / k);

test('Auftrag 2 (29.11.2026), Aufgabe 1: Sprechblasen, Ränder, Zeile/Spalte/Zelle, darf man vergleichen?', () => {
  const t = ANFASSEN_TABELLE, m = margins(t), P = ANFASSEN_PERSONEN;
  // Teil 1: Jede Person sagt ihre Antworten mit Worten ihrer Kategorie; die Kategorien teilen kein Wort.
  P.forEach((p, i) => {
    const w = anfassenWorte(i);
    assert.ok(ANFASSEN_WORTE.wohnort[p.wohnort].includes(w.wohnort), String(i));
    assert.ok(ANFASSEN_WORTE.auto[p.auto ?? 'fehlt'].includes(w.auto), String(i));
  });
  assert.ok(!ANFASSEN_WORTE.wohnort.Stadt.some(x => ANFASSEN_WORTE.wohnort.Land.includes(x)));
  assert.ok(!ANFASSEN_WORTE.auto.ja.some(x => ANFASSEN_WORTE.auto.nein.includes(x)));
  // Unter den acht, die man selbst einsortiert, sind verschiedene Formulierungen, auch „nur am Wochenende“ (Tipp) und keine Angabe.
  const selbst = P.map((_, i) => i).slice(ANFASSEN_VORGELEGT);
  assert.ok(new Set(selbst.map(i => anfassenWorte(i).auto)).size >= 4);
  assert.ok(selbst.some(i => anfassenWorte(i).auto === 'nur am Wochenende'));
  assert.ok(selbst.some(i => anfassenWorte(i).wohnort === 'Dorf'));
  assert.deepEqual(ANFASSEN_SPALTEN, { nein: 'nicht täglich', ja: 'täglich' });
  // Teil 2: die Ränder als Häufigkeitstabellen (sitzung05-zahlen.R: Beispiel A1)
  assert.deepEqual([m.rowSums, m.colSums, m.n], [[10, 5], [8, 7], 15]);
  // Teil 3: eine Zelle, ein Zeilenrand, ein Spaltenrand, N
  const ort = (z: string, achse: string[]) => (z === 'Total' ? achse.length : achse.indexOf(z));
  assert.deepEqual(ANFASSEN_RAND.map(f => countOf(t, ort(f.ziel[0], t.rows), ort(f.ziel[1], t.cols))), [4, 10, 7, 15]);
  assert.deepEqual(ANFASSEN_RAND.map(f => f.ziel.filter(x => x === 'Total').length), [0, 1, 1, 2]);
  for (const f of ANFASSEN_RAND) for (const x of [f.frage, f.falsch]) assert.doesNotMatch(x.replace(/^Frage \d/, ''), /\d/, x);
  // Teil 4 (Wortlaut des Prototyps)
  const V = ANFASSEN_VERGLEICH;
  assert.ok(V.optionen.some(([k]) => k === V.richtig));
  for (const [k] of V.optionen) if (k !== V.richtig) assert.ok(V.falsch[k], k);
  assert.ok(V.frage.includes(`Auf dem Land fahren ${t.cells[1][1]} Menschen täglich Auto, in der Stadt ${t.cells[0][1]}.`));
  assert.ok(V.optionen.find(([k]) => k === V.richtig)?.[1].includes(`${m.rowSums[0]} in der Stadt und ${m.rowSums[1]} auf dem Land`));
  for (const x of Object.values(V.falsch)) assert.ok(!x.includes(String(m.rowSums[0])), 'Rückmeldungen nennen die Gruppengrößen nicht');
});

test('Auftrag 2 (29.11.2026), Aufgabe 2: die drei Brillen am Beispiel', () => {
  const t = ANFASSEN_TABELLE, at = (b: Basis, i: number, j: number) => round1(percent(t, b, i, j));
  const zellen = (b: Basis) => [at(b, 0, 0), at(b, 0, 1), at(b, 1, 0), at(b, 1, 1)];
  // sitzung05-zahlen.R, Abschnitt Auftrag 2: die Prozente jeder Brille
  assert.deepEqual(zellen('row'), [70, 30, 20, 80]);
  assert.deepEqual(zellen('col'), [87.5, 42.9, 12.5, 57.1]);
  assert.deepEqual(zellen('total'), [46.7, 20, 6.7, 26.7]);
  // Teil 1: einzutragen sind 30 und 80; die Toleranz trennt sie von Spalten- und Gesamtprozent
  assert.ok(ANFASSEN_ZEILEN_TOL < Math.abs(at('row', 0, 1) - at('col', 0, 1)) && ANFASSEN_ZEILEN_TOL < Math.abs(at('row', 0, 1) - at('total', 0, 1)));
  // Teil 2: dieselbe Zelle hat drei Werte; gefragt ist die Gesamt-Brille
  const [zi, zj] = ANFASSEN_BRILLE_FRAGE.zelle;
  assert.deepEqual(ANFASSEN_BRILLEN.map(b => at(b.basis, zi, zj)), [80, 57.1, 26.7]);
  assert.deepEqual(ANFASSEN_BRILLEN.map(b => b.basis), ['row', 'col', 'total']);
  assert.equal(ANFASSEN_BRILLE_FRAGE.richtig, 'total');
  const richtigName = ANFASSEN_BRILLEN.find(b => b.basis === ANFASSEN_BRILLE_FRAGE.richtig)?.name ?? '?';
  for (const b of ANFASSEN_BRILLEN) if (b.basis !== ANFASSEN_BRILLE_FRAGE.richtig) assert.ok(ANFASSEN_BRILLE_FRAGE.falsch[b.basis], b.basis);
  for (const x of Object.values(ANFASSEN_BRILLE_FRAGE.falsch)) assert.ok(!x.includes(richtigName) && !/\d/.test(x.replace(/100 %/g, '')), x);
  // Teil 3: die Leitfrage vergleicht Gruppen in den Zeilen
  assert.equal(ANFASSEN_LEITBRILLE.richtig, 'row');
  assert.deepEqual(ANFASSEN_LEITBRILLE.optionen.map(([b]) => b), ['row', 'col', 'total']);
  for (const [b] of ANFASSEN_LEITBRILLE.optionen) if (b !== 'row') assert.ok(ANFASSEN_LEITBRILLE.falsch[b], b);
  for (const x of Object.values(ANFASSEN_LEITBRILLE.falsch)) assert.ok(!/Zeilen/.test(x), x);
});

test('Auftrag 2 (29.11.2026), Aufgabe 3: erwartete Tabelle 4,67, Chi-Quadrat 3,35, p = 0,119 und Zufallstabellen mit denselben Rändern', () => {
  const t = ANFASSEN_TABELLE, m = margins(t), E = erwartet(t), A = A3_BEISPIEL;
  // Teil 1: erwartet = Zeilensumme × Spaltensumme ÷ N; der Regler trifft 4,67 genau
  assert.equal(Math.round(E[0][1] * 100) / 100, 4.67);
  assert.ok(Math.abs(A.von + A.richtig / 3 - E[0][1]) < 1e-9);
  assert.equal(A.von + (A.stellen - 1) / 3, A.bis);
  assert.equal(A.gleichverteilt, m.n / 4);
  // jede Stelle des Reglers gibt eine mögliche Tabelle mit denselben Rändern
  for (let k = 0; k < A.stellen; k++) {
    const b = beispielMit(A.von + k / 3);
    assert.ok(b.flat().every(x => x >= -1e-9), String(k));
    assert.deepEqual(b.map(r => Math.round((r[0] + r[1]) * 1e9) / 1e9), m.rowSums);
    assert.deepEqual([0, 1].map(j => Math.round((b[0][j] + b[1][j]) * 1e9) / 1e9), m.colSums);
  }
  assert.deepEqual(beispielMit(t.cells[0][1]), t.cells);
  assert.ok(beispielMit(A.von - 1).flat().some(x => x < 0) && beispielMit(A.bis + 1).flat().some(x => x < 0), 'weiter geht der Regler nicht');
  // Teil 2: in der Stadt weniger als erwartet, auf dem Land mehr; alle Abweichungen gleich groß
  assert.deepEqual(t.cells.map((r, i) => r.map((x, j) => Math.sign(x - E[i][j]))), [[1, -1], [-1, 1]]);
  assert.equal(Math.round(E[1][1] * 100) / 100, 2.33);
  // Teil 3: Chi-Quadrat der Tabelle, am kleinsten bei 5, am größten bei 2
  const chi = (a: number) => chiQuadrat(beispielMit(a), E).chi;
  assert.equal(Math.round(chi(t.cells[0][1]) * 100) / 100, A.chi);
  const werte = Array.from({ length: A.bis - A.von + 1 }, (_, k) => A.von + k);
  assert.equal(werte.reduce((b, a) => (chi(a) < chi(b) ? a : b)), A.kleinste);
  assert.equal(werte.reduce((b, a) => (chi(a) > chi(b) ? a : b)), A.groesste);
  assert.deepEqual(werte.map(a => Math.round(chi(a) * 100) / 100), [8.57, 3.35, 0.54, 0.13, 2.14, 6.56]);
  // Teil 4: genau so viele Zufallstabellen kommen mindestens so weit (hypergeometrisch: 7 täglich unter 15, 10 davon in der Stadt)
  const ph = (a: number) => binom(7, a) * binom(8, 10 - a) / binom(15, 10);
  assert.ok(Math.abs(werte.reduce((s, a) => s + ph(a), 0) - 1) < 1e-12);
  const p = werte.filter(a => chi(a) >= chi(t.cells[0][1]) - 1e-9).reduce((s, a) => s + ph(a), 0);
  assert.ok(Math.abs(p - 357 / 3003) < 1e-12);
  assert.equal(Math.round(p * 1000) / 1000, A.p);
  assert.equal(A.wahlen.find(([k]) => k === A.richtigeWahl)?.[1], 'Etwa 10 bis 15 von 100.');
  // Die Zufallstabellen: fester Startwert, feste Folge; nur mögliche Tabellen; der Anteil liegt nahe am genauen p
  const zieh = (seed: number, n: number) => { const rng = random(seed); return Array.from({ length: n }, () => zieheBeispieltabelle(rng)); };
  assert.deepEqual(zieh(2785, 50), zieh(2785, 50));
  const viele = zieh(2785, 5000);
  assert.ok(viele.every(a => a >= A.von && a <= A.bis));
  const anteil = viele.filter(a => chi(a) >= chi(t.cells[0][1]) - 1e-9).length / viele.length;
  assert.ok(Math.abs(anteil - p) < 0.015, String(anteil));
  for (const a of werte) assert.ok(Math.abs(viele.filter(x => x === a).length / viele.length - ph(a)) < 0.02, String(a));
  // Ab 200 Ziehungen geprüft: Dann trennt sich die richtige Wahl (10 bis 15 von 100) klar von den beiden anderen.
  assert.equal(A.mindestens, 200);
});

test('Endprüfung Kursplan: keine Frage, keine Rückmeldung, keine Hilfe und kein Seitentext des Lernpfads nennt die Antwort einer anderen Frage', () => {
  // Gemeinsame Prüfung aus src/tasks/kit/antwortLecks.ts, alles im Wortlaut des Lernpfads (kapitel.js ausgewertet, Kern und Übungen).
  const S = lernpfadSeite('k05', INHALT);
  // Übung 2 ordnet die drei Prozente derselben Zelle (6,5 %, 87,0 %, 4,6 %) ihren Basen zu; alle drei Fragen haben dieselben drei Optionen.
  // Die Antwort ist darum die Zuordnung, nicht die Zahl.
  const ZUORDNUNG: Record<string, string[]> = {
    a2d1: ['Misstrauende → 6,5 %', '6,5 % (row)', '6,5 % sind Zeilenprozente'],
    a2d2: ['Nichtwählende → 87,0 %', '87,0 % (col)', '87,0 % sind Spaltenprozente'],
    a2d3: ['alle → 4,6 %', '4,6 % (total)', '4,6 % sind Gesamtprozente'],
  };
  const antwort = (x: Parameters<typeof antwortTokens>[0]) => ZUORDNUNG[x.id] ?? antwortTokens(x);
  const zahl = (t: string) => Number(t.replace(/[^\d,.−-]/g, '').replace(/\.(?=\d{3})/g, '').replace(',', '.').replace('−', '-'));
  const erlaubt = (l: string) => {
    const m = /^(\S+) (.*) nennt die Antwort von (\S+): „(.*)“$/.exec(l);
    if (!m) return false;
    const [, x, wo, geber, tok] = m;
    // Ausnahme mit Grund: Eine Rückmeldung zu einem eingegebenen Wert (wrong.236) darf diesen Wert nennen; sie erscheint nur, wer ihn getippt hat.
    const w = /^wrong\.(.+)$/.exec(wo);
    if (w && Math.abs(Number(w[1]) - zahl(tok)) < 1e-9) return true;
    // Ausnahme mit Grund: Die Optionen von Übung 2 zeigen die drei Prozente, die R bei jeder Einstellung für dieselbe Zelle anzeigt,
    // darunter 6,5 % aus Aufgabe 2 (a3f). Ohne die Zahlen gäbe es nichts zuzuordnen; die Übung folgt dem Kern.
    return geber === 'a3f' && ['a2d1', 'a2d2', 'a2d3', 'a2e'].includes(x) && /^(options|hint)/.test(wo);
  };
  const immer: [string, string][] = [...Object.entries(S.hilfen).map(([k, h]) => [`Hilfe Stufe 1 ${k}`, h[0]] as [string, string]), ...S.texte, ...ANFASSEN_TEXTE];
  assert.deepEqual(antwortLecks({ fragen: S.fragen, texte: frageTexte, antwort, immer }).filter(l => !erlaubt(l)), []);
  // Hilfe Stufe 2 und 3 ist zugeklappt, aber jederzeit offen: Sie darf nur Antworten ihrer eigenen Aufgabe nennen.
  const fremd: string[] = [];
  for (const [k, h] of Object.entries(S.hilfen)) for (const x of S.fragen.filter(f => f.aufgabe !== k)) for (const tok of antwort(x)) {
    for (const [i, t] of h.entries()) if (i > 0 && nennt(t, tok)) fremd.push(`Hilfe ${k} Stufe ${i + 1} nennt ${x.id}: ${tok}`);
  }
  assert.deepEqual(fremd, []);
  assert.ok(S.fragen.length >= 20 && S.texte.length > 300, `${S.fragen.length} Fragen, ${S.texte.length} Texte`);
  // Gegenprobe: Im Wortlaut der Atlas-Seite nennt die Rückmeldung zu a1e die Antwort von a1b (127) und a3h die von a3f (6,5).
  const atlas = antwortLecks({ fragen: [...QUESTIONS.a1, ...QUESTIONS.a3], texte: frageTexte, antwort });
  assert.ok(atlas.some(l => l.startsWith('a1e right nennt die Antwort von a1b')) && atlas.some(l => l.startsWith('a3h right nennt die Antwort von a3f')), 'Gegenprobe');
});

test('Aufgaben-Abgleich: Übung 3 prüft vor dem Bericht den Satz zur Leitfrage (a3i), ohne Zahlen aus Aufgabe 2', () => {
  assert.deepEqual(INHALT.UEBUNG_FRAGEN.u3, ['a3i']);
  assert.ok(!INHALT.KERN_FRAGEN.a3.includes('a3i'));
  const S = lernpfadSeite('k05', INHALT);
  const a3i = S.fragen.find(f => f.id === 'a3i');
  assert.ok(a3i && a3i.aufgabe === 'u3', 'a3i steht in Übung 3');
  const texte = JSON.stringify(a3i);
  for (const z of ['6,5', '2,3', '4,2']) assert.ok(!texte.includes(z), z);
  assert.equal(INHALT.HINTS_LERNPFAD.u3.length, 3);
  for (const h of INHALT.HINTS_LERNPFAD.u3) assert.doesNotMatch(h, /6,5|2,3|4,2|1\.956|127/);
  assert.doesNotMatch(INHALT.HINTS_LERNPFAD.u3[0], /etwas häufiger|große Mehrheit will/);
});
