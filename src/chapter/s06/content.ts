// Sitzung 6 „Gewichtung und Zusammenhang“: Zahlen, Vorlagen und Fragen aus sitzung06.md (Stand 23.11.2026), nur Daten.
// Alle Zahlen: ALLBUS 2023, ZA8831 v1.3.0, gewichtet mit wghtpew (ungewichtet nur zum Vergleich), nur Aggregate.
// Geprüft in allbus.local.test.ts; konstruierte Beispiele (100 Befragte, fünf Personen, acht Personen) in content.test.ts.
import type { Question } from '../answers';
import { parseMarks } from '../workshop/editor';
import { de } from './figures/util';

/* ---------- Daten: Gewichtung (Vorweg, Grundlage 1, Aufgabe 1) ---------- */

/** eastwest: Befragte und Anteile, ungewichtet und gewichtet (Summe der Gewichte). */
export const EASTWEST = {
  total: 5246,
  west: { n: 3567, pct: 67.99, wSum: 4363, wPct: 83.16 },
  east: { n: 1679, pct: 32.01, wSum: 883, wPct: 16.84 },
};

/** wghtpew: Spannen je Landesteil (zwei Stellen), je drei Werte, Mittel genau 1. */
export const WGHTPEW = { westFrom: 1.2, westTo: 1.25, eastFrom: 0.5, eastTo: 0.55, valuesPerPart: 3, mean: 1 };
/** Gewicht = Anteil in Deutschland / Anteil in der Stichprobe, zwei Stellen. */
export const WEIGHT = { west: 1.22, east: 0.53 };

/** rd01 = 6 („keine“ Konfession) gegen Mitglied, Zeilenprozente je Landesteil; gewichtete Zellen gerundet wie in crosstab(). */
export const NONE = {
  west: { pct: 33.7, wNone: 1440, wN: 4278 },
  east: { pct: 77.4, wNone: 670, wN: 864 },
  all: { pct: 47.7, wPct: 41.0 },
  /** gewichtete Quoten auf eine Stelle (Marken im Mischpult) */
  wWestPct: 33.7,
  wEastPct: 77.5,
};
/** Quoten „keine Konfession“, gewichtet, ungerundet (Mischpult rechnet damit). */
export const NONE_WEST = NONE.west.wNone / NONE.west.wN * 100;
export const NONE_EAST = NONE.east.wNone / NONE.east.wN * 100;
/** Mischpult: Gesamtanteil „keine Konfession“, wenn der Ost-Anteil an allen p (0 bis 1) ist. */
export const mix = (p: number) => (1 - p) * NONE_WEST + p * NONE_EAST;
/** Ost-Anteil an allen mit gültiger Konfession: ungewichtet (wie im ALLBUS) und gewichtet (wie in Deutschland), in %. */
export const MIX_P = { sample: 32.0, germany: 16.8 };

/** Aufgabe 1: ps03, Cum. % in Zeile 3 (Codes 1 bis 3), ungewichtet und gewichtet, gesamt und je Landesteil. */
export const PS03 = {
  valid: 3621, wValid: 3619, split: 1596, missing: 1625,
  cum3: 70.73, wCum3: 73.58,
  east: { cum3: 58.45, wCum3: 58.56, valid: 1177, wValid: 611 },
  west: { cum3: 76.64, wCum3: 76.63, valid: 2444, wValid: 3008 },
};

/* ---------- Daten: Grundlage 2 und Aufgabe 2 ---------- */

/** Konstruiertes Beispiel: 100 Befragte, Zeilen West/Ost, Spalten Mitglied/keine. */
export const TABLE_100 = { rows: ['West', 'Ost'], cols: ['Mitglied', 'keine'], observed: [[52, 28], [4, 16]] };

/** Konfession und Region, gewichtet (Zeilenprozente) und die Maße dazu. */
export const KONF = {
  groups: ['evangelisch', 'katholisch', 'andere', 'keine'],
  west: [28.4, 31.0, 7.0, 33.7],
  east: [14.7, 4.7, 3.0, 77.5],
  phi: { weighted: 0.33, unweighted: 0.41 },
  v: { weighted: 0.34, unweighted: 0.42 },
};

/** Aufgabe 2: zufrieden (1 bis 3) je Wahlabsicht pv01, Zeilenprozente gewichtet; n = gewichtete Gruppengröße. */
export const PARTIES: { code: number; label: string; pct: number; n: number }[] = [
  { code: 1, label: 'CDU-CSU', pct: 79.5, n: 716 },
  { code: 2, label: 'SPD', pct: 87.2, n: 562 },
  { code: 3, label: 'FDP', pct: 80.7, n: 243 },
  { code: 4, label: 'DIE GRUENEN', pct: 92.9, n: 574 },
  { code: 6, label: 'DIE LINKE', pct: 61.6, n: 146 },
  { code: 42, label: 'AFD', pct: 22.8, n: 268 },
  { code: 90, label: 'ANDERE PARTEI', pct: 51.6, n: 124 },
  { code: 91, label: 'WUERDE NICHT WAEHLEN', pct: 50.7, n: 142 },
];
export const A2 = { allPct: 74.8, nValid: 2775, v: 0.4783, vUnweighted: 0.484, vSixLevels: 0.248 };
/** Probier-Werkstatt A2: Zufriedenheit nach Landesteil. */
export const A2_TRY = { west: 76.6, east: 58.6, phi: -0.153 };

/* ---------- Daten: Grundlage 3 und Aufgabe 3 ---------- */

/** Fünf Personen A bis E: Schicht (1 bis 4) und Gesundheit (1 schlecht bis 4 gut). */
export const PERSONS: { name: string; layer: number; health: number }[] = [
  { name: 'A', layer: 1, health: 1 },
  { name: 'B', layer: 2, health: 3 },
  { name: 'C', layer: 3, health: 2 },
  { name: 'D', layer: 3, health: 4 },
  { name: 'E', layer: 4, health: 3 },
];
export type PairKind = 'konkordant' | 'diskordant' | 'Bindung Schicht' | 'Bindung Gesundheit';

/** Schicht (id02) und Gesundheit (hs01), Gamma gewichtet, Tau-b ohne Gewicht (mariposa 0.7.5); „umgedreht“ heißt höher = besser.
 *  `nGamma`: gedrucktes N von goodman_gamma(), Summe der gerundeten gewichteten Zellen. */
export const HS_ID = { gamma: 0.357, tau: 0.241, nGamma: 5153 };
/** Gesundheit je Schicht in %, gewichtet, von schlecht bis sehr gut; n gewichtet. */
export const LAYER_STACK: { label: string; pct: number[]; n: number }[] = [
  { label: 'Unterschicht', pct: [17.6, 34.6, 24.9, 14.1, 8.8], n: 205 },
  { label: 'Arbeiterschicht', pct: [5.6, 17.0, 32.2, 34.2, 11.1], n: 1153 },
  { label: 'Mittelschicht', pct: [2.3, 9.9, 28.9, 42.7, 16.2], n: 2862 },
  { label: 'obere Mittelschicht', pct: [1.4, 3.7, 18.1, 46.8, 30.0], n: 871 },
  { label: 'Oberschicht', pct: [0.0, 3.2, 24.2, 33.9, 38.7], n: 62 },
];
export const HEALTH_LEVELS = ['schlecht', 'weniger gut', 'zufriedenstellend', 'gut', 'sehr gut'];
/** Gamma Konfession × Gesundheit in drei Reihenfolgen; V bleibt. */
export const KONF_ORDER = { gammas: [0.04, 0.01, -0.03], v: 0.045 };

/** Aufgabe 3: zufriedenheit (umgepolt) × ep01. Tau-b ohne Gewicht: kendall_tau() rundet seit mariposa 0.7.5 jedes Gewicht auf eine ganze
 *  Zahl (wie SPSS), und alle ALLBUS-Gewichte (0,50 bis 1,25) runden auf 1. Bis 0.7.4 druckte R mit Gewicht −0,387 (`tauBis074`). */
export const A3 = { gamma: -0.5444, tau: -0.393, gammaUnweighted: -0.553, tauBis074: -0.387, n: 3593, tauEp03: -0.249 };
/** Zufriedene (1 bis 3) je Einschätzung der Wirtschaftslage, gewichtet. */
export const EP01_SATISFIED = [
  { label: 'sehr gut', pct: 95.7 }, { label: 'gut', pct: 90.1 }, { label: 'teils/teils', pct: 76.9 },
  { label: 'schlecht', pct: 45.6 }, { label: 'sehr schlecht', pct: 14.0 },
];

/* ---------- Daten: Grundlage 4 und Aufgabe 4 ---------- */

/** Acht Befragte A bis H: Alter und Minuten für den Fragebogen. */
export const LAB_PEOPLE: { name: string; age: number; minutes: number }[] = [
  { name: 'A', age: 22, minutes: 45 }, { name: 'B', age: 29, minutes: 50 }, { name: 'C', age: 35, minutes: 48 },
  { name: 'D', age: 41, minutes: 60 }, { name: 'E', age: 48, minutes: 58 }, { name: 'F', age: 56, minutes: 66 },
  { name: 'G', age: 63, minutes: 70 }, { name: 'H', age: 71, minutes: 75 },
];
/** Stufen für die Minuten von Person B mit r und ρ (drei Stellen) und dem Satz dazu. */
export const LAB_STEPS: { minutes: number; r: number; rho: number; text: string }[] = [
  { minutes: 50, r: 0.974, rho: 0.952, text: 'Fast alle Punkte liegen in den Plus-Feldern: starker positiver Zusammenhang.' },
  { minutes: 76, r: 0.597, rho: 0.476, text: 'B braucht jetzt am längsten von allen, obwohl B zu den Jüngsten gehört. r fällt deutlich, ρ auch, denn bei den Minuten springt B vom drittkleinsten auf den größten Rang.' },
  { minutes: 100, r: 0.207, rho: 0.476, text: 'B liegt weit oben im Minus-Feld. r bricht ein; ρ bleibt, denn B ist ja schon die Langsamste.' },
  { minutes: 200, r: -0.205, rho: 0.476, text: 'Ein einziger Punkt dreht r ins Negative.' },
  { minutes: 500, r: -0.335, rho: 0.476, text: '' },
  { minutes: 1500, r: -0.377, rho: 0.476, text: 'Ein Fragebogen, der einen Tag herumlag: r zeigt jetzt einen negativen Zusammenhang, den die anderen sieben Personen gar nicht haben. ρ bleibt bei 0,476.' },
];
/** z-Werte und Produkte im Ausgangszustand (zwei Stellen, wie im Plan). */
export const LAB_Z = {
  age: [-1.39, -0.98, -0.62, -0.27, 0.14, 0.61, 1.02, 1.49],
  minutes: [-1.29, -0.83, -1.01, 0.09, -0.09, 0.64, 1.01, 1.47],
  products: [1.79, 0.81, 0.63, -0.03, -0.01, 0.39, 1.03, 2.2],
  sum: 6.81,
};

/** Alter × Bearbeitungsdauer xt10: r gewichtet, ρ; alle Fälle und nur bis 180 Minuten. */
export const AGE_XT10 = { rAll: 0.003, rhoAll: 0.238, r180: 0.245, rho180: 0.267, median: 65 };

/** Grundlage 4c: Internet (xr19) und gute oder sehr gute Gesundheit (hs01 1 bis 2), gewichtet. */
export const INTERNET = {
  all: { yes: 59.0, no: 24.0, phi: 0.22 },
  mid: { label: '60 bis 74 Jahre', yes: 48.3, no: 29.6, nYes: 867, nNo: 98, phi: 0.11 },
  old: { label: '75 und älter', yes: 35.5, no: 20.4, nYes: 310, nNo: 255, phi: 0.17 },
  use: [98.5, 89.8, 54.9],
  healthy: [67.2, 47.7, 29.1],
  valid: 3603,
  youngNo: 31,
};

/** Aufgabe 4: zufriedenheit (umgepolt) × ls01. */
export const A4 = { r: 0.265, rho: 0.268, rUnweighted: 0.26, west: 0.267, east: 0.239, pa01: -0.193, pa01West: -0.191, pa01East: -0.283 };

/** Überblick Ü3: fünf Maße für zufriedenheit × ep01, gewichtet (Tau-b und ρ ohne Gewicht). */
export const FIVE: { label: string; value: number }[] = [
  { label: 'Cramér-V', value: 0.28 },
  { label: 'Tau-b', value: -0.39 },
  { label: 'Spearman-ρ', value: -0.45 },
  { label: 'Pearson-r', value: -0.46 },
  { label: 'Gamma', value: -0.54 },
];

/* ---------- Lernpfad: „Zum Anfassen“ (Aufgabe 3 und 4, 25.11.2026) ---------- */

/**
 * Aufgabe 3: sechs Personen, Schulabschluss (x: 1 Hauptschule bis 3 Abitur) und Interesse an Politik (y: 1 kaum bis 4 sehr).
 * Konstruiert; Paare, Gamma und Tau-b geprüft in content.test.ts und sitzung06-zahlen.R.
 */
export const ANFASSEN_PAARE = {
  x: { name: 'Schulabschluss', stufen: ['Hauptschule', 'Mittlere Reife', 'Abitur'] },
  y: { name: 'Interesse an Politik', stufen: ['kaum', 'etwas', 'ziemlich', 'sehr'] },
  personen: [
    { name: 'A', x: 1, y: 1 }, { name: 'B', x: 1, y: 2 }, { name: 'C', x: 2, y: 2 },
    { name: 'D', x: 2, y: 3 }, { name: 'E', x: 3, y: 2 }, { name: 'F', x: 3, y: 4 },
  ],
  konkordant: 8, diskordant: 1, bindungX: 3, bindungY: 3, gamma: 0.778, tau: 0.583,
};

/**
 * Aufgabe 4: acht Personen, Alter in Jahren (x) und Minuten Nachrichten am Tag (y). Konstruiert; geprüft in content.test.ts
 * und sitzung06-zahlen.R. `summeZ`: Summe der Produkte der z-Werte (r = summeZ ÷ 7); `plus`/`minus`: Personen in den Feldern.
 */
export const ANFASSEN_WOLKE = {
  personen: [
    { name: 'A', x: 22, y: 10 }, { name: 'B', x: 28, y: 30 }, { name: 'C', x: 35, y: 15 }, { name: 'D', x: 41, y: 35 },
    { name: 'E', x: 48, y: 20 }, { name: 'F', x: 55, y: 45 }, { name: 'G', x: 62, y: 32 }, { name: 'H', x: 69, y: 40 },
  ],
  mx: 45, my: 28.375, r: 0.693, rho: 0.738, summeZ: 4.85, plus: 5, minus: 3,
};

/**
 * Aufgabe 3, letzte Stufe von „Zum Anfassen“ (offen erst nach allen Fragen der Aufgabe): ep01 (Zeilen 1 bis 5) ×
 * zufriedenheit (umgepolt, Spalten 1 bis 6), gewichtet und auf ganze Zahlen gerundet wie in goodman_gamma().
 * Anteile der Paare in % (eine Stelle): konkordant, diskordant, gleichauf bei mindestens einem Merkmal.
 */
export const EP01_ZUF = {
  zellen: [
    [1, 0, 3, 7, 33, 27],
    [5, 27, 61, 141, 575, 137],
    [36, 138, 254, 483, 838, 105],
    [69, 133, 133, 134, 124, 23],
    [41, 35, 16, 8, 6, 1],
  ],
  zeilen: ['sehr gut', 'gut', 'teils/teils', 'schlecht', 'sehr schlecht'],
  spalten: ['sehr unzufrieden', 'ziemlich unzufrieden', 'etwas unzufrieden', 'etwas zufrieden', 'ziemlich zufrieden', 'sehr zufrieden'],
  konkordant: 10.9, diskordant: 36.8, bindung: 52.3,
  /** Tau-b aus dieser gewichteten Tabelle; R rechnet Tau-b hier ohne Gewicht und druckt A3.tau = −0,393. */
  tauTabelle: -0.382,
};

/* ---------- Codevorlagen ---------- */

export type Template = { title: string; code: string; tryOut?: boolean };
/** ⟦…⟧ markiert Stellen, die angepasst werden. Jede Vorlage läuft für sich mit dem frisch geladenen `allbus`. */
export const TEMPLATES: Record<string, Template> = {
  start: { title: 'Startblock', code: `# Pakete laden und Daten einlesen
library(tidyverse)
library(mariposa)

allbus <- read_spss("ZA8831_v1-3-0.sav")` },
  lesen_gewicht: { title: 'Wohnort ungewichtet und gewichtet', code: `# Wohnort West oder Ost: erst ungewichtet, dann gewichtet
allbus %>%
  frequency(eastwest)

allbus %>%
  frequency(eastwest, weights = wghtpew)` },
  lesen_mass: { title: 'Ein Zusammenhangsmaß', code: `# Ein Zusammenhangsmaß: zwei Variablen und das Gewicht in einer Klammer
allbus %>%
  goodman_gamma(hs01, id02, weights = wghtpew)` },
  a1a: { title: 'Zufriedenheit ungewichtet und gewichtet', code: `# Zufriedenheit mit der Demokratie: erst ungewichtet, dann gewichtet
allbus %>%
  frequency(ps03)

allbus %>%
  frequency(ps03, weights = wghtpew)` },
  a1b: { title: 'Ein Landesteil, ungewichtet und gewichtet', code: `# Nur ein Landesteil (1 = West, 2 = Ost): erst ungewichtet, dann gewichtet
allbus %>%
  filter(eastwest == ⟦2⟧) %>%
  frequency(ps03)

allbus %>%
  filter(eastwest == ⟦2⟧) %>%
  frequency(ps03, weights = wghtpew)` },
  frei_a1: { tryOut: true, title: 'Deine Probier-Werkstatt', code: `# Eine Idee: Ändert die Gewichtung auch Mittelwert und Median?
allbus %>%
  describe(ps03)

allbus %>%
  describe(ps03, weights = wghtpew)
` },
  a2b: { title: 'Kreuztabelle mit Zeilenprozenten, gewichtet', code: `# Zufriedenheit in zwei Gruppen (1 bis 3 zufrieden, 4 bis 6 unzufrieden),
# dann Anteil Zufriedener je Wahlabsicht (Zeilenprozente), gewichtet
allbus %>%
  mutate(
    zufrieden = rec(ps03, rules = "1:3=1 [zufrieden]; 4:6=0 [unzufrieden]; else=NA")
  ) %>%
  crosstab(pv01, zufrieden, percentages = "row", weights = wghtpew)` },
  a2c: { title: 'Cramér-V, gewichtet', code: `# Cramér-V für Wahlabsicht und Zufriedenheit, gewichtet
# (zwei Gruppen bilden: kennst du aus Schritt 2)
allbus %>%
  mutate(
    zufrieden = rec(ps03, rules = "1:3=1 [zufrieden]; 4:6=0 [unzufrieden]; else=NA")
  ) %>%
  cramers_v(pv01, zufrieden, weights = wghtpew)` },
  frei_a2: { tryOut: true, title: 'Deine Probier-Werkstatt', code: `# Eine Idee: Zufriedenheit nach Landesteil, eine Vierfeldertafel mit Phi
allbus <- allbus %>%
  mutate(
    zufrieden = rec(ps03, rules = "1:3=1 [zufrieden]; 4:6=0 [unzufrieden]; else=NA")
  )

allbus %>%
  crosstab(eastwest, zufrieden, percentages = "row", weights = wghtpew)

allbus %>%
  phi(eastwest, zufrieden, weights = wghtpew)
` },
  a3a: { title: 'Zufriedenheit umpolen und prüfen', code: `# Zufriedenheit umpolen: höher heißt jetzt zufriedener
allbus <- allbus %>%
  mutate(
    zufriedenheit = rec(ps03, rules = "rev")
  )

# Kontrolle: Welches Wort steht jetzt bei Code 6?
allbus %>%
  frequency(zufriedenheit)` },
  a3b: { title: 'Gamma (gewichtet) und Tau-b', code: `# Zufriedenheit umpolen: kennst du aus Schritt 1
allbus <- allbus %>%
  mutate(
    zufriedenheit = rec(ps03, rules = "rev")
  )

# Gamma für Zufriedenheit und Wirtschaftslage, gewichtet
allbus %>%
  goodman_gamma(zufriedenheit, ep01, weights = wghtpew)

# Tau-b für dieselben Variablen (rechnet hier ohne Gewicht)
allbus %>%
  kendall_tau(zufriedenheit, ep01)` },
  frei_a3: { tryOut: true, title: 'Deine Probier-Werkstatt', code: `# Eine Idee: die eigene wirtschaftliche Lage (ep03) statt der Lage in Deutschland
allbus <- allbus %>%
  mutate(
    zufriedenheit = rec(ps03, rules = "rev")
  )

allbus %>%
  kendall_tau(zufriedenheit, ep03)
` },
  a4a: { title: 'Umpolen und Streudiagramm', code: `# Zufriedenheit umpolen (kennst du aus Aufgabe 3), dann die Punktwolke
allbus <- allbus %>%
  mutate(
    zufriedenheit = rec(ps03, rules = "rev")
  )

allbus %>%
  drop_na(ls01, zufriedenheit) %>%
  ggplot(aes(x = ls01, y = zufriedenheit)) +
  geom_jitter(alpha = 0.2)` },
  a4b: { title: 'Pearson-r und Spearman-ρ', code: `# Zufriedenheit umpolen: kennst du aus Aufgabe 3
allbus <- allbus %>%
  mutate(
    zufriedenheit = rec(ps03, rules = "rev")
  )

# Pearson r, gewichtet
allbus %>%
  pearson_cor(zufriedenheit, ls01, weights = wghtpew)

# Spearman rho zum Vergleich (rechnet hier ohne Gewicht)
allbus %>%
  spearman_rho(zufriedenheit, ls01)` },
  a4c: { title: 'Pearson-r in einem Landesteil', code: `# Pearson r in einem Landesteil (1 = West, 2 = Ost), gewichtet
# (Zufriedenheit umpolen: kennst du aus Aufgabe 3)
allbus %>%
  mutate(
    zufriedenheit = rec(ps03, rules = "rev")
  ) %>%
  filter(eastwest == ⟦1⟧) %>%
  pearson_cor(zufriedenheit, ls01, weights = wghtpew)` },
  frei_a4: { tryOut: true, title: 'Deine Probier-Werkstatt', code: `# Eine Idee: Links-rechts-Einstufung (pa01: 1 = links, 10 = rechts) und Zufriedenheit
allbus <- allbus %>%
  mutate(
    zufriedenheit = rec(ps03, rules = "rev")
  )

allbus %>%
  pearson_cor(zufriedenheit, pa01, weights = wghtpew)
` },
};

/* ---------- Antworten prüfen ---------- */

/** `short`: Name in der Rückmeldezeile; `help`: Hilfezeile unter dem Feld, Code in `Backticks`. */
type Extra = { short?: string; help?: string; wrongByOption?: Record<string, string>; specialInput?: Record<string, string> };
const choice = (id: string, label: string, options: [string, string][], target: string, right: string, hint: string, extra: Extra = {}): Question =>
  ({ id, label, kind: 'choice', options: options.map(([value, l]) => ({ value, label: l })), target, right, hint, ...extra });
const number = (id: string, label: string, target: number, right: string, hint: string, extra: Extra & { tolerance?: number } = {}): Question =>
  ({ id, label, kind: 'number', target, right, hint, ...extra });

const STRENGTH: [string, string][] = [['schwach', 'schwach'], ['mittel', 'mittel'], ['stark', 'stark']];

/** Antwortfragen der vier Aufgaben (Pflicht: A1 bis A3, Zusatz: A4). */
export const QUESTIONS: Record<'a1' | 'a2' | 'a3' | 'a4', Question[]> = {
  a1: [
    number('a1-ungewichtet', 'Wie viel Prozent sind ohne Gewicht mindestens etwas zufrieden (Codes 1 bis 3)?', 70.73,
      'Stimmt: 70,73 % haben 1, 2 oder 3 angegeben.', 'Lies in der ersten Tabelle von Schritt 1 die Spalte Cum. % in der Zeile 3 ETWAS ZUFRIEDEN.',
      { tolerance: 0.1, short: 'ohne Gewicht', help: 'Spalte Cum. %, Zeile 3, Tabelle ohne „Weighted“.' }),
    number('a1-gewichtet', 'Und mit Gewicht?', 73.58,
      'Stimmt: Mit Gewicht sind es 73,58 %, fast drei ⟪Prozentpunkte⟫ mehr.', 'Nimm die zweite Tabelle von Schritt 1, die mit „Weighted“ in der Überschrift.',
      { tolerance: 0.1, short: 'mit Gewicht', help: 'Spalte Cum. %, Zeile 3, Tabelle mit „Weighted“.' }),
    number('a1-ost', 'Wie viel Prozent sind im Osten mindestens etwas zufrieden?', 58.5,
      'Stimmt: Im Osten sind es 58,5 % (ohne Gewicht 58,45, mit Gewicht 58,56). Das Gewicht ändert hier fast nichts.', 'Führe Schritt 2 mit `eastwest == 2` aus und lies Cum. % in Zeile 3.',
      { tolerance: 0.1, short: 'Osten', help: 'Aus Schritt 2, `eastwest == 2`. Ob mit oder ohne Gewicht, zählt hier nicht.' }),
    number('a1-west', 'Und im Westen?', 76.6,
      'Stimmt: Im Westen sind es 76,6 %, gut 18 Prozentpunkte mehr als im Osten.', 'Tausche in Schritt 2 beide markierten Stellen gegen 1 und lies Cum. % in Zeile 3.',
      { tolerance: 0.1, short: 'Westen', help: 'Aus Schritt 2, `eastwest == 1`.' }),
    choice('a1-warum', 'Warum steigt der Anteil der Zufriedenen mit Gewicht?', [
      ['a', 'Im Osten sind weniger Menschen zufrieden, und mit Gewicht zählt der Osten nur so viel, wie es seinem Anteil an der Bevölkerung entspricht.'],
      ['b', 'Das Gewicht macht die Antworten jeder Person etwas zufriedener.'],
      ['c', 'Mit Gewicht zählen mehr Befragte, darum wird das Ergebnis höher.'],
    ], 'a',
    'Genau. Der ALLBUS befragt den Osten absichtlich stärker, eine ⟪disproportionale Stichprobe⟫. Ohne ⟪Gewicht|gewichte⟫ stammt darum ein Drittel der Antworten aus dem Osten, mit Gewicht nur ein Sechstel. Weil der Osten weniger zufrieden ist (58,5 % gegen 76,6 %), steigt der Anteil für ganz Deutschland.',
    'Vergleiche Ost und West aus Schritt 2: Wer ist zufriedener? Und welcher Landesteil zählt mit Gewicht weniger? Das Gewicht ändert keine Antwort und keine Personenzahl.',
    { short: 'Warum' }),
  ],
  a2: [
    choice('a2-niveau', 'Welches Skalenniveau hat die Wahlabsicht `pv01`?', [['nominal', 'nominal'], ['ordinal', 'ordinal'], ['metrisch', 'metrisch']], 'nominal',
      'Genau: Parteien haben keine Reihenfolge, die Wahlabsicht ist ⟪nominal⟫. Darum passt ⟪Cramér-V⟫.', 'Lässt sich „SPD“ sinnvoll über oder unter „FDP“ einordnen? Kategorien ohne Reihenfolge heißen nominal.',
      { short: 'Skalenniveau' }),
    number('a2-gruene', 'Wie viel Prozent derer, die die Grünen wählen würden, sind mindestens etwas zufrieden?', 92.9,
      'Stimmt: 92,9 %.', 'Lies in Schritt 2 die Zeile DIE GRUENEN, darunter „row %“, Spalte zufrieden.',
      { tolerance: 0.1, short: 'Grüne', help: 'Zeile DIE GRUENEN, Zeile „row %“, Spalte zufrieden.' }),
    number('a2-afd', 'Und unter denen, die die AfD wählen würden?', 22.8,
      'Stimmt: 22,8 %. Zwischen Grünen und AfD liegen 70 ⟪Prozentpunkte⟫.', 'Lies in Schritt 2 die Zeile AFD, darunter „row %“, Spalte zufrieden.',
      { tolerance: 0.1, short: 'AfD', help: 'Zeile AFD, Spalte zufrieden.' }),
    number('a2-v', 'Wie groß ist Cramér-V (gewichtet)?', 0.4783,
      'Stimmt: V = 0,478.', 'Führe Schritt 3 aus und lies die Zahl hinter `V =`. Hast du `weights = wghtpew` drin? Ohne Gewicht kommt 0,484 heraus.',
      { tolerance: 0.005, short: 'Cramér-V', help: 'Drei Nachkommastellen, zum Beispiel 0,123.' }),
    choice('a2-staerke', 'Wie stark ist der Zusammenhang nach der Faustregel?', STRENGTH, 'mittel',
      'Ja: 0,48 liegt zwischen 0,3 und 0,5, also mittel, knapp unter stark.', 'Leg V auf das Lineal der ⟪Faustregel nach Cohen⟫ aus Grundlage 2c: Mittel beginnt bei 0,3, stark bei 0,5.',
      { short: 'Stärke' }),
    choice('a2-richtung', 'Was sagt dir V über die Richtung des Zusammenhangs?', [
      ['a', 'Nichts. Wer zufriedener ist, liest du an den Zeilenprozenten ab.'],
      ['b', 'V ist positiv, also sind Wählende weiter rechts zufriedener.'],
      ['c', 'V ist kleiner als 0,5, also sind die meisten unzufrieden.'],
    ], 'a',
    'Genau: V hat kein Vorzeichen, und bei Parteien gibt es kein „höher“. Wo die Zufriedenheit hoch oder niedrig ist, zeigen die Zeilenprozente.',
    'Bei nominalen Merkmalen gibt es keine Reihenfolge, also auch kein „je mehr, desto …“. V misst nur die Stärke.',
    { short: 'Richtung' }),
  ],
  a3: [
    choice('a3-mass', 'Welches Maß passt zu `ep01` und `zufriedenheit`?', [['v', 'Cramér-V'], ['gamma', 'Gamma und Tau-b'], ['r', 'Pearson-r']], 'gamma',
      'Genau: Beide Merkmale haben eine Reihenfolge, aber keine sicher gleichen Abstände; sie sind ⟪ordinal⟫. Dafür passen Gamma und Tau-b, die Paare von Befragten vergleichen.',
      'Frag bei beiden Variablen erst nach der Reihenfolge, dann nach den Abständen. Das niedrigere Skalenniveau entscheidet.',
      { short: 'Maß', wrongByOption: {
        v: 'Cramér-V ginge, verschenkt aber die Reihenfolge: Es behandelt die Antworten wie Kategorien ohne Rang und hat kein Vorzeichen. Haben beide Variablen eine Reihenfolge?',
        r: 'Pearson-r braucht gleiche Abstände. Ist der Schritt von „sehr gut“ zu „gut“ bei `ep01` sicher genauso groß wie der von „schlecht“ zu „sehr schlecht“?',
      } }),
    number('a3-gamma', 'Wie groß ist Gamma (gewichtet)?', -0.5444,
      'Stimmt: Gamma = −0,544.', 'Führe Schritt 3 aus und lies die Zahl hinter `gamma =`. Achte auf das Minus. Bei 0,544 ohne Minus: Hast du `ps03` umgepolt und `zufriedenheit` verwendet? Bei −0,553: Da fehlt `weights = wghtpew`.',
      { tolerance: 0.005, short: 'Gamma', help: 'Mit Vorzeichen und drei Nachkommastellen, zum Beispiel −0,123.' }),
    number('a3-tau', 'Wie groß ist Tau-b?', -0.393,
      'Stimmt: Tau-b = −0,393.', 'Lies in Schritt 3 im Block „Kendall\'s Tau“ die Zahl hinter `tau =`. Bei −0,387: So rechnete mariposa bis Version 0.7.4 mit Gewicht. Führ den Block noch einmal aus, ohne Gewicht bei `kendall_tau()`.',
      { tolerance: 0.005, short: 'Tau-b', help: 'Mit Vorzeichen, aus der Zeile `tau = …`.' }),
    choice('a3-richtung', 'Welcher Satz beschreibt die Richtung?', [
      ['a', 'Wer die Wirtschaftslage schlechter einschätzt, ist eher unzufriedener mit der Demokratie.'],
      ['b', 'Wer die Wirtschaftslage schlechter einschätzt, ist eher zufriedener mit der Demokratie.'],
      ['c', 'Das Minus heißt: Es gibt keinen Zusammenhang.'],
    ], 'a',
    'Genau: Ein höherer Code bei `ep01` (schlechter) geht mit einem niedrigeren Code bei `zufriedenheit` (unzufriedener) einher. Das Vorzeichen hängt also an der ⟪Polung⟫ beider Variablen.',
    'Schau aufs Bild in Schritt 3: Negativ heißt, der eine Pfeil geht hoch, der andere runter. Bei `ep01` heißt höher „schlechter“, bei `zufriedenheit` „zufriedener“.',
    { short: 'Richtung' }),
    choice('a3-staerke', 'Wie stark ist der Zusammenhang nach der Faustregel (mit Tau-b eingeordnet)?', STRENGTH, 'mittel',
      'Ja: Der Betrag von Tau-b ist 0,393, also mittel.', 'Für die Stärke zählt der Betrag, ohne Vorzeichen: 0,393 liegt zwischen 0,3 und 0,5.',
      { short: 'Stärke' }),
    choice('a3-warum', 'Warum ist Gamma dem Betrag nach größer als Tau-b?', [
      ['a', 'Gamma lässt die vielen Paare mit Gleichstand (Bindung) weg, Tau-b zählt sie mit.'],
      ['b', 'Gamma zählt nur die Gleichlauf-Paare, Tau-b auch die Gegenlauf-Paare.'],
      ['c', 'Gamma misst einen anderen Zusammenhang als Tau-b.'],
    ], 'a',
    'Genau: Bei fünf und sechs ⟪Ausprägungen|auspraegung⟫ haben sehr viele Paare bei einem Merkmal einen Gleichstand, eine ⟪Bindung⟫. Gamma übergeht diese Gleichstände, darum fällt es größer aus.',
    'Schau in Grundlage 3b: Oben steht bei beiden derselbe Überschuss, Gleichlauf minus Gegenlauf. Was steht bei Gamma im Nenner, was bei Tau-b?',
    { short: 'Gamma größer' }),
  ],
  a4: [
    number('a4-r', 'Wie groß ist Pearson-r (gewichtet)?', 0.265,
      'Stimmt: r = 0,265.', 'Lies in Schritt 2 die Zahl hinter `r =`, nicht die hinter `rho =`. Bei 0,260 fehlt das Gewicht.',
      { tolerance: 0.0005, short: 'Pearson-r', help: 'Drei Nachkommastellen, wie in der Zeile `r = …`.' }),
    number('a4-rho', 'Wie groß ist Spearman-ρ?', 0.268,
      'Stimmt: ρ = 0,268, fast dasselbe wie r.', 'Lies in Schritt 2 die Zahl hinter `rho =`.',
      { tolerance: 0.0005, short: 'Spearman-ρ', help: 'Drei Nachkommastellen, Zeile `rho = …`.' }),
    choice('a4-staerke', 'Wie stark ist der Zusammenhang nach der Faustregel?', [['kein', 'kein oder sehr schwach'], ...STRENGTH], 'schwach',
      'Ja: 0,265 liegt zwischen 0,1 und 0,3, also schwach.', 'Vergleiche mit den Grenzen 0,1, 0,3 und 0,5.',
      { short: 'Stärke' }),
    number('a4-west', 'Wie groß ist r im Westen?', 0.267,
      'Stimmt: r = 0,267 im Westen.', 'Führe Schritt 3 mit `eastwest == 1` aus. Bei 0,265 hast du den Wert für alle aus Schritt 2 genommen.',
      { tolerance: 0.0005, short: 'r im Westen', help: 'Aus Schritt 3 mit 1, drei Nachkommastellen.' }),
    number('a4-ost', 'Und im Osten?', 0.239,
      'Stimmt: r = 0,239 im Osten.', 'Tausche in Schritt 3 die markierte 1 gegen 2.',
      { tolerance: 0.0005, short: 'r im Osten', help: 'Aus Schritt 3 mit 2, drei Nachkommastellen.' }),
    choice('a4-dritt', 'Erklärt der Landesteil den Zusammenhang?', [
      ['a', 'Nein: In West und Ost ist er etwa gleich stark wie insgesamt.'],
      ['b', 'Ja: Im Osten verschwindet er.'],
      ['c', 'Ja: Er kehrt sich im Osten um.'],
    ], 'a',
    'Genau: 0,267 im Westen, 0,239 im Osten, 0,265 insgesamt. Der Zusammenhang hält in beiden Landesteilen; die ⟪Drittvariable⟫ erklärt ihn nicht.',
    'Vergleiche die beiden Werte aus Schritt 3 mit dem Wert aus Schritt 2. Sind sie deutlich kleiner oder haben sie ein anderes Vorzeichen?',
    { short: 'Drittvariable' }),
    choice('a4-satz', 'Welcher Satz passt in einen Bericht?', [
      ['a', 'Lebenszufriedenheit macht zufrieden mit der Demokratie.'],
      ['b', 'Wer mit dem eigenen Leben zufriedener ist, ist im Schnitt etwas zufriedener mit der Demokratie (r = 0,27, gewichtet). Ob das eine das andere bewirkt, zeigt r nicht.'],
      ['c', 'Ein Viertel der Zufriedenheit mit der Demokratie kommt von der Lebenszufriedenheit.'],
    ], 'b',
    'Genau: Richtung, Stärke, Gewicht, und keine ⟪Ursache|kausalitaet⟫ behauptet.',
    'r misst einen Zusammenhang, keine Ursache, und ist kein Prozentanteil.',
    { short: 'Bericht' }),
  ],
};

/** Pflichtaufgaben: Aufgabe 1 bis 3. */
export const REQUIRED: Question[] = [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3];

/** „Kurz überlegen“ in den Grundlagen. */
export const THINK: Record<'g1b' | 'g2a' | 'g2c' | 'g3b' | 'g3c' | 'g4a' | 'g4b' | 'g4c', Question> = {
  g1b: number('g1b', 'Angenommen, eine Umfrage hätte 50 von 100 Befragten im Osten, in der Bevölkerung wären es 17 von 100. Welches Gewicht bekäme dann eine Person aus dem Osten?', 0.34,
    'Stimmt: 17 geteilt durch 50 ergibt 0,34. Je stärker ein Teil der Bevölkerung in der Stichprobe überrepräsentiert ist, desto kleiner sein Gewicht.', 'Teile den Anteil in Deutschland (17) durch den Anteil in der Umfrage (50).',
    { tolerance: 0.01, short: 'Gewicht im Osten', help: 'Anteil in Deutschland geteilt durch Anteil in der Stichprobe. Eine Kommazahl reicht, zum Beispiel 0,75.' }),
  g2a: number('g2a', 'Wie viele Befragte aus dem Osten ohne Konfession würdest du erwarten, wenn Region und Konfession nichts miteinander zu tun hätten?', 8.8,
    'Stimmt: 20 × 44 / 100 = 8,8. Beobachtet sind 16, fast doppelt so viele.', 'Ohne Zusammenhang hätte der Osten denselben Anteil wie alle: 44 % von 20 Befragten.',
    { tolerance: 0.05, short: 'erwartet', help: 'Zeilensumme Ost mal Spaltensumme „keine“ geteilt durch alle 100.' }),
  g2c: choice('g2c', 'Phi für Konfession und Region ist 0,33. Wie stark ist der Zusammenhang nach der Faustregel?', STRENGTH, 'mittel',
    'Ja: 0,33 liegt knapp über 0,3, also mittel.', 'Schau aufs Lineal der Faustregel nach Cohen: Ab 0,3 beginnt „mittel“, ab 0,5 „stark“.', { short: 'Stärke' }),
  g3b: number('g3b', 'In einer Tabelle gibt es 30 Gleichlauf-Paare (konkordant) und 10 Gegenlauf-Paare (diskordant), dazu 20 Paare mit Gleichstand (Bindung). Wie groß ist Gamma?', 0.5,
    'Stimmt: (30 − 10) / (30 + 10) = 0,5. Die 20 Gleichstände spielen für Gamma keine Rolle; Tau-b wäre kleiner.', 'Die Paare mit Gleichstand (Bindung) gehören bei Gamma nicht in den Nenner: (30 − 10) / (30 + 10).',
    { tolerance: 0.01, short: 'Gamma', help: 'Gleichlauf-Paare minus Gegenlauf-Paare, geteilt durch beide zusammen.' }),
  g3c: choice('g3c', 'Gamma für Schicht und Gesundheit ist −0,36, mit der Gesundheit wie im Datensatz (1 = sehr gut, 5 = schlecht). Was heißt das?', [
    ['a', 'Je höher die Schicht, desto besser die Gesundheit.'],
    ['b', 'Je höher die Schicht, desto schlechter die Gesundheit.'],
    ['c', 'Es gibt keinen Zusammenhang, weil das Vorzeichen negativ ist.'],
  ], 'a', 'Genau: Ein höherer Schichtcode geht mit kleineren Gesundheitscodes zusammen, und klein heißt hier gut.',
  'Lies die Codes: Bei der Gesundheit heißt ein kleinerer Code „besser“. Negativ heißt: höhere Schicht, kleinerer Code.', { short: 'Vorzeichen' }),
  g4a: choice('g4a', 'Person B (29 Jahre) braucht statt 50 Minuten 1.500, weil der Fragebogen einen Tag herumlag. Was passiert mit r?', [
    ['steigt', 'r steigt.'], ['sinkt', 'r sinkt stark, kann sogar negativ werden.'], ['gleich', 'r bleibt fast gleich.'],
  ], 'sinkt', 'Genau: Ein einziger Punkt weit draußen im Minus-Feld bringt ein riesiges negatives Produkt mit. r fällt auf −0,38.',
  'Probier es mit dem Schalter aus: B liegt dann weit oben links, im Minus-Feld.', { short: 'Ausreißer' }),
  g4b: choice('g4b', 'Mit allen Fällen: r = 0,003, ρ = 0,24. Welche Zahl beschreibt den Zusammenhang besser?', [
    ['r', 'r, weil es die genauen Minuten nutzt.'], ['rho', 'ρ, weil einzelne Fälle mit Zehntausenden Minuten r verzerren.'], ['beide', 'Beide gleich gut.'],
  ], 'rho', 'Ja: Ränge stört es nicht, wie weit ein Ausreißer draußen liegt. Ohne Ausreißer liegt auch r bei 0,25.',
  'Denk an Person B im Punkte-Labor: Ein Punkt weit draußen bestimmt r. Was ändert sich bei Rängen?', { short: 'r oder ρ' }),
  g4c: choice('g4c', 'Was erwartest du: Wird der Unterschied zwischen Nutzern und Nicht-Nutzern innerhalb gleich alter Menschen größer oder kleiner?', [
    ['groesser', 'größer'], ['kleiner', 'kleiner'], ['gleich', 'gleich'],
  ], 'kleiner', 'Ja: Er schrumpft von 35 auf 15 bis 19 Prozentpunkte. Das Alter erklärt einen Teil.',
  'Schalte auf „60 bis 74“ und „75 und älter“ und vergleiche die Abstände mit „alle“.', { short: 'Drittvariable' }),
};

/* ---------- Überblick: Maß zuordnen ---------- */

export const MEASURE_OPTIONS = ['Cramér-V', 'Phi', 'Tau-b', 'Pearson-r', 'Spearman-ρ'];
/** Ü1: je Paar ein Maß (answer = Index in MEASURE_OPTIONS). */
export const ASSIGN: { id: string; pair: string; answer: number; right: string; wrong: string }[] = [
  { id: 'u1', pair: 'Familienstand und Wahlabsicht', answer: 0, right: 'Beide nominal, mehr als zwei Kategorien.', wrong: 'Hat der Familienstand eine Reihenfolge?' },
  { id: 'u2', pair: 'Geschlecht (Mann, Frau) und Gewerkschaftsmitglied (ja, nein)', answer: 1, right: 'Zwei mal zwei Kategorien: Phi (dem Betrag nach gleich Cramér-V).', wrong: 'Zähl die Kategorien: je zwei.' },
  { id: 'u3', pair: 'Politisches Interesse (sehr stark bis überhaupt nicht) und Schulabschluss (ohne bis Hochschulreife)', answer: 2, right: 'Beide geordnet, wenige Ausprägungen. Gamma ginge auch, fällt aber größer aus.', wrong: 'Beide haben eine Reihenfolge, aber keine gleichen Abstände.' },
  { id: 'u4', pair: 'Alter und Arbeitsstunden pro Woche', answer: 3, right: 'Beide metrisch. Vorher das Streudiagramm ansehen.', wrong: 'Jahre und Stunden haben gleiche Abstände.' },
  { id: 'u5', pair: 'Alter und Bearbeitungsdauer, wobei einzelne Fragebögen wochenlang herumlagen', answer: 4, right: 'Ausreißer verzerren r, Ränge nicht.', wrong: 'Denk an Grundlage 4b.' },
];

/* ---------- Erst festlegen ---------- */

const LEVELS4 = ['kein oder sehr schwach (unter 0,1)', 'schwach (0,1 bis 0,3)', 'mittel (0,3 bis 0,5)', 'stark (ab 0,5)'];
/** „Erst festlegen“ vor jeder Aufgabe, mit der Auflösung, die beim Prüfen dazukommt. */
export const PREDICTIONS: Record<'a1' | 'a2' | 'a3' | 'a4', { id: string; prompt: string; options: string[]; resolution: string }> = {
  a1: { id: 'a1-tipp', prompt: 'Was passiert mit dem Anteil der Zufriedenen, wenn du gewichtest?', options: ['Er steigt', 'Er sinkt', 'Er bleibt gleich'], resolution: 'Mit Gewicht steigt der Anteil von 70,7 % auf 73,6 %.' },
  a2: { id: 'a2-tipp', prompt: 'Wie stark ist der Zusammenhang zwischen Wahlabsicht und Zufriedenheit wohl?', options: LEVELS4, resolution: `R ergibt V = ${de(A2.v, 2)}: mittel, knapp unter stark.` },
  a3: { id: 'a3-tipp', prompt: 'Welches Vorzeichen erwartest du? Höhere Codes heißen bei der Zufriedenheit „zufriedener“ (nach dem Umpolen) und bei der Wirtschaftslage „schlechter“.', options: ['positiv', 'negativ', 'etwa 0'], resolution: 'Gamma ist −0,54: negativ.' },
  a4: { id: 'a4-tipp', prompt: 'Wie stark hängen Lebenszufriedenheit und Zufriedenheit mit der Demokratie zusammen?', options: LEVELS4, resolution: 'r = 0,265: schwach.' },
};

/* ---------- Hilfe in drei Stufen ---------- */

/** Stufe 1 Denkanstoß, Stufe 2 Wo schaue ich?, Stufe 3 Lösung; Code in `Backticks`. */
export const HINTS: Record<'a1' | 'a2' | 'a3' | 'a4', [string, string, string]> = {
  a1: [
    'Cum. % zählt von oben nach unten zusammen. In Zeile 3 stehen alle, die 1, 2 oder 3 angegeben haben. Mit Gewicht zählt eine Person aus dem Westen 1,22-fach, eine aus dem Osten 0,53-fach.',
    'Schritt 1 gibt zwei Tabellen untereinander: erst ohne Gewicht, dann mit der Überschrift „Weighted Frequency Analysis Results“. Für Ost und West nimmst du Schritt 2, einmal mit 2 und einmal mit 1 in beiden markierten Stellen.',
    'Ohne Gewicht sind 70,73 % mindestens etwas zufrieden, mit Gewicht 73,58 %. Im Osten sind es 58,45 % (mit Gewicht 58,56 %), im Westen 76,64 % (mit Gewicht 76,63 %). Ohne Gewicht stammt knapp ein Drittel der gültigen Antworten aus dem Osten (32,5 %), mit Gewicht etwa ein Sechstel (16,9 %). Darum rückt die Zahl für Deutschland näher an den Westen: 0,831 × 76,63 + 0,169 × 58,56 = 73,6 %. Für einen Bericht über Deutschland gilt: 73,6 % sind mindestens etwas zufrieden (ALLBUS 2023, gewichtet).',
  ],
  a2: [
    'Lies die Antworten der Wahlabsicht: Lassen sie sich in eine sinnvolle Reihenfolge bringen? Davon hängt ab, welches Maß passt. Wo die Unterschiede zwischen den Parteien liegen, steht in der Kreuztabelle.',
    'Die Prozente für die Grünen und die AfD stehen in Schritt 2, jeweils in der Zeile „row %“ unter dem Parteinamen, in der Spalte zufrieden. V steht in Schritt 3 hinter `V =`.',
    'Die Wahlabsicht ist nominal, also Cramér-V. Mindestens etwas zufrieden sind (gewichtet): Grüne 92,9 %, SPD 87,2 %, FDP 80,7 %, CDU-CSU 79,5 %, Linke 61,6 %, andere Partei 51,6 %, würde nicht wählen 50,7 %, AfD 22,8 %; alle zusammen 74,8 % (mehr als die 73,6 % aus Aufgabe 1, weil hier nur Befragte mit gültiger Wahlabsicht zählen). Cramér-V = 0,478, nach der Faustregel ein mittlerer Zusammenhang, knapp unter stark. V hat keine Richtung; dass die Zufriedenheit bei Grünen- und SPD-Wählenden hoch und bei AfD-Wählenden niedrig ist, liest du an den Zeilenprozenten ab.',
  ],
  a3: [
    'Für das Maß fragst du bei beiden Variablen nach Reihenfolge und Abständen; das niedrigere Skalenniveau entscheidet. Für die Richtung brauchst du die Codes beider Variablen: Was heißt bei `zufriedenheit` ein höherer Code, was bei `ep01`? Für die Stärke zählt nur der Betrag.',
    'Die Wörter zu den Codes beider Variablen stehen in der Einleitung und in der Kontrolle von Schritt 1. Beide Zahlen findest du in der Ausgabe von Schritt 3: die erste hinter `gamma =`, die zweite hinter `tau =`.',
    'Beide Merkmale sind ordinal (Reihenfolge, aber keine sicher gleichen Abstände), also Gamma und Tau-b. Gamma = −0,544 (gewichtet; ohne Gewicht −0,553), Tau-b = −0,393 (ohne Gewicht). Negativ: Wer die Wirtschaftslage schlechter einschätzt, ist eher unzufriedener mit der Demokratie. Nach Tau-b ein mittlerer Zusammenhang. Gamma ist größer, weil es die vielen Paare mit ⟪Bindung⟫ (gleichauf bei einem Merkmal) weglässt. Zum Ansehen (gewichtet): Mindestens etwas zufrieden sind 95,7 % derer, die die Lage „sehr gut“ finden, 90,1 % bei „gut“, 76,9 % bei „teils/teils“, 45,6 % bei „schlecht“ und 14,0 % bei „sehr schlecht“.',
  ],
  a4: [
    'r und ρ stehen hinter `r =` und `rho =`. Für die Drittvariable rechnest du dasselbe Maß in jeder ihrer Kategorien und vergleichst mit dem Gesamtwert.',
    'Gesamtwerte in Schritt 2; West und Ost in Schritt 3, einmal mit 1 und einmal mit 2 an der markierten Stelle.',
    'r = 0,265 (gewichtet), ρ = 0,268: ein schwacher positiver Zusammenhang. Im Westen r = 0,267, im Osten 0,239; der Landesteil erklärt den Zusammenhang nicht. Satz: Wer mit dem eigenen Leben zufriedener ist, ist im Schnitt etwas zufriedener mit der Demokratie; eine Ursache zeigt r nicht.',
  ],
};

/* ---------- Hilfe bei R-Fehlermeldungen ---------- */

/** Text mit Code-Stücken und Links, ohne JSX. */
export type Rich = (string | { code: string } | { href: string; text: string })[];
export const ERROR_HELP_TITLE = 'Hilfe: R meldet einen Fehler';
export const ERROR_HELP_CAPTION = 'Was R sagt, was passiert ist und was du tust (Wortlaut englisch; in deutscher R-Version ähnlich)';
export const ERROR_HELP: { says: Rich; why: Rich; helps: Rich }[] = [
  { says: [{ code: 'Unknown argument `weight` of `frequency()`. Did you mean `weights` instead of `weight`?' }], why: ['Das s fehlt.'], helps: [{ code: 'weights = wghtpew' }, ' schreiben, mit s.'] },
  { says: [{ code: 'Weights variable `wghtpwe` not found in data.' }], why: ['Tippfehler im Namen des Gewichts.'], helps: ['Genau ', { code: 'wghtpew' }, ' schreiben: w, g, h, t, p, e, w.'] },
  { says: [{ code: "Can't select columns that don't exist. ✖ Column `zufriedenheit` doesn't exist." }], why: ['Die neue Variable gibt es noch nicht: Der Block mit ', { code: 'mutate()' }, ' wurde nicht ausgeführt (oder der Name ist anders geschrieben).'], helps: ['Erst den Block mit ', { code: 'mutate()' }, ' ausführen, dann das Maß. In RStudio nach einem Neustart auch den ', { href: '#r1', text: 'Startblock' }, '.'] },
  { says: [{ code: 'unexpected symbol' }, ' (deutsch: ', { code: 'unerwartetes Symbol' }, ')'], why: ['Zwischen den zwei Variablen fehlt ein Komma, z. B. ', { code: 'kendall_tau(hs01 id02)' }, '.'], helps: ['Komma setzen: ', { code: 'kendall_tau(hs01, id02)' }, '.'] },
  { says: [{ code: 'could not find function "cramers_v"' }, ' (deutsch: ', { code: 'konnte Funktion "cramers_v" nicht finden' }, ')'], why: ['mariposa ist nicht geladen.'], helps: [{ href: '#r1', text: 'Startblock' }, ' ausführen (', { code: 'library(mariposa)' }, ').'] },
  { says: ['Warnung in Rot: ', { code: '2 cells (6.7%) has expected count < 5. Chi-squared approximation may be unreliable.' }], why: ['Kein Fehler: ein Hinweis zum χ²-Test bei ', { code: 'chi_square()' }, ', ', { code: 'cramers_v()' }, ' und ', { code: 'phi()' }, ', weil einige Zellen der Tabelle sehr klein sind.'], helps: ['Nichts; die Zahl darüber gilt.'] },
  { says: ['Warnung in Rot: ', { code: 'The weights have no effect: all weights of `wghtpew` round to 1.' }], why: ['Kein Fehler: ', { code: 'kendall_tau()' }, ' und ', { code: 'spearman_rho()' }, ' runden jedes Gewicht auf eine ganze Zahl, im ALLBUS überall auf 1. Gerechnet ist darum ohne Gewicht.'], helps: ['Nichts; die Zahl gilt. Ohne ', { code: 'weights = wghtpew' }, ' kommt dieselbe Zahl ohne Warnung.'] },
  { says: ['Kein Fehler, aber eine andere Zahl als erwartet (z. B. −0,553 statt −0,544)'], why: [{ code: 'weights = wghtpew' }, ' fehlt.'], helps: ['Gewicht in die Klammer setzen.'] },
  { says: ['Kein Fehler, aber das Vorzeichen ist umgekehrt (z. B. 0,544 statt −0,544)'], why: [{ code: 'ps03' }, ' statt ', { code: 'zufriedenheit' }, ' verwendet, also nicht umgepolt.'], helps: ['Den Block mit ', { code: 'rec(ps03, rules = "rev")' }, ' ausführen und ', { code: 'zufriedenheit' }, ' einsetzen.'] },
];

/* ---------- Prüf dich selbst ---------- */

export const SELF_TEST: { question: string; options: string[]; answer: number; why: string }[] = [
  { question: 'Ein Bericht über ganz Deutschland nennt den Anteil ohne Gewicht. Was ist das Problem?', options: ['Der Osten zählt fast doppelt so stark, wie er in Deutschland vertreten ist.', 'Ohne Gewicht fehlen Befragte.', 'Ohne Gewicht sind die Prozente falsch gerechnet.'], answer: 0, why: 'Der ALLBUS befragt den Osten absichtlich stärker (disproportionale Stichprobe). Gerechnet ist richtig, aber die Zahl beschreibt die Befragten, nicht Deutschland.' },
  { question: 'Du vergleichst nur den Osten mit dem Westen. Ändert das Gewicht die Prozente in den Landesteilen?', options: ['Kaum, weil innerhalb eines Landesteils alle fast dasselbe Gewicht haben.', 'Ja, stark.', 'Nur im Westen.'], answer: 0, why: 'Im Osten 58,45 % ohne, 58,56 % mit Gewicht. Das Gewicht wirkt erst, wenn West und Ost zusammengezählt werden.' },
  { question: 'Konfession (evangelisch, katholisch, andere, keine) und Wahlabsicht: Welches Maß passt?', options: ['Gamma', 'Cramér-V', 'Pearson-r'], answer: 1, why: 'Beide nominal. Gamma bräuchte eine sinnvolle Reihenfolge; die Konfessionen haben keine.' },
  { question: 'Zwischen Bildung (höher = höherer Abschluss) und einer Einstellung kommt Tau-b = −0,32 heraus. Was stimmt?', options: ['Schwach, weil negativ.', 'Mittel; höhere Bildung geht mit niedrigeren Codes der Einstellung einher.', 'Kein Zusammenhang.'], answer: 1, why: 'Der Betrag 0,32 zeigt die Stärke (mittel), das Minus die Richtung. Was ein niedrigerer Code bei der Einstellung heißt, steht im Codebuch.' },
  { question: 'Zwischen zwei metrischen Variablen kommt r = 0,02 heraus. Was schließt du?', options: ['Es gibt sicher keinen Zusammenhang.', 'Es gibt keinen linearen Zusammenhang; Streudiagramm und Spearman-ρ prüfen.', 'Die Variablen sind falsch kodiert.'], answer: 1, why: 'r sieht nur lineare Zusammenhänge und reagiert stark auf Ausreißer. Beim Alter und der Bearbeitungsdauer war r = 0,003, ρ aber 0,24.' },
];

/* ---------- Skript zum Mitnehmen ---------- */

export const SCRIPT_FILE = 'sitzung6.R';
/** Reihenfolge der Vorlagen im Skript; Kommentare hinter einer Vorlage stehen in SCRIPT_NOTES. */
export const SCRIPT_PARTS = ['start', 'lesen_gewicht', 'lesen_mass', 'a1a', 'a1b', 'a2b', 'a2c', 'a3a', 'a3b', 'a4a', 'a4b', 'a4c'];
export const SCRIPT_IDEAS = ['frei_a1', 'frei_a2', 'frei_a3', 'frei_a4'];
const SCRIPT_NOTES: Record<string, string> = {
  a1b: '# Für den Westen: in beiden filter()-Zeilen 2 durch 1 ersetzen\n',
  a2b: '# zufrieden hat jetzt zwei Kategorien: 1 zufrieden, 0 unzufrieden\n',
  a4c: '# Für den Osten: 1 durch 2 ersetzen\n',
};
const scriptCode = (k: string) => parseMarks(TEMPLATES[k].code).code.replace(/\n+$/, '');
/** Skript sitzung6.R: alle Vorlagen, Marken stehen mit ihrem Beispielwert; die Probier-Vorschläge am Ende. */
export const SCRIPT = '# Sitzung 6: Gewichtung und Zusammenhang\n# Statistikatlas, Methoden Ib, ALLBUS 2023 (ZA8831 v1.3.0)\n# Markierte Stellen aus dem Atlas stehen hier mit ihrem Beispielwert.\n\n'
  + SCRIPT_PARTS.map(k => `# ---- ${TEMPLATES[k].title} ----\n${scriptCode(k)}\n${SCRIPT_NOTES[k] ?? ''}`).join('\n')
  + '\n# ---- Ideen zum Weiterdenken ----\n'
  + SCRIPT_IDEAS.map(k => `${scriptCode(k)}\n`).join('\n');

/* ---------- Textfassungen der Bilder ---------- */

export const ALT = {
  stichprobe: 'Zwei Felder aus je 100 Kästchen, ein Kästchen je Person. ALLBUS (Stichprobe): 68 West, 32 Ost (genau 67,99 % und 32,01 %, also 3.567 und 1.679 Befragte). Deutschland (Grundgesamtheit): 83 West, 17 Ost (83,16 % und 16,84 %, so verteilt das Gewicht die Befragten).',
  mischpult: 'Je größer der Anteil der Befragten aus dem Osten, desto näher rückt der Gesamtanteil an den Anteil im Osten von 77,5 %. Bei 32,0 % Ost-Anteil (ALLBUS ohne Gewicht) sind es 47,7 %, bei 16,8 % (mit Gewicht) 41,0 %. Ganz ohne Osten wären es 33,7 %, nur mit Osten 77,5 %.',
  cumLesen: 'Beispieltabelle mit vier Codes. Valid %: 10, 30, 40, 20. Cum. %: 10, 40, 80, 100. Die 40 in Zeile 2 ist die Summe aus 10 und 30: alle, die Code 1 oder 2 angegeben haben.',
  lineal: 'Faustregel nach Cohen für die Stärke: unter 0,1 kein oder sehr schwacher Zusammenhang, ab 0,1 schwach, ab 0,3 mittel, ab 0,5 stark. Konfession und Region: Phi 0,33, also mittel.',
  vorzeichen: 'Zwei senkrechte Pfeile. Links zufriedenheit: unten 1 sehr unzufrieden, oben 6 sehr zufrieden. Rechts ep01: unten 1 sehr gut, oben 5 sehr schlecht. Positiv: beide Pfeile gehen zusammen nach oben, also: je schlechter die Lage eingeschätzt wird, desto zufriedener. Negativ: wenn der eine nach oben geht, geht der andere nach unten, also: je schlechter die Lage eingeschätzt wird, desto unzufriedener.',
  ausreisser: 'Zahlenstrahl von −1 bis +1. r, alle Fälle: 0,003. ρ, alle Fälle: 0,24. r, bis 180 Minuten: 0,25. ρ, bis 180 Minuten: 0,27. Mit Ausreißern zeigt r fast nichts, ρ einen schwachen Zusammenhang. Ohne die Ausreißer sind beide ähnlich.',
  fuenf: 'Zahlenstrahl von −1 bis +1 mit fünf Maßen für Zufriedenheit (umgepolt) und Wirtschaftslage, gewichtet (Tau-b und Spearman-ρ ohne Gewicht): Cramér-V 0,28; Tau-b −0,39; Spearman-ρ −0,45; Pearson-r −0,46; Gamma −0,54. Für dieselben Daten liefern die Maße verschiedene Zahlen, weil sie Verschiedenes messen.',
  punktwolke: 'Streudiagramm, x-Achse Lebenszufriedenheit 0 bis 10, y-Achse Zufriedenheit mit der Demokratie 1 bis 6. Die meisten Punkte liegen rechts oben (Lebenszufriedenheit 7 bis 9, Demokratie 4 bis 5). Links stehen wenige Punkte, sie streuen über alle Werte. Die Wolke steigt nach rechts nur leicht an.',
};

/* ---------- Lernpfad, Kursplan (26.11.2026, Plan §3.8): Kern A1 bis A3, Übungen 1 bis 5 ----------
   Kern im Reiter „Aufgaben“: A1 Gewichtung (a1), A2 Chi-Quadrat und Cramér-V (a2), A3 Streudiagramm und Pearson-r (Aufgaben-Id a4).
   Übungen: 1 Gamma und Tau-b (a3), 2 Spearman und Drittvariable (u2), 3 Welches Maß? (u3), 4 Landesteile (u4), 5 Parteien (u5).
   Die Atlas-Seite nutzt diese Exporte nicht. Zahlen geprüft in content.test.ts und sitzung06-zahlen.R. */

/** Fragen, die der Lernpfad im Kern zeigt (Nachbesserung: 6 Fragen); die übrigen stehen in den Übungen oder nur auf der Atlas-Seite (a1-ungewichtet, a4-staerke). */
export const KERN_FRAGEN = {
  a1: ['a1-gewichtet', 'a1-warum'],
  a2: ['a2-v', 'a2-staerke', 'a2-sig'],
  a4: ['a4-r'],
};

/** „Erst festlegen“ in Übung 2 und 5 (Aufgaben-Abgleich 28.11.2026): Die alten Aufgaben 2 und 4 begannen mit einer Festlegung (a2-p, a4-p);
 *  die neuen Schritte heißen u5-p und u2-p (eigene Ids, weil ein alter Haken zur alten Festlegung gehört).
 *  Ihr Gegenstand, die Stärke von V und r, steht heute im Kern; vorher festlegen lässt sich darum nur noch, was erst die Übung zeigt:
 *  r in West und Ost (Übung 2) und die Partei mit den wenigsten Zufriedenen (Übung 5). Die Auflösung erscheint, wenn alle Fragen der Übung richtig sind. */
export const FESTLEGUNG_LERNPFAD: Record<'u2' | 'u5', { id: string; prompt: string; options: string[]; resolution: string }> = {
  u2: { id: 'u2-tipp', prompt: 'Was wird wohl aus dem Zusammenhang zwischen Lebenszufriedenheit und Zufriedenheit mit der Demokratie, wenn du West und Ost getrennt rechnest?', options: ['Er bleibt in beiden etwa gleich stark', 'Er wird in einem Landesteil deutlich schwächer', 'Er kehrt sich in einem Landesteil um'], resolution: 'Er bleibt: In West und Ost ist r etwa so groß wie für alle zusammen. Der Landesteil erklärt den Zusammenhang nicht.' },
  u5: { id: 'u5-tipp', prompt: 'Bei welcher Partei sind wohl die wenigsten ihrer Wählerinnen und Wähler mindestens etwas zufrieden mit der Demokratie?', options: ['Grüne', 'SPD', 'CDU-CSU', 'Linke', 'AfD'], resolution: 'Am wenigsten zufrieden sind die, die die AfD wählen würden, am zufriedensten die, die die Grünen wählen würden.' },
};

/** Neue Fragen nur im Lernpfad (Kern A2: p deuten; seit 29.11.2026 ohne die Option „Der Zusammenhang ist stark“, weil Teil 3 und 8
 *  von Schritt 1 sagen, dass p keine Stärke misst; dafür „Chi-Quadrat ist kleiner als 0,001“) und Fragen mit eigenem Wortlaut und eigener Antwortart im Lernpfad (Übung 2:
 *  a4-rho fragt nicht mehr nach der Zahl, die seit 27.11.2026 schon in der Kern-Vorlage a4d steht, sondern nach ihrer Deutung;
 *  Gegenlesung Nr. 5, Id bleibt). Die Atlas-Seite fragt weiter mit QUESTIONS.a4 nach der Zahl. */
export const FRAGEN_KURSPLAN: Record<'a2' | 'u2', Question[]> = {
  a2: [
    choice('a2-sig', 'In der Zeile steht hinter Chi-Quadrat „p < 0.001“. Was heißt das?', [
      ['a', 'In einer Welt ohne Zusammenhang käme ein mindestens so großer Abstand von den erwarteten Häufigkeiten in weniger als 1 von 1.000 Stichproben vor.'],
      ['b', 'Mit über 99,9 % Wahrscheinlichkeit gibt es einen Zusammenhang.'],
      ['c', 'Chi-Quadrat ist kleiner als 0,001.'],
    ], 'a',
    'Genau: p rechnet in der Welt ohne Zusammenhang, der ⟪Nullhypothese⟫ aus Sitzung 5. Ein so großer Abstand wäre dort sehr selten. Wie stark der Zusammenhang ist, sagt nicht p, sondern V.',
    'Denk an das Zählen in Sitzung 5: In welcher Welt rechnet p, und was zählt es dort?',
    { short: 'p deuten', wrongByOption: {
      b: 'p ist nicht die Wahrscheinlichkeit, dass es einen Zusammenhang gibt. p rechnet in der Welt ohne Zusammenhang: Wie oft käme dort ein so großer Abstand vor?',
      c: 'Chi-Quadrat steht vorn in der Zeile, hinter `chi2(7) =`. p ist eine eigene Zahl: Sie rechnet in der Welt ohne Zusammenhang und sagt, wie oft dort ein mindestens so großer Abstand vorkäme.',
    } }),
  ],
  u2: [
    choice('a4-rho', 'Spearman-ρ und Pearson-r liegen in Schritt 2 fast gleich. Was heißt das?', [
      ['a', 'Ausreißer und ungleiche Abstände verzerren r hier kaum.'],
      ['b', 'Der Zusammenhang ist stark.'],
      ['c', 'ρ ist gewichtet gerechnet.'],
    ], 'a',
    'Genau: ρ nutzt nur die Reihenfolge der Antworten, r auch ihre Abstände. Liegen beide fast gleich, ändern ⟪Ausreißer⟫ und ungleiche Abstände an r hier wenig.',
    'Denk daran, was ρ anders macht als r: Es ersetzt jede Antwort durch ihren Rang. Wann lägen die beiden weit auseinander?',
    { short: 'r und ρ', wrongByOption: {
      b: 'Wie stark ein Zusammenhang ist, sagt der Betrag, gelegt auf die Faustregel nach Cohen. Dass r und ρ fast gleich sind, sagt etwas anderes: Was macht ρ anders als r?',
      c: 'Die Vorlage rechnet ρ ohne Gewicht und r mit Gewicht. Dass beide fast gleich sind, liegt nicht am Gewicht.',
    } }),
  ],
};

/** Vorlagen nur im Lernpfad (die Engine nimmt sie zu TEMPLATES dazu); wörtlich in sitzung06.md und sitzung06-zahlen.R.
 *  Seit 27.11.2026 (Funktionen im Kern): a2d mit cramers_v() als zweitem Weg zu V, a4d mit dem Streudiagramm (ggplot, geom_jitter)
 *  und nach pearson_cor() Spearman-ρ, Tau-b und Gamma zum Vergleich (bis zur Gegenlesung Nr. 4 eine eigene Vorlage a4o). */
export const TEMPLATES_KURSPLAN: Record<string, Template> = {
  a2d: { title: 'Chi-Quadrat, p und Cramér-V, gewichtet', code: `# Zufriedenheit in zwei Gruppen (1 bis 3 zufrieden, 4 bis 6 unzufrieden)
allbus <- allbus %>%
  mutate(
    zufrieden = rec(ps03, rules = "1:3=1 [zufrieden]; 4:6=0 [unzufrieden]; else=NA")
  )

# Chi-Quadrat, p und Cramér-V für Wahlabsicht und Zufriedenheit, gewichtet
allbus %>%
  chi_square(pv01, zufrieden, weights = wghtpew)

# Ein zweiter Weg zu V: Cramér-V allein, gewichtet
allbus %>%
  cramers_v(pv01, zufrieden, weights = wghtpew)` },
  a4d: { title: 'Streudiagramm, Pearson-r und drei Maße zum Vergleich', code: `# Zufriedenheit umpolen: höher heißt jetzt zufriedener
allbus <- allbus %>%
  mutate(
    zufriedenheit = rec(ps03, rules = "rev")
  )

# Erst das Bild: das Streudiagramm der echten Befragten (ohne Gewicht)
allbus %>%
  drop_na(ls01, zufriedenheit) %>%
  ggplot(aes(x = ls01, y = zufriedenheit)) +
  geom_jitter(alpha = 0.2)

# Pearson r für Zufriedenheit und Lebenszufriedenheit, gewichtet
allbus %>%
  pearson_cor(zufriedenheit, ls01, weights = wghtpew)

# Zum Vergleich drei Maße, die nur die Reihenfolge der Antworten nutzen
# Spearman rho (rechnet hier ohne Gewicht)
allbus %>%
  spearman_rho(zufriedenheit, ls01)

# Tau-b (rechnet hier ohne Gewicht)
allbus %>%
  kendall_tau(zufriedenheit, ls01)

# Gamma, gewichtet
allbus %>%
  goodman_gamma(zufriedenheit, ls01, weights = wghtpew)` },
};

/**
 * Kern A1 „Die Stichprobe zurechtrücken“: Anteil des Ostens unter den Befragten und in Deutschland (EASTWEST, in %),
 * das Gewicht einer Person aus dem Osten (Regler mit Toleranz) und ein Beispiel mit runden Zahlen für Teil 2
 * (Zufriedene in Ost und West; Gesamtanteil ohne und mit Gewicht, eine Stelle).
 */
export const ANFASSEN_GEWICHT = {
  ostStichprobe: EASTWEST.east.pct, ostDeutschland: EASTWEST.east.wPct,
  gewichtOst: 0.526, gewichtWest: 1.223,
  regler: { von: 0.1, bis: 1.5, schritt: 0.01, start: 1 }, toleranz: 0.04,
  beispiel: { ost: 40, west: 60, ohne: 53.6, mit: 56.6 },
};

/**
 * Kern A2 „Wie weit weg von ‚kein Zusammenhang‘?“: konstruierte Tabelle mit 100 Befragten (Region × Konfession), Tabelle A.
 * Teil 1: Anteil „keine“ ohne Zusammenhang (43 %); Teil 2: größter Abstand in der Spalte „keine“ (± 8,4), Chi-Quadrat 18,95.
 * Teile 3 bis 8 seit 29.11.2026 nach dem gebilligten Prototyp „Von Chi-Quadrat zu Cramér-V“
 * (docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/prototyp/k06-cramer-v.html, Teil 4 = Variante A):
 *  - Teil 3: Tabelle B mit 2.000 Befragten (χ² 45,15) neben A; A mit 10- und 20-mal so vielen Befragten (gleiche Anteile).
 *  - Teil 4 und 5: Chi-Quadrat so groß wie möglich, erst zwei Gruppen (Start Tabelle A, Höchstwert n = 100), dann drei (200 = 2 × n).
 *  - Teil 6: Cramér-V = √(χ² ÷ (n × (k − 1))) für A (0,435) zum Einsetzen, A auf dem Lineal der Faustregel.
 *  - Übung 7 (bis 29.11.2026 Teil 7 und 8): dieselbe Formel für B (0,150), dann B nach der Faustregel einordnen (schwach).
 * Alle Zahlen geprüft in content.test.ts und sitzung06-zahlen.R. Der frühere Teil 3 („Antworten tauschen“) ist entfallen.
 */
export const ANFASSEN_ABSTAND = {
  zeilen: ['West', 'Ost'], spalten: ['evangelisch', 'katholisch', 'keine'],
  beobachtet: [[26, 28, 26], [3, 0, 17]],
  anteilKeine: 43, toleranz: 2,
  chi2: 18.95, v: 0.435,
  /** Teil 3: zweite Umfrage, gleiche Zeilen und Spalten. */
  tabelleB: [[560, 520, 520], [90, 110, 200]],
  chi2B: 45.15, vB: 0.150,
  /** Teil 3, „Probier es aus“: Tabelle A mit so vielen Befragten, gleiche Anteile; Chi-Quadrat auf zwei Stellen. */
  mal: [{ faktor: 1, chi2: 18.95 }, { faktor: 10, chi2: 189.45 }, { faktor: 20, chi2: 378.91 }],
  /** Teil 3: Zeilenprozente „keine“ (West, Ost) und ihr Abstand in Prozentpunkten. */
  keineA: [32.5, 85], keineB: [32.5, 50], abstandA: 52.5, abstandB: 17.5,
  /** Teil 4 (zwei Gruppen) und Teil 5 (drei Gruppen): Regler je Gruppe für evangelisch und katholisch, „keine“ ist der Rest. */
  hoechst: {
    zwei: { zeilen: ['West', 'Ost'], summen: [80, 20], start: [[26, 28, 26], [3, 0, 17]], extrem: [[40, 40, 0], [0, 0, 20]], chi2: 100 },
    drei: { zeilen: ['Nord', 'Süd', 'Ost'], summen: [30, 30, 40], start: [[10, 10, 10], [10, 10, 10], [13, 13, 14]], extrem: [[30, 0, 0], [0, 30, 0], [0, 0, 40]], chi2: 200 },
    /** Richtig ab diesem Chi-Quadrat (Höchstwert minus Rundung). Über `mehrAls` heißt es in Teil 5 „schon über 100“. */
    zweiAb: 99.95, dreiAb: 199.95, mehrAls: 100.5,
  },
  /** Teil 6 (A) und Übung 7 (B): die Plätze der Formel (χ², n, k) und der Rechenweg (Anteil am größtmöglichen Chi-Quadrat, V gerundet). */
  formel: {
    a: { chi2: 18.95, n: 100, k: 2, anteil: 0.1895, v: 0.44 },
    b: { chi2: 45.15, n: 2000, k: 2, anteil: 0.0226, v: 0.15 },
  },
};

/** Teil 3 „Warum reicht Chi-Quadrat nicht?“: Auswahl mit Rückmeldung je falscher Wahl (Lecktest in content.test.ts). */
export const ANFASSEN_STAERKER = {
  frage: 'In welcher Tabelle hängen Region und Konfession stärker zusammen?',
  optionen: [
    ['b', 'In Tabelle B: Ihr Chi-Quadrat ist mehr als doppelt so groß.'],
    ['a', 'In Tabelle A: Ost und West unterscheiden sich dort viel stärker.'],
    ['gleich', 'Gleich stark: In beiden ist p kleiner als 0,001.'],
  ] as [string, string][],
  richtig: 'a',
  falsch: {
    b: 'Vergleich nicht die Chi-Quadrat-Werte, sondern die lila Zeilenprozente in der Spalte „keine“: Wie weit liegen Ost und West in A auseinander, wie weit in B?',
    gleich: 'Ein kleines p sagt, dass der Abstand mehr ist, als der Zufall der Auswahl oft schafft. Wie stark der Zusammenhang ist, sagt p nicht. Vergleich die lila Zeilenprozente in der Spalte „keine“.',
  } as Record<string, string>,
};

/** Übung 7, Teil 2 „Wie stark ist der Zusammenhang in Tabelle B?“ (bis 29.11.2026 Teil 8 von A2): Einordnen nach der Faustregel nach Cohen. */
export const ANFASSEN_EINORDNEN = {
  frage: 'Wie stark ist der Zusammenhang in Tabelle B nach der Faustregel?',
  optionen: [
    ['kein', 'kein nennenswerter Zusammenhang (unter 0,1)'], ['schwach', 'schwach'], ['mittel', 'mittel'], ['stark', 'stark'],
  ] as [string, string][],
  richtig: 'schwach',
  falsch: 'Schau, in welchem grauen Band der Punkt für B liegt. Ab 0,1 gilt ein Zusammenhang als schwach, ab 0,3 als mittel.',
};

/** Kern A3, Teil 6 („Was r nicht sieht“): Ab diesem r gilt „deutlich kleiner“ (Ausgang 0,693, eine Person verschoben). */
export const ANFASSEN_WOLKE_KLEINER = 0.5;

/**
 * Kern A3, Teil 2 bis 5 (4.12.2026, angeglichen an die Seminarfolien „Pearson-r in sechs Schritten“, Sitzung 6):
 *  - Teil 2: Abweichungen von F (55 Jahre, 45 Minuten) von den Mittelwerten, als Pfeile: 10 Jahre und 16,625 Minuten (± 1).
 *  - Teil 3: Rechteck von F = Abweichung Alter × Abweichung Minuten = 10 × 16,6 = 166 (Formel zum Einsetzen mit zwei Plätzen).
 *  - Teil 4: alle Rechtecke und Quadrate in einer Tabelle; Rahmen = √(Quadratsumme Alter × Quadratsumme Minuten)
 *    = √(1.908 × 1.057,88) ≈ 1.421 (Formel zum Einsetzen).
 *  - Teil 5: r = Summe der Rechtecke ÷ Rahmen = 984 ÷ 1.421 ≈ 0,69 (erreicht ÷ höchstens möglich).
 * Die Abweichungen der Minuten stehen vom gezeigten Mittelwert 28,4 aus da (genau 28,375). Die Summe der Rechtecke ist damit genau
 * dieselbe (984; die Abweichungen beim Alter summieren sich zu 0), die Quadratsumme der Minuten 1.057,88 (genau 1.057,875). So geht
 * jede Zeile der Tabelle genau auf. `tabelle`: je Person Abweichung Alter, Abweichung Minuten, Rechteck, Quadrat Alter, Quadrat Minuten.
 * `sd` braucht nur die zweite Lesart über z-Werte in Verstehen (SD mit n − 1, die Spalte SD von describe()).
 * Geprüft in content.test.ts und sitzung06-zahlen.R. Die Atlas-Seite nutzt nichts davon.
 */
export const ANFASSEN_PEARSON = {
  person: 'F',
  /** Teil 2: Regler in Jahren (Schritt 1) und Minuten (Schritt 0,1), je −30 bis +30. */
  abweichung: { alter: 10, minuten: 16.625, toleranz: 1, von: -30, bis: 30, schrittAlter: 1, schrittMinuten: 0.1 },
  /** Teil 3: die Zahlen von F zur Auswahl (Tabelle), so wie sie dastehen. Richtig sind die beiden Abweichungen. */
  quellenF: {
    alter: { wert: 55, mittel: 45, abweichung: 10 },
    minuten: { wert: 45, mittel: 28.4, abweichung: 16.6 },
  },
  rechteckF: 166,
  tabelle: {
    A: [-23, -18.4, 423.2, 529, 338.56], B: [-17, 1.6, -27.2, 289, 2.56], C: [-10, -13.4, 134, 100, 179.56], D: [-4, 6.6, -26.4, 16, 43.56],
    E: [3, -8.4, -25.2, 9, 70.56], F: [10, 16.6, 166, 100, 275.56], G: [17, 3.6, 61.2, 289, 12.96], H: [24, 11.6, 278.4, 576, 134.56],
  } as Record<string, [number, number, number, number, number]>,
  /** Summe der Rechtecke (grün minus rot), Quadratsummen, Rahmen (gerundet), r (zwei Stellen). */
  summe: 984, gruen: 1062.8, rot: 78.8, qsAlter: 1908, qsMinuten: 1057.88, rahmen: 1421, n: 8, r: 0.69,
  /** „Ist das viel?“: dieselbe Summe der Rechtecke mit Stunden statt Minuten (984 ÷ 60). */
  stunden: 16.4,
  sd: { alter: 16.50974, minuten: 12.29329 },
};

/**
 * Prüf dich selbst im Lernpfad (Kursplan, Nachbesserung): wie SELF_TEST, aber Frage 2 ohne die Zahlen aus Übung 4 und
 * Frage 4 zum Kern (p gegen V) statt zu Tau-b. Die Atlas-Seite nutzt weiter SELF_TEST.
 */
export const SELF_TEST_LERNPFAD: typeof SELF_TEST = [
  SELF_TEST[0],
  { ...SELF_TEST[1], why: 'Innerhalb eines Landesteils haben alle fast dasselbe Gewicht; das Gewicht wirkt erst, wenn West und Ost zusammengezählt werden.' },
  SELF_TEST[2],
  { question: 'Ein Chi-Quadrat-Test mit 3.000 Befragten meldet p < 0,001 und V = 0,08. Was stimmt?',
    options: ['Der Zusammenhang geht über den Zufall hinaus, ist aber sehr schwach.', 'Der Zusammenhang ist stark, weil p so klein ist.', 'Mit über 99,9 % Wahrscheinlichkeit gibt es einen starken Zusammenhang.'],
    answer: 0,
    why: 'p sagt, wie selten ein so großer Abstand in einer Welt ohne Zusammenhang wäre; bei vielen Befragten wird auch ein schwacher Zusammenhang signifikant. Wie stark, sagt V.' },
  SELF_TEST[4],
];

/* ---------- Lernpfad, Übung 6: Wiederholung „Sitzung 1 bis 6 verknüpfen“ (28.11.2026, .superpowers/sdd/klausurnah/auftrag.md) ----------
   Freiwillige Übung am Ende des Kapitels ohne Lernjournal und ohne ALLBUS-Datei: Kontrollfragen zwischen den Sitzungen, keine Prüfungsaufgaben.
   Je Schritt eine Liste (Schritt-Ids u6-1 bis u6-3). Jede Rückmeldung sagt, in welcher Sitzung das gebaut wurde. Zahlen nur aus früheren
   Kapiteln (Raw % und Valid % der Union aus Sitzung 3, nachgerechnet in sitzung06-zahlen.R) und keine Antwort einer anderen Frage dieses
   Kapitels (Lecktest in content.test.ts über lernpfadSeite). Begriffe nur bis Sitzung 6. */
export const FRAGEN_WIEDERHOLUNG: Record<'u6-1' | 'u6-2' | 'u6-3', Question[]> = {
  'u6-1': [
    choice('u6-mitte', 'Die Zufriedenheit mit der Demokratie (`ps03`) hat sechs Stufen, von „sehr zufrieden“ bis „sehr unzufrieden“. Welche Mitte kannst du angeben, ohne eine zusätzliche Annahme zu machen?', [
      ['b', 'Den Mittelwert: Die Stufen sind als Codes 1 bis 6 gespeichert, also als Zahlen.'],
      ['a', 'Den Median: Er braucht nur die Reihenfolge der Stufen.'],
      ['c', 'Keine: Bei Stufen mit Wörtern gibt es nur den Modus.'],
    ], 'a',
    'Genau. Die sechs Stufen haben eine Reihenfolge, aber niemand weiß, ob zwischen „sehr“ und „ziemlich zufrieden“ gleich viel liegt wie zwischen „etwas zufrieden“ und „etwas unzufrieden“: Sie sind ⟪ordinal⟫. Für den ⟪Median⟫ genügt das. Ein ⟪Mittelwert⟫ setzt gleiche Abstände voraus; genau diese Annahme trifft Pearson-r in Aufgabe 3. Mehr in Sitzung 2, Aufgabe 1 (Skalenniveau) und Sitzung 3, Aufgabe 1 und Übung 3 (die Mitte einer geordneten Variable).',
    'Frag zuerst nach dem ⟪Skalenniveau⟫: Haben die Stufen eine Reihenfolge? Und liegen sie sicher gleich weit auseinander?',
    { short: 'Mitte bei sechs geordneten Stufen', wrongByOption: {
      b: 'Codes sind Zahlen, aber sie stehen für Stufen. Ein Mittelwert rechnet so, als lägen alle Stufen gleich weit auseinander; bei sechs Stufen mit Wörtern ist das eine Annahme. Mehr in Sitzung 2, Aufgabe 1 und Sitzung 3, Übung 3.',
      c: 'Den ⟪Modus⟫ gibt es bei jedem Skalenniveau. Haben die Stufen eine Reihenfolge, gibt es zusätzlich eine Mitte, die nur diese Reihenfolge braucht. Mehr in Sitzung 3, Aufgabe 1.',
    } }),
    choice('u6-schief', 'Bei der Dauer der Arbeitslosigkeit (Sitzung 3) waren wenige Menschen sehr lange ohne Arbeit. Welches Paar aus Mitte und Streuung beschreibt eine solche Verteilung ehrlicher?', [
      ['b', 'Mittelwert und Standardabweichung: Sie nutzen jeden einzelnen Wert und sind darum genauer.'],
      ['c', 'Mittelwert und Interquartilsabstand: der Schwerpunkt als Mitte, die Box als Streuung.'],
      ['a', 'Median und Interquartilsabstand: Wenige sehr lange Zeiten verschieben beide kaum.'],
    ], 'a',
    'Genau. Wenige sehr hohe Werte ziehen den ⟪Mittelwert⟫ nach oben und blähen die ⟪Standardabweichung⟫ auf, weil jeder Abstand vom Mittelwert mitzählt. Ob die längste Zeit 100 oder 500 Wochen dauert, ändert am ⟪Median⟫ und an der Box, dem ⟪Interquartilsabstand⟫, nichts. Mehr in Sitzung 3, Übung 3 (Mittelwert und Median der Dauer) und Sitzung 4, Aufgabe 2 (Box und Band).',
    'Überleg, welche Kennwerte jeden einzelnen Wert mit seinem ganzen Abstand einrechnen und welche nicht.',
    { short: 'Mitte und Streuung bei wenigen sehr hohen Werten', wrongByOption: {
      b: 'Jeden Wert zu nutzen, ist hier der Haken: Die wenigen sehr langen Zeiten ziehen den Mittelwert hoch und blähen die Standardabweichung auf. Mehr in Sitzung 3, Übung 3 und Sitzung 4, Aufgabe 2.',
      c: 'Mitte und Streuung gehören zusammen: die Standardabweichung zum Mittelwert (der typische Abstand vom Mittelwert), die Box zum Median. Und der Mittelwert wandert hier zu den langen Zeiten. Mehr in Sitzung 4, Aufgabe 2.',
    } }),
    choice('u6-basis', 'In Sitzung 3 hast du zwischen Raw % und Valid % gewählt, in Sitzung 5 zwischen Zeilen-, Spalten- und Gesamtprozenten. Was entscheidest du in beiden Fällen?', [
      ['a', 'Wer die 100 % sind, also durch welche Zahl geteilt wird.'],
      ['b', 'Welche Befragten aus dem Datensatz gelöscht werden.'],
      ['c', 'Wie viele Befragte in einer Zelle stehen.'],
    ], 'a',
    'Genau: In beiden Fällen wählst du die ⟪Prozentbasis⟫, den Nenner. Bei Raw % zählen alle Befragten, bei Valid % nur die mit gültiger Antwort; bei ⟪Zeilenprozenten|zeilenprozente⟫ ist jede Zeile 100 %, bei Spaltenprozenten jede Spalte. Darum gehört zu jeder Prozentzahl, wovon sie handelt. Mehr in Sitzung 3, Aufgabe 2 und Sitzung 5, Übung 2 (eine Zelle, drei Prozentbasen).',
    'Denk an einen Bruch: Was steht oben, was unten, und was davon ändert sich, wenn du umschaltest?',
    { short: 'Raw % und Valid %, Zeilen- und Spaltenprozente', wrongByOption: {
      b: 'Gelöscht wird nichts: Wer keine gültige Antwort hat, bleibt im Datensatz und zählt bei Valid % nur nicht mit. Mehr in Sitzung 3, Aufgabe 2.',
      c: 'Die Anzahl in einer Zelle bleibt, egal welche Prozente du wählst; nur die Prozentzahl darunter ändert sich. Mehr in Sitzung 5, Übung 2.',
    } }),
    number('u6-pp', 'Die Union kam in Sitzung 3 auf 18,83 % aller Befragten (Raw %) und auf 24,8 % der gültigen Antworten (Valid %). Um wie viele Prozentpunkte liegen die beiden Zahlen auseinander?', 5.97,
      'Stimmt: 24,8 − 18,83 = 5,97, also knapp 6 ⟪Prozentpunkte⟫. Prozentpunkte sind der Abstand zweier Prozentzahlen. „Um 31,7 % höher“ wäre etwas anderes, nämlich das Verhältnis der beiden. Mehr in Sitzung 5, Aufgabe 2 (Gruppen in Prozentpunkten vergleichen) und Sitzung 3, Aufgabe 2.',
      'Zieh die kleinere Prozentzahl von der größeren ab: Prozentpunkte sind der Abstand zweier Prozentzahlen.',
      { short: 'Abstand in Prozentpunkten', tolerance: 0.1, specialInput: Object.fromEntries([
        ...['31,7', '31.7', '32', '31,7 %', '32 %'].map(k => [k, 'Das ist der Unterschied in Prozent: 24,8 ist gut 31 % mehr als 18,83. Gefragt sind ⟪Prozentpunkte⟫, der Abstand der beiden Prozentzahlen.']),
        ...['-5,97', '-5.97', '−5,97', '-6', '−6'].map(k => [k, 'Der Betrag stimmt. Gefragt ist nur der Abstand, ohne Vorzeichen.']),
      ]) }),
  ],
  'u6-2': [
    choice('u6-n', 'In Aufgabe 2 steht hinter `N` in der Zeile von `chi_square()` eine Zahl weit unter den 5.246 Befragten des ALLBUS. Woran liegt das vor allem?', [
      ['b', 'Das Gewicht nimmt einen Teil der Befragten aus dem Osten heraus, weil der Osten zu stark vertreten ist.'],
      ['a', 'Mitzählen kann nur, wer bei beiden Variablen gültig geantwortet hat, und die Frage nach der Demokratie hat nur ein Teil der Befragten bekommen.'],
      ['c', '`chi_square()` zieht aus den Befragten eine Zufallsstichprobe, wie du sie in Sitzung 5 gezogen hast, und zählt nur diese.'],
    ], 'a',
    'Genau. Bei zwei Variablen zählt nur, wer bei beiden gültig geantwortet hat; jede Variable bringt ihre eigenen ⟪fehlenden Werte|fehlende-werte⟫ mit. Die Zufriedenheit mit der Demokratie bekam zudem nur ein Teil der Befragten (⟪TNZ: SPLIT|tnz⟫). Je mehr Variablen zusammenkommen, desto kleiner wird N. Mehr in Sitzung 1, Aufgabe 3 (nicht gefragt oder nicht geantwortet), Sitzung 4, Aufgabe 1 (wer zählt mit?) und Aufgabe 1 hier („Warum fehlt fast ein Drittel?“).',
    'Denk an Sitzung 1: Wer steht bei einer Variable unter den fehlenden Werten? Und was gilt, wenn zwei Variablen zugleich gebraucht werden?',
    { short: 'Warum N kleiner ist', wrongByOption: {
      b: 'Das ⟪Gewicht|gewichte⟫ ändert, wie viel jede Person zählt, nicht, wer mitzählt: Im Osten zählt jede Person weniger als 1, aber alle bleiben drin. Mehr in Aufgabe 1 und Übung 4 hier.',
      c: 'In Sitzung 5 hast du Stichproben aus einer Welt ohne Zusammenhang gezogen, um p zu zählen. Die Befragten selbst zählen bei `chi_square()` alle mit, die bei beiden Variablen gültig geantwortet haben.',
    } }),
    choice('u6-gewicht', 'Wann verändert das Gewicht `wghtpew` eine Zahl deutlich?', [
      ['c', 'Nur bei Zusammenhangsmaßen wie Cramér-V; Prozente und Anteile bleiben mit Gewicht immer gleich.'],
      ['b', 'Bei jeder Zahl, auch innerhalb eines Landesteils, weil das Gewicht die Antworten der Befragten zurechtrückt.'],
      ['a', 'Wenn eine Zahl für ganz Deutschland gesucht ist und sich West und Ost in der Frage deutlich unterscheiden.'],
    ], 'a',
    'Genau. Das ⟪Gewicht|gewichte⟫ gleicht aus, dass der ALLBUS den Osten absichtlich stärker befragt, eine ⟪disproportionale Stichprobe⟫. Es wirkt, wenn West und Ost zusammengezählt werden und sich unterscheiden; innerhalb eines Landesteils haben alle fast dasselbe Gewicht. Für Aussagen über ganz Deutschland, die ⟪Grundgesamtheit⟫, rechnest du trotzdem immer gewichtet und schreibst es dazu. Mehr in Aufgabe 1 und Übung 4 hier, zu Stichprobe und Grundgesamtheit in Sitzung 1, Aufgabe 1.',
    'Denk an das Mischpult der Gewichtung aus Aufgabe 1: Wann verschiebt sich eine Mischung, wenn ein Teil weniger zählt?',
    { short: 'Wann das Gewicht wirkt', wrongByOption: {
      b: 'Das Gewicht ändert keine Antwort, nur wie viel eine Person zählt. Innerhalb eines Landesteils haben alle fast dasselbe Gewicht; dort ändert es kaum etwas. Mehr in Übung 4 hier.',
      c: 'Das Gewicht wirkt auf Prozente genauso wie auf Maße: In Aufgabe 1 hat es einen Anteil verschoben. Entscheidend ist, ob West und Ost zusammenkommen und sich unterscheiden. Mehr in Aufgabe 1 hier.',
    } }),
    choice('u6-polung', 'In Aufgabe 3 polt die Vorlage `ps03` um, bevor `pearson_cor()` rechnet. Was wäre ohne das Umpolen anders?', [
      ['a', 'Nur das Vorzeichen von r: Der Zusammenhang wäre genauso stark, sähe im Bild aber fallend aus.'],
      ['b', 'r wäre kleiner, weil die Codes nicht mehr zusammenpassen.'],
      ['c', 'Nichts, denn r hat kein Vorzeichen.'],
    ], 'a',
    'Genau. Bei `ps03` heißt ein höherer ⟪Code⟫ „unzufriedener“; die ⟪Polung⟫ läuft gegen die der Lebenszufriedenheit. ⟪Umpolen⟫ dreht nur die Richtung der Codes: Die Antworten bleiben, der Betrag von r bleibt. Darum fragst du vor jedem Vorzeichen: Was heißt hier ein höherer Code? Mehr in Sitzung 2, Aufgabe 1 (Polung), Sitzung 5, Übung 4 (Gegenprobe mit einer umgedrehten Aussage) und Übung 1 hier.',
    'Denk an die Codes von `ps03`: Wofür steht dort die 6, und wofür steht die 10 bei der Lebenszufriedenheit?',
    { short: 'Umpolen und Vorzeichen', wrongByOption: {
      b: 'Umpolen ändert keine Antwort und keinen Abstand zwischen den Stufen, nur ihre Richtung. Mehr in Übung 1 hier: Polt man um, kehrt sich nur das Vorzeichen um.',
      c: 'Pearson-r reicht von −1 bis +1; das Vorzeichen zeigt, ob die Punkte im ⟪Streudiagramm⟫ steigen oder fallen. Mehr in Aufgabe 3 hier.',
    } }),
  ],
  'u6-3': [
    choice('u6-verfahren', 'Ordne zu: Welche Verfahren passen zu Paar A und zu Paar B in der Tabelle oben?', [
      ['b', 'A: Streudiagramm und Pearson-r, weil auch `mode` Zahlen als Codes hat. B: Kreuztabelle mit Zeilenprozenten, Chi-Quadrat und Cramér-V.'],
      ['a', 'A: Kreuztabelle mit Zeilenprozenten, Chi-Quadrat und Cramér-V. B: Streudiagramm und Pearson-r.'],
      ['c', 'A und B: Kreuztabelle mit Zeilenprozenten, Chi-Quadrat und Cramér-V, weil V zu jedem Skalenniveau passt.'],
    ], 'a',
    'Genau. Paar A: Der Erhebungsweg hat keine Reihenfolge, er ist ⟪nominal⟫; also eine ⟪Kreuztabelle⟫ mit Zeilenprozenten wie in Sitzung 5 und Cramér-V wie in Aufgabe 2. Paar B: Alter und Arbeitsstunden sind ⟪metrisch⟫; also erst das ⟪Streudiagramm⟫, dann ⟪Pearson-r|pearson⟫ wie in Aufgabe 3. Es entscheidet das niedrigere ⟪Skalenniveau⟫ der beiden Variablen. Mehr in Sitzung 2, Aufgabe 1, Sitzung 5, Aufgabe 2 und Übung 3 hier.',
    'Prüf jede Variable der beiden Paare auf Reihenfolge und gleiche Abstände; die Variable mit dem niedrigeren Skalenniveau bestimmt das Verfahren.',
    { short: 'Verfahren zuordnen', wrongByOption: {
      b: 'Bei `mode` sind die Codes nur Namen: Papier, online und Interview könnten auch anders nummeriert sein. Pearson-r braucht Zahlen mit gleichen Abständen; das gilt für Alter und Stunden, nicht für den Erhebungsweg. Mehr in Sitzung 2, Aufgabe 1 und Übung 3 hier.',
      c: 'Erlaubt wäre Cramér-V bei Paar B, aber es verschenkt Information: Eine Kreuztabelle mit jedem Alter und jeder Stundenzahl hätte Hunderte Zellen. Ein Maß für ein niedrigeres Skalenniveau geht, ein passendes ist besser. Mehr in Übung 3 hier.',
    } }),
    choice('u6-vr', 'Cramér-V (Aufgabe 2) und Pearson-r (Aufgabe 3): Was haben sie gemeinsam, und worin unterscheiden sie sich?', [
      ['b', 'Beide haben den Wertebereich −1 bis +1; V ist nur das Maß für kleine Tabellen, r das für große Datensätze.'],
      ['c', 'Beide wachsen mit der Zahl der Befragten, wie Chi-Quadrat; r ist nur genauer, weil es mehr Stufen nutzt.'],
      ['a', 'Beide sind Effektstärken, die du mit der Faustregel nach Cohen einordnest; V passt schon zu nominalen Variablen, r verlangt metrische und zeigt eine Richtung.'],
    ], 'a',
    'Genau. Beide sind ⟪Effektstärken|effektgroesse⟫: Sie sagen, wie stark ein Zusammenhang ist, unabhängig von der Zahl der Befragten, und du legst sie auf dieselbe ⟪Faustregel nach Cohen⟫ (bei V für Tabellen mit zwei Zeilen oder Spalten). ⟪Cramér-V|cramers-v⟫ reicht von 0 bis 1 und braucht nur Kategorien; ⟪Pearson-r|pearson⟫ reicht von −1 bis +1, braucht metrische Variablen und zeigt mit dem Vorzeichen die Richtung. Mehr in Aufgabe 2 und 3 und im Überblick („Voraussetzungen und Eigenheiten“).',
    'Denk an die Wertebereiche beider Maße und daran, welche Skalenniveaus sie brauchen. Was hat Chi-Quadrat, was V nicht hat?',
    { short: 'Cramér-V und Pearson-r', wrongByOption: {
      b: 'Cramér-V reicht von 0 bis 1 und hat kein Vorzeichen; nur r reicht von −1 bis +1. V passt zu Tabellen jeder Größe. Mehr im Überblick („Voraussetzungen und Eigenheiten“).',
      c: 'Mit der Zahl der Befragten wächst Chi-Quadrat, nicht V und nicht r. Genau dafür rechnet V Chi-Quadrat auf 0 bis 1 um. Mehr in Aufgabe 2 hier.',
    } }),
    choice('u6-p', 'In Sitzung 5 hast du p selbst gezählt, mit Stichproben aus einer Welt ohne Zusammenhang. In Aufgabe 2 liest du p in der Zeile von `chi_square()`. Was stimmt?', [
      ['c', 'In Sitzung 5 sagte p, ob es einen Zusammenhang gibt; in Aufgabe 2 sagt es, wie stark er ist.'],
      ['a', 'Beide p beantworten dieselbe Frage: Wie selten wäre ein mindestens so großer Abstand, wenn es keinen Zusammenhang gäbe?'],
      ['b', 'R rechnet p anders, als du gezählt hast, nämlich mit einer Formel; darum heißt es auch etwas anderes.'],
    ], 'a',
    'Genau. Ob gezählt oder von R gerechnet: Der ⟪p-Wert⟫ fragt in der Welt ohne Zusammenhang, der ⟪Nullhypothese⟫, wie oft dort ein mindestens so großer Abstand vorkäme. Ist das dort selten, heißt das Ergebnis ⟪signifikant|signifikanzniveau⟫. Wie stark der Zusammenhang ist, sagt nicht p, sondern V. Mehr in Sitzung 5, Aufgabe 3 und Aufgabe 2 hier.',
    'Denk an das Zählen in Sitzung 5: In welcher Welt hast du die Stichproben gezogen, und was hast du dort gezählt?',
    { short: 'p in Sitzung 5 und 6', wrongByOption: {
      b: 'Der Weg ist ein anderer: R rechnet mit einer Formel statt mit gezogenen Stichproben. Die Frage, auf die p antwortet, bleibt dieselbe. Mehr in Sitzung 5, Aufgabe 3.',
      c: 'Die Stärke misst p nie, sie steht in V. Bei vielen Befragten wird auch ein schwacher Zusammenhang signifikant. Mehr in Sitzung 5, Aufgabe 3 und Aufgabe 2 hier.',
    } }),
  ],
};
