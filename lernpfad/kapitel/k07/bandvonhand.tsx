// Kapitel 7: „Das Band von Hand“. Zuerst (29.11.2026) Übung 7 mit vier Teilen nach dem gebilligten Prototyp
// docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/prototyp/k07-streuung.html (Variante A der Gegenprüfung,
// .superpowers/sdd/s6-s7-gegenpruefung/bericht.md). Seit dem Umbau „Band in Aufgabe 1“ (29.11.2026, .superpowers/sdd/s7-band-in-a1/)
// stehen die ersten drei Teile im Kern, als Teil 3 bis 5 von Aufgabe 1 „Zum Anfassen“ (Beispiel() in bausteine.tsx holt sie mit
// useBandVonHand zwischen „Der Unterschied“ und „Miss den Unterschied in Bändern“). Gruppe B aus dem Beispiel (12 Befragte, Mittelwert 5):
//  Teil 3. Eine Person ist verdeckt: Koordinatensystem (Personen nach rechts, Antwort nach oben, Mittelwert als Linie, Pfeile für die
//     Abweichungen); Person 12 am Regler mit − und + so einstellen, dass sich die Pfeile ausgleichen. Danach Freiheitsgrade n − 1.
//  Teil 4. Die Varianz: jede Person antippen (im Bild oder mit den Knöpfen 1 bis 12), ihr Quadrat entsteht; dann die Formel zum Einsetzen
//     Varianz = Quadrate ÷ Freiheitsgrade. Danach das Bild „20 Kästchen ÷ 11“.
//  Teil 5. Die Standardabweichung: die Seite eines Quadrats mit der Fläche der Varianz am Regler einstellen. Danach das Band 5 ± 1,35.
// Übung 7 „Die Zahl hinter t“ (AnfassenBandVonHand, Id u7) behält nur den bisherigen Teil 4: df = (10 − 1) + (12 − 1) als Formel zum
// Einsetzen; Tabelle der t-Quantile, Welch-Satz.
// Nach jedem Teil „So steht es im Lehrbuch“ (Kasten wie in K06, hier als eigene Kopie mit k7-Klassen, weil der Baukasten in diesem
// Bau unverändert bleibt). Keine Sperre: Keine Frage fragt nach Gruppe B. Kein Lernjournal, keine ALLBUS-Datei.
// Alle Zahlen: ANFASSEN_BAND_VON_HAND in src/chapter/s07/content.ts, geprüft in content.test.ts und sitzung07-zahlen.R.
import { useId, useState, type ReactNode } from 'react';
import { Begriff } from '@lernpfad/Begriff';
import {
  FormelEinsetzen, FormelQuelle, FormelQuellen, FormelRechenweg, Legende, Stufen, klemmen, useFormel, useStatus,
  type FormelPlatz, type FormelTeil, type Status, type Stufe,
} from '@lernpfad/anfassen';
import { ANFASSEN_BAND_VON_HAND as BV, ANFASSEN_BEISPIEL, PT03_ABITUR } from '@atlas/chapter/s07/content';
import { de, whole } from '@atlas/chapter/s07/format';
import './anfassen.css';

/* ---------- Daten (Gruppe B aus dem Beispiel von Aufgabe 1) ---------- */

const REIHE = BV.reihe;
const N = REIHE.length;
const MW = REIHE.reduce((s, v) => s + v, 0) / N;
const BEKANNT = REIHE.slice(0, N - 1);
const LETZTE = N - 1;
/** Personen mit einer Abweichung ungleich 0: nur sie haben ein Quadrat. */
const MIT_QUADRAT = REIHE.map((_, i) => i).filter(i => REIHE[i] !== MW);
const QS = REIHE.reduce((s, v) => s + (v - MW) ** 2, 0);
const VARIANZ = QS / (N - 1);
const SD = Math.sqrt(VARIANZ);
const N_A = ANFASSEN_BEISPIEL.a.length, N_B = ANFASSEN_BEISPIEL.b.length;
const SD_A = (() => { const a = ANFASSEN_BEISPIEL.a, m = a.reduce((s, v) => s + v, 0) / a.length; return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); })();
/** Regler in Teil 5: Seite des Quadrats in Punkten der Skala. */
const SEITE = { min: 0.5, max: 2.5, schritt: 0.01, start: 1 };
/** Regler in Teil 3: Startwert der verdeckten Person. */
const V_START = 4;

/** Abweichung mit Vorzeichen („+2“, „−1“, „±0“). */
const vz = (x: number) => `${x > 0 ? '+' : x < 0 ? '−' : '±'}${Math.abs(x).toLocaleString('de-DE')}`;
const aufzaehlen = (w: (string | number)[]) => `${w.slice(0, -1).join(', ')} und ${w[w.length - 1]}`;
/** Pfeile nach oben und nach unten zusammen. */
const summen = (werte: number[]) => {
  const auf = werte.filter(v => v > MW).reduce((s, v) => s + v - MW, 0);
  const ab = werte.filter(v => v < MW).reduce((s, v) => s + v - MW, 0);
  return { auf, ab, summe: auf + ab };
};
const raster = (v: number, min: number, max: number, schritt: number) => klemmen(Math.round(v / schritt) * schritt, min, max);

/* ---------- Regler mit Feinknöpfen − und + (wie K06; Baukasten bleibt in diesem Bau unverändert; auch Aufgabe 2 in signal.tsx) ---------- */

export function FeinRegler({ label, wert, min, max, schritt, setWert, anzeige, wertText, gesperrt }: {
  label: string; wert: number; min: number; max: number; schritt: number; setWert: (v: number) => void;
  anzeige: (v: number) => string; wertText: (v: number) => string; gesperrt: boolean;
}) {
  const id = useId();
  const stelle = (v: number) => setWert(Number(raster(v, min, max, schritt).toFixed(4)));
  return <div className="k7-fein">
    <label htmlFor={id}>{label}</label>
    <div className="k7-fein-zeile">
      <button type="button" className="knopf hell k7-fein-knopf" aria-label={`− ${label}: ein Schritt weniger`} disabled={gesperrt || wert <= min} onClick={() => stelle(wert - schritt)}>−</button>
      <input type="range" id={id} min={min} max={max} step={schritt} value={wert} aria-valuetext={wertText(wert)} disabled={gesperrt}
        onChange={e => stelle(Number(e.target.value))} />
      <button type="button" className="knopf hell k7-fein-knopf" aria-label={`+ ${label}: ein Schritt mehr`} disabled={gesperrt || wert >= max} onClick={() => stelle(wert + schritt)}>+</button>
      <output htmlFor={id}>{anzeige(wert)}</output>
    </div>
  </div>;
}

/* ---------- „So steht es im Lehrbuch“ (wie der Kasten in K06; auch Aufgabe 2 in signal.tsx) ---------- */

/** `children`: was nach der Legende steht (Zahlen, eine zweite Formel), etwa in Aufgabe 2. `zu`: zugeklappt als `<details>`, der Titel ist
 *  die Zusammenfassung (Aufgabe 2, Konzept A, 30.11.2026). */
export function Lehrbuch({ titel = 'So steht es im Lehrbuch', text, formel, legende, children, zu = false }: { titel?: string; text: string; formel: ReactNode; legende: [ReactNode, ReactNode][]; children?: ReactNode; zu?: boolean }) {
  const inhalt = <>
    <div className="k7-lb-formel" role="img" aria-label={text}>{formel}</div>
    <ul className="k7-lb-legende">{legende.map(([z, t], i) => <li key={i}><b className="k7-lb-zeichen">{z}</b>{': '}{t}</li>)}</ul>
    {children}
  </>;
  return zu
    ? <details className="k7-lehrbuch k7-lehrbuch-zu"><summary className="k7-lb-titel">{titel}</summary>{inhalt}</details>
    : <div className="k7-lehrbuch"><p className="k7-lb-titel">{titel}</p>{inhalt}</div>;
}
export const LbBruch = ({ oben, unten }: { oben: ReactNode; unten: ReactNode }) =>
  <span className="k7-lb-bruch"><span className="k7-lb-z">{oben}</span><span className="k7-lb-n">{unten}</span></span>;
export const Gl = ({ z = '=' }: { z?: string }) => <span className="k7-lb-gleich">{z}</span>;
const Sigma = () => <span className="k7-lb-sigma k7-lb-lila">Σ</span>;
const XI = <>(x<sub>i</sub> − x̄)</>;
const QUADRATE = <><Sigma /> {XI}<sup>2</sup></>;
const LB_NULL = <><Sigma /><span>{XI}</span><Gl /><span>0</span><span className="k7-lb-abstand" /><span>df</span><Gl /><span className="k7-lb-blau">n − 1</span></>;
const LB_VARIANZ = <><span>s<sup>2</sup></span><Gl /><LbBruch oben={QUADRATE} unten={<span className="k7-lb-blau">n − 1</span>} /></>;
const LB_SD = <><span>s</span><Gl /><span className="k7-lb-wurzel">
  <svg className="k7-lb-radix" viewBox="0 0 24 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M1,64 L7,57 L13,98 L23.5,1" /></svg>
  <span className="k7-lb-radikand"><LbBruch oben={QUADRATE} unten={<span className="k7-lb-blau">n − 1</span>} /></span>
</span></>;
const LB_DF = <><span>df</span><Gl /><span className="k7-lb-lila">n<sub>1</sub></span><Gl z="+" /><span className="k7-lb-blau">n<sub>2</sub></span><Gl z="−" /><span>2</span></>;

/* ---------- Bild: Koordinatensystem mit Personen, Mittelwert, Abweichungen und Quadraten ---------- */

/**
 * Personen nach rechts (1 bis 12), Antwort nach oben (1 bis 7), rot gestrichelt der Mittelwert, Pfeile vom Mittelwert zu jeder Person.
 * `verdeckt`: diese Person gelb gestrichelt mit „?“. `quadrate`: Personen mit gebildetem Quadrat (Seite = Abweichung, in Kästchen
 * unterteilt; x- und y-Einheit gleich groß, damit es ein Quadrat ist). `waehle`: Spalten antippen (gleichwertig: Knöpfe 1 bis 12).
 * Das Bild ist `aria-hidden`; die Textfassung steht im Teil (`bild`), die Zahlen in der Live-Zeile und in der Tabelle.
 */
function KoordBild({ W, werte, verdeckt = -1, quadrate = [], neu = null, waehle }: {
  W: number; werte: number[]; verdeckt?: number; quadrate?: number[]; neu?: number | null; waehle?: (i: number) => void;
}) {
  if (W < 200) return null;
  const pl = 30, pr = 8, innen = W - pl - pr, spalte = innen / N;
  const ku = klemmen(spalte * 0.9, 20, 32);
  const oben = 26;
  const kx = (i: number) => pl + spalte * (i + 0.5);
  const ky = (v: number) => oben + (7.5 - v) * ku;
  const y0 = ky(MW), unten = ky(0.5), H = unten + 40;
  const rechts = W - pr;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="af-svg" aria-hidden="true" focusable="false">
    {[1, 2, 3, 4, 5, 6, 7].map(v => <g key={v}>
      <line x1={pl} x2={rechts} y1={ky(v)} y2={ky(v)} className="af-gitter" />
      <text x={pl - 7} y={ky(v) + 4} textAnchor="end" className="af-text klein">{String(v)}</text>
    </g>)}
    <line x1={pl} x2={rechts} y1={unten} y2={unten} className="k7-bv-achse" />
    <line x1={pl} x2={pl} y1={ky(7.5)} y2={unten} className="k7-bv-achse" />
    <text x={4} y={14} className="af-text fett">Vertrauen (1 bis 7) ↑</text>
    {quadrate.map(i => {
      const a = werte[i] - MW, seite = Math.abs(a) * ku;
      if (!seite) return null;
      const yTop = Math.min(ky(werte[i]), y0), x0 = kx(i) + seite > rechts ? kx(i) - seite : kx(i);
      return <g key={i}>
        <rect x={x0} y={yTop} width={seite} height={seite} className={`k7-bv-quadrat ${a < 0 ? 'unten' : 'oben'}${i === neu ? ' neu' : ''}`} />
        {Array.from({ length: Math.abs(a) - 1 }, (_, k) => <g key={k}>
          <line x1={x0 + (k + 1) * ku} x2={x0 + (k + 1) * ku} y1={yTop} y2={yTop + seite} className="k7-bv-kaestchen" />
          <line x1={x0} x2={x0 + seite} y1={yTop + (k + 1) * ku} y2={yTop + (k + 1) * ku} className="k7-bv-kaestchen" />
        </g>)}
      </g>;
    })}
    <line x1={pl} x2={rechts} y1={y0} y2={y0} className="k7-bv-mittel" />
    {werte.map((v, i) => {
      const a = v - MW, x = kx(i), y = ky(v), r = 6;
      const spitze = a > 0 ? `${x},${y + r + 1} ${x - 4.5},${y + r + 8} ${x + 4.5},${y + r + 8}` : `${x},${y - r - 1} ${x - 4.5},${y - r - 8} ${x + 4.5},${y - r - 8}`;
      return <g key={i}>
        {a ? <>
          <line x1={x} x2={x} y1={y0} y2={a > 0 ? y + r + 6 : y - r - 6} className={a > 0 ? 'k7-bv-auf' : 'k7-bv-ab'} />
          <polygon points={spitze} className={a > 0 ? 'k7-bv-auf-spitze' : 'k7-bv-ab-spitze'} />
        </> : null}
        <circle cx={x} cy={y} r={r} className={i === verdeckt ? 'k7-bv-verdeckt' : 'k7-bv-person'} />
        {i === verdeckt ? <text x={x} y={y + 3.5} textAnchor="middle" className="k7-bv-frage">?</text> : null}
        <text x={x} y={a >= 0 ? y - 11 : y + 19} textAnchor="middle" className={`k7-bv-abw${a > 0 ? ' auf' : a < 0 ? ' ab' : ''}`}>{vz(a)}</text>
        <text x={x} y={unten + 15} textAnchor="middle" className="af-text klein">{String(i + 1)}</text>
        {waehle ? <rect x={x - spalte / 2} y={ky(7.5)} width={spalte} height={unten - ky(7.5)} className="k7-bv-treffer" onClick={() => waehle(i)} /> : null}
      </g>;
    })}
    <text x={pl + innen / 2} y={unten + 33} textAnchor="middle" className="af-text fett">{W < 420 ? 'die 12 Befragten →' : 'die 12 Befragten von Gruppe B →'}</text>
  </svg>;
}

function KoordLegende({ quadrate }: { quadrate?: boolean }) {
  return <Legende eintraege={[
    [<line x1={1} x2={21} y1={8} y2={8} className="k7-bv-mittel" />, 'Mittelwert 5'],
    [<><line x1={6} x2={6} y1={15} y2={5} className="k7-bv-auf" /><polygon points="6,1 2,7 10,7" className="k7-bv-auf-spitze" /><line x1={16} x2={16} y1={1} y2={11} className="k7-bv-ab" /><polygon points="16,15 12,9 20,9" className="k7-bv-ab-spitze" /></>, 'Abweichung nach oben, nach unten'],
    !!quadrate && [<><rect x={1} y={3} width={9} height={9} className="k7-bv-quadrat oben" /><rect x={12} y={3} width={9} height={9} className="k7-bv-quadrat unten" /></>, 'Quadrat einer Abweichung (Seite = Abweichung)'],
  ]} />;
}

/** Teil 4, nach dem Prüfen: links die 20 Kästchen aller Quadrate, rechts ein Quadrat mit der Fläche 20 ÷ 11, gestrichelt ein Kästchen. */
function DurchschnittBild({ W }: { W: number }) {
  if (W < 200) return null;
  const luecke = W < 380 ? 76 : 92, u = klemmen((W - luecke - 50) / 6.4, 20, 34), x1 = 10, rechtsX = x1 + 5 * u + luecke, y = 34;
  const breit = Math.min(W, rechtsX + 100);
  const seite = Math.sqrt(VARIANZ) * u, H = y + 4 * u + 44;
  return <svg width={breit} height={H} viewBox={`0 0 ${breit} ${H}`} className="af-svg" aria-hidden="true" focusable="false">
    {Array.from({ length: 20 }, (_, k) => <rect key={k} x={x1 + (k % 5) * u} y={y + Math.floor(k / 5) * u} width={u} height={u} className="k7-bv-quadrat unten" />)}
    <text x={x1 + 2.5 * u} y={22} textAnchor="middle" className="af-text fett">{`${BV.quadratsumme} Kästchen`}</text>
    <text x={x1 + 5 * u + luecke / 2} y={y + 2 * u + 6} textAnchor="middle" className="k7-bv-gross">{`÷ ${BV.df} →`}</text>
    <rect x={rechtsX} y={y + 3 * u} width={u} height={u} className="k7-bv-vergleich" />
    <rect x={rechtsX} y={y + 4 * u - seite} width={seite} height={seite} className="k7-bv-quadrat oben" />
    <text x={Math.min(rechtsX + seite / 2, breit - 42)} y={y + 4 * u + 18} textAnchor="middle" className="af-text fett">{`Fläche ${de(BV.varianz, 2)}`}</text>
    <text x={x1} y={y + 4 * u + 36} className="af-text klein">gestrichelt: 1 Kästchen zum Vergleich</text>
  </svg>;
}

/** Teil 5: Gitter aus Kästchen 1 × 1 und ein Quadrat mit der Seite `seite`; `versuch` gestrichelt (nach „Zeig es mir“). */
function SeiteBild({ W, seite, versuch }: { W: number; seite: number; versuch?: number }) {
  if (W < 200) return null;
  const neben = W >= 460, u = neben ? 80 : klemmen((W - 30) / 3, 56, 80), x0 = 14, y0 = 12, gitter = 3 * u;
  const tx = neben ? x0 + gitter + 26 : x0, ty = neben ? 60 : y0 + gitter + 44;
  const H = neben ? y0 + gitter + 30 : ty + 46;
  const flaeche = seite * seite;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="af-svg" aria-hidden="true" focusable="false">
    {[0, 1, 2, 3].map(k => <g key={k}>
      <line x1={x0 + k * u} x2={x0 + k * u} y1={y0} y2={y0 + gitter} className="af-gitter" />
      <line x1={x0} x2={x0 + gitter} y1={y0 + k * u} y2={y0 + k * u} className="af-gitter" />
    </g>)}
    {versuch !== undefined ? <rect x={x0} y={y0 + gitter - versuch * u} width={versuch * u} height={versuch * u} className="k7-bv-versuch" /> : null}
    <rect x={x0} y={y0 + gitter - seite * u} width={seite * u} height={seite * u} className="k7-bv-quadrat oben" />
    <text x={x0 + seite * u / 2} y={y0 + gitter + 18} textAnchor="middle" className="af-text fett">{`Seite ${de(seite, 2)}`}</text>
    <text x={tx} y={ty} className="af-text fett">{`Fläche: ${de(flaeche, 2)} Kästchen`}</text>
    <text x={tx} y={ty + 20} className="af-text">Ziel: die Varianz aus Teil 4</text>
    <text x={tx} y={ty + 38} className="af-text klein">Ein Kästchen im Gitter: 1 × 1</text>
  </svg>;
}

/** Teil 5, nach dem Prüfen: Gruppe B auf der Skala 1 bis 7 mit dem Band Mittelwert ± Standardabweichung. */
function BandBild({ W }: { W: number }) {
  if (W < 200) return null;
  const pl = 24, pr = 24, x = (v: number) => pl + (v - 1) / 6 * (W - pl - pr), y = 70, H = 112;
  const stapel: Record<number, number> = {};
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="af-svg" aria-hidden="true" focusable="false">
    <rect x={x(MW - SD)} y={y - 46} width={x(MW + SD) - x(MW - SD)} height={58} rx={6} className="k7-bv-band" />
    <line x1={x(1)} x2={x(7)} y1={y + 12} y2={y + 12} className="k7-bv-achse" />
    {[1, 2, 3, 4, 5, 6, 7].map(v => <text key={v} x={x(v)} y={y + 28} textAnchor="middle" className="af-text">{String(v)}</text>)}
    <line x1={x(MW)} x2={x(MW)} y1={y - 50} y2={y + 12} className="k7-bv-mittel-voll" />
    {[...REIHE].sort((a, b) => a - b).map((v, i) => { const k = stapel[v] = (stapel[v] ?? 0) + 1; return <circle key={i} cx={x(v)} cy={y + 4 - (k - 1) * 10} r={4.5} className="k7-bv-punkt" />; })}
    <text x={x(MW)} y={14} textAnchor="middle" className="af-text fett">{`${de(MW, 0)} ± ${de(BV.sd, 2)}`}</text>
  </svg>;
}

/* ---------- Formeln zum Einsetzen ---------- */

const TEILE_V: FormelTeil[] = [{ bruch: [[{ platz: 'q' }], [{ platz: 'df' }]] }];
const PLAETZE_V: Record<string, FormelPlatz> = {
  q: { name: 'Summe der Quadrate', zeichen: 'Quadrate', farbe: 'lila', richtig: BV.quadratsumme, text: String(BV.quadratsumme), bedeutung: 'die quadrierten Abweichungen vom Mittelwert, zusammengezählt' },
  df: { name: 'Freiheitsgrade', farbe: 'blau', richtig: BV.df, text: String(BV.df), bedeutung: 'wie viele Abweichungen frei sind (Teil 3)' },
};
const TEILE_D: FormelTeil[] = [{ klammer: [{ platz: 'na' }, '−', '1'] }, '+', { klammer: [{ platz: 'nb' }, '−', '1'] }];
const PLAETZE_D: Record<string, FormelPlatz> = {
  na: { name: 'Befragte A', farbe: 'lila', richtig: N_A, text: String(N_A), bedeutung: 'wie viele Personen in Gruppe A sind' },
  nb: { name: 'Befragte B', farbe: 'blau', richtig: N_B, text: String(N_B), bedeutung: 'wie viele Personen in Gruppe B sind' },
};

/** Tipp nach dem ersten Fehlversuch je falschem Platz (ein Weg, keine Lösung). */
function tippVarianz(platz: string, wert: number | undefined): string {
  if (platz === 'q') {
    if (wert === 0) return 'Die Abweichungen selbst ergeben immer 0, wie in Teil 3. Darum quadriert man sie erst: Oben steht die Summe der Quadrate.';
    if (wert === REIHE.reduce((s, v) => s + v, 0)) return 'Das ist die Summe der Antworten. Oben steht die Summe der Quadrate, unten rechts in der Tabelle.';
    return 'Oben steht die Summe der quadrierten Abweichungen, die letzte Spalte der Tabelle.';
  }
  if (wert === N) return `Fast. Für die ${N} Befragten selbst wäre das nicht falsch; gesucht ist aber das Band, das R für alle Erwachsenen schätzt. Wie viele Abweichungen waren in Teil 3 frei?`;
  return 'Unten stehen die Freiheitsgrade aus Teil 3.';
}
function tippDf(platz: string, wert: number | undefined): string {
  if (wert === N_A + N_B) return 'Jede Gruppe für sich: In jeder legt ihr eigener Mittelwert eine Abweichung fest. In jeden Platz gehören die Befragten einer Gruppe.';
  if (wert === N_B - 1) return 'In den Platz gehört die Zahl der Befragten; das „− 1“ steht schon dahinter.';
  if (wert === MW) return 'Gesucht ist eine Zahl von Befragten, kein Mittelwert.';
  if ((platz === 'na' && wert === N_B) || (platz === 'nb' && wert === N_A)) return 'Achte auf die Namen der Plätze: links Gruppe A, rechts Gruppe B.';
  return 'In jeden Platz gehören die Befragten einer Gruppe.';
}

/* ---------- Aufgabe 1, Teil 3 bis 5: das Band von Gruppe B von Hand ---------- */

/** Was Beispiel() in bausteine.tsx von Teil 3 bis 5 braucht: die Teile, das Bild, was darunter steht, „Von vorn“ und den Stand. */
export type BandVonHand = {
  stufen: Stufe[];
  /** Bild des Teils (im Rahmen `af-bild`, dessen Breite Beispiel() misst). */
  bild: (stufe: number, breite: number) => ReactNode;
  /** Was unter dem Bild steht: Legende, Regler, Knöpfe, Tabelle, Formel und nach dem Prüfen Rechenweg, Bild und Lehrbuch-Kasten. */
  unten: (stufe: number, breite: number) => ReactNode;
  vonVorn: () => void;
  stand: string;
};

/**
 * Teil 3 bis 5 von Aufgabe 1 „Zum Anfassen“. Der Zustand liegt hier und bleibt beim Hin- und Herblättern erhalten; `vonVorn` setzt ihn
 * zurück (Beispiel() ruft es aus seinem „Von vorn“). `status` ist der Aufgaben-Stand des ganzen Stufen-Gerüsts, `ab` der Index von Teil 3.
 */
export function useBandVonHand(status: Status, ab: number): BandVonHand {
  const T = { VERDECKT: ab, VARIANZ: ab + 1, SEITE: ab + 2 };
  const [v12, setV12Roh] = useState(V_START);
  const [bewegt1, setBewegt1] = useState(false);
  const [gebildet, setGebildet] = useState<number[]>([]);
  const [besucht, setBesucht] = useState<number[]>([]);
  const [zuletzt, setZuletzt] = useState<number | null>(null);
  const [seite, setSeiteRoh] = useState(SEITE.start);
  const [bewegt3, setBewegt3] = useState(false);
  const fV = useFormel(PLAETZE_V, TEILE_V);
  const fertig = (i: number) => !!status[i];
  const gezeigt = (i: number) => status[i] === 'gezeigt';
  const setV12 = (v: number) => { setV12Roh(v); setBewegt1(true); };
  const setSeite = (v: number) => { setSeiteRoh(v); setBewegt3(true); };
  const vonVorn = () => {
    setV12Roh(V_START); setBewegt1(false); setGebildet([]); setBesucht([]); setZuletzt(null); setSeiteRoh(SEITE.start); setBewegt3(false);
    fV.zuruecksetzen();
  };

  // Teil 3: Nach „Zeig es mir“ steht Person 12 bei der Lösung; der eigene Wert bleibt im Zustand für den Satz danach.
  const v12Bild = gezeigt(T.VERDECKT) ? BV.verdeckt : v12;
  const werte1 = [...BEKANNT, v12Bild];
  const s1 = summen(werte1);
  const stand1 = `Pfeile nach oben zusammen ${vz(s1.auf)}, nach unten zusammen ${vz(s1.ab)}; zusammen ${vz(s1.summe)}.${s1.summe === 0 ? ' Sie gleichen sich aus.' : ''}`;

  // Teil 4: Quadrate bilden. Nach „Zeig es mir“ sind alle gebildet.
  const quadrate = fertig(T.VARIANZ) ? MIT_QUADRAT : gebildet;
  const kaestchen = quadrate.reduce((s, i) => s + (REIHE[i] - MW) ** 2, 0);
  const fehlen = MIT_QUADRAT.length - gebildet.length;
  const waehle = (i: number) => {
    if (fertig(T.VARIANZ)) return;
    if (REIHE[i] !== MW && !gebildet.includes(i)) setGebildet(alt => [...alt, i]);
    if (!besucht.includes(i)) setBesucht(alt => [...alt, i]);
    setZuletzt(i);
  };
  const stand2 = (() => {
    const zaehler = `Quadrate gebildet: ${quadrate.length} von ${MIT_QUADRAT.length}; Kästchen bisher: ${kaestchen}.`;
    if (zuletzt === null || fertig(T.VARIANZ)) return zaehler;
    const a = REIHE[zuletzt] - MW;
    return (a ? `Person ${zuletzt + 1}: Abweichung ${vz(a)}, ihr Quadrat (${vz(a)}) × (${vz(a)}) = ${a * a} Kästchen. `
      : `Person ${zuletzt + 1} liegt genau auf dem Mittelwert: Abweichung 0, kein Quadrat. `) + zaehler;
  })();

  // Teil 5: Seite des Quadrats. Nach „Zeig es mir“ steht die Lösung im Bild, der eigene Versuch gestrichelt daneben.
  const seiteBild = gezeigt(T.SEITE) ? Math.round(BV.sd * 100) / 100 : seite;
  const flaeche = (s: number) => s * s;

  const stufen: Stufe[] = [
    { titel: 'Eine Person ist verdeckt',
      aufgabe: {
        auftrag: <>Jetzt baust du das Band von Gruppe B selbst. Im Bild ist jede ihrer {N} Befragten ein Punkt, ihre Antwort nach oben, wie in einem Koordinatensystem. Die gestrichelte Linie ist der Mittelwert {de(MW, 0)}. Die Pfeile zeigen die <Begriff id="abweichung">Abweichungen</Begriff>: nach oben, wer über dem Mittelwert liegt, nach unten, wer darunter liegt. Eine Person ist verdeckt. Stell sie am Regler so ein, dass sich die Pfeile nach oben und nach unten genau ausgleichen; das tun sie beim Mittelwert immer, er ist der Schwerpunkt aus Sitzung 3.<span className="af-hilfe"> Den Regler stellst du mit Maus oder Finger, mit den Knöpfen − und + oder mit den Pfeiltasten.</span></>,
        pruefen: () => {
          if (!bewegt1) return { ok: false, unvollstaendig: true, hinweis: 'Stell zuerst den Regler ein.' };
          if (v12 === BV.verdeckt) return { ok: true };
          return { ok: false, hinweis: `Die Pfeile nach ${v12 < BV.verdeckt ? 'unten' : 'oben'} überwiegen noch.` };
        },
        hilfe: `Zähl die Abweichungen der ${N - 1} sichtbaren Personen zusammen. Welche Abweichung braucht Person ${N}, damit zusammen 0 herauskommt?`,
        gezeigt: `So sieht es richtig aus: Person ${N} steht jetzt bei ${BV.verdeckt}. Du hattest ${v12} eingestellt.`,
      },
      satz: <>Die verdeckte Person hat {BV.verdeckt}, ihre Abweichung ist {vz(BV.verdeckt - MW)}. Du musstest nicht raten: Steht der Mittelwert fest, legen {N - 1} Abweichungen die zwölfte fest. Frei sind also nur {N - 1} der {N} Abweichungen. Diese Zahl heißt <b><Begriff id="freiheitsgrade">Freiheitsgrade</Begriff></b>. Kurz gesagt: wie viele Werte noch frei sind, wenn etwas aus denselben Daten schon festliegt, hier der Mittelwert. Bei n Befragten sind es <b>n − 1</b>.</>,
      bild: `ein Koordinatensystem: nach rechts die ${N} Befragten von Gruppe B, nach oben ihre Antwort von 1 bis 7, rot gestrichelt der Mittelwert ${de(MW, 0)}. Die Antworten der Personen 1 bis ${N - 1}: ${aufzaehlen(BEKANNT)}. Von der Linie führt zu jeder Person ein Pfeil, nach oben, wer darüber liegt, nach unten, wer darunter liegt; an jedem steht die Abweichung. Person ${N} ist verdeckt; ihre Antwort stellst du am Regler ein. Unter dem Regler stehen die Pfeile nach oben und nach unten zusammengezählt.` },
    { titel: 'Die Varianz, das Durchschnittsquadrat',
      aufgabe: {
        auftrag: <>Wie weit liegen die Antworten von Gruppe B typischerweise vom Mittelwert weg? Die Abweichungen zusammenzählen hilft nicht: Wie in Teil 3 ergeben sie immer 0. Darum nimmt man jede Abweichung erst <b>zum Quadrat</b>. <b>Tipp jede Person im Bild an:</b> Ihr Quadrat entsteht, mit ihrer Abweichung als Seite, und ist immer positiv. Sind alle Quadrate gebildet, setz ein: alle Quadrate zusammen, verteilt auf die Freiheitsgrade aus Teil 3.<span className="af-hilfe"> Antippen im Bild oder mit den Knöpfen 1 bis {N}. In der Formel tippst du einen Platz an und dann die passende Zahl in der Tabelle oder darunter.</span></>,
        pruefen: () => (fehlen > 0
          ? { ok: false, unvollstaendig: true, hinweis: `Bilde zuerst alle Quadrate: Tipp die Personen im Bild an. Es fehlen noch ${fehlen}.` }
          : fV.pruefen()),
        hilfe: fV.zuletztFalsch.length ? tippVarianz(fV.zuletztFalsch[0], fV.werte[fV.zuletztFalsch[0]]?.wert) : undefined,
        gezeigt: 'So sieht es richtig aus: Alle Quadrate sind gebildet, die richtigen Zahlen stehen in der Formel. Dein Versuch steht unter der Formel, die Rechnung darunter.',
      },
      satz: <>Die <Begriff id="varianz">Varianz</Begriff> ist die mittlere quadrierte Abweichung, hier {de(BV.varianz, 2)}, die Fläche des Durchschnittsquadrats. Kurz gesagt: Sie misst, wie stark die Antworten um den Mittelwert streuen, aber auf einer Skala, die man nicht deuten kann. Weil die Abweichungen quadriert sind, ist sie in „Punkten zum Quadrat“ gemessen, und die gibt es auf der Skala von 1 bis 7 nicht. Das löst Teil 5. In Sitzung 9 brauchst du sie wieder, wenn eine Gerade einen Teil dieser Fläche erklärt.</>,
      bild: `dasselbe Koordinatensystem, jetzt mit allen ${N} Befragten; die Antworten der Personen 1 bis ${N}: ${aufzaehlen(REIHE)}. Wer angetippt ist, bekommt sein Quadrat: die Abweichung als Seite, in Kästchen von 1 mal 1 unterteilt. Darunter die Knöpfe 1 bis ${N}, eine Zeile mit den gebildeten Quadraten, die Tabelle von Gruppe B mit Abweichungen und Quadraten und die Formel „Varianz gleich Quadrate geteilt durch Freiheitsgrade“ mit zwei Plätzen.` },
    { titel: 'Die Standardabweichung, die Seite des Quadrats',
      aufgabe: {
        auftrag: <>Die Varianz ist eine Fläche: {de(BV.varianz, 2)} Kästchen. Wie lang ist die Seite eines Quadrats mit genau dieser Fläche? Stell die Seite am Regler ein, bis die Fläche stimmt. Die Seite ist wieder in Punkten der Skala gemessen, wie die Abweichungen selbst.</>,
        pruefen: () => {
          if (!bewegt3) return { ok: false, unvollstaendig: true, hinweis: 'Stell zuerst den Regler ein.' };
          const f = flaeche(seite);
          if (Math.abs(f - BV.varianz) <= BV.toleranz) return { ok: true };
          return { ok: false, hinweis: `Die Fläche ist noch zu ${f < BV.varianz ? 'klein' : 'groß'}.` };
        },
        hilfe: 'Gesucht ist ein Quadrat mit der Fläche aus Teil 4, also eine Seite, die mit sich selbst malgenommen diese Fläche ergibt.',
        gezeigt: `So sieht es richtig aus: Seite ${de(BV.sd, 2)}. Dein Quadrat (Seite ${de(seite, 2)}) bleibt gestrichelt zum Vergleich im Bild.`,
      },
      satz: <>Die <Begriff id="standardabweichung">Standardabweichung</Begriff> ist die Seite des Durchschnittsquadrats, die Wurzel aus der Varianz: {de(BV.sd, 2)} Punkte. Kurz gesagt: dieselbe Streuung um den Mittelwert, aber wieder in Punkten der Skala, die man deuten kann. Die Antworten von Gruppe B liegen typischerweise etwa {de(BV.sd, 1)} Punkte vom Mittelwert {de(MW, 0)} entfernt. Das ist das Band aus Sitzung 4; genau so rechnet R die Spalte SD in <code>describe()</code>. {BV.imBand} der {N} Befragten liegen darin. Gruppe A rechnet R genauso: {de(SD_A, 2)}. Durch {N} statt {N - 1} geteilt käme {de(BV.sdDurchN, 2)} heraus: das Band genau dieser {N} Befragten, als Schätzung für alle Erwachsenen aber etwas zu schmal.</>,
      bild: 'ein Gitter aus Kästchen von 1 mal 1 und darin ein Quadrat, dessen Seite du am Regler einstellst; Seite und Fläche stehen neben dem Regler. Nach dem Prüfen die Rechnung und Gruppe B auf der Skala von 1 bis 7 mit ihrem Band.' },
  ];

  const tabelleWerte = [3, 4, 5, 6, 7].map(v => ({ v, n: REIHE.filter(w => w === v).length, a: v - MW }));

  const bild = (stufe: number, breite: number) => <>
    {stufe === T.VERDECKT ? <KoordBild W={breite} werte={werte1} verdeckt={fertig(T.VERDECKT) ? -1 : LETZTE} /> : null}
    {stufe === T.VARIANZ ? <KoordBild W={breite} werte={REIHE} quadrate={quadrate} neu={fertig(T.VARIANZ) ? null : zuletzt} waehle={fertig(T.VARIANZ) ? undefined : waehle} /> : null}
    {stufe === T.SEITE ? <SeiteBild W={breite} seite={seiteBild} versuch={gezeigt(T.SEITE) ? seite : undefined} /> : null}
  </>;

  const unten = (stufe: number, breite: number) => <>
    {stufe === T.VERDECKT ? <>
      <KoordLegende />
      <FeinRegler label={`Die verdeckte Person ${N}: Vertrauen von 1 bis 7`} wert={v12Bild} min={1} max={7} schritt={1} setWert={setV12} gesperrt={fertig(T.VERDECKT)}
        anzeige={v => String(v)} wertText={v => `Person ${N}: ${v}`} />
      <p className={`k7-bv-stand${s1.summe === 0 ? ' ok' : ''}`} aria-live="polite">{stand1}</p>
      {fertig(T.VERDECKT) ? <Lehrbuch text="Summe über alle i von x i minus x quer ist gleich 0, und df gleich n minus 1." formel={LB_NULL} legende={[
        [<><span className="k7-lb-lila">Σ</span> <span className="k7-lb-normal">(„Summe“)</span></>, 'über alle Befragten zusammenzählen, durchnummeriert mit i'],
        [<>x<sub>i</sub> − x̄</>, <>die Abweichung der Person i vom Mittelwert x̄; dass sie zusammen 0 ergeben, macht den Mittelwert aus (der Schwerpunkt aus Sitzung 3)</>],
        ['df', `die Freiheitsgrade, englisch degrees of freedom; so steht es auch in der Ausgabe von R (${N} − 1 = ${N - 1})`],
      ]} /> : null}
    </> : null}

    {stufe === T.VARIANZ ? <>
      <KoordLegende quadrate />
      <div className="k7-bv-personen" role="group" aria-label="Person antippen, ihr Quadrat bilden">
        {REIHE.map((v, i) => <button key={i} type="button" className="knopf hell" disabled={fertig(T.VARIANZ)}
          aria-pressed={quadrate.includes(i) || (v === MW && besucht.includes(i))} aria-label={`Person ${i + 1}, Antwort ${v}`} onClick={() => waehle(i)}>{String(i + 1)}</button>)}
      </div>
      <p className={`k7-bv-stand${quadrate.length === MIT_QUADRAT.length ? ' ok' : ''}`} aria-live="polite">{stand2}</p>
      <div className="k7-bv-rahmen">
        <table className="daten k7-bv-tab">
          <caption>{`Gruppe B: Abweichungen vom Mittelwert ${de(MW, 0)} und ihre Quadrate`}</caption>
          <thead><tr><th scope="col">Ant&shy;wort</th><th scope="col">Be&shy;fragte</th><th scope="col">Abwei&shy;chung</th><th scope="col">Qua&shy;drat</th><th scope="col">zusam&shy;men</th></tr></thead>
          <tbody>{tabelleWerte.map(z => <tr key={z.v}><th scope="row">{z.v}</th><td>{z.n}</td><td>{vz(z.a)}</td><td>{z.a * z.a}</td><td>{`${z.n} × ${z.a * z.a} = ${z.n * z.a * z.a}`}</td></tr>)}</tbody>
          <tfoot><tr>
            <th scope="row">Summe</th>
            <td><FormelQuelle formel={fV} wert={N} text={String(N)} label={`Summe der Befragten: ${N}`} fertig={fertig(T.VARIANZ)} /></td>
            <td><FormelQuelle formel={fV} wert={0} text="0" label="Summe der Abweichungen: 0" fertig={fertig(T.VARIANZ)} /></td>
            <td />
            <td><FormelQuelle formel={fV} wert={QS} text={String(QS)} label={`Summe der Quadrate: ${QS}`} fertig={fertig(T.VARIANZ)} /></td>
          </tr></tfoot>
        </table>
      </div>
      <FormelEinsetzen formel={fV} links="Varianz" worte="die Summe der quadrierten Abweichungen, geteilt durch die Freiheitsgrade." fertig={fertig(T.VARIANZ)} gezeigt={gezeigt(T.VARIANZ)} />
      <FormelQuellen formel={fV} fertig={fertig(T.VARIANZ)} titel="Weitere Zahlen zur Auswahl" quellen={[
        { wert: REIHE.reduce((s, v) => s + v, 0), text: String(REIHE.reduce((s, v) => s + v, 0)), beschriftung: `Summe der Antworten: ${REIHE.reduce((s, v) => s + v, 0)}` },
        { wert: N - 1, text: String(N - 1), beschriftung: `Freiheitsgrade aus Teil 3: ${N - 1}` },
      ]} />
      {fertig(T.VARIANZ) ? <>
        <FormelRechenweg zeilen={[
          { farbe: 'blau', rechnung: `Freiheitsgrade: n − 1 = ${N} − 1 = ${N - 1}`,
            warum: `Für die ${N} Befragten selbst wäre „durch ${N}“ nicht falsch: Das ergäbe genau ihr Durchschnittsquadrat, ${de(BV.varianzDurchN, 2)}. R will mit dem Band aber auf alle Erwachsenen schließen, und dafür fiele es im Schnitt etwas zu klein aus. Die Abweichungen sind vom Mittelwert derselben ${N} aus gemessen, und davon sind nur ${N - 1} frei (Teil 3). Darum enthält die Summe der Quadrate im Schnitt nur ${N - 1} Stück der wahren Varianz, nicht ${N}. Durch ${N - 1} geteilt passt es wieder.` },
          { farbe: 'lila', rechnung: `Varianz = ${QS} ÷ ${N - 1} ≈ ${de(BV.varianz, 2)}`,
            warum: `Die ${QS} Kästchen gleichmäßig auf die ${N - 1} Freiheitsgrade verteilt: ${de(BV.varianz, 2)} Kästchen je Quadrat.` },
        ]} />
        <p className="af-unterbild">{`${QS} Kästchen, verteilt auf ${N - 1}: das Durchschnittsquadrat`}</p>
        <div className="af-bild"><DurchschnittBild W={breite} /></div>
        <p className="sr-only">{`Im Bild: links die ${QS} Kästchen aller Quadrate, rechts ein einziges Quadrat mit der Fläche ${de(BV.varianz, 2)} Kästchen, das Durchschnittsquadrat. Gestrichelt daneben ein Kästchen zum Vergleich.`}</p>
        <Lehrbuch text="s Quadrat gleich Summe über alle i von x i minus x quer zum Quadrat, geteilt durch n minus 1." formel={LB_VARIANZ} legende={[
          [<>s<sup>2</sup></>, 'die Varianz („s Quadrat“)'],
          [<><span className="k7-lb-lila">Σ</span> (x<sub>i</sub> − x̄)<sup>2</sup></>, `alle Abweichungen zum Quadrat, zusammengezählt (${QS})`],
          [<span className="k7-lb-blau">n − 1</span>, `die Freiheitsgrade (${N - 1})`],
        ]} />
      </> : null}
    </> : null}

    {stufe === T.SEITE ? <>
      <FeinRegler label="Seite des Quadrats, in Punkten der Skala" wert={seiteBild} min={SEITE.min} max={SEITE.max} schritt={SEITE.schritt} setWert={setSeite} gesperrt={fertig(T.SEITE)}
        anzeige={s => `Seite ${de(s, 2)}, Fläche ${de(flaeche(s), 2)}`} wertText={s => `Seite ${de(s, 2)}, Fläche ${de(flaeche(s), 2)} Kästchen`} />
      {fertig(T.SEITE) ? <>
        <FormelRechenweg zeilen={[{ farbe: 'gelb', rechnung: `Standardabweichung = √${de(BV.varianz, 2)} ≈ ${de(BV.sd, 2)}`,
          warum: `Die Seite eines Quadrats mit der Fläche ${de(BV.varianz, 2)} ist die Wurzel aus ${de(BV.varianz, 2)}. Kurz gesagt: Die Wurzel macht aus „Punkten zum Quadrat“ wieder Punkte der Skala.` }]} />
        <p className="af-unterbild">{`Das Band von Gruppe B: ${de(MW, 0)} ± ${de(BV.sd, 2)}`}</p>
        <div className="af-bild"><BandBild W={breite} /></div>
        <p className="sr-only">{`Im Bild: Gruppe B auf der Skala von 1 bis 7 mit dem Band von ${de(MW - BV.sd, 2)} bis ${de(MW + BV.sd, 2)}, eine Standardabweichung von ${de(BV.sd, 2)} nach links und rechts um den Mittelwert ${de(MW, 0)}. ${BV.imBand} der ${N} Befragten liegen darin.`}</p>
        <Lehrbuch titel="So steht es im Lehrbuch: die ganze Formel" text="s gleich Wurzel aus: Summe über alle i von x i minus x quer zum Quadrat, geteilt durch n minus 1." formel={LB_SD} legende={[
          ['s', 'die Standardabweichung, in R „SD“'],
          ['√', 'die Wurzel, die Seite des Durchschnittsquadrats'],
          [<span className="k7-lb-normal">der Bruch darunter</span>, 'dieselbe Varianz wie in Teil 4'],
        ]} />
      </> : null}
    </> : null}
  </>;

  return { stufen, bild, unten, vonVorn, stand: JSON.stringify([v12, gebildet, seite, fV.stand]) };
}

/* ---------- Übung 7: Die Zahl hinter t (bis zum Umbau Teil 4 von „Das Band von Hand“) ---------- */

function ZahlHinterT() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const fD = useFormel(PLAETZE_D, TEILE_D);
  const fertig = !!status[0], gezeigt = status[0] === 'gezeigt';

  const stufen: Stufe[] = [
    { titel: 'Zwei Gruppen und die Zahl hinter t',
      aufgabe: {
        auftrag: <>In Aufgabe 1, Teil 3 war eine Person von Gruppe B verdeckt: Weil der Mittelwert feststand, legten die übrigen Abweichungen ihre fest. Frei sind bei n Befragten nur n − 1 Abweichungen, die <Begriff id="freiheitsgrade">Freiheitsgrade</Begriff>. In Aufgabe 2 steht hinter <code>t</code> eine Zahl in Klammern: die Freiheitsgrade. Beim Vergleich zweier Gruppen hat jede Gruppe ihren eigenen Mittelwert. Wie viele Abweichungen sind frei, wenn man Gruppe A ({N_A} Befragte) und Gruppe B ({N_B} Befragte) vergleicht? Setz ein.<span className="af-hilfe"> Tipp einen Platz in der Formel an und dann die passende Zahl darunter.</span></>,
        pruefen: fD.pruefen,
        hilfe: fD.zuletztFalsch.length ? tippDf(fD.zuletztFalsch[0], fD.werte[fD.zuletztFalsch[0]]?.wert) : undefined,
        gezeigt: 'So sieht es richtig aus. Dein Versuch steht unter der Formel, die Rechnung darunter.',
      },
      satz: <>Wozu R die <Begriff id="freiheitsgrade">Freiheitsgrade</Begriff> braucht: Der Standardfehler kommt aus den Standardabweichungen der Gruppen, und die sind bei wenigen freien Abweichungen selbst noch unsicher geschätzt. Darum macht R das Intervall dann etwas breiter, und auch p rechnet es mit diesem Maßstab. Bei {BV.dfZwei} Freiheitsgraden nimmt R {de(BV.quantile[0].q, 2)} Standardfehler; mit Hunderten oder Tausenden Befragten rückt die Zahl an 1,96. Darum hieß es in Aufgabe 2 „etwa zwei Standardfehler“.</>,
      zahlen: <>In der Zeile <code>t(…)</code> steht die Zahl des <Begriff id="welch-test">Welch-Tests</Begriff>. Er nimmt jede Gruppe mit ihrer eigenen Streuung und landet darum etwas unter der Zahl der Befragten minus 2: bei A und B {de(BV.welchDf, 1)} statt {BV.dfZwei}, bei der echten Stichprobe {de(PT03_ABITUR.welch.df, 1)} statt {whole(PT03_ABITUR.student!.df)}.</>,
      bild: 'die Formel „df gleich (Befragte A minus 1) plus (Befragte B minus 1)“ mit zwei Plätzen als Knöpfe, lila für Befragte A, blau für Befragte B, darunter fünf Zahlen zur Auswahl. Nach dem Prüfen die Rechnung und eine Tabelle, wie viele Standardfehler R je nach Freiheitsgraden für das Intervall nimmt.' },
  ];

  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={fD.zuruecksetzen} stand={JSON.stringify([stufe, fD.stand])}>
    <FormelEinsetzen formel={fD} links="df" worte="in jeder Gruppe die Zahl der Befragten minus 1, zusammengezählt." fertig={fertig} gezeigt={gezeigt} />
    <FormelQuellen formel={fD} fertig={fertig} titel="Zahlen zur Auswahl" quellen={[
      { wert: N_A, text: String(N_A), beschriftung: `Befragte in Gruppe A: ${N_A}` },
      { wert: N_B, text: String(N_B), beschriftung: `Befragte in Gruppe B: ${N_B}` },
      { wert: N_A + N_B, text: String(N_A + N_B), beschriftung: `Befragte zusammen: ${N_A + N_B}` },
      { wert: N_B - 1, text: String(N_B - 1), beschriftung: `Freiheitsgrade von Gruppe B: ${N_B - 1}` },
      { wert: MW, text: de(MW, 0), beschriftung: `Mittelwert von Gruppe B: ${de(MW, 0)}` },
    ]} />
    {fertig ? <>
      <FormelRechenweg zeilen={[{ farbe: 'lila', rechnung: `df = (${N_A} − 1) + (${N_B} − 1) = ${N_A - 1} + ${N_B - 1} = ${BV.dfZwei}`,
        warum: `Jeder der beiden Mittelwerte legt in seiner Gruppe eine Abweichung fest, wie die verdeckte Person in Aufgabe 1, Teil 3. Frei sind ${BV.dfZwei} von ${N_A + N_B}: bei zwei Gruppen die Zahl der Befragten minus 2.` }]} />
      <div className="k7-bv-rahmen">
        <table className="daten k7-bv-tab k7-bv-quantile">
          <caption>Statt „etwa zwei Standardfehler“ nimmt R für das 95-%-Intervall</caption>
          <thead><tr><th scope="col">Freiheits&shy;grade</th><th scope="col">Beispiel</th><th scope="col">Standard&shy;fehler</th></tr></thead>
          <tbody>
            {BV.quantile.map((z, i) => <tr key={z.df}>
              <td>{whole(z.df)}</td>
              <td className="k7-bv-links">{['Gruppe A und B', '100 je Gruppe (Aufgabe 2, Teil 3)', 'die echte Stichprobe (Aufgabe 2, Schritt 2)'][i]}</td>
              <td>{de(z.q, 2)}</td>
            </tr>)}
          </tbody>
        </table>
      </div>
      <Lehrbuch text="df gleich n 1 plus n 2 minus 2." formel={LB_DF} legende={[
        [<><span className="k7-lb-lila">n<sub>1</sub></span>, <span className="k7-lb-blau">n<sub>2</sub></span></>, `die Befragten der beiden Gruppen (${N_A} und ${N_B})`],
        ['− 2', 'zwei Mittelwerte, die je eine Abweichung festlegen'],
        [<span className="k7-lb-normal">in R</span>, <>In R und in Berichten steht die Zahl in Klammern hinter dem Test: t({BV.dfZwei}) = …, beim Welch-Test t({de(BV.welchDf, 1)}) = …</>],
      ]} />
    </> : null}
  </Stufen>;
}

export const BAUSTEINE_BAND = {
  AnfassenBandVonHand: () => <ZahlHinterT />,
};
