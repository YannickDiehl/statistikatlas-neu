import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import * as INHALT from './content';
import { antwortLecks, antwortTokens, nennt, veralteteErsetzungen } from '../../tasks/kit/antwortLecks';
import { rStyleProblems } from '../../tasks/kit/rStyle';
import { judge } from '../answers';
import { parseMarks } from '../workshop/editor';
import { rScript } from '../../../scripts/chapter-r-export';
import {
  AGE_GROUPS, CROSSTAB, CROSSTAB_TOTAL, ERROR_HELP, HINTS, K1C_Q, K2B_Q, PREDICTIONS, QUESTIONS, REQUIRED, SCRIPT, SCRIPT_PARTS,
  K3B, SELF_TEST, SMARTPHONE, SPECIAL, TEMPLATES, VOTE_FREQ, VOTE_MODEL, byHand, specialFor, withSpecialHint,
  ANFASSEN_BEISPIEL, ANFASSEN_KURVE, VOTE_MODEL_PFLICHT, ANFASSEN_KURSPLAN, KERN_FRAGEN, TEXT_LERNPFAD, HINTS_LERNPFAD, AUFLOESUNG_LERNPFAD,
  SELF_TEST_LERNPFAD, kurveBeispiel, kurveModell, lernpfadText, FESTLEGUNG_LERNPFAD, FRAGEN_LERNPFAD, FRAGEN_WIEDERHOLUNG, WIEDERHOLUNG_ABITUR,
} from './content';
import { chain, chanceText } from './figures/Topic2';
import { stepLines } from './figures/Topic3';
import { TRANSLATOR_ROWS, chanceOf, logitOf, two } from './figures/Topic1';

const PLAN = new URL('../../../docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/sitzung11.md', import.meta.url);

const KEYS = ['start', 'r_modell', 'r_exp', 'r_predict', 'r_ame', 'a1f', 'a1k', 'a1r', 'a1c', 'frei_a1', 'a2', 'a2r', 'frei_a2',
  'a3h', 'a3p', 'a3m', 'frei_a3', 'a4', 'a4r', 'a4l', 'frei_a4'];

test('all 21 templates of the plan are there, the four free ones marked as try-out', () => {
  assert.deepEqual(Object.keys(TEMPLATES).sort(), [...KEYS].sort());
  for (const [key, t] of Object.entries(TEMPLATES)) {
    assert.ok(t.title.length > 0, key);
    assert.equal(!!t.tryOut, key.startsWith('frei_'), key);
  }
});

test('every template stands word for word as an ```r block in the plan', { skip: !existsSync(PLAN) && 'Plan nicht im Arbeitsbaum' }, () => {
  const plan = readFileSync(PLAN, 'utf8');
  for (const [key, t] of Object.entries(TEMPLATES)) assert.ok(plan.includes('```r\n' + t.code + '\n```'), key);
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

test('every template only uses objects and variables it builds itself (apart from allbus)', () => {
  const objects = ['smartphone', 'modell', 'profile', 'leute', 'stufen', 'logit', 'chance'];
  const variables = ['waehlen', 'pflicht', 'interesse'];
  for (const [key, t] of Object.entries(TEMPLATES)) {
    const code = parseMarks(t.code).code.split('\n').filter(l => !l.trim().startsWith('#')).join('\n');
    for (const o of objects) if (new RegExp(`\\b${o}\\b(?!\\s*=)`).test(code)) assert.match(code, new RegExp(`^${o} <- `, 'm'), `${key}: ${o}`);
    for (const v of variables) if (new RegExp(`\\b${v}\\b`).test(code)) assert.match(code, new RegExp(`\\b${v}\\s+= rec\\(`), `${key}: ${v}`);
    // Nur mutate() bildet neue Spalten; die Kette beginnt mit allbus oder rechnet ohne Daten.
    if (/%>%/.test(code)) assert.match(code, /^(\w+ <- )?allbus %>%|^\w+ %>%$/m, key);
  }
});

test('marks sit where the plan has them', () => {
  const words = (k: string) => parseMarks(TEMPLATES[k].code).marks.map(m => m.word);
  assert.deepEqual(words('a1r'), ['78.3', '61.4']);
  assert.deepEqual(words('a1c'), ['61.4', '38.6']);
  assert.deepEqual(words('a2'), ['pflicht']);
  assert.deepEqual(words('a2r'), ['0.927']);
  assert.deepEqual(words('a3h'), ['1', '1']);
  assert.deepEqual(words('a3p'), ['2', '3', '2', '2']);
  assert.deepEqual(words('a4r'), ['5', '4393', '4813']);
  assert.deepEqual(words('a4l'), ['2370.945', '453.950']);
  for (const k of ['start', 'r_modell', 'r_exp', 'r_predict', 'r_ame', 'a1f', 'a1k', 'a3m', 'a4']) assert.deepEqual(words(k), [], k);
  for (const k of KEYS.filter(k => k.startsWith('frei_'))) assert.doesNotMatch(TEMPLATES[k].code, /⟦/, k);
});

test('questions carry the targets and tolerances of the plan; tasks 1 to 3 are required', () => {
  const t = (qs: typeof QUESTIONS.a1) => qs.map(q => (q.kind === 'number' ? [q.target, q.tolerance] : q.target));
  // „Verfahren zuerst“: a1a (die Regel der 0/1-Variable) steht im Block von Aufgabe 2, wo das Modell die Regel braucht; die Id bleibt.
  assert.deepEqual(t(QUESTIONS.a1), [[94.17, 0.2], [61.4, 0.1], [4, 0.1], 'decke', [82.33, 1.6], 'zuEins']);
  assert.deepEqual(t(QUESTIONS.a2), ['na', 'waehlen', [3.765, 0.01], 'chance', [40.5, 0.6], 'split']);
  assert.deepEqual(QUESTIONS.a2.map(q => q.id), ['a1a', 'a2a', 'a2b', 'a2c', 'a2d', 'a2e']);
  assert.deepEqual(t(QUESTIONS.a3), [[3.248, 0.01], [76.45, 0.11], [16, 0.15], [2.9, 0.15], 'chance', [5.4, 0.1], 'gut']);
  assert.deepEqual(t(QUESTIONS.a4), [[95.1, 0.05], [94.82, 0.05], [12.8, 0.25], [1122.279, 0.05], 'gut', 'beides']);
  assert.deepEqual(REQUIRED, [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3]);
  const all = [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3, ...QUESTIONS.a4, K1C_Q, K2B_Q];
  const ids = all.map(q => q.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const q of all) {
    if (q.kind === 'choice') assert.ok(q.options.some(o => o.value === q.target), q.id);
    assert.ok(q.label && q.right && q.hint && q.short, q.id);
  }
});

test('answers in R and German notation; both readings the plan allows are right', () => {
  const q = (id: string) => [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3, ...QUESTIONS.a4].find(x => x.id === id)!;
  const right: [string, string][] = [['a1b', '94,17 %'], ['a1b', '94'], ['a1c', '61.4'], ['a1d', '4,0'], ['a1f', '82,33'], ['a1f', '83,76'],
    ['a2b', '3,77'], ['a2b', '3.765'], ['a2d', '40,5 %'], ['a3a', '3,248'], ['a3b', '76,5'], ['a3b', '76,4'], ['a3c', '16'], ['a3d', '2,9'],
    ['a3f', '5,4'], ['a4a', '95,1'], ['a4b', '94,82'], ['a4c', '12,8 %'], ['a4d', '1.122,279'], ['a4d', '1122.279'], ['a4d', '1122,279']];
  for (const [id, a] of right) assert.equal(judge(q(id), a), 'right', `${id} ${a}`);
  assert.equal(judge(K1C_Q, '80 %'), 'right');
  assert.equal(judge(q('a3b'), '0,76'), 'wrong');
  assert.equal(judge(q('a4d'), ''), 'open');
});

test('special cases: each is a wrong answer and gets its own hint', () => {
  for (const [id, list] of Object.entries(SPECIAL)) {
    const q = [...Object.values(QUESTIONS).flat(), K1C_Q].find(x => x.id === id);
    assert.ok(q, id);
    for (const s of list) {
      const answer = String(s.at).replace('.', ',');
      assert.equal(judge(q, typeof s.at === 'string' ? s.at : answer), 'wrong', `${id} ${s.at}`);
      assert.equal(specialFor(q, typeof s.at === 'string' ? s.at : answer)?.text, s.text, `${id} ${s.at}`);
    }
  }
  const byId = (id: string) => Object.values(QUESTIONS).flat().find(q => q.id === id)!;
  const a1b = byId('a1b');
  assert.equal(withSpecialHint(a1b, '0,94').hint, 'Das ist der Mittelwert als Anteil; gefragt ist Prozent, also 94. Lies in der Zeile „würde wählen“ die Spalte Valid %.');
  assert.equal(withSpecialHint(a1b, '50').hint, a1b.hint);
  assert.equal(withSpecialHint(a1b, '94').hint, a1b.hint, 'right answers keep their text');
  assert.equal(withSpecialHint(byId('a1d'), '-4').hint.startsWith('Die größere Zahl zuerst.'), true);
  assert.equal(withSpecialHint(byId('a2c'), 'wahrsch').hint, SPECIAL.a2c[0].text);
  assert.equal(withSpecialHint(K1C_Q, '400').hint.startsWith('Eine Chance ist kein Vielfaches'), true);
  assert.equal(specialFor(byId('a2d'), '−7,3')?.text, 'Das ist das Beispiel aus der Vorlage.');
});

test('predictions and their resolutions as in the plan', () => {
  assert.deepEqual(Object.keys(PREDICTIONS), ['a1', 'a2', 'a3', 'a4']);
  assert.deepEqual(PREDICTIONS.a1.options, ['unter 40 %', '40 bis 55 %', 'über 55 %']);
  assert.deepEqual(PREDICTIONS.a2.options, ['etwa × 1,2', 'etwa × 4', 'etwa × 20']);
  for (const p of Object.values(PREDICTIONS)) assert.match(p.resolution, /^Tatsächlich /);
});

test('hints: three levels per task, code in backticks, no markup', () => {
  for (const [k, steps] of Object.entries(HINTS)) {
    assert.equal(steps.length, 3, k);
    for (const s of steps) assert.doesNotMatch(s, /<\/?code>|&gt;|&lt;/, k);
  }
  assert.match(HINTS.a1[2], /`98\.8 \/ 1\.2` ergibt 82\.33333/);
  assert.match(HINTS.a4[2], /`856\.448 \+ 265\.831` = 1\.122,279/);
});

test('aggregates are internally consistent', () => {
  assert.equal(AGE_GROUPS.reduce((s, g) => s + g.n, 0), SMARTPHONE.cases);
  const t = SMARTPHONE.table;
  assert.equal(t.no.no + t.no.yes + t.yes.no + t.yes.yes, SMARTPHONE.n);
  assert.equal(Math.round((t.no.no + t.yes.yes) / SMARTPHONE.n * 1000) / 10, t.overall);
  assert.equal(Math.round((SMARTPHONE.minus2LL + SMARTPHONE.chi2) * 1000) / 1000, SMARTPHONE.minus2LLNull);
  assert.equal(Math.round(SMARTPHONE.chi2 / SMARTPHONE.minus2LLNull * 1000) / 1000, SMARTPHONE.mcfadden);
  assert.equal(Math.round(Math.exp(SMARTPHONE.b) * 1000) / 1000, SMARTPHONE.expB);
  for (const r of CROSSTAB) {
    assert.equal(r.no + r.yes, r.total, String(r.pflicht));
    assert.equal(Math.round(r.rowNo * 10 + r.rowYes * 10), 1000);
    assert.equal(r.pflicht + r.pe09, 5, 'umgepolt');
  }
  assert.deepEqual([CROSSTAB.reduce((s, r) => s + r.no, 0), CROSSTAB.reduce((s, r) => s + r.yes, 0)], [CROSSTAB_TOTAL.no, CROSSTAB_TOTAL.yes]);
  assert.equal(VOTE_FREQ.no + VOTE_FREQ.yes, VOTE_FREQ.valid);
  assert.equal(VOTE_FREQ.valid + VOTE_FREQ.system, VOTE_FREQ.total - 0, 'valid + system = all (weighted, rounded)');
  const m = VOTE_MODEL;
  assert.equal(m.table.no.no + m.table.no.yes + m.table.yes.no + m.table.yes.yes, m.n);
  assert.equal(Math.round((m.minus2LL + m.chi2) * 1000) / 1000, m.minus2LLNull);
  assert.equal(Math.round(m.chi2 / m.minus2LLNull * 1000) / 1000, m.mcfadden);
  assert.equal(Math.round((m.table.yes.no + m.table.yes.yes) / m.n * 10000) / 100, 94.82);
  // Person A von Hand und die Probe der Chancen aus predict()
  const lA = m.intercept + m.pflicht.b * 2 + m.interesse.b * 2;
  assert.equal(Math.round(lA * 1000) / 1000, 1.178);
  assert.equal(Math.round(Math.exp(lA) * 1000) / 1000, 3.248);
  const ch = m.predict.map(p => p / (1 - p));
  assert.deepEqual([ch[0], ch[1], ch[2], ch[3]].map((c, i) => Math.round(c * (i ? 10 : 100)) / (i ? 10 : 100)), [3.25, 12.2, 24.1, 90.8]);
  assert.equal(Math.round(ch[1] / ch[0] * 1000) / 1000, m.pflicht.expB);
  assert.equal(Math.round(ch[3] / ch[2] * 1000) / 1000, m.pflicht.expB);
});

test('values by hand (rounded output numbers) give the table of B5 and the steps of B9', () => {
  const rows = [[20, '5,254', '191,3', '99,5 %'], [30, '4,494', '89,5', '98,9 %'], [40, '3,734', '41,8', '97,7 %'], [50, '2,974', '19,6', '95,1 %'],
    [60, '2,214', '9,15', '90,1 %'], [70, '1,454', '4,28', '81,1 %'], [80, '0,694', '2,00', '66,7 %'], [90, '−0,066', '0,94', '48,4 %']] as const;
  for (const [age, logit, chance, p] of rows) assert.deepEqual(chain(age), { logit, chance, p }, String(age));
  assert.equal(chanceText(byHand(70).chance), '4,28');
  assert.deepEqual(stepLines(30), ['Logit: −0,76', 'Chance: × 0,47 (89,5 → 41,8)', 'Wahrscheinlichkeit: −1,2 Prozentpunkte']);
  assert.deepEqual(stepLines(70), ['Logit: −0,76', 'Chance: × 0,47 (4,28 → 2,00)', 'Wahrscheinlichkeit: −14,4 Prozentpunkte']);
});

test('translator table as in the plan', () => {
  const plan = '1 % | 0,01 | −4,60; 5 % | 0,05 | −2,94; 10 % | 0,11 | −2,20; 20 % | 0,25 | −1,39; 25 % | 0,33 | −1,10; 50 % | 1 | 0; 75 % | 3 | 1,10; 80 % | 4 | 1,39; 90 % | 9 | 2,20; 95 % | 19 | 2,94; 99 % | 99 | 4,60';
  assert.equal(TRANSLATOR_ROWS.map(p => `${p} % | ${two(chanceOf(p))} | ${two(logitOf(p))}`).join('; '), plan);
  assert.deepEqual([two(chanceOf(78)), two(logitOf(78))], ['3,55', '1,27']);
});

test('self-test, error help and take-away script are complete', () => {
  assert.equal(SELF_TEST.length, 5);
  assert.deepEqual(SELF_TEST.map(s => s.answer), [1, 2, 1, 0, 1]);
  for (const s of SELF_TEST) assert.ok(s.answer >= 0 && s.answer < s.options.length && s.why, s.question);
  assert.equal(ERROR_HELP.length, 11);
  assert.match(SCRIPT, /^# Sitzung 11: Logistische Regression\n# Statistikatlas, Methoden Ib, ALLBUS 2023 \(ZA8831 v1\.3\.0\), gewichtet mit wghtpew\n/);
  assert.doesNotMatch(SCRIPT, /⟦|⟧/);
  assert.equal(SCRIPT_PARTS.length, 17);
  assert.ok(SCRIPT_PARTS.every(k => !TEMPLATES[k].tryOut));
  assert.deepEqual(KEYS.filter(k => !k.startsWith('frei_')), SCRIPT_PARTS);
  assert.match(SCRIPT, /# ---- Startblock ----\n/);
  assert.match(SCRIPT, /# ---- Aufgabe 4: −2LL des Nullmodells ----\n# −2LL des Nullmodells = −2LL des Modells \+ Chi-square; hier das Smartphone-Beispiel\n2370\.945 \+ 453\.950\n/);
  assert.doesNotMatch(SCRIPT, /Eine Idee/);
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

test('review findings: wording of the split, the AME and the K3B resolution; a4c tolerance', () => {
  const all = JSON.stringify([QUESTIONS, HINTS]);
  assert.doesNotMatch(all, /Hälfte/);
  assert.match(all, /Split-Teil/);
  const q = (id: string) => [...QUESTIONS.a3, ...QUESTIONS.a4].find(x => x.id === id)!;
  assert.match(JSON.stringify(q('a3g')), /mittlerer marginaler Effekt; eine ganze Stufe bringt meist etwas weniger/);
  assert.doesNotMatch(HINTS.a3[2], /\+5,4 Prozentpunkte je Stufe/);
  assert.match(HINTS.a3[2], /mittlere Steigung je Stufe/);
  assert.ok(K3B.resolution.startsWith('Der Logit sinkt bei beiden um 0,76, die Chance wird bei beiden mit 0,47 malgenommen.'));
  assert.equal(judge(q('a4c'), '12,6'), 'right', 'R rechnet mit ungerundeten Zellen: 18/143 = 12,6');
  assert.match(JSON.stringify(q('a4c')), /ungerundeten Zellen/);
});

test('Zum Anfassen, Kursplan: the constructed example (Aufgabe 1 und 2) and the S-curves of the gated parts', () => {
  const { n, ja } = ANFASSEN_BEISPIEL;
  const anteil = ja.map(j => 100 * j / n);
  assert.deepEqual(anteil, [20, 50, 80, 95]);
  const K = ANFASSEN_KURSPLAN;
  // Teil 1: Stufe 1 bis 3 gleich weit auseinander; die verlängerte Gerade käme bei Stufe 4 über 100 %, am Regler erreichbar.
  assert.equal(anteil[1] - anteil[0], anteil[2] - anteil[1]);
  assert.equal(anteil[2] + (anteil[2] - anteil[1]), K.geradeSoll);
  assert.ok(K.geradeSoll > 100 && K.geradeSoll + K.geradeTol <= K.reglerBis && K.geradeSoll % K.reglerSchritt === 0);
  assert.ok(K.reglerSchritt <= 2 * K.geradeTol, 'Reglerschritt höchstens doppelt so groß wie die Toleranz');
  // Teil 2: Karten = Wahrscheinlichkeit, Chance, Logit von Stufe 1 und 3; Stufe 2 steht da.
  const sprachen = (p: number) => [de2(p / 100, 1), two(chanceOf(p)), (logitOf(p) > 0 ? '+' : '') + two(logitOf(p))];
  assert.deepEqual(sprachen(anteil[0]), K.loesung.s1);
  assert.deepEqual(sprachen(anteil[2]), K.loesung.s3);
  assert.deepEqual([de2(anteil[1] / 100, 1), two(chanceOf(anteil[1])), two(logitOf(anteil[1]))], K.stufe2);
  assert.deepEqual([...K.loesung.s1, ...K.loesung.s3].sort(), [...K.karten].sort());
  // Aufgabe 2, Teil 1: mit dem Faktor 4 trifft die Kurve Stufe 1 bis 3 genau und ist unter allen Reglerstellungen die beste.
  const fehler = (f: number) => anteil.reduce((s2, a, i) => s2 + (100 * kurveBeispiel(i + 1, f) - a) ** 2, 0);
  for (const i of [0, 1, 2]) assert.ok(Math.abs(100 * kurveBeispiel(i + 1, K.faktorRichtig) - anteil[i]) < 1e-9);
  assert.ok(Math.abs(100 * kurveBeispiel(4, K.faktorRichtig) - anteil[3]) < 1, 'Stufe 4 fast auf der Kurve');
  const besser = K.faktoren.filter(f => f !== K.faktorRichtig && fehler(f) <= fehler(K.faktorRichtig));
  assert.deepEqual(besser, []);
  assert.equal(K.faktoren[K.faktorStart], 1);
  // Schritte auf der Kurve: von Stufe 2 nach 3 mehr Prozentpunkte als von 3 nach 4, die Chance je Stufe mal 4.
  const pp = (a: number, b: number) => Math.round(100 * (kurveBeispiel(b, 4) - kurveBeispiel(a, 4)));
  assert.deepEqual([pp(2, 3), pp(3, 4)], [30, 14]);
  // Lösungsschutz: kein Anteil, keine Chance und kein Schritt des Beispiels ist eine richtige Antwort einer Frage des Kapitels.
  const werte = [...anteil, ...anteil.map(chanceOf), ...anteil.slice(1).map((a, i) => a - anteil[i]), pp(2, 3), pp(3, 4), K.geradeSoll];
  // Ausnahme: Die Chance 4 von Stufe 3 trifft zufällig die Antwort von a1d (4,0 Prozentpunkte); eine einzelne Ziffer verrät nichts,
  // und a1d fragt nach einer Differenz zweier Anteile der Kreuztabelle, nicht nach einer Chance.
  for (const q of Object.values(QUESTIONS).flat()) for (const v of werte) if (!(q.id === 'a1d' && v === 4)) assert.notEqual(judge(q, String(v).replace('.', ',')), 'right', `${q.id}: ${v}`);
  // Aufgabe 1, gesperrter Teil: S-Kurve des Modells nur mit dem Pflichtgefühl, nachgerechnet mit den gedruckten Zahlen.
  ANFASSEN_KURVE.forEach((p, i) => {
    const vonHand = 1 / (1 + Math.exp(-(VOTE_MODEL_PFLICHT.intercept + VOTE_MODEL_PFLICHT.b * (i + 1))));
    assert.ok(Math.abs(vonHand - p) < 5e-4, `Stufe ${i + 1}: ${vonHand} statt ${p}`);
  });
  const echt = CROSSTAB.map(r => r.rowYes);
  assert.deepEqual(echt.map(a => Math.round(100 * chanceOf(a)) / 100), [1.59, 3.61, 18.23, 82.33]);
  assert.deepEqual(echt.map(a => Math.round(100 * logitOf(a)) / 100), [0.46, 1.28, 2.9, 4.41]);
  // Aufgabe 2, gesperrter Teil: dein Modell bei mittlerem Interesse; mit den gedruckten Zahlen nahe an predict() (VOTE_MODEL.steps).
  [1, 2, 3, 4].forEach((x, i) => assert.ok(Math.abs(kurveModell(x) - VOTE_MODEL.steps[i]) < 5e-3, `pflicht ${x}`));
  const m = [1, 2, 3, 4].map(x => kurveModell(x));
  assert.deepEqual([0, 1, 2].map(i => Math.round(100 * (m[i + 1] - m[i]))), [27, 12, 4]);
  const ch = m.map(p => p / (1 - p));
  for (const i of [0, 1, 2]) assert.ok(Math.abs(ch[i + 1] / ch[i] - Math.exp(VOTE_MODEL.pflicht.b)) < 1e-9);
});
const de2 = (x: number, d: number) => (Math.round(x * 10 ** d) / 10 ** d).toString().replace('.', ',');

test('Kursplan: Fragen je Abschnitt, Hilfen, Auflösungen, Selbsttest', () => {
  const ids = (k: 'a1' | 'a2') => QUESTIONS[k].map(x => x.id).sort();
  assert.deepEqual([...KERN_FRAGEN.a1, ...KERN_FRAGEN.u3].sort(), ids('a1'));
  assert.deepEqual([...KERN_FRAGEN.a2, ...KERN_FRAGEN.u4].sort(), ids('a2'));
  const kern = KERN_FRAGEN.a1.length + KERN_FRAGEN.a2.length;
  assert.ok(kern >= 6 && kern <= 8, `Kern: ${kern} Fragen`);
  for (const [k, h] of Object.entries(HINTS_LERNPFAD)) { assert.equal(h.length, 3, k); for (const t of h) assert.doesNotMatch(t, /Grundlage|·|<\/?code>/, k); }
  assert.equal(SELF_TEST_LERNPFAD.length, SELF_TEST.length + 1);
  for (const t of SELF_TEST_LERNPFAD) { assert.ok(t.answer >= 0 && t.answer < t.options.length && t.why); assert.doesNotMatch(t.why, /Grundlage/); }
  for (const t of Object.values(AUFLOESUNG_LERNPFAD)) assert.match(t, /^Tatsächlich /);
  assert.doesNotMatch(JSON.stringify([TEXT_LERNPFAD, HINTS_LERNPFAD, SELF_TEST_LERNPFAD, AUFLOESUNG_LERNPFAD, ANFASSEN_KURSPLAN]), /fiktiv|·/);
});

/** Was der Lernpfad außerhalb der Fragen zeigt, als Daten: kapitel.js (mit Attrappen-Hilfen ausgewertet), dazu der Quelltext von
 *  anfassen.tsx, inhalt.tsx und mitnehmen.tsx. Nicht dabei: die Festlegungen von Übung 1 und 2 (ihre Auflösung erscheint erst,
 *  wenn alle Fragen der Übung richtig sind) und die Fragen selbst (unten einzeln geprüft). */
function seitenTexte(): [string, string][] {
  const D = JSON.parse(JSON.stringify(INHALT)) as Record<string, unknown>;
  const ctx: Record<string, unknown> = { console };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(readFileSync(new URL('../../../lernpfad/kapitel/k11/kapitel.js', import.meta.url), 'utf8'), ctx);
  const kap = (ctx.window as { KAPITEL: (h: unknown) => { TASKS: Record<string, unknown>[]; FREI: Record<string, unknown> } }).KAPITEL({
    D, T: D.TEMPLATES, esc: (x: string) => String(x),
    warum: (label: string, html: string) => ({ label, html }), denk: (label: string, o: unknown) => ({ label, o }),
    probier: (label: string, html: string) => ({ label, html }),
  });
  const aus: [string, string][] = [];
  const sammle = (x: unknown, wo: string) => {
    if (typeof x === 'string') aus.push([wo, x]);
    else if (Array.isArray(x)) x.forEach((v, i) => sammle(v, `${wo}[${i}]`));
    else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (k !== 'fragen' && k !== 'vorhersage' && k !== 'code') sammle(v, `${wo}.${k}`);
  };
  for (const t of kap.TASKS) sammle(t, `kapitel.js ${t.id}`);
  sammle(kap.FREI, 'kapitel.js FREI');
  for (const f of ['anfassen.tsx', 'inhalt.tsx', 'mitnehmen.tsx']) aus.push([f, readFileSync(new URL(`../../../lernpfad/kapitel/k11/${f}`, import.meta.url), 'utf8')]);
  assert.ok(aus.length > 120, `Seitentexte gefunden: ${aus.length}`);
  return aus;
}

test('Kursplan: kein Text einer Frage (Stamm, Optionen, Hilfe, Rückmeldungen, Sonderfälle), keine Hilfe und kein Seitentext nennt die Antwort einer anderen Frage', () => {
  // Gemeinsame Prüfung aus src/tasks/kit/antwortLecks.ts: Kern und Übungen, alles im Wortlaut des Lernpfads (mit u4-ohne, Übung 4).
  // Mit der Wiederholung (Übung 5, 28.11.2026): ihre Rückmeldungen falscher Optionen und Eingaben (wrongByOption, specialInput) zählen mit.
  const LP_Q = [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3, ...QUESTIONS.a4, ...FRAGEN_LERNPFAD.u4, ...Object.values(FRAGEN_WIEDERHOLUNG).flat()];
  const roh = (x: (typeof LP_Q)[number]): [string, string][] => [
    ['Stamm', x.label], ['Hilfe', x.help ?? ''], ['Hinweis', x.hint], ['richtig', x.right], ['kurz', x.short ?? ''],
    ...(x.kind === 'choice' ? x.options.map(o => [`Option ${o.value}`, o.label] as [string, string]) : []),
    ...(SPECIAL[x.id] ?? []).map(s => [`Sonderfall ${s.at}`, s.text] as [string, string]),
    ...Object.entries((x.kind === 'choice' ? x.wrongByOption : x.specialInput) ?? {}).map(([k, t]) => [`eigene Rückmeldung ${k}`, t] as [string, string]),
  ];
  const texte = (x: (typeof LP_Q)[number]): [string, string][] => roh(x).map(([w, t]) => [w, lernpfadText(x.id, t)]);
  const antwort = (x: (typeof LP_Q)[number]) => antwortTokens(x, t => lernpfadText(x.id, t));
  // Hilfen: Stufe 1 ist immer offen; Stufe 2 und 3 dürfen nur Antworten ihres eigenen Abschnitts nennen.
  const ABSCHNITT: Record<string, readonly string[]> = { ...KERN_FRAGEN, u4: [...KERN_FRAGEN.u4, ...FRAGEN_LERNPFAD.u4.map(q => q.id)], a3: QUESTIONS.a3.map(q => q.id), a4: QUESTIONS.a4.map(q => q.id) };
  const immer: [string, string][] = [
    ...Object.entries(HINTS_LERNPFAD).map(([k, h]) => [`Hilfe Stufe 1 ${k}`, h[0]] as [string, string]),
    ...seitenTexte(),
  ];
  // Ausnahme: a4b nennt seine eigene Antwort 94,82; darin steckt das Stück „94“ von a1b (94,17 ± 0,2), ohne die Zahl von a1b zu verraten.
  const erlaubt = (x: (typeof LP_Q)[number], geber: (typeof LP_Q)[number]) => x.id === 'a4b' && geber.id === 'a1b';
  // u4-ohne: Wer die Antwort von a2b (3,765) kennt, liest aus „3,888“ (Exp(B) ohne Interesse) die Antwort „etwas größer“ ab.
  const abgeleitet = { 'u4-ohne': ['3,888', '3.888', '3,89'] };
  assert.deepEqual(antwortLecks({ fragen: LP_Q, texte, antwort, immer, erlaubt, abgeleitet }), []);
  const fremd: string[] = [];
  for (const [k, h] of Object.entries(HINTS_LERNPFAD)) for (const q of LP_Q.filter(x => !ABSCHNITT[k].includes(x.id) && !(k === 'a4' && x.id === 'a1b'))) {
    for (const tok of antwort(q)) for (const [i, t] of h.entries()) if (i > 0 && new RegExp(`(?<![\\d,.])${tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\d])`).test(t)) fremd.push(`Hilfe ${k} Stufe ${i + 1} nennt ${q.id}: ${tok}`);
  }
  assert.deepEqual(fremd, []);
  // Gegenprobe: Ohne die Ersetzungen schlägt die Prüfung an (a1g nennt in einer Option die Antwort von a1f).
  const ohne = antwortLecks({ fragen: LP_Q, texte: roh, antwort: x => antwortTokens(x) });
  assert.ok(ohne.some(l => l.startsWith('a1g Option zuEins nennt die Antwort von a1f')), 'Gegenprobe');
  // Jede Ersetzung trifft auch etwas (sonst ist ein Wortlaut aus content.ts veraltet).
  assert.deepEqual(veralteteErsetzungen(TEXT_LERNPFAD, id => roh(LP_Q.find(x => x.id === id)!).map(([, t]) => t).join('\n')), []);
});

test('Kursplan: kein offener Text (Verstehen, Mitnehmen, Seitentexte, Fragen) nennt eine Lösung der Teile zum Anfassen (Gegenlesung K11, Befund 1)', () => {
  const K = ANFASSEN_KURSPLAN;
  // Lösungen: die Karten von A1 Teil 2 (ohne einzelne Ziffern), die verlängerte Gerade aus A1 Teil 1, der Faktor aus A2 Teil 1.
  const loesungen = [...new Set([...K.loesung.s1, ...K.loesung.s3, K.loesung.s3[2].replace('+', '')])].filter(t => !/^[−+-]?\d$/.test(t));
  loesungen.push(String(K.geradeSoll), `Chance ${K.loesung.s3[1]}`, `× ${K.faktorRichtig}`, `Faktor ${K.faktorRichtig}`, `mal ${K.faktorRichtig}`);
  const offen: [string, string][] = [
    ...seitenTexte().filter(([wo]) => wo !== 'anfassen.tsx'),
    ...[...Object.values(QUESTIONS).flat(), ...Object.values(FRAGEN_WIEDERHOLUNG).flat()].flatMap(q => [q.label, q.help ?? '', ...(q.kind === 'choice' ? q.options.map(o => o.label) : [])].map(t => [`Frage ${q.id}`, lernpfadText(q.id, t)] as [string, string])),
    ...Object.entries(HINTS_LERNPFAD).map(([k, h]) => [`Hilfe Stufe 1 ${k}`, h[0]] as [string, string]),
    ...SELF_TEST_LERNPFAD.map(t => ['Selbsttest', `${t.question} ${t.options.join(' ')} ${t.why}`] as [string, string]),
  ];
  const funde = offen.flatMap(([wo, t]) => loesungen.filter(l => nennt(t, l)).map(l => `${wo} nennt „${l}“`));
  assert.deepEqual(funde, []);
});

test('Funktionen im Kern (27.11.2026): die Lernpfad-Vorlage zu A2 Schritt 4 besteht die Stilprüfung, läuft für sich und steht wörtlich im Zahlen-Skript', async () => {
  const { TEMPLATES_LERNPFAD: L } = await import('./content');
  assert.deepEqual(Object.keys(L), ['a2p_lp']);
  const skript = readFileSync(new URL('../../../docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/sitzung11-zahlen.R', import.meta.url), 'utf8');
  for (const [key, t] of Object.entries(L)) {
    assert.ok(!(key in TEMPLATES), key);
    const code = parseMarks(t.code).code;
    assert.deepEqual(parseMarks(t.code).marks, [], key);
    assert.deepEqual(rStyleProblems(code), [], key);
    assert.doesNotMatch(code, /\|>|ifelse|!\s*is\.na/, key);
    assert.match(code, /^daten <- allbus %>%/m, key);
    assert.ok(skript.includes(code), `${key} steht wörtlich in sitzung11-zahlen.R`);
  }
  const c = L.a2p_lp.code;
  // Variablen wie in a2, Modell wie in a2 mit beiden Prädiktoren, gewichtet.
  assert.ok(c.includes(TEMPLATES.a2.code.split('\n').slice(2, 7).join('\n')), 'mutate() wie in a2');
  assert.match(c, /logistic_regression\(waehlen ~ pflicht \+ interesse, weights = wghtpew\)/);
  // frequency() ungewichtet (sonst zeigt die Ausgabe 94,83, die Antwort von a4b), bei den Befragten im Modell.
  assert.match(c, /drop_na\(waehlen, pflicht, interesse\)/);
  assert.match(c, /frequency\(waehlen\)\n/);
  // Vier Stufen bei mittlerem Interesse: nicht die Personen A (2, 2) und B (3, 4) aus Übung 1.
  assert.ok(c.includes('pflicht   = c(1, 2, 3, 4),\n  interesse = c(3, 3, 3, 3)'));
  assert.match(c, /predict\(newdata = stufen, type = "response"\)/);
  // Kurzausgabe des AME ohne summary(); die Tabelle bleibt Übung 1 (a3m).
  assert.match(c, /marginal_effects\(\)$/);
});

test('Aufgaben-Abgleich: Festlegungen der Übungen 3 und 4 (neue Ids, Auflösung passt zu den Zahlen, keine Antwort einer anderen Frage)', () => {
  const { u3, u4 } = FESTLEGUNG_LERNPFAD;
  const alt = Object.values(PREDICTIONS).map(p => p.id);
  for (const f of [u3, u4]) assert.ok(!alt.includes(f.id) && f.options.length === 3, f.id);
  // Übung 3: 94,17 % mit gültiger Antwort wollen wählen, also „über 90 %“ (dieselbe Zahl wie a1b).
  const a1b = QUESTIONS.a1.find(q => q.id === 'a1b')!;
  assert.equal(VOTE_FREQ.validYes, a1b.target);
  assert.ok(VOTE_FREQ.validYes > 90 && u3.resolution.startsWith('Über 90 %') && u3.options.includes('über 90 %') && u3.resolution.includes('94,17'));
  assert.ok(100 - VOTE_FREQ.validYes < 6 && 100 - VOTE_FREQ.validYes > 5, 'knapp 6 von 100');
  // Übung 4: Exp(B) des Interesses 1,405, also 40,5 % mehr Chance, „um 10 bis 100 %“ (dieselbe Zahl wie a2d).
  const a2d = QUESTIONS.a2.find(q => q.id === 'a2d')!;
  const prozent = Math.round((VOTE_MODEL.interesse.expB - 1) * 1000) / 10;
  assert.equal(prozent, a2d.target);
  assert.ok(prozent > 10 && prozent < 100 && u4.resolution.startsWith('Um 10 bis 100 %') && u4.resolution.includes('40,5') && u4.resolution.includes('1,405'));
  // Stamm und Optionen stehen gleich da; die Auflösung erst nach den Fragen der eigenen Übung und nennt nur deren Antworten.
  const LP_Q = [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3, ...QUESTIONS.a4, ...FRAGEN_LERNPFAD.u4, ...Object.values(FRAGEN_WIEDERHOLUNG).flat()];
  const antwort = (x: (typeof LP_Q)[number]) => antwortTokens(x, t => lernpfadText(x.id, t));
  const pruef = (f: typeof u3, eigene: readonly string[], wo: string) => {
    for (const x of LP_Q) for (const tok of antwort(x)) {
      for (const t of [f.prompt, ...f.options]) assert.ok(!nennt(t, tok), `${wo} Stamm/Option nennt ${x.id}: ${tok}`);
      if (!eigene.includes(x.id)) assert.ok(!nennt(f.resolution, tok), `${wo} Auflösung nennt ${x.id}: ${tok}`);
    }
  };
  pruef(u3, KERN_FRAGEN.u3, 'Übung 3');
  pruef(u4, [...KERN_FRAGEN.u4, 'u4-ohne'], 'Übung 4');
  // Weder der Anteil bei „stimme gar nicht zu“ (a1c) noch der Faktor des Pflichtgefühls (a2b, ohne Interesse 3,888) steht darin.
  assert.doesNotMatch(JSON.stringify(FESTLEGUNG_LERNPFAD), /61,4|3,7[67]|3,888|fiktiv|·/);
});

test('Nachbesserung Aufgaben-Abgleich (Gegenlesung Befund 3 und 4): eigene Schritt-Ids der Festlegungen, Übung 4 mit a2-2 „Ohne das Interesse“ und u4-ohne', () => {
  const js = readFileSync(new URL('../../../lernpfad/kapitel/k11/kapitel.js', import.meta.url), 'utf8');
  // Festlegungen: Schritt-Ids u3-p und u4-p; die alten a1-p und a2-p gehörten zu den alten Festlegungen (alter Haken ohne Wahl).
  assert.match(js, /\{ id: 'u3-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: vorL\('u3'\)/);
  assert.match(js, /\{ id: 'u4-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: vorL\('u4'\)/);
  assert.doesNotMatch(js, /id: 'a[12]-p'/);
  const inhalt = readFileSync(new URL('../../../lernpfad/kapitel/k11/inhalt.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(inhalt, /#a[12]-p\b/);
  // Übung 4: Schritt 3 ist der alte Schritt a2-2, die Frage u4-ohne steht im Block von Schritt 4 nach a2d.
  assert.match(js, /\{ id: 'u4-p'[\s\S]*?\{ id: 'a2-3'[\s\S]*?\{ id: 'a2-2', art: 'journal', titel: 'Ohne das Interesse'[\s\S]*?\{ id: 'u4-f'/);
  assert.match(js, /fragen\(\[\.\.\.D\.KERN_FRAGEN\.u4\.slice\(0, 2\), \.\.\.D\.FRAGEN_LERNPFAD\.u4\.map\(q => q\.id\), \.\.\.D\.KERN_FRAGEN\.u4\.slice\(2\)\], 'u4'\)/);
  assert.deepEqual(FRAGEN_LERNPFAD.u4.map(q => q.id), ['u4-ohne']);
  const q = FRAGEN_LERNPFAD.u4[0];
  const alle = new Set(Object.values(QUESTIONS).flat().map(x => x.id));
  assert.ok(!alle.has(q.id));
  // Ohne das Interesse 3,888, mit dem Interesse 3,765 (a2b): etwas größer.
  const a2b = QUESTIONS.a2.find(x => x.id === 'a2b')!;
  assert.ok(q.kind === 'choice' && q.target === 'groesser' && VOTE_MODEL_PFLICHT.expB > Number(a2b.target) && VOTE_MODEL_PFLICHT.expB - Number(a2b.target) < 0.2);
  assert.equal(judge(q, 'groesser'), 'right');
  assert.match(q.right, /3,888/);
  assert.doesNotMatch(JSON.stringify(q), /3,76|3\.76|3,77/);
  // Die Rückmeldung von a2b nennt 3,888 im Lernpfad nicht mehr; die Atlas-Seite bleibt.
  assert.doesNotMatch(lernpfadText('a2b', a2b.right), /3,888/);
  assert.match(a2b.right, /3,888/);
});

/* ---------- Übung 5: Wiederholung „Sitzung 7 bis 11 verknüpfen“ (28.11.2026, .superpowers/sdd/klausurnah/auftrag.md) ---------- */

test('Wiederholung Übung 5: am Ende, drei Fragenschritte ohne Code, 8 bis 12 Fragen, eigene Rückmeldungen, B des Dummys aus Sitzung 7', async () => {
  const W = FRAGEN_WIEDERHOLUNG;
  const alle = Object.values(W).flat();
  assert.ok(alle.length >= 8 && alle.length <= 12, `${alle.length} Fragen`);
  for (const [k, qs] of Object.entries(W)) assert.ok(qs.length >= 3 && qs.length <= 5, k);
  const andere = new Set([...Object.values(QUESTIONS).flat(), ...FRAGEN_LERNPFAD.u4, K1C_Q, K2B_Q].map(q => q.id));
  const ids = alle.map(q => q.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const q of alle) {
    assert.ok(!andere.has(q.id) && q.id.startsWith('u5-'), q.id);
    assert.ok(q.label && q.right && q.hint && q.short, q.id);
    if (q.kind === 'choice') {
      assert.ok(q.options.some(o => o.value === q.target), q.id);
      assert.deepEqual(Object.keys(q.wrongByOption ?? {}).sort(), q.options.map(o => o.value).filter(v => v !== q.target).sort(), q.id);
      for (const o of q.options) assert.equal(judge(q, o.value), o.value === q.target ? 'right' : 'wrong', `${q.id} ${o.value}`);
    }
    assert.match(q.right, /Sitzung \d|hier/, q.id);
    assert.doesNotMatch(JSON.stringify(q), /Klausur|fiktiv|·|⟦/, q.id);
  }
  // Die Zahlenfrage: B des Dummys abitur = Unterschied der gewichteten Gruppenmittelwerte aus Sitzung 7 (PT03_ABITUR), dort auch als Welch-diff.
  const { PT03_ABITUR } = await import('../s07/content');
  const [ohne, mit] = PT03_ABITUR.groups;
  assert.deepEqual([ohne.label, mit.label], ['ohne Abitur', 'mit Abitur']);
  assert.deepEqual([WIEDERHOLUNG_ABITUR.ohne, WIEDERHOLUNG_ABITUR.mit], [ohne.mean, mit.mean]);
  assert.ok(Math.abs(WIEDERHOLUNG_ABITUR.b - (mit.mean - ohne.mean)) < 1e-9 && Math.abs(WIEDERHOLUNG_ABITUR.b + PT03_ABITUR.welch.diff) < 1e-9);
  const d = W['u5-1'].find(q => q.id === 'u5-dummy')!;
  assert.ok(d.kind === 'number' && d.target === WIEDERHOLUNG_ABITUR.b && d.label.includes('3,688') && d.label.includes('4,348'));
  for (const v of ['0,66', '0.660', '0,660']) assert.equal(judge(d, v), 'right', v);
  for (const v of ['3,688', '4,348', '-0,66']) assert.equal(judge(d, v), 'wrong', v);
  // kapitel.js: Übung 5 steht zuletzt (Nummern der Übungen 1 bis 4 bleiben), nur Fragenschritte; Verstehen gu5 mit THEMEN-Eintrag.
  const js = readFileSync(new URL('../../../lernpfad/kapitel/k11/kapitel.js', import.meta.url), 'utf8');
  assert.match(js, /\{ id: 'u4', n: 6, uebung: true[\s\S]*\{ id: 'u5', n: 7, uebung: true, titel: 'Wiederholung: Sitzung 7 bis 11 verknüpfen', grund: 'gu5'[\s\S]*\n\];/);
  const u5js = js.slice(js.indexOf("{ id: 'u5', n: 7"), js.indexOf('/* ---------- Weiter, wenn du magst'));
  assert.deepEqual([...u5js.matchAll(/\{ id: '(u5-\d)', art: '(\w+)'/g)].map(m => `${m[1]}:${m[2]}`), ['u5-1:fragen', 'u5-2:fragen', 'u5-3:fragen']);
  assert.doesNotMatch(u5js, /wk:|art: 'code'|Journal|Klausur|RStudio/);
  const inhalt = readFileSync(new URL('../../../lernpfad/kapitel/k11/inhalt.tsx', import.meta.url), 'utf8');
  assert.match(inhalt, /\{ id: 'gu5', n: 'Ü5', kurz: 'Übung 5'[^\n]*zu: \['#u5', 'Übung 5'\]/);
  assert.match(inhalt, /<Abschnitt id="gu5" n=\{7\} name="Übung 5" marke="Ü5" href="#u5"/);
  // PRUEFEN zeigt die eigene Rückmeldung einer falschen Option (sonst stünde dort nur der allgemeine Hinweis).
  const b = readFileSync(new URL('../../../lernpfad/kapitel/k11/bausteine.tsx', import.meta.url), 'utf8');
  assert.match(b, /if \(r\.text !== q\.hint\) return \{ result: 'wrong', text: neuerVerweis\(r\.text\) \};/);
});
