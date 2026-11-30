import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import * as INHALT from './content';
import { antwortLecks, antwortTokens, nennt } from '../../tasks/kit/antwortLecks';
import { frageTexte, lernpfadSeite } from '../../tasks/kit/lernpfadSeite';
import { rStyleProblems } from '../../tasks/kit/rStyle';
import { pf, pt, qt } from '../../tasks/kit/dist';
import { judge } from '../answers';
import { parseMarks } from '../workshop/editor';
import { rScript } from '../../../scripts/chapter-r-export';
import * as content from './content';
import {
  A2_MODEL, ALARM, ANFASSEN_BAND_VON_HAND, ANFASSEN_BEISPIEL, ANFASSEN_BERICHT, ANFASSEN_IN_BAENDERN, ANFASSEN_KREUZ, ANFASSEN_UEBER_KREUZ, KERN_FRAGEN, ANFASSEN_GROESSE, ANFASSEN_MESSEN, ANFASSEN_N, ANFASSEN_N_MIN, ANFASSEN_UNTERSCHIED, PT03_ABITUR_STUFEN, punktSpalte, DW15_SEX, ERROR_HELP, F_LAB, F_LAB_DISTANCES, F_LAB_OFFSETS, F_LAB_SPREADS, G1B_Q, G1C_Q, G2C_Q, HINTS, LS01_SEX, MACHINE_FACTS, N_DIFF, N_SD, N_STEPS,
  PREDICTIONS, PT03_ABITUR, QUESTIONS, REQUIRED, SAMPLES, SCRIPT, SCRIPT_IDEAS, SCRIPT_PARTS, SELF_TEST, STACKS, TEMPLATES, UE_QUESTIONS, WELCH_EXAMPLE, umfragenUnterschied,
} from './content';
import { binOf, firstStacks } from './figures/Machine';

const ALL_Q = [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3, ...QUESTIONS.a4, ...QUESTIONS.a5, G1B_Q, G1C_Q, G2C_Q, ...UE_QUESTIONS];
const q = (id: string) => ALL_Q.find(x => x.id === id)!;
const round = (x: number, d: number) => Math.round(x * 10 ** d) / 10 ** d;

/* ---------- Vorlagen ---------- */

const KEYS = ['start', 'r_ttest', 'a1_mittel', 'frei_a1', 'a2_kurz', 'a2_tabelle', 'frei_a2', 'a3_alle', 'a3_jung', 'frei_a3', 'a4_anova', 'a4_tukey', 'frei_a4', 'a5_matrix', 'frei_a5'];

test('all templates of the plan are there, the five free ones marked as try-out', () => {
  assert.deepEqual(Object.keys(TEMPLATES).sort(), [...KEYS].sort());
  for (const [key, t] of Object.entries(TEMPLATES)) {
    assert.ok(t.title.length > 0, key);
    assert.equal(!!t.tryOut, key.startsWith('frei_'), key);
  }
});

test('every template passes the R style check: %>%, no |>, no !is.na, no ifelse, weights = wghtpew in every test', () => {
  for (const [key, t] of Object.entries(TEMPLATES)) {
    const code = parseMarks(t.code).code;
    assert.deepEqual(rStyleProblems(code), [], key);
    assert.doesNotMatch(code, /\|>/, key);
    assert.doesNotMatch(code, /!\s*is\.na/, key);
    assert.doesNotMatch(code, /ifelse/, key);
    if (/t_test|oneway_anova|pearson_cor/.test(code)) assert.match(code, /weights = wghtpew/, key);
    if (/t_test\(|oneway_anova\(/.test(code)) assert.match(code, /group = /, key);
  }
  assert.match(TEMPLATES.start.code, /library\(tidyverse\)\nlibrary\(mariposa\)/);
});

test('every template uses only objects it builds itself (besides allbus); no template stores anything', () => {
  for (const [key, t] of Object.entries(TEMPLATES)) {
    const code = parseMarks(t.code).code.split('\n').filter(l => !l.trim().startsWith('#')).join('\n');
    if (key !== 'start') assert.doesNotMatch(code, /<-/, key);
    for (const made of ['abitur', 'geschlecht']) {
      if (new RegExp(`\\b${made}\\b`).test(code)) assert.match(code, new RegExp(`\\b${made} = rec\\(`), `${key} builds ${made}`);
    }
    if (key !== 'start') assert.match(code, /^allbus %>%/m, key);
  }
});

test('marks sit where the plan has them; try-out templates start with a comment and run', () => {
  const words = (k: string) => parseMarks(TEMPLATES[k].code).marks.map(m => m.word);
  assert.deepEqual(words('a2_kurz'), ['age']);
  assert.deepEqual(words('a4_anova'), ['age', 'mode']);
  for (const k of KEYS.filter(k => !['a2_kurz', 'a4_anova'].includes(k))) assert.deepEqual(words(k), [], k);
  for (const k of KEYS.filter(k => k.startsWith('frei_'))) {
    const lines = TEMPLATES[k].code.split('\n').map(l => l.trim()).filter(Boolean);
    assert.ok(lines[0].startsWith('#'), k);
    assert.ok(lines.some(l => !l.startsWith('#')), k);
  }
});

const PLAN = 'docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/sitzung07.md';
test('every ```r block of the plan is a template word for word, and every template is in the plan', { skip: !existsSync(PLAN) && 'Plan fehlt' }, () => {
  const md = readFileSync(PLAN, 'utf8');
  const blocks = [...md.matchAll(/```r\n([\s\S]*?)\n```/g)].map(m => m[1].replace(/[⟦⟧]/g, ''));
  const templates = Object.fromEntries(Object.entries(TEMPLATES).map(([k, t]) => [k, parseMarks(t.code).code.replace(/\n+$/, '')]));
  for (const b of blocks) assert.ok(Object.values(templates).includes(b), `Block im Plan ohne Vorlage:\n${b}`);
  for (const [k, code] of Object.entries(templates)) assert.ok(blocks.includes(code), `Vorlage ${k} steht nicht im Plan`);
});

/* ---------- Fragen ---------- */

test('questions carry the targets of the plan; required are tasks 1, 2 and 4', () => {
  const targets = (qs: typeof QUESTIONS.a1) => qs.map(x => x.target);
  assert.deepEqual(QUESTIONS.a1.map(x => x.id), ['a1a', 'a1b', 'a1c', 'a1d']);
  assert.deepEqual(targets(QUESTIONS.a1), ['mit', 0.660, 'ueberlappen', 'schwankt']);
  assert.deepEqual(QUESTIONS.a2.map(x => x.id), ['a2a', 'a2b', 'a2c', 'a2d']);
  assert.deepEqual(targets(QUESTIONS.a2), [0.053, 'selten', 'bereich', 'klein']);
  assert.deepEqual(targets(QUESTIONS.a3), [-0.179, 'sig_klein', -0.986, 'streuung']);
  assert.deepEqual(QUESTIONS.a4.map(x => x.id), ['a4a', 'a4b', 'a4c', 'a4d', 'a4e']);
  assert.deepEqual(targets(QUESTIONS.a4), ['1', 26.015, 'anteil', 4, 'wenige']);
  assert.deepEqual(targets(QUESTIONS.a5), [0.790, 9, 'schwach', 'paarweise']);
  assert.deepEqual(REQUIRED, [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a4]);
  assert.deepEqual([G1B_Q.target, G1C_Q.target, G2C_Q.target], ['doppelt', 'kein_beleg', 'ungleich']);
  assert.deepEqual(UE_QUESTIONS.map(x => x.target), ['t', 'anova', 'r', 'kreuz']);
  const ids = ALL_Q.map(x => x.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const x of ALL_Q) {
    if (x.kind === 'choice') assert.ok(x.options.some(o => o.value === x.target), x.id);
    assert.ok(x.label && x.right && x.hint && x.short, x.id);
  }
  for (const x of UE_QUESTIONS) assert.equal(x.right, x.hint, x.id);
});

test('answers in R and German notation are read; the placeholder numbers are wrong', () => {
  for (const s of ['0.660', '0,66', '0,660']) assert.equal(judge(q('a1b'), s), 'right', s);
  assert.equal(judge(q('a1b'), '3.688'), 'wrong');
  for (const s of ['0.053', '0,053', 'SE Diff. 0.053']) assert.equal(judge(q('a2a'), s), 'right', s);
  assert.equal(judge(q('a2a'), '-0.660'), 'wrong');
  assert.equal(judge(q('a2a'), '1.667'), 'wrong');
  assert.equal(q('a2a').target, PT03_ABITUR.welch.se, 'a2a ist SE Diff. der Welch-Zeile');
  assert.equal(judge(q('a3a'), '-0.179'), 'right');
  assert.equal(judge(q('a3a'), '-0,18'), 'right');
  assert.equal(judge(q('a3c'), '−0,986'), 'right');
  for (const s of ['26.015', '26,015', '26,02']) assert.equal(judge(q('a4b'), s), 'right', s);
  assert.equal(judge(q('a4b'), '160.989'), 'wrong');
  assert.equal(judge(q('a4d'), '4'), 'right');
  assert.equal(judge(q('a4d'), '10'), 'wrong');
  for (const s of ['0.790', '0,79']) assert.equal(judge(q('a5a'), s), 'right', s);
  assert.equal(judge(q('a5b'), '9'), 'right');
  assert.equal(judge(q('a2a'), ''), 'open');
});

test('help lines and hints keep code in backticks; three hint levels each', () => {
  assert.deepEqual(ALL_Q.filter(x => x.help).map(x => x.id), ['a1b', 'a1c', 'a2a', 'a2b', 'a2d', 'a3a', 'a3c', 'a4a', 'a4b', 'a4c', 'a4d', 'a5a', 'a5b']);
  assert.match(q('a2a').help!, /`0\.123` heißt 0,123/);
  // Die Hilfezeilen nennen die Schreibweise an einer anderen Zahl, nie die gesuchte.
  for (const x of ALL_Q) if (x.kind === 'number' && x.help) assert.ok(!x.help.includes(Math.abs(x.target).toFixed(3)), x.id);
  for (const [k, steps] of Object.entries(HINTS)) {
    assert.equal(steps.length, 3, k);
    for (const s of steps) assert.doesNotMatch(s, /<\/?code>|&gt;|&lt;/, k);
  }
  assert.match(HINTS.a2[1], /`age`.*`pt03`/);
  assert.match(HINTS.a4[1], /`pa01` und `gs01`/);
});

test('predictions: every option has its comparison text from the plan', () => {
  assert.deepEqual(Object.values(PREDICTIONS).map(p => p.id), ['a1-tipp', 'a2-tipp', 'a3-tipp', 'a4-tipp', 'a5-tipp']);
  for (const p of Object.values(PREDICTIONS)) {
    assert.deepEqual(Object.keys(p.compare).sort(), [...p.options].sort(), p.id);
    for (const o of p.options) assert.match(p.compare[o], /^Dein Tipp/, `${p.id} ${o}`);
  }
  assert.equal(PREDICTIONS.a1.compare['mit Abitur'], 'Dein Tipp: mit Abitur. Stimmt: 4,35 gegen 3,69.');
  assert.equal(PREDICTIONS.a4.compare['ländliches Dorf'], 'Dein Tipp: ländliches Dorf. Am weitesten links steht die Großstadt (4,45); das ländliche Dorf liegt bei 5,12.');
  assert.equal(PREDICTIONS.a5.compare['Bundestag und Bundesregierung'], 'Dein Tipp stimmt: r = 0,79.');
});

/* ---------- Rechenwege und konstruierte Beispiele ---------- */

test('formula as building blocks: t, standard error, 50 per group, effect size', () => {
  const [m, f] = DW15_SEX.groups;
  assert.equal(round(m.sd ** 2 / m.n, 4), 0.0466);
  assert.equal(round(f.sd ** 2 / f.n, 4), 0.0742);
  assert.equal(round(Math.sqrt(0.0466 + 0.0742), 3), 0.348);
  assert.equal(round(7.988 / 0.348, 2), 22.95);
  // Mit den gedruckten (gerundeten) Mittelwerten käme 7,989 heraus, R zieht die ungerundeten ab: 7,988.
  assert.equal(round(m.mean - f.mean, 3), 7.989);
  assert.ok(Math.abs(m.mean - f.mean - DW15_SEX.welch.diff) <= 0.0015);
  const se50 = Math.sqrt(m.sd ** 2 / 50 + f.sd ** 2 / 50);
  assert.deepEqual([round(m.sd ** 2 / 50, 4), round(f.sd ** 2 / 50, 4), round(se50, 2), round(7.988 / se50, 1)], [1.4257, 2.1164, 1.88, 4.2]);
  const pooled = Math.sqrt(((m.n - 1) * m.sd ** 2 + (f.n - 1) * f.sd ** 2) / (m.n + f.n - 2));
  assert.deepEqual([round(pooled, 2), round(7.988 / pooled, 2)], [9.38, 0.85]);
  const [lm, lf] = LS01_SEX.groups;
  assert.equal(round(Math.sqrt(lm.sd ** 2 / lm.n + lf.sd ** 2 / lf.n), 3), 0.054);
});

test('n slider: standard error, t, p and interval recomputed (difference 0,3, SD 2)', () => {
  for (const s of N_STEPS) {
    const se = N_SD * Math.sqrt(2 / s.n), t = N_DIFF / se, df = 2 * s.n - 2, half = qt(0.975, df) * se, p = 2 * pt(-t, df);
    assert.equal(round(se, 2), s.se, `${s.n} se`);
    assert.equal(round(t, 2), s.t, `${s.n} t`);
    assert.equal(s.p === 0 ? p < 0.001 : round(p, 3) === s.p, true, `${s.n} p ${p}`);
    assert.equal(round(N_DIFF - half, 2), s.lo, `${s.n} lo`);
    assert.equal(round(N_DIFF + half, 2), s.hi, `${s.n} hi`);
  }
  assert.deepEqual(N_STEPS.filter(s => s.lo > 0).map(s => s.n), [400, 800, 1600, 2500]);
  assert.equal(N_DIFF / N_SD, 0.15);
});

test('Zum Anfassen: the small example (A1) and the n slider with the spreads of pt03 (A2)', () => {
  const mean = (x: number[]) => x.reduce((s, v) => s + v, 0) / x.length;
  const sd = (x: number[]) => Math.sqrt(x.reduce((s, v) => s + (v - mean(x)) ** 2, 0) / (x.length - 1));
  const { a, b } = ANFASSEN_BEISPIEL;
  assert.deepEqual([a.length, b.length], [10, 12]);
  assert.ok([...a, ...b].every(v => Number.isInteger(v) && v >= 1 && v <= 7));
  assert.deepEqual([round(mean(a), 2), round(mean(b), 2), round(sd(a), 2), round(sd(b), 2)], [3.3, 5, 1.49, 1.35]);
  assert.equal(round(mean(b) - mean(a), 2), 1.7);
  // Die Bänder (Mittelwert ± Standardabweichung) überlappen von 3,65 bis 4,79.
  assert.deepEqual([round(mean(b) - sd(b), 2), round(mean(a) + sd(a), 2)], [3.65, 4.79]);
  const [o, m] = PT03_ABITUR.groups, diff = -PT03_ABITUR.welch.diff;
  for (const s of ANFASSEN_N) {
    const se = Math.sqrt(o.sd ** 2 / s.n + m.sd ** 2 / s.n);
    assert.equal(round(se, 3), s.se, `${s.n} se`);
    assert.equal(round(diff / se, 2), s.t, `${s.n} t`);
    // 95-%-Konfidenzintervall wie die Welch-Zeile: Unterschied ± t-Quantil (Welch-Freiheitsgrade) × Standardfehler.
    const df = se ** 4 / ((o.sd ** 2 / s.n) ** 2 / (s.n - 1) + (m.sd ** 2 / s.n) ** 2 / (s.n - 1));
    const q = qt(0.975, df);
    assert.equal(round(diff - q * se, 3), s.lo, `${s.n} lo`);
    assert.equal(round(diff + q * se, 3), s.hi, `${s.n} hi`);
    // „etwa zwei Standardfehler“: Ab 50 je Gruppe weicht das t-Quantil höchstens 0,02 Punkte von ± 2 Standardfehlern ab.
    if (s.n >= 50) assert.ok(Math.abs(q * se - 2 * se) <= 0.02, `${s.n} zwei Standardfehler`);
  }
  // Teil „Wann fällt die 0 hinein?“: Bei 25 je Gruppe liegt die 0 im Intervall, ab 50 nicht mehr; passt zu ANFASSEN_N_MIN (45).
  const draussen = ANFASSEN_N.filter(s => s.lo > 0).map(s => s.n);
  assert.equal(Math.min(...draussen), 50);
  assert.ok(ANFASSEN_N.filter(s => s.lo <= 0).every(s => s.n < ANFASSEN_N_MIN) && draussen.every(n => n >= ANFASSEN_N_MIN));
  const welchP = (n: number) => {
    const se = Math.sqrt(o.sd ** 2 / n + m.sd ** 2 / n), df = se ** 4 / ((o.sd ** 2 / n) ** 2 / (n - 1) + (m.sd ** 2 / n) ** 2 / (n - 1));
    return 2 * pt(-diff / se, df);
  };
  assert.ok(welchP(ANFASSEN_N_MIN) < 0.05 && welchP(ANFASSEN_N_MIN - 1) >= 0.05, `n min ${welchP(ANFASSEN_N_MIN)}`);
  // Mit den echten Gruppengrößen ergibt dieselbe Formel den Standardfehler der Welch-Zeile.
  assert.equal(round(Math.sqrt(o.sd ** 2 / o.n + m.sd ** 2 / m.n), 3), PT03_ABITUR.welch.se);
  // Anteile je Stufe: je Gruppe rund 100 %, und sie geben die Mittelwerte bis auf die Rundung wieder.
  PT03_ABITUR_STUFEN.forEach((p, k) => {
    assert.ok(Math.abs(p.reduce((s, v) => s + v, 0) - 100) <= 0.2, `Summe ${k}`);
    assert.ok(Math.abs(p.reduce((s, v, i) => s + v * (i + 1), 0) / 100 - PT03_ABITUR.groups[k].mean) < 0.01, `Mittelwert ${k}`);
  });
});

test('Zum Anfassen A2, Konzept A (30.11.2026): ein Pfeil wird ein Punkt, Stücke anlegen, t-Verteilung, Intervall (100 je Gruppe)', () => {
  const U = ANFASSEN_UNTERSCHIED, M = ANFASSEN_MESSEN;
  const [o, m] = PT03_ABITUR.groups, diff = -PT03_ABITUR.welch.diff;
  // Feste Folge: zweimal gezogen, dieselben Umfragen; Mittelwerte von 100 Antworten auf 1 bis 7, Unterschied mit minus ohne.
  const u = umfragenUnterschied();
  assert.deepEqual(umfragenUnterschied(), u);
  assert.equal(u.length, U.anzahl);
  assert.deepEqual(umfragenUnterschied(10), u.slice(0, 10));
  for (const z of u) {
    for (const v of [z.ohne, z.mit]) assert.ok(v >= 2.5 && v <= 5.5 && Math.abs(v * U.n - Math.round(v * U.n)) < 1e-9, `Mittelwert ${v} auf der Mini-Skala 2,5 bis 5,5`);
    assert.ok(Math.abs(z.diff - (z.mit - z.ohne)) < 1e-12);
  }
  const d = u.map(z => z.diff);
  const drin = (h: number) => d.filter(v => Math.abs(v - diff) <= h + 1e-9).length;
  // Startwert 238: Mittel und Streuung der 30 Unterschiede nah an 0,66 und am Standardfehler 0,223; Spanne auf der Achse −0,4 bis 1,8.
  const z100 = ANFASSEN_N.find(r => r.n === U.n)!;
  const mi = d.reduce((s, v) => s + v, 0) / d.length, sd = Math.sqrt(d.reduce((s, v) => s + (v - mi) ** 2, 0) / (d.length - 1));
  assert.ok(Math.abs(mi - diff) <= 0.01, `Mittel ${mi}`);
  assert.ok(Math.abs(sd - z100.se) <= 0.015, `Streuung ${sd}`);
  assert.deepEqual([round(Math.min(...d), 2), round(Math.max(...d), 2)], [0.3, 1.18]);
  assert.ok(Math.min(...d) > -0.4 && Math.max(...d) < 1.8);
  // Teil 1: Bandstufen 0,05 bis 0,61 in 0,02 (ungerade Hundertstel). Richtig (17 bis 23 von 30) sind genau ± 0,19 bis ± 0,27;
  // „Zeig es mir“ nimmt 0,21 (19), nah am Standardfehler 0,22.
  const stufen = Array.from({ length: Math.round((U.band.bis - U.band.von) / U.band.schritt) + 1 }, (_, i) => round(U.band.von + i * U.band.schritt, 2));
  assert.equal(stufen.length, 29);
  assert.ok(stufen.every(h => Math.round(h * 100) % 2 === 1), 'Bandränder auf ungeraden Hundertsteln');
  assert.deepEqual(stufen.filter(h => drin(h) >= U.drinMin && drin(h) <= U.drinMax), [0.19, 0.21, 0.23, 0.25, 0.27]);
  assert.deepEqual([0.17, 0.19, 0.21, 0.23, 0.25, 0.27, 0.29, 0.35].map(drin), [16, 18, 19, 19, 23, 23, 24, 28]);
  assert.ok(stufen.includes(U.zeig) && drin(U.zeig) === 19 && Math.abs(U.zeig - 0.22) <= 0.01 + 1e-9);
  assert.ok(drin(U.band.von) < U.drinMin, 'Start ± 0,05 ist zu schmal');
  assert.ok(stufen.some(h => drin(h) >= U.fastAlle) && stufen.filter(h => drin(h) >= U.fastAlle).every(h => h >= 0.35));
  // Kein Punkt am Rand: Gezeichnet wird jeder Punkt in seiner Spalte (punktSpalte). Für jede Reglerstufe liegt jeder gezeichnete Punkt mindestens
  // 0,01 vom Rand entfernt, und er liegt im Bild genau dann im Band, wenn er gezählt wird. Die Spalte weicht höchstens 0,01 vom Unterschied ab.
  for (const v of d) assert.ok(Math.abs(punktSpalte(v) - v) <= 0.01 + 1e-9 && Math.abs(punktSpalte(v) - diff) <= Math.abs(v - diff) + 1e-9, `Spalte ${v}`);
  for (const h of stufen) for (const v of d) {
    const g = Math.abs(punktSpalte(v) - 0.66);
    assert.ok(Math.abs(g - h) >= 0.01 - 1e-9, `Rand ${h}: Punkt ${v}`);
    assert.equal(g < h, Math.abs(v - diff) <= h + 1e-9, `Bild = Zählung bei ${h}: Punkt ${v}`);
  }
  // „genau gerechnet 0,22 Punkte“: der Standardfehler bei 100 je Gruppe liegt in den richtigen Bändern.
  assert.equal(round(z100.se, 2), 0.22);
  assert.ok(drin(z100.se) >= U.drinMin && drin(z100.se) <= U.drinMax);
  // Zwei einzelne Personen: √(1,667² + 1,474²) = 2,225, genau zehnmal der Standardfehler bei 100 je Gruppe („zehnmal so breit“).
  assert.equal(round(Math.sqrt(o.sd ** 2 + m.sd ** 2), 3), U.einzel);
  assert.equal(round(U.einzel / Math.sqrt(U.n), 3), z100.se);
  // Teil 2: die Punkte auf die 0 verschoben. 29 von 30 im grünen Bereich ± 2 × 0,223, der weiteste 0,52 neben der 0, keiner erreicht 0,66.
  const null0 = d.map(v => v - diff);
  assert.equal(null0.filter(v => Math.abs(v) <= M.gruen + 1e-9).length, U.inZwei);
  assert.equal(round(Math.max(...null0.map(Math.abs)), 2), U.weitNull);
  assert.ok(null0.every(v => Math.abs(v) < diff), 'kein Punkt erreicht 0,66');
  assert.deepEqual([round(Math.min(...null0), 2), round(Math.max(...null0), 2)], [-0.36, 0.52]);
  // Teil 2: 3 Stücke reichen knapp über 0,66 (t ≈ 3); grüner Bereich ± 0,446; p bei t = 2,97 und 195 Welch-Freiheitsgraden 0,0034.
  const se = Math.sqrt(o.sd ** 2 / U.n + m.sd ** 2 / U.n);
  assert.equal(round(se, 3), z100.se);
  assert.ok((M.stuecke - 1) * z100.se < diff && M.stuecke * z100.se > diff && M.stuecke * z100.se - diff < 0.01, 'das dritte Stück ragt knapp hinaus');
  assert.equal(Math.round(diff / se), M.stuecke);
  assert.equal(round(M.seiten * z100.se, 3), M.gruen);
  assert.ok(diff > M.gruen, 'Unterschied außerhalb des grünen Bereichs');
  const df = se ** 4 / ((o.sd ** 2 / U.n) ** 2 / (U.n - 1) + (m.sd ** 2 / U.n) ** 2 / (U.n - 1));
  assert.equal(Math.round(df), U.df);
  assert.equal(U.df, ANFASSEN_BAND_VON_HAND.quantile[1].df);
  const p = 2 * pt(-diff / se, df);
  assert.equal(round(p, 4), M.p);
  assert.ok(p < 0.01, 'unter 1 von 100');
  // t-Verteilung mit 195 Freiheitsgraden: Die Ränder jenseits von ± 2 Standardfehlern fassen etwa 5 von 100 (4,7).
  assert.ok(Math.abs(2 * pt(-2, U.df) - 0.05) < 0.005, `Ränder ${2 * pt(-2, U.df)}`);
  // Teil 3: 0,66 ± 2 × 0,223 = 0,214 bis 1,106 (gezeigt 0,21 bis 1,11); t-Quantil etwa 2.
  assert.deepEqual([round(diff - M.gruen, 3), round(diff + M.gruen, 3)], [M.lo, M.hi]);
  assert.deepEqual([round(M.lo, 2), round(M.hi, 2)], [0.21, 1.11]);
  assert.deepEqual([round(diff - M.seiten * se, 2), round(diff + M.seiten * se, 2)], [0.21, 1.11]);
  assert.ok(Math.abs(qt(0.975, df) - M.seiten) < 0.03);
  // Schlussbild ohne Zahlen: mit den echten Gruppen wird die Wolke um den Faktor SE echt ÷ SE bei 100 schmaler, etwa viermal.
  const faktor = PT03_ABITUR.welch.se / z100.se;
  assert.ok(faktor > 0.2 && faktor < 0.3, `Faktor ${faktor}`);
});

test('Zum Anfassen A1 Teil 3 und Übung 5: den Unterschied in Bändern messen, wer passt wohin', () => {
  const mean = (x: number[]) => x.reduce((s, v) => s + v, 0) / x.length;
  const sd = (x: number[]) => Math.sqrt(x.reduce((s, v) => s + (v - mean(x)) ** 2, 0) / (x.length - 1));
  const { a, b } = ANFASSEN_BEISPIEL;
  const diff = mean(b) - mean(a);
  // Der Unterschied ist 1,14 (A) bzw. 1,26 (B) Standardabweichungen lang, mit der gemeinsamen (1,42) 1,20: „etwa eine“ ist die nächste Option.
  const gemeinsam = Math.sqrt(((a.length - 1) * sd(a) ** 2 + (b.length - 1) * sd(b) ** 2) / (a.length + b.length - 2));
  assert.deepEqual([round(diff / sd(a), 2), round(diff / sd(b), 2), round(diff / gemeinsam, 2)], [1.14, 1.26, 1.2]);
  const ziel = { halb: 0.5, eins: 1, zwei: 2 } as Record<string, number>;
  assert.deepEqual(ANFASSEN_IN_BAENDERN.optionen.map(([k]) => k).sort(), Object.keys(ziel).sort());
  for (const r of [diff / sd(a), diff / sd(b), diff / gemeinsam]) {
    const naechste = Object.entries(ziel).sort((u, v) => Math.abs(u[1] - r) - Math.abs(v[1] - r))[0][0];
    assert.equal(naechste, ANFASSEN_IN_BAENDERN.richtig);
  }
  // Der Pfeil endet knapp hinter dem rechten Rand des Bands von Gruppe A (5,0 gegen 4,79).
  assert.ok(mean(a) + diff > mean(a) + sd(a) && mean(a) + diff < mean(a) + 1.5 * sd(a));
  // Kern von Aufgabe 1 im Lernpfad: nur bekannte Fragen-Ids (a1d bleibt für die Atlas-Seite).
  assert.ok(KERN_FRAGEN.a1.every(id => QUESTIONS.a1.some(q => q.id === id)) && KERN_FRAGEN.a1.length === 3);
  // Übung 5: näher am Mittelwert der anderen Gruppe liegen 2 Personen aus A und 4 aus B (6 von 22).
  const kreuz = (x: number[], eigen: number, andere: number) => x.filter(v => Math.abs(v - andere) < Math.abs(v - eigen)).length;
  assert.deepEqual({ a: kreuz(a, mean(a), mean(b)), b: kreuz(b, mean(b), mean(a)) }, ANFASSEN_KREUZ);
  // Übung 5, Teil 2 „Über Kreuz“: Ohne Abitur liegen die Stufen 5 bis 7 über dem Mittelwert mit Abitur; ihre gerundeten Anteile ergeben 33,7, ungerundet 33,6.
  const ueber = PT03_ABITUR_STUFEN[0].filter((_, k) => k + 1 > PT03_ABITUR.groups[1].mean);
  assert.equal(ueber.length, 3);
  assert.ok(Math.abs(ueber.reduce((s, v) => s + v, 0) - ANFASSEN_UEBER_KREUZ) <= 0.15, `über Kreuz ${ANFASSEN_UEBER_KREUZ}`);
  // Niemand liegt genau in der Mitte zwischen beiden Mittelwerten (sonst wäre die Zuordnung unklar).
  assert.ok([...a, ...b].every(v => Math.abs(v - (mean(a) + mean(b)) / 2) > 0.1));
});

test('Zum Anfassen: das Band von Hand in Aufgabe 1, Teil 3 bis 5 (Gruppe B, Freiheitsgrade, Varianz, Seite) und Übung 7 (zwei Gruppen)', () => {
  const B = ANFASSEN_BAND_VON_HAND, { a, b } = ANFASSEN_BEISPIEL;
  const mean = (x: number[]) => x.reduce((s, v) => s + v, 0) / x.length;
  // Die Reihe im Koordinatensystem ist Gruppe B aus dem Beispiel von Aufgabe 1 (ANFASSEN_BEISPIEL), nur gemischt; Mittelwert 5.
  assert.deepEqual([...B.reihe].sort((u, v) => u - v), [...b].sort((u, v) => u - v));
  const m = mean(B.reihe);
  assert.equal(m, 5);
  // Teil 3 bis 5 schließen an Teil 1 und 6 an: derselbe Mittelwert wie Gruppe B in Teil 1, dieselbe Standardabweichung wie ihr Band in Teil 6.
  assert.equal(mean(b), m);
  assert.equal(b.length, 12);
  // Aufgabe 1, Teil 3: Die 11 sichtbaren Abweichungen ergeben zusammen −2 (oben +4, unten −6); die verdeckte Person gleicht mit +2 aus, also 7.
  const sichtbar = B.reihe.slice(0, 11).map(v => v - m);
  assert.deepEqual([sichtbar.filter(d => d > 0).reduce((s, d) => s + d, 0), sichtbar.filter(d => d < 0).reduce((s, d) => s + d, 0)], [4, -6]);
  assert.equal(m - sichtbar.reduce((s, d) => s + d, 0), B.verdeckt);
  assert.equal(B.reihe[11], B.verdeckt);
  // Nur eine Lösung auf der Skala 1 bis 7, und der Startwert des Reglers (4) ist falsch.
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].filter(v => sichtbar.reduce((s, d) => s + d, 0) + v - m === 0), [7]);
  // Aufgabe 1, Teil 4: 8 Personen haben ein Quadrat (Abweichung nicht 0), zusammen 20 Kästchen; Freiheitsgrade 11; Varianz 20 ÷ 11.
  assert.equal(B.reihe.filter(v => v !== m).length, 8);
  const qs = B.reihe.reduce((s, v) => s + (v - m) ** 2, 0);
  assert.equal(qs, B.quadratsumme);
  assert.equal(B.df, B.reihe.length - 1);
  assert.equal(round(qs / B.df, 3), B.varianz);
  assert.equal(round(qs / B.reihe.length, 3), B.varianzDurchN);
  // Die Ablenker der Formel (Summe der Antworten 60, Summe der Abweichungen 0, Befragte 12) sind alle falsch.
  assert.ok(![60, 0, 12].includes(B.quadratsumme) && B.df !== 12);
  // Aufgabe 1, Teil 5: Seite = Wurzel der Varianz; Toleranz der Fläche ±0,05 lässt mit Schritten von 0,01 genau 1,33 bis 1,36 zu (1,35 darunter).
  assert.equal(round(Math.sqrt(qs / B.df), 3), B.sd);
  assert.equal(round(Math.sqrt(qs / B.reihe.length), 3), B.sdDurchN);
  const erlaubt = Array.from({ length: 201 }, (_, i) => round(0.5 + i / 100, 2)).filter(s => Math.abs(s * s - B.varianz) <= B.toleranz);
  assert.deepEqual(erlaubt, [1.33, 1.34, 1.35, 1.36]);
  assert.ok(Math.abs(1 - B.varianz) > B.toleranz, 'Startwert 1 ist falsch');
  // Gleich der Standardabweichung von Gruppe B im Band von Teil 6 (1,35); 8 der 12 liegen im Band 5 ± 1,348.
  const sd = (x: number[]) => Math.sqrt(x.reduce((s, v) => s + (v - mean(x)) ** 2, 0) / (x.length - 1));
  assert.equal(round(sd(b), 2), round(B.sd, 2));
  assert.equal(B.reihe.filter(v => Math.abs(v - m) <= B.sd).length, B.imBand);
  // Übung 7 (bis zum Umbau Teil 4): zwei Gruppen, df = (10 − 1) + (12 − 1) = 20; Welch-Freiheitsgrade 18,42.
  assert.equal((a.length - 1) + (b.length - 1), B.dfZwei);
  const va = sd(a) ** 2 / a.length, vb = sd(b) ** 2 / b.length;
  assert.equal(round((va + vb) ** 2 / (va ** 2 / (a.length - 1) + vb ** 2 / (b.length - 1)), 2), B.welchDf);
  // t-Quantile der Tabelle: 20 (A und B), Welch-df bei 100 je Gruppe aus Aufgabe 2, Teil 3 (gerundet 195), echte Stichprobe 3.482,2.
  const [o, mi] = PT03_ABITUR.groups;
  const v1 = o.sd ** 2 / 100, v2 = mi.sd ** 2 / 100;
  assert.equal(Math.round((v1 + v2) ** 2 / (v1 ** 2 / 99 + v2 ** 2 / 99)), B.quantile[1].df);
  assert.equal(round(PT03_ABITUR.welch.df, 1), B.quantile[2].df);
  for (const z of B.quantile) assert.equal(round(qt(0.975, z.df), 3), z.q, `qt ${z.df}`);
  assert.deepEqual(B.quantile.map(z => round(z.q, 2)), [2.09, 1.97, 1.96]);
  // Der Lehrbuch-Kasten in Aufgabe 2, Teil 3 („Bei 100 Befragten je Gruppe ist er 1,97“) passt zur Zeile mit 195 Freiheitsgraden.
  const z100 = ANFASSEN_N.find(r => r.n === 100)!;
  assert.equal(round((z100.hi - z100.lo) / (2 * z100.se), 2), round(B.quantile[1].q, 2));
  // Student-df der echten Stichprobe: 1.793 + 1.712 − 2 = 3.503.
  assert.equal(o.n + mi.n - 2, PT03_ABITUR.student!.df);
});

test('Zum Anfassen A3: signifikant oder groß (SD 2, Effektstärke d, n je Gruppe)', () => {
  const G = ANFASSEN_GROESSE;
  assert.equal(G.se.length, G.n.length);
  assert.equal(G.tKrit.length, G.n.length);
  assert.equal(G.p.length, G.d.length);
  G.n.forEach((n, j) => {
    const se = G.sd * Math.sqrt(2 / n), df = 2 * n - 2;
    assert.equal(round(se, 3), G.se[j], `se ${n}`);
    assert.equal(round(qt(0.975, df), 3), G.tKrit[j], `tKrit ${n}`);
    G.d.forEach((d, i) => {
      const p = 2 * pt(-(G.sd * d) / se, df);
      assert.ok(G.p[i][j] === 0 ? p < 0.001 : round(p, 3) === G.p[i][j], `p d ${d}, n ${n}: ${p}`);
      // Signifikant (p < 0,05) genau dann, wenn das Signal länger ist als tKrit Standardfehler.
      if (d > 0) assert.equal(G.p[i][j] < 0.05, G.sd * d / se > qt(0.975, df), `Grenze d ${d}, n ${n}`);
    });
  });
  const at = (d: number, n: number) => G.p[G.d.indexOf(d)][G.n.indexOf(n)];
  // Teil 1: signifikant, aber vernachlässigbar (0 < d < 0,2, p < 0,05) gibt es nur mit vielen Befragten.
  const t1 = G.d.flatMap(d => G.n.filter(n => d > 0 && d < 0.2 && at(d, n) < 0.05).map(n => [d, n]));
  assert.deepEqual(t1, [[0.05, 5000], [0.1, 1000], [0.1, 2000], [0.1, 5000], [0.15, 500], [0.15, 1000], [0.15, 2000], [0.15, 5000]]);
  // Teil 2: groß, aber nicht signifikant (d ≥ 0,8, p ≥ 0,05) gibt es nur mit sehr wenigen Befragten.
  const t2 = G.d.flatMap(d => G.n.filter(n => d >= 0.8 && at(d, n) >= 0.05).map(n => [d, n]));
  assert.deepEqual(t2, [[0.8, 5], [0.8, 10], [1, 5], [1.2, 5]]);
  // Startlage (d 0,5, 50 je Gruppe) löst keinen der beiden Teile.
  assert.ok(at(0.5, 50) < 0.05);
});

test('Zum Anfassen A2: Bericht bauen, richtige Bausteine wie die Musterformulierung', () => {
  const [o, m] = PT03_ABITUR.groups, w = PT03_ABITUR.welch;
  const de2 = (x: number) => x.toFixed(2).replace('.', ',').replace('-', '−');
  const { luecken, anfang, satzzeichen, ende } = ANFASSEN_BERICHT;
  assert.equal(luecken.length, 3);
  assert.equal(anfang.length, 3);
  assert.equal(satzzeichen.length, 3);
  for (const l of luecken) {
    assert.equal(l.optionen.length, 3, l.thema);
    assert.equal(l.optionen.filter(x => x.id === l.richtig).length, 1, l.thema);
    assert.ok(l.optionen.every(x => (x.id === l.richtig) === !x.warum), `nur Fehlbausteine haben eine Rückmeldung: ${l.thema}`);
    assert.ok(l.karten.length >= 1);
  }
  const richtig = luecken.map(l => l.optionen.find(x => x.id === l.richtig)!.text);
  // Jede Zahl im fertigen Satz steht so in der Musterformulierung.
  const satz = [...anfang, ...richtig, ende].join(' ');
  for (const z of satz.match(/−?\d+(?:[.,]\d+)*/g) ?? []) assert.ok(A2_MODEL.includes(z), `${z} nicht im Muster`);
  assert.ok(anfang[0].includes(`${de2(m.mean)} gegen ${de2(o.mean)}`));
  assert.ok(richtig[0].includes(`${de2(-w.diff)} Punkte (95-%-KI ${de2(-w.hi)} bis ${de2(-w.lo)})`));
  // Der Satz nennt die Richtung „mit minus ohne“: t und g ohne das Minus aus R, wie Unterschied und Intervall.
  assert.ok(richtig[1].includes(`t = ${de2(-w.t)}`));
  assert.ok(richtig[2].includes(`g = ${de2(-PT03_ABITUR.effect.g)}`));
  assert.ok(!A2_MODEL.includes('−12') && !A2_MODEL.includes('−0,42'));
  assert.ok(ende.includes(`N = ${(o.n + m.n).toLocaleString('de-DE')}`));
  // Fehlbausteine: 0,42 ist der Betrag von g, das Intervall mit dem Vorzeichen aus R.
  const falsch = luecken.flatMap(l => l.optionen.filter(x => x.id !== l.richtig).map(x => x.text));
  assert.ok(falsch.join(' ').includes(`${de2(Math.abs(PT03_ABITUR.effect.g))} Punkte`));
  assert.ok(falsch.join(' ').includes(`${de2(w.lo)} bis ${de2(w.hi)}`));
  // Kein Fehlbaustein wiederholt eine Antwortoption der Fragen von Aufgabe 2.
  const optionen = QUESTIONS.a2.flatMap(q => (q.kind === 'choice' ? q.options : []).map(x => x.label.toLowerCase()));
  for (const f of falsch) for (const o2 of optionen) assert.ok(!o2.includes(f.toLowerCase().slice(0, 25)) && !f.toLowerCase().includes(o2.slice(0, 25)), `${f} ~ ${o2}`);
});

test('Welch against Student: the constructed example', () => {
  const { a, b, diff } = WELCH_EXAMPLE;
  const sp = Math.sqrt(((a.n - 1) * a.sd ** 2 + (b.n - 1) * b.sd ** 2) / (a.n + b.n - 2));
  const seS = sp * Math.sqrt(1 / a.n + 1 / b.n), seW = Math.sqrt(a.sd ** 2 / a.n + b.sd ** 2 / b.n);
  const dfW = seW ** 4 / ((a.sd ** 2 / a.n) ** 2 / (a.n - 1) + (b.sd ** 2 / b.n) ** 2 / (b.n - 1));
  assert.equal(round(sp, 2), WELCH_EXAMPLE.student.pooledSd);
  assert.equal(round(seS, 2), WELCH_EXAMPLE.student.se);
  assert.equal(round(diff / seS, 2), WELCH_EXAMPLE.student.t);
  assert.equal(round(2 * pt(-diff / seS, a.n + b.n - 2), 4), WELCH_EXAMPLE.student.p);
  assert.equal(round(seW, 2), WELCH_EXAMPLE.welch.se);
  assert.equal(round(diff / seW, 2), WELCH_EXAMPLE.welch.t);
  assert.equal(round(2 * pt(-diff / seW, dfW), 2), WELCH_EXAMPLE.welch.p);
  assert.deepEqual(WELCH_EXAMPLE.welch.parts, [a.sd ** 2 / a.n, b.sd ** 2 / b.n]);
});

test('pairs and false alarms; F lab recomputed from the stones', () => {
  for (const x of ALARM) {
    assert.equal(x.pairs, x.groups * (x.groups - 1) / 2);
    assert.equal(round(100 * (1 - 0.95 ** x.pairs), 1), x.risk);
  }
  assert.equal(F_LAB.length, F_LAB_SPREADS.length * F_LAB_DISTANCES.length);
  for (const row of F_LAB) {
    const groups = [5 - row.a, 5, 5 + row.a].map(m => F_LAB_OFFSETS.map(o => m + o * row.s));
    const all = groups.flat(), grand = all.reduce((s, v) => s + v, 0) / all.length;
    const means = groups.map(g => g.reduce((s, v) => s + v, 0) / g.length);
    const ssB = groups.reduce((s, g, i) => s + g.length * (means[i] - grand) ** 2, 0);
    const ssW = groups.reduce((s, g, i) => s + g.reduce((t, v) => t + (v - means[i]) ** 2, 0), 0);
    const F = (ssB / 2) / (ssW / 15), p = pf(F, 2, 15, false);
    const at = `s ${row.s}, a ${row.a}`;
    assert.deepEqual([round(ssB, 6), round(ssW, 6), round(ssB / 2, 6), round(ssW / 15, 6)], [row.ssBetween, row.ssWithin, row.msBetween, row.msWithin], at);
    assert.equal(round(F, 2), row.F, at);
    assert.equal(row.p === 0 ? p < 0.001 : round(p, 3) === row.p, true, `${at}: p ${p}`);
    assert.equal(round(ssB / (ssB + ssW), 2), row.eta2, at);
  }
  assert.equal(F_LAB.filter(r => r.F === 3).length, 3);
});

/* ---------- Stichproben-Maschine (Zahlen aus R; hier nur innere Stimmigkeit) ---------- */

test('sampling machine: 20 samples each, consistent rows, stacks of 1.000, highlighted bins', () => {
  for (const v of ['dw15', 'ls01'] as const) {
    assert.equal(SAMPLES[v].length, 20, v);
    const step = v === 'dw15' ? 0.1 : 0.01;
    SAMPLES[v].forEach((s, i) => {
      const at = `${v} ${i + 1}`;
      assert.ok(Math.abs(s.men - s.women - s.diff) <= step + 1e-9, `${at}: diff`);
      assert.ok(s.lo < s.diff && s.diff < s.hi, `${at}: interval`);
      assert.equal(Math.sign(s.t), Math.sign(s.diff), `${at}: sign`);
      assert.equal(s.p < 0.05, s.lo > 0 || s.hi < 0, `${at}: p and interval agree`);
    });
    assert.equal(STACKS[v].reduce((a, b) => a + b, 0), 1000, v);
    firstStacks(v, 20).forEach((c, k) => assert.ok(c === 0 || STACKS[v][k] > 0, `${v} bin ${k}`));
    assert.equal(firstStacks(v, 20).reduce((a, b) => a + b, 0), 20);
  }
  assert.ok(SAMPLES.dw15.every(s => s.p < 0.05));
  assert.ok(SAMPLES.ls01.every(s => s.p >= 0.05));
  const ls = STACKS.ls01;
  assert.deepEqual([ls[0] + ls[1] + ls[2], ls[9] + ls[10] + ls[11]], [63, 64]);
  assert.equal(63 + 64, MACHINE_FACTS.ls01.atLeast06);
  assert.equal(SAMPLES.ls01[11].diff, -0.60);
  assert.equal(SAMPLES.ls01[11].p, 0.11);
  // Grenzfälle: genau −0,60 und 0,60 gehören in die äußere Kiste, 0 in die Kiste 0 bis 0,2.
  assert.deepEqual([binOf('ls01', -0.6), binOf('ls01', 0.6), binOf('ls01', 0), binOf('ls01', -0.02), binOf('ls01', 1.14)], [2, 9, 6, 5, 11]);
  assert.deepEqual([binOf('dw15', 1.5), binOf('dw15', 6.0), binOf('dw15', 13.8)], [0, 5, 12]);
});

/* ---------- Texte, Fehlerhilfe, Selbsttest, Skript ---------- */

const allStrings = (x: unknown): string[] => typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(allStrings)
  : x && typeof x === 'object' ? Object.values(x).flatMap(allStrings) : [];

test('texts: no „·“, no „(fiktiv)“, pt03 asked of about two thirds (not „eine Hälfte“)', () => {
  const texts = allStrings(Object.fromEntries(Object.entries(content).filter(([k]) => k !== 'TEMPLATES' && k !== 'SCRIPT')));
  for (const t of texts) {
    assert.doesNotMatch(t, /·/, t);
    assert.doesNotMatch(t, /fiktiv/i, t);
    assert.doesNotMatch(t, /Hälfte des Fragebogens|Fragebogenhälfte|eine Hälfte der Befragten/, t);
  }
  assert.match(q('a5d').right, /die Vertrauensfragen wurden nur etwa zwei Dritteln der Befragten gestellt\./);
});

test('error help: ten rows with message, cause and fix; self-test with five questions', () => {
  assert.equal(ERROR_HELP.length, 10);
  for (const row of ERROR_HELP) assert.ok(row.says.length && row.why.length && row.helps.length);
  assert.equal(SELF_TEST.length, 5);
  for (const s of SELF_TEST) assert.ok(s.answer >= 0 && s.answer < s.options.length && s.why, s.question);
  assert.deepEqual(SELF_TEST.map(s => s.answer), [1, 1, 0, 1, 1]);
});

test('script sitzung7.R: header, order of the plan, swap notes, ideas at the end, no marks', () => {
  assert.match(SCRIPT, /^# Sitzung 7: Mittelwerte vergleichen\. ALLBUS 2023, gewichtet mit wghtpew\.\n/);
  assert.doesNotMatch(SCRIPT, /⟦|⟧/);
  assert.match(SCRIPT, /# R lesen: ein t-Test, Zeile für Zeile\n/);
  assert.match(SCRIPT, /# Aufgabe 2: Tausche age gegen pt03 \(Vertrauen in den Bundestag\)\n/);
  assert.match(SCRIPT, /# Aufgabe 4: Tausche age gegen pa01 und mode gegen gs01\n/);
  let at = -1;
  for (const k of [...SCRIPT_PARTS.map(p => p.key), ...SCRIPT_IDEAS]) {
    const body = parseMarks(TEMPLATES[k].code).code.replace(/\n+$/, '');
    const i = SCRIPT.indexOf(body, at + 1);
    assert.ok(i > at, `${k} in order`);
    at = i;
  }
  assert.ok(SCRIPT.indexOf('# ==== Ideen zum Weiterdenken ====') < SCRIPT.indexOf(TEMPLATES.frei_a1.code.split('\n')[0]));
  assert.deepEqual([...SCRIPT_PARTS.map(p => p.key), ...SCRIPT_IDEAS].sort(), [...KEYS].sort());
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

test('Endprüfung Kursplan: keine Frage, keine Rückmeldung, keine Hilfe und kein Seitentext des Lernpfads nennt die Antwort einer anderen Frage', () => {
  // Gemeinsame Prüfung aus src/tasks/kit/antwortLecks.ts, alles im Wortlaut des Lernpfads (kapitel.js ausgewertet, Kern und Übungen).
  const S = lernpfadSeite('k07', INHALT);
  // bandvonhand.tsx (Aufgabe 1, Teil 3 bis 5, und Übung 7) steht nicht in den Dateien, die lernpfadSeite liest: ihr Quelltext ohne Kommentare dazu.
  S.texte.push(['bandvonhand.tsx', readFileSync(new URL('../../../lernpfad/kapitel/k07/bandvonhand.tsx', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1')]);
  // „mit Abitur“ und „Großstadt“ sind Gruppennamen; sie stehen in jeder Beschreibung der Gruppen. Als Leck zählen sie nur mit der Aussage,
  // nach der gefragt ist. Der Standardfehler 0,053 (a2a) würde gerundet zu 0,05, dem Signifikanzniveau, das überall steht: nur genau.
  const EIGEN: Record<string, string[]> = {
    a1a: ['mit Abitur liegt höher', 'mit Abitur höher', 'zugunsten der Gruppe mit Abitur', 'Gruppe mit Abitur im Mittel höher', 'mit Abitur vertrauen dem Bundestag im Mittel', 'mit Abitur liegt das Vertrauen'],
    a4a: ['Großstadt am weitesten links', 'in der Großstadt weiter links', 'Großstadt liegt am weitesten links'],
    a2a: ['0,053', '0.053'],
  };
  const antwort = (x: Parameters<typeof antwortTokens>[0]) => EIGEN[x.id] ?? antwortTokens(x);
  const immer: [string, string][] = [...Object.entries(S.hilfen).map(([k, h]) => [`Hilfe Stufe 1 ${k}`, h[0]] as [string, string]), ...S.texte];
  assert.deepEqual(antwortLecks({ fragen: S.fragen, texte: frageTexte, antwort, immer }), []);
  // Hilfe Stufe 2 und 3 ist zugeklappt, aber jederzeit offen: Sie darf nur Antworten ihrer eigenen Aufgabe nennen.
  // Ausnahme mit Grund: Stufe 3 von Aufgabe 2 (die Lösung) liest die Ausgabe des t-Tests vor, und die beginnt mit den Mittelwerten und dem
  // Unterschied aus Aufgabe 1. Aufgabe 2 setzt Aufgabe 1 im Kern fort; wer dort Stufe 3 öffnet, hat Aufgabe 1 hinter sich.
  const ausAufgabe1 = (k: string, id: string) => k === 'a2' && ['a1a', 'a1b'].includes(id);
  const fremd: string[] = [];
  for (const [k, h] of Object.entries(S.hilfen)) for (const x of S.fragen.filter(f => f.aufgabe !== k && !ausAufgabe1(k, f.id))) for (const tok of antwort(x)) {
    for (const [i, t] of h.entries()) if (i > 0 && nennt(t, tok)) fremd.push(`Hilfe ${k} Stufe ${i + 1} nennt ${x.id}: ${tok}`);
  }
  assert.deepEqual(fremd, []);
  assert.ok(S.fragen.length >= 20 && S.texte.length > 300, `${S.fragen.length} Fragen, ${S.texte.length} Texte`);
  // Gegenprobe: Im Wortlaut der Atlas-Seite nennt der Stamm von a1b die Antwort von a1a und die Rückmeldung zu a3b die von a3a.
  const atlas = antwortLecks({ fragen: [...QUESTIONS.a1, ...QUESTIONS.a3], texte: frageTexte, antwort });
  assert.ok(atlas.some(l => l.startsWith('a1b label nennt die Antwort von a1a')) && atlas.some(l => l.startsWith('a3b right nennt die Antwort von a3a')), 'Gegenprobe');
});

test('Funktionen im Kern (27.11.2026): Lernpfad-Vorlagen zu A2 bestehen die Stilprüfung, bauen abitur selbst und stehen wörtlich im Zahlen-Skript', () => {
  const L = content.TEMPLATES_LERNPFAD;
  assert.deepEqual(Object.keys(L), ['a2_alter_lp', 'a2_anova_lp']);
  const skript = readFileSync('docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/sitzung07-zahlen.R', 'utf8');
  for (const [key, t] of Object.entries(L)) {
    assert.ok(!(key in TEMPLATES), key);
    const code = parseMarks(t.code).code;
    assert.deepEqual(parseMarks(t.code).marks, [], key);
    assert.deepEqual(rStyleProblems(code), [], key);
    assert.doesNotMatch(code, /\|>|ifelse|!\s*is\.na|<-/, key);
    assert.match(code, /^allbus %>%/m, key);
    assert.match(code, /weights = wghtpew/, key);
    if (/\babitur\b/.test(code.replace(/#.*$/gm, ''))) assert.match(code, /abitur = rec\(educ/, key);
    assert.ok(skript.includes(code), `${key} steht wörtlich in sitzung07-zahlen.R`);
  }
  assert.match(L.a2_alter_lp.code, /pearson_cor\(pt03, age, weights = wghtpew\)/);
  assert.match(L.a2_anova_lp.code, /oneway_anova\(pt03, group = abitur, weights = wghtpew\)\n\n[\s\S]*oneway_anova\(pt03, group = abitur, weights = wghtpew\) %>%\n  tukey_test\(\)$/);
});
