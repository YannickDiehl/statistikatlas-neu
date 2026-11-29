import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import * as INHALT from './content';
import { antwortLecks, antwortTokens, nennt, veralteteErsetzungen } from '../../tasks/kit/antwortLecks';
import { rStyleProblems } from '../../tasks/kit/rStyle';
import { judge, type Question } from '../answers';
import { parseMarks } from '../workshop/editor';
import { rScript } from '../../../scripts/chapter-r-export';
import {
  A1_CODES, ALT, ANFASSEN_BOGEN, CELL_KINDS, CELLS, CONVENTION, CONVERT_STATES, CONVERT_STONES, ERROR_HELP, G1_TURM, G1_TURM_WRONG, G2_EINS, G2_MITTEL, G4_VERLUST,
  HINTS, MODE, PREDICTIONS, QUESTIONS, REQUIRED, SCRIPT, SCRIPT_PARTS, SELF_TEST, SHEET_QUESTIONS, SHEETS, TEMPLATES,
  ANFASSEN_PERSON, ANFASSEN_PERSON_CODES, SKALEN_KARTEN, SKALEN_FELDER, WAS_GEHT, WAS_GEHT_LOESUNG, KERN_FRAGEN, TEXT_LERNPFAD, VERWEISE_LERNPFAD,
  HINTS_LERNPFAD, SELF_TEST_LERNPFAD, VORHERSAGE_LERNPFAD, AUFLOESUNG_LERNPFAD, lernpfadText, UEBUNG1_FRAGEN, UEBUNG4_FRAGEN, ONLINE, WAS_GEHT_TEXT,
} from './content';

const ALL_TASK_QUESTIONS = [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3, ...QUESTIONS.a4];
const FOUNDATION_QUESTIONS = [G1_TURM, G2_EINS, G2_MITTEL, G4_VERLUST, ...SHEET_QUESTIONS, ...CONVENTION];
const KEYS = ['start', 'rlesen', 'a1', 'a2a', 'a2b', 'a2c', 'a3', 'a4', 'frei_a1', 'frei_a2', 'frei_a3', 'frei_a4'];

test('all templates of the plan are there, the four free ones marked as try-out', () => {
  assert.deepEqual(Object.keys(TEMPLATES).sort(), [...KEYS].sort());
  for (const [key, t] of Object.entries(TEMPLATES)) {
    assert.ok(t.title.length > 0, key);
    assert.equal(!!t.tryOut, key.startsWith('frei_'), key);
  }
});

test('every template passes the R style check of the learning path', () => {
  for (const [key, t] of Object.entries(TEMPLATES)) assert.deepEqual(rStyleProblems(parseMarks(t.code).code), [], key);
});

test('templates follow the session conventions: %>%, no !is.na, no ifelse, tidyverse before mariposa', () => {
  for (const [key, t] of Object.entries(TEMPLATES)) {
    assert.doesNotMatch(t.code, /\|>/, key);
    assert.doesNotMatch(t.code, /!\s*is\.na/, key);
    assert.doesNotMatch(t.code, /ifelse/, key);
    assert.doesNotMatch(t.code, /to_label|drop_na/, `${key}: no conversion and no drop_na in session 2`);
  }
  assert.match(TEMPLATES.start.code, /library\(tidyverse\)\nlibrary\(mariposa\)/);
});

/** Objects a template uses: names before `%>%`, as first argument of codebook(), or alone on a line. */
function usedObjects(code: string): string[] {
  const used = new Set<string>();
  for (const m of code.matchAll(/^\s*([A-Za-z_][\w.]*)\s*%>%/gm)) used.add(m[1]);
  for (const m of code.matchAll(/<-\s*([A-Za-z_][\w.]*)\s*%>%/g)) used.add(m[1]);
  for (const m of code.matchAll(/codebook\(\s*([A-Za-z_][\w.]*)/g)) used.add(m[1]);
  for (const m of code.matchAll(/^([A-Za-z_][\w.]*)\s*$/gm)) used.add(m[1]);
  return [...used];
}

test('every template only uses objects it creates itself (plus allbus)', () => {
  for (const [key, t] of Object.entries(TEMPLATES)) {
    const code = parseMarks(t.code).code.split('\n').filter(l => !l.trim().startsWith('#')).join('\n');
    const made = new Set([...code.matchAll(/^([A-Za-z_][\w.]*)\s*<-/gm)].map(m => m[1]));
    for (const name of usedObjects(code)) assert.ok(name === 'allbus' || made.has(name), `${key}: ${name} is not created in the template`);
  }
  // the mark in a3 may be swapped for allbus: both work
  assert.deepEqual(usedObjects(parseMarks(TEMPLATES.a3.code).code.replace('codebook(papier', 'codebook(allbus')).sort(), ['allbus']);
});

test('marks sit where the plan has them', () => {
  const words = (k: string) => parseMarks(TEMPLATES[k].code).marks.map(m => m.word);
  assert.deepEqual(words('a2c'), ['2']);
  assert.deepEqual(words('a3'), ['papier']);
  for (const k of ['start', 'rlesen', 'a1', 'a2a', 'a2b', 'a4']) assert.deepEqual(words(k), [], k);
});

test('every try-out template starts with an executable suggestion', () => {
  for (const [key, t] of Object.entries(TEMPLATES).filter(([, t]) => t.tryOut)) {
    const lines = t.code.split('\n').map(l => l.trim()).filter(Boolean);
    assert.ok(lines[0].startsWith('# Eine Idee'), key);
    assert.ok(lines.some(l => !l.startsWith('#')), key);
    assert.doesNotMatch(t.code, /⟦/, key);
  }
});

test('questions carry the targets of the plan', () => {
  const targets = (qs: Question[]) => qs.map(q => q.target);
  assert.deepEqual(targets(QUESTIONS.a1), ['zahl', 7, 4, 2, 'ja']);
  assert.deepEqual(targets(QUESTIONS.a2), [5246, 4, 1656, 'reihen', 'papier']);
  assert.deepEqual(targets(QUESTIONS.a3), [24, 24, 'papier', 858, 798, 'version']);
  assert.deepEqual(targets(QUESTIONS.a4), ['dbl', 'chr', 'code', 'nein', 'mail']);
  assert.deepEqual(ALL_TASK_QUESTIONS.map(q => q.id), [
    'a1_age', 'a1_educ', 'a1_ep03', 'a1_id02', 'a1_rang', 'a2_reihen', 'a2_code', 'a2_papier', 'a2_was', 'a2_wer',
    'a3_mfn_papier', 'a3_mfn_alle', 'a3_wo', 'a3_st01', 'a3_pt03', 'a3_split', 'a4_respid', 'a4_doi', 'a4_mode', 'a4_rechnen', 'a4_wort',
  ]);
  assert.deepEqual(REQUIRED, [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3]);
  const ids = [...ALL_TASK_QUESTIONS, ...FOUNDATION_QUESTIONS].map(q => q.id).concat(CELLS.map(c => c.id));
  assert.equal(new Set(ids).size, ids.length, 'ids unique');
  for (const q of [...ALL_TASK_QUESTIONS, ...FOUNDATION_QUESTIONS]) {
    if (q.kind === 'choice') assert.ok(q.options.some(o => o.value === q.target), q.id);
    if (q.kind === 'number') { assert.ok(Number.isInteger(q.target) && q.target > 0, q.id); assert.equal(q.tolerance, undefined, q.id); }
    assert.ok(q.label && q.right && q.hint, q.id);
    assert.doesNotMatch(`${q.right} ${q.hint}`, /\{Tipp\}/, q.id);
  }
  for (const q of ALL_TASK_QUESTIONS) assert.ok(q.help && q.short, `${q.id}: Hilfezeile and short name`);
});

test('answers in R and German notation are read', () => {
  const q = (id: string) => ALL_TASK_QUESTIONS.find(x => x.id === id)!;
  for (const s of ['5246', '5.246', '5246 Reihen']) assert.equal(judge(q('a2_reihen'), s), 'right', s);
  // answers.ts reads „5,246“ as 5,246 (German decimal), not as R's thousands: the help line asks for 5246 or 5.246.
  assert.match(q('a2_reihen').help!, /tipp die Zahl als 5246 oder 5\.246/);
  assert.equal(judge(q('a2_reihen'), '579'), 'wrong');
  assert.equal(judge(q('a2_papier'), '1.656'), 'right');
  assert.equal(judge(q('a2_papier'), '2003'), 'wrong');
  assert.equal(judge(q('a3_st01'), '858'), 'right');
  assert.equal(judge(q('a1_ep03'), ''), 'open');
});

test('feedback for the typical wrong numbers sits in specialInput (579, 2.003, 5.246, ep03 = 2, educ = 5)', () => {
  const q = (id: string) => ALL_TASK_QUESTIONS.find(x => x.id === id)!;
  const own = (id: string, input: string) => (q(id) as { specialInput?: Record<string, string> }).specialInput?.[input] ?? '';
  assert.match(own('a2_reihen', '579'), /579 sind die Variablen/);
  assert.match(own('a2_papier', '2003'), /2\.003 sind die Interviews/);
  assert.match(own('a2_papier', '5246'), /noch der ganze ALLBUS/);
  assert.match(own('a1_ep03', '2'), /2 wäre GUT/);
  assert.match(own('a1_educ', '5'), /5 ist HOCHSCHULREIFE/);
});

test('predictions: four tasks, each a radio group quoted at its question', () => {
  assert.deepEqual(Object.keys(PREDICTIONS), ['a1', 'a2', 'a3', 'a4']);
  for (const p of Object.values(PREDICTIONS)) assert.equal(p.options.length, 3, p.id);
});

test('foundation questions: per-option feedback and the sheets of 3a', () => {
  assert.equal(judge(G1_TURM, '5246'), 'right');
  assert.deepEqual(Object.keys(G1_TURM_WRONG).sort(), ['579', 'geantwortet']);
  assert.equal(judge(G2_EINS, '1'), 'right');
  assert.equal(judge(G2_MITTEL, 'nichts'), 'right');
  assert.equal(judge(G4_VERLUST, 'grund'), 'right');
  assert.deepEqual(SHEETS.map(s => s.target), ['0', '-9', '-42', '-11']);
  assert.deepEqual(CONVENTION.map(q => q.target), ['fehler', 'konvention', 'fehler']);
  for (const q of FOUNDATION_QUESTIONS) assert.doesNotMatch(q.right, /^Genau/, `${q.id}: ChoiceCheck already says „Richtig.“`);
});

test('overview cells and conversion states', () => {
  assert.equal(CELLS.length, 6);
  assert.equal(CELL_KINDS.length, 4);
  assert.deepEqual(CELLS.map(c => c.answer), [0, 2, 1, 3, 2, 0]);
  assert.deepEqual(CONVERT_STATES.map(s => s.type), ['dbl+lbl', 'fct', 'dbl']);
  assert.equal(CONVERT_STONES.filter(c => c.empty).length, 1);
});

test('hints: three levels, code in backticks, solution numbers in level 3', () => {
  for (const [k, steps] of Object.entries(HINTS)) {
    assert.equal(steps.length, 3, k);
    for (const s of steps) assert.doesNotMatch(s, /<\/?code>|&gt;|&lt;/, k);
  }
  assert.match(HINTS.a2[2], /1\.656/);
  assert.match(HINTS.a3[2], /858.*798.*638.*202.*357/);
});

test('self-test, error help and the take-away script are complete', () => {
  assert.equal(SELF_TEST.length, 5);
  for (const s of SELF_TEST) assert.ok(s.answer >= 0 && s.answer < s.options.length && s.why, s.question);
  assert.equal(ERROR_HELP.length, 7);
  assert.match(SCRIPT, /^# Sitzung 2: Vom Fragebogen zum Datensatz\n/);
  assert.doesNotMatch(SCRIPT, /⟦|⟧/);
  assert.deepEqual(SCRIPT_PARTS, ['start', 'rlesen', 'a1', 'a2a', 'a2b', 'a2c', 'a3', 'a4']);
  assert.match(SCRIPT, /# Für die Papierbögen: die 2 gegen den Code für MAIL tauschen\n# Nur die Befragten mit einem Code in mode behalten\nauswahl <- allbus %>%\n {2}filter\(mode == 2\)/);
  assert.match(SCRIPT, /codebook\(papier, pa01, st01, pt03\)/);
  assert.doesNotMatch(SCRIPT, /Eine Idee/);
});

test('texts: no „·“, no „(fiktiv)“, the constructed examples say so', () => {
  const all = JSON.stringify({ QUESTIONS, HINTS, ALT, SHEETS, CELLS, SELF_TEST, ERROR_HELP, PREDICTIONS, CONVERT_STATES });
  assert.doesNotMatch(all, /·/);
  assert.doesNotMatch(all, /fiktiv/i);
  for (const [k, a] of Object.entries(ALT)) assert.ok(a.length >= 40, k);
  assert.match(ALT.filterSex, /ein Beispiel mit sechs Befragten/);
  assert.match(ALT.bogenA2, /ausgedachtes Beispiel/);
  assert.match(ALT.split, /ein Beispiel/);
  assert.equal(MODE.n[2] + MODE.n[3] + MODE.n[4], 5246);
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

test('„Zum Anfassen“ (Aufgabe 1): the constructed questionnaire is consistent and gives away no answer of the tasks', () => {
  const { fragen, andere, keineAngabe } = ANFASSEN_BOGEN;
  assert.equal(fragen.length, 4);
  for (const f of fragen) {
    const gueltig = f.bereich ? null : new Set(f.wertelabels.map(([c]) => c));
    const fehlend = new Set(f.missing.map(([c]) => c));
    assert.ok(fehlend.has(keineAngabe), `${f.name}: −9 KEINE ANGABE for an empty answer`);
    for (const [c] of f.missing) assert.ok(c < 0, `${f.name}: missing codes are negative`);
    if (f.bereich) assert.equal(f.antworten.length + f.wertelabels.length, 0, `${f.name}: a written number has no value labels`);
    else {
      // Every box has exactly one code with a value label (valid or missing), and every valid code has a box.
      for (const a of f.antworten) assert.ok(gueltig!.has(a.code) || fehlend.has(a.code), `${f.name}: ${a.text}`);
      assert.deepEqual([...gueltig!].sort(), f.antworten.map(a => a.code).filter(c => c > 0).sort(), f.name);
      assert.deepEqual(f.wertelabels.map(([c]) => c), [...f.wertelabels.map(([c]) => c)].sort((a, b) => a - b), `${f.name}: ascending`);
    }
    for (const zeile of andere) {
      const c = zeile[fragen.indexOf(f)];
      assert.ok(fehlend.has(c) || (f.bereich ? Number.isInteger(c) && c >= f.bereich[0] && c <= f.bereich[1] : gueltig!.has(c)), `${f.name}: ${c}`);
    }
  }
  // The first box of sport is not code 1: the direction comes from the codebook only.
  assert.notEqual(fragen[2].antworten[0].code, 1);
  // Other rows show both missing codes, so stage „Wenn eine Antwort fehlt“ always has something to show.
  assert.ok(andere.flat().includes(-9) && andere.flat().includes(-8));
  // Nothing from the tasks: no ALLBUS variable of tasks 1 to 4, no value label of task 1, no missing code asked in tasks 1 and 3.
  const text = JSON.stringify(ANFASSEN_BOGEN);
  for (const name of ['age', 'educ', 'ep03', 'id02', 'mode', 'pa01', 'st01', 'pt03', 'respid', 'doi', 'pa02a', 'pv01', 'ls01', 'sex'])
    assert.ok(!fragen.some(f => f.name === name), name);
  for (const label of [A1_CODES.educ.pupilLabel, A1_CODES.educ.abiturLabel, A1_CODES.ep03.badLabel, A1_CODES.id02.workingLabel, A1_CODES.age.missing.label, 'SEHR GUT', 'MAIL', 'MFN', 'TNZ'])
    assert.doesNotMatch(text, new RegExp(label), label);
  for (const code of [-11, -32, -42, -50]) assert.ok(!fragen.some(f => f.missing.some(([c]) => c === code)) && !andere.flat().includes(code), String(code));
  assert.doesNotMatch(text, /·|fiktiv/i);
});

/* ---------- Lernpfad, Kursplan (26.11.2026) ---------- */

/** Die Fragen, die der Lernpfad zeigt: Kern, Übung 1 mit den Online-Befragten (UEBUNG1_FRAGEN), Übung 2 und 3, Übung 4 mit a1_id02 und
 *  u1_keine (UEBUNG4_FRAGEN, Aufgaben-Abgleich 28.11.2026). a2_code und a2_papier stehen nur auf der Atlas-Seite. */
const LP_ALLE = Object.fromEntries([...Object.values(QUESTIONS).flat(), ...UEBUNG1_FRAGEN, ...UEBUNG4_FRAGEN].map(q => [q.id, q]));
const LP_Q: Question[] = [...KERN_FRAGEN.a1, ...KERN_FRAGEN.a3, ...KERN_FRAGEN.a2, ...KERN_FRAGEN.u2, ...QUESTIONS.a4.map(q => q.id), ...KERN_FRAGEN.u1].map(id => LP_ALLE[id]);
const lpRoh = (x: Question): [string, string][] => [
  ['Stamm', x.label], ['Hilfe', x.help ?? ''], ['Hinweis', x.hint], ['richtig', x.right], ['kurz', x.short ?? ''],
  ...(x.kind === 'choice' ? x.options.map(o => [`Option ${o.value}`, o.label] as [string, string]) : []),
  ...Object.entries((x as { specialInput?: Record<string, string> }).specialInput ?? {}).map(([k, t]) => [`Sonderfall ${k}`, t] as [string, string]),
  ...Object.entries((x as { wrongByOption?: Record<string, string> }).wrongByOption ?? {}).map(([k, t]) => [`zur Option ${k}`, t] as [string, string]),
];
const lpTexte = (x: Question): [string, string][] => lpRoh(x).map(([w, t]) => [w, lernpfadText(x.id, t)]);

test('Kursplan: Fragen je Abschnitt, Hilfen, Festlegungen, Selbsttest', () => {
  assert.deepEqual([...KERN_FRAGEN.a1], QUESTIONS.a1.map(q => q.id).filter(id => id !== 'a1_id02'));
  // Übung 4: a1_id02 und die Zahl der Befragten mit −50 KEINER DER SCHICHTEN (R-Skript „id02 -50 n“).
  assert.deepEqual([...KERN_FRAGEN.u1], ['a1_id02', 'u1_keine']);
  assert.equal(LP_ALLE.u1_keine.target, A1_CODES.id02.noneN);
  assert.equal(judge(LP_ALLE.u1_keine, '15'), 'right');
  assert.equal(judge(LP_ALLE.a1_id02, '2'), 'right');
  assert.ok(readFileSync(new URL('../../../docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/sitzung02-zahlen.R', import.meta.url), 'utf8').includes('check("id02 -50 n", n_code(allbus, "id02", -50), 15)'));
  // Jede Atlas-Frage steht im Lernpfad, außer a2_code und a2_papier (ersetzt durch die Online-Fragen in Übung 1).
  assert.deepEqual(Object.values(QUESTIONS).flat().map(q => q.id).filter(id => !LP_Q.some(q => q.id === id)), ['a2_code', 'a2_papier']);
  for (const id of KERN_FRAGEN.a2) assert.ok(LP_ALLE[id], id);
  assert.ok(LP_Q.every(Boolean) && new Set(LP_Q.map(q => q.id)).size === LP_Q.length);
  assert.deepEqual([...KERN_FRAGEN.a3, ...KERN_FRAGEN.u2].sort(), QUESTIONS.a3.map(q => q.id).sort());
  const kern = KERN_FRAGEN.a1.length + KERN_FRAGEN.a3.length;
  assert.ok(kern >= 6 && kern <= 8, `Kern: ${kern} Fragen`);
  for (const [k, h] of Object.entries(HINTS_LERNPFAD)) { assert.equal(h.length, 3, k); for (const t of h) assert.doesNotMatch(t, /Grundlage|·|<\/?code>/, k); }
  assert.deepEqual(Object.keys(VORHERSAGE_LERNPFAD), ['a2', 'a3', 'a4']);
  assert.doesNotMatch(VORHERSAGE_LERNPFAD.a2.prompt, /5\.246/);
  for (const k of ['a2', 'a3', 'a4'] as const) assert.deepEqual(VORHERSAGE_LERNPFAD[k].options, PREDICTIONS[k].options, k);
  assert.equal(SELF_TEST_LERNPFAD.length, SELF_TEST.length + 1);
  for (const t of SELF_TEST_LERNPFAD) { assert.ok(t.answer >= 0 && t.answer < t.options.length && t.why); assert.doesNotMatch(t.why, /Grundlage|Aufgabe 4|Aufgabe 3/); }
  for (const q of LP_Q) for (const [wo, t] of lpTexte(q)) assert.doesNotMatch(t, /Grundlage|Aufgabe [34]\b/, `${q.id} ${wo}`);
  assert.doesNotMatch(JSON.stringify([TEXT_LERNPFAD, VERWEISE_LERNPFAD, HINTS_LERNPFAD, SELF_TEST_LERNPFAD, AUFLOESUNG_LERNPFAD, SKALEN_KARTEN, SKALEN_FELDER, WAS_GEHT]), /fiktiv|·/i);
});

test('Kursplan, Übung 1: die Online-Befragten (Gegenlesung K02, Befund 6)', () => {
  assert.equal(ONLINE.code, MODE.labels.find(([, l]) => l === 'CAWI')![0]);
  assert.equal(ONLINE.n, MODE.n[ONLINE.code]);
  assert.equal(ONLINE.share, Math.round(1000 * ONLINE.n / 5246) / 10);
  const q = (id: string) => UEBUNG1_FRAGEN.find(x => x.id === id)!;
  assert.equal(q('a2_code_cawi').target, ONLINE.code);
  assert.equal(q('a2_online').target, ONLINE.n);
  assert.equal(judge(q('a2_online'), '1.587'), 'right');
  assert.equal(judge(q('a2_online'), '1656'), 'wrong');
  assert.match(lernpfadText('a2_wer', QUESTIONS.a2.find(x => x.id === 'a2_wer')!.kind === 'choice' ? (QUESTIONS.a2.find(x => x.id === 'a2_wer') as { options: { value: string; label: string }[] }).options.find(o => o.value === 'papier')!.label : ''), /online/);
  assert.match(AUFLOESUNG_LERNPFAD.a2, /1\.587 von 5\.246 Befragten \(30,3 %\)/);
  assert.match(VORHERSAGE_LERNPFAD.a2.prompt, /online/);
  // Teil 3: je Spalte ein Text für jede Tätigkeit.
  for (const n of ['nominal', 'ordinal', 'metrisch'] as const) assert.deepEqual(Object.keys(WAS_GEHT_TEXT[n]).sort(), ['ordnen', 'rechnen', 'zaehlen']);
});

test('Kursplan, zum Anfassen Teil 1: die Codes der Beispielperson stimmen mit dem Codebuch des Beispiels', () => {
  const { fragen } = ANFASSEN_BOGEN;
  const codes = fragen.map((f, j) => {
    const a = ANFASSEN_PERSON[j];
    return f.bereich ? Number(a) : f.antworten[a as number].code;
  });
  assert.deepEqual(codes, ANFASSEN_PERSON_CODES);
  // haushalt: eine eingetragene Zahl im Bereich; sport: das erste Kästchen ist nicht die 1 (Polung); umzug: ein Missing-Code.
  assert.ok(fragen[0].bereich && codes[0] >= fragen[0].bereich[0] && codes[0] <= fragen[0].bereich[1]);
  assert.equal(ANFASSEN_PERSON[2], 0);
  assert.notEqual(codes[2], 1);
  assert.ok(fragen[3].missing.some(([c]) => c === codes[3]) && codes[3] < 0);
  // Der Code von sport ist nicht der Platz des Kreuzes; die Beispielzeile gleicht keiner der drei anderen.
  assert.notEqual(codes[2], (ANFASSEN_PERSON[2] as number) + 1);
  for (const r of ANFASSEN_BOGEN.andere) assert.notDeepEqual(r, codes);
});

test('Kursplan, zum Anfassen Teil 2 und 3: sechs Variablen, je zwei je Skalenniveau, keine aus einer Frage; die Tafel', () => {
  const niveaus = SKALEN_KARTEN.map(k => k.niveau);
  for (const n of ['nominal', 'ordinal', 'metrisch'] as const) assert.equal(niveaus.filter(x => x === n).length, 2, n);
  assert.deepEqual(SKALEN_FELDER.map(f => f.niveau), ['nominal', 'ordinal', 'metrisch']);
  // „Was die Codes sind“: Wortlaut wie die Tafel in K03 (lernpfad/kapitel/k03/inhalt.tsx, Karte k5-tafel).
  assert.deepEqual(SKALEN_FELDER.map(f => f.codes), ['nur Namen', 'eine Reihenfolge', 'Zahlen mit gleichen Abständen']);
  const k03 = readFileSync(new URL('../../../lernpfad/kapitel/k03/inhalt.tsx', import.meta.url), 'utf8');
  assert.match(k03, /<td>nur Namen<\/td><td>eine Reihenfolge<\/td><td>Zahlen mit gleichen Abständen<\/td>/);
  for (const k of SKALEN_KARTEN) {
    if (k.niveau === 'metrisch') { assert.equal(k.werte.length, 0, k.name); assert.ok(k.bereich && k.bereich[0] < k.bereich[1] && k.einheit, k.name); }
    else { assert.equal(k.einheit, undefined, k.name); assert.ok(k.werte.length >= 4 && !k.bereich, k.name); assert.deepEqual(k.werte.map(([c]) => c), k.werte.map((_, i) => i + 1), `${k.name}: Codes 1 bis n`); }
  }
  // Keine der sechs ist eine Variable, nach der eine Frage fragt oder die Verstehen als Beispiel eines Skalenniveaus nimmt.
  const verboten = ['age', 'educ', 'ep03', 'id02', 'mode', 'pa01', 'st01', 'pt03', 'respid', 'doi', 'pa02a', 'pv01', 'ls01', 'sex'];
  for (const k of SKALEN_KARTEN) assert.ok(!verboten.includes(k.name), k.name);
  for (const q of LP_Q) for (const [wo, t] of lpTexte(q)) for (const k of SKALEN_KARTEN) assert.ok(!nennt(t, k.name), `${q.id} ${wo}: ${k.name}`);
  // Dieselben Codebuch-Fakten prüft sitzung02-zahlen.R am ALLBUS (Abschnitt „Lernpfad, Kursplan“).
  const r = readFileSync(new URL('../../../docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/sitzung02-zahlen.R', import.meta.url), 'utf8');
  for (const k of SKALEN_KARTEN) {
    assert.ok(r.includes(`${k.name} = "${k.label}"`), `${k.name}: Variablenlabel im R-Skript`);
    if (k.werte.length) assert.ok(r.includes(`"${k.werte.map(([c, l]) => `${c} = ${l}`).join('; ')}"`), `${k.name}: Wertelabels im R-Skript`);
    else assert.ok(r.includes(`range(unclass(allbus$${k.name}), na.rm = TRUE), c(${k.bereich![0]}, ${k.bereich![1]}))`), `${k.name}: Bereich im R-Skript`);
  }
  // Teil 3: jede Stufe kann, was die Stufe davor kann, und eins mehr.
  assert.deepEqual(WAS_GEHT_LOESUNG, { nominal: ['zaehlen'], ordinal: ['zaehlen', 'ordnen'], metrisch: ['zaehlen', 'ordnen', 'rechnen'] });
  assert.deepEqual(WAS_GEHT.map(w => w.id), ['zaehlen', 'ordnen', 'rechnen']);
});

/** Was der Lernpfad außerhalb der Fragen zeigt, als Daten: kapitel.js (mit Attrappen-Hilfen ausgewertet; ohne die Auflösungen der
 *  Festlegungen, die erst nach allen richtigen Fragen der Übung erscheinen), dazu der Quelltext von inhalt.tsx, mitnehmen.tsx und
 *  anfassen.tsx. */
function seitenTexte(): [string, string][] {
  const D = JSON.parse(JSON.stringify(INHALT)) as Record<string, unknown>;
  const ctx: Record<string, unknown> = { console };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(readFileSync(new URL('../../../lernpfad/kapitel/k02/kapitel.js', import.meta.url), 'utf8'), ctx);
  const kap = (ctx.window as { KAPITEL: (h: unknown) => { TASKS: Record<string, unknown>[]; FREI: Record<string, unknown> } }).KAPITEL({
    D, T: D.TEMPLATES, esc: (x: string) => String(x),
    warum: (label: string, html: string) => ({ label, html }), denk: (label: string, o: unknown) => ({ label, o }),
  });
  const aus: [string, string][] = [];
  const sammle = (x: unknown, wo: string) => {
    if (typeof x === 'string') aus.push([wo, x]);
    else if (Array.isArray(x)) x.forEach((v, i) => sammle(v, `${wo}[${i}]`));
    else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (k !== 'fragen' && k !== 'aufloesung' && k !== 'code') sammle(v, `${wo}.${k}`);
  };
  for (const t of kap.TASKS) sammle(t, `kapitel.js ${t.id}`);
  sammle(kap.FREI, 'kapitel.js FREI');
  for (const f of ['inhalt.tsx', 'mitnehmen.tsx', 'anfassen.tsx']) aus.push([f, readFileSync(new URL(`../../../lernpfad/kapitel/k02/${f}`, import.meta.url), 'utf8')]);
  assert.ok(aus.length > 100, `Seitentexte gefunden: ${aus.length}`);
  return aus;
}

test('Kursplan: kein Text einer Frage (Stamm, Optionen, Hilfe, Rückmeldungen, Sonderfälle), keine Hilfe und kein Seitentext nennt die Antwort einer anderen Frage', () => {
  // Codes aus einer Ziffer findet zahlTokens nicht (zu häufig); dafür stehen ihre Wertelabels als abgeleitete Stücke da.
  // Je Code beide Schreibweisen: „4 = SCHLECHT“ wie im Codebuch und „4 [SCHLECHT]“ wie in einer Zelle der Ausgabe (Gegenlesung, Nr. 12).
  const abgeleitet: Record<string, string[]> = {
    a1_educ: ['NOCH SCHUELER', '7 = NOCH', '7 [NOCH', 'mit der 7'], a1_ep03: ['4 = SCHLECHT', '4 [SCHLECHT]'],
    a2_code_cawi: ['3 = CAWI', '3 [CAWI]', 'mode == 3', 'Code 3'],
    a1_id02: ['2 = ARBEITERSCHICHT', '2 [ARBEITERSCHICHT]', 'id02 2', 'id02 == 2'],
  };
  // Ausnahme mit Grund: a2_reihen (5.246 Fälle) kennen alle aus dem Kern von Sitzung 1 (dim(allbus)); die Zahl steht darum offen da.
  // a4_wort hat die kurze Option „MAIL“, ein Wort, das überall vorkommt: Ihr Stück ist darum „überall MAIL“ und Ähnliches.
  // u1_keine (15) steckt in jedem Variablennamen dw15: Ihr Stück ist darum „15 Befragte“ und Ähnliches.
  const antwort = (x: Question) => (x.id === 'a2_reihen' ? [] : x.id === 'a4_wort' ? ['überall MAIL', 'stünde MAIL', 'nur noch MAIL']
    : x.id === 'u1_keine' ? ['15 Befragte', '15 haben', '15 Personen', '(n = 15)', 'Freq. 15']
    : antwortTokens(x, t => lernpfadText(x.id, t)));
  // Ausnahme mit Grund: a4_respid und a4_doi haben dieselben drei Optionen; jede nennt darum die Antwort der anderen.
  const erlaubt = (x: Question, geber: Question) => ['a4_respid', 'a4_doi'].includes(x.id) && ['a4_respid', 'a4_doi'].includes(geber.id);
  const ABSCHNITT: Record<string, readonly string[]> = { ...KERN_FRAGEN, a4: QUESTIONS.a4.map(q => q.id) };
  const immer: [string, string][] = [
    ...Object.entries(HINTS_LERNPFAD).map(([k, h]) => [`Hilfe Stufe 1 ${k}`, h[0]] as [string, string]),
    ...SELF_TEST_LERNPFAD.map(t => ['Selbsttest', `${t.question} ${t.options.join(' ')} ${t.why}`] as [string, string]),
    ...seitenTexte(),
  ];
  assert.deepEqual(antwortLecks({ fragen: LP_Q, texte: lpTexte, antwort, abgeleitet, immer, erlaubt }), []);
  // Hilfen der Stufe 2 und 3 nennen nur Antworten ihres eigenen Abschnitts.
  const fremd: string[] = [];
  for (const [k, h] of Object.entries(HINTS_LERNPFAD)) for (const q of LP_Q.filter(x => !ABSCHNITT[k].includes(x.id))) {
    for (const tok of [...antwort(q), ...(abgeleitet[q.id] ?? [])]) for (const [i, t] of h.entries()) if (i > 0 && nennt(t, tok)) fremd.push(`Hilfe ${k} Stufe ${i + 1} nennt ${q.id}: ${tok}`);
  }
  assert.deepEqual(fremd, []);
  // Gegenprobe: Ohne die Ersetzungen schlägt die Prüfung an (der Atlas-Stamm von a3_split nennt die Antwort von a3_st01).
  const ohne = antwortLecks({ fragen: LP_Q, texte: lpRoh, antwort: x => (x.id === 'a2_reihen' ? [] : antwortTokens(x)), abgeleitet });
  assert.ok(ohne.some(l => l.startsWith('a3_split Stamm nennt die Antwort von a3_st01')), 'Gegenprobe');
  assert.ok(ohne.some(l => l.startsWith('a1_rang')), 'Gegenprobe a1_rang');
  // Gegenprobe Zellform: Der Atlas-Stamm von a4_mode („4 [MAIL]“) würde a2_code verraten, stünde a2_code im Lernpfad.
  const mitPapier = antwortLecks({ fragen: [...LP_Q, LP_ALLE.a2_code], texte: lpTexte, antwort, abgeleitet: { ...abgeleitet, a2_code: ['4 = MAIL', '4 [MAIL]'] }, erlaubt });
  assert.ok(mitPapier.some(l => l.startsWith('a4_mode Stamm nennt die Antwort von a2_code')), 'Gegenprobe 4 [MAIL]');
  // Jede Ersetzung trifft auch etwas (sonst ist ein Wortlaut aus content.ts veraltet).
  assert.deepEqual(veralteteErsetzungen(TEXT_LERNPFAD, id => lpRoh(LP_Q.find(x => x.id === id)!).map(([, t]) => t).join('\n')), []);
});

test('Kursplan: kein offener Text (Verstehen, Mitnehmen, Seitentexte, Fragen, Selbsttest) nennt eine Lösung der Teile zum Anfassen', () => {
  // Zugeklappte Stellen „Zum Nachlesen nach …“ in Verstehen öffnet man erst nach dem Teil; sie zählen nicht als offen.
  const ohneNachlesen = (t: string) => t.replace(/<MoreDetail summary="Zum Nachlesen nach[\s\S]*?<\/MoreDetail>/g, '');
  const offen: [string, string][] = [
    ...seitenTexte().filter(([wo]) => wo !== 'anfassen.tsx').map(([wo, t]) => [wo, ohneNachlesen(t)] as [string, string]),
    ...LP_Q.flatMap(q => [q.label, q.help ?? '', ...(q.kind === 'choice' ? q.options.map(o => o.label) : [])].map(t => [`Frage ${q.id}`, lernpfadText(q.id, t)] as [string, string])),
    ...Object.entries(HINTS_LERNPFAD).map(([k, h]) => [`Hilfe Stufe 1 ${k}`, h[0]] as [string, string]),
    ...SELF_TEST_LERNPFAD.map(t => ['Selbsttest', `${t.question} ${t.options.join(' ')} ${t.why}`] as [string, string]),
  ];
  // Teil 1: die Codes der Beispielperson stehen nirgends offen als Zeile da.
  const zeile = ANFASSEN_PERSON_CODES.map(c => (c < 0 ? `−${-c}` : String(c)));
  // Teil 2: keine der sechs Variablen steht in einem Satz zusammen mit einem Skalenniveau oder einer Leitfrage.
  const variablen = [...SKALEN_KARTEN.map(k => k.name), 'Bücher lesen', 'Konfession', 'Arbeitsstunden', 'In Deutschland kann man', 'Familienstand', 'Personen im Haushalt'];
  const niveau = /nominal|ordinal|metrisch|Reihenfolge|nur Namen|gleichen? Abst|\bNamen?\b|Menge/i;
  // Teil 3: die Zeile „Was geht“ steht nur zugeklappt da.
  const reihe = ['zählen, ordnen', 'nur zählen', 'zählen und ordnen'];
  const pruefe = (liste: [string, string][]) => {
    const funde: string[] = [];
    for (const [wo, t] of liste) {
      if (t.includes(zeile.join(', ')) || t.includes(zeile.join(' '))) funde.push(`${wo}: Zeile der Beispielperson`);
      for (const satz of t.split(/(?<=[.!?;])\s+|\n/)) for (const v of variablen) if (nennt(satz, v) && niveau.test(satz)) funde.push(`${wo}: „${satz.trim().slice(0, 90)}“`);
      for (const r of reihe) if (t.includes(r)) funde.push(`${wo} nennt „${r}“`);
    }
    return funde;
  };
  assert.deepEqual(pruefe(offen), []);
  // Gegenprobe: Das Element selbst (nach dem Prüfen) und die zugeklappte Tafel in Verstehen schlagen an.
  const anfassen = seitenTexte().find(([wo]) => wo === 'anfassen.tsx')!;
  assert.ok(pruefe([anfassen]).length > 0, 'Gegenprobe anfassen.tsx');
  assert.ok(pruefe(seitenTexte().filter(([wo]) => wo === 'inhalt.tsx')).some(f => f.includes('zählen, ordnen')), 'Gegenprobe zugeklappte Tafel');
});
