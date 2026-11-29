// Sitzung 11 „Logistische Regression“: Zahlen, Vorlagen und Fragen aus docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/sitzung11.md, nur Daten.
// Alle Zahlen: ALLBUS 2023, ZA8831 v1.3.0, gewichtet mit wghtpew, nur Aggregate. Geprüft in allbus.local.test.ts und sitzung11-zahlen.R.
import { answerNumbers, judge, type Question } from '../answers';
import { parseMarks } from '../workshop/editor';

/* ---------- Daten: Smartphone-Modell (Grundlagen, lm30 ~ age, Internetnutzende) ---------- */

/** Grundlage 1b: Anteil mit Smartphone je Altersgruppe (gewichtet), gezählte Befragte, gewichtetes Mittel des Alters (ganze Jahre). */
export const AGE_GROUPS: { label: string; mid: number; n: number; share: number }[] = [
  { label: '18–29', mid: 24, n: 692, share: 99.2 },
  { label: '30–39', mid: 35, n: 791, share: 98.5 },
  { label: '40–49', mid: 44, n: 712, share: 96.8 },
  { label: '50–59', mid: 55, n: 974, share: 94.0 },
  { label: '60–69', mid: 64, n: 902, share: 85.4 },
  { label: '70–79', mid: 74, n: 550, share: 77.7 },
  { label: '80–99', mid: 83, n: 156, share: 59.3 },
];

/** Die Gerade (lineare Regression lm30 ~ age, gewichtet): Konstante, B mit mehr Stellen, B wie gedruckt, R². */
export const LINE = { intercept: 1.151, slope: -0.00474, slopePrinted: -0.005, r2: 0.084 };

/** Das logistische Modell lm30 ~ age, gewichtet, wie mariposa 0.7.4 es druckt. */
export const SMARTPHONE = {
  intercept: 6.774, b: -0.076, bExact: -0.0758, expB: 0.927, ciLower: 0.919, ciUpper: 0.935, se: 0.004, wald: 328.394,
  interceptSe: 0.276, interceptWald: 604.222, interceptExpB: 874.684,
  n: 4813, cases: 4777, mean: 0.914,
  minus2LL: 2370.945, chi2: 453.95, minus2LLNull: 2824.895, coxSnell: 0.09, nagelkerke: 0.203, mcfadden: 0.161, hosmerSig: 0.378,
  /** Classification Table (gewichtet, gerundet): beobachtet × vorhergesagt. */
  table: { no: { no: 4, yes: 411, pct: 0.9 }, yes: { no: 5, yes: 4393, pct: 99.9 }, overall: 91.4 },
  ame: -0.005, ameExact: -0.00532, ameSe: '3.04e-04',
  /** predict(type = "response") mit ungerundeten Zahlen, als Anteil */
  predict: { 18: 0.996, 30: 0.9890025, 40: 0.977, 70: 0.812, 80: 0.6698802, 95: 0.394 } as Record<number, number>,
  /** predict() ohne type = "response": Logit der 30-Jährigen */
  logit30: 4.499,
};

/** Logit, Chance und Wahrscheinlichkeit (in %) mit den gerundeten Zahlen der Ausgabe (6,774 und −0,076), wie Studierende nachrechnen. */
export function byHand(age: number) {
  const logit = SMARTPHONE.intercept + SMARTPHONE.b * age;
  const chance = Math.exp(logit);
  return { logit, chance, p: 100 * chance / (1 + chance) };
}
/** S-Kurve in B2 und B9: p(Alter) = 1 / (1 + e^−(6,774 − 0,0758 × Alter)). */
export const sCurve = (age: number) => 1 / (1 + Math.exp(-(SMARTPHONE.intercept + SMARTPHONE.bExact * age)));
/** Die Gerade aus 1b: Vorhersage = 1,151 − 0,00474 × Alter (Anteil). */
export const straight = (age: number) => LINE.intercept + LINE.slope * age;

/** Reglerstellungen in B5 (Alter 20 bis 90). */
export const SLIDER_AGES = [20, 30, 40, 50, 60, 70, 80, 90];

/* ---------- Daten: Wahlabsicht (Aufgaben, pv01, pe09, pa02a) ---------- */

/** Aufgabe 1, Schritt 1: frequency(waehlen, weights = wghtpew). */
export const VOTE_FREQ = { total: 5246, valid: 3977, no: 232, yes: 3745, rawYes: 71.38, validYes: 94.17, validNo: 5.83, system: 1269, mean: 0.94 };

/** Aufgabe 1, Schritt 2: crosstab(pflicht, waehlen, percentages = "row"), gewichtet; pflicht 1 = stimme gar nicht zu … 4 = stimme voll zu. */
export const CROSSTAB: { pflicht: number; answer: string; pe09: number; no: number; yes: number; total: number; rowNo: number; rowYes: number }[] = [
  { pflicht: 1, answer: 'stimme gar nicht zu', pe09: 4, no: 39, yes: 62, total: 101, rowNo: 38.6, rowYes: 61.4 },
  { pflicht: 2, answer: 'stimme eher nicht zu', pe09: 3, no: 48, yes: 173, total: 221, rowNo: 21.7, rowYes: 78.3 },
  { pflicht: 3, answer: 'stimme eher zu', pe09: 2, no: 34, yes: 623, total: 657, rowNo: 5.2, rowYes: 94.8 },
  { pflicht: 4, answer: 'stimme voll zu', pe09: 1, no: 21, yes: 1759, total: 1780, rowNo: 1.2, rowYes: 98.8 },
];
export const CROSSTAB_TOTAL = { no: 142, yes: 2617, total: 2759 };

/** Aufgabe 2 bis 4: waehlen ~ pflicht + interesse, gewichtet. */
export const VOTE_MODEL = {
  intercept: -2.154, interceptSe: 0.371, interceptExpB: 0.116,
  pflicht: { b: 1.326, se: 0.09, wald: 214.993, expB: 3.765, ciLower: 3.154, ciUpper: 4.495, ame: 0.054 },
  interesse: { b: 0.34, se: 0.096, wald: 12.513, expB: 1.405, ciLower: 1.164, ciUpper: 1.696, ame: 0.014 },
  n: 2758, cases: 2778, casesNo: 146, sumW: 2757.7,
  minus2LL: 856.448, chi2: 265.831, minus2LLNull: 1122.279, coxSnell: 0.092, nagelkerke: 0.275, mcfadden: 0.237, hosmerSig: 0.039,
  table: { no: { no: 18, yes: 125, pct: 12.8 }, yes: { no: 12, yes: 2603, pct: 99.5 }, overall: 95.1 },
  /** predict() für A (2 | 2), A + 1 (3 | 2), B (3 | 4), B + 1 (4 | 4) */
  predict: [0.7644409, 0.9243475, 0.9601851, 0.9891065],
  /** Probier-Werkstatt A3: pflicht 1 bis 4 bei interesse 3 */
  steps: [0.5477045, 0.8201193, 0.9449511, 0.9847629],
  /** ungewichtet geschätzt: Exp(B) des Pflichtgefühls */
  unweightedExpB: 3.703,
};
/** Aufgabe 2, Schritt 1: nur mit dem Pflichtgefühl. */
export const VOTE_MODEL_PFLICHT = { intercept: -1.16, b: 1.358, expB: 3.888, ciLower: 3.267, ciUpper: 4.628, n: 2759 };
/** Probier-Werkstatt A2: mit dem Alter. */
export const VOTE_MODEL_AGE = { pflichtExpB: 3.724, interesseExpB: 1.408, ageExpB: 1.008, ageSig: 0.146, n: 2751 };
/** Probier-Werkstatt A4: nur mit dem Interesse. */
export const VOTE_MODEL_INTEREST = { nagelkerke: 0.05, chi2: 72.45, accuracy: 94.2, n: 3970 };
/** pe09: gültig und TNZ: SPLIT (ungewichtet). */
export const PE09 = { valid: 3602, split: 1596 };
/** Wahlabsicht je Interesse (Zeilenprozent „würde wählen“, gewichtet), interesse 1 = überhaupt nicht … 5 = sehr stark. */
export const INTEREST_ROWS: Record<1 | 4 | 5, number> = { 1: 70.2, 4: 97.5, 5: 94.1 };

/* ---------- Lernpfad: „Zum Anfassen“ (lernpfad/kapitel/k11/anfassen.tsx), Kursplan 26.11.2026 ---------- */

/** Konstruiertes Beispiel (keine ALLBUS-Daten) für Aufgabe 1 und 2: vier Stufen mit je 100 Personen, so viele sagen Ja.
 *  Stufe 1 bis 3 liegen gleich weit auseinander (je 30 Prozentpunkte); eine Gerade durch sie käme bei Stufe 4 auf 110 %.
 *  Chance 0,25, 1, 4 (von Stufe zu Stufe mal 4), Logit −1,39, 0, +1,39; Stufe 4: 95 von 100 (Chance 19). Die S-Kurve mit dem
 *  Faktor 4 durch Stufe 2 (50 %) trifft Stufe 1 bis 3 genau und Stufe 4 fast (94,1 statt 95: Echte Anteile liegen auch nur
 *  ungefähr auf der Kurve). 95 statt 94, weil 94 die Antwort von a1b träfe (94,17 ± 0,2). Kein Anteil, keine Chance und kein
 *  Schritt in Prozentpunkten trifft eine Antwort des Kapitels (Test in content.test.ts). */
export const ANFASSEN_BEISPIEL = { n: 100, ja: [20, 50, 80, 95] };
/** Prüfungen und Karten der Teile zum Anfassen (Aufgabe 1: AnfassenAnteile, Aufgabe 2: AnfassenSKurve). */
export const ANFASSEN_KURSPLAN = {
  /** A1 Teil 1: Anteil bei Stufe 4 am Regler, 0 bis 130 % in Schritten von 5 (Start 50 %); richtig: die verlängerte Gerade ± 5. */
  geradeSoll: 110, geradeTol: 5, reglerBis: 130, reglerSchritt: 5, reglerStart: 50,
  /** A1 Teil 2: Karten für Stufe 1 (20 %) und Stufe 3 (80 %) in den Spalten Wahrscheinlichkeit, Chance, Logit; Stufe 2 steht da. */
  karten: ['0,2', '0,25', '0,8', '4', '−1,39', '+1,39'],
  stufe2: ['0,5', '1', '0'],
  loesung: { s1: ['0,2', '0,25', '−1,39'], s3: ['0,8', '4', '+1,39'] } as Record<'s1' | 's3', [string, string, string]>,
  /** A2 Teil 1: Faktor für die Chance je Stufe am Regler (Start 1, keine Änderung); richtig 4. Die Kurve geht durch Stufe 2 = 50 %. */
  faktoren: [0.25, 0.5, 1, 2, 3, 4, 6, 8], faktorStart: 2, faktorRichtig: 4,
};
/** S-Kurve des Beispiels: Anteil (0 bis 1) bei Stufe x, wenn die Chance je Stufe mit `faktor` malgenommen wird (Stufe 2: Chance 1). */
export const kurveBeispiel = (x: number, faktor: number) => { const c = faktor ** (x - 2); return c / (1 + c); };
/** A2, gesperrter Teil: dein Modell (waehlen ~ pflicht + interesse) bei mittlerem Interesse (3), mit den gedruckten Zahlen. */
export const kurveModell = (pflicht: number, interesse = 3) =>
  1 / (1 + Math.exp(-(VOTE_MODEL.intercept + VOTE_MODEL.pflicht.b * pflicht + VOTE_MODEL.interesse.b * interesse)));
/** A1, gesperrter Teil: die S-Kurve durch die Anteile je Stufe, predict(type = "response") des
 *  Modells waehlen ~ pflicht (Konstante −1,160, B 1,358) für pflicht 1 bis 4, als Anteil. */
export const ANFASSEN_KURVE = [0.549398, 0.8258129, 0.9485458, 0.9862414];

/* ---------- Codevorlagen ---------- */

export type Template = { title: string; code: string; tryOut?: boolean };
const REC3 = `    waehlen   = rec(pv01, rules = "1:90=1 [würde wählen]; 91=0 [würde nicht wählen]; else=NA"),
    pflicht   = rec(pe09, rules = "rev"),
    interesse = rec(pa02a, rules = "rev")`;

/** ⟦…⟧ markiert Stellen, die angepasst werden. Jede Vorlage läuft für sich (die Werkstatt lädt `allbus` vor jedem Ausführen neu). */
export const TEMPLATES: Record<string, Template> = {
  start: { title: 'Startblock', code: `# Pakete laden und Daten einlesen
library(tidyverse)
library(mariposa)

allbus <- read_spss("ZA8831_v1-3-0.sav")` },
  r_modell: { title: 'Logistisches Modell: Smartphone nach Alter', code: `# Logistisches Modell: Internet mit dem Smartphone (lm30) nach Alter, gewichtet
smartphone <- allbus %>%
  logistic_regression(lm30 ~ age, weights = wghtpew)

# Kurz: eine Zeile mit den wichtigsten Zahlen
smartphone

# Ausführlich: alle Tabellen
smartphone %>%
  summary()` },
  r_exp: { title: 'Aus B wird Exp(B)', code: `# Aus B wird Exp(B): e hoch B
exp(-0.076)` },
  r_predict: { title: 'Vorhergesagte Wahrscheinlichkeiten für zwei Beispielpersonen', code: `# Modell wie oben, dann zwei Beispielpersonen: 30 und 80 Jahre alt
smartphone <- allbus %>%
  logistic_regression(lm30 ~ age, weights = wghtpew)

leute <- tibble(
  age = c(30, 80)
)

smartphone %>%
  predict(newdata = leute, type = "response")` },
  r_ame: { title: 'Durchschnittlicher marginaler Effekt', code: `# Durchschnittlicher marginaler Effekt (AME) des Alters
allbus %>%
  logistic_regression(lm30 ~ age, weights = wghtpew) %>%
  marginal_effects() %>%
  summary()` },
  a1f: { title: 'Aufgabe 1: Wie viele wollen wählen?', code: `# Wie viele wollen wählen? Auszählen, gewichtet
# Vorbereitung: Wahlabsicht als 0/1 (wie die Regel gebaut ist, liest du in Aufgabe 2)
allbus %>%
  mutate(
    waehlen = rec(pv01, rules = "1:90=1 [würde wählen]; 91=0 [würde nicht wählen]; else=NA")
  ) %>%
  frequency(waehlen, weights = wghtpew)` },
  a1k: { title: 'Aufgabe 1: Wählen je Stufe Pflichtgefühl', code: `# Wie viel Prozent jeder Stufe Pflichtgefühl wollen wählen? Zeilenprozent, gewichtet
# Vorbereitung: Wahlabsicht als 0/1, Pflichtgefühl umgepolt (höher = mehr Pflichtgefühl)
allbus %>%
  mutate(
    waehlen = rec(pv01, rules = "1:90=1 [würde wählen]; 91=0 [würde nicht wählen]; else=NA"),
    pflicht = rec(pe09, rules = "rev")
  ) %>%
  crosstab(pflicht, waehlen, percentages = "row", weights = wghtpew)` },
  a1r: { title: 'Aufgabe 1: Prozentpunkte je Stufe', code: `# Wie viele Prozentpunkte bringt eine Stufe? Hier die erste Stufe
⟦78.3⟧ - ⟦61.4⟧` },
  a1c: { title: 'Aufgabe 1: Chance', code: `# Chance = Prozent „wählen“ geteilt durch Prozent „nicht wählen“, hier „stimme gar nicht zu“
⟦61.4⟧ / ⟦38.6⟧` },
  frei_a1: { tryOut: true, title: 'Deine Probier-Werkstatt', code: `# Eine Idee: Was sagt eine Gerade (lineare Regression) für die vier Stufen voraus?
allbus %>%
  mutate(
    waehlen = rec(pv01, rules = "1:90=1 [würde wählen]; 91=0 [würde nicht wählen]; else=NA"),
    pflicht = rec(pe09, rules = "rev")
  ) %>%
  linear_regression(waehlen ~ pflicht, weights = wghtpew) %>%
  summary()` },
  a2: { title: 'Aufgabe 2: logistisches Modell', code: `# Variablen wie in Aufgabe 1, dazu Interesse umgepolt; dann das logistische Modell, gewichtet
modell <- allbus %>%
  mutate(
${REC3}
  ) %>%
  logistic_regression(waehlen ~ ⟦pflicht⟧, weights = wghtpew)

modell %>%
  summary()` },
  a2r: { title: 'Aufgabe 2: Exp(B) in Prozent', code: `# Exp(B) als Veränderung der Chance in Prozent, hier das Alter aus Grundlage 2
(⟦0.927⟧ - 1) * 100` },
  frei_a2: { tryOut: true, title: 'Deine Probier-Werkstatt', code: `# Eine Idee: Bleibt Exp(B) des Pflichtgefühls, wenn auch das Alter im Modell ist?
allbus %>%
  mutate(
${REC3}
  ) %>%
  logistic_regression(waehlen ~ pflicht + interesse + age, weights = wghtpew) %>%
  summary()` },
  a3h: { title: 'Aufgabe 3: von Hand', code: `# Von Hand: Logit, Chance, Wahrscheinlichkeit (Konstante und B aus Aufgabe 2, Spalte B)
logit <- -2.154 + 1.326 * ⟦1⟧ + 0.340 * ⟦1⟧

logit

chance <- exp(logit)

chance

chance / (1 + chance)` },
  a3p: { title: 'Aufgabe 3: predict() für vier Personen', code: `# Modell wie in Aufgabe 2
modell <- allbus %>%
  mutate(
${REC3}
  ) %>%
  logistic_regression(waehlen ~ pflicht + interesse, weights = wghtpew)

# Vier Beispielpersonen: A, A mit einer Stufe mehr Pflichtgefühl, B, B mit einer Stufe mehr
profile <- tibble(
  pflicht   = c(2, 3, ⟦2⟧, ⟦3⟧),
  interesse = c(2, 2, ⟦2⟧, ⟦2⟧)
)

modell %>%
  predict(newdata = profile, type = "response")` },
  a3m: { title: 'Aufgabe 3: AME', code: `# Modell wie in Aufgabe 2, dann der durchschnittliche marginale Effekt (AME)
allbus %>%
  mutate(
${REC3}
  ) %>%
  logistic_regression(waehlen ~ pflicht + interesse, weights = wghtpew) %>%
  marginal_effects() %>%
  summary()` },
  frei_a3: { tryOut: true, title: 'Deine Probier-Werkstatt', code: `# Eine Idee: Modell wie in Aufgabe 2; alle vier Stufen Pflichtgefühl bei mittlerem Interesse
modell <- allbus %>%
  mutate(
${REC3}
  ) %>%
  logistic_regression(waehlen ~ pflicht + interesse, weights = wghtpew)

stufen <- tibble(
  pflicht   = c(1, 2, 3, 4),
  interesse = c(3, 3, 3, 3)
)

modell %>%
  predict(newdata = stufen, type = "response")` },
  a4: { title: 'Aufgabe 4: Modellgüte', code: `# Modell wie in Aufgabe 2, ausführliche Ausgabe
allbus %>%
  mutate(
${REC3}
  ) %>%
  logistic_regression(waehlen ~ pflicht + interesse, weights = wghtpew) %>%
  summary()` },
  a4r: { title: 'Aufgabe 4: Regel „alle wählen“', code: `# Wie oft läge die Regel „alle Ja“ richtig? Hier das Smartphone-Beispiel aus Grundlage 4
(⟦5⟧ + ⟦4393⟧) / ⟦4813⟧ * 100` },
  a4l: { title: 'Aufgabe 4: −2LL des Nullmodells', code: `# −2LL des Nullmodells = −2LL des Modells + Chi-square; hier das Smartphone-Beispiel
⟦2370.945⟧ + ⟦453.950⟧` },
  frei_a4: { tryOut: true, title: 'Deine Probier-Werkstatt', code: `# Eine Idee: Wie gut ist ein Modell nur mit dem Interesse?
allbus %>%
  mutate(
    waehlen   = rec(pv01, rules = "1:90=1 [würde wählen]; 91=0 [würde nicht wählen]; else=NA"),
    interesse = rec(pa02a, rules = "rev")
  ) %>%
  logistic_regression(waehlen ~ interesse, weights = wghtpew)` },
};

/**
 * Lernpfad: Funktionen im Kern (27.11.2026, .superpowers/sdd/funktionen/auftrag.md). Nur im Lernpfad (kapitel.js nimmt sie mit
 * Object.assign dazu); die Atlas-Seite und TEMPLATES bleiben unverändert. Geprüft in sitzung11-zahlen.R, Abschnitt „Funktionen im Kern“.
 * a2p_lp steht in A2 Schritt 4, nach den Fragen (die vorhergesagten Wahrscheinlichkeiten zeigt auch der gesperrte Teil von A2 Schritt 1):
 *  - frequency(waehlen) bei den Befragten im Modell, gezählt: nur 0 und 1, 146 Nullen von 2.778 (Voraussetzung in Verstehen, k5-voraus).
 *    Ungewichtet, damit die Ausgabe weder 94,17 (a1b, Übung 3) noch 94,82 (a4b, Übung 2) zeigt.
 *  - tibble() und predict() für die vier Stufen Pflichtgefühl bei mittlerem Interesse (3): andere Personen als A und B (Übung 1).
 *  - marginal_effects(): die Kurzausgabe; was der AME heißt und wie man ihn in Prozentpunkte umrechnet, bleibt Übung 1 (a3f).
 */
export const TEMPLATES_LERNPFAD: Record<string, Template> = {
  a2p_lp: { title: 'Aufgabe 2: dein Modell in Wahrscheinlichkeiten', code: `# Variablen wie in Schritt 2; nur wer bei allen drei eine gültige Antwort hat
daten <- allbus %>%
  mutate(
${REC3}
  ) %>%
  drop_na(waehlen, pflicht, interesse)

# Die abhängige Variable im Modell, gezählt: nur 0 und 1? Wie viele Nullen?
daten %>%
  frequency(waehlen)

# Modell wie in Schritt 2
modell <- daten %>%
  logistic_regression(waehlen ~ pflicht + interesse, weights = wghtpew)

# Exp(B) des Pflichtgefühls nachrechnen: exp() macht aus B den Faktor für die Chance
exp(coef(modell))["pflicht"]

# Vier Personen von Hand: je Stufe Pflichtgefühl eine, alle mit mittlerem Interesse (3)
stufen <- tibble(
  pflicht   = c(1, 2, 3, 4),
  interesse = c(3, 3, 3, 3)
)

# Vorhergesagte Wahrscheinlichkeit je Person
modell %>%
  predict(newdata = stufen, type = "response")

# Die Schritte gemittelt über alle im Modell (R zeigt einen Anteil)
modell %>%
  marginal_effects()` },
};

/* ---------- Antworten prüfen ---------- */

type Extra = { short?: string; help?: string; wrongByOption?: Record<string, string>; specialInput?: Record<string, string> };
const choice = (id: string, label: string, options: [string, string][], target: string, right: string, hint: string, extra: Extra = {}): Question =>
  ({ id, label, kind: 'choice', options: options.map(([value, l]) => ({ value, label: l })), target, right, hint, ...extra });
const number = (id: string, label: string, target: number, tolerance: number, right: string, hint: string, extra: Extra = {}): Question =>
  ({ id, label, kind: 'number', target, tolerance, right, hint, ...extra });

/** Fragen am Ende jeder Aufgabe (Ids wie im Plan). `hint` ist die allgemeine Rückmeldung; Sonderfälle stehen in SPECIAL. */
export const QUESTIONS: Record<'a1' | 'a2' | 'a3' | 'a4', Question[]> = {
  a1: [
    number('a1b', 'Wie viel Prozent der Befragten mit gültiger Antwort wollen wählen?', 94.17, 0.2,
      '94,17 % (Valid %). Dasselbe steht als Mittelwert in der Kopfzeile: mean=0.94. Der Mittelwert einer ⟪0/1-Variable⟫ ist der ⟪Anteil⟫ der Einsen.',
      'Lies in der Zeile „würde wählen“ die Spalte Valid %.',
      { short: 'Anteil, der wählen will', help: 'Prozent, eine Kommazahl reicht.' }),
    number('a1c', 'Wie viel Prozent derer, die „stimme gar nicht zu“ sagen, wollen trotzdem wählen?', 61.4, 0.1,
      '61,4 %, fast zwei Drittel. Bei „stimme voll zu“ sind es 98,8 %.',
      'Lies in der Zeile STIMME GAR NICHT ZU die Zeile `row %`, Spalte „würde wählen“.',
      { short: 'Wählen bei „stimme gar nicht zu“', help: 'Aus der Kreuztabelle, Schritt 2.' }),
    number('a1d', 'Wie viele Prozentpunkte bringt die letzte Stufe, von „stimme eher zu“ zu „stimme voll zu“?', 4, 0.1,
      '4,0 Prozentpunkte (98,8 − 94,8). Die erste Stufe brachte 16,9, die zweite 16,5.',
      'Tausch in der Vorlage aus Schritt 3 die Zahlen: 98.8 und 94.8.',
      { short: 'letzte Stufe', help: 'Prozentpunkte, eine Kommazahl reicht.' }),
    choice('a1e', 'Warum bringt die letzte Stufe so wenig?',
      [['decke', 'Oben ist kaum noch Platz: Bei 94,8 % fehlen bis 100 % nur 5,2 Prozentpunkte.'], ['schwach', 'Bei „stimme voll zu“ wirkt das Pflichtgefühl schwächer.'], ['gewicht', 'Das liegt an der Gewichtung.']], 'decke',
      'Genau. Brächte jede Stufe so viel wie die erste, läge „stimme voll zu“ bei 61,4 + 3 × 16,9 = 112,1 %. Mehr als alle geht nicht. Deshalb flacht der Anstieg oben ab, ein ⟪Deckeneffekt⟫: Die Anteile folgen einer S-Kurve, keiner Geraden (Grundlage 1b).',
      'Schau, wie weit 94,8 % von 100 % entfernt sind. Wie viel kann eine Stufe da noch bringen? Grundlage 1b.',
      { short: 'warum so wenig' }),
    number('a1f', 'Wie groß ist die Chance zu wählen bei „stimme voll zu“?', 82.33, 1.6,
      'Etwa 82 („82 zu 1“): 98,8 / 1,2 = 82,33. Bei „stimme gar nicht zu“ war sie 1,59.',
      'Tausch in der Vorlage aus Schritt 4 die Zahlen: 98.8 und 1.2.',
      { short: 'Chance bei „stimme voll zu“', help: 'Eine Zahl, eine Kommazahl reicht.' }),
    choice('a1g', 'Was heißt diese Chance?',
      [['zuEins', 'Auf eine Person, die nicht wählen will, kommen etwa 82, die wählen wollen.'], ['prozent', '82 % wollen wählen.'], ['mal', 'Wählen ist 82-mal so wahrscheinlich wie bei „stimme gar nicht zu“.']], 'zuEins',
      'Genau: Die ⟪Odds⟫ (Chance) sind ein Verhältnis Ja zu Nein (Grundlage 1c).',
      'Eine Chance ist keine Prozentzahl und kein Vergleich zweier Gruppen, sondern „Ja zu Nein“ in einer Gruppe: 98,8 zu 1,2.',
      { short: 'was die Chance heißt' }),
  ],
  a2: [
    // Die Regel für die 0/1-Variable wird in Aufgabe 2 eingeführt, wo das Modell sie braucht; die Id a1a bleibt.
    choice('a1a', 'Was passiert mit Befragten, die „weiß nicht“ oder „nicht wahlberechtigt“ angegeben haben?',
      [['na', 'Sie werden NA und zählen nicht mit'], ['null', 'Sie zählen als 0, also „würde nicht wählen“'], ['eins', 'Sie zählen als 1']], 'na',
      'Genau: `else=NA` macht alles außer 1 bis 91 zu NA. In der Auszählung aus Aufgabe 1 stehen sie unter „System“ (gewichtet 1.269). Wer nicht wählen darf oder noch unentschieden ist, hat sich nicht gegen das Wählen entschieden.',
      'Schau auf `else=NA` in der Regel: Alles, was nicht 1 bis 90 oder 91 ist, wird fehlend. Als 0 zählt nur Code 91.',
      { short: '„weiß nicht“ und „nicht wahlberechtigt“', help: 'Aus der Regel in `rec()`.' }),
    choice('a2a', 'Wofür sagt das Modell die Wahrscheinlichkeit vorher?',
      [['waehlen', 'für „würde wählen“'], ['nicht', 'für „würde nicht wählen“'], ['beide', 'für beides zugleich']], 'waehlen',
      'Genau: Internal Value 1 ist „würde wählen“. Alle Zahlen sprechen also über die Absicht zu wählen. Das Modell sagt immer die Wahrscheinlichkeit der 1 vorher; welche Antwort die 1 bekommt, legst du mit der Regel selbst fest. In Sitzung 5 war es bei `nichtwahl` andersherum (91 = 1).',
      'Schau in „Dependent Variable Encoding“: Welche Antwort hat den Internal Value 1?',
      { short: 'die 1 im Modell', help: 'Ganz oben in `summary()`.' }),
    number('a2b', 'Wie groß ist Exp(B) für das Pflichtgefühl, wenn das Interesse im Modell ist?', 3.765, 0.01,
      '3,765, gerundet 3,77. Ohne Interesse waren es 3,888: Ein kleiner Teil des ⟪Zusammenhangs⟫ geht auf das Interesse zurück.',
      'Lies Exp(B) in der Zeile `pflicht`, nachdem du `pflicht + interesse` eingesetzt hast.',
      { short: 'Exp(B) Pflichtgefühl', help: 'Aus `summary()`, Spalte Exp(B).' }),
    choice('a2c', 'Welcher Satz beschreibt das Pflichtgefühl richtig?',
      [['chance', 'Bei gleichem Interesse wird die Chance zu wählen mit jeder Stufe mehr Pflichtgefühl etwa 3,8-mal so groß.'],
        ['wahrsch', 'Mit jeder Stufe mehr Pflichtgefühl gehen Menschen 3,8-mal so wahrscheinlich wählen.'],
        ['pp', 'Mit jeder Stufe mehr Pflichtgefühl steigt die Wahrscheinlichkeit um 3,77 Prozentpunkte.']], 'chance',
      'Genau: Exp(B) heißt auch ⟪Odds Ratio⟫ (Chancenverhältnis). Es ist ein Faktor für die Chance, und er gilt bei gleichem Interesse.',
      'Exp(B) vervielfacht die Chance, nicht die Wahrscheinlichkeit, und ist keine Differenz in Prozentpunkten. Grundlage 2b.',
      { short: 'Satz zum Pflichtgefühl' }),
    number('a2d', 'Um wie viel Prozent steigt die Chance zu wählen je Stufe mehr Interesse?', 40.5, 0.6,
      'Um 40,5 %: (1,405 − 1) × 100. Exp(B) des Interesses ist 1,405, deutlich kleiner als beim Pflichtgefühl, aber ebenfalls ⟪signifikant⟫ (Sig. <.001).',
      'Tausch in der Vorlage aus Schritt 3 die 0.927 gegen Exp(B) von `interesse`.',
      { short: 'Interesse in Prozent', help: 'Prozent, eine Kommazahl reicht.' }),
    choice('a2e', 'Im Modell stecken N = 2.758 (gewichtet), befragt wurden 5.246. Warum so wenige?',
      [['split', 'Die Pflichtfrage bekam nur ein Teil der Befragten (Split-Teil), und wer bei einer der drei Variablen fehlt, fällt heraus.'], ['gewicht', 'Die Gewichtung hat Befragte gelöscht.'], ['fehler', 'R hat nur einen Teil eingelesen.']], 'split',
      'Genau: `pe09` haben nur 3.602 Befragte gültig beantwortet (1.596 TNZ: SPLIT). Dazu fallen alle ohne Wahlabsicht heraus (weiß nicht, nicht wahlberechtigt …). Gezählt sind es 2.778 Personen, gewichtet 2.758.',
      'Ein Modell nutzt nur Fälle, die bei allen Variablen eine gültige Antwort haben. Welche der drei Fragen wurde nicht allen gestellt?',
      { short: 'warum so wenige' }),
  ],
  a3: [
    number('a3a', 'Wie groß ist die Chance zu wählen bei Person A?', 3.248, 0.01,
      '3,248, also gut „3 zu 1“: exp(1,178).',
      'Setz in Schritt 1 an beiden markierten Stellen 2 ein; die Chance ist die zweite Zahl der Ausgabe.',
      { short: 'Chance von Person A', help: 'Zweite Zahl der Ausgabe von Schritt 1.' }),
    number('a3b', 'Mit welcher Wahrscheinlichkeit will Person A wählen, in Prozent?', 76.45, 0.11,
      '76,5 %: Von 100 Menschen wie A wollen etwa 76 wählen. `predict()` gibt mit ungerundeten Zahlen 76,4 %.',
      'Dritte Zahl der Ausgabe von Schritt 1, mal 100.',
      { short: 'Wahrscheinlichkeit von Person A', help: 'In Prozent, eine Kommazahl reicht. R zeigt einen Anteil: 0.55 heißt 55 %.' }),
    number('a3c', 'Um wie viele Prozentpunkte steigt die Wahrscheinlichkeit bei Person A mit einer Stufe mehr Pflichtgefühl?', 16, 0.15,
      '+16,0 Prozentpunkte: von 76,4 % auf 92,4 %.',
      'Person 2 minus Person 1 aus Schritt 2, mal 100: 0.9243 − 0.7644.',
      { short: 'Person A, eine Stufe mehr', help: 'Prozentpunkte, eine Kommazahl reicht.' }),
    number('a3d', 'Um wie viele Prozentpunkte steigt sie bei Person B?', 2.9, 0.15,
      '+2,9 Prozentpunkte: von 96,0 % auf 98,9 %. B startet schon fast oben.',
      'Person 4 minus Person 3 aus Schritt 2, mal 100.',
      { short: 'Person B, eine Stufe mehr', help: 'Prozentpunkte, eine Kommazahl reicht.' }),
    choice('a3e', 'Was ist bei A und B gleich?',
      [['chance', 'Die Chance wird mit 3,77 malgenommen.'], ['pp', 'Die Wahrscheinlichkeit steigt um gleich viele Prozentpunkte.'], ['nichts', 'Nichts, die Personen sind zu verschieden.']], 'chance',
      'Genau: A von 3,25 auf 12,2, B von 24,1 auf 90,8, beide × 3,77. Auch der Logit steigt bei beiden um 1,33. Nur in Prozentpunkten unterscheiden sie sich (16,0 gegen 2,9), weil B schon oben auf der S-Kurve steht (Grundlage 3b). Dort ist kaum noch Platz nach oben: ein ⟪Deckeneffekt⟫.',
      'Vergleich deine beiden Antworten zu Prozentpunkten: gleich? Rechne die Chancen nach: Wahrscheinlichkeit / (1 − Wahrscheinlichkeit). Grundlage 3b.',
      { short: 'was gleich ist' }),
    number('a3f', 'Wie groß ist der AME des Pflichtgefühls, in Prozentpunkten je Stufe, im Mittel über alle Befragten im Modell?', 5.4, 0.1,
      '5,4 Prozentpunkte (AME 0.054). Ein Mittel aus vielen Menschen wie B, bei denen wenig passiert, und wenigen wie A. Es gilt für die 2.758 (gewichtet) im Modell, also der Split-Teil mit gültigen Antworten. Der AME ist die mittlere Steigung der S-Kurve; eine ganze Stufe bringt meist etwas weniger (Grundlage 3c).',
      'Lies die Zeile `pflicht`, Spalte AME, mal 100.',
      { short: 'AME des Pflichtgefühls', help: 'Prozentpunkte, eine Kommazahl reicht.' }),
    choice('a3g', 'Welcher Satz gehört in einen Bericht für Leserinnen ohne Statistik?',
      [['gut', 'Je Stufe mehr Pflichtgefühl steigt die Wahrscheinlichkeit, wählen zu wollen, im Mittel um etwa 5 Prozentpunkte (mittlerer marginaler Effekt; eine ganze Stufe bringt meist etwas weniger) – bei Menschen, die ohnehin fast sicher wählen, weniger, bei Zögernden mehr.'],
        ['mal', 'Wer eine Stufe mehr Pflichtgefühl hat, geht 3,77-mal so wahrscheinlich wählen.'],
        ['alle', 'Eine Stufe mehr Pflichtgefühl erhöht bei allen die Wahlbeteiligung um 5,4 %.']], 'gut',
      'Genau: Prozentpunkte, „im Mittel“ wie beim ⟪AME⟫ und der Hinweis auf den Ausgangspunkt. Und „wollen“: Es geht um die Absicht, und das Modell vergleicht Menschen; ob eine Kampagne für mehr Pflichtgefühl wirkt, zeigt es nicht.',
      'Ein guter Satz nennt Prozentpunkte, sagt „im Mittel“ und spricht von der Absicht, nicht von der Beteiligung.',
      { short: 'Satz für den Bericht' }),
  ],
  a4: [
    number('a4a', 'Bei wie viel Prozent der Befragten im Modell liegt es richtig?', 95.1, 0.05,
      '95,1 % (Overall Percentage).',
      'Classification Table, Zeile Overall Percentage.',
      { short: 'Trefferquote', help: 'Prozent, aus `summary()`.' }),
    number('a4b', 'Bei wie viel Prozent derselben Befragten läge die Regel „alle wählen“ richtig?', 94.82, 0.05,
      '94,82 %: (12 + 2603) / 2758 × 100. Das Modell trifft nur 0,3 Prozentpunkte öfter. 94,82 % ist der Anteil derer, die wählen wollen, unter den 2.758 im Modell (dem Split-Teil mit gültigen Antworten bei allen drei Fragen), etwas mehr als die 94,17 % aus Aufgabe 1. Diesen Anteil der häufigeren Antwort nennt man ⟪Basisrate⟫.',
      'Tausch in der Vorlage aus Schritt 2: 12 und 2603 oben, 2758 unten (18 + 125 + 12 + 2603).',
      { short: 'Regel „alle wählen“', help: 'Prozent, zwei Kommastellen reichen.' }),
    number('a4c', 'Wie viel Prozent der Befragten, die nicht wählen wollen, erkennt das Modell?', 12.8, 0.25,
      '12,8 %: 18 von 143 (R rechnet mit ungerundeten Zellen, von Hand mit den gedruckten Zahlen kommen 12,6 heraus). Fast alle, die nicht wählen wollen, sagt das Modell als Wählende vorher. Dieser Anteil heißt ⟪Spezifität⟫: wie viele Nullen das Modell als 0 erkennt. Für die Einsen, die ⟪Sensitivität⟫, sind es 99,5 %.',
      'Classification Table, Zeile „würde nicht wählen“, Spalte % Correct.',
      { short: 'erkannt, wer nicht wählen will', help: 'Prozent, aus `summary()`.' }),
    number('a4d', 'Wie groß ist −2LL im Nullmodell (nur mit der Konstante)?', 1122.279, 0.05,
      '1.122,279 = 856,448 + 265,831, das −2LL des ⟪Nullmodells⟫. Das Modell senkt −2LL um 23,7 %; genau das ist McFadden R² (0,237).',
      'Tausch in der Vorlage aus Schritt 3: −2 Log Likelihood (856.448) und Chi-square (265.831).',
      { short: '−2LL im Nullmodell', help: 'Eine Zahl, die Kommastellen von R reichen.' }),
    choice('a4e', 'Welcher Satz zu Nagelkerke R² = 0,275 stimmt?',
      [['gut', 'Das Modell passt deutlich besser als eines ohne Prädiktoren; einen Anteil erklärter Varianz darf man daraus nicht lesen.'], ['prozent', 'Pflichtgefühl und Interesse erklären 27,5 % der Wahlabsicht.'], ['schlecht', 'Unter 0,5 ist ein Modell wertlos.']], 'gut',
      'Genau. Nach der groben Faustregel ist 0,275 brauchbar; als Prozent erklärter Varianz liest man ⟪Pseudo-R²⟫ nicht (Grundlage 4c).',
      'Pseudo-R² ist kein Anteil erklärter Varianz und hat keine harte Grenze. Grundlage 4c.',
      { short: 'Nagelkerke R²' }),
    choice('a4f', 'Was gehört in deinen Bericht?',
      [['beides', 'Das Modell trifft 95,1 %, aber die Regel „alle wählen“ schon 94,8 %; von denen, die nicht wählen wollen, erkennt es nur 12,8 %. −2LL sinkt deutlich (Omnibus-Test signifikant, Nagelkerke 0,275).'], ['nur', 'Das Modell ist mit 95 % Trefferquote sehr gut.']], 'beides',
      'Genau: die ⟪Trefferquote⟫ immer mit der Basisrate vergleichen, der einfachsten Regel, und die seltene Gruppe nennen. Der Zusammenhang ist trotzdem deutlich.',
      'Die Trefferquote allein täuscht bei seltenen Antworten: Nur gut 5 % wollen nicht wählen. Grundlage 4a.',
      { short: 'Bericht' }),
  ],
};

/** Pflichtaufgaben: Aufgabe 1 bis 3 (Aufgabe 4 ist Zusatz). */
export const REQUIRED: Question[] = [...QUESTIONS.a1, ...QUESTIONS.a2, ...QUESTIONS.a3];

/* ---------- Kurz überlegen in den Grundlagen ---------- */

/** Grundlage 1b: Auswahl, Festlegen, danach Auflösen (gleiche Auflösung für jede Wahl). */
export const K1B = {
  id: 'k1b-frage',
  label: 'Eine lineare Regression aus Sitzung 9 legt eine Gerade durch diese Anteile. Was sagt sie wohl für 18-Jährige voraus?',
  options: ['etwa 95 %', 'genau 100 %', 'mehr als 100 %'],
  resolution: 'Die Gerade sagt für 18-Jährige 106,6 % voraus, für alle unter 32 Jahren mehr als 100 %. Mehr als alle geht nicht.',
};
/** Grundlage 1c: Zahl, Prüfen. */
export const K1C_Q: Question = number('k1c-frage', 'Eine Gruppe hat die Chance 4. Wie viel Prozent der Gruppe sagen Ja?', 80, 0.5,
  'Genau: Chance 4 heißt „4 zu 1“, also 4 von 5 Personen: 80 %. Rechnung: 4 / (1 + 4) = 0,8.',
  'Chance 4 heißt: auf eine Person mit Nein kommen vier mit Ja. Wie viele von fünf sagen Ja? Rechne Chance / (1 + Chance).',
  { short: 'Chance 4 in Prozent', help: 'In Prozent, eine ganze Zahl reicht.' });
/** Grundlage 2b: Auswahl, Prüfen. */
export const K2B_Q: Question = choice('k2b-frage', 'Bei einem anderen Modell steht Exp(B) = 2. Was heißt das?',
  [['chance', 'Die Chance verdoppelt sich je Einheit'], ['wahrsch', 'Die Wahrscheinlichkeit verdoppelt sich je Einheit'], ['pp', 'Die Wahrscheinlichkeit steigt um 2 Prozentpunkte']], 'chance',
  'Genau. Exp(B) vervielfacht die Chance. Bei 50 % (Chance 1) wird daraus Chance 2, also 67 %, nicht 100 %.',
  'Exp(B) ist ein Faktor für die Chance (Ja zu Nein). Eine Wahrscheinlichkeit von 60 % kann sich nicht verdoppeln, das wären 120 %.',
  { short: 'Exp(B) = 2' });
/** Grundlage 3b: Auswahl, Festlegen, dann Auflösen im Bild B9. */
export const K3B = {
  id: 'k3b-frage',
  label: 'Bei wem sinkt die Wahrscheinlichkeit um mehr Prozentpunkte?',
  options: ['von 30 auf 40', 'von 70 auf 80', 'bei beiden gleich'],
  resolution: 'Der Logit sinkt bei beiden um 0,76, die Chance wird bei beiden mit 0,47 malgenommen. In Prozentpunkten verliert die 70-Jährige zwölfmal so viel: −14,4 statt −1,2. Oben auf der S-Kurve ist sie flach, in der Mitte steil.',
};
/** Grundlage 4a: Auswahl mit Auflösung. */
export const K4A = {
  id: 'k4a-frage',
  label: 'Wie viele der 415 Internetnutzenden (gewichtet), die das Smartphone nicht nennen, erkennt das Modell?',
  options: ['fast alle', 'etwa die Hälfte', 'fast keine'],
  resolution: 'Fast keine: 4 von 415 (0,9 %). Für fast alle Internetnutzenden liegt die vorhergesagte Wahrscheinlichkeit über 50 %, also sagt das Modell „Ja“. Nur bei den Ältesten fällt sie unter 50 % (ab etwa 90 Jahren).',
};

/* ---------- Sonderfälle der Rückmeldung ---------- */

/** Eine falsche Antwort, die einen eigenen Hinweis bekommt: eine Zahl (± tol) oder eine Option. */
export type Special = { at: number | string; tol?: number; text: string };
/** Sonderfälle je Frage-Id (aus den Spalten „Text falsch / Hinweis“ des Plans). */
export const SPECIAL: Record<string, Special[]> = {
  a1b: [
    { at: 0.94, tol: 0.01, text: 'Das ist der Mittelwert als Anteil; gefragt ist Prozent, also 94.' },
    { at: 71.38, tol: 0.1, text: 'Das sind Raw %, von allen Befragten.' },
  ],
  a1c: [{ at: 38.6, tol: 0.05, text: 'Das sind die, die nicht wählen wollen.' }],
  a1d: [
    { at: 16.9, tol: 0.05, text: 'Das ist die erste Stufe aus der Vorlage.' },
    { at: -4, tol: 0.05, text: 'Die größere Zahl zuerst.' },
  ],
  a1f: [
    { at: 1.59, tol: 0.01, text: 'Das ist die Vorlage für „stimme gar nicht zu“.' },
    { at: 0.012, tol: 0.001, text: 'Du hast „nicht wählen“ durch „wählen“ geteilt.' },
    { at: 98.8, tol: 0.05, text: 'Das ist der Anteil, nicht die Chance.' },
  ],
  a2b: [
    { at: 3.888, tol: 0.01, text: 'Das ist das Modell nur mit dem Pflichtgefühl; setz `pflicht + interesse` ein.' },
    { at: 1.326, tol: 0.005, text: 'Das ist B, nicht Exp(B).' },
    { at: 1.358, tol: 0.005, text: 'Das ist B, nicht Exp(B).' },
    { at: 0.27, tol: 0.01, text: 'Kehrwert; ist die 1 richtig kodiert und ist umgepolt?' },
  ],
  a2c: [
    { at: 'wahrsch', text: 'Mach die Probe an der ersten Stufe aus Aufgabe 1: 61,4 % × 3,8 wären 233 %. Exp(B) vervielfacht die Chance, nicht die Wahrscheinlichkeit. Grundlage 2b.' },
    { at: 'pp', text: 'Exp(B) ist ein Faktor, keine Differenz in Prozentpunkten. Grundlage 2b.' },
  ],
  a2d: [
    { at: -7.3, tol: 0.1, text: 'Das ist das Beispiel aus der Vorlage.' },
    { at: 1.405, tol: 0.005, text: 'Das ist der Faktor; gefragt ist die Veränderung in Prozent.' },
    { at: 276.5, tol: 1, text: 'Das ist das Pflichtgefühl.' },
  ],
  a3a: [
    { at: 0.614, tol: 0.01, text: 'Das ist die Vorlage mit 1 und 1.' },
    { at: 1.178, tol: 0.005, text: 'Das ist der Logit.' },
    { at: 0.765, tol: 0.005, text: 'Das ist die Wahrscheinlichkeit.' },
    { at: 76.5, tol: 0.1, text: 'Das ist die Wahrscheinlichkeit.' },
  ],
  a3b: [
    { at: 0.76, tol: 0.01, text: 'Das ist der Anteil; gefragt ist Prozent.' },
    { at: 38, tol: 0.1, text: 'Das ist die Vorlage mit 1 und 1.' },
  ],
  a3c: [{ at: 0.16, tol: 0.005, text: 'Mal 100 rechnen.' }],
  a3d: [
    { at: 16, tol: 0.15, text: 'Du hast die markierten Stellen noch nicht auf Person B gesetzt (3, 4 und 4, 4).' },
    { at: 0.029, tol: 0.002, text: 'Mal 100 rechnen.' },
  ],
  a3f: [
    { at: 0.054, tol: 0.001, text: 'R zeigt einen Anteil; das sind 5,4 Prozentpunkte.' },
    { at: 1.4, tol: 0.05, text: 'Das ist das Interesse.' },
  ],
  a3g: [
    { at: 'mal', text: 'Probe an Person A: 76,4 % × 3,77 wären 288 %.' },
    { at: 'alle', text: 'Der AME ist ein Mittelwert in Prozentpunkten, nicht „bei allen“ und nicht Prozent; außerdem misst die Frage die Absicht, nicht die Beteiligung.' },
  ],
  a4a: [{ at: 99.5, tol: 0.05, text: 'Das gilt nur für die, die wählen wollen.' }],
  a4b: [
    { at: 91.38, tol: 0.05, text: 'Das ist das Smartphone-Beispiel.' },
    { at: 94.17, tol: 0.05, text: 'Das ist der Anteil aus Aufgabe 1, über alle mit gültiger Wahlabsicht; die Regel muss man an denselben Befragten messen wie das Modell, also an der Classification Table.' },
    { at: 5.18, tol: 0.05, text: 'Das ist die Regel „alle nicht“.' },
  ],
  a4d: [
    { at: 2824.895, tol: 0.05, text: 'Das ist das Smartphone-Beispiel.' },
    { at: 856.448, tol: 0.05, text: 'Das ist −2LL des Modells selbst.' },
  ],
  'k1c-frage': [{ at: 400, tol: 0.5, text: 'Eine Chance ist kein Vielfaches einer Wahrscheinlichkeit. Mehr als 100 % gibt es nicht.' }],
};

/** The special case an answer hits, if it is wrong and matches one. */
export function specialFor(q: Question, answer: string | undefined): Special | undefined {
  if (judge(q, answer) !== 'wrong') return undefined;
  const list = SPECIAL[q.id] ?? [];
  if (q.kind === 'choice') return list.find(s => s.at === (answer ?? '').trim());
  const readings = answerNumbers(answer ?? '');
  return list.find(s => typeof s.at === 'number' && readings.some(x => Math.abs(x - (s.at as number)) <= (s.tol ?? 0) + 1e-9));
}

/** The question with the hint for this answer: a special case first, then the general hint. */
export function withSpecialHint(q: Question, answer: string | undefined): Question {
  const s = specialFor(q, answer);
  if (!s) return q;
  // Bei Auswahlfragen ersetzt der Sonderfall den allgemeinen Hinweis, bei Zahlen steht er davor.
  return { ...q, hint: q.kind === 'choice' ? s.text : `${s.text} ${q.hint}` };
}

/* ---------- Erst festlegen ---------- */

export const PREDICTIONS: Record<'a1' | 'a2' | 'a3' | 'a4', { id: string; prompt: string; options: string[]; resolution: string }> = {
  a1: { id: 'a1', prompt: 'Wie viel Prozent derer, die Wählen gar nicht für eine Bürgerpflicht halten, wollen trotzdem wählen?', options: ['unter 40 %', '40 bis 55 %', 'über 55 %'],
    resolution: 'Tatsächlich wollen 61,4 % derer, die Wählen gar nicht für eine Bürgerpflicht halten, trotzdem wählen.' },
  a2: { id: 'a2', prompt: 'Eine Stufe mehr Pflichtgefühl, bei gleichem Interesse: Mit welchem Faktor ändert sich wohl die Chance zu wählen?', options: ['etwa × 1,2', 'etwa × 4', 'etwa × 20'],
    resolution: 'Tatsächlich wird die Chance je Stufe mit 3,77 malgenommen, also knapp vervierfacht.' },
  a3: { id: 'a3', prompt: 'Beide bekommen eine Stufe mehr Pflichtgefühl. Bei wem steigt die Wahrscheinlichkeit zu wählen um mehr Prozentpunkte?', options: ['bei Person A', 'bei Person B', 'bei beiden gleich'],
    resolution: 'Tatsächlich bringt die Stufe bei Person A 16,0, bei Person B 2,9 Prozentpunkte; in Chancen bei beiden × 3,77.' },
  a4: { id: 'a4', prompt: 'Stell dir vor, ein Modell sagt für 95 von 100 Befragten richtig vorher, ob sie wählen wollen. Wie gut ist das?', options: ['sehr gut, fast immer richtig', 'kommt darauf an, wie oft man mit Raten richtig läge', 'schlecht'],
    resolution: 'Tatsächlich liegt das Modell aus Aufgabe 2 bei 95,1 % richtig, aber schon die Regel „alle wählen“ träfe 94,8 %.' },
};

/* ---------- Hilfe in drei Stufen ---------- */

export const HINTS: Record<'a1' | 'a2' | 'a3' | 'a4', [string, string, string]> = {
  a1: [
    'Die Kreuztabelle zeigt je Stufe, wie viel Prozent wählen wollen. Schau, wie groß die Schritte von Stufe zu Stufe sind und wie viel Platz bis 100 % bleibt. Eine Chance teilt „wählen“ durch „nicht wählen“.',
    'Valid % und mean= in der Ausgabe von Schritt 1. Die Prozente je Stufe in Schritt 2, Zeilen `row %`, Spalte „würde wählen“; daneben „würde nicht wählen“. In Schritt 3 und 4 tauschst du die markierten Zahlen gegen diese Prozente.',
    '94,17 % wollen wählen (mean=0.94). Je Stufe Pflichtgefühl: 61,4 %, 78,3 %, 94,8 %, 98,8 %. Die letzte Stufe bringt `98.8 - 94.8`, also 4 Prozentpunkte, weil oben kaum Platz ist. Chance bei „stimme voll zu“: `98.8 / 1.2` ergibt 82.33333, also „82 zu 1“.',
  ],
  a2: [
    'Welche Antworten 1, 0 oder fehlend werden, sagt die Regel in `rec()`. Das Modell spricht über die 1. Exp(B) ist ein Faktor für die Chance „wählen zu nicht wählen“. Bei zwei Prädiktoren gilt jeder Faktor bei gleichem Wert des anderen.',
    'Die Regel in `rec()` am Anfang der Vorlage, vor allem ihr letzter Teil. Nach dem Einsetzen von `pflicht + interesse`: „Dependent Variable Encoding“ für die 1, „Variables in the Equation“ Spalte Exp(B) für die Faktoren, `N:` oben in der Ausgabe. Für Prozent rechnest du (Exp(B) − 1) × 100.',
    '„Weiß nicht“ und „nicht wahlberechtigt“ werden mit `else=NA` fehlend und zählen nicht mit. Die 1 ist „würde wählen“. Mit `waehlen ~ pflicht + interesse`: pflicht B 1,326, Exp(B) 3,765 (Konfidenzintervall 3,154 bis 4,495); interesse B 0,340, Exp(B) 1,405, also `(1.405 - 1) * 100` = 40,5 % mehr Chance je Stufe. Satz: „Bei gleichem Interesse wird die Chance zu wählen mit jeder Stufe mehr Pflichtgefühl etwa 3,8-mal so groß.“ N = 2.758 (gewichtet), weil `pe09` nur einem Teil der Befragten (dem Split-Teil, gut zwei Drittel) gestellt wurde und Fälle mit fehlenden Werten herausfallen.',
  ],
  a3: [
    'Das Modell rechnet in Logits. Von dort geht es mit `exp()` zur Chance und mit Chance / (1 + Chance) zur Wahrscheinlichkeit. In Chancen wirkt eine Stufe überall gleich, in Prozentpunkten nicht.',
    'Schritt 1: drei Zahlen, Logit, Chance, Wahrscheinlichkeit (als Anteil). Schritt 2: vier Anteile für A, A+1, B, B+1; Prozentpunkte sind Differenzen mal 100. Schritt 3: Spalte AME, Zeile `pflicht`.',
    'Person A von Hand: Logit 1,178, Chance 3,248, Wahrscheinlichkeit 0,765, also 76,5 %. Mit `predict()` (in `profile` stehen `pflicht = c(2, 3, 3, 4)` und `interesse = c(2, 2, 4, 4)`): 0.7644409, 0.9243475, 0.9601851, 0.9891065. A gewinnt 16,0 Prozentpunkte, B 2,9. Gleich ist die ⟪Odds Ratio⟫, der Faktor für die Chance: × 3,77. AME 0.054, also im Mittel 5,4 Prozentpunkte (mittlere Steigung je Stufe; eine ganze Stufe bringt etwas weniger).',
  ],
  a4: [
    'Wenn fast alle wählen wollen, liegt man mit „alle wählen“ fast immer richtig. Vergleich das Modell mit dieser Regel. −2LL vergleicht man mit dem Nullmodell.',
    'Classification Table: Overall Percentage, die Zeile „würde nicht wählen“ und die vier Zellen. Model Summary: −2 Log Likelihood und Nagelkerke R Square. Omnibus Tests: Chi-square.',
    'Trefferquote 95,1 %, Regel „alle wählen“ `(12 + 2603) / 2758 * 100` = 94,82 %. Von 143 (gewichtet), die nicht wählen wollen, erkennt das Modell 18 (12,8 %). −2LL Nullmodell `856.448 + 265.831` = 1.122,279; das Modell senkt es um 265,831 (Omnibus-Test Sig. <.001), McFadden 0,237, Nagelkerke 0,275. Das Modell erklärt die Wahlabsicht deutlich, kann aber kaum vorhersagen, wer nicht wählen will.',
  ],
};

/* ---------- Beispieldaten der Grundlagen (keine ALLBUS-Daten) ---------- */

/** B1: Turm lm30 von zehn Befragten, von oben, zum Beispiel. */
export const TOWER = [1, 1, 0, 1, 1, 1, 0, 1, 1, 0];
/** B4: konstruierte Stufen (zum Beispiel) und gedachte gleich große Schritte. */
export const CEILING = { real: [50, 70, 88, 97], equal: [50, 70, 90, 110] };

/* ---------- Hilfe bei R-Fehlermeldungen ---------- */

/** Text mit Code-Stücken und Links, ohne JSX. */
export type Rich = (string | { code: string } | { href: string; text: string })[];
export const ERROR_HELP_TITLE = 'Hilfe: R meldet einen Fehler';
export const ERROR_HELP_CAPTION = 'Was R sagt und was du tust';
export const ERROR_HELP: { says: Rich; helps: Rich }[] = [
  { says: [{ code: 'konnte Funktion "logistic_regression" nicht finden' }, ' oder ', { code: 'konnte Funktion "%>%" nicht finden' }], helps: ['Den ', { href: '#r1', text: 'Startblock in „R lesen“' }, ' ausführen.'] },
  { says: [{ code: 'Variables not found in data: `waehlen` and `pflicht`.' }], helps: ['Die Variablen gibt es nur, wenn ', { code: 'mutate()' }, ' mit ', { code: 'rec()' }, ' in derselben Kette steht. Nimm die ganze Vorlage, auch den Teil „wie in Aufgabe 1“.'] },
  { says: [{ code: 'Dependent variable `pv01` must be binary: it has 8 distinct values.' }], helps: ['Links von ', { code: '~' }, ' steht eine Variable mit mehr als zwei Werten. Nimm die 0/1-Variable ', { code: 'waehlen' }, '.'] },
  { says: [{ code: 'Tibble columns must have compatible sizes.' }], helps: ['In ', { code: 'tibble()' }, ' hat ein ', { code: 'c()' }, ' mehr oder weniger Zahlen als das andere. Jede Spalte braucht vier Werte, einen je Person.'] },
  { says: [{ code: "Objekt 'age' nicht gefunden" }, ' (bei ', { code: 'predict()' }, ')'], helps: ['Die Spalten in ', { code: 'tibble()' }, ' müssen genau so heißen wie die Prädiktoren im Modell.'] },
  { says: [{ code: 'konnte Funktion "marginal_effect" nicht finden' }], helps: ['Schreibweise: ', { code: 'marginal_effects()' }, ' mit s am Ende.'] },
  { says: [{ code: 'konnte Funktion "Exp" nicht finden' }], helps: ['R unterscheidet Groß- und Kleinschreibung: ', { code: 'exp()' }, ' klein.'] },
  { says: [{ code: "Unerwartete(s) ','" }], helps: ['Kommazahlen in R mit Punkt: ', { code: '98.8 / 1.2' }, ', nicht ', { code: '98,8 / 1,2' }, '.'] },
  { says: [{ code: 'predict()' }, ' gibt Zahlen über 1, etwa ', { code: '4.499' }], helps: [{ code: 'type = "response"' }, ' fehlt; das sind Logits, keine Wahrscheinlichkeiten.'] },
  { says: ['Exp(B) deutlich unter 1, etwa 0,27'], helps: ['Richtung prüfen: Ist „würde wählen“ die 1, und sind ', { code: 'pe09' }, ' und ', { code: 'pa02a' }, ' mit ', { code: 'rules = "rev"' }, ' umgepolt? 0,27 ist der Kehrwert von 3,77.'] },
  { says: ['In RStudio erscheint ', { code: '+' }, ' und nichts passiert (in der Werkstatt: ', { code: 'unerwartetes Ende der Eingabe' }, ')'], helps: ['Eine Klammer ist nicht geschlossen. In RStudio mit Esc abbrechen, dann die Klammern zählen.'] },
];

/* ---------- Prüf dich selbst ---------- */

export const SELF_TEST: { question: string; options: string[]; answer: number; why: string }[] = [
  { question: 'Eine Gruppe hat die Wahrscheinlichkeit 75 %. Wie groß ist ihre Chance?', options: ['0,75', '3', '75'], answer: 1, why: 'Chance = 75 / 25 = 3, also „3 zu 1“ (Grundlage 1c).' },
  { question: 'In einem Modell steht für einen Prädiktor B = −0,5. Was gilt für Exp(B)?', options: ['größer als 1', 'genau 1', 'kleiner als 1'], answer: 2, why: 'Negatives B heißt: Der Logit sinkt, die Chance wird kleiner. Exp(−0,5) ist etwa 0,61 (Grundlage 2b).' },
  { question: 'Exp(B) = 2 für ein Merkmal. Eine Person hat die Wahrscheinlichkeit 60 %. Was gilt mit einer Einheit mehr?', options: ['120 %', 'Die Chance steigt von 1,5 auf 3, die Wahrscheinlichkeit auf 75 %', '62 %'], answer: 1, why: 'Exp(B) vervielfacht die Chance: 60 / 40 = 1,5, mal 2 ist 3, und 3 / (1 + 3) = 0,75 (Grundlagen 2b und 3a).' },
  { question: 'Dasselbe Exp(B) bringt Person X +15 Prozentpunkte und Person Y +2. Was ist wahrscheinlich?', options: ['X startet in der Mitte der S-Kurve, Y nahe 100 %', 'Das Modell ist falsch', 'Bei Y wirkt das Merkmal schwächer'], answer: 0, why: 'In Chancen wirkt es bei beiden gleich; in Prozentpunkten ist die S-Kurve in der Mitte steil und an den Rändern flach (Grundlage 3b).' },
  { question: 'Nur 3 % einer Stichprobe sagen Ja. Ein Modell trifft 97 % richtig. Was folgt daraus?', options: ['Das Modell ist sehr gut', 'Noch nichts: Die Regel „alle Nein“ trifft auch 97 %', 'Das Modell ist schlecht'], answer: 1, why: 'Bei seltenen Antworten erreicht schon die einfachste Regel eine hohe Trefferquote: Sie trifft so oft, wie die Basisrate angibt. Erst der Vergleich und −2LL zeigen, was das Modell leistet (Grundlage 4a).' },
];

/* ---------- Skript zum Mitnehmen ---------- */

export const SCRIPT_FILE = 'sitzung11.R';
export const SCRIPT_PARTS = ['start', 'r_modell', 'r_exp', 'r_predict', 'r_ame', 'a1f', 'a1k', 'a1r', 'a1c', 'a2', 'a2r', 'a3h', 'a3p', 'a3m', 'a4', 'a4r', 'a4l'];
/** Skript sitzung11.R: alle Vorlagen ohne Probier-Werkstätten, Marken stehen mit ihrem Beispielwert. */
export const SCRIPT = '# Sitzung 11: Logistische Regression\n# Statistikatlas, Methoden Ib, ALLBUS 2023 (ZA8831 v1.3.0), gewichtet mit wghtpew\n# Markierte Stellen aus dem Atlas stehen hier mit ihrem Beispielwert.\n\n'
  + SCRIPT_PARTS.map(k => `# ---- ${TEMPLATES[k].title} ----\n${parseMarks(TEMPLATES[k].code).code}\n`).join('\n');

/* ---------- Lernpfad, Kursplan (26.11.2026) ----------
   Kern im Reiter „Aufgaben“: Aufgabe 1 (a1, Fragen a1c, a1f, a1g) und Aufgabe 2 (a2, Fragen a2a, a2b, a2c). Übungsaufgaben:
   Übung 1 = a3 (bisher Aufgabe 3), Übung 2 = a4 (bisher Aufgabe 4), Übung 3 = u3 (Auszählen und Prozentpunkte: a1b, a1d, a1e),
   Übung 4 = u4 (Exp(B) in Prozent und wer im Modell steckt: a1a, a2d, a2e). Die Atlas-Seite nutzt QUESTIONS, HINTS, PREDICTIONS,
   SPECIAL, SELF_TEST und SCRIPT unverändert. */

/** Fragen je Abschnitt im Lernpfad. Übung 1 und 2 nehmen alle Fragen von a3 und a4. */
export const KERN_FRAGEN = {
  a1: ['a1c', 'a1f', 'a1g'], a2: ['a2a', 'a2b', 'a2c'], u3: ['a1b', 'a1d', 'a1e'], u4: ['a1a', 'a2d', 'a2e'],
} as const;

/**
 * Lernpfad: Wortlaut je Frage, Ersetzung für Ersetzung (Stamm, Optionen, Hilfe, Hinweis, Rückmeldungen und die Sonderfälle aus
 * SPECIAL; lernpfad/kapitel/k11/kapitel.js und bausteine.tsx). Gründe: Die Schritte zählen im Lernpfad anders (Aufgabe 1 und 2
 * haben ein Element zum Anfassen statt „Erst festlegen“, die Taschenrechner-Schritte haben keine Vorlage), und alle Fragen eines
 * Blocks stehen gleichzeitig da. Darum nennt kein Text einer Frage die Antwort einer anderen (Test in content.test.ts mit
 * src/tasks/kit/antwortLecks.ts). Für a3 und a4 (Übung 1 und 2) zählen die Schritte hier wie auf der Atlas-Seite; kapitel.js
 * rückt sie danach um eins nach („Erst festlegen“).
 */
export const TEXT_LERNPFAD: Record<string, [string, string][]> = {
  a1f: [[' Bei „stimme gar nicht zu“ war sie 1,59.', ' Bei „stimme gar nicht zu“ ist sie viel kleiner.'],
    ['Tausch in der Vorlage aus Schritt 4 die Zahlen: 98.8 und 1.2.', 'Teil in der Zeile „stimme voll zu“ Prozent „würde wählen“ durch Prozent „würde nicht wählen“, mit R als Taschenrechner wie in Schritt 3.'],
    ['Das ist die Vorlage für „stimme gar nicht zu“.', 'Das ist die Chance bei „stimme gar nicht zu“; gefragt ist „stimme voll zu“.']],
  a1g: [['Auf eine Person, die nicht wählen will, kommen etwa 82, die wählen wollen.', 'Auf eine Person, die nicht wählen will, kommen so viele, die wählen wollen, wie die Chance angibt.'],
    ['82 % wollen wählen.', 'So viel Prozent derer mit „stimme voll zu“ wollen wählen.'],
    ['Wählen ist 82-mal so wahrscheinlich wie bei „stimme gar nicht zu“.', 'Wählen ist bei „stimme voll zu“ um diesen Faktor wahrscheinlicher als bei „stimme gar nicht zu“.']],
  a1d: [['4,0 Prozentpunkte (98,8 − 94,8). Die erste Stufe brachte 16,9, die zweite 16,5.', '4,0 Prozentpunkte: „stimme voll zu“ minus „stimme eher zu“. Die Stufen davor brachten viel mehr.'],
    ['Tausch in der Vorlage aus Schritt 3 die Zahlen: 98.8 und 94.8.', 'Zieh in der Kreuztabelle aus Aufgabe 1 den Anteil bei „stimme eher zu“ vom Anteil bei „stimme voll zu“ ab, die größere Zahl zuerst.'],
    ['Das ist die erste Stufe aus der Vorlage.', 'Das ist die erste Stufe, von „stimme gar nicht zu“ zu „stimme eher nicht zu“.']],
  a1e: [['Oben ist kaum noch Platz: Bei 94,8 % fehlen bis 100 % nur 5,2 Prozentpunkte.', 'Oben ist kaum noch Platz: Bei „stimme eher zu“ fehlt bis 100 % nur noch wenig.'],
    ['läge „stimme voll zu“ bei 61,4 + 3 × 16,9 = 112,1 %.', 'läge „stimme voll zu“ über 100 %.'],
    ['Schau, wie weit 94,8 % von 100 % entfernt sind.', 'Schau, wie weit der Anteil bei „stimme eher zu“ von 100 % entfernt ist.']],
  a1a: [['In der Auszählung aus Aufgabe 1 stehen sie', 'In der Auszählung aus Übung 3 stehen sie']],
  // a2b: Die Zahl ohne Interesse (3,888) steht nicht in der Rückmeldung: Übung 4, Schritt 3 lässt sie selbst rechnen und fragt danach
  // (u4-ohne, Nachbesserung Aufgaben-Abgleich 28.11.2026, Gegenlesung Befund 4).
  a2b: [['Ohne Interesse waren es 3,888: Ein kleiner Teil des ⟪Zusammenhangs⟫ geht auf das Interesse zurück.', 'Das gilt bei gleichem Interesse. Was ohne das Interesse im Modell herauskommt, kannst du in Übung 4 nachrechnen.']],
  // a2c: Die Optionen nennen die Größe von a2b nicht (Gegenlesung K11, Befund 4); die richtige Option klingt nicht nach Wirkung, und die
  // Rückmeldung sagt, dass das Modell Menschen vergleicht (Befund 7).
  a2c: [['Bei gleichem Interesse wird die Chance zu wählen mit jeder Stufe mehr Pflichtgefühl etwa 3,8-mal so groß.', 'Bei gleichem Interesse ist die Chance zu wählen je Stufe mehr Pflichtgefühl so viel-mal so groß, wie Exp(B) angibt.'],
    ['3,8-mal so wahrscheinlich wählen.', 'so viel-mal so wahrscheinlich wählen, wie Exp(B) angibt.'],
    ['Mit jeder Stufe mehr Pflichtgefühl steigt die Wahrscheinlichkeit um 3,77 Prozentpunkte.', 'Mit jeder Stufe mehr Pflichtgefühl steigt die Wahrscheinlichkeit um so viele Prozentpunkte, wie Exp(B) angibt.'],
    ['und er gilt bei gleichem Interesse.', 'und er gilt bei gleichem Interesse. Das Modell vergleicht Menschen; ob mehr Pflichtgefühl jemanden zum Wählen bringt, zeigt es nicht.'],
    ['Mach die Probe an der ersten Stufe aus Aufgabe 1: 61,4 % × 3,8 wären 233 %.', 'Mach die Probe an einer Stufe aus Aufgabe 1: Schon bei „stimme gar nicht zu“ läge der Anteil mal Exp(B) weit über 100 %.']],
  a2d: [['Tausch in der Vorlage aus Schritt 3 die 0.927', 'Tausch in der Vorlage aus Schritt 2 die 0.927']],
  a3c: [['+16,0 Prozentpunkte: von 76,4 % auf 92,4 %.', '+16,0 Prozentpunkte: Person 2 minus Person 1, mal 100.']],
  a3e: [['Die Chance wird mit 3,77 malgenommen.', 'Die Chance wird bei beiden mit demselben Faktor malgenommen.'],
    ['Genau: A von 3,25 auf 12,2, B von 24,1 auf 90,8, beide × 3,77. Auch der Logit steigt bei beiden um 1,33. Nur in Prozentpunkten unterscheiden sie sich (16,0 gegen 2,9), weil', 'Genau: Bei beiden wird die Chance mit Exp(B) des Pflichtgefühls malgenommen, und der Logit steigt bei beiden um dasselbe B. Nur in Prozentpunkten unterscheiden sie sich, weil']],
  a3g: [['geht 3,77-mal so wahrscheinlich wählen.', 'geht knapp viermal so wahrscheinlich wählen.'],
    ['erhöht bei allen die Wahlbeteiligung um 5,4 %.', 'erhöht bei allen die Wahlbeteiligung um gut 5 %.'],
    ['Probe an Person A: 76,4 % × 3,77 wären 288 %.', 'Probe an Person A: Ihre Wahrscheinlichkeit mal knapp 4 läge weit über 100 %.']],
  a4b: [['Das Modell trifft nur 0,3 Prozentpunkte öfter.', 'Das Modell trifft nur wenig öfter.'],
    ['etwas mehr als die 94,17 % aus Aufgabe 1.', 'etwas mehr als der Anteil aller mit gültiger Wahlabsicht (Übung 3).'],
    ['Das ist der Anteil aus Aufgabe 1, über alle', 'Das ist der Anteil aus Übung 3, über alle']],
  a4f: [['Das Modell trifft 95,1 %, aber die Regel „alle wählen“ schon 94,8 %; von denen, die nicht wählen wollen, erkennt es nur 12,8 %.', 'Das Modell trifft kaum öfter als die Regel „alle wählen“, und von denen, die nicht wählen wollen, erkennt es nur wenige.']],
};

/** Ein Text einer Frage im Wortlaut des Lernpfads (Ersetzungen aus TEXT_LERNPFAD; Schrittnummern und Grundlage-Verweise macht kapitel.js). */
export const lernpfadText = (id: string, t: string) => (TEXT_LERNPFAD[id] ?? []).reduce((s, [a, b]) => s.split(a).join(b), t);

/** Lernpfad: Hilfe in drei Stufen je Abschnitt. Stufe 1 ohne Lösung; keine Stufe nennt die Antworten eines anderen Abschnitts. */
export const HINTS_LERNPFAD: Record<'a1' | 'a2' | 'a3' | 'a4' | 'u3' | 'u4', [string, string, string]> = {
  a1: [
    'Im Beispiel in Schritt 1 hast du einen Anteil in drei Sprachen geschrieben. Dieselben Sprachen brauchst du jetzt für die echte Kreuztabelle: Such zuerst die Zeile der Stufe, nach der gefragt ist, dann die Spalte.',
    'Die Anteile stehen in der Ausgabe von Schritt 2 in den Zeilen `row %`, Spalte „würde wählen“; daneben steht „würde nicht wählen“. Die Chance rechnest du in Schritt 3 mit R als Taschenrechner, Kommazahlen mit Punkt.',
    'Bei „stimme gar nicht zu“ wollen 61,4 % wählen. Bei „stimme voll zu“: `98.8 / 1.2` ergibt 82.33333, also „82 zu 1“: Auf eine Person, die nicht wählen will, kommen etwa 82, die wählen wollen.',
  ],
  a2: [
    'Im Beispiel in Schritt 1 hast du gesehen, was ein Faktor auf der S-Kurve tut. In der Ausgabe suchst du zuerst, welche Antwort die 1 ist, dann die Zeile des Prädiktors.',
    '„Dependent Variable Encoding“ zeigt, welche Antwort die 1 ist. Unter „Variables in the Equation“ stehen die Zeilen `pflicht` und `interesse`; Exp(B) steht vor dem Konfidenzintervall. In der Formel muss `pflicht + interesse` stehen.',
    'Die 1 ist „würde wählen“. Mit `waehlen ~ pflicht + interesse`: Exp(B) des Pflichtgefühls 3,765 (Konfidenzintervall 3,154 bis 4,495). Satz: „Bei gleichem Interesse wird die Chance zu wählen mit jeder Stufe mehr Pflichtgefühl etwa 3,8-mal so groß.“',
  ],
  a3: [
    HINTS.a3[0],
    HINTS.a3[1],
    'Person A von Hand: Logit 1,178, Chance 3,248, Wahrscheinlichkeit 0,765, also 76,5 %. Mit `predict()` (in `profile` stehen `pflicht = c(2, 3, 3, 4)` und `interesse = c(2, 2, 4, 4)`): 0.7644409, 0.9243475, 0.9601851, 0.9891065. A gewinnt 16,0 Prozentpunkte, B 2,9. Gleich ist die ⟪Odds Ratio⟫, der Faktor für die Chance: Exp(B) des Pflichtgefühls. AME 0.054, also im Mittel 5,4 Prozentpunkte (mittlere Steigung je Stufe; eine ganze Stufe bringt etwas weniger).',
  ],
  a4: [
    HINTS.a4[0],
    HINTS.a4[1],
    'Trefferquote 95,1 %, Regel „alle wählen“ `(12 + 2603) / 2758 * 100` = 94,82 %. Von 143 (gewichtet), die nicht wählen wollen, erkennt das Modell 18 (12,8 %). −2LL Nullmodell `856.448 + 265.831` = 1.122,279; das Modell senkt es um 265,831 (Omnibus-Test Sig. <.001), McFadden 0,237, Nagelkerke 0,275. Das Modell erklärt die Wahlabsicht deutlich, kann aber kaum vorhersagen, wer nicht wählen will.',
  ],
  u3: [
    'Bei einer 0/1-Variable ist der Mittelwert der Anteil der Einsen. Prozentpunkte sind die Differenz zweier Prozentzahlen. Für die Deutung hilft Teil 1 von Aufgabe 1, Schritt 1.',
    '`Valid %` in deiner Auszählung aus Schritt 2 rechnet nur mit gültigen Antworten. Für Schritt 3 brauchst du aus der Kreuztabelle von Aufgabe 1 die Zeilen „stimme eher zu“ und „stimme voll zu“, jeweils `row %` unter „würde wählen“.',
    '94,17 % wollen wählen (mean=0.94). Die letzte Stufe bringt 98,8 minus den Anteil bei „stimme eher zu“, also 4,0 Prozentpunkte, weil oben kaum Platz ist: ein ⟪Deckeneffekt⟫.',
  ],
  u4: [
    'Die Regel in `rec()` liest du Teil für Teil; ihr letzter Teil sagt, was mit allem anderen geschieht. Exp(B) ist ein Faktor, und ein Faktor von 1 heißt „bleibt gleich“. Für den Vergleich ohne das Interesse brauchst du zwei Ausgaben desselben Modells, einmal mit und einmal ohne `+ interesse`.',
    'Die Regel steht am Anfang der Vorlage aus Aufgabe 2. Exp(B) des Interesses steht in der Ausgabe aus Aufgabe 2, Zeile `interesse`; für Prozent rechnest du (Exp(B) − 1) × 100. Für Schritt 3 notierst du Exp(B) in der Zeile `pflicht`, löschst `+ interesse` und liest dieselbe Zeile noch einmal. `N:` steht oben in der Ausgabe.',
    '„Weiß nicht“ und „nicht wahlberechtigt“ werden mit `else=NA` fehlend und zählen nicht mit. `(1.405 - 1) * 100` = 40,5 % mehr Chance je Stufe Interesse. Ohne das Interesse ist Exp(B) des Pflichtgefühls 3,888, also etwas größer als mit dem Interesse: Ein kleiner Teil des Zusammenhangs ging auf das Interesse zurück. N = 2.758 (gewichtet), weil `pe09` nur einem Teil der Befragten (dem Split-Teil, gut zwei Drittel) gestellt wurde und Fälle mit fehlenden Werten herausfallen.',
  ],
};

/**
 * Lernpfad, Nachbesserung Aufgaben-Abgleich (28.11.2026, Gegenlesung Befund 4): neue Frage in Übung 4 zum alten Schritt a2-2
 * („Das Interesse dazunehmen“, jetzt „Ohne das Interesse“, Übung 4, Schritt 3). Zwei Modelle rechnen und Exp(B) vergleichen; die Zahl
 * ohne Interesse ist VOTE_MODEL_PFLICHT.expB (3,888, sitzung11-zahlen.R), die mit Interesse die Antwort von a2b (3,765). Die Rückmeldung
 * nennt darum nur 3,888, nie 3,765 (Fallstricke 14), und die Rückmeldung von a2b nennt 3,888 nicht mehr (TEXT_LERNPFAD).
 */
export const FRAGEN_LERNPFAD: { u4: Question[] } = {
  u4: [
    choice('u4-ohne', 'Was passiert mit Exp(B) des Pflichtgefühls, wenn das Interesse nicht im Modell ist?',
      [['groesser', 'Es wird etwas größer.'], ['kleiner', 'Es wird etwas kleiner.'], ['gleich', 'Es bleibt genau gleich.']], 'groesser',
      `Genau: Ohne das Interesse ist Exp(B) des Pflichtgefühls ${String(VOTE_MODEL_PFLICHT.expB).replace('.', ',')}, etwas größer als mit dem Interesse. Ein kleiner Teil des ⟪Zusammenhangs⟫ zwischen Pflichtgefühl und Wahlabsicht ging auf das Interesse zurück. Mit dem Interesse im Modell vergleicht Exp(B) Menschen mit gleichem Interesse: Das Interesse ist ⟪kontrolliert⟫.`,
      'Leg die Zeile `pflicht` der beiden Ausgaben nebeneinander: deine Notiz mit `+ interesse` und die neue ohne. Lies jeweils Exp(B), nicht B.',
      { short: 'Exp(B) ohne Interesse', help: 'Aus deinem Vergleich in Schritt 3.' }),
  ],
};

/** Auflösung der Festlegungen in Übung 1 und 2 (erscheint, wenn alle Fragen der Übung richtig sind); ohne Antworten anderer Abschnitte. */
export const AUFLOESUNG_LERNPFAD: Record<'a3' | 'a4', string> = {
  a3: 'Tatsächlich bringt die Stufe bei Person A 16,0, bei Person B 2,9 Prozentpunkte; in Chancen bei beiden derselbe Faktor.',
  a4: PREDICTIONS.a4.resolution,
};

/**
 * Lernpfad, Aufgaben-Abgleich (28.11.2026): „Erst festlegen“ als Schritt 1 der Übungen 3 und 4 (Schritt-Ids a1-p und a2-p wie bis zum
 * Kursplan in Aufgabe 1 und 2). Die alten Festlegungen (PREDICTIONS.a1: Anteil bei „stimme gar nicht zu“, PREDICTIONS.a2: Faktor des
 * Pflichtgefühls) fragen heute die Kernfragen a1c und a2b; darum neue Gegenstände in derselben Form (ein Anteil, ein Faktor) und neue
 * Ids. Die Auflösung erscheint erst, wenn alle Fragen der Übung richtig sind, und nennt nur Antworten der eigenen Übung (a1b, a2d);
 * Stamm und Optionen nennen keine Antwort (Test in content.test.ts, Zahlen in sitzung11-zahlen.R: 94,17 %; Exp(B) 1,405, 40,5 %).
 */
export const FESTLEGUNG_LERNPFAD: Record<'u3' | 'u4', { id: string; prompt: string; options: string[]; resolution: string }> = {
  u3: { id: 'u3-tipp', prompt: 'Wie viel Prozent aller Befragten, die eine gültige Antwort zur Wahlabsicht gegeben haben, wollen wählen?',
    options: ['unter 80 %', '80 bis 90 %', 'über 90 %'],
    resolution: `Über 90 %: Es sind ${String(VOTE_FREQ.validYes).replace('.', ',')} %. Nur knapp 6 von 100 Befragten mit gültiger Antwort wollen nicht wählen.` },
  u4: { id: 'u4-tipp', prompt: 'Eine Stufe mehr politisches Interesse, bei gleichem Pflichtgefühl: Um wie viel Prozent wächst wohl die Chance zu wählen?',
    options: ['um weniger als 10 %', 'um 10 bis 100 %', 'um mehr als 100 %'],
    resolution: `Um 10 bis 100 %: Exp(B) des Interesses ist ${String(VOTE_MODEL.interesse.expB).replace('.', ',')}, die Chance wächst je Stufe also um ${String(Math.round((VOTE_MODEL.interesse.expB - 1) * 1000) / 10).replace('.', ',')} %, bei gleichem Pflichtgefühl. Das sind Prozent der Chance, keine Prozentpunkte der Wahrscheinlichkeit.` },
};

/** Prüf dich selbst im Lernpfad: die Fragen der Atlas-Seite (Verweise auf Verstehen statt auf Grundlagen) und eine zur Wahrscheinlichkeit. */
const GRUNDLAGE_ZU: [string, string][] = [
  ['(Grundlagen 2b und 3a)', '(Verstehen zu Aufgabe 2 und Übung 1)'], ['(Grundlage 1c)', '(Verstehen zu Aufgabe 1)'],
  ['(Grundlage 2b)', '(Verstehen zu Aufgabe 2)'], ['(Grundlage 3b)', '(Verstehen zu Übung 1)'], ['(Grundlage 4a)', '(Verstehen zu Übung 2)'],
];
export const SELF_TEST_LERNPFAD: typeof SELF_TEST = [
  ...SELF_TEST.map(t => ({ ...t, why: GRUNDLAGE_ZU.reduce((s, [a, b]) => s.split(a).join(b), t.why) })),
  { question: 'In einer Gruppe ist die Wahrscheinlichkeit, wählen zu wollen, 0,9. Was heißt das?',
    options: ['Von 100 Menschen dieser Gruppe wollen etwa 90 wählen.', 'Auf eine Person, die nicht wählen will, kommen 0,9, die wählen wollen.', 'Jede Person der Gruppe hat sich zu 90 % entschieden.'],
    answer: 0,
    why: 'Die Wahrscheinlichkeit ist der Anteil, mit dem etwas auf lange Sicht eintritt: 90 von 100. Die Chance wäre 90 zu 10, also 9 (Verstehen zu Aufgabe 1). Über eine einzelne Person sagt der Anteil nichts.' },
];

/* ---------- Lernpfad, Übung 5: Wiederholung „Sitzung 7 bis 11 verknüpfen“ (28.11.2026, .superpowers/sdd/klausurnah/auftrag.md) ----------
   Freiwillige Übung am Ende des Kapitels ohne Lernjournal und ohne ALLBUS-Datei: Kontrollfragen zwischen den Sitzungen, keine Prüfungsaufgaben.
   Schwerpunkt Sitzung 7 bis 11, mit Rückgriffen auf Sitzung 1 bis 6 (Skalenniveau, fehlende Werte, Umpolen, p). Je Schritt eine Liste
   (Schritt-Ids u5-1 bis u5-3). Die eine Zahl: B eines Dummys = Unterschied der Gruppenmittelwerte aus Sitzung 7 (3,688 und 4,348,
   gewichtet; B = 0,660, nachgerechnet in sitzung11-zahlen.R). Keine Antwort einer anderen Frage dieses Kapitels (Lecktest in content.test.ts).
   Die Rückmeldungen falscher Optionen (wrongByOption, specialInput) zeigt PRUEFEN in lernpfad/kapitel/k11/bausteine.tsx. */
export const WIEDERHOLUNG_ABITUR = { ohne: 3.688, mit: 4.348, b: 0.66 };
export const FRAGEN_WIEDERHOLUNG: Record<'u5-1' | 'u5-2' | 'u5-3', Question[]> = {
  'u5-1': [
    choice('u5-verfahren', 'Ordne zu: Welches Verfahren passt zu A, B und C in der Tabelle oben?', [
      ['b', 'A: t-Test. B: ein t-Test für jedes der zehn Paare von Wohnorten. C: lineare Regression.'],
      ['c', 'A: t-Test. B: Pearson-r mit dem Wohnort als Zahl von 1 bis 5. C: logistische Regression.'],
      ['a', 'A: t-Test. B: ANOVA mit Tukey-Test. C: logistische Regression.'],
    ], 'a',
    'Genau. A: das Vertrauen auf einer Skala von 1 bis 7, wie ⟪metrisch⟫ behandelt, in zwei Gruppen, also der ⟪t-Test⟫ (Sitzung 7, Aufgabe 2). B: fünf Gruppen, also die ⟪ANOVA|anova⟫ mit anschließendem Tukey-Test (Sitzung 7, Übung 3). C: eine ⟪0/1-Variable|dichotom⟫ als abhängige Variable, also die ⟪logistische Regression⟫ (Aufgabe 2 hier). Wie in Sitzung 6 entscheidet das ⟪Skalenniveau⟫, jetzt vor allem das der abhängigen Variable, dazu die Zahl der Gruppen.',
    'Frag zuerst: Welche Variable ist die abhängige, und welches Skalenniveau hat sie? Dann: Wie viele Gruppen hat die andere?',
    { short: 'Verfahren zuordnen', wrongByOption: {
      b: 'Zehn t-Tests nacheinander machen es leicht, dass einer nur durch Zufall signifikant wird. Darum erst die ANOVA, dann Tukey (Sitzung 7, Übung 3). Und für eine 0/1-Variable läuft eine Gerade über 100 % hinaus; dafür gibt es die logistische Regression (Aufgabe 1 und 2 hier).',
      c: 'Die Wohnorte sind Gruppen, ihre Codes 1 bis 5 haben keine gleichen Abstände. Pearson-r würde so tun als ob. Die Mittelwerte mehrerer Gruppen vergleicht die ANOVA (Sitzung 7, Übung 3; Skalenniveau aus Sitzung 2).',
    } }),
    number('u5-dummy', 'In Sitzung 7 vertrauten Menschen ohne Abitur dem Bundestag im Mittel mit 3,688, Menschen mit Abitur mit 4,348 (gewichtet). Eine lineare Regression sagt das Vertrauen mit dem Dummy `abitur` vorher (1 = mit Abitur, 0 = ohne). Welches B steht bei `abitur`?', WIEDERHOLUNG_ABITUR.b, 0.005,
      'Stimmt: B = 4,348 − 3,688 = 0,66. Bei einem einzigen ⟪Dummy⟫ ist B der Unterschied der beiden Gruppenmittelwerte, derselbe wie beim t-Test in Sitzung 7, Aufgabe 1 und 2. Die ⟪Konstante⟫ ist der Mittelwert der ⟪Referenzgruppe⟫, hier ohne Abitur, denn für sie ist der Dummy 0. Mehr in Sitzung 9, Aufgabe 1 (Konstante und B) und Sitzung 10, Aufgabe 2 (Dummy und Referenzgruppe).',
      'Für die Gruppe ohne Abitur ist der Dummy 0, für die mit Abitur 1. Um wie viel ändert sich die Vorhersage, wenn der Dummy von 0 auf 1 springt?',
      { short: 'B eines Dummys', specialInput: Object.fromEntries([
        ...['3,688', '3.688'].map(k => [k, 'Das ist der Mittelwert der Gruppe ohne Abitur. Für sie ist der Dummy 0; im Modell ist das die ⟪Konstante⟫. B ist der Schritt von dort zur Gruppe mit Abitur.']),
        ...['4,348', '4.348'].map(k => [k, 'Das ist der Mittelwert der Gruppe mit Abitur, also Konstante plus B. B allein ist der Schritt von der Gruppe ohne zur Gruppe mit Abitur.']),
        ...['-0,66', '-0.66', '−0,66', '-0,660', '-0.660', '−0,660'].map(k => [k, 'Der Betrag stimmt, die Richtung nicht: Der Dummy ist 1 für die Gruppe mit Abitur, und die vertraut im Mittel mehr. Der t-Test in Sitzung 7 rechnete „ohne minus mit“ und druckte darum ein Minus.']),
      ]) }),
    choice('u5-kontrolle', 'In Sitzung 6, Übung 2 hast du r getrennt für West und Ost gerechnet. In Sitzung 10, Aufgabe 1 kam die Lage Deutschlands mit `+` ins Modell. Was haben beide Wege gemeinsam?', [
      ['b', 'Beide teilen die Befragten in Gruppen und rechnen je Gruppe ein eigenes Modell.'],
      ['a', 'Beide schauen auf den Zusammenhang bei gleichem Wert der dritten Variable.'],
      ['c', 'Beide werfen die Befragten heraus, die die dritte Variable verzerren.'],
    ], 'a',
    'Genau. In Sitzung 6 hast du innerhalb jedes Landesteils gerechnet; in Sitzung 10 hält das Modell die ⟪Kontrollvariable⟫ rechnerisch gleich: B von `lage` gilt bei gleicher Einschätzung der Lage Deutschlands. Beides prüft, ob eine ⟪Drittvariable⟫ hinter dem Zusammenhang steckt. Mehr in Sitzung 6, Übung 2 und Sitzung 10, Aufgabe 1.',
    'Überleg, welche Befragten in Sitzung 6 jeweils zusammen gerechnet wurden und was „bei gleichem …“ in Sitzung 10 heißt.',
    { short: 'Eine dritte Variable prüfen', wrongByOption: {
      b: 'Das stimmt nur für Sitzung 6. In Sitzung 10 stehen alle Befragten in einem Modell, die Lage Deutschlands steht mit `+` darin. Mehr in Sitzung 10, Aufgabe 1.',
      c: 'Herausgeworfen wird niemand; alle mit gültigen Antworten bleiben drin. Überleg, wen beide Wege miteinander vergleichen.',
    } }),
  ],
  'u5-2': [
    choice('u5-p', 'Was heißt p beim t-Test in Sitzung 7, verglichen mit p beim Chi-Quadrat-Test in Sitzung 5?', [
      ['a', 'Dieselbe Logik: Wie selten wäre ein mindestens so großer Unterschied in einer Welt, in der es keinen gibt?'],
      ['b', 'Beim t-Test sagt p, wie groß der Unterschied der Mittelwerte ist.'],
      ['c', 'Beim t-Test rechnet p in der Welt mit dem gemessenen Unterschied, beim Chi-Quadrat-Test in der Welt ohne Zusammenhang.'],
    ], 'a',
    'Genau. Bei beiden Tests rechnet der ⟪p-Wert⟫ in der Welt der ⟪Nullhypothese⟫: in Sitzung 5 ohne Zusammenhang, in Sitzung 7 ohne Unterschied der Mittelwerte. Beim t-Test kommt der Abstand als t-Wert daher, der Unterschied geteilt durch seinen ⟪Standardfehler⟫. Ist ein so großer Wert dort selten, heißt das Ergebnis ⟪signifikant|signifikanzniveau⟫. Mehr in Sitzung 5, Aufgabe 3 und Sitzung 7, Aufgabe 2.',
    'Denk an Sitzung 5: Aus welcher Welt hast du dort die Stichproben gezogen? Gilt das beim t-Test anders?',
    { short: 'p in Sitzung 5 und 7', wrongByOption: {
      b: 'Wie groß ein Unterschied ist, sagen der Unterschied selbst und eine ⟪Effektstärke|effektgroesse⟫ wie ⟪Hedges\' g|hedges-g⟫ (Sitzung 7), so wie V in Sitzung 6. p hängt auch an der Zahl der Befragten: Bei sehr vielen wird auch ein kleiner Unterschied signifikant (Sitzung 7, Übung 2).',
      c: 'Der gemessene Unterschied ist das, was geprüft wird; p rechnet in einer anderen Welt. Denk an Sitzung 5: Woraus hast du dort die Stichproben gezogen?',
    } }),
    choice('u5-null', 'Das 95-%-Konfidenzintervall eines B in einer linearen Regression reicht von unter 0 bis über 0. Was heißt das?', [
      ['b', 'B ist 0: Es gibt sicher keinen Zusammenhang, denn ein nicht signifikantes B wird als 0 gelesen.'],
      ['c', '95 % der Befragten liegen mit ihrem Wert zwischen den beiden Grenzen des Intervalls.'],
      ['a', 'Ein Zusammenhang von null ist mit den Daten vereinbar: B ist nicht signifikant, aber deshalb nicht sicher 0.'],
    ], 'a',
    'Genau. Das ⟪Konfidenzintervall⟫ umfasst die Werte, die mit den Daten vereinbar sind; liegt die 0 darin, ist B auf dem Niveau von 5 % nicht ⟪signifikant|signifikanzniveau⟫. „Nicht signifikant“ heißt aber nicht „gleich null“: Ein kleiner Zusammenhang kann da sein, nur zu unsicher geschätzt, etwa bei kleinen Gruppen. Mehr in Sitzung 7, Aufgabe 2 und Übung 6 und in Sitzung 10, Aufgabe 2.',
    'Denk an Sitzung 7: Wofür steht ein Konfidenzintervall, für die Befragten oder für die geschätzte Zahl? Und was folgt, wenn die 0 darin liegt?',
    { short: 'Ein Intervall mit der 0', wrongByOption: {
      b: '„Nicht signifikant“ heißt nicht „kein Zusammenhang“. Das Intervall reicht auch über 0 hinaus: Ein Zusammenhang in beide Richtungen ist ebenso vereinbar. Mehr in Sitzung 7, Übung 2 und 6.',
      c: 'Das Intervall gilt für B, nicht für die Befragten: Es sagt, wo B mit den Daten vereinbar liegt. Wie weit die Befragten streuen, zeigt die Standardabweichung. Mehr in Sitzung 7, Aufgabe 2.',
    } }),
    choice('u5-exp', 'B in der linearen Regression (Sitzung 9) und Exp(B) in der logistischen Regression: Welcher Satz trifft beide?', [
      ['c', 'Exp(B) ist dasselbe wie B, nur in Prozent ausgedrückt: Exp(B) = 1,5 hieße 1,5 % mehr.'],
      ['a', 'B sagt, um wie viele Punkte der Skala die Vorhersage je Einheit steigt; Exp(B) sagt, mit welchem Faktor die Chance je Einheit malgenommen wird.'],
      ['b', 'Beide sagen, um wie viele Prozentpunkte die Wahrscheinlichkeit je Einheit steigt; Exp(B) ist nur die genauere Fassung.'],
    ], 'a',
    'Genau. B wird zur Vorhersage addiert: je Einheit so viele Punkte der Skala mehr (Sitzung 9, Aufgabe 1). ⟪Exp(B)|odds-ratio⟫ wird mit der ⟪Chance|odds⟫ malgenommen: Über 1 steigt sie, unter 1 sinkt sie. Wie viele ⟪Prozentpunkte⟫ das bringt, hängt davon ab, wo jemand auf der S-Kurve startet. Mehr in Aufgabe 2 und Übung 1 hier.',
    'Denk an die Formel aus Sitzung 9, Vorhersage = Konstante + B × Wert, und an die Chance aus Aufgabe 1 hier: Wird je Einheit etwas addiert oder malgenommen?',
    { short: 'B und Exp(B)', wrongByOption: {
      b: 'B der linearen Regression zählt Punkte auf der Skala der abhängigen Variable. Und Exp(B) bringt nicht überall gleich viele Prozentpunkte: Derselbe Faktor bringt je nach Ausgangspunkt verschieden viele. Mehr in Übung 1 hier.',
      c: 'B der logistischen Regression ist ein Schritt im ⟪Logit⟫; Exp(B) macht daraus einen Faktor für die Chance. Als Veränderung der Chance in Prozent liest du ihn erst mit (Exp(B) − 1) × 100. Mehr in Übung 4 hier.',
    } }),
  ],
  'u5-3': [
    choice('u5-n', 'In der „Sample Size Matrix“ von Sitzung 7, Übung 4 stand nicht überall dieselbe Zahl. Ein Modell mit mehreren Prädiktoren hat dagegen ein einziges N. Warum?', [
      ['a', 'Die Matrix zählt je Paar alle mit gültigen Antworten bei diesen zwei Variablen; im Modell steckt nur, wer bei allen Variablen des Modells gültig geantwortet hat.'],
      ['b', 'Das Modell ist gewichtet und die Matrix nicht; das Gewicht gleicht die Zahlen der Paare zu einem N an.'],
      ['c', 'Das Modell zieht eine Stichprobe, damit alle Prädiktoren gleich viele Befragte haben und sich vergleichen lassen.'],
    ], 'a',
    'Genau: In der Matrix gilt der ⟪paarweise Ausschluss|ausschluss⟫, im Modell der ⟪fallweise Ausschluss|ausschluss⟫. Jede Variable bringt ihre eigenen ⟪fehlenden Werte|fehlende-werte⟫ mit (Sitzung 1). Je mehr Variablen, desto kleiner N; darum gehört N in jeden Bericht. Mehr in Sitzung 7, Übung 4 und Sitzung 10, Aufgabe 1.',
    'Denk an Sitzung 1: Jede Variable hat ihre eigenen fehlenden Werte. Wer zählt in einem Paar mit, wer in einem Modell mit vier Variablen?',
    { short: 'N in Matrix und Modell', wrongByOption: {
      b: 'Das Gewicht ändert, wie viel jemand zählt, nicht, wer mitzählt (Sitzung 6). Überleg, wer in einem Paar der Matrix mitzählt und wer im Modell.',
      c: 'Gezogen wird nichts; es zählen alle, die bei den Variablen des Modells gültig geantwortet haben. Überleg, warum das je nach Paar und Modell verschieden viele sind.',
    } }),
    choice('u5-polung', 'Vergessenes Umpolen: In Sitzung 6 hätte es bei Pearson-r geschadet, in Sitzung 8 bei einem Index aus mehreren Aussagen. Was passiert jeweils?', [
      ['b', 'In beiden Fällen dreht sich nur das Vorzeichen: r wird negativ, der Index zeigt in die andere Richtung, sonst ändert sich nichts.'],
      ['c', 'Bei r sinkt der Betrag, weil die Codes nicht mehr zusammenpassen; beim Index ändert sich nichts, weil der Mittelwert die Richtung ausgleicht.'],
      ['a', 'Bei r dreht sich nur das Vorzeichen; im Index heben sich die andersherum gefragten Aussagen und die übrigen teilweise auf, und Cronbachs α sinkt.'],
    ], 'a',
    'Genau. Bei zwei Variablen kehrt ⟪Umpolen⟫ nur die Richtung um; der Betrag von r bleibt. Im ⟪Mittelwertindex⟫ aber mischt man Aussagen, bei denen ein hoher Wert Gegenteiliges heißt: Sie gleichen sich aus, ihre ⟪Trennschärfe⟫ wird negativ, und ⟪Cronbachs α⟫ fällt. Mehr in Sitzung 6, Übung 1 und Sitzung 8, Übung 1.',
    'Überleg einmal für zwei Variablen und einmal für einen Mittelwert aus sechs Aussagen, von denen zwei andersherum gefragt sind.',
    { short: 'Vergessenes Umpolen', wrongByOption: {
      b: 'Für r stimmt das. Ein Index ist aber ein Mittelwert über mehrere Aussagen: Läuft eine davon andersherum, hebt sie die anderen teilweise auf. Mehr in Sitzung 8, Übung 1.',
      c: 'Umpolen ändert weder Antworten noch Abstände, darum bleibt der Betrag von r gleich. Und ein Mittelwert gleicht Richtungen nicht aus, er mischt sie. Mehr in Sitzung 6, Übung 1 und Sitzung 8, Übung 1.',
    } }),
    choice('u5-ursache', 'Das Modell in Sitzung 10, Übung 1 berücksichtigt vier Eigenschaften zugleich. Was darfst du danach über Ursachen sagen?', [
      ['b', 'Was nach vier berücksichtigten Eigenschaften bleibt, ist eine Ursache, denn alles andere ist herausgerechnet.'],
      ['a', 'Immer noch nichts Sicheres: Es kann weitere Drittvariablen geben, und die Richtung bleibt offen.'],
      ['c', 'Mit einem signifikanten B ist die Ursache belegt, weil der Zufall ausgeschlossen ist.'],
    ], 'a',
    'Genau. Ein Modell zeigt ⟪Zusammenhänge|zusammenhang⟫. Was nicht im Modell steht, kann weiter mitwirken, und ob das eine zum anderen führt oder umgekehrt, sagen die Daten nicht. Das galt schon für die Kreuztabelle in Sitzung 5, Aufgabe 2 und für r in Sitzung 6. Mehr in Sitzung 10, Aufgabe 1 und Übung 1.',
    'Denk an Sitzung 5, Aufgabe 2: Was zeigt eine Tabelle, was nicht? Ändert ein Modell mit mehr Variablen daran etwas Grundsätzliches?',
    { short: 'Modell und Ursache', wrongByOption: {
      b: 'Auch nach vier Eigenschaften kann eine fünfte fehlen, und die Richtung bleibt offen. Eine Regression zeigt Zusammenhänge, keine ⟪Ursachen|kausalitaet⟫. Mehr in Sitzung 10, Aufgabe 1.',
      c: 'Signifikant heißt nicht verursacht: p sagt nichts darüber, woher ein Zusammenhang kommt. Mehr in Sitzung 5, Aufgabe 2 und Sitzung 7, Aufgabe 2.',
    } }),
  ],
};
