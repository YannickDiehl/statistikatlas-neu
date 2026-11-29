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
import * as figures from './bilder';
import {
  A1_AXIS, AGE, AGE_BOX, BASIS, DW15, ERROR_HELP, FORMS, FR, FR_OPTIONS, HINTS, HS01, LAB, LAB_NAMES, LS01, PREDICTIONS, QUESTIONS,
  REQUIRED, RIDDLE, RIDDLE_FEATURES, RIDDLE_NAMES, SCRIPT, SELF_TEST, TEMPLATES, V2_Q, V3_Q, V4_Q, V4_Q2, WEST_EAST, XT10, ZW, ZWEI,
  AGE_KENNWERTE, AGE_WERTE, DW19_ANZAHL, DW19_BOX, DW19_WERTE, HINTS_LERNPFAD, KERN_FRAGEN, UEBUNG_FRAGEN, NORMAL_ANTEILE, PA01, QUESTIONS_LERNPFAD,
  XT10_STREUUNG, anteilImBandAus, kennwerteAus,
} from './content';

test('labels and help texts keep code in backticks', () => {
  const label = (id: string) => [...QUESTIONS.a1, ...QUESTIONS.a3, ...QUESTIONS.a4].find(q => q.id === id)!.label;
  assert.equal(label('a1c'), 'Welche Zahl gehört nach `n =` in deine Bildunterschrift?');
  assert.equal(label('a3c'), 'Wie viele Fälle bleiben mit `filter(xt10 <= 180)` übrig?');
  assert.match(label('a3d'), /^Bei `binwidth = 1`:/);
  assert.match(label('a3e'), /`binwidth = 30`\?$/);
  assert.match(label('a4b'), /^Abschneiden mit `filter\(\)`:/);
  const all = [...QUESTIONS.a1, ...QUESTIONS.a3, ...QUESTIONS.a4, V2_Q];
  assert.deepEqual(all.filter(q => q.help).map(q => q.id), ['a1b', 'a3a', 'a3c', 'a4c', 'v2-frage']);
  assert.match(all.find(q => q.id === 'a1b')!.help!, /`allbus %>% frequency\(hs01\)`/);
  for (const [k, steps] of Object.entries(HINTS)) {
    assert.equal(steps.length, 3, k);
    for (const s of steps) assert.doesNotMatch(s, /<\/?code>|&gt;|&lt;/, k);
  }
  assert.match(HINTS.a1[2], /5\.209/);
  assert.match(HINTS.a3[2], /4\.529/);
  assert.match(HINTS.a4[2], /306/);
});

test('every task question has the short name from pruefe() in the prototype', () => {
  const short = (qs: { short?: string }[]) => qs.map(q => q.short);
  assert.deepEqual(short(QUESTIONS.a1), ['Balken ganz rechts', 'Personen im NA-Balken', 'n für die Bildunterschrift', 'häufigste Antwort']);
  assert.deepEqual(short(QUESTIONS.a3), ['Median', 'Histogramm mit einer Säule', 'übrige Fälle', 'Spitze', 'breite Klassen']);
  assert.deepEqual(short(QUESTIONS.a4), ['Hineinzoomen', 'Abschneiden', 'herausgefallene Papierbögen', 'Reihenfolge', 'Bericht']);
  assert.equal(judge(V2_Q, '19,0'), 'right');
  assert.equal(judge(V2_Q, '21'), 'wrong');
});

test('foundation examples and predictions are ported from the prototype', () => {
  assert.equal(ZW.length, 21);
  assert.equal(ZW.filter(v => v === null).length, 1);
  assert.equal(LAB.length, LAB_NAMES.length);
  for (const shape of [...LAB, ZWEI]) assert.equal(shape.length, 11);
  assert.equal(BASIS.length, 11);
  assert.equal([...BASIS].sort((a, b) => a - b)[5], 40);
  assert.equal(FR.length, 5);
  assert.deepEqual(FR.map(f => f.answer), [0, 1, 2, 3, 4]);
  assert.equal(FR_OPTIONS.length, 5);
  assert.equal(V2_Q.target, 19.3);
  assert.equal(V2_Q.kind === 'number' ? V2_Q.tolerance : undefined, 0.8);
  assert.equal(judge(V3_Q, 'rechts'), 'right');
  assert.deepEqual(PREDICTIONS.a1.options, ['sehr gut', 'gut', 'zufriedenstellend', 'weniger gut', 'schlecht']);
  assert.equal(PREDICTIONS.a3.options, undefined);
  assert.deepEqual(PREDICTIONS.a4.options, ['Interview (CAPI)', 'online (CAWI)', 'Papier (MAIL)']);
});

const KEYS = ['start', 'schichten', 'a1v', 'a1n', 'a2', 'a3d', 'a3o', 'a3m', 'a3n', 'a4', 'a4f', 'a4z', 'a4zf', 'a4s', 'frei_a1', 'frei_a2', 'frei_a3', 'frei_a4'];

test('all templates of the prototype are there, the four free ones marked as try-out', () => {
  assert.deepEqual(Object.keys(TEMPLATES).sort(), [...KEYS].sort());
  for (const [key, t] of Object.entries(TEMPLATES)) {
    assert.ok(t.title.length > 0, key);
    assert.equal(!!t.tryOut, key.startsWith('frei_'), key);
  }
});

test('every template passes the R style check of the learning path', () => {
  for (const [key, t] of Object.entries(TEMPLATES)) assert.deepEqual(rStyleProblems(parseMarks(t.code).code), [], key);
});

test('labs() in the learning-path style: one argument per line, closing parenthesis alone', () => {
  assert.match(TEMPLATES.schichten.code, /\n  labs\(\n    title = "Lebenszufriedenheit",\n    caption = "ALLBUS 2023, n = 5\.164, ungewichtet"\n  \)$/);
  assert.match(TEMPLATES.a1n.code, /\n  labs\(\n    title = "⟦Titel⟧",\n    caption = "ALLBUS 2023, n = ⟦Zahl⟧, ungewichtet"\n  \)$/);
});

test('templates follow the session conventions: %>%, drop_na(), no ifelse', () => {
  for (const [key, t] of Object.entries(TEMPLATES)) {
    assert.doesNotMatch(t.code, /\|>/, key);
    assert.doesNotMatch(t.code, /!\s*is\.na/, key);
    assert.doesNotMatch(t.code, /ifelse/, key);
  }
  assert.match(TEMPLATES.start.code, /library\(tidyverse\)\nlibrary\(mariposa\)/);
});

test('every try-out template starts with an executable suggestion', () => {
  for (const [key, t] of Object.entries(TEMPLATES).filter(([, t]) => t.tryOut)) {
    const lines = t.code.split('\n').map(l => l.trim()).filter(Boolean);
    assert.ok(lines[0].startsWith('#'), key);
    assert.ok(lines.some(l => !l.startsWith('#')), key);
    assert.doesNotMatch(t.code, /⟦/, key);
  }
});

test('marks sit where the prototype has them', () => {
  const words = (k: string) => parseMarks(TEMPLATES[k].code).marks.map(m => m.word);
  assert.deepEqual(words('a1n'), ['Titel', 'Zahl']);
  assert.deepEqual(words('a2'), ['pa01', 'pa01']);
  assert.deepEqual(words('a3m'), ['5']);
  assert.deepEqual(words('a4'), ['180']);
  assert.deepEqual(words('a4z'), ['4']);
  assert.deepEqual(words('a4zf'), ['4']);
  assert.deepEqual(words('a1v'), []);
});

test('aggregates are internally consistent', () => {
  assert.equal(LS01.length, 11);
  assert.equal(LS01.reduce((a, b) => a + b, 0), 5164);
  assert.deepEqual(FORMS.map(f => f.id), ['mp05', 'ls01', 'dk11', 'vm18']);
  for (const f of FORMS) assert.equal(f.values.length, f.counts.length, f.id);
  assert.deepEqual(FORMS[1].counts, LS01);
  assert.equal(AGE.length, 99 - 18 + 1);
  assert.equal(AGE.reduce((a, b) => a + b, 0), 5223);
  assert.equal(DW15.length, 91);
  assert.equal(DW15.reduce((a, b) => a + b, 0), 2945);
  assert.equal(HS01.counts.reduce((a, b) => a + b, 0), HS01.valid);
  assert.equal(HS01.valid, 5209);
  assert.equal(HS01.missing, 37);
  assert.equal(XT10.range, XT10.max - XT10.min);
  assert.equal(XT10.n - XT10.over180, XT10.upTo180);
  assert.equal(XT10.byMode.MAIL.n - XT10.byMode.MAIL.nUpTo180, 306);
  assert.equal(WEST_EAST.age[0].n + WEST_EAST.age[1].n, 5223);
});

test('age boxplot of all respondents follows from the age counts (Lernpfad „Zum Anfassen“)', () => {
  const xs = AGE.flatMap((c, i) => Array<number>(c).fill(18 + i));
  const q7 = (p: number) => { const h = (xs.length - 1) * p, lo = Math.floor(h); return xs[lo] + (h - lo) * ((xs[lo + 1] ?? xs[lo]) - xs[lo]); };
  const q1 = q7(0.25), q3 = q7(0.75), fence = 1.5 * (q3 - q1);
  assert.deepEqual(AGE_BOX, {
    n: xs.length, lo: Math.min(...xs.filter(x => x >= q1 - fence)), q1, median: q7(0.5), q3, hi: Math.max(...xs.filter(x => x <= q3 + fence)),
  });
  assert.deepEqual(AGE_BOX, { n: 5223, lo: 18, q1: 37, median: 54, q3: 66, hi: 99 });
  // Median 54: höchstens die Hälfte ist jünger, höchstens die Hälfte älter.
  assert.ok(xs.filter(x => x < 54).length <= xs.length / 2 && xs.filter(x => x > 54).length <= xs.length / 2);
});

test('the riddle has four pictures, one wrong name left over', () => {
  assert.deepEqual(Object.keys(RIDDLE), ['A', 'B', 'C', 'D']);
  assert.deepEqual(RIDDLE.B.counts, DW15);
  const used = Object.values(RIDDLE).map(r => r.answer);
  assert.deepEqual(Object.keys(RIDDLE_NAMES).filter(n => !used.includes(n as never)), ['pt03']);
  assert.deepEqual(Object.keys(RIDDLE_FEATURES), ['A', 'B', 'C', 'D']);
});

test('questions carry the targets of the prototype', () => {
  const targets = (qs: typeof QUESTIONS.a1) => qs.map(q => q.target);
  assert.deepEqual(targets(QUESTIONS.a1), ['na', 37, 5209, 'gut']);
  assert.deepEqual(targets(QUESTIONS.a3), [65, 'max', 4529, '60', 'weg']);
  assert.deepEqual(targets(QUESTIONS.a4), ['MAIL', 'CAPI', 306, 'lang', 'ehrlich']);
  assert.deepEqual(REQUIRED, [...QUESTIONS.a1, ...QUESTIONS.a4]);
  const ids = [...QUESTIONS.a1, ...QUESTIONS.a3, ...QUESTIONS.a4, A1_AXIS, V2_Q, V3_Q, V4_Q, V4_Q2].map(q => q.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const q of [...QUESTIONS.a1, ...QUESTIONS.a3, ...QUESTIONS.a4, A1_AXIS, V3_Q, V4_Q, V4_Q2]) {
    if (q.kind === 'choice') assert.ok(q.options.some(o => o.value === q.target), q.id);
    assert.ok(q.label && q.right && q.hint, q.id);
  }
});

test('answers in R and German notation are read as in the prototype', () => {
  const q = (id: string) => [...QUESTIONS.a1, ...QUESTIONS.a3, ...QUESTIONS.a4].find(x => x.id === id)!;
  assert.equal(judge(q('a1b'), '37 Personen'), 'right');
  assert.equal(judge(q('a1c'), '5.209'), 'right');
  assert.equal(judge(q('a3a'), '65.000'), 'right');
  assert.equal(judge(q('a3c'), '4529'), 'right');
  assert.equal(judge(q('a4c'), '306'), 'right');
  assert.equal(judge(V4_Q2, '38'), 'right');
  assert.equal(V4_Q2.right, 'Von neun Personen steht die fünfte in der Mitte: 38 Stunden.');
  assert.equal(A1_AXIS.id, 'a1-achse');
  assert.equal(judge(A1_AXIS, 'null'), 'right');
});

test('self-test, error help and take-away script are complete', () => {
  assert.equal(SELF_TEST.length, 5);
  for (const s of SELF_TEST) assert.ok(s.answer >= 0 && s.answer < s.options.length && s.why, s.question);
  assert.equal(ERROR_HELP.length, 6);
  assert.match(SCRIPT, /^# Sitzung 4: Daten sehen\n/);
  assert.doesNotMatch(SCRIPT, /⟦|⟧/);
  assert.match(SCRIPT, /# ---- Startblock ----\n/);
  assert.doesNotMatch(SCRIPT, /Probier-Werkstatt/);
});

test('the six figures are inline SVG strings, each with its text version from the prototype', () => {
  const names = ['toLabel', 'dropNa', 'kette', 'filter180', 'binwidth', 'zoomFilter'] as const;
  assert.deepEqual(Object.keys(figures.ALT), [...names]);
  for (const n of names) {
    assert.match(figures[n], /^<svg[\s>]/, n);
    assert.doesNotMatch(figures[n], /<\?xml|<!--/, n);
    assert.ok(figures.ALT[n].length >= 40, n);
  }
});

test('the R export holds every template without marks and reads the file from ALLBUS_SAV', () => {
  const r = rScript(TEMPLATES);
  assert.doesNotMatch(r, /⟦|⟧/);
  assert.equal(r.match(/read_spss\(/g)?.length, 1);
  assert.match(r, /allbus <- read_spss\(Sys\.getenv\("ALLBUS_SAV"\)\)/);
  assert.equal(r.match(/^library\(tidyverse\)$/gm)?.length, 1);
  assert.ok(r.indexOf('library(tidyverse)') < r.indexOf('library(mariposa)'));
  for (const [key, t] of Object.entries(TEMPLATES)) {
    const body = parseMarks(t.code).code.split('\n').filter(l => l.trim() && !/^library\(|read_spss\(/.test(l));
    for (const line of body) assert.ok(r.includes(line), `${key}: ${line}`);
  }
});

/* ---------- Lernpfad, Kursplan 26.11.2026 (Plan §3.6): Box und Band, Box oder Band, SD je Erhebungsweg, Normalverteilung ---------- */

const r3 = (x: number) => Math.round(x * 1000) / 1000;
const r1 = (x: number) => Math.round(x * 10) / 10;

test('Box und Band: Mittelwert, Standardabweichung und Anteil im Band folgen aus den Altershäufigkeiten', () => {
  const k = kennwerteAus(AGE_WERTE, AGE);
  assert.deepEqual({ n: k.n, mean: r3(k.mean), sd: r3(k.sd) }, { n: AGE_KENNWERTE.n, mean: AGE_KENNWERTE.mean, sd: AGE_KENNWERTE.sd });
  assert.equal(r1(anteilImBandAus(AGE_WERTE, AGE, k.mean, k.sd) * 100), AGE_KENNWERTE.imBand);
  // Prüfung im Teil „Das Band“: 58 bis 75 von 100 im Band; die Standardabweichung liegt mitten darin.
  const anteil = (h: number) => anteilImBandAus(AGE_WERTE, AGE, k.mean, h);
  assert.ok(anteil(16.5) < 0.58 && anteil(17) >= 0.58 && anteil(22.5) <= 0.75 && anteil(23.5) > 0.75);
  // Mittelwert unter dem Median: „knapp unter dem Median“ im Satz nach dem Prüfen
  assert.ok(k.mean < AGE_BOX.median && AGE_BOX.median - k.mean < 2);
});

test('Box oder Band: dw19 mit und ohne die 24 längsten, Box fast gleich, Band schrumpft', () => {
  assert.equal(DW19_WERTE.length, DW19_ANZAHL.length);
  const xs = DW19_WERTE.flatMap((w, i) => Array<number>(DW19_ANZAHL[i]).fill(w));
  const q7 = (s: number[], p: number) => { const h = (s.length - 1) * p, lo = Math.floor(h); return s[lo] + (h - lo) * ((s[lo + 1] ?? s[lo]) - s[lo]); };
  const kenn = (s: number[]) => { const k = kennwerteAus(s, s.map(() => 1)); return { n: s.length, mean: r3(k.mean), sd: r3(k.sd), q1: q7(s, 0.25), median: q7(s, 0.5), q3: q7(s, 0.75) }; };
  const ohneBand = ({ imBand: _, ...r }: typeof DW19_BOX.alle) => r;
  assert.deepEqual(kenn(xs), ohneBand(DW19_BOX.alle));
  const ohne = xs.filter(x => x <= DW19_BOX.grenze);
  assert.equal(xs.length - ohne.length, 24);
  assert.deepEqual(kenn(ohne), ohneBand(DW19_BOX.ohne));
  // Die Box ändert sich um eine Woche, das Band um gut 30 Wochen.
  assert.equal((DW19_BOX.alle.q3 - DW19_BOX.alle.q1) - (DW19_BOX.ohne.q3 - DW19_BOX.ohne.q1), 1);
  assert.equal(Math.round(DW19_BOX.alle.sd - DW19_BOX.ohne.sd), 32);
  // Klassen von 26 Wochen (rechts geschlossen) bis 520 Wochen: alle Werte passen hinein.
  assert.ok(Math.max(...xs) <= 520 && Math.min(...xs) > 0);
});

test('SD je Erhebungsweg: die Antworten der neuen Fragen stehen in XT10_STREUUNG', () => {
  const qs = QUESTIONS_LERNPFAD.a4;
  assert.deepEqual(qs.map(q => q.id), KERN_FRAGEN.a4);
  const groesste = (k: 'median' | 'sd' | 'iqr') => Object.entries(XT10_STREUUNG).reduce((m, e) => (e[1][k] > m[1][k] ? e : m))[0];
  assert.equal(judge(qs[0], groesste('median')), 'right');
  assert.equal(judge(qs[1], groesste('sd')), 'right');
  assert.equal(groesste('iqr'), 'MAIL');
  assert.equal(judge(qs[2], 'wenige'), 'right');
  assert.equal(XT10_STREUUNG.MAIL.median, XT10.byMode.MAIL.median);
  assert.equal(XT10_STREUUNG.CAPI.n + XT10_STREUUNG.CAWI.n + XT10_STREUUNG.MAIL.n, XT10.n);
  assert.match(TEMPLATES.a4s.code, /group_by\(mode\) %>%\n  describe\(xt10, show = c\("mean", "median", "sd", "iqr"\)\)$/);
  // Kernfragen von Aufgabe 1 gibt es auf der Atlas-Seite.
  for (const id of KERN_FRAGEN.a1) assert.ok(QUESTIONS.a1.some(q => q.id === id), id);
});

test('Übung 4: pa01 ist Rätselbild D, die Anteile im einfachen und doppelten Band stimmen', () => {
  const k = kennwerteAus(PA01.werte, PA01.anzahl);
  assert.deepEqual({ n: k.n, mean: r3(k.mean), sd: r3(k.sd) }, { n: PA01.n, mean: PA01.mean, sd: PA01.sd });
  assert.equal(r1(anteilImBandAus(PA01.werte, PA01.anzahl, k.mean, k.sd) * 100), PA01.imBand1);
  assert.equal(r1(anteilImBandAus(PA01.werte, PA01.anzahl, k.mean, 2 * k.sd) * 100), PA01.imBand2);
  assert.deepEqual(NORMAL_ANTEILE, { band1: 68.3, band2: 95.4 });
});

test('Hilfe des Lernpfads: drei Stufen, Stufe 1 ohne Lösung', () => {
  for (const [k, stufen] of Object.entries(HINTS_LERNPFAD)) {
    assert.equal(stufen.length, 3, k);
    assert.doesNotMatch(stufen[0], /MAIL|CAWI|CAPI|4\.616|75 Minuten|1,8|4,9/, k);
  }
  assert.match(HINTS_LERNPFAD.a4[2], /4\.616,67/);
});

test('Aufgaben-Abgleich: Übung 5 zeigt a1b (NA-Balken, 37), die Hilfe des Kerns nennt die 37 nicht', () => {
  assert.deepEqual(UEBUNG_FRAGEN.u5, ['a1b']);
  const a1b = QUESTIONS.a1.find(q => q.id === 'a1b');
  assert.ok(a1b && a1b.kind === 'number' && a1b.target === 37);
  assert.ok(!KERN_FRAGEN.a1.includes('a1b'));
  assert.equal(HINTS.a1[1].includes('37'), false);
  assert.match(HINTS_LERNPFAD.u5[2], /37 Personen: 32 ohne Angabe .* 5 mit einem Datenfehler/);
  const js = readFileSync(new URL('../../../lernpfad/kapitel/k04/kapitel.js', import.meta.url), 'utf8');
  assert.match(js, /\.replace\('Im NA-Balken stecken 37 Personen, übrig bleiben 5\.209\.', 'Übrig bleiben 5\.209\.'\)/);
  assert.ok(HINTS.a1[2].includes('Im NA-Balken stecken 37 Personen, übrig bleiben 5.209.'), 'Atlas-Text, den der Lernpfad ersetzt');
  // Die zweite Vorlage von Übung 5 ist die Atlas-Vorlage a1n mit beiden Lücken (alter Schritt a1-2).
  assert.match(TEMPLATES.a1n.code, /title = "⟦Titel⟧"[\s\S]*n = ⟦Zahl⟧/);
  assert.match(js, /const A1N_BEIDE = T\.a1n\.code;\n[\s\S]*T\.a1n\.code = T\.a1n\.code\.replace\('⟦Titel⟧'/);
});

test('Übung 2, Histogramm: die Wahl-Teile haben eine klar höchste Antwort', () => {
  const summe = (von: number, bis: number) => AGE.reduce((s, c, i) => s + (18 + i >= von && 18 + i <= bis ? c : 0), 0);
  // Höchste Säulen je Alter zwischen 50 und 64 (Teil 2), vollste Klasse von zehn Jahren 50 bis 59 (Teil 3), von fünf Jahren 55 bis 59 (Teil 5)
  assert.ok(summe(50, 64) / 15 > summe(20, 34) / 15 && summe(50, 64) / 15 > summe(75, 89) / 15);
  const zehn = [30, 50, 70].map(v => summe(v, v + 9));
  assert.ok(zehn[1] > 1.2 * Math.max(zehn[0], zehn[2]));
  const fuenf = [35, 55, 75].map(v => summe(v, v + 4));
  assert.ok(fuenf[1] > 1.2 * Math.max(fuenf[0], fuenf[2]));
  for (let v = 20; v <= 95; v += 5) if (v !== 55) assert.ok(summe(v, v + 4) < summe(55, 59), String(v));
});

test('Nachbesserung: zwei Drittel beim Alter etwas breiter als die SD, bei dw19 liegen 90 von 100 im Band', () => {
  const k = kennwerteAus(AGE_WERTE, AGE);
  const anteil = (h: number) => anteilImBandAus(AGE_WERTE, AGE, k.mean, h);
  assert.ok(anteil(AGE_KENNWERTE.zweiDrittel - 0.5) < 2 / 3 && anteil(AGE_KENNWERTE.zweiDrittel) >= 2 / 3);
  assert.ok(AGE_KENNWERTE.zweiDrittel > AGE_KENNWERTE.sd);
  const alle = kennwerteAus(DW19_WERTE, DW19_ANZAHL);
  assert.equal(r1(anteilImBandAus(DW19_WERTE, DW19_ANZAHL, alle.mean, alle.sd) * 100), DW19_BOX.alle.imBand);
  const ohneAnz = DW19_WERTE.map((w, i) => (w <= DW19_BOX.grenze ? DW19_ANZAHL[i] : 0));
  const ohne = kennwerteAus(DW19_WERTE, ohneAnz);
  assert.equal(r1(anteilImBandAus(DW19_WERTE, ohneAnz, ohne.mean, ohne.sd) * 100), DW19_BOX.ohne.imBand);
  // a4g und a4f: Der Stamm von a4g nennt keinen Erhebungsweg (Lösungsschutz für a4f).
  const a4g = QUESTIONS_LERNPFAD.a4[2];
  assert.doesNotMatch(a4g.label + JSON.stringify(a4g.kind === 'choice' ? a4g.options : []), /online|CAWI|Papier|MAIL|Interview|CAPI/i);
});

test('Endprüfung Kursplan: keine Frage, keine Rückmeldung, keine Hilfe und kein Seitentext des Lernpfads nennt die Antwort einer anderen Frage', () => {
  // Gemeinsame Prüfung aus src/tasks/kit/antwortLecks.ts, alles im Wortlaut des Lernpfads (kapitel.js ausgewertet, Kern und Übungen).
  const S = lernpfadSeite('k04', INHALT);
  // Antworten, die Kategoriennamen sind (NA, „gut“, CAPI, CAWI, MAIL), stehen in jeder Aufzählung der Kategorien und als Optionen der
  // Nachbarfragen. Als Leck zählen sie nur zusammen mit dem, wonach gefragt ist. Die Berichtsfrage a4e in Übung 3 greift das Ergebnis
  // von Aufgabe 4 in Worten auf; solche Umschreibungen findet die Prüfung nicht (Gegenlesen).
  const KATEGORIE: Record<string, string[]> = {
    a1a: ['steht NA', 'heißt NA', 'Balken NA', 'Balken „NA“'],
    a1d: ['Am häufigsten ist „gut“', 'häufigste Antwort ist „gut“', '„gut“ ist am häufigsten'],
    a4a: ['Höchster Median: Papier', 'höchsten Median hat Papier', 'höchsten Median hat MAIL', 'MAIL hat den höchsten Median'],
    a4f: ['Größte SD: online', 'größte SD hat online', 'größte SD hat CAWI', 'CAWI hat die größte SD'],
    a4b: ['Mit Filter: Interview 70, Papier', 'jetzt hat CAPI', 'jetzt hat das Interview'],
  };
  const antwort = (x: Parameters<typeof antwortTokens>[0]) => KATEGORIE[x.id] ?? antwortTokens(x);
  const immer: [string, string][] = [...Object.entries(S.hilfen).map(([k, h]) => [`Hilfe Stufe 1 ${k}`, h[0]] as [string, string]), ...S.texte];
  // Ausnahme mit Grund: Die Probier-Idee von Aufgabe 1 fragt nach Menschen „ab 65“ (Jahre); das ist nicht der Median 65 Minuten aus a3a.
  // Ausnahme mit Grund: Die Bildtexte dropNa und kette nennen n = 5.209 (a1c); beide Bilder stehen nur in Verstehen und dort hinter
  // useAufdecken (NachFrage in inhalt.tsx), erscheinen also erst, wenn a1c richtig ist.
  const zufall = ['kapitel.js a1.probier.idee nennt die Antwort von a3a: „65“', 'kapitel.js BILD.dropNa nennt die Antwort von a1c: „5.209“', 'kapitel.js BILD.kette nennt die Antwort von a1c: „5.209“'];
  assert.match(readFileSync(new URL('../../../lernpfad/kapitel/k04/inhalt.tsx', import.meta.url), 'utf8'), /<NachFrage fragen=\{N_HS01\}[^>]*><AufgabenBild k="dropNa" \/><\/NachFrage>[\s\S]*<NachFrage fragen=\{N_HS01\}[^>]*><AufgabenBild k="kette" \/><\/NachFrage>[\s\S]*<NachFrage fragen=\{N_FILTER\}[^>]*><AufgabenBild k="filter180" \/><\/NachFrage>/);
  assert.deepEqual(antwortLecks({ fragen: S.fragen, texte: frageTexte, antwort, immer }).filter(l => !zufall.includes(l)), []);
  // Hilfe Stufe 2 und 3 ist zugeklappt, aber jederzeit offen: Sie darf nur Antworten ihrer eigenen Aufgabe nennen.
  const fremd: string[] = [];
  for (const [k, h] of Object.entries(S.hilfen)) for (const x of S.fragen.filter(f => f.aufgabe !== k)) for (const tok of antwort(x)) {
    for (const [i, t] of h.entries()) if (i > 0 && nennt(t, tok)) fremd.push(`Hilfe ${k} Stufe ${i + 1} nennt ${x.id}: ${tok}`);
  }
  assert.deepEqual(fremd, []);
  assert.ok(S.fragen.length >= 15 && S.texte.length > 300, `${S.fragen.length} Fragen, ${S.texte.length} Texte`);
  // Gegenprobe: Im Wortlaut der Atlas-Seite nennt die Rückmeldung zu a4d die Antwort von a4c (306).
  const atlas = antwortLecks({ fragen: QUESTIONS.a4, texte: frageTexte, antwort });
  assert.ok(atlas.some(l => l.startsWith('a4d right nennt die Antwort von a4c')), 'Gegenprobe');
});
