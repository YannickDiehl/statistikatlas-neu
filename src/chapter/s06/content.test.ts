import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as INHALT from './content';
import { antwortLecks, antwortTokens, nennt } from '../../tasks/kit/antwortLecks';
import { frageTexte, lernpfadSeite } from '../../tasks/kit/lernpfadSeite';
import { rStyleProblems } from '../../tasks/kit/rStyle';
import { gamma, pearson, spearman, tauB } from '../../tasks/kit/stats';
import { judge } from '../answers';
import { parseMarks } from '../workshop/editor';
import { rScript } from '../../../scripts/chapter-r-export';
import {
  A3, ANFASSEN_ABSTAND, ANFASSEN_EINORDNEN, ANFASSEN_GEWICHT, ANFASSEN_PEARSON, ANFASSEN_STAERKER, ANFASSEN_PAARE, ANFASSEN_WOLKE, ANFASSEN_WOLKE_KLEINER, ASSIGN, FRAGEN_KURSPLAN, KERN_FRAGEN, TEMPLATES_KURSPLAN, EASTWEST, EP01_ZUF, ERROR_HELP, HINTS, LAB_PEOPLE, LAB_STEPS, LAB_Z, MEASURE_OPTIONS, MIX_P, PERSONS, PREDICTIONS, QUESTIONS,
  REQUIRED, SCRIPT, SELF_TEST_LERNPFAD, SCRIPT_IDEAS, SCRIPT_PARTS, SELF_TEST, TABLE_100, TEMPLATES, THINK, WEIGHT, mix,
} from './content';
import { chiParts } from './figures/Crosstab';
import { PAIRS, pairCounts } from './figures/Pairs';
import { labData } from './figures/Correlation';
import { chiQuadrat, erwartet, galerie, gammaTau, pearsonR, raenge, spearmanRho, tabellenPaare, unterhalb, verteile, zaehlen, zWerte } from '../../../lernpfad/kapitel/k06/rechnen';

const KEYS = ['start', 'lesen_gewicht', 'lesen_mass', 'a1a', 'a1b', 'frei_a1', 'a2b', 'a2c', 'frei_a2', 'a3a', 'a3b', 'frei_a3', 'a4a', 'a4b', 'a4c', 'frei_a4'];

test('all templates of the plan are there, the four free ones marked as try-out', () => {
  assert.deepEqual(Object.keys(TEMPLATES).sort(), [...KEYS].sort());
  for (const [key, t] of Object.entries(TEMPLATES)) {
    assert.ok(t.title.length > 0, key);
    assert.equal(!!t.tryOut, key.startsWith('frei_'), key);
  }
});

test('every template is word for word an r-block of sitzung06.md', () => {
  const md = readFileSync(new URL('../../../docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/sitzung06.md', import.meta.url), 'utf8');
  const blocks = [...md.matchAll(/```r\n([\s\S]*?)\n```/g)].map(m => m[1]);
  assert.equal(blocks.length, KEYS.length + Object.keys(TEMPLATES_KURSPLAN).length);
  for (const [key, t] of Object.entries({ ...TEMPLATES, ...TEMPLATES_KURSPLAN })) assert.ok(blocks.includes(t.code.replace(/\n+$/, '')), key);
});

test('every template passes the R style check and the session conventions', () => {
  for (const [key, t] of Object.entries(TEMPLATES)) {
    assert.deepEqual(rStyleProblems(parseMarks(t.code).code), [], key);
    assert.doesNotMatch(t.code, /\|>/, key);
    assert.doesNotMatch(t.code, /!\s*is\.na/, key);
    assert.doesNotMatch(t.code, /ifelse/, key);
  }
  assert.match(TEMPLATES.start.code, /library\(tidyverse\)\nlibrary\(mariposa\)/);
});

test('every template only uses objects it builds itself (besides allbus)', () => {
  const builtIn = new Set(['allbus']);
  for (const [key, t] of Object.entries(TEMPLATES)) {
    const code = parseMarks(t.code).code.split('\n').filter(l => !l.trim().startsWith('#')).join('\n');
    const made = new Set([...code.matchAll(/(\w+)\s*(?:<-|=\s*rec\()/g)].map(m => m[1]));
    // new variables used as arguments: zufrieden, zufriedenheit must be made in the same template
    for (const v of ['zufrieden', 'zufriedenheit']) {
      const used = new RegExp(`[(,]\\s*${v}\\b`).test(code);
      if (used) assert.ok(made.has(v), `${key} uses ${v} without building it`);
    }
    const assigned = [...code.matchAll(/^(\w+) <-/gm)].map(m => m[1]);
    for (const a of assigned) assert.ok(builtIn.has(a), `${key}: only allbus is (re)assigned, found ${a}`);
  }
});

test('marks sit where the plan has them (line 3 and 7 in A1, line 7 in A4)', () => {
  const marks = (k: string) => parseMarks(TEMPLATES[k].code).marks.map(m => [m.line + 1, m.word]);
  assert.deepEqual(marks('a1b'), [[3, '2'], [7, '2']]);
  assert.deepEqual(marks('a4c'), [[7, '1']]);
  for (const k of KEYS.filter(k => !['a1b', 'a4c'].includes(k))) assert.deepEqual(marks(k), [], k);
});

test('every try-out template starts with a comment and an executable suggestion', () => {
  for (const [key, t] of Object.entries(TEMPLATES).filter(([, t]) => t.tryOut)) {
    const lines = t.code.split('\n').map(l => l.trim()).filter(Boolean);
    assert.ok(lines[0].startsWith('# Eine Idee:'), key);
    assert.ok(lines.some(l => !l.startsWith('#')), key);
  }
});

test('questions carry the targets and tolerances of the plan', () => {
  const t = (qs: typeof QUESTIONS.a1) => qs.map(q => [q.id, q.target, q.kind === 'number' ? q.tolerance : undefined]);
  assert.deepEqual(t(QUESTIONS.a1), [['a1-ungewichtet', 70.73, 0.1], ['a1-gewichtet', 73.58, 0.1], ['a1-ost', 58.5, 0.1], ['a1-west', 76.6, 0.1], ['a1-warum', 'a', undefined]]);
  assert.deepEqual(t(QUESTIONS.a2), [['a2-niveau', 'nominal', undefined], ['a2-gruene', 92.9, 0.1], ['a2-afd', 22.8, 0.1], ['a2-v', 0.4783, 0.005], ['a2-staerke', 'mittel', undefined], ['a2-richtung', 'a', undefined]]);
  assert.deepEqual(t(QUESTIONS.a3), [['a3-mass', 'gamma', undefined], ['a3-gamma', -0.5444, 0.005], ['a3-tau', -0.387, 0.005], ['a3-richtung', 'a', undefined], ['a3-staerke', 'mittel', undefined], ['a3-warum', 'a', undefined]]);
  assert.deepEqual(t(QUESTIONS.a4), [['a4-r', 0.265, 0.0005], ['a4-rho', 0.268, 0.0005], ['a4-staerke', 'schwach', undefined], ['a4-west', 0.267, 0.0005], ['a4-ost', 0.239, 0.0005], ['a4-dritt', 'a', undefined], ['a4-satz', 'b', undefined]]);
  assert.deepEqual(REQUIRED, [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3]);
  const all = [...Object.values(QUESTIONS).flat(), ...Object.values(THINK)];
  const ids = [...all.map(q => q.id), ...ASSIGN.map(a => a.id), ...Object.values(PREDICTIONS).map(p => p.id)];
  assert.equal(new Set(ids).size, ids.length);
  for (const q of all) {
    if (q.kind === 'choice') assert.ok(q.options.some(o => o.value === q.target), q.id);
    assert.ok(q.label && q.right && q.hint && q.short, q.id);
  }
});

test('answers: German, R and minus notations; unweighted and neighbouring values are wrong', () => {
  const q = (id: string) => [...Object.values(QUESTIONS).flat(), ...Object.values(THINK)].find(x => x.id === id)!;
  assert.equal(judge(q('a1-ungewichtet'), '70,73'), 'right');
  assert.equal(judge(q('a1-gewichtet'), '73.58 %'), 'right');
  assert.equal(judge(q('a1-gewichtet'), '70,73'), 'wrong');
  for (const v of ['58,45', '58,56']) assert.equal(judge(q('a1-ost'), v), 'right', v);
  for (const v of ['76,64', '76,63']) assert.equal(judge(q('a1-west'), v), 'right', v);
  assert.equal(judge(q('a2-v'), '0.4783119'), 'right');
  assert.equal(judge(q('a2-v'), '0,478'), 'right');
  assert.equal(judge(q('a2-v'), '0,484'), 'wrong');
  for (const v of ['-0.5444373', '−0,544', '–0,54']) assert.equal(judge(q('a3-gamma'), v), 'right', v);
  assert.equal(judge(q('a3-gamma'), '0,544'), 'wrong');
  assert.equal(judge(q('a3-gamma'), '-0,553'), 'wrong');
  assert.equal(judge(q('a3-tau'), '-0.387'), 'right');
  assert.equal(judge(q('a3-tau'), '-0.393'), 'wrong');
  // A4: r, ρ, West, Ost and r unweighted are told apart (tolerance 0,0005)
  const values = [0.265, 0.268, 0.267, 0.239, 0.26];
  for (const id of ['a4-r', 'a4-rho', 'a4-west', 'a4-ost']) {
    const hits = values.filter(v => judge(q(id), String(v)) === 'right');
    assert.equal(hits.length, 1, id);
  }
  assert.equal(judge(THINK.g1b, '0,34'), 'right');
  assert.equal(judge(THINK.g2a, '8,8'), 'right');
  assert.equal(judge(THINK.g3b, '0,5'), 'right');
});

test('constructed examples: weights, mixing desk, table with 100 respondents', () => {
  assert.equal(Math.round(EASTWEST.west.wPct / EASTWEST.west.pct * 100) / 100, WEIGHT.west);
  assert.equal(Math.round(EASTWEST.east.wPct / EASTWEST.east.pct * 100) / 100, WEIGHT.east);
  assert.equal(Math.round(EASTWEST.west.n * EASTWEST.west.wPct / EASTWEST.west.pct), EASTWEST.west.wSum);
  assert.equal(Math.round(EASTWEST.east.n * EASTWEST.east.wPct / EASTWEST.east.pct), EASTWEST.east.wSum);
  const r1 = (x: number) => Math.round(x * 10) / 10;
  assert.deepEqual([0, MIX_P.germany, MIX_P.sample, 50, 100].map(p => r1(mix(p / 100))), [33.7, 41.0, 47.7, 55.6, 77.5]);
  const p = chiParts(TABLE_100.observed);
  assert.deepEqual(p.expected.flat().map(v => Math.round(v * 10) / 10), [44.8, 35.2, 11.2, 8.8]);
  assert.deepEqual(p.deviation.flat().map(v => Math.round(v * 10) / 10), [7.2, -7.2, -7.2, 7.2]);
  assert.deepEqual(p.contribution.flat().map(v => Math.round(v * 100) / 100), [1.16, 1.47, 4.63, 5.89]);
  assert.equal(Math.round(p.chi2 * 100) / 100, 13.15);
  assert.equal(Math.round(p.phi * 100) / 100, 0.36);
  assert.equal(Math.round(chiParts(TABLE_100.observed.map(r => r.map(c => 2 * c))).chi2 * 100) / 100, 26.3);
});

test('constructed examples: five persons give 6, 2, 1, 1 pairs, Gamma 0,5 and Tau-b 0,44', () => {
  assert.equal(PERSONS.length, 5);
  assert.deepEqual(PAIRS.map(p => p.id), ['AB', 'AC', 'AD', 'AE', 'BC', 'BD', 'BE', 'CD', 'CE', 'DE']);
  const c = pairCounts(Object.fromEntries(PAIRS.map(p => [p.id, true as const])));
  assert.deepEqual(c, { con: 6, dis: 2, tieLayer: 1, tieHealth: 1 });
  assert.equal((c.con - c.dis) / (c.con + c.dis), 0.5);
  assert.equal(Math.round((c.con - c.dis) / Math.sqrt((c.con + c.dis + c.tieLayer) * (c.con + c.dis + c.tieHealth)) * 100) / 100, 0.44);
  assert.equal(PAIRS.find(p => p.id === 'CD')!.kind, 'Bindung Schicht');
  assert.equal(PAIRS.find(p => p.id === 'BE')!.kind, 'Bindung Gesundheit');
});

test('constructed examples: eight persons, r and ρ for every step of person B, z-values', () => {
  const r3 = (x: number) => Math.round(x * 1000) / 1000;
  for (const s of LAB_STEPS) {
    const d = labData(s.minutes);
    assert.equal(r3(d.r), s.r, `r at ${s.minutes}`);
    assert.equal(r3(d.rho), s.rho, `rho at ${s.minutes}`);
  }
  const ages = LAB_PEOPLE.map(p => p.age), mins = LAB_PEOPLE.map(p => p.minutes);
  const mean = (x: number[]) => x.reduce((a, b) => a + b, 0) / x.length;
  const sd = (x: number[]) => Math.sqrt(x.reduce((a, v) => a + (v - mean(x)) ** 2, 0) / (x.length - 1));
  const z = (x: number[]) => x.map(v => (v - mean(x)) / sd(x));
  const r2 = (x: number) => Math.round(x * 100) / 100 + 0;
  assert.deepEqual(z(ages).map(r2), LAB_Z.age);
  assert.deepEqual(z(mins).map(r2), LAB_Z.minutes);
  const prod = z(ages).map((v, i) => v * z(mins)[i]);
  assert.deepEqual(prod.map(r2), LAB_Z.products);
  assert.equal(r2(prod.reduce((a, b) => a + b, 0)), LAB_Z.sum);
  assert.equal(mean(mins), 59);
  assert.equal(r3(pearson(ages, mins)), 0.974);
  assert.equal(r3(spearman(ages, mins)), 0.952);
});

test('Zum Anfassen A3: six persons give 8, 1, 3, 3 pairs, Gamma 0,778 and Tau-b 0,583 (also via kit/stats)', () => {
  const ps = ANFASSEN_PAARE.personen, x = ps.map(p => p.x), y = ps.map(p => p.y);
  const z = zaehlen(ps);
  assert.deepEqual(z, { konkordant: ANFASSEN_PAARE.konkordant, diskordant: ANFASSEN_PAARE.diskordant, bindungX: ANFASSEN_PAARE.bindungX, bindungY: ANFASSEN_PAARE.bindungY, bindungXY: 0 });
  const m = gammaTau(z), r3 = (v: number) => Math.round(v * 1000) / 1000;
  assert.equal(r3(m.gamma!), ANFASSEN_PAARE.gamma);
  assert.equal(r3(m.tau!), ANFASSEN_PAARE.tau);
  assert.equal(r3(gamma(x, y)), ANFASSEN_PAARE.gamma);
  assert.equal(r3(tauB(x, y)), ANFASSEN_PAARE.tau);
  // Kreuztabelle des Beispiels: das Zellen-Schema zählt dieselben 8 und 1 Paare
  const t = [1, 2, 3].map(i => [1, 2, 3, 4].map(j => ps.filter(p => p.x === i && p.y === j).length));
  const tp = tabellenPaare(t);
  assert.deepEqual([tp.konkordant, tp.diskordant, tp.alle], [8, 1, 15]);
  assert.deepEqual(unterhalb(t, 0, 0), { rechts: 4, links: 0 });
  // Grenzfälle: alle gleichauf, nichts bestimmbar; ganz gegenläufig
  assert.deepEqual(gammaTau(zaehlen(ps.map(p => ({ ...p, y: 2 })))), { gamma: null, tau: null });
  assert.equal(gammaTau(zaehlen([{ name: 'a', x: 1, y: 3 }, { name: 'b', x: 2, y: 2 }, { name: 'c', x: 3, y: 1 }])).gamma, -1);
});

test('Zum Anfassen A3: real table ep01 × zufriedenheit gives Gamma −0,544 and the pair shares', () => {
  const tp = tabellenPaare(EP01_ZUF.zellen);
  assert.equal(Math.round((tp.konkordant - tp.diskordant) / (tp.konkordant + tp.diskordant) * 10000) / 10000, A3.gamma);
  const pct = (v: number) => Math.round(v / tp.alle * 1000) / 10;
  assert.deepEqual([pct(tp.konkordant), pct(tp.diskordant), pct(tp.alle - tp.konkordant - tp.diskordant)], [EP01_ZUF.konkordant, EP01_ZUF.diskordant, EP01_ZUF.bindung]);
  assert.equal(Math.round(tp.tau * 1000) / 1000, EP01_ZUF.tauTabelle);
  // Mit gerundeten Anteilen ergibt die Gamma-Rechnung −0,543, darum zeigt die Stufe „≈ −0,54“
  assert.equal(Math.round((EP01_ZUF.konkordant - EP01_ZUF.diskordant) / (EP01_ZUF.konkordant + EP01_ZUF.diskordant) * 100) / 100, Math.round(A3.gamma * 100) / 100);
  assert.equal(EP01_ZUF.zeilen.length, EP01_ZUF.zellen.length);
  assert.equal(EP01_ZUF.spalten.length, EP01_ZUF.zellen[0].length);
});

test('Zum Anfassen A4: eight persons give r 0,693, ρ 0,738, means and sum of z-products', () => {
  const ps = ANFASSEN_WOLKE.personen, x = ps.map(p => p.x), y = ps.map(p => p.y);
  const r3 = (v: number) => Math.round(v * 1000) / 1000;
  assert.equal(r3(pearsonR(x, y)!), ANFASSEN_WOLKE.r);
  assert.equal(r3(spearmanRho(x, y)!), ANFASSEN_WOLKE.rho);
  assert.equal(r3(pearson(x, y)), ANFASSEN_WOLKE.r);
  assert.equal(r3(spearman(x, y)), ANFASSEN_WOLKE.rho);
  const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
  assert.equal(mean(x), ANFASSEN_WOLKE.mx);
  assert.equal(mean(y), ANFASSEN_WOLKE.my);
  const zx = zWerte(x), zy = zWerte(y), prod = zx.map((v, i) => v * zy[i]);
  assert.equal(Math.round(prod.reduce((a, b) => a + b, 0) * 100) / 100, ANFASSEN_WOLKE.summeZ);
  assert.equal(prod.filter(v => v > 0).length, ANFASSEN_WOLKE.plus);
  assert.equal(prod.filter(v => v < 0).length, ANFASSEN_WOLKE.minus);
  assert.deepEqual(raenge([3, 1, 3, 2]), [3.5, 1, 3.5, 2]);
  assert.equal(pearsonR([1, 2, 3], [5, 5, 5]), null);
  // Lehrbuch-Galerie: jede Wolke hat genau ihr r
  for (const r of [-0.9, -0.5, 0, 0.5, 0.9]) {
    const g = galerie(r, 30, 11);
    assert.ok(Math.abs(pearsonR(g.map(p => p.x), g.map(p => p.y))! - r) < 1e-9, String(r));
    assert.ok(g.every(p => p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1));
  }
});

test('predictions, hints, overview assignment, self-test and error help are complete', () => {
  assert.deepEqual(Object.values(PREDICTIONS).map(p => p.id), ['a1-tipp', 'a2-tipp', 'a3-tipp', 'a4-tipp']);
  for (const p of Object.values(PREDICTIONS)) assert.ok(p.options.length >= 3 && p.resolution, p.id);
  for (const [k, steps] of Object.entries(HINTS)) {
    assert.equal(steps.length, 3, k);
    for (const s of steps) assert.doesNotMatch(s, /<\/?code>|&gt;|&lt;/, k);
  }
  assert.match(HINTS.a1[2], /73,58/);
  assert.match(HINTS.a2[2], /0,478/);
  assert.match(HINTS.a3[2], /−0,544/);
  assert.match(HINTS.a4[2], /0,265/);
  assert.deepEqual(ASSIGN.map(a => MEASURE_OPTIONS[a.answer]), ['Cramér-V', 'Phi', 'Tau-b', 'Pearson-r', 'Spearman-ρ']);
  assert.equal(SELF_TEST.length, 5);
  assert.deepEqual(SELF_TEST.map(s => s.answer), [0, 0, 1, 1, 1]);
  for (const s of SELF_TEST) assert.ok(s.answer < s.options.length && s.why, s.question);
  assert.equal(ERROR_HELP.length, 8);
});

test('texts: no „(fiktiv)“, no middle dot next to numbers', () => {
  const texts = JSON.stringify([QUESTIONS, THINK, HINTS, PREDICTIONS, ASSIGN, SELF_TEST, ERROR_HELP]);
  assert.doesNotMatch(texts, /fiktiv/i);
  assert.doesNotMatch(texts, /·/);
});

test('take-away script: all templates in the planned order, marks with their example value, ideas at the end', () => {
  assert.match(SCRIPT, /^# Sitzung 6: Gewichtung und Zusammenhang\n/);
  assert.doesNotMatch(SCRIPT, /⟦|⟧/);
  let at = -1;
  for (const k of [...SCRIPT_PARTS, ...SCRIPT_IDEAS]) {
    const i = SCRIPT.indexOf(parseMarks(TEMPLATES[k].code).code.replace(/\n+$/, ''));
    assert.ok(i > at, k);
    at = i;
  }
  assert.ok(SCRIPT.indexOf('# ---- Ideen zum Weiterdenken ----') < SCRIPT.indexOf(TEMPLATES.frei_a1.code.split('\n')[0]));
  assert.match(SCRIPT, /# Für den Westen: in beiden filter\(\)-Zeilen 2 durch 1 ersetzen/);
  assert.match(SCRIPT, /# Für den Osten: 1 durch 2 ersetzen/);
  assert.equal(SCRIPT.match(/read_spss\(/g)?.length, 1);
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

/* ---------- Kursplan (26.11.2026): Kern A1 bis A3 und Übungen im Lernpfad ---------- */

test('Kursplan: Lernpfad-Vorlagen laufen für sich, bestehen die Stilprüfung und bauen ihre Variablen selbst', () => {
  assert.deepEqual(Object.keys(TEMPLATES_KURSPLAN), ['a2d', 'a4d']);
  for (const [key, t] of Object.entries(TEMPLATES_KURSPLAN)) {
    assert.ok(!(key in TEMPLATES), key);
    assert.deepEqual(rStyleProblems(parseMarks(t.code).code), [], key);
    assert.deepEqual(parseMarks(t.code).marks, [], key);
    assert.doesNotMatch(t.code, /\|>|ifelse|!\s*is\.na/, key);
  }
  assert.match(TEMPLATES_KURSPLAN.a2d.code, /zufrieden = rec\(ps03[^\n]*\n[\s\S]*chi_square\(pv01, zufrieden, weights = wghtpew\)/);
  assert.match(TEMPLATES_KURSPLAN.a4d.code, /zufriedenheit = rec\(ps03, rules = "rev"\)[\s\S]*pearson_cor\(zufriedenheit, ls01, weights = wghtpew\)/);
  // Pearson-r zuerst: die drei Maße für geordnete Kategorien stehen erst danach (Gegenlesung Nr. 4: a4o in a4d gefaltet).
  assert.doesNotMatch(TEMPLATES_KURSPLAN.a4d.code.split('pearson_cor(')[0], /spearman|kendall|gamma/);
  assert.equal((TEMPLATES_KURSPLAN.a4d.code.match(/rec\(ps03, rules = "rev"\)/g) || []).length, 1);
  // Funktionen im Kern (27.11.2026): zweiter Weg zu V, das echte Streudiagramm, drei Maße für geordnete Kategorien zum Vergleich.
  assert.match(TEMPLATES_KURSPLAN.a2d.code, /chi_square\(pv01, zufrieden, weights = wghtpew\)[\s\S]*cramers_v\(pv01, zufrieden, weights = wghtpew\)/);
  assert.match(TEMPLATES_KURSPLAN.a4d.code, /drop_na\(ls01, zufriedenheit\) %>%\n  ggplot\(aes\(x = ls01, y = zufriedenheit\)\) \+\n  geom_jitter\(alpha = 0\.2\)[\s\S]*pearson_cor/);
  assert.match(TEMPLATES_KURSPLAN.a4d.code, /pearson_cor\(zufriedenheit, ls01, weights = wghtpew\)[\s\S]*spearman_rho\(zufriedenheit, ls01\)[\s\S]*kendall_tau\(zufriedenheit, ls01, weights = wghtpew\)[\s\S]*goodman_gamma\(zufriedenheit, ls01, weights = wghtpew\)/);
});

test('Kursplan: Kern mit 6 Fragen, alle Ids vorhanden; a2-sig deutet p richtig', () => {
  const alle = [...Object.values(QUESTIONS).flat(), ...FRAGEN_KURSPLAN.a2];
  const ids = Object.values(KERN_FRAGEN).flat();
  assert.equal(ids.length, 6);
  assert.ok(!ids.includes('a1-ungewichtet') && !ids.includes('a4-staerke'));
  for (const id of ids) assert.ok(alle.some(q => q.id === id), id);
  assert.equal(new Set(alle.map(q => q.id)).size, alle.length);
  const sig = FRAGEN_KURSPLAN.a2[0];
  assert.equal(judge(sig, 'a'), 'right');
  for (const v of ['b', 'c']) assert.equal(judge(sig, v), 'wrong', v);
  assert.ok(sig.label && sig.right && sig.hint && sig.short);
  assert.doesNotMatch(sig.right + sig.hint, /Zufall ist|ist Zufall/);
});

test('Kursplan A1: Gewicht 0,526 und 1,223 aus den Anteilen; Regler-Start außerhalb der Toleranz; Beispiel 53,6 und 56,6', () => {
  const G = ANFASSEN_GEWICHT;
  assert.equal(Math.round(G.ostDeutschland / G.ostStichprobe * 1000) / 1000, G.gewichtOst);
  assert.equal(Math.round((100 - G.ostDeutschland) / (100 - G.ostStichprobe) * 1000) / 1000, G.gewichtWest);
  assert.ok(Math.abs(G.regler.start - G.gewichtOst) > G.toleranz);
  // Mit dem richtigen Gewicht ist der Osten unter den Befragten so breit wie in Deutschland (Westen gleicht aus, alle zusammen 100).
  assert.equal(Math.round(G.ostStichprobe * G.gewichtOst * 10) / 10, Math.round(G.ostDeutschland * 10) / 10);
  // Toleranz: von 0,49 bis 0,56 liegt der Osten zwischen 15,7 und 18,0 von 100.
  const r1 = (x: number) => Math.round(x * 10) / 10;
  assert.deepEqual([0.49, 0.56].map(w => r1(G.ostStichprobe * w)), [15.7, 17.9]);
  const B = G.beispiel;
  assert.equal(r1(G.ostStichprobe / 100 * B.ost + (1 - G.ostStichprobe / 100) * B.west), B.ohne);
  assert.equal(r1(G.ostDeutschland / 100 * B.ost + (1 - G.ostDeutschland / 100) * B.west), B.mit);
  // gerundete Anteile im Text (0,32/0,68 und 0,17/0,83) ergeben dieselben Zahlen
  assert.equal(r1(0.32 * B.ost + 0.68 * B.west), B.ohne);
  assert.equal(r1(0.17 * B.ost + 0.83 * B.west), B.mit);
});

test('Kursplan A2: erwartete Häufigkeiten, Chi-Quadrat 18,95, V 0,435; größter Abstand nur in der Spalte „keine“', () => {
  const A = ANFASSEN_ABSTAND, t = A.beobachtet, r = erwartet(t), c = chiQuadrat(t);
  assert.deepEqual(r.zeilen, [80, 20]);
  assert.deepEqual(r.spalten, [29, 28, 43]);
  assert.equal(r.n, 100);
  assert.equal(r.spalten[2], A.anteilKeine);
  assert.deepEqual(r.e.flat().map(v => Math.round(v * 10) / 10), [23.2, 22.4, 34.4, 5.8, 5.6, 8.6]);
  assert.equal(Math.round(c.chi2 * 100) / 100, A.chi2);
  assert.equal(Math.round(c.v * 1000) / 1000, A.v);
  assert.equal(Math.round(c.beitrag[1][2] * 10) / 10, 8.2);
  // größter Abstand: beide Zellen der Spalte „keine“ (± 8,4), keine andere Spalte erreicht ihn
  const gap = t.map((z, i) => z.map((o, j) => Math.abs(o - r.e[i][j])));
  const max = Math.max(...gap.flat());
  assert.equal(Math.round(max * 10) / 10, 8.4);
  const maxZellen = gap.flatMap((z, i) => z.map((g, j) => [g, i, j] as const)).filter(([g]) => Math.abs(g - max) < 1e-9).map(([, i, j]) => `${i}${j}`);
  assert.deepEqual(maxZellen, ['02', '12']);
  // Startanteile (keine Konfession) der Regler: 33 und 85 von 100; beide außerhalb der Toleranz um 43
  assert.deepEqual(t.map((z, i) => Math.round(100 * z[2] / r.zeilen[i])), [33, 85]);
  // doppelt so viele Befragte, gleiche Anteile: Chi-Quadrat verdoppelt sich, V bleibt
  const d = chiQuadrat(t.map(z => z.map(x => 2 * x)));
  assert.equal(Math.round(d.chi2 * 100) / 100, Math.round(2 * c.chi2 * 100) / 100);
  assert.equal(Math.round(d.v * 1000) / 1000, A.v);
});

/* ---------- Kern A2, Teile 3 bis 8 (29.11.2026): Prototyp „Von Chi-Quadrat zu Cramér-V“, Teil 4 = Variante A ---------- */
const r2 = (x: number) => Math.round(x * 100) / 100;

test('A2 Teil 3: Tabelle B (2.000 Befragte) hat das größere Chi-Quadrat, A den größeren Abstand; A mal 10 und mal 20', () => {
  const A = ANFASSEN_ABSTAND, b = A.tabelleB, rb = erwartet(b), cb = chiQuadrat(b), ra = erwartet(A.beobachtet);
  assert.deepEqual([rb.zeilen, rb.spalten, rb.n], [[1600, 400], [650, 630, 720], 2000]);
  assert.equal(r2(cb.chi2), A.chi2B);
  assert.equal(Math.round(cb.v * 1000) / 1000, A.vB);
  assert.ok(cb.chi2 > 2 * A.chi2, 'mehr als doppelt so groß (Option b)');
  // Zeilenprozente „keine“ und Abstand in Prozentpunkten (Text und Satz von Teil 3)
  assert.deepEqual(A.beobachtet.map((z, i) => 100 * z[2] / ra.zeilen[i]), A.keineA);
  assert.deepEqual(b.map((z, i) => 100 * z[2] / rb.zeilen[i]), A.keineB);
  assert.equal(A.keineA[1] - A.keineA[0], A.abstandA);
  assert.equal(A.keineB[1] - A.keineB[0], A.abstandB);
  // alle Zeilenprozente, die die Tabellen zeigen, haben höchstens eine Nachkommastelle
  for (const [t, rr] of [[A.beobachtet, ra], [b, rb]] as const) for (const [i, z] of t.entries()) for (const o of z) {
    const p = 100 * o / rr.zeilen[i]; assert.ok(Math.abs(p * 10 - Math.round(p * 10)) < 1e-9, String(p));
  }
  // dieselbe Tabelle A mit 10- und 20-mal so vielen Befragten: gleiche Anteile, Chi-Quadrat 10- und 20-mal so groß, V gleich
  for (const m of A.mal) {
    const c = chiQuadrat(A.beobachtet.map(z => z.map(x => m.faktor * x)));
    assert.equal(r2(c.chi2), m.chi2, String(m.faktor));
    assert.equal(Math.round(c.v * 1000) / 1000, A.v);
  }
  assert.deepEqual(A.mal.map(m => m.faktor), [1, 10, 20]);
  // Auswahl: richtig ist A, jede falsche Wahl hat ihre eigene Rückmeldung
  assert.equal(ANFASSEN_STAERKER.richtig, 'a');
  assert.deepEqual(Object.keys(ANFASSEN_STAERKER.falsch).sort(), ANFASSEN_STAERKER.optionen.map(([k]) => k).filter(k => k !== 'a').sort());
  assert.notEqual(ANFASSEN_STAERKER.falsch.b, ANFASSEN_STAERKER.falsch.gleich);
});

test('A2 Teil 4 und 5: Regler halten die Zeilensummen; Höchstwert n bei zwei Gruppen, 2 × n bei drei; Start darunter', () => {
  const H = ANFASSEN_ABSTAND.hoechst;
  for (const g of [H.zwei, H.drei]) {
    const n = g.summen.reduce((a, b) => a + b, 0);
    assert.equal(n, 100);
    assert.deepEqual(erwartet(g.start).zeilen, g.summen);
    assert.deepEqual(erwartet(g.extrem).zeilen, g.summen);
    const k = Math.min(g.zeilen.length, 3);
    assert.equal(g.chi2, n * (k - 1));
    assert.equal(r2(chiQuadrat(g.extrem).chi2), g.chi2);
    assert.equal(r2(chiQuadrat(g.extrem).v), 1);
  }
  assert.deepEqual(H.zwei.start, ANFASSEN_ABSTAND.beobachtet);
  assert.ok(chiQuadrat(H.zwei.start).chi2 < H.zweiAb && chiQuadrat(H.drei.start).chi2 < H.mehrAls);
  assert.ok(H.zweiAb < H.zwei.chi2 && H.dreiAb < H.drei.chi2);
  // Mit ganzen Zahlen kommt nur der Höchstwert über die Schwelle: alle Tabellen mit zwei Gruppen durchprobieren
  let ueber2 = 0, max2 = 0;
  for (let a = 0; a <= 80; a++) for (let b = 0; a + b <= 80; b++) for (let c = 0; c <= 20; c++) for (let d = 0; c + d <= 20; d++) {
    const x = chiQuadrat([[a, b, 80 - a - b], [c, d, 20 - c - d]]).chi2;
    if (Number.isFinite(x)) { max2 = Math.max(max2, x); if (x >= H.zweiAb) ueber2++; }
  }
  assert.ok(Math.abs(max2 - 100) < 1e-9, String(max2));
  assert.ok(ueber2 > 0);
  // Die Regler: Zeilensumme bleibt, „keine“ ist der Rest, der andere Regler weicht aus, nichts wird negativ
  let t = H.zwei.start;
  t = verteile(t, 0, 0, 70, 80); assert.deepEqual(t[0], [70, 10, 0]);
  t = verteile(t, 0, 1, 40, 80); assert.deepEqual(t[0], [40, 40, 0]);
  t = verteile(t, 1, 0, 0, 20); t = verteile(t, 1, 1, 0, 20); assert.deepEqual(t, H.zwei.extrem);
  assert.equal(chiQuadrat(t).chi2, 100);
  let u = H.drei.start;
  u = verteile(u, 0, 0, 30, 30); u = verteile(u, 1, 1, 30, 30); u = verteile(u, 2, 0, 0, 40); u = verteile(u, 2, 1, 0, 40);
  assert.deepEqual(u, H.drei.extrem);
  // ein Zwischenstand über 100, aber unter 200: Rückmeldung „schon über 100“
  const zwischen = [[30, 0, 0], [0, 30, 0], [0, 20, 20]];
  const cz = chiQuadrat(zwischen).chi2;
  assert.ok(cz > H.mehrAls && cz < H.dreiAb, String(cz));
});

test('A2 Teil 6 bis 8: Cramér-V zum Einsetzen für A (0,44) und B (0,15), Rechenweg und Einordnung', () => {
  const A = ANFASSEN_ABSTAND, F = A.formel;
  for (const [f, t] of [[F.a, A.beobachtet], [F.b, A.tabelleB]] as const) {
    const r = erwartet(t), c = chiQuadrat(t);
    assert.equal(f.n, r.n);
    assert.equal(f.k, Math.min(t.length, t[0].length));
    assert.equal(r2(c.chi2), f.chi2);
    assert.equal(Math.round(f.chi2 / (f.n * (f.k - 1)) * 1e4) / 1e4, f.anteil);
    assert.equal(r2(Math.sqrt(f.anteil)), f.v);
    assert.equal(r2(c.v), f.v);
    assert.equal(r2(Math.sqrt(f.chi2 / (f.n * (f.k - 1)))), f.v);
  }
  assert.equal(F.a.chi2, A.chi2);
  assert.equal(F.b.chi2, A.chi2B);
  // Die Zahl für k (2) und die für n stehen nicht zugleich als Zelle in der Tabelle (sonst wäre eine Zelle zweideutig)
  assert.ok(!A.beobachtet.flat().includes(2) && !A.tabelleB.flat().includes(2));
  // Faustregel: B schwach (0,1 bis 0,3), A mittel (0,3 bis 0,5)
  assert.ok(A.vB >= 0.1 && A.vB < 0.3 && A.v >= 0.3 && A.v < 0.5);
  assert.equal(ANFASSEN_EINORDNEN.richtig, 'schwach');
  assert.ok(ANFASSEN_EINORDNEN.optionen.some(([k]) => k === 'schwach'));
});

test('Kursplan A3: Plus-Felder A, C, F, G, H; eine Person verschoben kann r unter 0,5 drücken; der Bogen hat r = 0', () => {
  const W = ANFASSEN_WOLKE.personen;
  const plus = W.filter(p => (p.x - ANFASSEN_WOLKE.mx) * (p.y - ANFASSEN_WOLKE.my) > 0).map(p => p.name);
  assert.deepEqual(plus, ['A', 'C', 'F', 'G', 'H']);
  assert.equal(plus.length, ANFASSEN_WOLKE.plus);
  const r0 = pearsonR(W.map(p => p.x), W.map(p => p.y))!;
  assert.ok(r0 > ANFASSEN_WOLKE_KLEINER);
  // A ganz nach oben (22 Jahre, 80 Minuten), wie in „Zeig es mir“
  const mitA = W.map(p => (p.name === 'A' ? { ...p, y: 80 } : p));
  assert.ok(pearsonR(mitA.map(p => p.x), mitA.map(p => p.y))! <= ANFASSEN_WOLKE_KLEINER);
  const bogen = Array.from({ length: 21 }, (_, i) => ({ x: i / 20, y: 1 - 4 * (i / 20 - 0.5) ** 2 }));
  assert.ok(Math.abs(pearsonR(bogen.map(p => p.x), bogen.map(p => p.y))!) < 1e-9);
});

test('Pearson-r-Weg A3 Teil 2 bis 5: Abweichungen, z-Werte, Rechtecke, Summen, r; Toleranzen mit den Reglern erreichbar', () => {
  const P = ANFASSEN_PEARSON, ps = ANFASSEN_WOLKE.personen, x = ps.map(p => p.x), y = ps.map(p => p.y);
  const r2 = (v: number) => Math.round(v * 100) / 100, n = ps.length;
  const mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n;
  const sd = (v: number[], m: number) => Math.sqrt(v.reduce((a, w) => a + (w - m) ** 2, 0) / (v.length - 1));
  // Standardabweichungen mit n − 1, auf fünf Stellen; gezeigt mit einer Stelle (16,5 und 12,3)
  assert.equal(Math.round(sd(x, mx) * 1e5) / 1e5, P.sd.alter);
  assert.equal(Math.round(sd(y, my) * 1e5) / 1e5, P.sd.minuten);
  assert.equal(Math.round(P.sd.alter * 10) / 10, 16.5);
  assert.equal(Math.round(P.sd.minuten * 10) / 10, 12.3);
  // Teil 2: F = 55 Jahre, 45 Minuten; Abweichungen 10 und 16,625 (gezeigt 16,6)
  const F = ps.find(p => p.name === P.person)!;
  assert.deepEqual([F.x, F.y], [55, 45]);
  assert.equal(F.x - mx, P.abweichung.alter);
  assert.equal(F.y - my, P.abweichung.minuten);
  assert.equal(Math.round((F.y - 28.4) * 10) / 10, 16.6); // Rechenweg mit dem gerundeten Mittelwert 28,4
  // Teil 3: in Standardabweichungen 0,6057 und 1,3524 (gezeigt 0,61 und 1,35)
  const zx = zWerte(x), zy = zWerte(y), i = ps.indexOf(F);
  assert.equal(Math.round(zx[i] * 1e4) / 1e4, P.inSd.alter);
  assert.equal(Math.round(zy[i] * 1e4) / 1e4, P.inSd.minuten);
  assert.deepEqual([r2(zx[i]), r2(zy[i])], P.inSd.gerundet);
  // Rechenweg mit den gezeigten Zahlen: 10 ÷ 16,5 ≈ 0,61 und 16,6 ÷ 12,3 ≈ 1,35
  assert.equal(r2(10 / 16.5), 0.61);
  assert.equal(r2(16.6 / 12.3), 1.35);
  // Mit den Reglern (Schritt 1 Jahr / 0,1 Minuten; 0,05 Standardabweichungen) ist ein richtiger Wert erreichbar, die Nachbarn des Bands nicht zu breit.
  const raster = (von: number, bis: number, schritt: number) => Array.from({ length: Math.round((bis - von) / schritt) + 1 }, (_, k) => Math.round((von + k * schritt) * 100) / 100);
  const ok = (werte: number[], soll: number, tol: number) => werte.filter(v => Math.abs(v - soll) <= tol);
  assert.deepEqual(ok(raster(P.abweichung.von, P.abweichung.bis, P.abweichung.schrittAlter), P.abweichung.alter, P.abweichung.toleranz), [9, 10, 11]);
  assert.equal(ok(raster(P.abweichung.von, P.abweichung.bis, P.abweichung.schrittMinuten), P.abweichung.minuten, P.abweichung.toleranz).length, 20);
  assert.deepEqual(ok(raster(P.inSd.von, P.inSd.bis, P.inSd.schritt), P.inSd.alter, P.inSd.toleranz), [0.55, 0.6, 0.65]);
  assert.deepEqual(ok(raster(P.inSd.von, P.inSd.bis, P.inSd.schritt), P.inSd.minuten, P.inSd.toleranz), [1.3, 1.35, 1.4]);
  // Wer F im Bild trifft, landet im Toleranzbereich: genau 10 / 16,6 bzw. 0,6 / 1,35 nach dem Raster
  assert.ok(Math.abs(Math.round((P.abweichung.minuten) * 10) / 10 - P.abweichung.minuten) <= P.abweichung.toleranz);
  // Teil 4 und 5: z-Werte je Person gerundet; jedes Rechteck ist das Produkt der gezeigten (gerundeten) z-Werte, so wie die
  // Live-Rechnung es zeigt („(−1,39) × (−1,49) ≈ 2,07“). Vom genauen Produkt weicht es um weniger als 0,015 ab (A: genau 2,082).
  for (const [k, p] of ps.entries()) {
    const [a, m, re] = P.z[p.name];
    assert.deepEqual([r2(zx[k]), r2(zy[k])], [a, m], p.name);
    assert.equal(r2(a * m), re, `${p.name} aus gerundeten z-Werten`);
    assert.ok(Math.abs(zx[k] * zy[k] - re) < 0.015, `${p.name} nahe am genauen Produkt`);
    assert.equal(re > 0, (p.x - mx) * (p.y - my) > 0, `${p.name} Feld`);
  }
  assert.equal(P.rechteckF, P.z.F[2]);
  assert.equal(r2(P.inSd.gerundet[0] * P.inSd.gerundet[1]), P.rechteckF);
  const re = ps.map(p => P.z[p.name][2]), exakt = zx.map((v, k) => v * zy[k]);
  assert.equal(r2(exakt.reduce((a, b) => a + b, 0)), P.summe);
  assert.equal(r2(re.reduce((a, b) => a + b, 0)), P.summe);
  assert.equal(r2(re.filter(v => v > 0).reduce((a, b) => a + b, 0)), P.summePlus);
  assert.equal(r2(re.filter(v => v < 0).reduce((a, b) => a + b, 0)), P.summeMinus);
  assert.equal(r2(P.summePlus + P.summeMinus), P.summe);
  assert.equal(re.filter(v => v > 0).length, P.plusFelder);
  assert.equal(P.n, n);
  assert.equal(r2(P.summe / (P.n - 1)), P.r);
  assert.equal(r2(exakt.reduce((a, b) => a + b, 0) / (n - 1)), r2(pearsonR(x, y)!));
  assert.equal(P.r, r2(ANFASSEN_WOLKE.r));
  // Teil 4 (neue Fassung): die Tabelle von F mit Wert, Mittelwert, Abweichung und Standardabweichung je Merkmal, so wie sie dasteht
  const Q = P.quellenF;
  assert.deepEqual([Q.alter.wert, Q.minuten.wert], [F.x, F.y]);
  assert.deepEqual([Q.alter.mittel, Q.minuten.mittel], [mx, Math.round(my * 10) / 10]);
  assert.deepEqual([Q.alter.abweichung, Q.minuten.abweichung], [P.abweichung.alter, Math.round(P.abweichung.minuten * 10) / 10]);
  assert.deepEqual([Q.alter.sd, Q.minuten.sd], [Math.round(P.sd.alter * 10) / 10, Math.round(P.sd.minuten * 10) / 10]);
  assert.equal(Q.alter.abweichung, Q.alter.wert - Q.alter.mittel);
  assert.equal(Math.round((Q.minuten.wert - Q.minuten.mittel) * 10) / 10, Q.minuten.abweichung);
  // Die richtigen Plätze (Abweichung oben, SD unten) ergeben die gezeigten z-Werte und das Rechteck von F
  assert.deepEqual([r2(Q.alter.abweichung / Q.alter.sd), r2(Q.minuten.abweichung / Q.minuten.sd)], P.inSd.gerundet);
  assert.equal(r2(r2(Q.alter.abweichung / Q.alter.sd) * r2(Q.minuten.abweichung / Q.minuten.sd)), P.rechteckF);
  // Nur zwei Zahlen der Tabelle stimmen überein (Alter, Mittelwert 45 und Minuten, Wert von F 45); der Baustein unterscheidet sie
  // für den Tipp über eine Kennung (MINUTEN_F). Sonst ist jede Zahl eindeutig.
  const q4 = [Q.alter.wert, Q.alter.mittel, Q.alter.abweichung, Q.alter.sd, Q.minuten.mittel, Q.minuten.abweichung, Q.minuten.sd];
  assert.equal(new Set(q4).size, q4.length);
  assert.equal(Q.minuten.wert, Q.alter.mittel);
  const q5 = [P.summePlus, P.summeMinus, P.summe, P.plusFelder, P.n];
  assert.equal(new Set(q5).size, q5.length);
  // Teil 5, n − 1: Rechnet man überall mit n (Standardabweichungen und Teiler), kommt genau dasselbe r heraus.
  const sdN = (v: number[], m: number) => Math.sqrt(v.reduce((a, w) => a + (w - m) ** 2, 0) / v.length);
  const mitN = x.reduce((a, xv, k) => a + (xv - mx) / sdN(x, mx) * (y[k] - my) / sdN(y, my), 0) / n;
  assert.ok(Math.abs(mitN - pearsonR(x, y)!) < 1e-12);
  // Teil 5, zweite Lesart: r Standardabweichungen der Minuten sind „gut 8 Minuten“
  assert.equal(Math.round(pearsonR(x, y)! * P.sd.minuten * 100) / 100, P.lesartMinuten);
  assert.ok(P.lesartMinuten > 8 && P.lesartMinuten < 9);
  // Der Bausteins-Quelltext prüft gegen diese Konstanten, nicht gegen eigene Zahlen
  const src = readFileSync(new URL('../../../lernpfad/kapitel/k06/bausteine.tsx', import.meta.url), 'utf8');
  assert.match(src, /pfeilFehler\(ab, \{ x: A\.alter, y: A\.minuten \}, A\.toleranz\)/);
  // Seit der neuen Fassung wird im Bild nichts mehr gezogen (Pfeile nur über Regler mit − und +)
  assert.doesNotMatch(src, /ziehe=\{/);
  assert.doesNotMatch(src, /k6-zieh-bild/);
  // Neue Fassung: Kein Text in K06 verspricht mehr, Sitzung 7 zeige, wie die Standardabweichung gerechnet wird oder warum n − 1
  // (die 16,5 ist die Spalte SD von describe(); n − 1 ist für r „nur Buchführung“). Auch keine Freiheitsgrade in Aufgabe 3.
  for (const datei of ['bausteine.tsx', 'inhalt.tsx', 'kapitel.js', 'mitnehmen.tsx', 'meta.json']) {
    const t = readFileSync(new URL(`../../../lernpfad/kapitel/k06/${datei}`, import.meta.url), 'utf8');
    assert.doesNotMatch(t, /(ausrechnet|rechnet)[^.]{0,40}Sitzung 7|Sitzung 7 mit den Freiheitsgraden|n − 1[^.]{0,60}Sitzung 7/, datei);
  }
  assert.match(src, /Spalte SD von `\}<code>describe\(\)<\/code>/);
  assert.match(src, /nur Buchführung/);
  assert.match(src, /pfeilFehler\(sd, \{ x: S\.alter, y: S\.minuten \}, S\.toleranz\)/);
  assert.doesNotMatch(src, /\(fiktiv\)/);
});

test('Kursplan: Selbsttest im Lernpfad ohne Zahlen aus Übung 4, mit einer Frage zu p und V', () => {
  assert.equal(SELF_TEST_LERNPFAD.length, SELF_TEST.length);
  const t = JSON.stringify(SELF_TEST_LERNPFAD);
  assert.doesNotMatch(t, /58,45|58,56|Tau-b = −0,32/);
  const q = SELF_TEST_LERNPFAD[3];
  assert.match(q.question, /p < 0,001 und V = 0,08/);
  assert.equal(q.answer, 0);
  for (const s of SELF_TEST_LERNPFAD) assert.ok(s.answer >= 0 && s.answer < s.options.length && s.why);
});

test('Endprüfung Kursplan: keine Frage, keine Rückmeldung, keine Hilfe und kein Seitentext des Lernpfads nennt die Antwort einer anderen Frage', () => {
  // Gemeinsame Prüfung aus src/tasks/kit/antwortLecks.ts, alles im Wortlaut des Lernpfads (kapitel.js ausgewertet, Kern und Übungen).
  const S = lernpfadSeite('k06', INHALT);
  // „mittel“ ist eine Stufe der Faustregel; sie steht in jeder Beschreibung der Faustregel. Als Leck zählt sie nur zusammen mit dem Maß.
  const STUFE: Record<string, string[]> = {
    'a2-staerke': ['V ist mittel', 'Cramér-V ist mittel', 'V = 0,478 ist mittel'],
    'a3-staerke': ['Tau-b ist mittel', 'nach Tau-b mittel'],
  };
  const antwort = (x: Parameters<typeof antwortTokens>[0]) => STUFE[x.id] ?? antwortTokens(x);
  // Seit 29.11.2026 auch die Teile zum Anfassen von Aufgabe 2 (Auswahl, Rückmeldungen) und der ganze Quelltext von bausteine.tsx
  // (K06 hat bausteine.tsx statt anfassen.tsx, das lernpfadSeite liest), ohne Kommentare und ohne SVG-Maße. Ohne die Zeile mit
  // Gamma aus Übung 3, Teil 2: Sie steht hinter der Sperre (useAufdecken(QUESTIONS.a3)) und nennt Gamma erst nach den Fragen von Übung 1.
  const anfassen: [string, string][] = [
    ['A2 Teil 3, Frage', ANFASSEN_STAERKER.frage], ...ANFASSEN_STAERKER.optionen.map(([k, t]) => [`A2 Teil 3, Option ${k}`, t] as [string, string]),
    ...Object.entries(ANFASSEN_STAERKER.falsch).map(([k, t]) => [`A2 Teil 3, Rückmeldung ${k}`, t] as [string, string]),
    ['Übung 7 Teil 2, Frage', ANFASSEN_EINORDNEN.frage], ...ANFASSEN_EINORDNEN.optionen.map(([k, t]) => [`Übung 7 Teil 2, Option ${k}`, t] as [string, string]),
    ['Übung 7 Teil 2, Rückmeldung', ANFASSEN_EINORDNEN.falsch],
    ['bausteine.tsx', readFileSync(new URL('../../../lernpfad/kapitel/k06/bausteine.tsx', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/(^|\s)\/\/.*$/gm, '$1').replace(/\b(r|cx|cy|x|y|width|height)=\{[\d.]+\}/g, '').replace(/^.*Ein Gamma von −0,54.*$/m, '')],
  ];
  const immer: [string, string][] = [...Object.entries(S.hilfen).map(([k, h]) => [`Hilfe Stufe 1 ${k}`, h[0]] as [string, string]), ...S.texte, ...anfassen];
  assert.deepEqual(antwortLecks({ fragen: S.fragen, texte: frageTexte, antwort, immer }), []);
  // Hilfe Stufe 2 und 3 ist zugeklappt, aber jederzeit offen: Sie darf nur Antworten ihrer eigenen Aufgabe nennen.
  const fremd: string[] = [];
  for (const [k, h] of Object.entries(S.hilfen)) for (const x of S.fragen.filter(f => f.aufgabe !== k)) for (const tok of antwort(x)) {
    for (const [i, t] of h.entries()) if (i > 0 && nennt(t, tok)) fremd.push(`Hilfe ${k} Stufe ${i + 1} nennt ${x.id}: ${tok}`);
  }
  assert.deepEqual(fremd, []);
  assert.ok(S.fragen.length >= 20 && S.texte.length > 300, `${S.fragen.length} Fragen, ${S.texte.length} Texte`);
  // Gegenprobe: Im Wortlaut der Atlas-Seite nennt die Rückmeldung zu a4-dritt die Antworten von a4-west und a4-ost.
  const atlas = antwortLecks({ fragen: QUESTIONS.a4, texte: frageTexte, antwort });
  assert.ok(atlas.some(l => l.startsWith('a4-dritt right nennt die Antwort von a4-west')), 'Gegenprobe');
});

test('Aufgaben-Abgleich: Übung 2 und 5 beginnen mit „Erst festlegen“ (Schritte u2-p, u5-p statt der alten a4-p, a2-p), eigene Ids, Auflösung ohne Zahlen', () => {
  const F = INHALT.FESTLEGUNG_LERNPFAD;
  assert.deepEqual(Object.keys(F), ['u2', 'u5']);
  const alteIds = Object.values(INHALT.PREDICTIONS).map(p => p.id);
  for (const [k, p] of Object.entries(F)) {
    assert.ok(!alteIds.includes(p.id), k);
    assert.ok(p.options.length >= 3 && p.prompt && p.resolution, k);
    assert.doesNotMatch(p.resolution, /\d/, k);
  }
  // Übung 5: Die Auflösung nennt die AfD als Partei mit den wenigsten Zufriedenen; das folgt aus den Zeilenprozenten der Hilfe Stufe 3.
  assert.ok(F.u5.options.includes('AfD') && /AfD/.test(F.u5.resolution));
  const js = readFileSync(new URL('../../../lernpfad/kapitel/k06/kapitel.js', import.meta.url), 'utf8');
  assert.match(js, /\{ id: 'u2'[\s\S]*?schritte: \[\n      \{ id: 'u2-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: vorL\('u2'\)/);
  assert.match(js, /\{ id: 'u5'[\s\S]*?schritte: \[\n      \{ id: 'u5-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: vorL\('u5'\)/);
  assert.match(js, /u2: \{ 1: 2, 2: 3, 3: 4 \}, u5: \{ 1: 2, 2: 3 \}/);
  // Die alten Schritt-Ids gehören zu den alten Festlegungen (alter Haken ohne Wahl), darum nicht mehr im Lernpfad.
  assert.doesNotMatch(js, /id: 'a[24]-p'/);
});

/* ---------- Übung 6: Wiederholung „Sitzung 1 bis 6 verknüpfen“ (28.11.2026, .superpowers/sdd/klausurnah/auftrag.md) ---------- */

test('Wiederholung Übung 6: am Ende, drei Fragenschritte ohne Code, 8 bis 12 Fragen, Ziele stimmen, Rückmeldung mit Sitzung', async () => {
  const W = INHALT.FRAGEN_WIEDERHOLUNG;
  const S = lernpfadSeite('k06', INHALT);
  const u6 = S.fragen.filter(q => q.aufgabe === 'u6');
  assert.deepEqual(u6.map(q => q.id), Object.values(W).flat().map(q => q.id));
  assert.ok(u6.length >= 8 && u6.length <= 12, `${u6.length} Fragen`);
  for (const [k, qs] of Object.entries(W)) assert.ok(qs.length >= 3 && qs.length <= 5, k);
  // eigene Ids, keine Kollision mit anderen Fragen, Festlegungen oder Schritten des Kapitels
  const andere = S.fragen.filter(q => q.aufgabe !== 'u6').map(q => q.id);
  for (const q of u6) assert.ok(!andere.includes(q.id) && q.id.startsWith('u6-'), q.id);
  // Jede Auswahlfrage hat ihr Ziel unter den Optionen und für jede falsche Option eine eigene Rückmeldung; jede Rückmeldung nennt eine Sitzung.
  for (const q of Object.values(W).flat()) {
    assert.ok(q.label && q.right && q.hint && q.short, q.id);
    if (q.kind === 'choice') {
      assert.ok(q.options.some(o => o.value === q.target), q.id);
      assert.deepEqual(Object.keys(q.wrongByOption ?? {}).sort(), q.options.map(o => o.value).filter(v => v !== q.target).sort(), q.id);
      for (const o of q.options) assert.equal(judge(q, o.value), o.value === q.target ? 'right' : 'wrong', `${q.id} ${o.value}`);
    }
    assert.match(q.right, /Sitzung \d|hier|Überblick/, q.id);
    assert.doesNotMatch(JSON.stringify(q), /Klausur|fiktiv|·|⟦/, q.id);
  }
  // Die eine Zahlenfrage: Abstand von Raw % und Valid % der Union aus Sitzung 3 (dort a2c und a2d), Prozent statt Prozentpunkte abgefangen.
  const { QUESTIONS: Q3 } = await import('../s03/content');
  const raw = Q3.a2.find(q => q.id === 'a2c')!.target as number, valid = Q3.a2.find(q => q.id === 'a2d')!.target as number;
  const pp = W['u6-1'].find(q => q.id === 'u6-pp')!;
  assert.ok(pp.kind === 'number' && Math.abs(pp.target - Math.round((valid - raw) * 100) / 100) < 1e-9);
  assert.ok(pp.label.includes('18,83') && pp.label.includes('24,8'));
  assert.equal(Math.round((valid / raw - 1) * 1000) / 10, 31.7);
  for (const v of ['5,97', '6', '5.97']) assert.equal(judge(pp, v), 'right', v);
  for (const v of ['31,7', '-5,97']) assert.equal(judge(pp, v), 'wrong', v);
  // kapitel.js: Übung 6 steht zuletzt (die Nummern der Übungen 1 bis 5 bleiben), nur Fragenschritte, Verstehen gu6 mit THEMEN-Eintrag.
  const js = readFileSync(new URL('../../../lernpfad/kapitel/k06/kapitel.js', import.meta.url), 'utf8');
  assert.match(js, /\{ id: 'u5', n: 8, uebung: true[\s\S]*\{ id: 'u6', n: 9, uebung: true, titel: 'Wiederholung: Sitzung 1 bis 6 verknüpfen', grund: 'gu6'[\s\S]*\n\];/);
  const u6js = js.slice(js.indexOf("{ id: 'u6', n: 9"), js.indexOf('/* ---------- Weiter, wenn du magst'));
  assert.deepEqual([...u6js.matchAll(/\{ id: '(u6-\d)', art: '(\w+)'/g)].map(m => `${m[1]}:${m[2]}`), ['u6-1:fragen', 'u6-2:fragen', 'u6-3:fragen']);
  assert.doesNotMatch(u6js, /wk:|art: 'code'|Journal|Klausur|RStudio/);
  const inhalt = readFileSync(new URL('../../../lernpfad/kapitel/k06/inhalt.tsx', import.meta.url), 'utf8');
  assert.match(inhalt, /\{ id: 'gu6', n: 'Ü6', kurz: 'Übung 6'[^\n]*zu: \['#u6', 'Übung 6'\]/);
  assert.match(inhalt, /<Abschnitt id="gu6" n=\{9\} name="Übung 6" marke="Ü6" href="#u6"/);
});

test('Wiederholung Übung 6: nur Begriffe bis Sitzung 6, auch ohne Marke', () => {
  const verz = JSON.parse(readFileSync(new URL('../../../lernpfad/begriffe.json', import.meta.url), 'utf8')) as Record<string, { name: string; alias?: string[]; kapitel: number }>;
  const js = readFileSync(new URL('../../../lernpfad/kapitel/k06/kapitel.js', import.meta.url), 'utf8');
  const inhalt = readFileSync(new URL('../../../lernpfad/kapitel/k06/inhalt.tsx', import.meta.url), 'utf8');
  const texte = [
    JSON.stringify(INHALT.FRAGEN_WIEDERHOLUNG),
    js.slice(js.indexOf("{ id: 'u6', n: 9"), js.indexOf('/* ---------- Weiter, wenn du magst')),
    inhalt.slice(inhalt.indexOf('/* ---------- Übung 6: Wiederholung'), inhalt.indexOf('/* ---------- Überblick')),
  ].join('\n');
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const spaeter: string[] = [];
  for (const [id, e] of Object.entries(verz)) {
    if (e.kapitel <= 6) continue;
    if (texte.includes(`|${id}⟫`)) spaeter.push(`Marke ${id}`);
    for (const w of [e.name, ...(e.alias ?? [])].filter(w => w.length > 2)) {
      if (new RegExp(`(?<![\\p{L}\\d])${esc(w)}(?![\\p{L}\\d])`, 'iu').test(texte)) spaeter.push(`${id} (K${e.kapitel}): ${w}`);
    }
  }
  assert.deepEqual(spaeter, []);
});
