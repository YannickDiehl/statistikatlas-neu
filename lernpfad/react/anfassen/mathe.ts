// Kleine Rechenhilfen für die Bilder „Zum Anfassen“: Modellkurven, Stapeln von Punkten, deutsche Zahlen.

/** Dichte der Normalverteilung mit Mittelwert `m` und Standardabweichung `s` an der Stelle `x`. */
export function normalDichte(x: number, m: number, s: number): number {
  const z = (x - m) / s;
  return Math.exp(-0.5 * z * z) / (s * Math.sqrt(2 * Math.PI));
}

/** Wert zwischen `lo` und `hi` halten. */
export const klemmen = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Deutsche Zahl mit festen Nachkommastellen und echtem Minus („−0,60“), wie `de` in den Kapiteln. */
export const deZahl = (x: number, d = 1) =>
  x.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');

/**
 * Stapelhöhe je Punkt auf einer Punkte-Achse: die unterste Ebene, auf der er keinen früheren Punkt überdeckt.
 * Die Punkte stehen genau bei ihrem Wert (`xs` in Pixeln, `abstand` = Durchmesser plus Lücke). Werden alle Stichproben
 * vorab gestapelt, rutscht kein Punkt, wenn neue dazukommen.
 */
export function stapeln(xs: number[], abstand: number): number[] {
  const ebenen: number[] = [];
  xs.forEach((px, i) => {
    let e = 0;
    while (xs.slice(0, i).some((p2, j) => ebenen[j] === e && Math.abs(p2 - px) < abstand)) e++;
    ebenen.push(e);
  });
  return ebenen;
}

/**
 * Beschriftungen über der Punkte-Achse: die Bezugslinie mittig (`ref`), der beobachtete Wert daneben (`obs`), weg von der
 * Bezugslinie. Passt der Text dort nicht ins Bild (`links` bis `rechts`), kommt er auf die andere Seite der Linie; überlappt er
 * dann die Beschriftung der Bezugslinie, rückt er eine Zeile höher (`zweiteZeile`). Breite grob über die Zeichenzahl.
 */
export function kopfBeschriftung({ ref, obs, links, rechts, zeichen = 6.8, luecke = 6 }: {
  ref?: { x: number; text: string }; obs: { x: number; text: string }; links: number; rechts: number; zeichen?: number; luecke?: number;
}): { anker: 'start' | 'end'; x: number; zweiteZeile: boolean; fuehrung?: boolean } {
  const wO = obs.text.length * zeichen;
  let anker: 'start' | 'end' = ref && obs.x < ref.x ? 'end' : 'start';
  if (anker === 'start' && obs.x + 5 + wO > rechts) anker = 'end';
  else if (anker === 'end' && obs.x - 5 - wO < links) anker = 'start';
  const x = anker === 'start' ? obs.x + 5 : obs.x - 5;
  if (!ref) return { anker, x, zweiteZeile: false };
  const [o1, o2] = anker === 'start' ? [x, x + wO] : [x - wO, x];
  const halb = ref.text.length * zeichen / 2, [r1, r2] = [ref.x - halb, ref.x + halb];
  const zweiteZeile = o1 < r2 + luecke && o2 > r1 - luecke;
  // Eine Zeile höher, aber über der Bezugslinie, sähe die Beschriftung aus, als gehöre sie zu ihr: dann rechts an den Bildrand
  // (bzw. links, wenn der Wert links liegt), mit einer kurzen Führungslinie, falls die Linie des Werts nicht unter dem Text liegt.
  if (zweiteZeile && o1 <= ref.x && o2 >= ref.x) {
    const [a2, x2]: ['start' | 'end', number] = obs.x >= ref.x ? ['end', rechts] : ['start', links];
    const [s1, s2] = a2 === 'end' ? [x2 - wO, x2] : [x2, x2 + wO];
    return { anker: a2, x: x2, zweiteZeile, fuehrung: obs.x < s1 || obs.x > s2 };
  }
  return { anker, x, zweiteZeile };
}
