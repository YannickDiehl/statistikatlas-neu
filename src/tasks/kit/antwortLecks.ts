// Leck-Prüfung für die Fragen eines Kapitels (Kursplan 26.11.2026, Fallstricke 11 und 14 in docs/entwicklung/arbeitsregeln/fallstricke.md):
// Im Lernpfad stehen alle Fragen eines Schritts gleichzeitig da, und Rückmeldungen erscheinen, sobald eine Frage geprüft ist.
// Darum darf kein Text einer Frage (Stamm, Optionen, Hilfe, Hinweis, Rückmeldungen) und keine Hilfe der Stufe 1 die Antwort einer
// anderen Frage nennen. Das Kapitel liefert seine Fragen und, je Frage, die Texte in seinem eigenen Format (Sonderfälle heißen in
// jedem Kapitel etwas anders); dieser Teil findet die Lecks. Zuerst gebraucht in K08 (src/chapter/s08/content.test.ts), dann K09.
// Umschreibungen einer Auswahl-Antwort findet diese Prüfung nicht; dafür bleibt das Gegenlesen.

/** Was eine Frage mindestens mitbringt (wie `Question` in src/chapter/answers.ts). */
export type LeckFrage = {
  id: string;
  kind: string;
  target?: unknown;
  tolerance?: number;
  options?: { value: string; label: string }[];
};

const deZahl = (x: number, d: number) => x.toFixed(d).replace('.', ',');
const tausend = (x: number) => (Number.isInteger(x) && Math.abs(x) >= 1000 ? [String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '.')] : []);

/**
 * Schreibweisen einer Zahl, die als Antwort zählen würden (nachgebessert nach der Gegenlesung K09, F2):
 *  - R-Schreibweise wie `String()` und mit 1 bis 3 Nachkommastellen samt Endnullen („0.060“), soweit die Toleranz es trifft,
 *  - deutsche Schreibweise mit 0 bis 3 Nachkommastellen, soweit die gerundete Zahl die Toleranz trifft,
 *  - Tausenderpunkt bei ganzen Zahlen,
 *  - bei Anteilen unter 1 die Prozentform („46,5“ für 0,465; ohne Nachkommastelle nur mit Prozentzeichen, „6 %“),
 *  - bei negativen Zahlen auch mit echtem Minus (−) und den Betrag ohne Vorzeichen („0,14“ für −0,140).
 */
export function zahlTokens(target: number, tolerance = 0): string[] {
  const trifft = (d: number, x = target, tol = tolerance) => Math.abs(Math.round(x * 10 ** d) / 10 ** d - x) <= tol + 1e-9;
  const dot = [1, 2, 3].filter(d => trifft(d)).map(d => target.toFixed(d));
  const prozent = Math.abs(target) < 1 && target !== 0
    ? [0, 1].filter(d => trifft(d, target * 100, 100 * tolerance + 0.05)).flatMap(d => (d === 0 ? [`${deZahl(target * 100, 0)} %`, `${deZahl(target * 100, 0)}%`] : [deZahl(target * 100, d)]))
    : [];
  const roh = [String(target), ...tausend(target), ...dot, ...[0, 1, 2, 3].filter(d => trifft(d)).map(d => deZahl(target, d)), ...prozent];
  const mitMinus = roh.flatMap(t => (t.startsWith('-') ? [t, '−' + t.slice(1)] : [t]));
  const betrag = target < 0 ? zahlTokens(-target, tolerance) : [];
  // Eine einzelne Ziffer ohne Komma („0“, „5“) ist kein brauchbares Stück; sie steht in fast jedem Text.
  return [...new Set([...mitMinus, ...betrag])].filter(t => !/^[−-]?\d$/.test(t));
}

/** Die Antwort einer Frage als Text: bei Zahlen die Schreibweisen aus `zahlTokens`, bei Auswahlfragen die richtige Option. */
export function antwortTokens(q: LeckFrage, umschreiben: (t: string) => string = t => t): string[] {
  if (q.kind === 'number' && typeof q.target === 'number') return zahlTokens(q.target, q.tolerance ?? 0);
  if (q.kind === 'choice') {
    const o = q.options?.find(x => x.value === q.target);
    return o ? [umschreiben(o.label)] : [];
  }
  return [];
}

/** Nennt `text` das Stück `tok`? Zahlen nur als ganze Zahl (nicht als Teil von 0,4652, 10,465 oder 38,56 und nicht im Datum 26.11.2026). */
export function nennt(text: string, tok: string): boolean {
  if (!tok) return false;
  const e = tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const zahl = /\d$/.test(tok) ? '|[,.]\\d' : '';
  // Ziffern direkt hinter Buchstaben gehören zu Variablennamen (dw15, pt03), nicht zu Antwortwerten.
  return new RegExp(`(?<![\\p{L}\\d,.])${e}(?![\\d]${zahl})`, 'u').test(text);
}

export type LeckPruefung<Q extends LeckFrage> = {
  /** Alle Fragen, die geprüft werden (Kern und Übungen). */
  fragen: Q[];
  /** Die sichtbaren Texte einer Frage als `[Ort, Text]` (im Wortlaut der Seite, also nach Ersetzungen). */
  texte: (q: Q) => [string, string][];
  /** Was die Antwort verrät; Standard `antwortTokens`. Für Auswahlfragen mit kurzen Optionen („6“) ein eigenes Stück wie „Stufe 6“. */
  antwort?: (q: Q) => string[];
  /** Abgeleitete Lecks je Frage-Id, etwa eine Differenz, aus der die Antwort folgt. */
  abgeleitet?: Record<string, string[]>;
  /** Ausnahmen mit Grund: `x` darf die Antwort von `geber` nennen (etwa weil die Vorlage des Schritts sie ohnehin zeigt). */
  erlaubt?: (x: Q, geber: Q) => boolean;
  /** Weitere Texte, die immer sichtbar sind, etwa die Hilfe der Stufe 1 je Abschnitt: `[Ort, Text]`. */
  immer?: [string, string][];
};

/**
 * Liste aller Lecks („a1d Stamm nennt die Antwort von a1b: „0,465““). Leer heißt: keine Frage verrät eine andere.
 * Ein Text darf die Antwort seiner eigenen Frage nennen.
 */
export function antwortLecks<Q extends LeckFrage>({ fragen, texte, antwort, abgeleitet = {}, erlaubt = () => false, immer = [] }: LeckPruefung<Q>): string[] {
  const lecks: string[] = [];
  const tokensVon = (q: Q) => [...(antwort ? antwort(q) : antwortTokens(q)), ...(abgeleitet[q.id] ?? [])];
  for (const geber of fragen) {
    for (const tok of tokensVon(geber)) {
      for (const x of fragen) {
        if (x === geber || erlaubt(x, geber)) continue;
        for (const [wo, t] of texte(x)) if (nennt(t, tok)) lecks.push(`${x.id} ${wo} nennt die Antwort von ${geber.id}: „${tok}“`);
      }
      for (const [wo, t] of immer) if (nennt(t, tok)) lecks.push(`${wo} nennt die Antwort von ${geber.id}: „${tok}“`);
    }
  }
  return lecks;
}

/** Wortlaut-Ersetzungen `[alt, neu]` nacheinander anwenden (wie `TEXT_LERNPFAD` in den Kapiteln). */
export const ersetze = (t: string, paare: [string, string][] = []) => paare.reduce((s, [a, b]) => s.split(a).join(b), t);

/** Ersetzungen, deren alter Wortlaut in den Texten der Frage nicht (mehr) vorkommt: Dann ist eine Ersetzung veraltet. */
export function veralteteErsetzungen(paare: Record<string, [string, string][]>, alleTexte: (id: string) => string): string[] {
  const aus: string[] = [];
  for (const [id, liste] of Object.entries(paare)) {
    const alle = alleTexte(id);
    for (const [a] of liste) if (!alle.includes(a)) aus.push(`${id}: „${a}“ kommt nicht vor`);
  }
  return aus;
}
