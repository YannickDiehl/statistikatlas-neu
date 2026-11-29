import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import * as INHALT from './content';
import { antwortLecks, antwortTokens, nennt, veralteteErsetzungen } from '../../tasks/kit/antwortLecks';
import { rStyleProblems } from '../../tasks/kit/rStyle';
import { judge } from '../answers';
import { parseMarks } from '../workshop/editor';
import { rScript } from '../../../scripts/chapter-r-export';
import {
  ALT, BROKEN, CAUSES, CELLS, DAYS_WITH_POINT, DAYS_WITH_POINT_TEXT, COPY_ONLY, DIM, ERROR_CASES, ERROR_HELP, freqTotals, G1_PAKETE, G1_PROJEKT, G1_SKRIPT, G2_SPORT, G3_GEFRAGT,
  HINTS, LAB, MINI, PI08, PREDICTIONS, PT03, QUESTIONS, R_CHECK, REPAIRED, REQUIRED, RH08B, SCRIPT, SCRIPT_PARTS, SELF_TEST, TEMPLATES, TOOL_QUESTIONS, TOOLS,
  ANFASSEN_SPALTE, ANFASSEN_ZELLE, AUFLOESUNG_LERNPFAD, GRUNDGESAMTHEIT, HINTS_LERNPFAD, KERN_FRAGEN, LABELS, SCHAETZ_STUFEN, SELF_TEST_LERNPFAD, TEXT_LERNPFAD,
  TNZ, UEBUNG_FRAGEN, VORHERSAGE_LERNPFAD, lernpfadText,
} from './content';
import type { Question } from '../answers';
import { freqLines } from './figures/FrequencyTable';

const KEYS = ['start', 'a1_dim', 'a1_zellen', 'frei_a1', 'a2_idee1', 'a2_idee2', 'a2_idee3', 'a2_idee4', 'frei_a2',
  'a3_codebuch', 'a3_rh08b', 'a3_pt03', 'frei_a3', 'a4_1', 'a4_2', 'a4_3', 'a4_4', 'frei_a4'];
const ALL_QUESTIONS = [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3, ...QUESTIONS.a4, G1_SKRIPT, G1_PROJEKT, G1_PAKETE, G2_SPORT, G3_GEFRAGT];

test('all templates of the plan are there, the four free ones marked as try-out', () => {
  assert.deepEqual(Object.keys(TEMPLATES).sort(), [...KEYS].sort());
  for (const [key, t] of Object.entries(TEMPLATES)) {
    assert.ok(t.title.length > 0, key);
    assert.equal(!!t.tryOut, key.startsWith('frei_'), key);
  }
  assert.deepEqual(COPY_ONLY, ['start', 'a3_codebuch']);
});

test('every template and its filled form pass the R style check of the learning path', () => {
  for (const [key, t] of Object.entries(TEMPLATES)) {
    if (BROKEN.includes(key)) continue; // a missing parenthesis is the point of a4_4
    assert.deepEqual(rStyleProblems(parseMarks(t.code).code), [], key);
  }
  for (const [key, t] of Object.entries(R_CHECK)) assert.deepEqual(rStyleProblems(t.code), [], key);
});

test('templates follow the session conventions: no pipe in session 1, no !is.na, no ifelse, tidyverse before mariposa', () => {
  for (const [key, t] of Object.entries({ ...TEMPLATES, ...R_CHECK })) {
    assert.doesNotMatch(t.code, /\|>/, key);
    assert.doesNotMatch(t.code, /%>%/, key);
    assert.doesNotMatch(t.code, /!\s*is\.na/, key);
    assert.doesNotMatch(t.code, /ifelse/, key);
  }
  assert.match(TEMPLATES.start.code, /library\(tidyverse\)\nlibrary\(mariposa\)\n\nallbus <- read_spss\("ZA8831_v1-3-0\.sav"\)$/);
});

test('every template uses only objects it creates itself (besides allbus)', () => {
  const known = new Set(['allbus', 'zellen']);
  for (const [key, t] of Object.entries(R_CHECK)) {
    const code = parseMarks(t.code).code.split('\n').filter(l => !l.trim().startsWith('#')).join('\n').replace(/"[^"]*"/g, '""');
    const made = new Set([...code.matchAll(/^(\w+) <-/gm)].map(m => m[1]));
    // Bare names that are no function call, no argument name and no variable inside a call.
    for (const line of code.split('\n').filter(l => l.trim() && !/[(=]/.test(l))) {
      for (const name of line.match(/[A-Za-z_][\w.]*/g) ?? []) assert.ok(known.has(name) || made.has(name), `${key}: ${name}`);
    }
    if (/zellen/.test(code)) assert.ok(made.has('zellen'), `${key} creates zellen itself`);
  }
});

test('every try-out template starts with an executable suggestion', () => {
  for (const [key, t] of Object.entries(TEMPLATES).filter(([, t]) => t.tryOut)) {
    const lines = t.code.split('\n').map(l => l.trim()).filter(Boolean);
    assert.ok(lines[0].startsWith('#'), key);
    assert.ok(lines.some(l => !l.startsWith('#')), key);
    assert.doesNotMatch(t.code, /⟦/, key);
  }
});

test('marks sit where the plan has them; the A4 templates carry exactly one error and no mark', () => {
  const words = (k: string) => parseMarks(TEMPLATES[k].code).marks.map(m => m.word);
  assert.deepEqual(words('a1_zellen'), ['Befragte', 'Variablen']);
  assert.deepEqual(words('a2_idee2'), ['flüchtling']);
  assert.deepEqual(words('a2_idee3'), ['politik']);
  assert.deepEqual(words('a2_idee4'), ['einsam']);
  assert.deepEqual(words('a3_pt03'), ['rh08b']);
  for (const k of ['a1_dim', 'a2_idee1', 'a3_rh08b', ...BROKEN]) assert.deepEqual(words(k), [], k);
  assert.match(TEMPLATES.a4_1.code, /frequenzy\(allbus, rh09b\)$/);
  assert.match(TEMPLATES.a4_2.code, /find_var\(allbus, nachbar\)$/);
  assert.match(TEMPLATES.a4_3.code, /frequency\(allbus, Li04\)$/);
  assert.match(TEMPLATES.a4_4.code, /find_var\(allbus, "kirche"$/);
  for (const k of BROKEN) {
    assert.equal(R_CHECK[k].code, `${TEMPLATES[k].code.split('\n')[0]}\n${REPAIRED[k]}`, k);
  }
  assert.match(R_CHECK.a1_zellen.code, /zellen <- 5246 \* 579/);
  assert.match(R_CHECK.a2_idee2.code, /"fluecht"/);
  assert.match(R_CHECK.a3_pt03.code, /frequency\(allbus, pt03\)$/);
});

test('aggregates are internally consistent', () => {
  assert.equal(DIM.rows * DIM.cols, CELLS);
  assert.equal((CELLS / 60 / 60 / 24).toFixed(5), '35.15549');
  assert.deepEqual(freqTotals(PI08), { valid: 3507, missing: 1739, total: 5246 });
  assert.deepEqual(freqTotals(RH08B), { valid: 5030, missing: 216, total: 5246 });
  assert.deepEqual(freqTotals(PT03), { valid: 3592, missing: 1654, total: 5246 });
  assert.equal(5246 - PI08.rows.find(r => r.value === -11)!.n, G3_GEFRAGT.kind === 'number' ? G3_GEFRAGT.target : NaN);
  assert.equal(5246 - PT03.rows.find(r => r.value === -11)!.n, 3650);
});

test('the pi08 table has the percentages that frequency() prints', () => {
  const t = freqLines(PI08);
  assert.deepEqual(t.answers.map(r => [r.raw, r.valid, r.cum]), [['1.33', '2.00', '2.00'], ['5.15', '7.70', '9.69'], ['25.83', '38.64', '48.33'], ['34.54', '51.67', '100.00']]);
  assert.deepEqual(t.missings.map(r => r.raw), ['0.38', '31.40', '0.99', '0.38']);
  assert.deepEqual([t.validRaw, t.missingRaw], ['66.85', '33.15']);
});

test('questions carry the targets of the plan, read in R and German notation', () => {
  const targets = (k: keyof typeof QUESTIONS) => QUESTIONS[k].map(q => q.target);
  assert.deepEqual(targets('a1'), [5246, 579, '35', 'env']);
  assert.deepEqual(targets('a2'), ['rh08b', 5, 'risiko', 'pt03', 'neu']);
  assert.deepEqual(targets('a3'), ['viel', 178, 5030, 1596, 3592, 'split']);
  assert.deepEqual(targets('a4'), [248, 2, 1534, 11, 'wartet']);
  assert.deepEqual(REQUIRED, [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3]);
  const ids = ALL_QUESTIONS.map(q => q.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const q of ALL_QUESTIONS) {
    if (q.kind === 'choice') assert.ok(q.options.some(o => o.value === q.target), q.id);
    if (q.kind === 'number') assert.equal(q.tolerance ?? 0, 0, q.id);
    assert.ok(q.label && q.right && q.hint, q.id);
  }
  const q = (id: string) => ALL_QUESTIONS.find(x => x.id === id)!;
  assert.equal(judge(q('a1-befragte'), '5.246'), 'right');
  assert.equal(judge(q('a1-befragte'), '5246'), 'right');
  assert.equal(judge(q('a1-befragte'), '5246 Befragte'), 'right');
  assert.equal(judge(q('a3-gueltig-rh'), '5.030'), 'right');
  assert.equal(judge(q('a3-gueltig-pt'), '5030'), 'wrong');
  assert.equal(judge(q('g3-gefragt'), '3.599'), 'right');
  assert.equal(judge(q('a4-freunde'), ''), 'open');
});

test('choice options of a2-angst are built alike (no length hint)', () => {
  const q = QUESTIONS.a2.find(x => x.id === 'a2-angst')!;
  assert.ok(q.kind === 'choice');
  const lengths = q.options.map(o => o.label.length);
  assert.ok(Math.max(...lengths) - Math.min(...lengths) < 40, String(lengths));
});

test('predictions, help levels, sorter, tool assignment, error help and self-test are complete', () => {
  assert.deepEqual(Object.keys(PREDICTIONS), ['a1', 'a2', 'a3', 'a4']);
  assert.deepEqual(PREDICTIONS.a1.options, ['etwa 500', 'etwa 5.000', 'etwa 50.000', 'etwa 500.000']);
  for (const [k, steps] of Object.entries(HINTS)) {
    assert.equal(steps.length, 3, k);
    for (const s of steps) assert.doesNotMatch(s, /<\/?code>|&gt;|&lt;/, k);
  }
  // Level 2 of task 4 points to the sorter without naming the causes.
  assert.doesNotMatch(HINTS.a4[1], /Anführungszeichen|Klammer|Tippfehler/);
  assert.equal(ERROR_CASES.length, 7);
  assert.deepEqual(ERROR_CASES.map(c => c.target), ['A', 'B', 'B', 'C', 'D', 'E', 'F']);
  for (const c of ERROR_CASES) assert.ok(CAUSES.some(([v]) => v === c.target), c.code);
  assert.deepEqual(TOOL_QUESTIONS.map(t => t.target), ['start', 'find', 'freq', 'cb', 'dim']);
  for (const t of TOOL_QUESTIONS) assert.ok(TOOLS.some(([v]) => v === t.target));
  assert.equal(ERROR_HELP.length, 11);
  assert.equal(SELF_TEST.length, 5);
  for (const s of SELF_TEST) assert.ok(s.answer >= 0 && s.answer < s.options.length && s.why, s.question);
  assert.equal(LAB.length, 7);
  for (const w of LAB) assert.equal(w.output.startsWith('No variables'), w.hits.length === 0, w.word);
});

test('texts: no „·“, no „(fiktiv)“, no pipe before session 2', () => {
  const texts = JSON.stringify([ALL_QUESTIONS, HINTS, PREDICTIONS, ERROR_CASES, ERROR_HELP, SELF_TEST, LAB, ALT, TOOL_QUESTIONS]);
  assert.doesNotMatch(texts, /·/);
  assert.doesNotMatch(texts, /fiktiv/);
  for (const [k, a] of Object.entries(ALT)) assert.ok(a.length >= 40, k);
});

test('the script holds every part in the order of the plan, filled and repaired, without try-outs', () => {
  assert.match(SCRIPT, /^# Sitzung 1: Einstieg\n# Statistikatlas, Methoden Ib, ALLBUS 2023 \(ZA8831 v1\.3\.0\)\n# Markierte Stellen aus dem Atlas stehen hier mit ihrem Beispielwert\.\n/);
  assert.doesNotMatch(SCRIPT, /⟦|⟧|Probier-Werkstatt|frequenzy|Li04|Befragte \* Variablen/);
  assert.match(SCRIPT, /# ---- Startblock ----\n[\s\S]*allbus <- read_spss\("ZA8831_v1-3-0\.sav"\)\n# Findet R die Datei nicht: allbus <- read_spss\(file\.choose\(\)\)\n/);
  let at = -1;
  for (const k of SCRIPT_PARTS) {
    const i = SCRIPT.indexOf(`# ---- ${R_CHECK[k].title} ----`);
    assert.ok(i > at, k);
    at = i;
  }
  for (const line of ['zellen <- 5246 * 579', 'find_var(allbus, "fluecht")', 'find_var(allbus, "vertrauen")', 'frequency(allbus, pt03)', 'find_var(allbus, "kirche")']) assert.ok(SCRIPT.includes(line), line);
});

test('the R export holds every template (filled and repaired) and reads the file from ALLBUS_SAV', () => {
  const r = rScript(R_CHECK);
  assert.doesNotMatch(r, /⟦|⟧/);
  assert.equal(r.match(/read_spss\(/g)?.length, 1);
  assert.match(r, /allbus <- read_spss\(Sys\.getenv\("ALLBUS_SAV"\)\)/);
  for (const [key, t] of Object.entries(R_CHECK)) {
    const body = parseMarks(t.code).code.split('\n').filter(l => l.trim() && !/^library\(|read_spss\(/.test(l));
    for (const line of body) assert.ok(r.includes(line), `${key}: ${line}`);
  }
});

test('the 0.0351… in the hint is the truncated value of the constant, not typed by hand', () => {
  const exact = (DIM.rows / 1000) * DIM.cols / 86400;
  assert.equal(DAYS_WITH_POINT_TEXT, '0.0351');
  assert.equal(Number(DAYS_WITH_POINT_TEXT), Math.floor(exact * 1e4) / 1e4);
  assert.equal(DAYS_WITH_POINT, Math.round(exact * 1e4) / 1e4);
  assert.ok(JSON.stringify(QUESTIONS.a1).includes(`${DAYS_WITH_POINT_TEXT}…`));
});

/* =============================================================================================
   Lernpfad, Kursplan (26.11.2026): zum Anfassen, Fragen je Abschnitt, Lecks
   ============================================================================================= */

const R_SKRIPT = readFileSync(new URL('../../../docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/sitzung01-zahlen.R', import.meta.url), 'utf8');
const spalte = (name: string) => MINI.codebuch.findIndex(e => e.name === name);

test('Kursplan, zum Anfassen: die kleine Befragung ist stimmig und beantwortet keine Frage', () => {
  const { personen, codebuch, daten } = MINI;
  assert.equal(daten.length, personen);
  for (const zeile of daten) {
    assert.equal(zeile.length, codebuch.length);
    zeile.forEach((c, j) => assert.ok(codebuch[j].codes.some(([k]) => k === c), `${codebuch[j].name}: Code ${c} hat ein Wertelabel`));
  }
  // v02 nur an Personen mit v01 = 1: TNZ: FILTER genau dort, wo v01 = 2
  daten.forEach(z => assert.equal(z[1] === -10, z[0] === 2));
  const v02 = daten.map(z => z[1]);
  assert.deepEqual([v02.filter(c => c > 0).length, v02.filter(c => c === -9).length, v02.filter(c => c === -10).length], [5, 1, 2]);
  assert.equal(personen * codebuch.length, 40);
  // Aufgabe 1, Teil 1: Person 6 bei der Wohnung hat Code 4 = EHER ZUFRIEDEN; die Lesart „Anzahl“ nennt dieselbe Zahl als Personen.
  const zj = spalte(ANFASSEN_ZELLE.variable), zc = daten[ANFASSEN_ZELLE.person - 1][zj];
  assert.equal(zc, 4);
  assert.equal(codebuch[zj].codes.find(([k]) => k === zc)![1], 'EHER ZUFRIEDEN');
  assert.match(ANFASSEN_ZELLE.anzahl, /^Vier Personen/);
  assert.match(codebuch[zj].frage, /Wohnung/);
  // Wer die Spalte verwechselt, findet in der Zeile von Person 6 eine andere Antwort (v03 hat dort ebenfalls 4, aber TAEGLICH).
  assert.equal(codebuch[spalte('v03')].codes.find(([k]) => k === daten[5][spalte('v03')])![1], 'TAEGLICH');
  // Aufgabe 1, Teil 2: Gesundheit sehr wichtig (v04, Code 4) haben drei; die Anzahl ist weder der Code noch alle acht.
  const sj = spalte(ANFASSEN_SPALTE.variable), sc = codebuch[sj].codes.find(([, l]) => l === ANFASSEN_SPALTE.wertelabel)![0];
  const anzahl = daten.filter(z => z[sj] === sc).length;
  assert.deepEqual([sc, anzahl], [4, 3]);
  assert.match(codebuch[sj].frage, /Gesundheit/);
  // Keine Zahl der kleinen Befragung ist Ziel einer Zahlenfrage (Kern und Übungen), und kein ALLBUS-Name steckt im Beispiel.
  const gezeigt = new Set([personen, codebuch.length, 40, 5, 1, 2, 6, 3, 4]);
  for (const q of [...Object.values(QUESTIONS).flat(), ...UEBUNG_FRAGEN]) if (q.kind === 'number') assert.ok(!gezeigt.has(Number(q.target)) || ['a2-fluecht', 'a4-nachbar'].includes(q.id), q.id);
  const text = JSON.stringify(MINI);
  for (const v of ['rh08b', 'pt03', 'pt12', 'pt15', 'mp16', 'mi05', 'dp03', 'li04', 'SPLIT']) assert.ok(!text.includes(v), v);
  // Dieselben Codes stehen im R-Skript (Abschnitt „Lernpfad, Kursplan“).
  for (const [j, e] of codebuch.entries()) assert.ok(R_SKRIPT.includes(`${e.name} = c(${daten.map(z => z[j]).join(', ')})`), `${e.name} im R-Skript`);
});

test('Kursplan, Schätzfrage zur Stichprobe: Größenordnung, Stufen und R-Prüfung', () => {
  const { erwachsene, jeBefragte, alterMin } = GRUNDGESAMTHEIT;
  const je = erwachsene / DIM.rows;
  assert.ok(je >= jeBefragte && je < jeBefragte + 1000, `„gut ${jeBefragte}“ für ${je}`);
  assert.equal(alterMin, 18);
  const richtig = SCHAETZ_STUFEN.filter(s => s.wert === erwachsene);
  assert.equal(richtig.length, 1);
  assert.equal(richtig[0].rueck, '');
  for (const s of SCHAETZ_STUFEN.filter(x => x.wert !== erwachsene)) assert.ok(s.rueck.length > 20, s.text);
  assert.equal(SCHAETZ_STUFEN[0].wert, DIM.rows);
  for (let i = 1; i < SCHAETZ_STUFEN.length; i++) assert.ok(SCHAETZ_STUFEN[i].wert > SCHAETZ_STUFEN[i - 1].wert);
  // Die erste Stufe nennt die Zahl der Befragten nicht (der Regler steht erst nach a1-befragte offen, aber sicher ist sicher).
  assert.doesNotMatch(SCHAETZ_STUFEN[0].text, /\d/);
  for (const t of ['erwachsene <- 70e6', 'je_befragte >= 13000', 'je_befragte < 14000', 'min(alter[alter >= 0]) == 18']) assert.ok(R_SKRIPT.includes(t), t);
});

const LP_ALLE = Object.fromEntries([...Object.values(QUESTIONS).flat(), ...UEBUNG_FRAGEN].map(q => [q.id, q])) as Record<string, Question>;
const LP_Q: Question[] = Object.values(KERN_FRAGEN).flat().map(id => LP_ALLE[id]);
const lpRoh = (x: Question): [string, string][] => [
  ['Stamm', x.label], ['Hilfe', x.help ?? ''], ['Hinweis', x.hint], ['richtig', x.right], ['kurz', x.short ?? ''],
  ...(x.kind === 'choice' ? x.options.map(o => [`Option ${o.value}`, o.label] as [string, string]) : []),
];
const lpTexte = (x: Question): [string, string][] => lpRoh(x).map(([w, t]) => [w, lernpfadText(x.id, t)]);

test('Kursplan: Fragen je Abschnitt, Hilfen, Festlegungen, Selbsttest', () => {
  assert.ok(LP_Q.every(Boolean) && new Set(LP_Q.map(q => q.id)).size === LP_Q.length);
  const kern = KERN_FRAGEN.a1.length + KERN_FRAGEN.a2.length + KERN_FRAGEN.a3.length;
  assert.ok(kern >= 6 && kern <= 8, `Kern: ${kern} Fragen`);
  // Jede Atlas-Frage steht im Lernpfad, außer a2-bundestag (Begründung in content.ts, KERN_FRAGEN). a2-horoskop steht in Übung 3, in der
  // Lernpfad-Fassung aus UEBUNG_FRAGEN (Aufgaben-Abgleich 28.11.2026): gleiche Id, gleicher Zielwert, Optionen beschreiben das Label.
  const atlas = Object.values(QUESTIONS).flat().map(q => q.id);
  assert.deepEqual(atlas.filter(id => !LP_Q.some(q => q.id === id)), ['a2-bundestag']);
  const horoskopAtlas = QUESTIONS.a2.find(q => q.id === 'a2-horoskop')!, horoskop = LP_ALLE['a2-horoskop'];
  assert.notEqual(horoskop, horoskopAtlas);
  assert.equal(horoskop.target, horoskopAtlas.target);
  assert.equal(judge(horoskop, 'rh08b'), 'right');
  assert.equal(judge(horoskop, 'rh09b'), 'wrong');
  assert.ok(horoskop.kind === 'choice' && horoskop.options.every(o => !/\b(rh08b|rh09b|la01)\b/.test(o.label)), 'Optionen ohne Variablennamen');
  assert.ok(horoskop.right.includes(LABELS.rh08b) && LABELS.rh09b === 'HALTE VON: TAROT-KARTEN, WAHRSAGEN');
  assert.ok(R_SKRIPT.includes('rh08b = "HALTE VON: ASTROLOGIE, HOROSKOPE"') && R_SKRIPT.includes('n_code("rh08b", -11) == 0'));
  // Übung 3, Festlegung (alte Festlegung von Aufgabe 3, jetzt für die Horoskop-Frage): eigene Id, Optionen wie a3-fest, Auflösung „allen“.
  assert.equal(VORHERSAGE_LERNPFAD.u3.id, 'u3-fest');
  assert.deepEqual(VORHERSAGE_LERNPFAD.u3.options, PREDICTIONS.a3.options);
  assert.match(AUFLOESUNG_LERNPFAD.u3, /^Allen:/);
  assert.deepEqual(Object.keys(HINTS_LERNPFAD).sort(), Object.keys(KERN_FRAGEN).sort());
  for (const [k, h] of Object.entries(HINTS_LERNPFAD)) { assert.equal(h.length, 3, k); for (const t of h) assert.doesNotMatch(t, /Grundlage|·|<\/?code>/, k); }
  for (const q of LP_Q) for (const [wo, t] of lpTexte(q)) assert.doesNotMatch(t, /Grundlage/, `${q.id} ${wo}`);
  assert.equal(SELF_TEST_LERNPFAD.length, SELF_TEST.length + 1);
  for (const t of SELF_TEST_LERNPFAD) { assert.ok(t.answer >= 0 && t.answer < t.options.length && t.why); assert.doesNotMatch(t.why, /Grundlage|Vorweg/); }
  assert.match(SELF_TEST_LERNPFAD[2].question, new RegExp(`TNZ: FILTER‘ bei ${TNZ.lm30Filter}`));
  assert.doesNotMatch(JSON.stringify(SELF_TEST_LERNPFAD), /GEMEINSAM|SPLIT/);
  assert.doesNotMatch(JSON.stringify([TEXT_LERNPFAD, HINTS_LERNPFAD, SELF_TEST_LERNPFAD, AUFLOESUNG_LERNPFAD, UEBUNG_FRAGEN, MINI, SCHAETZ_STUFEN]), /fiktiv|·/i);
  // Übung 2, Idee 3: pt12 ist die Bundesregierung (Label im R-Skript geprüft).
  assert.equal(LABELS.pt12, 'VERTRAUEN: BUNDESREGIERUNG');
  assert.equal(judge(LP_ALLE['a2-regierung'], 'pt12'), 'right');
  assert.equal(judge(LP_ALLE['a2-regierung'], 'pt03'), 'wrong');
  assert.ok(R_SKRIPT.includes('pt12 = "VERTRAUEN: BUNDESREGIERUNG"'));
});

/** Was der Lernpfad außerhalb der Fragen zeigt: kapitel.js (mit Attrappen ausgewertet; ohne Auflösungen der Festlegungen, die erst nach
 *  allen richtigen Fragen erscheinen, und ohne Code der Vorlagen), dazu der Quelltext von inhalt.tsx, mitnehmen.tsx und anfassen.tsx. */
function seitenTexte(): [string, string][] {
  const D = JSON.parse(JSON.stringify(INHALT)) as Record<string, unknown>;
  const ctx: Record<string, unknown> = { console, document: { addEventListener() { /* Attrappe */ }, getElementById: () => null } };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(readFileSync(new URL('../../../lernpfad/kapitel/k01/kapitel.js', import.meta.url), 'utf8'), ctx);
  const kap = (ctx.window as { KAPITEL: (h: unknown) => { TASKS: Record<string, unknown>[]; FREI: Record<string, unknown> } }).KAPITEL({
    D, T: D.TEMPLATES, esc: (x: string) => String(x),
    warum: (label: string, html: string) => ({ label, html }), denk: (label: string, o: unknown) => ({ label, o }),
    probier: (label: string, html: string) => ({ label, html }),
  });
  const aus: [string, string][] = [];
  const sammle = (x: unknown, wo: string) => {
    if (typeof x === 'string') aus.push([wo, x]);
    else if (Array.isArray(x)) x.forEach((v, i) => sammle(v, `${wo}[${i}]`));
    else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (k !== 'fragen' && k !== 'aufloesung' && k !== 'code') sammle(v, `${wo}.${k}`);
  };
  for (const t of kap.TASKS) sammle(t, `kapitel.js ${t.id}`);
  sammle(kap.FREI, 'kapitel.js FREI');
  for (const f of ['inhalt.tsx', 'mitnehmen.tsx', 'anfassen.tsx']) aus.push([f, readFileSync(new URL(`../../../lernpfad/kapitel/k01/${f}`, import.meta.url), 'utf8')]);
  assert.ok(aus.length > 100, `Seitentexte gefunden: ${aus.length}`);
  return aus;
}

test('Kursplan: kein Text einer Frage, keine Hilfe und kein Seitentext nennt die Antwort einer anderen Frage', () => {
  // Trefferzahlen sind kleine Zahlen, die überall vorkommen (11 in jedem −11 TNZ: SPLIT, 5 als „5.000“ in der Festlegung von Aufgabe 1):
  // Ihr Stück ist darum „n Treffer“.
  const TREFFER: Record<string, string[]> = { 'a4-kirche': ['11 Treffer'], 'a2-fluecht': ['5 Treffer'], 'a4-nachbar': ['2 Treffer'] };
  const antwort = (x: Question) => TREFFER[x.id] ?? antwortTokens(x, t => lernpfadText(x.id, t));
  // Abgeleitete Stücke: der Code der Horoskop-Frage als Zelle, die Antwort von a3-split als „gefragt wurden“-Zahl.
  const abgeleitet: Record<string, string[]> = { 'a3-split': ['3.650', '3650'], 'a3-code1': ['1 = VIEL', '1 [VIEL]'], 'a2-regierung': ['VERTRAUEN: BUNDESREGIERUNG'] };
  const immer: [string, string][] = [
    ...Object.entries(HINTS_LERNPFAD).map(([k, h]) => [`Hilfe Stufe 1 ${k}`, h[0]] as [string, string]),
    ...SELF_TEST_LERNPFAD.map(t => ['Selbsttest', `${t.question} ${t.options.join(' ')} ${t.why}`] as [string, string]),
    ...seitenTexte(),
  ];
  assert.deepEqual(antwortLecks({ fragen: LP_Q, texte: lpTexte, antwort, abgeleitet, immer }), []);
  // Hilfen der Stufe 2 und 3 nennen nur Antworten ihres eigenen Abschnitts.
  const fremd: string[] = [];
  for (const [k, h] of Object.entries(HINTS_LERNPFAD)) for (const q of LP_Q.filter(x => !(KERN_FRAGEN as Record<string, readonly string[]>)[k].includes(x.id))) {
    for (const tok of [...antwort(q), ...(abgeleitet[q.id] ?? [])]) for (const [i, t] of h.entries()) if (i > 0 && nennt(t, tok)) fremd.push(`Hilfe ${k} Stufe ${i + 1} nennt ${q.id}: ${tok}`);
  }
  assert.deepEqual(fremd, []);
  // Gegenprobe: Ohne die Ersetzungen schlägt die Prüfung an (a3-gueltig-rh nennt die Zahl aller Befragten, die Antwort von a1-befragte).
  const ohne = antwortLecks({ fragen: LP_Q, texte: lpRoh, antwort, abgeleitet });
  assert.ok(ohne.some(l => l.startsWith('a3-gueltig-rh richtig nennt die Antwort von a1-befragte')), 'Gegenprobe a3-gueltig-rh');
  assert.ok(ohne.some(l => l.startsWith('a1-env richtig nennt die Antwort von a1-befragte')), 'Gegenprobe a1-env');
  // Gegenprobe Seitentexte: die Atlas-Fassung von a2-horoskop würde von der Vorlage in Übung 3 verraten (darum fragt die Lernpfad-Fassung
  // nach dem Label, nicht nach dem Namen).
  const horoskopAtlas = QUESTIONS.a2.find(q => q.id === 'a2-horoskop')!;
  const mitHoroskop = antwortLecks({ fragen: [...LP_Q.filter(q => q.id !== 'a2-horoskop'), horoskopAtlas], texte: lpTexte, antwort, immer: seitenTexte() });
  assert.ok(mitHoroskop.some(l => l.includes('nennt die Antwort von a2-horoskop')), 'Gegenprobe a2-horoskop');
  // Jede Ersetzung trifft auch etwas (sonst ist ein Wortlaut aus content.ts veraltet).
  assert.deepEqual(veralteteErsetzungen(TEXT_LERNPFAD, id => lpRoh(LP_ALLE[id]).map(([, t]) => t).join('\n')), []);
});

test('Kursplan: kein offener Text (Verstehen, Mitnehmen, Seitentexte, Fragen, Selbsttest) nennt eine Lösung der Teile zum Anfassen', () => {
  // Zugeklappte Stellen „Zum Nachlesen nach …“ in Verstehen öffnet man erst nach dem Teil; sie zählen nicht als offen.
  const ohneNachlesen = (t: string) => t.replace(/<MoreDetail summary="Zum Nachlesen nach[\s\S]*?<\/MoreDetail>/g, '');
  const offen: [string, string][] = [
    ...seitenTexte().filter(([wo]) => wo !== 'anfassen.tsx').map(([wo, t]) => [wo, ohneNachlesen(t)] as [string, string]),
    ...LP_Q.flatMap(q => lpTexte(q).map(([wo, t]) => [`Frage ${q.id} ${wo}`, t] as [string, string])),
    ...Object.entries(HINTS_LERNPFAD).map(([k, h]) => [`Hilfe Stufe 1 ${k}`, h[0]] as [string, string]),
    ...SELF_TEST_LERNPFAD.map(t => ['Selbsttest', `${t.question} ${t.options.join(' ')} ${t.why}`] as [string, string]),
  ];
  const pruefe = (liste: [string, string][]) => {
    const funde: string[] = [];
    for (const [wo, t] of liste) {
      // Schätzfrage: die Größe der Grundgesamtheit und „pro Befragte“.
      if (/70 Millionen|13\.000/.test(t)) funde.push(`${wo}: Größe der Grundgesamtheit`);
      // Teil 1: der Code von Person 6 bei der Wohnung und sein Wertelabel.
      if (/EHER ZUFRIEDEN/.test(t)) funde.push(`${wo}: Wertelabel aus Teil 1`);
      for (const satz of t.split(/(?<=[.!?;])\s+|\n/)) {
        // Teil 2: drei Personen mit SEHR WICHTIG.
        if (/SEHR WICHTIG|Gesundheit/.test(satz) && /\b3\b|\bdrei\b/.test(satz)) funde.push(`${wo}: „${satz.trim().slice(0, 90)}“`);
        // Aufgabe 3: welche Personen gültig, ohne Antwort oder nicht gefragt sind, und wie viele.
        if (/Person(en)? \d/.test(satz) && /TNZ|KEINE ANGABE|gefragt|gültig|fehl/.test(satz)) funde.push(`${wo}: „${satz.trim().slice(0, 90)}“`);
        if (/\b\d (der|von) (8|acht)\b/.test(satz)) funde.push(`${wo}: „${satz.trim().slice(0, 90)}“`);
      }
    }
    return funde;
  };
  assert.deepEqual(pruefe(offen), []);
  // Gegenprobe: das Element selbst (nach dem Prüfen) und die zugeklappte Stelle in Verstehen schlagen an.
  const anfassen = seitenTexte().find(([wo]) => wo === 'anfassen.tsx')!;
  assert.ok(pruefe([anfassen]).length > 0, 'Gegenprobe anfassen.tsx');
});

test('Kursplan: Verstehen zeigt die Größe des ALLBUS und die Bedeutung von TNZ: SPLIT erst nach der richtigen Antwort (Gegenlesung K01, Nr. 1 und 2)', () => {
  const inhalt = readFileSync(new URL('../../../lernpfad/kapitel/k01/inhalt.tsx', import.meta.url), 'utf8');
  const kapitel = readFileSync(new URL('../../../lernpfad/kapitel/k01/kapitel.js', import.meta.url), 'utf8');
  // Das Bild der Klimafrage (Zeile Total = alle Befragten) steht nur in der Hülle NachBefragten, auch im „?“-Fenster von a3-3.
  assert.equal((inhalt.match(/<FrequencyTable \/>/g) ?? []).length, (inhalt.match(/<NachBefragten><FrequencyTable \/><\/NachBefragten>/g) ?? []).length);
  assert.doesNotMatch(kapitel, /bild: 'FrequencyTable'/);
  assert.match(inhalt, /BILDER = \{[^}]*FrequencyTableGesperrt/);
  // Zahlen, aus denen sich die Zahl der Befragten ergibt (3.507 + 1.739, 3.599 + 1.647), stehen nur in Abschnitten hinter NachBefragten.
  const offenOhneSperre = inhalt.replace(/<NachBefragten>[\s\S]*?<\/NachBefragten>/g, '');
  for (const z of ['3.507', '1.739', '3.599', '5246', '5.246']) assert.ok(!offenOhneSperre.includes(z), z);
  // Die Bedeutung von TNZ: SPLIT („nur in einer Fassung“) steht nur hinter NachTnz; kein Text nennt die Größe der Grundgesamtheit.
  const ohneTnz = inhalt.replace(/<NachTnz[\s\S]*?<\/NachTnz>/g, '');
  assert.doesNotMatch(ohneTnz, /Fassung/);
  assert.doesNotMatch(inhalt, /Zum Nachlesen nach|GRUNDGESAMTHEIT/);
});

test('Nachbesserung Aufgaben-Abgleich (Gegenlesung Befund 3): Festlegungen mit neuem Gegenstand haben eigene Schritt-Ids', () => {
  // Die Engine merkt sich „erledigt“ je Schritt-Id; mit der alten Id sähe die neue Festlegung bei altem Speicherstand erledigt aus, ohne Wahl.
  const js = readFileSync(new URL('../../../lernpfad/kapitel/k01/kapitel.js', import.meta.url), 'utf8');
  const inhalt = readFileSync(new URL('../../../lernpfad/kapitel/k01/inhalt.tsx', import.meta.url), 'utf8');
  assert.match(js, /\{ id: 'u3-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: fest\('u3'\)/);
  assert.match(inhalt, /'#u3-p'/);
  assert.doesNotMatch(js, /id: 'a3-p'/);
  assert.doesNotMatch(inhalt, /#a3-p\b/);
});
