// Sitzung 5 „Kreuztabellen“: Zahlen, Vorlagen und Fragen aus docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/sitzung05.md, nur Daten.
// Alle Zahlen: ALLBUS 2023, ZA8831 v1.3.0, ungewichtet (drei Vergleichswerte gewichtet), nur Aggregate. Geprüft in allbus.local.test.ts.
import type { Question } from '../answers';

/* ---------- Daten ---------- */

/** Größe des Datensatzes allbus (Zeilen × Spalten). */
export const ALLBUS_DIM = { rows: 5246, cols: 579 };

export type WorkRow = { id: 'voll' | 'teil' | 'neben' | 'nicht' | 'ohne'; label: string; n: number };
/** Erwerbsform `work`: Antworten mit Code und Zahl der Befragten (Grundlage 3, „Kategorien zusammenfassen“). */
export const WORK: WorkRow[] = [
  { id: 'voll', label: 'Vollzeit, ganztags (1)', n: 2193 },
  { id: 'teil', label: 'Teilzeit (2)', n: 784 },
  { id: 'neben', label: 'nebenher berufstätig (3)', n: 385 },
  { id: 'nicht', label: 'nicht erwerbstätig (4)', n: 1849 },
  { id: 'ohne', label: 'ohne gültige Angabe (Datenfehler, keine Angabe)', n: 35 },
];

/** `teilzeit = rec(work, rules = "2:3=1 [Teilzeit]; 1=0 [Vollzeit]; else=NA")`, ausgezählt mit frequency(). */
export const TEILZEIT = { vollzeit: 2193, teilzeit: 1169, valid: 3362, system: 1884, validPct: [65.23, 34.77], mean: 0.35 };

export type Cross = {
  rows: string[]; cols: string[]; cells: number[][];
  /** Fälle mit fehlender Angabe bei mindestens einer der beiden Variablen. */
  missing: number;
};
/** crosstab(sex, teilzeit): Zeilen MANN, FRAU, DIVERS; Spalten Vollzeit, Teilzeit. */
export const SEX_TEILZEIT: Cross = { rows: ['Mann', 'Frau', 'Divers'], cols: ['Vollzeit', 'Teilzeit'], cells: [[1379, 301], [805, 860], [8, 6]], missing: 1887 };

/** crosstab(misstrauen, nichtwahl): Zeilen misstraut nicht, misstraut; Spalten würde wählen, würde nicht wählen. */
export const MISS_NW: Cross = { rows: ['misstraut nicht', 'misstraut'], cols: ['würde wählen', 'würde nicht wählen'], cells: [[810, 19], [1829, 127]], missing: 2461 };

/**
 * Lernpfad, Schritte „Zum Anfassen“ (A1 Schritt 2, A3 Schritt 7; seit 25.11.2026): ein Beispiel mit 16 Befragten, keine ALLBUS-Daten.
 * Zwei Fragen: Wohnort (Stadt, Land) und „Fährst du täglich Auto?“ (ja, nein; null = keine Angabe). Person 12 fehlt deshalb in der Tabelle.
 * Geprüft in sitzung05-zahlen.R (crosstab() mit denselben 16 Personen) und content.test.ts.
 */
export const ANFASSEN_PERSONEN: { wohnort: 'Stadt' | 'Land'; auto: 'ja' | 'nein' | null }[] = [
  { wohnort: 'Stadt', auto: 'nein' }, { wohnort: 'Land', auto: 'ja' }, { wohnort: 'Stadt', auto: 'ja' }, { wohnort: 'Stadt', auto: 'nein' },
  { wohnort: 'Land', auto: 'ja' }, { wohnort: 'Stadt', auto: 'nein' }, { wohnort: 'Stadt', auto: 'nein' }, { wohnort: 'Land', auto: 'nein' },
  { wohnort: 'Stadt', auto: 'ja' }, { wohnort: 'Stadt', auto: 'nein' }, { wohnort: 'Land', auto: 'ja' }, { wohnort: 'Stadt', auto: null },
  { wohnort: 'Land', auto: 'ja' }, { wohnort: 'Stadt', auto: 'nein' }, { wohnort: 'Stadt', auto: 'ja' }, { wohnort: 'Stadt', auto: 'nein' },
];
/** Dasselbe Beispiel als Kreuztabelle in der Reihenfolge von crosstab(wohnort, auto): Zeilen Stadt, Land; Spalten nein (Code 0), ja (Code 1). */
export const ANFASSEN_TABELLE: Cross = { rows: ['Stadt', 'Land'], cols: ['nein', 'ja'], cells: [[7, 3], [1, 4]], missing: 1 };

/** Dieselbe Tabelle mit der engeren Regel (nur ‚stimme voll zu‘ = misstraut: 1=1, 2:4=0); Festlegung und Rückmeldungen in Aufgabe 3. */
export const MISS_NW_VOLL: Cross = { rows: ['misstraut nicht', 'misstraut'], cols: ['würde wählen', 'würde nicht wählen'], cells: [[1879, 73], [760, 73]], missing: 2461 };

/** frequency(pe01): Codes 1 bis 4, fehlend (TNZ: SPLIT und andere). */
export const PE01 = {
  labels: ['STIMME VOLL ZU', 'STIMME EHER ZU', 'STIMME EHER NICHT ZU', 'STIMME GAR NICHT ZU'],
  counts: [1144, 1486, 868, 100],
  validPct: [31.80, 41.30, 24.12, 2.78],
  valid: 3598, missing: 1648, split: 1596,
};
/** misstrauen gelöst (1:2=1, 3:4=0) und mit dem Platzhalter (1=1, 2:4=0). */
export const MISSTRAUEN = { yes: 2630, no: 968, valid: 3598, system: 1648, validPct: [26.90, 73.10], mean: 0.73, share: 73.1, placeholderYes: 1144, placeholderNo: 2454 };
/** nichtwahl: 91 = 1, 1:90 = 0, else = NA. */
export const NICHTWAHL = { yes: 236, no: 3748, valid: 3984, system: 1262, validPct: [94.08, 5.92], mean: 0.06, notEligible: 186, dontKnow: 603 };
/** Probier-Werkstatt A1: pe01 nur bei gültiger Wahlabsicht (drop_na(nichtwahl)). */
export const PE01_WITH_VOTE = { total: 3984, valid: 2785, validPct: [29.91, 40.32, 26.89, 2.87] };

/** ep01 Wirtschaftslage, Codes 1 bis 5 (Grundlage 4). */
export const EP01 = { labels: ['SEHR GUT', 'GUT', 'TEILS/TEILS', 'SCHLECHT', 'SEHR SCHLECHT'], counts: [95, 1338, 2684, 919, 158], n: 5194, mean: 2.94, meanRev: 3.06 };

/** pe05 umgepolt (rules = "rev"): Codes 1 bis 4 mit ihren Wörtern; fehlend wie pe05. */
export const PE05_UM = { labels: ['STIMME GAR NICHT ZU', 'STIMME EHER NICHT ZU', 'STIMME EHER ZU', 'STIMME VOLL ZU'], counts: [578, 1476, 1399, 149], split: 1596 };

/** Zeilenprozente „würde nicht wählen“ je Gruppe (Aufgabe 4); n je Zeile und N (valid). */
export const PE05_NW = {
  solved: { no: { n: 1267, pct: 3.2 }, yes: { n: 1512, pct: 6.9, count: 104 }, valid: 2779 },
  placeholder: { no: 4.2, yes: 10.6 },
  without: { no: 6.9, yes: 3.2 },
};

/** Probier-Werkstätten: West/Ost misstrauen (row %), pa35 mit zwei Regeln („würde nicht wählen“, row %). */
export const EAST_WEST = { west: 70.6, east: 78.3 };
export const PA35 = { split2: { yes: 8.3, no: 3.5 }, split3: { yes: 6.6, no: 1.8 } };

/** Überblick: chi_square(misstrauen, nichtwahl), ungewichtet. */
export const CHI = { chi2: 20.685, df: 1, n: 2785, v: 0.086, minExpected: 43.5 };

/** Gewichtete Vergleichswerte (wghtpew), nur in „Genauer erklärt“ und einer Rückmeldung. */
export const WEIGHTED = { womenPart: 53.5, menPart: 17.8, col87: 86.6 };

/* ---------- Prozent einer Kreuztabelle ---------- */

export type Basis = 'row' | 'col' | 'total';
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** Randsummen: Zeilen, Spalten, alle. */
export function margins(c: Cross) {
  const rowSums = c.cells.map(sum);
  const colSums = c.cols.map((_, j) => sum(c.cells.map(r => r[j])));
  return { rowSums, colSums, n: sum(rowSums) };
}
/** Prozent einer Zelle (i, j) mit der Basis; i = rows.length ist die Zeile Total, j = cols.length die Spalte Total. */
export function percent(c: Cross, basis: Basis, i: number, j: number): number {
  const { rowSums, colSums, n } = margins(c);
  const count = i === c.rows.length ? (j === c.cols.length ? n : colSums[j]) : j === c.cols.length ? rowSums[i] : c.cells[i][j];
  const base = basis === 'total' ? n : basis === 'row' ? (i === c.rows.length ? n : rowSums[i]) : (j === c.cols.length ? n : colSums[j]);
  return count / base * 100;
}
/** Eine Nachkommastelle wie in der Ausgabe von crosstab(). */
export const round1 = (x: number) => Math.round(x * 10) / 10;

/* ---------- Kategorien zusammenfassen (Grundlage 3) ---------- */

export type Group = '1' | '0' | 'na';
export const GROUP_LABELS: Record<Group, string> = { '1': 'Kategorie 1: Teilzeit', '0': 'Kategorie 0: Vollzeit', na: 'leer (NA): zählt nicht mit' };
/** Benannte Umkodierungen in der Reihenfolge von WORK, mit Rückmeldung (Anteil in sitzung05-zahlen.R geprüft). */
export const CUTS: { id: string; groups: Group[]; share: number; text: string }[] = [
  { id: 'A', groups: ['0', '1', '1', 'na', 'na'], share: 34.8, text: '34,8 % der Erwerbstätigen arbeiten Teilzeit oder nebenher. So ist auch die Regel in ‚R lesen‘ gebaut.' },
  { id: 'B', groups: ['0', '1', 'na', 'na', 'na'], share: 26.3, text: '26,3 %: Wer nebenher arbeitet, zählt jetzt gar nicht mit. Die Zahl beantwortet eine engere Frage: Wie viele von denen, die Vollzeit oder Teilzeit arbeiten, arbeiten Teilzeit?' },
  { id: 'C', groups: ['0', '1', '0', 'na', 'na'], share: 23.3, text: '23,3 %: Nebenher Arbeitende zählen jetzt als Vollzeit. Passt das zu ihrer Antwort?' },
  { id: 'D', groups: ['0', '1', '1', '0', 'na'], share: 22.4, text: '22,4 %: Nicht Erwerbstätige zählen als Vollzeit. Die Basis sind jetzt fast alle Befragten, nicht die Erwerbstätigen.' },
  { id: 'E', groups: ['0', '1', '1', '0', '0'], share: 22.3, text: '22,3 %: So rechnet R mit else=0. Dann zählt auch, wer gar nichts angegeben hat, als Vollzeit.' },
  { id: 'F', groups: ['0', '1', '1', '1', 'na'], share: 57.9, text: '57,9 %: Nicht Erwerbstätige zählen als Teilzeit. Die Kategorie heißt Teilzeit, misst aber etwas anderes.' },
];
export const CUT_OTHER = (share: string) => `Deine Umkodierung ergibt ${share} %. Frag dich bei jeder Zeile: Passt die Antwort zum Namen der Kategorie?`;

/* ---------- Basis-Schalter (Grundlage 2) ---------- */

/** Wortformen für die Sätze unter dem Basis-Schalter. */
export const ROW_WORDS = [
  { dative: 'Männern', predicate: 'Männer', nominative: 'Mann' },
  { dative: 'Frauen', predicate: 'Frauen', nominative: 'Frau' },
  { dative: 'Befragten mit der Angabe divers', predicate: 'Befragte mit der Angabe divers', nominative: 'divers' },
];
export const COL_WORDS = [
  { word: 'Vollzeit', dative: 'Vollzeitkräften', nominative: 'Vollzeit' },
  { word: 'Teilzeit oder nebenher', dative: 'Teilzeitkräften', nominative: 'Teilzeit' },
];
export const DIVERS_NOTE = 'Vorsicht: Die Basis sind nur 14 Menschen. Stünde eine Person in der anderen Spalte, läge der Wert gut 7 Prozentpunkte anders.';

/* ---------- Codevorlagen ---------- */

export type Template = { title: string; code: string; tryOut?: boolean };
const MISS = 'misstrauen = rec(pe01, rules = "1:2=1 [misstraut]; 3:4=0 [misstraut nicht]; else=NA")';
const NW = 'rec(pv01, rules = "91=1 [würde nicht wählen]; 1:90=0 [würde wählen]; else=NA")';
/** ⟦…⟧ markiert Stellen, die angepasst werden. Jede Vorlage läuft für sich mit dem frisch geladenen ALLBUS: Sie bildet die Variablen, die sie nutzt, selbst. */
export const TEMPLATES: Record<string, Template> = {
  start: { title: 'Startblock', code: `# Pakete laden und Daten einlesen
library(tidyverse)
library(mariposa)

allbus <- read_spss("ZA8831_v1-3-0.sav")` },
  r2_rec: { title: 'Vorlage: eine neue Variable bauen', code: `# Neue Variable teilzeit aus work bilden und gleich prüfen
allbus %>%
  mutate(
    teilzeit = rec(work, rules = "2:3=1 [Teilzeit]; 1=0 [Vollzeit]; else=NA")
  ) %>%
  frequency(teilzeit)` },
  r3_ct: { title: 'Vorlage: eine Kreuztabelle', code: `# Kreuztabelle: Geschlecht in den Zeilen, Teilzeit in den Spalten
# teilzeit bilden: wie in der Vorlage darüber
allbus %>%
  mutate(
    teilzeit = rec(work, rules = "2:3=1 [Teilzeit]; 1=0 [Vollzeit]; else=NA")
  ) %>%
  crosstab(sex, teilzeit, percentages = "row")` },
  a1_ct: { title: 'Misstrauende und übrige: die Anzahlen', code: `# Misstrauende und übrige: Wie viele würden nicht wählen?
# Vorbereitung: zwei Gruppen bilden (wie das geht, entscheidest du in Aufgabe 3)
allbus %>%
  mutate(
    ${MISS},
    nichtwahl  = ${NW}
  ) %>%
  crosstab(misstrauen, nichtwahl, percentages = "none")` },
  frei_a1: { tryOut: true, title: 'Deine Probier-Werkstatt', code: `# Eine Idee: pe01 nur bei denen, die bei der Wahlabsicht eine gültige Angabe haben
# nichtwahl bilden: wie in Aufgabe 1
allbus %>%
  mutate(
    nichtwahl = ${NW}
  ) %>%
  drop_na(nichtwahl) %>%
  frequency(pe01)
` },
  a2_ct: { title: 'Welche Prozentbasis ergibt die 87 %?', code: `# Kreuztabelle: Welche Prozentbasis ergibt die 87 %?
# Vorbereitung: zwei Gruppen bilden (wie das geht, entscheidest du in Aufgabe 3)
allbus %>%
  mutate(
    ${MISS},
    nichtwahl  = ${NW}
  ) %>%
  crosstab(misstrauen, nichtwahl, percentages = "⟦row⟧")` },
  a2_all: { title: 'Alle drei Prozentbasen', code: `# Dieselbe Tabelle mit allen drei Prozentbasen
# Vorbereitung: zwei Gruppen bilden (wie das geht, entscheidest du in Aufgabe 3)
allbus %>%
  mutate(
    ${MISS},
    nichtwahl  = ${NW}
  ) %>%
  crosstab(misstrauen, nichtwahl, percentages = "all")` },
  frei_a2: { tryOut: true, title: 'Deine Probier-Werkstatt', code: `# Eine Idee: Misstrauen in West und Ost
# misstrauen bilden: kennst du aus Aufgabe 1
allbus %>%
  mutate(
    ${MISS}
  ) %>%
  crosstab(eastwest, misstrauen, percentages = "row")
` },
  a3_freq: { title: 'Die Codes von pe01', code: `# Welche Codes hat pe01?
allbus %>%
  frequency(pe01)` },
  a3_misstrauen: { title: 'Die Variable misstrauen bilden', code: `# Neue Variable misstrauen bilden und gleich prüfen
allbus %>%
  mutate(
    misstrauen = rec(pe01, rules = "⟦1⟧=1 [misstraut]; ⟦2:4⟧=0 [misstraut nicht]; else=NA")
  ) %>%
  frequency(misstrauen)` },
  a3_nichtwahl: { title: 'Die Variable nichtwahl bilden', code: `# Neue Variable nichtwahl bilden und gleich prüfen
allbus %>%
  mutate(
    nichtwahl = ${NW}
  ) %>%
  frequency(nichtwahl)` },
  a3_ct: { title: 'Misstrauende und übrige vergleichen', code: `# Misstrauende und übrige vergleichen
# misstrauen und nichtwahl bilden: wie oben in dieser Aufgabe
allbus %>%
  mutate(
    ${MISS},
    nichtwahl  = ${NW}
  ) %>%
  crosstab(misstrauen, nichtwahl, percentages = "⟦col⟧")` },
  frei_a3: { tryOut: true, title: 'Deine Probier-Werkstatt', code: `# Eine Idee: die Zeilenprozente als Balken auf 100 %
# misstrauen und nichtwahl bilden: wie oben in dieser Aufgabe
allbus %>%
  mutate(
    ${MISS},
    nichtwahl  = ${NW}
  ) %>%
  drop_na(misstrauen, nichtwahl) %>%
  to_label(misstrauen, nichtwahl) %>%
  ggplot(aes(x = misstrauen, fill = nichtwahl)) +
  geom_bar(position = "fill")
` },
  a4_um: { title: 'pe05 umpolen und prüfen', code: `# pe05 umpolen und gleich prüfen: Welches Wort steht jetzt bei Code 1?
allbus %>%
  mutate(
    pe05_um = rec(pe05, rules = "rev")
  ) %>%
  frequency(pe05_um)` },
  a4_mutate: { title: 'Gegenprobe: Misstrauen aus pe05', code: `# pe05 umpolen, Misstrauen daraus bilden und mit der Nichtwahl kreuzen
# nichtwahl bilden: kennst du aus Aufgabe 1
allbus %>%
  mutate(
    pe05_um         = rec(pe05, rules = "rev"),
    misstrauen_pe05 = rec(pe05_um, rules = "⟦1⟧=1 [misstraut]; ⟦2:4⟧=0 [misstraut nicht]; else=NA"),
    nichtwahl       = ${NW}
  ) %>%
  crosstab(misstrauen_pe05, nichtwahl, percentages = "row")` },
  a4_ohne: { title: 'Zum Vergleich: ohne Umpolen', code: `# Zum Vergleich: die Regel aus Aufgabe 3 ohne Umpolen auf pe05
# nichtwahl bilden: kennst du aus Aufgabe 1
allbus %>%
  mutate(
    misstrauen_ohne = rec(pe05, rules = "1:2=1 [misstraut]; 3:4=0 [misstraut nicht]; else=NA"),
    nichtwahl       = ${NW}
  ) %>%
  crosstab(misstrauen_ohne, nichtwahl, percentages = "row")` },
  frei_a4: { tryOut: true, title: 'Deine Probier-Werkstatt', code: `# Eine Idee: Gegenprobe mit pa35 („Politiker vertreten nur die Reichen“)
# 3 = teils/teils zählt hier als „misstraut nicht“. Probier auch 1:3=1 und 4:5=0.
allbus %>%
  mutate(
    misstrauen_pa35 = rec(pa35, rules = "1:2=1 [misstraut]; 3:5=0 [misstraut nicht]; else=NA"),
    nichtwahl       = ${NW}
  ) %>%
  crosstab(misstrauen_pa35, nichtwahl, percentages = "row")
` },
  ueb_chi: { title: 'Wiederholung: Chi-Quadrat-Test', code: `# Wiederholung: Ist der Unterschied größer, als der Zufall erwarten lässt?
# misstrauen und nichtwahl bilden: kennst du aus Aufgabe 1
allbus %>%
  mutate(
    ${MISS},
    nichtwahl  = ${NW}
  ) %>%
  chi_square(misstrauen, nichtwahl)` },
  a5_chi: { title: 'Zufall oder Zusammenhang? Der Chi-Quadrat-Test', code: `# Zufall oder Zusammenhang? Der Chi-Quadrat-Test für die Tabelle aus Aufgabe 2
# misstrauen und nichtwahl bilden: wie in Aufgabe 1
allbus %>%
  mutate(
    ${MISS},
    nichtwahl  = ${NW}
  ) %>%
  chi_square(misstrauen, nichtwahl)` },
};

/* ---------- Antworten prüfen ---------- */

/**
 * Eine Frage dieser Sitzung: wie `Question`, dazu Rückmeldungen für typische falsche Werte (`wrong`, Schlüssel = Wert
 * bzw. Option), `whole` (ganze Zahl ±0,55 wie im alten Konzept) und `group` (Zuordnen: Auswahlfelder in einer Gruppe).
 */
export type Q5 = Question & { wrong?: Record<string, string>; whole?: boolean; group?: string };
type Extra = { short?: string; help?: string; wrong?: Record<string, string>; tolerance?: number };
const choice = (id: string, label: string, options: [string, string][], target: string, right: string, hint: string, extra: Extra & { group?: string } = {}): Q5 =>
  ({ id, label, kind: 'choice', options: options.map(([value, l]) => ({ value, label: l })), target, right, hint, ...extra });
const count = (id: string, label: string, target: number, right: string, hint: string, extra: Extra = {}): Q5 =>
  ({ id, label, kind: 'number', target, right, hint, ...extra });
/** Prozentwert: ±0,1, bei ganzzahliger Eingabe ±0,55. */
const pct = (id: string, label: string, target: number, right: string, hint: string, extra: Extra = {}): Q5 =>
  ({ id, label, kind: 'number', target, tolerance: 0.1, whole: true, right, hint, ...extra });

/** Hint of questions whose wrong options all have their own feedback: it never shows, so it stays minimal. */
const NO_HINT = 'Lies die Frage noch einmal.';

const BASES: [string, string][] = [['row', '`"row"` (Zeilenprozente)'], ['col', '`"col"` (Spaltenprozente)'], ['total', '`"total"` (Gesamtprozente)']];
const A2D_OPTIONS: [string, string][] = [['6.5', '6,5 %'], ['87.0', '87,0 %'], ['4.6', '4,6 %']];
const A2D_GROUP = 'Welche Zahl derselben Zelle beantwortet welche Frage?';
const A2D_HELP = 'Aus Schritt 2: row %, col %, total %.';
const A2D_HINT = 'Such die Kategorie nach ‚der‘: Sie ist die Basis. Misstrauende = Zeile, Nichtwählende = Spalte, alle = ganze Tabelle.';

export const QUESTIONS: Record<'a1' | 'a2' | 'a3' | 'a4', Q5[]> = {
  a1: [
    count('a1a', 'Wie viele Befragte in der Tabelle misstrauen den Politikern?', 1956,
      '1.956 Befragte: Zeile ‚misstraut‘, Spalte Total.',
      'Lies in der Zeile ‚misstraut‘ die Spalte Total.',
      { short: 'Misstrauende in der Tabelle', help: 'Aus Schritt 1, Zeile ‚misstraut‘, Spalte Total.', wrong: {
        1829: '1.829 ist nur eine Zelle dieser Zeile. Gesucht sind alle in der Zeile ‚misstraut‘: die Spalte Total.',
        2785: '2.785 sind alle in der Tabelle. Gesucht ist nur die Zeile ‚misstraut‘.',
      } }),
    count('a1b', 'Wie viele der Misstrauenden würden nicht wählen?', 127,
      '127 Befragte: Zeile ‚misstraut‘, Spalte ‚würde nicht wählen‘.',
      'Geh in die Zeile ‚misstraut‘ und dort in die Spalte ‚würde nicht wählen‘.',
      { short: 'Misstrauende, die nicht wählen würden', help: 'Aus Schritt 1, Zeile ‚misstraut‘.', wrong: {
        146: '146 ist eine Summe am Rand, die Zeile Total. Gesucht ist nur die Zeile ‚misstraut‘.',
        19: 'Das ist die andere Zeile. Gesucht ist die Zeile ‚misstraut‘.',
      } }),
    count('a1c', 'Und wie viele der übrigen (Zeile „misstraut nicht“) würden nicht wählen?', 19,
      '19 Befragte: Zeile ‚misstraut nicht‘, Spalte ‚würde nicht wählen‘.',
      'Geh in die Zeile ‚misstraut nicht‘ und dort in die Spalte ‚würde nicht wählen‘.',
      { short: 'übrige, die nicht wählen würden', help: 'Aus Schritt 1, Zeile ‚misstraut nicht‘.', wrong: {
        127: 'Das ist die Zeile ‚misstraut‘. Gesucht ist die Zeile ‚misstraut nicht‘.',
        829: '829 ist die Summe der ganzen Zeile, die Spalte Total. Gesucht ist die Spalte ‚würde nicht wählen‘.',
      } }),
    choice('a1d', 'Bei den Misstrauenden stehen mehr Nichtwählende als bei den übrigen. Heißt das schon, dass Misstrauende häufiger nicht wählen würden?',
      [['ja', 'Ja: Wo mehr Nichtwählende stehen, wird häufiger nicht gewählt.'], ['gross', 'Noch nicht: Die beiden Gruppen sind verschieden groß. Anzahlen aus ungleich großen Gruppen kann man nicht direkt vergleichen.'], ['nichts', 'Nein: Die Tabelle sagt nichts darüber, wer wählen würde.']], 'gross',
      'In der Tabelle stehen 1.956 Misstrauende, aber nur 829 übrige. Eine größere Gruppe hat auch mehr Nichtwählende, selbst wenn der Anteil in beiden Gruppen gleich wäre. Für einen fairen Vergleich brauchst du Anteile, also Prozent. Worauf sich die Prozent beziehen, klären die Aufgaben 2 und 3.',
      NO_HINT,
      { short: 'Anzahlen vergleichen', wrong: {
        ja: 'So wäre es nur, wenn beide Gruppen gleich groß wären. Schau in die Spalte Total: Wie viele Menschen stehen in jeder Zeile?',
        nichts: 'Doch: Jede Zelle zählt, wie viele Befragte genau diese Kombination haben. Die Frage ist, ob du zwei Anzahlen direkt vergleichen kannst.',
      } }),
    choice('a1e', 'Angenommen, Misstrauende würden genauso häufig nicht wählen wie die übrigen. Wie viele misstrauende Nichtwählende würdest du dann in der Tabelle etwa erwarten?',
      [['19', 'etwa 19'], ['45', 'etwa 45'], ['127', 'etwa 127']], '45',
      'Etwa 45. Von den 829 übrigen würden 19 nicht wählen, und die 1.956 Misstrauenden sind gut doppelt so viele: 19 mal 1.956 durch 829 ergibt knapp 45. Es sind aber 127, also mehr als bei gleichem Anteil. Wie groß der Unterschied ist, misst du mit Anteilen in Aufgabe 2 und 3.',
      NO_HINT,
      { short: 'bei gleichem Anteil erwartet', wrong: {
        19: 'So viele wären es nur, wenn beide Gruppen gleich groß wären. Die Misstrauenden sind aber mehr Menschen: Vergleich die beiden Zahlen in der Spalte Total.',
        127: 'Das ist die Zahl, die tatsächlich in der Tabelle steht. Gefragt ist, wie viele es wären, wenn Misstrauende so häufig nicht wählen würden wie die übrigen.',
      } }),
  ],
  a2: [
    choice('a2a', 'Bei welcher Einstellung steht in der Zelle „misstraut“ und „würde nicht wählen“ 87.0%?', BASES, 'col',
      'Mit `percentages = "col"` steht dort 87.0%, also 87,0 %: Spaltenprozente. Die Nichtwählenden sind 100 %.',
      NO_HINT,
      { short: 'Einstellung', help: 'Probier in Schritt 1 alle drei Einstellungen und schau immer auf dieselbe Zelle.', wrong: {
        row: 'Bei "row" sind die Misstrauenden 100 %. Gesucht ist die Einstellung, bei der die Nichtwählenden 100 % sind: "col".',
        total: 'Bei "total" sind alle 2.785 in der Tabelle 100 %. Gesucht ist die Einstellung, bei der die Nichtwählenden 100 % sind: "col".',
      } }),
    choice('a2b', 'Was ändert sich in dieser Zelle, wenn du die Einstellung wechselst?',
      [['anzahl', 'die Anzahl'], ['prozent', 'nur das Prozent darunter'], ['beides', 'beides']], 'prozent',
      'Die Anzahl bleibt: 127 Befragte misstrauen und würden nicht wählen. Nur das Prozent darunter wechselt, weil sich der Nenner ändert.',
      NO_HINT,
      { short: 'was sich ändert', help: 'Schau beim Umstellen in Schritt 1 auf beide Zahlen der Zelle.', wrong: {
        anzahl: 'Die obere Zahl in der Zelle bleibt bei jeder Einstellung gleich. Schau, welche Zahl sich beim Umstellen bewegt.',
        beides: 'Die obere Zahl, die Anzahl, bleibt bei jeder Einstellung gleich. Nur eine der beiden Zahlen bewegt sich.',
      } }),
    count('a2c', 'Wie viele Nichtwählende stehen in der Tabelle? Sie sind bei den 87 % die 100 %.', 146,
      '146: 127 Misstrauende und 19 übrige. 127 von 146 sind 87,0 %.', 'Lies in der Zeile Total die Spalte ‚würde nicht wählen‘.',
      { short: 'Nichtwählende in der Tabelle', help: 'Zeile Total.', wrong: {
        236: '236 würden insgesamt nicht wählen. In der Tabelle stehen nur die, die auch pe01 beantwortet haben; pe01 stand nur in einem Teil der Fragebögen. Lies die Zeile Total.',
        2785: '2.785 sind alle in der Tabelle. Gesucht ist die Summe der Spalte ‚würde nicht wählen‘.',
      } }),
    choice('a2d1', '(1) Wie viele der Misstrauenden würden nicht wählen?', A2D_OPTIONS, '6.5',
      'Zeilenprozent: Die 1.956 Misstrauenden sind 100 %.', A2D_HINT, { short: 'Frage (1)', group: A2D_GROUP, help: A2D_HELP }),
    choice('a2d2', '(2) Wie viele der Nichtwählenden misstrauen?', A2D_OPTIONS, '87.0',
      'Spaltenprozent: Die 146 Nichtwählenden sind 100 %.', A2D_HINT, { short: 'Frage (2)', group: A2D_GROUP, help: A2D_HELP }),
    choice('a2d3', '(3) Wie viele aller Befragten in der Tabelle misstrauen und würden nicht wählen?', A2D_OPTIONS, '4.6',
      'Gesamtprozent: Alle 2.785 sind 100 %.', A2D_HINT, { short: 'Frage (3)', group: A2D_GROUP, help: A2D_HELP }),
    choice('a2e', 'Stimmt die Zahl aus dem Satz?',
      [['ja', 'Ja: 87,0 % der Nichtwählenden misstrauen den Politikern.'], ['row', 'Nein, R zeigt 6,5 %.'], ['gewicht', 'Nein, die Zahl stimmt nur gewichtet.']], 'ja',
      'Die Zahl stimmt, als Spaltenprozent. Ob sie die Behauptung ‚Wer misstraut, geht nicht wählen‘ trägt, prüfst du in Aufgabe 3.',
      '6,5 % ist eine andere Zahl derselben Zelle, mit einer anderen Basis. Beide stimmen; sie beantworten verschiedene Fragen. Gewichtet ändert sich wenig (86,6 %).',
      { short: 'Stimmt die Zahl?' }),
  ],
  a3: [
    // Erster Block: die beiden Gruppen bilden (A3_GRUPPEN)
    count('a3a', 'Wie viele Befragte zählen nach der Regel, die zur Aussage passt, als „misstraut“?', 2630,
      '2.630 Befragte: 1.144 stimmen voll zu, 1.486 eher. Auch wer eher zustimmt, sagt, dass sich Politiker nicht kümmern.',
      'Lies in frequency(misstrauen) die Spalte N in der Zeile ‚misstraut‘. Steht in deiner Regel 1:2=1 und 3:4=0?',
      { short: 'misstraut', help: 'Aus Schritt 2, Spalte N.', wrong: {
        1144: '1.144 sind nur die mit ‚stimme voll zu‘. ‚Stimme eher zu‘ (Code 2) ist auch Zustimmung: Regel 1:2=1, dann 3:4=0.',
        968: '968 ist die Kategorie ‚misstraut nicht‘. Gesucht ist die Zeile ‚misstraut‘.',
      } }),
    count('a3b', 'Wie viele Befragte würden nicht wählen?', 236,
      '236 Befragte sagen, sie würden nicht wählen, 3.748 würden wählen.',
      'Lies in frequency(nichtwahl) die Spalte N in der Zeile ‚würde nicht wählen‘.',
      { short: 'würde nicht wählen', help: 'Aus Schritt 3, Spalte N.', wrong: { 3748: '3.748 würden wählen. Gesucht ist die Zeile ‚würde nicht wählen‘.' } }),
    choice('a3c', 'Was ist in `nichtwahl` mit den 186 nicht Wahlberechtigten passiert?',
      [['nicht', 'Sie zählen als ‚würde nicht wählen‘'], ['waehlen', 'Sie zählen als ‚würde wählen‘'], ['na', 'Sie sind leer (NA) und zählen nicht mit']], 'na',
      'Code −50 steht weder bei 91 noch bei 1:90, also greift else=NA. Sie sind jetzt ⟪fehlende Werte⟫ und stehen mit allen anderen in der Zeile ‚System‘ (1.262).',
      'Schau in die Regel: Aus 91 wird 1, aus 1 bis 90 wird 0. Kommt −50 darin vor? Was macht else=NA mit allem anderen?',
      { short: 'nicht Wahlberechtigte' }),
    choice('a3d', 'In der Kopfzeile deiner Fassung steht `mean=`. Was heißt die Zahl?',
      [['anteil', 'der Anteil der gültigen Antworten mit Code 1, also ‚misstraut‘'], ['skala', 'der Durchschnitt auf der Skala von 1 bis 4'], ['fehlen', 'der Anteil der fehlenden Antworten']], 'anteil',
      'Bei einer ⟪Dummyvariable⟫ (nur 0 und 1) ist der Mittelwert der Anteil der Einsen. Mit der Fassung, die zur Aussage passt, steht dort 0.73: 73 %, wie Valid % 73,10 in der Zeile ‚misstraut‘.',
      'Bei einer Variable mit nur 0 und 1 zählt jede 1 als eins, jede 0 als null. Der Mittelwert ist dann der Anteil der Einsen. Vergleiche mit Valid % in der Zeile ‚misstraut‘.',
      { short: 'mean=', help: 'Grundlage 3a, Genauer erklärt.' }),
    // Zweiter Block: Prozentbasis, Vergleich, Deutung
    choice('a3e', 'Welche Prozentbasis hast du eingestellt?', BASES, 'row',
      '⟪Zeilenprozente⟫: misstrauen steht als UV in den Zeilen, also bildet jede Gruppe der UV ihre eigenen 100 %. Jetzt vergleichst du Misstrauende mit übrigen.',
      NO_HINT,
      { short: 'Prozentbasis', wrong: {
        col: 'Bei "col" sind die Nichtwählenden 100 %; das war die Frage aus Aufgabe 2.',
        total: 'Bei "total" bilden alle in der Tabelle zusammen die 100 %; dann kannst du Misstrauende und übrige nicht vergleichen.',
      } }),
    pct('a3f', 'Wie viel Prozent der Misstrauenden würden nicht wählen?', 6.5,
      '6,5 %: 127 von 1.956 Misstrauenden.', 'Zeile ‚misstraut‘, Spalte ‚würde nicht wählen‘, mit "row".',
      { short: 'Misstrauende', help: 'Aus Schritt 4, Zeile ‚misstraut‘.', wrong: { 87: '87,0 % sind Spaltenprozente. Stell "row" ein.', 93.5: '93,5 % würden wählen. Gesucht ist die Spalte ‚würde nicht wählen‘.', 8.8: '8,8 % ergibt die engere Regel, bei der nur ‚stimme voll zu‘ zählt. Nimm die Regel aus Schritt 2, die zur Aussage passt.' } }),
    pct('a3g', 'Und wie viel Prozent der übrigen (Zeile „misstraut nicht“)?', 2.3,
      '2,3 %: 19 von 829.', 'Zeile ‚misstraut nicht‘, Spalte ‚würde nicht wählen‘.',
      { short: 'übrige', help: 'Aus Schritt 4, Zeile ‚misstraut nicht‘.', wrong: { 13: '13,0 % sind Spaltenprozente. Stell "row" ein.', 97.7: '97,7 % würden wählen. Gesucht ist ‚würde nicht wählen‘.', 3.7: '3,7 % ergibt die engere Regel, bei der nur ‚stimme voll zu‘ zählt. Nimm die Regel aus Schritt 2, die zur Aussage passt.' } }),
    pct('a3h', 'Um wie viele Prozentpunkte unterscheiden sich Misstrauende und übrige?', 4.2,
      '4,2 Prozentpunkte: 6,5 minus 2,3. Geteilt ergäbe sich ein Verhältnis: fast dreimal so häufig.',
      'Zieh die beiden Prozentzahlen voneinander ab.',
      { short: 'Abstand', help: 'Prozentpunkte: abziehen.', wrong: { 2.8: '2,8 ist das Verhältnis (6,5 geteilt durch 2,3). Gefragt ist der Abstand: abziehen.' } }),
    choice('a3i', 'Welcher Satz passt zu deiner Tabelle?',
      [['gar', 'Wer Politikern misstraut, geht gar nicht mehr wählen.'], ['dreimal', 'Misstrauende wollen fast dreimal so häufig nicht wählen: ein großer Unterschied.'], ['etwas', 'Misstrauende wollen etwas häufiger nicht wählen als die übrigen. Aber auch von ihnen will die große Mehrheit wählen.'], ['nichts', 'Misstrauen und Wahlabsicht haben nichts miteinander zu tun.']], 'etwas',
      'Genau: Es gibt einen ⟪Zusammenhang⟫, aber ‚gar nicht mehr‘ trägt er nicht. Die große Mehrheit der Misstrauenden will wählen.',
      NO_HINT,
      { short: 'Satz', wrong: {
        gar: 'Dann müssten fast alle Misstrauenden ‚würde nicht wählen‘ sagen. Es sind 6,5 %.',
        dreimal: 'Das Verhältnis stimmt, klingt aber größer, als es ist: 6,5 % gegenüber 2,3 % sind 4,2 Prozentpunkte, und die große Mehrheit der Misstrauenden will wählen.',
        nichts: 'Die Anteile unterscheiden sich: 6,5 % gegenüber 2,3 %. Ein Zusammenhang ist da, nur ein kleiner.',
      } }),
    choice('a3j', 'Zeigt die Tabelle, dass Misstrauen Menschen vom Wählen abhält?',
      [['ja', 'Ja, die Prozentzahlen beweisen es.'], ['nein', 'Nein: Sie zeigt einen Zusammenhang. Ob Misstrauen die Ursache ist, ob es umgekehrt wirkt oder ob etwas Drittes beides beeinflusst, etwa politisches Interesse, zeigt sie nicht.'], ['wenig', 'Nein, weil der Unterschied zu klein ist.']], 'nein',
      'Eine Kreuztabelle zeigt, was zusammen vorkommt, nicht warum. Ob das eine das andere bewirkt, also ⟪Kausalität⟫, bleibt offen; die Richtung ist hier eine Annahme.',
      NO_HINT,
      { short: 'Ursache', help: 'Grundlage 3b, Genauer erklärt.', wrong: {
        ja: 'Prozent zeigen, was zusammen vorkommt. Eine Ursache bräuchte mehr: zeitliche Abfolge und den Ausschluss anderer Erklärungen.',
        wenig: 'Auch ein kleiner Unterschied ist ein Zusammenhang. Der Punkt ist ein anderer: Die Tabelle zeigt nicht, was Ursache ist.',
      } }),
  ],
  a4: [
    choice('a4a', 'Welches Wort steht nach dem Umpolen bei Code 1?',
      [['voll', 'STIMME VOLL ZU'], ['garnicht', 'STIMME GAR NICHT ZU'], ['split', 'TNZ: SPLIT']], 'garnicht',
      'Aus 4 ‚stimme gar nicht zu‘ wurde 1. Jetzt heißt eine kleine Zahl Misstrauen, wie bei pe01.',
      NO_HINT,
      { short: 'Code 1', help: 'Aus Schritt 1, Zeile mit Value 1.', wrong: {
        voll: 'Das war Code 1 vor dem Umpolen. Schau in die Ausgabe von Schritt 1.',
        split: 'TNZ: SPLIT ist ein fehlender Wert und bleibt leer.',
      } }),
    pct('a4b', 'Wie viel Prozent der Misstrauenden (nach pe05) würden nicht wählen?', 6.9,
      '6,9 %: 104 von 1.512.', 'Zeile ‚misstraut‘, Spalte ‚würde nicht wählen‘ in Schritt 2.',
      { short: 'Misstrauende nach pe05', help: 'Aus Schritt 2.', wrong: {
        10.6: 'Bei dir zählt nur Code 1 (‚stimme gar nicht zu‘). ‚Stimme eher nicht zu‘ (Code 2) ist auch Misstrauen: 1:2=1, 3:4=0.',
        3.2: 'Prüf Zeile und Regel: Gesucht ist die Zeile ‚misstraut‘, und nach dem Umpolen heißen 1 und 2 Misstrauen.',
      } }),
    pct('a4c', 'Und wie viel Prozent der übrigen?', 3.2,
      '3,2 % der übrigen würden nicht wählen.', 'Zeile ‚misstraut nicht‘, Spalte ‚würde nicht wählen‘.',
      { short: 'übrige nach pe05', help: 'Aus Schritt 2.', wrong: {
        4.2: 'Bei dir zählt nur Code 1. Passe die Regel an: 1:2=1, 3:4=0.',
        6.9: 'Das ist die Zeile ‚misstraut‘. Gesucht ist ‚misstraut nicht‘.',
      } }),
    choice('a4d', 'Was zeigt die Tabelle ohne Umpolen (Schritt 3)?',
      [['vertauscht', 'Die Gruppen sind vertauscht: Unter ‚misstraut‘ stehen die, die pe05 zustimmen, also vertrauen. Darum sieht es aus, als wollten Misstrauende seltener nicht wählen.'], ['gleich', 'Dasselbe Ergebnis wie mit Umpolen.'], ['falsch', 'R rechnet ohne Umpolen falsch.']], 'vertauscht',
      'Genau: 3,2 % und 6,9 % tauschen die Plätze. R rechnet richtig, aber die Regel passt nicht zur ⟪Polung⟫ der Aussage, also zu ihrer Richtung.',
      NO_HINT,
      { short: 'ohne Umpolen', wrong: {
        gleich: 'Vergleiche die Zeile ‚misstraut‘ in Schritt 2 (6,9 %) und Schritt 3 (3,2 %).',
        falsch: 'R rechnet in beiden Fällen richtig. Der Unterschied liegt in der Regel: Ohne Umpolen heißt 1:2 bei pe05 Zustimmung, also Vertrauen.',
      } }),
    choice('a4e', 'Bestätigt die Gegenprobe dein Ergebnis aus Aufgabe 3?',
      [['ja', 'Ja: Auch mit pe05 wollen Misstrauende häufiger nicht wählen (6,9 % gegenüber 3,2 %), und auch hier wollen über 90 % von ihnen wählen.'], ['dreht', 'Nein, das Ergebnis dreht sich um.'], ['mehrheit', 'Nein, mit pe05 würde die Mehrheit der Misstrauenden nicht wählen.']], 'ja',
      'Zwei Aussagen, dasselbe Bild. Das macht das Ergebnis aus Aufgabe 3 belastbarer.',
      NO_HINT,
      { short: 'Gegenprobe', wrong: {
        dreht: 'Umgedreht ist es nur ohne Umpolen. Mit Umpolen zeigt es in dieselbe Richtung wie Aufgabe 3.',
        mehrheit: '93,1 % der Misstrauenden würden wählen.',
      } }),
  ],
};

/** Pflichtaufgaben: Aufgabe 1, 2 und 3. */
export const REQUIRED: Q5[] = [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3];
/** Aufgabe 3, erster Fragenblock (die beiden Gruppen); danach erscheint das Bild „zwei neue Variablen“. Der Rest ist der zweite Block. */
export const A3_GRUPPEN = ['a3a', 'a3b', 'a3c', 'a3d'];
/** Aufgabe 2: Wenn diese Fragen richtig sind, wird das Bild „Dieselben 127 Menschen, drei Nenner“ aufgedeckt. */
export const A2_REVEAL = ['a2a', 'a2b', 'a2c', 'a2d1', 'a2d2', 'a2d3'];

/* ---------- Kurz überlegen in den Grundlagen ---------- */

export const G1_Q: Q5 = pct('g1-frage', 'In R steht ‚else=0‘ statt ‚else=NA‘: Alles, was nicht Teilzeit oder nebenher ist, kommt in Kategorie 0. Wie viel Prozent sind dann Teilzeit?', 22.3,
  '22,3 %. Mit else=0 zählen auch die 1.849 nicht Erwerbstätigen und die 35 ohne Angabe als Vollzeit. Die Zahl sieht harmlos aus, beantwortet aber eine andere Frage.',
  'Leg alle Zeilen außer Teilzeit und nebenher in Kategorie 0, auch ‚ohne gültige Angabe‘, und lies den Anteil ab.',
  { short: 'mit else=0', tolerance: 0.05 /* 22,4 is grouping D (missing left out), not else=0 */, help: 'Probier es oben aus: Auch ‚ohne gültige Angabe‘ kommt in Kategorie 0. Eine Kommazahl reicht, zum Beispiel 12,5.', wrong: {
    34.8: '34,8 % sind es mit else=NA. Leg ‚nicht erwerbstätig‘ und ‚ohne gültige Angabe‘ in Kategorie 0.',
    22.4: '22,4 % ergibt sich, wenn ‚ohne gültige Angabe‘ leer bleibt. Mit else=0 kommt auch sie in Kategorie 0.',
  } });

export const G2_Q: Q5 = pct('g2-frage', 'Wie viel Prozent der Teilzeitkräfte sind Männer?', 25.8,
  '25,8 %, ein Spaltenprozent: Die 1.167 Teilzeitkräfte sind 100 %, davon sind 301 Männer.',
  'Wer ist 100 %? ‚Der Teilzeitkräfte‘: die Spalte Teilzeit. Stell den Schalter auf Spaltenprozente und wähle die Zelle Mann/Teilzeit.',
  { short: 'Männer unter den Teilzeitkräften', help: 'Probier es im Basis-Schalter aus. Eine Kommazahl reicht.', wrong: {
    17.9: '17,9 % ist der Anteil der Männer, die Teilzeit arbeiten: ein Zeilenprozent. Gefragt ist ‚der Teilzeitkräfte‘: Die Spalte Teilzeit ist 100 %.',
    9: '9,0 % ist ein Gesamtprozent: Männer in Teilzeit unter allen Erwerbstätigen. Gefragt ist ‚der Teilzeitkräfte‘.',
  } });

export const G3_Q1: Q5 = pct('g3-frage1', 'Um wie viele Prozentpunkte liegt der Teilzeitanteil der Frauen über dem der Männer?', 33.8,
  '33,8 Prozentpunkte: 51,7 minus 17,9.',
  'Nimm die beiden Teilzeit-Anteile, 51,7 und 17,9, und zieh den kleineren vom größeren ab.',
  { short: 'Abstand', help: 'Die Zahlen stehen im Bild. Prozentpunkte: abziehen.', wrong: {
    2.9: '2,9 ist das Verhältnis: Frauen arbeiten fast dreimal so häufig Teilzeit. Gefragt ist der Abstand: abziehen.',
  } });

export const G3_Q2: Q5 = choice('g3-frage2', 'Eine Schlagzeile: ‚Teilzeit ist Frauensache: 74 % der Teilzeitkräfte sind Frauen.‘ Welche Frage beantwortet die 74 %?',
  [['frauen', 'Wie viele der Frauen arbeiten Teilzeit?'], ['teilzeit', 'Wie viele der Teilzeitkräfte sind Frauen?'], ['vergleich', 'Arbeiten Frauen häufiger Teilzeit als Männer?']], 'teilzeit',
  'Ein Spaltenprozent: Die Teilzeitkräfte sind 100 %. Für den Vergleich von Frauen und Männern brauchst du die Zeilenprozente: 51,7 % gegenüber 17,9 %.',
  NO_HINT,
  { short: 'Schlagzeile', wrong: {
    frauen: 'Das wären die Zeilenprozente, 51,7 %. Die 74 % haben eine andere Basis: ‚der Teilzeitkräfte‘.',
    vergleich: 'Für einen Vergleich muss jede Gruppe der UV für sich 100 % sein. Bei den 74 % sind die Teilzeitkräfte 100 %, nicht Frauen und Männer je für sich.',
  } });

export const G4_Q: Q5 = count('g4-frage', 'Nach dem Umpolen: Welcher Code steht bei ‚GUT‘?', 4,
  '4: Vorher war GUT die 2, und 6 − 2 = 4.', 'Such GUT links bei der Variable vorher (Code 2) und folge dem Pfeil.',
  { short: 'Code von GUT', help: 'Neuer Code = 6 − alter Code.', wrong: { 2: '2 war GUT vor dem Umpolen. Rechne 6 − 2.' } });

/* ---------- Überblick: Wer ist 100 %? ---------- */

export const U1_OPTIONS = ['alle im Osten', 'alle Misstrauenden', 'alle Befragten in der Tabelle', 'West und Ost je für sich'];
export const U1: { question: string; answer: number; right: string; wrong: string }[] = [
  { question: 'Wie viel Prozent der Befragten im Osten misstrauen den Politikern?', answer: 0, right: 'Basis: die Befragten im Osten.', wrong: 'Die Kategorie nach ‚der‘: die Befragten im Osten.' },
  { question: 'Wie viel Prozent der Misstrauenden leben im Osten?', answer: 1, right: 'Basis: die Misstrauenden.', wrong: 'Die Kategorie nach ‚der‘: die Misstrauenden.' },
  { question: 'Wie viel Prozent aller Befragten sind Misstrauende aus dem Osten?', answer: 2, right: 'Basis: alle. Das sind Gesamtprozente.', wrong: '‚Aller Befragten‘: Die ganze Tabelle ist 100 %.' },
  { question: 'Misstrauen Befragte im Osten häufiger als im Westen?', answer: 3, right: 'Ein Vergleich: Jede Gruppe der UV ist für sich 100 %.', wrong: 'Für einen Vergleich ist jede Gruppe der UV für sich 100 %, dann vergleichst du die Anteile.' },
];
export const U1_ALL_RIGHT = 'Alle vier richtig. In R gibt `crosstab(eastwest, misstrauen, percentages = "row")` die Antwort auf die letzte Frage: Im Westen misstrauen 70,6 %, im Osten 78,3 %.';

/** Ü2: Voraussetzungen der Kreuztabelle. */
export const PREREQUISITES: [string, string, string][] = [
  ['Variablen', 'zwei Variablen mit wenigen Ausprägungen', 'Viele Ausprägungen machen die Tabelle unlesbar. Erst zu wenigen Kategorien zusammenfassen (Grundlage 3) und sagen, wie.'],
  ['Fallzahl', 'genug Fälle je Gruppe der UV', 'Prozent aus 14 Menschen schwanken stark. n je Gruppe nennen.'],
  ['fehlende Werte', 'gültige Angaben bei beiden Variablen', 'Wer bei einer Variable fehlt, steht nicht in der Tabelle; bei Split-Fragen fast ein Drittel. N (valid) nennen.'],
  ['Prozentbasis', 'eine Basis, die zur Frage passt', 'Gleiche Zelle, andere Basis, andere Aussage. Immer sagen, wer 100 % ist.'],
  ['Deutung', 'eine begründete Leserichtung (UV, AV)', 'Ein Zusammenhang ist keine Ursache. Andere Erklärungen bedenken.'],
  ['Gewichtung', 'Aussagen über ganz Deutschland brauchen Gewichte', 'Der Osten ist im ALLBUS absichtlich stärker vertreten. Hier ungewichtet; Gewichtung in Sitzung 6.'],
];

/* ---------- Erst festlegen ---------- */

export const PREDICTIONS: Record<'a1' | 'a2' | 'a3' | 'a4', { id: string; prompt: string; options: string[]; resolve?: string }> = {
  a1: { id: 'a1', prompt: 'Was vermutest du: Wie viele der Misstrauenden würden nicht wählen gehen?', options: ['die meisten', 'etwa die Hälfte', 'eine kleine Minderheit'], resolve: 'Tatsächlich ist es eine kleine Minderheit: 127 der 1.956 Misstrauenden in der Tabelle würden nicht wählen, 1.829 würden wählen.' },
  a2: { id: 'a2', prompt: 'Wer ist bei ‚87 Prozent der Nichtwähler‘ die Basis, also 100 %?', options: ['alle Befragten', 'die Nichtwählenden', 'die Misstrauenden'] },
  a3: { id: 'a3', prompt: 'Zwei Regeln sind denkbar: Als misstrauend zählt nur, wer ‚stimme voll zu‘ sagt, oder wer voll oder eher zustimmt. Was schätzt du: Wird der Unterschied zwischen Misstrauenden und übrigen bei der Nichtwahl mit der engeren Regel größer, kleiner, oder bleibt er gleich?', options: ['größer', 'kleiner', 'etwa gleich'], resolve: 'Mit der engeren Regel wird der Unterschied größer. Prüfen kannst du das selbst, wenn du den Vergleich mit der engeren Regel wiederholst. Jede Umkodierung verschiebt das Ergebnis, darum nennst du sie im Bericht.' },
  a4: { id: 'a4', prompt: 'Du nimmst die Regel aus Aufgabe 3, `1:2=1 [misstraut]`, ohne Umpolen für pe05. Wen zählt die neue Variable dann als ‚misstraut‘?', options: ['Menschen, die den Politikern misstrauen', 'Menschen, die den Politikern vertrauen'] },
};

/* ---------- Hilfe in drei Stufen ---------- */

/** Stufe 1 Denkanstoß, Stufe 2 Wo schaue ich?, Stufe 3 Lösung; Code in `Backticks`. */
export const HINTS: Record<'a1' | 'a2' | 'a3' | 'a4', [string, string, string]> = {
  a1: [
    'Jede Zelle zählt die Befragten mit genau dieser Kombination aus Zeile und Spalte. Wie viele Menschen eine Zeile insgesamt hat, steht am Rand in der Spalte Total. Was musst du wissen, bevor du zwei Anzahlen vergleichst?',
    'Alles steht in der Tabelle aus Schritt 1: die Zeilen ‚misstraut‘ und ‚misstraut nicht‘, die Spalten ‚würde wählen‘, ‚würde nicht wählen‘ und Total. Lies erst die Zellen in der Spalte ‚würde nicht wählen‘, dann in der Spalte Total, wie groß jede Gruppe ist.',
    'In der Tabelle misstrauen 1.956 Befragte. Von ihnen würden 127 nicht wählen, von den übrigen 19. Die Gruppen sind verschieden groß (1.956 und 829), darum kannst du 127 und 19 nicht direkt vergleichen. Bei gleichem Anteil wie bei den übrigen wären es unter den Misstrauenden etwa 45 (19 mal 1.956 durch 829).',
  ],
  a2: [
    'Bei ‚87 Prozent der Nichtwähler‘: Wer ist hier 100 %? Und steht diese Gruppe in der Tabelle in einer Zeile oder in einer Spalte?',
    'Stell in Schritt 1 `percentages = "col"` ein und lies die Zelle Zeile ‚misstraut‘, Spalte ‚würde nicht wählen‘: oben die Anzahl, darunter das Prozent. In Schritt 2 stehen row %, col % und total % derselben Zelle untereinander.',
    'Mit `"col"`: 87,0 %, 127 Befragte (die Anzahl bleibt bei jeder Einstellung, nur das Prozent wechselt), Basis 146 Nichtwählende. Zuordnung: Misstrauende → 6,5 % (row), Nichtwählende → 87,0 % (col), alle → 4,6 % (total). Die Zahl stimmt.',
  ],
  a3: [
    'Für die Gruppen: Eine Regel liest du ‚aus diesen alten Codes wird dieser neue Code‘. Welche Antworten sagen, dass sich Politiker nicht kümmern, und gibt es diese Zustimmung in mehr als einer Stärke? Für den Vergleich: Die Leitfrage fragt nach den Misstrauenden. Wer ist dann 100 %, und mit wem vergleichst du sie?',
    'Die Codes von pe01 stehen in Schritt 1 in der Spalte Value. Von bis schreibt R mit Doppelpunkt: 1:2 heißt 1 bis 2. Wie viele in jeder Kategorie sind, steht in den Ausgaben von Schritt 2 und 3 in der Spalte N, der Mittelwert in der Kopfzeile darüber. In Schritt 4 stellst du `percentages = "row"` ein, weil misstrauen in den Zeilen steht. Dann liest du in der Spalte ‚würde nicht wählen‘ beide Zeilen ab. Prozentpunkte: die beiden Zahlen abziehen.',
    'In Schritt 2 heißt die Regel für misstrauen `"1:2=1 [misstraut]; 3:4=0 [misstraut nicht]; else=NA"`. Dann misstrauen 2.630 Befragte, 968 nicht; 236 würden nicht wählen, 3.748 wählen. Die 186 nicht Wahlberechtigten sind leer (NA). mean=0.73 heißt: 73 % misstrauen. Mit `"row"`: Misstrauende 6,5 % (127 von 1.956), übrige 2,3 % (19 von 829), Abstand 4,2 Prozentpunkte. 93,5 % der Misstrauenden würden wählen. Ein Zusammenhang ja, ‚gar nicht mehr‘ nein. Die Tabelle zeigt keine Ursache.',
  ],
  a4: [
    'Wer pe05 zustimmt, vertraut. Bei pe01 steht eine kleine Zahl für Misstrauen. Was muss nach dem Umpolen bei pe05 eine kleine Zahl heißen, damit es dazu passt?',
    'Welches Wort bei welchem Code steht, zeigt Schritt 1. Misstrauen sind nach dem Umpolen die Codes 1 und 2. Die Prozent liest du in Schritt 2 in der Spalte ‚würde nicht wählen‘.',
    'Regel in Schritt 2: `"1:2=1 [misstraut]; 3:4=0 [misstraut nicht]; else=NA"`. Ergebnis: 6,9 % der Misstrauenden und 3,2 % der übrigen würden nicht wählen. Ohne Umpolen sind die Gruppen vertauscht (3,2 % und 6,9 %). Die Gegenprobe bestätigt Aufgabe 3.',
  ],
};

/* ---------- Hilfe bei R-Fehlermeldungen ---------- */

/** Text mit Code-Stücken und Links, ohne JSX. */
export type Rich = (string | { code: string } | { href: string; text: string })[];
export const ERROR_HELP_TITLE = 'Hilfe: R meldet einen Fehler';
export const ERROR_HELP_CAPTION = 'Was R sagt und was du tust';
export const ERROR_HELP: { says: Rich; helps: Rich }[] = [
  { says: [{ code: 'konnte Funktion "rec" nicht finden' }, ' (oder ', { code: '"%>%"' }, ', ', { code: '"crosstab"' }, '); englisch ', { code: 'could not find function "rec"' }], helps: ['Den ', { href: '#r1', text: 'Startblock aus „R lesen“' }, ' ausführen.'] },
  { says: [{ code: "Objekt 'allbus' nicht gefunden" }, ' / ', { code: "object 'allbus' not found" }], helps: ['Die Zeile mit ', { code: 'read_spss()' }, ' aus dem Startblock ausführen.'] },
  { says: [{ code: "Can't select columns that don't exist. ✖ Column `misstrauen` doesn't exist." }, ' oder ', { code: 'Row variable `misstrauen` not found in data.' }], helps: ['R kennt die Variable nicht. Steht die ', { code: 'mutate()' }, '-Zeile, die sie bildet, oben in derselben Vorlage, und ist der Name dort genauso geschrieben? Kopiere die Vorlage neu und ändere nur die markierten Stellen.'] },
  { says: ['Erst erscheint eine lange Tabelle (', { code: '# A tibble: 5,246 × …' }, '), dann ', { code: "Objekt 'misstrauen' nicht gefunden" }, ' / ', { code: "object 'misstrauen' not found" }], helps: ['Nach ', { code: ')' }, ' am Ende von ', { code: 'mutate(' }, ' fehlt ', { code: '%>%' }, '. Ohne diese Pipe endet die Kette dort, und ', { code: 'crosstab()' }, ' oder ', { code: 'frequency()' }, ' bekommt keine Daten.'] },
  { says: [{ code: 'Invalid new value: "1 [misstraut], 3:4=0 …"' }], helps: ['Regeln trennt ein Semikolon ', { code: ';' }, ', kein Komma.'] },
  { says: [{ code: 'Invalid new value: "=1" in rule "1:2==1"' }], helps: ['In ', { code: 'rules' }, ' steht ein einfaches ', { code: '=' }, '. Das doppelte ', { code: '==' }, ' gehört in ', { code: 'filter()' }, '.'] },
  { says: [{ code: 'Invalid old value: "STIMME VOLL ZU"' }], helps: ['Links vom ', { code: '=' }, ' stehen Codes (Spalte Value in ', { code: 'frequency()' }, '), keine Wörter.'] },
  { says: [{ code: '`rules` is required' }], helps: ['Vor der Regel fehlt ', { code: 'rules =' }, '.'] },
  { says: [{ code: "Objekt 'misstraut' nicht gefunden" }, ' / ', { code: "object 'misstraut' not found" }], helps: ['Die Regel braucht Anführungszeichen außen herum: ', { code: 'rules = "1:2=1 [misstraut]; …"' }, '.'] },
  { says: [{ code: `'arg' sollte eines von '"row", "none", "col", "total", "all"' sein` }, ' / ', { code: "'arg' should be one of …" }], helps: [{ code: 'percentages' }, ' falsch geschrieben. Erlaubt sind ', { code: '"row"' }, ', ', { code: '"col"' }, ', ', { code: '"total"' }, ', ', { code: '"all"' }, ', in Anführungszeichen.'] },
  { says: ['In der Konsole erscheint ', { code: '+' }, ' und nichts passiert'], helps: ['Eine Klammer oder ein Anführungszeichen ist nicht geschlossen. Drück Esc und kopiere die Vorlage neu.'] },
  { says: ['Keine Fehlermeldung, aber eine Regel für einen fehlenden Wert (z. B. ', { code: '-8=2 [weiß nicht]' }, ') erzeugt keine neue Kategorie'], helps: ['Fehlende Werte sind für ', { code: 'rec()' }, ' schon leer; ihre Codes lassen sich in einer Regel nicht ansprechen. Für die Aufgaben ist das nicht nötig.'] },
  { says: ['Keine Fehlermeldung, aber die Zahl passt nicht'], helps: ['Prüf die neue Variable mit ', { code: 'frequency()' }, ': Stimmen die Kategorien? Und in der Tabelle: Wer ist 100 %, Zeile oder Spalte?'] },
];

/* ---------- Prüf dich selbst ---------- */

export const SELF_TEST: { question: string; options: string[]; answer: number; why: string }[] = [
  { question: 'In einer Tabelle steht: „78 % der Befragten im Osten misstrauen den Politikern.“ Wer ist 100 %?', options: ['alle Misstrauenden', 'alle Befragten im Osten', 'alle Befragten'], answer: 1, why: 'Die Kategorie nach ‚der‘ ist die Basis: die Befragten im Osten (Grundlage 2).' },
  { question: 'Was macht else=NA in rec()?', options: ['setzt alle nicht genannten Codes auf 0', 'macht alle nicht genannten Codes leer, sie zählen nicht mit', 'löscht die alte Variable'], answer: 1, why: 'Alles, was in keiner Regel steht, wird NA und fällt aus Tabellen und Prozenten heraus. Mit else=0 würde es als 0 mitgezählt (Grundlage 3).' },
  { question: 'Du willst wissen, ob Ältere häufiger wählen wollen als Jüngere. Altersgruppen stehen in den Zeilen. Welche Prozent nimmst du?', options: ['Zeilenprozente', 'Spaltenprozente', 'Gesamtprozente'], answer: 0, why: 'Das Alter ist die UV. Jede Altersgruppe ist 100 %, und sie steht in den Zeilen (Grundlage 3).' },
  { question: 'Ein Anteil steigt von 20 % auf 30 %. Wie beschreibst du das richtig?', options: ['um 10 Prozent', 'um 10 Prozentpunkte', 'um 30 Prozentpunkte'], answer: 1, why: 'Abstand zweier Anteile: abziehen, 30 − 20 = 10 Prozentpunkte. In Prozent wären es 50 % mehr (Grundlage 3).' },
  { question: 'Eine Aussage lautet „Ich vertraue …“, eine andere „Ich misstraue …“, beide von 1 „stimme voll zu“ bis 4. Was tust du, bevor du für beide dieselbe Regel nimmst?', options: ['nichts, die Codes sind gleich', 'eine der beiden umpolen', 'beide löschen'], answer: 1, why: 'Bei gleicher Regel hieße Code 1 einmal Vertrauen, einmal Misstrauen. Nach dem Umpolen meint eine kleine Zahl bei beiden dasselbe (Grundlage 4, Aufgabe 4).' },
  { question: 'Warum stehen in deiner Kreuztabelle nur 2.785 von 5.246 Befragten?', options: ['R hat Befragte zufällig weggelassen', 'wer bei einer der beiden Variablen keine gültige Angabe hat, fehlt', 'es sind nur Nichtwählende'], answer: 1, why: 'Eine Kreuztabelle braucht gültige Angaben bei beiden Variablen. pe01 stand zudem nur in einem Teil der Fragebögen. Darum nennst du N (valid) (Aufgabe 2).' },
];

/* ---------- Skript zum Mitnehmen ---------- */

export const SCRIPT_FILE = 'sitzung5.R';
/** Skript sitzung5.R, wörtlich aus dem Plan: alle neuen Variablen einmal oben, gelöste Stellen, ohne Probier-Werkstätten. */
export const SCRIPT = `# Sitzung 5: Kreuztabellen
# Statistikatlas, Methoden Ib, ALLBUS 2023 (ZA8831 v1.3.0), ungewichtet
# Angepasste Stellen stehen hier in ihrer gelösten Form.

# ---- Startblock ----
library(tidyverse)
library(mariposa)

allbus <- read_spss("ZA8831_v1-3-0.sav")

# ---- Alle neuen Variablen dieser Sitzung einmal bilden und ablegen ----
# misstrauen, nichtwahl: Aufgabe 1 (vorbereitet) und 3; pe05_um bis misstrauen_ohne: Aufgabe 4; teilzeit: R lesen
allbus <- allbus %>%
  mutate(
    teilzeit        = rec(work, rules = "2:3=1 [Teilzeit]; 1=0 [Vollzeit]; else=NA"),
    misstrauen      = rec(pe01, rules = "1:2=1 [misstraut]; 3:4=0 [misstraut nicht]; else=NA"),
    nichtwahl       = rec(pv01, rules = "91=1 [würde nicht wählen]; 1:90=0 [würde wählen]; else=NA"),
    pe05_um         = rec(pe05, rules = "rev"),
    misstrauen_pe05 = rec(pe05_um, rules = "1:2=1 [misstraut]; 3:4=0 [misstraut nicht]; else=NA"),
    misstrauen_ohne = rec(pe05, rules = "1:2=1 [misstraut]; 3:4=0 [misstraut nicht]; else=NA")
  )

# ---- Aufgabe 1: die Anzahlen ----
allbus %>%
  crosstab(misstrauen, nichtwahl, percentages = "none")

# ---- Aufgabe 2: Spaltenprozente, die 87 % ----
allbus %>%
  crosstab(misstrauen, nichtwahl, percentages = "col")

# ---- Aufgabe 2: alle drei Prozentbasen ----
allbus %>%
  crosstab(misstrauen, nichtwahl, percentages = "all")

# ---- Aufgabe 3: Codes von pe01 ----
allbus %>%
  frequency(pe01)

# ---- Aufgabe 3: Gruppen prüfen ----
allbus %>%
  frequency(misstrauen)

allbus %>%
  frequency(nichtwahl)

# ---- Aufgabe 3: Zeilenprozente, Gruppen vergleichen ----
allbus %>%
  crosstab(misstrauen, nichtwahl, percentages = "row")

# ---- Aufgabe 4: pe05 umgepolt prüfen ----
allbus %>%
  frequency(pe05_um)

# ---- Aufgabe 4: Gegenprobe ----
allbus %>%
  crosstab(misstrauen_pe05, nichtwahl, percentages = "row")

# ---- Aufgabe 4: zum Vergleich ohne Umpolen ----
allbus %>%
  crosstab(misstrauen_ohne, nichtwahl, percentages = "row")

# ---- Werkzeug, R lesen: die neue Variable prüfen ----
allbus %>%
  frequency(teilzeit)

# ---- Werkzeug, R lesen: eine Kreuztabelle ----
allbus %>%
  crosstab(sex, teilzeit, percentages = "row")

# ---- Wiederholung: Chi-Quadrat ----
allbus %>%
  chi_square(misstrauen, nichtwahl)
`;

/* ---------- Textfassungen der Bilder ---------- */

export const ALT = {
  regel: 'Die Regel "2:3=1 [Teilzeit]; 1=0 [Vollzeit]; else=NA" in drei Teilen, getrennt durch Semikolons, die „nächste Regel“ bedeuten. Erster Teil: 2:3 sind die alten Codes 2 bis 3, das Gleichheitszeichen heißt „werden zu“, 1 ist der neue Code, Teilzeit in eckigen Klammern ist das Wertelabel; zusammen: Teilzeit und nebenher werden 1 mit dem Wertelabel Teilzeit. Zweiter Teil: Code 1 wird 0 mit dem Wertelabel Vollzeit. Dritter Teil: else=NA, alles andere wird leer, also nicht Erwerbstätige und alle ohne Angabe.',
  rec: 'Links die Variable work vom Typ dbl+lbl als Turm mit sechs Werten, zum Beispiel sechs Befragte: 1 VOLLZEIT, GANZTAGS; 2 TEILZEIT; 4 NICHT ERWERBSTAETIG; 3 NEBENHER BERUFSTAE.; ein fehlender Wert, gestrichelt, mit dem Wertelabel KEINE ANGABE; 1 VOLLZEIT, GANZTAGS. Ein grüner Pfeil mit dem Code rec(work, rules = "2:3=1 [Teilzeit]; 1=0 [Vollzeit]; else=NA") führt zur neuen Variable teilzeit: 0 Vollzeit; 1 Teilzeit; ein fehlender Wert NA, orange umrandet mit der Notiz else=NA; 1 Teilzeit; ein fehlender Wert NA; 0 Vollzeit. Darunter wird der Datensatz allbus mit 5,246 × 579 durch einen grünen Pfeil mutate() zum Datensatz mit 5,246 × 580; seine neue Variable ganz rechts heißt teilzeit.',
  crosstab: 'Ausgabe von crosstab(sex, teilzeit, percentages = "row"). Kopf: Zeilenvariable sex, Spaltenvariable teilzeit, Zeilenprozente, N (valid) 3359, Missing 1887. Männer: 1379 Vollzeit (82,1 %), 301 Teilzeit (17,9 %), zusammen 1680. Frauen: 805 Vollzeit (48,3 %), 860 Teilzeit (51,7 %), zusammen 1665. Divers: 8 Vollzeit (57,1 %), 6 Teilzeit (42,9 %), zusammen 14. Total: 2192 Vollzeit (65,3 %), 1167 Teilzeit (34,7 %), zusammen 3359. Beschriftet sind: die Zeilen- und Spaltenvariable, die Art der Prozent, N und Missing, die Zelle Frau/Teilzeit mit Anzahl oben und Prozent unten, und die Total-Spalte und -Zeile als Summen.',
  mutateA1: 'Zwei Paare von Variablen aus dem Datensatz allbus, als Türme gezeichnet, zum Beispiel fünf Befragte. Oben links pe01: 2 STIMME EHER ZU, 4 STIMME GAR NICHT ZU, ein fehlender Wert mit dem Wertelabel TNZ: SPLIT, 1 STIMME VOLL ZU, 3 STIMME EHER NICHT ZU. Daneben die neue Variable misstrauen, verbunden durch dünne graue Linien in jeder Zeile: vier gestrichelte Werte mit Fragezeichen, beschriftet deine Regel aus Schritt 2, und in der Split-Zeile ein fehlender Wert NA. Unten links pv01: 91 WUERDE NICHT WAEHLEN, 2 SPD, ein fehlender Wert mit dem Wertelabel NICHT WAHLBERECHTIGT, 4 DIE GRUENEN, 1 CDU-CSU. Daneben, wieder durch graue Linien Zeile für Zeile verbunden, die neue Variable nichtwahl: 1 würde nicht wählen, 0 würde wählen, ein fehlender Wert NA, orange umrandet mit der Notiz minus 50 steht in keiner Regel, else gleich NA, dann 0 würde wählen und 0 würde wählen.',
  dreiBasen: 'Dreimal dieselbe Kreuztabelle von Geschlecht und Erwerbsform; die Zelle Frau und Teilzeit, 860 Befragte, ist jedes Mal orange. Gelb ist die Basis. Links Zeilenprozente, jede Zeile ist 100 Prozent: 51,7 Prozent der Frauen arbeiten Teilzeit. In der Mitte Spaltenprozente, jede Spalte ist 100 Prozent: 73,7 Prozent der Teilzeitkräfte sind Frauen. Rechts Gesamtprozente, alle zusammen sind 100 Prozent: 25,6 Prozent aller Erwerbstätigen sind Frauen in Teilzeit. Alle Zahlen stehen in der Tabelle unter dem Bild.',
  leserichtung: 'Drei Balken auf 100 Prozent. Männer, 1.680 Personen: 82,1 Prozent Vollzeit, 17,9 Prozent Teilzeit. Frauen, 1.665 Personen: 48,3 Prozent Vollzeit, 51,7 Prozent Teilzeit. Divers, 14 Personen, blass gezeichnet mit dem Hinweis, dass Prozent bei so wenigen Menschen stark schwanken: 57,1 Prozent Vollzeit, 42,9 Prozent Teilzeit. Eine grüne Klammer zwischen den Teilzeit-Anteilen von Männern und Frauen: 51,7 minus 17,9 gleich 33,8 Prozentpunkte.',
  nenner: 'Drei waagrechte Balken, so lang wie ihr Nenner. Oben ein kurzer Balken, die 146 Nichtwählenden; das orange Stück von 127 Menschen füllt ihn fast ganz: 87,0 Prozent, Spaltenprozent. In der Mitte ein langer Balken, die 1.956 Misstrauenden; dasselbe orange Stück ist ein kleiner Teil: 6,5 Prozent, Zeilenprozent. Unten der längste Balken, alle 2.785 in der Tabelle: 4,6 Prozent, Gesamtprozent.',
  umpolen: 'Links die Wirtschaftslage vorher: Code 1 sehr gut, 95 Befragte; 2 gut, 1.338; 3 teils/teils, 2.684; 4 schlecht, 919; 5 sehr schlecht, 158. Rechts nach dem Umpolen: Code 1 sehr schlecht, 158; 2 schlecht, 919; 3 teils/teils, 2.684; 4 gut, 1.338; 5 sehr gut, 95. Pfeile verbinden gleiche Wörter. Formel: neuer Code gleich 6 minus alter Code, weil 1 plus 5 gleich 6; zum Beispiel 6 minus 1 gleich 5, 6 minus 2 gleich 4, 6 minus 3 gleich 3. Mittelwert vorher 2,94, nachher 3,06.',
  umpolenPe05: 'Links die Variable pe05 als Turm, zum Beispiel fünf Befragte: 1 STIMME VOLL ZU, 3 STIMME EHER NICHT ZU, 4 STIMME GAR NICHT ZU, 2 STIMME EHER ZU und ein fehlender Wert TNZ: SPLIT. Ein grüner Pfeil rec(pe05, rules = "rev") führt zur neuen Variable pe05_um: 4 STIMME VOLL ZU, 2 STIMME EHER NICHT ZU, 1 STIMME GAR NICHT ZU, 3 STIMME EHER ZU und ein fehlender Wert NA. Unter pe05_um sind die Codes 1 und 2 eingeklammert mit dem Text: jetzt wie bei pe01, kleine Zahl gleich Misstrauen. Unter pe05 grau: vorher, kleine Zahl gleich Vertrauen.',
} as const;

/* ---------- Lernpfad: die Welt ohne Zusammenhang der echten Tabelle (Übung 5) ----------
   Kursplan 26.11.2026 (Plan docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md, §3.7). Seit Auftrag 2 (29.11.2026,
   .superpowers/sdd/k05-intuitiv/auftrag2.md) baut Aufgabe 3 den Test am Beispiel der 16 Befragten (A3_BEISPIEL unten); diese Werte
   tragen nur noch Übung 5 und die Rechnung z² = Chi-Quadrat. Nur im Lernpfad; die Atlas-Seite nutzt diese Exporte nicht.
   Geprüft in content.test.ts und sitzung05-zahlen.R (Anteile, erwartete Häufigkeiten, Standardfehler, Grenzen, z² = Chi-Quadrat). */

/** Die Welt ohne Zusammenhang (Nullhypothese) für die Tabelle aus MISS_NW: beide Gruppen so häufig „würde nicht wählen“ wie alle. */
export const NULLWELT = {
  /** Nichtwählende und alle in der Tabelle (Zeile Total). */
  nichtwahl: 146, n: 2785,
  /** 146 von 2.785 in Prozent. */
  anteil: 5.2424,
  /** Beobachtete Anteile „würde nicht wählen“ in Prozent: misstraut nicht (19 von 829), misstraut (127 von 1.956). */
  beobachtet: [2.2919, 6.4928] as [number, number],
  /** Beobachteter Unterschied in Prozentpunkten: misstraut minus misstraut nicht. */
  diff: 4.2009,
  /** Erwartete Häufigkeiten „würde nicht wählen“ (Zeilensumme × Spaltensumme ÷ N): misstraut nicht, misstraut; wie summary(chi_square()). */
  erwartet: [43.459, 102.541] as [number, number],
  /** Atlas-Frage a1e: Misstrauende mit dem Anteil der übrigen (19 ÷ 829 × 1.956), ein anderer Maßstab als die Nullwelt. */
  wieUebrige: 44.83,
};

/** Standardfehler und 95-von-100-Grenzen des Abstands der beiden Anteile in der Welt ohne Zusammenhang, in Prozentpunkten (Übung 5). */
export const ZUFALL = {
  /** Gleich große Gruppen zum Vergleich und die Gruppen der echten Tabelle [misstraut nicht, misstraut]. */
  nKlein: 100, nEcht: [829, 1956] as [number, number],
  /** Achse in Prozentpunkten (Übung 5). */
  von: -10, bis: 10, striche: [-10, -5, 0, 5, 10],
  /** √(p(1 − p)(1/n₁ + 1/n₂)) mit p = 146 ÷ 2.785. */
  seKlein: 3.1520, seEcht: 0.92368,
  /** ± 1,96 Standardfehler. */
  grenzeKlein: 6.178, grenzeEcht: 1.810,
  /** Beobachteter Unterschied in Standardfehlern; z² = 20,685 ist das Chi-Quadrat aus R. */
  z: 4.548,
};

/** Übung 5: gedachte gleich große Gruppen (je n) und die 95-von-100-Grenzen der Nullwelt (± 1,96 √(p(1 − p) · 2/n), Prozentpunkte). */
export const GRUPPENGROESSE = {
  n: [50, 100, 150, 200, 250, 300, 400, 500, 750, 1000],
  grenze: [8.737, 6.178, 5.044, 4.368, 3.907, 3.567, 3.089, 2.763, 2.256, 1.954],
  /** Kleinste Gruppengröße, bei der 4,2 Prozentpunkte außerhalb der Grenzen liegen. */
  kleinste: 250,
};

/** Fragen zu Aufgabe 3 (nur Lernpfad); Schrittnummern wie auf der Seite (1 Zum Anfassen, 2 R, 3 Fragen). */
export const ZUFALL_FRAGEN: Q5[] = [
  choice('a5a', 'R meldet für deine Tabelle p < 0.001. Was heißt das?',
    [['selten', 'Gäbe es in der Grundgesamtheit keinen Zusammenhang, käme ein mindestens so großer Unterschied in weniger als 1 von 1.000 Stichproben vor.'],
      ['sicher', 'Mit über 99 % Wahrscheinlichkeit gibt es einen Zusammenhang.'],
      ['stark', 'Misstrauen und Nichtwahl hängen sehr stark zusammen.']], 'selten',
    'Genau: Der p-Wert ist eine Aussage über die Welt ohne Zusammenhang. In ihr käme ein mindestens so großer Abstand von den erwarteten Häufigkeiten wie bei deiner Tabelle in weniger als 1 von 1.000 Stichproben vor. Im Beispiel in Schritt 1 waren es etwa 12 von 100. Weil p unter 0,05 liegt, heißt der Unterschied signifikant.',
    NO_HINT,
    { short: 'p < 0.001', help: 'Aus Schritt 2, Zeile mit chi2.', wrong: {
      sicher: 'Verführerisch, aber der p-Wert rechnet in der Welt ohne Zusammenhang: Wie oft käme dort so ein Unterschied vor? Wie wahrscheinlich die Nullhypothese selbst ist, sagt er nicht.',
      stark: 'p sagt nichts über die Stärke. Die steht in derselben Zeile hinter V. Gefragt ist, was p heißt.',
    } }),
  choice('a5b', 'In derselben Zeile steht V = 0.086 (negligible), auf Deutsch vernachlässigbar. Wie passt das zum kleinen p?',
    [['beides', 'Der Unterschied geht über den Zufall hinaus, ist aber klein. Bei so vielen Befragten wird auch ein kleiner Unterschied signifikant.'],
      ['widerspruch', 'Gar nicht: Wenn V vernachlässigbar ist, kann p nicht stimmen.'],
      ['gross', 'Signifikant heißt, dass der Zusammenhang groß ist; V ist nur eine andere Schreibweise.']], 'beides',
    'Signifikant heißt nur: In einer Welt ohne Zusammenhang wäre ein so großer Abstand selten. Ob der Zufall allein ihn schafft, hängt an der Größe des Unterschieds und an der Zahl der Befragten zusammen. Im Beispiel aus Schritt 1 lagen die Anteile weit auseinander, aber bei 15 Befragten schaffte der Zufall das recht oft. In deiner Tabelle liegen sie nur wenige Prozentpunkte auseinander, aber bei 2.785 Befragten schafft er das kaum. Wie stark ein Zusammenhang ist, misst V, kurz für Cramér-V; das baust du in Sitzung 6.',
    NO_HINT,
    { short: 'p und V', help: 'Denk an das Beispiel in Schritt 1, Teil 4: Wie viele Befragte waren es dort, und wie oft schaffte der Zufall einen so großen Abstand?', wrong: {
      widerspruch: 'Beides stimmt. p fragt, ob der Unterschied über den Zufall hinausgeht, V, wie groß er ist. Das sind zwei Fragen.',
      gross: 'Signifikant heißt nicht groß. Bei sehr vielen Befragten wird auch ein winziger Unterschied signifikant.',
    } }),
];

/** Hilfe in drei Stufen für die Aufgaben, die es im Lernpfad neu oder anders gibt (Schrittnummern wie auf der Seite):
 *  a1 = Aufgabe 1 (Randverteilung statt „bei gleichem Anteil“, Auftrag 2), a3 = Aufgabe 2 (der Vergleich),
 *  a5 = Aufgabe 3 (Zufall oder Zusammenhang?), u1 = Übung 1 (Gruppen bilden), u3 = Übung 3 (Bericht). */
export const HINTS_LERNPFAD: Record<'a1' | 'a3' | 'a5' | 'u1' | 'u3', [string, string, string]> = {
  a1: [
    'Jede Zelle zählt die Befragten mit genau dieser Kombination aus Zeile und Spalte. Am Rand steht jede Frage für sich, die Summe jeder Zeile und jeder Spalte. Was musst du wissen, bevor du zwei Anzahlen vergleichst?',
    'Alles steht in der Tabelle aus Schritt 3: die Zeilen ‚misstraut‘ und ‚misstraut nicht‘, die Spalten ‚würde wählen‘, ‚würde nicht wählen‘ und Total. Eine Gruppe insgesamt steht am Rand in der Spalte Total, eine Kombination in der Zelle.',
    'In der Tabelle misstrauen 1.956 Befragte: Spalte Total, das ist die Randverteilung von misstrauen. Von ihnen würden 127 nicht wählen, von den übrigen 19. Die Gruppen sind verschieden groß (1.956 und 829), darum kannst du 127 und 19 nicht direkt vergleichen.',
  ],
  a3: [
    'Die Leitfrage fragt nach den Misstrauenden. Wer ist dann 100 %, und mit wem vergleichst du sie? Den Abstand zweier Anteile bekommst du durch Abziehen.',
    'In Schritt 2 stellst du `percentages = "row"` ein, weil misstrauen in den Zeilen steht. Dann liest du in der Spalte ‚würde nicht wählen‘ beide Zeilen ab. Prozentpunkte: die beiden Zahlen abziehen.',
    'Mit `"row"`: Misstrauende 6,5 %, übrige 2,3 % (19 von 829), Abstand 4,2 Prozentpunkte. Ein Zusammenhang ja, aber die Tabelle zeigt keine Ursache.',
  ],
  a5: [
    'Lies die Frage genau: Über welche Welt rechnet der p-Wert, über deine Daten oder über die Welt ohne Zusammenhang? Denk an Teil 4 in Schritt 1: Was hast du dort gezählt?',
    'In der Ausgabe von Schritt 2 steht alles in einer Zeile: erst chi2, dann p, dann V. Die Sterne *** heißen p < 0,001. Die Schwelle für signifikant ist meist 5 %, also 0,05.',
    'R meldet `chi2(1) = 20.685, p < 0.001 ***, V = 0.086 (negligible)`. Gäbe es keinen Zusammenhang, käme ein mindestens so großer Unterschied in weniger als 1 von 1.000 Stichproben vor: signifikant. V sagt, dass der Zusammenhang sehr schwach ist. Signifikant heißt nicht groß.',
  ],
  u1: [
    'Eine Regel liest du ‚aus diesen alten Codes wird dieser neue Code‘. Welche Antworten sagen, dass sich Politiker nicht kümmern, und gibt es diese Zustimmung in mehr als einer Stärke?',
    'Die Codes von pe01 stehen in Schritt 2 in der Spalte Value. Von bis schreibt R mit Doppelpunkt: 1:2 heißt 1 bis 2. Wie viele in jeder Kategorie sind, steht in den Ausgaben von Schritt 3 und 4 in der Spalte N, der Mittelwert in der Kopfzeile darüber.',
    'In Schritt 3 heißt die Regel für misstrauen `"1:2=1 [misstraut]; 3:4=0 [misstraut nicht]; else=NA"`. Dann misstrauen 2.630 Befragte, 968 nicht; 236 würden nicht wählen, 3.748 wählen. Die 186 nicht Wahlberechtigten sind leer (NA). mean=0.73 heißt: 73 % misstrauen.',
  ],
  u3: [
    'Ein Satz für den Bericht darf nicht mehr behaupten, als die Tabelle zeigt. Schau in deiner Tabelle aus Aufgabe 2 nicht nur in die Spalte ‚würde nicht wählen‘, sondern auch in die Spalte ‚würde wählen‘.',
    'Nimm die Tabelle aus Aufgabe 2, Schritt 2, mit `percentages = "row"`. Wie viele der Misstrauenden würden wählen? Und wie groß ist der Abstand zu den übrigen in Prozentpunkten, nicht als Verhältnis?',
    'Es passt: Misstrauende wollen etwas häufiger nicht wählen als die übrigen, aber auch von ihnen will die große Mehrheit wählen. „Gar nicht mehr“ trägt die Tabelle nicht, „fast dreimal so häufig“ klingt größer, als der Abstand in Prozentpunkten ist, und „nichts miteinander zu tun“ übersieht den Unterschied.',
  ],
};

/** Fragen, die der Lernpfad im Kern zeigt (Budget 6 bis 8 Fragen); die übrigen bleiben für die Atlas-Seite.
 *  Auftrag 2 (29.11.2026): a1a (Randverteilung von misstrauen) statt a1e („bei gleichem Anteil“): Der Kern baut die Randverteilung in
 *  Aufgabe 1 und die erwarteten Häufigkeiten erst in Aufgabe 3; a1e nahm mit den übrigen als Maßstab einen anderen Weg vorweg. */
export const KERN_FRAGEN = { a1: ['a1a', 'a1b', 'a1d'], a3: ['a3f', 'a3h', 'a3j'] };
/** Fragen der Atlas-Seite, die der Lernpfad in einer Übung zeigt (Aufgaben-Abgleich 28.11.2026): a3i, der Satz zur Leitfrage, vor dem Bericht in Übung 3. */
export const UEBUNG_FRAGEN = { u3: ['a3i'] };

/** Aufgabe 1, Lernpfad: die ersten so vielen der 16 Befragten liegen beim Einsortieren schon in ihrer Zelle (Kursplan, Nachbesserung). */
export const ANFASSEN_VORGELEGT = 8;

/* ---------- Lernpfad, Auftrag 2 (29.11.2026): der Kern nach dem gebilligten Prototyp ----------
   Vorlage docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/prototyp/k05-kreuztabelle.html. Nur im Lernpfad; geprüft in
   content.test.ts und sitzung05-zahlen.R. Alles am Beispiel der 16 Befragten (ANFASSEN_PERSONEN, ANFASSEN_TABELLE). */

/** A1 Teil 1: die Antworten in eigenen Worten (Sprechblasen). Alle Personen sehen gleich aus; welche Zelle, verraten nur die Worte. */
export const ANFASSEN_WORTE = {
  wohnort: { Stadt: ['in der Stadt', 'Großstadt', 'Stadtmitte', 'in einer Stadt'], Land: ['auf dem Land', 'Dorf', 'ländlich'] },
  auto: { ja: ['ja, jeden Tag', 'täglich', 'ja'], nein: ['nein', 'nur am Wochenende', 'selten', 'nie'], fehlt: ['keine Angabe'] },
};
/** Was Person i (ab 0) sagt: je Antwort eine der Formulierungen, reihum nach der Nummer. */
export function anfassenWorte(i: number): { wohnort: string; auto: string } {
  const p = ANFASSEN_PERSONEN[i], w = ANFASSEN_WORTE.wohnort[p.wohnort], a = ANFASSEN_WORTE.auto[p.auto ?? 'fehlt'];
  return { wohnort: w[i % w.length], auto: a[i % a.length] };
}
/** Spaltenköpfe im Lernpfad wie im Prototyp (die Daten behalten nein/ja wie crosstab()). */
export const ANFASSEN_SPALTEN: Record<'nein' | 'ja', string> = { nein: 'nicht täglich', ja: 'täglich' };

/** Eine Zahl in der Tabelle mit Rändern: [Zeile, Spalte] wie in ANFASSEN_TABELLE, 'Total' ist der Rand (rechts die Zeilen-, unten die Spaltensummen). */
export type RandZiel = [string, string];
/**
 * A1 Teil 3 „Zeile, Spalte, Zelle“: vier Fragen an die Tabelle mit Rand, beantwortet durch Antippen einer Zahl (Wortlaut des Prototyps).
 * `falsch`: Rückmeldung, wenn eine andere Zahl angetippt ist; sie nennt keine Zahl.
 */
export const ANFASSEN_RAND: { frage: string; ziel: RandZiel; was: string; falsch: string }[] = [
  { frage: 'Wo stehen die Menschen, die auf dem Land wohnen und täglich Auto fahren?', ziel: ['Land', 'ja'], was: 'die Zelle Land und täglich',
    falsch: 'Frage 1 fragt nach einer Kombination: auf dem Land wohnen und täglich fahren, beides zugleich.' },
  { frage: 'Wo steht, wie viele in der Stadt wohnen?', ziel: ['Stadt', 'Total'], was: 'der Rand der Zeile Stadt',
    falsch: 'Frage 2 fragt nach allen in der Stadt, ob sie täglich fahren oder nicht.' },
  { frage: 'Wo steht, wie viele täglich Auto fahren?', ziel: ['Total', 'ja'], was: 'der Rand der Spalte täglich',
    falsch: 'Frage 3 fragt nach allen, die täglich fahren, in der Stadt und auf dem Land.' },
  { frage: 'Wo steht, wie viele insgesamt in der Tabelle stehen?', ziel: ['Total', 'Total'], was: 'unten rechts N, alle in der Tabelle',
    falsch: 'Frage 4 fragt nach allen in der Tabelle: Stadt und Land, täglich und nicht täglich zusammen.' },
];

/** A1 Teil 4 „Darf man die Zellen vergleichen?“ (Wortlaut des Prototyps). */
export const ANFASSEN_VERGLEICH = {
  frage: 'Auf dem Land fahren 4 Menschen täglich Auto, in der Stadt 3. Was folgt daraus?',
  optionen: [
    ['anzahl', 'Auf dem Land fährt man häufiger täglich Auto: 4 ist mehr als 3.'],
    ['gross', 'So noch nichts: Die Gruppen sind verschieden groß, 10 in der Stadt und 5 auf dem Land.'],
    ['fehlt', 'So noch nichts: Person 12 fehlt in der Tabelle.'],
  ] as [string, string][],
  richtig: 'gross',
  falsch: {
    anzahl: '4 von wie vielen, 3 von wie vielen? Schau auf den Rand.',
    fehlt: 'Person 12 fehlt zwar, aber das ändert am Vergleich wenig. Schau auf die Größe der Gruppen.',
  } as Record<string, string>,
};

/** A2 Teil 1 „Die Zeilen-Brille“: Toleranz für die eingetragenen Prozent (30 und 80) in Prozentpunkten, wie im Prototyp. */
export const ANFASSEN_ZEILEN_TOL = 0.6;
/** A2 Teil 2 „Drei Brillen“: je Brille, was 100 % ist und was die Prozente dann sagen (Wortlaut des Prototyps). */
export const ANFASSEN_BRILLEN: { basis: Basis; name: string; erklaert: string }[] = [
  { basis: 'row', name: 'Zeilen-Brille', erklaert: 'Zeilen-Brille: Jede Zeile ist 100 % (eingerahmt am Rand). Die Prozente sagen: Wie verteilt sich jede Gruppe auf die Antworten?' },
  { basis: 'col', name: 'Spalten-Brille', erklaert: 'Spalten-Brille: Jede Spalte ist 100 % (eingerahmt am Rand). Die Prozente sagen: Woher kommen die Menschen mit dieser Antwort?' },
  { basis: 'total', name: 'Gesamt-Brille', erklaert: 'Gesamt-Brille: Alle 15 sind 100 % (eingerahmt unten rechts). Die Prozente sagen: Wie groß ist jede Kombination an allen?' },
];
/** A2 Teil 2: die Frage unter den Brillen; richtig ist die Gesamt-Brille. Rückmeldungen nennen die richtige Brille nicht. */
export const ANFASSEN_BRILLE_FRAGE = {
  frage: 'Mit welcher Brille steht in der Zelle „Land, täglich“ die Antwort auf: „Wie viel Prozent aller Befragten wohnen auf dem Land und fahren täglich?“',
  zelle: [1, 1] as [number, number],
  richtig: 'total' as Basis,
  falsch: {
    row: 'Mit der Zeilen-Brille ist nur die Zeile Land 100 %. Die Frage spricht über mehr Menschen.',
    col: 'Mit der Spalten-Brille ist nur die Spalte täglich 100 %. Die Frage spricht über mehr Menschen.',
  } as Record<string, string>,
};
/** A2 Teil 3 „Die richtige Brille für die Leitfrage“ (Wortlaut des Prototyps); richtig ist die Zeilen-Brille. */
export const ANFASSEN_LEITBRILLE = {
  frage: 'Die Leitfrage lautet: „Fahren Menschen auf dem Land häufiger täglich Auto als in der Stadt?“ Welche Brille brauchst du?',
  optionen: [
    ['row', 'Zeilen-Brille: jede Gruppe des Wohnorts ist 100 %'],
    ['col', 'Spalten-Brille: jede Antwort ist 100 %'],
    ['total', 'Gesamt-Brille: alle sind 100 %'],
  ] as [Basis, string][],
  richtig: 'row' as Basis,
  falsch: {
    col: 'Mit dieser Brille vergleichst du, woher die täglich Fahrenden kommen. Die Leitfrage vergleicht Stadt und Land.',
    total: 'Mit dieser Brille hängt jede Zelle auch davon ab, wie groß die Gruppen sind. Die Leitfrage vergleicht Stadt und Land, jede für sich.',
  } as Record<string, string>,
};

/** A3: die Tabelle mit den Rändern des Beispiels, wenn in „Stadt, täglich“ a steht: [[Stadt nicht, Stadt täglich], [Land nicht, Land täglich]]. */
export function beispielMit(a: number): number[][] {
  const m = margins(ANFASSEN_TABELLE), stadtNicht = m.rowSums[0] - a;
  return [[stadtNicht, a], [m.colSums[0] - stadtNicht, m.colSums[1] - a]];
}
/** Erwartete Häufigkeiten einer Tabelle: Zeilensumme × Spaltensumme ÷ N. */
export function erwartet(c: Cross): number[][] {
  const m = margins(c);
  return m.rowSums.map(r => m.colSums.map(s => r * s / m.n));
}
/** Chi-Quadrat: je Zelle der Beitrag (beobachtet − erwartet)² ÷ erwartet und die Summe. */
export function chiQuadrat(beobachtet: number[][], e: number[][]): { teile: number[][]; chi: number } {
  const teile = beobachtet.map((r, i) => r.map((x, j) => (x - e[i][j]) ** 2 / e[i][j]));
  return { teile, chi: teile.flat().reduce((s, x) => s + x, 0) };
}
/** A3 „Wie sähe die Tabelle ohne Zusammenhang aus?“: Regler, Lösungen und Zahlen der vier Teile (sitzung05-zahlen.R, Abschnitt Auftrag 2). */
export const A3_BEISPIEL = {
  /** Teil 1: Regler „Stadt, täglich“ in Dritteln von 2 bis 7 (weniger oder mehr geht mit den Rändern nicht), 16 Stellen, Start bei 2;
   *  richtig ist Stelle 8, also 2 + 8/3 = 4,67. */
  stellen: 16, start: 0, richtig: 8,
  /** Teil 1, häufige Verwechslung: alle Zellen gleich voll, 15 ÷ 4. */
  gleichverteilt: 3.75,
  /** Kleinster und größter möglicher Wert in „Stadt, täglich“ (Regler in Teil 1 und 3); am kleinsten ist Chi-Quadrat bei 5, am größten bei 2. */
  von: 2, bis: 7, kleinste: 5, groesste: 2,
  /** Chi-Quadrat der Tabelle des Beispiels (3 in der Stadt), wie im Text gerundet. */
  chi: 3.35,
  /** Teil 4: Geprüft wird erst ab so vielen gezogenen Zufallstabellen. */
  mindestens: 200,
  /** Teil 4: Anteil aller Zufallstabellen mit Chi-Quadrat mindestens 3,35 (Stadt täglich 2, 3 oder 7; hypergeometrisch 357 von 3.003). */
  p: 0.119,
  /** Teil 4: die richtige Antwort und die drei Wahlen (Wortlaut des Prototyps). */
  wahlen: [['nie', 'Fast nie, weniger als 1 von 100.'], ['zehn', 'Etwa 10 bis 15 von 100.'], ['haelfte', 'Mehr als die Hälfte.']] as [string, string][],
  richtigeWahl: 'zehn',
};
/**
 * A3 Teil 4: eine Zufallstabelle aus einer Welt ohne Zusammenhang mit denselben Rändern. Die 7 täglich Fahrenden werden zufällig auf
 * die 15 Befragten verteilt (ohne Zurücklegen, Stadt für Stadt); zurück kommt, wie viele davon in der Stadt wohnen. `rng` gibt Zahlen
 * in [0, 1) (random aus src/tasks/kit/stats.ts; im Lernpfad ein neuer Startwert je Laden, in den Tests ein fester).
 */
export function zieheBeispieltabelle(rng: () => number): number {
  const m = margins(ANFASSEN_TABELLE);
  let offen = m.n, taeglich = m.colSums[1], a = 0;
  for (let k = 0; k < m.rowSums[0]; k++) {
    if (rng() < taeglich / offen) { a++; taeglich--; }
    offen--;
  }
  return a;
}

/** Prüf dich selbst im Lernpfad: die sechs Fragen der Atlas-Seite und eine zum p-Wert (Aufgabe 3). */
export const SELF_TEST_LERNPFAD = [...SELF_TEST, {
  question: 'Ein Test meldet p = 0,03. Was heißt das?',
  options: ['Gäbe es keinen Zusammenhang, käme ein mindestens so großer Unterschied in etwa 3 von 100 Stichproben vor.', 'Mit 97 % Wahrscheinlichkeit gibt es einen Zusammenhang.', 'Der Zusammenhang ist schwach.'],
  answer: 0,
  why: 'Der p-Wert rechnet in der Welt ohne Zusammenhang: wie oft dort ein mindestens so großer Unterschied herauskäme. Wie wahrscheinlich ein Zusammenhang ist und wie stark er ist, sagt er nicht (Aufgabe 3).',
}];
