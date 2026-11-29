// Kapitel 2: „Zum Anfassen“ in Aufgabe 1, Schritt 1. Kursplan (26.11.2026, docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md
// §3.4; Regeln docs/entwicklung/arbeitsregeln/regeln.md). Jeder Teil ist eine echte Aufgabe (Baukasten `Aufgabe`): eintragen, zuordnen,
// ankreuzen, dann „Prüfen“, Tipp nach dem ersten und „Zeig es mir“ nach dem zweiten Fehlversuch; erst danach Erklärung und Lehrbuch-Bild.
//  - Teil 1 „Codes eintragen“: Ein ausgefüllter Beispiel-Fragebogen (konstruiert, ANFASSEN_BOGEN und ANFASSEN_PERSON) wird zu Zeile 4
//    der Datenmatrix: vier Codes mit dem Codebuch eintragen (eine eingetragene Zahl, ein Kreuz, ein Kreuz gegen die Polung, „weiß
//    nicht“ als Missing-Code). Danach Kodieren und Polung; Lehrbuch-Bild: die Datenmatrix mit Zeile i und Zelle x_ij.
//  - Teil 2 „Name, Reihenfolge oder Zahl?“: sechs Variablen des ALLBUS (SKALEN_KARTEN, Codebuch-Fakten) in drei Felder sortieren;
//    die Rückmeldung nennt die Leitfrage, an der es hakt. Danach das Wort Skalenniveau; die Tafel bekommt ihre Spalten.
//  - Teil 3 „Was geht?“: je Spalte ankreuzen, was mit den Codes geht (zählen, ordnen, rechnen). Lehrbuch-Bild: die Tafel der
//    Skalenniveaus mit den Zeilen „Was die Codes sind“ und „Was geht“; K03, K04 und K06 hängen je eine Zeile an.
// Lösungsschutz: Das Beispiel nutzt keine Variable, kein Wertelabel und keinen Missing-Code, nach dem eine Frage fragt; keine der sechs
// Variablen kommt in einer Frage vor (content.test.ts). Keine Sperre nötig. Nichts wird gespeichert.
// Das Codebuch des Beispiels ist seit 28.11.2026 eine Tabelle wie die Ausgabe von codebook() im Lernjournal (codebuch.tsx), ohne Freq.
import { useId, useState, type ReactNode } from 'react';
import { Begriff } from '@lernpfad/Begriff';
import { Legende, Stufen, useBreite, useStatus, type Pruefung, type Stufe } from '@lernpfad/anfassen';
import {
  ANFASSEN_BOGEN, ANFASSEN_PERSON, SKALEN_FELDER, SKALEN_KARTEN, WAS_GEHT, WAS_GEHT_LOESUNG, WAS_GEHT_TEXT, type AnfassenFrage, type Niveau, type SkalenKarte,
} from '@atlas/chapter/s02/content';
import { CodebuchTabelle, type CbVariable } from './codebuch';
import './anfassen.css';

/* =============================================================================================
   Gemeinsam
   ============================================================================================= */

const F: AnfassenFrage[] = ANFASSEN_BOGEN.fragen;
const NA = ANFASSEN_BOGEN.keineAngabe;
const DU = ANFASSEN_BOGEN.andere.length; // Zeile 4 (Index 3)
/** Zahl mit echtem Minuszeichen. */
const z = (n: number) => (n < 0 ? `−${-n}` : String(n));
/** Code, der für eine Antwort in die Zelle kommt (eingetragene Zahl oder Index des Kästchens). */
function codeVon(f: AnfassenFrage, a: string | number): number {
  if (f.bereich) { const n = Number(a); return Number.isInteger(n) && n >= f.bereich[0] && n <= f.bereich[1] ? n : NA; }
  return typeof a === 'number' ? f.antworten[a].code : NA;
}
const CODES = F.map((f, j) => codeVon(f, ANFASSEN_PERSON[j]));
/** Eingabe als ganze Zahl (auch mit echtem Minus) oder null. */
function zahlAus(s: string): number | null {
  const t = s.trim().replace('−', '-');
  if (t === '' || !/^-?\d+$/.test(t)) return null;
  return Number(t);
}
/** Nach „Zeig es mir“: Zusatz an der richtigen Lösung; die eigene Eingabe bleibt stehen. */
const Richtig = ({ text }: { text: string }) => <span className="k2-richtig">{text.startsWith('← ') ? <><span aria-hidden="true">← </span>{text.slice(2)}</> : text}</span>;
const NIVEAU_FELD = Object.fromEntries(SKALEN_FELDER.map(f => [f.niveau, f])) as Record<Niveau, (typeof SKALEN_FELDER)[number]>;
const NIVEAUS: Niveau[] = ['nominal', 'ordinal', 'metrisch'];

/* =============================================================================================
   Teil 1: der ausgefüllte Fragebogen, die Zeile und das Codebuch
   ============================================================================================= */

function BogenAusgefuellt() {
  return <div className="k2-bogen" role="group" aria-label="Ausgefüllter Beispiel-Fragebogen der Person in Zeile 4">
    <p className="k2-bogen-kopf" aria-hidden="true">Fragebogen, Person 4</p>
    {F.map((f, i) => {
      const a = ANFASSEN_PERSON[i];
      return <div key={f.name} className="k2-frage">
        <p className="k2-frage-text">{`${i + 1}. ${f.frage}`}</p>
        {f.bereich
          ? <p className="k2-eingetragen"><span className="k2-handschrift">{String(a)}</span> Personen</p>
          : <ul className="k2-kreuze">{f.antworten.map((o, k) => <li key={o.text} className="k2-kreuz">
            <span className={`k2-kaestchen${a === k ? ' an' : ''}`} aria-hidden="true" />
            <span>{o.text}</span>{a === k ? <span className="sr-only"> (angekreuzt)</span> : null}
          </li>)}</ul>}
        <p className="k2-varname">{`Variable: ${f.name}`}</p>
      </div>;
    })}
  </div>;
}

function ZeileEintragen({ zeile, setze, fertig, gezeigt }: { zeile: string[]; setze: (j: number, s: string) => void; fertig: boolean; gezeigt: boolean }) {
  const id = useId();
  const zeilen = ANFASSEN_BOGEN.andere;
  return <div className="k2-matrix-rahmen" role="region" tabIndex={0} aria-label="Datenmatrix des Beispiels, waagerecht verschiebbar">
    <table className="k2-matrix">
      <caption className="sr-only">{`Datenmatrix des Beispiels: vier Befragte als Zeilen, ${F.length} Variablen als Spalten. In Zeile 4 trägst du die Codes ein.`}</caption>
      <thead><tr><th scope="col" className="k2-ecke"><span className="sr-only">Zeile</span></th>{F.map(f => <th key={f.name} scope="col"><span className="k2-name">{f.name}</span></th>)}</tr></thead>
      <tbody>
        {zeilen.map((r, i) => <tr key={i}>
          <th scope="row">{i + 1}</th>
          {r.map((c, j) => <td key={j}><span className={`k2-zelle${c < 0 ? ' k2-fehlt' : ''}`}>{z(c)}</span></td>)}
        </tr>)}
        <tr className="k2-du-zeile">
          <th scope="row">{DU + 1}<small>Person 4</small></th>
          {F.map((f, j) => {
            const falsch = gezeigt && zahlAus(zeile[j]) !== CODES[j];
            return <td key={f.name}>
              <input id={`${id}-${j}`} className="k2-zelle-eingabe" type="text" inputMode="text" autoComplete="off" spellCheck={false}
                aria-label={`Zeile 4, ${f.name}: Code`} value={zeile[j]} disabled={fertig} onChange={e => setze(j, e.target.value)} />
              {falsch ? <Richtig text={`richtig: ${z(CODES[j])}`} /> : null}
            </td>;
          })}
        </tr>
      </tbody>
    </table>
  </div>;
}

/* Das Codebuch des Beispiels, so aufgebaut wie die Tabelle von codebook() im Lernjournal (28.11.2026): eine Zeile je Variable,
   gültige Codes untereinander, fehlende kursiv unter dem Trennstrich. Lösungsschutz: Ohne die Spalte Freq. und ohne „(… distinct)“
   beim Bereich. Beide zählen Person 4 mit; zieht man die Zeilen 1 bis 3 der Datenmatrix ab, stünden ihre Codes da. Die Zeile unter
   dem Titel verrät nichts: Person 4 fehlt nur bei umzug, und dort fehlt auch Zeile 3 (2 with missing data mit und ohne sie). */
const BEISPIEL_CODEBUCH: CbVariable[] = F.map((f, j) => ({
  id: j + 1, name: f.name, typ: 'lbl+dbl', label: f.label,
  ...(f.bereich ? { bereich: `${f.bereich[0]} - ${f.bereich[1]}` } : {}),
  werte: f.wertelabels, missing: f.missing,
}));
const MIT_FEHLEND = F.filter((_, j) => ANFASSEN_BOGEN.andere.some(r => r[j] < 0) || CODES[j] < 0).length;

/* ---------- Lehrbuch-Bild: die Datenmatrix ---------- */
const L_SPALTEN = ['1', '2', '…', 'j', '…', 'k'], L_ZEILEN = ['1', '2', '⋮', 'i', '⋮', 'n'];
const X = ({ x, y, i, j, fett }: { x: number; y: number; i: string; j: string; fett?: boolean }) =>
  <text x={x} y={y} textAnchor="middle" className={`af-text k2-l-x${fett ? ' fett' : ''}`}>x<tspan dy={4} className="k2-l-index">{`${i}${j}`}</tspan></text>;

/** n Fälle × k Variablen, in jeder Zelle x_ij; hervorgehoben Zeile i (ein Fall) und die Zelle x_ij (ein Wert). */
function LehrbuchBild({ W }: { W: number }) {
  if (W < 220) return null;
  const schmal = W < 420;
  const lab = schmal ? 30 : 58, cw = Math.min(82, (W - lab - 8) / 6), ch = schmal ? 30 : 34, top = 22, H = top + ch * 7 + 6;
  const x0 = 4, sx = (k: number) => x0 + lab + k * cw, sy = (r: number) => top + ch * (r + 1);
  const iZ = 3, jS = 3;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false" className="af-svg">
    <text x={sx(3)} y={13} textAnchor="middle" className="af-text">Variablen 1 bis k</text>
    <rect x={x0} y={sy(iZ) + 1} width={lab + cw * 6} height={ch - 2} rx={4} className="k2-z-zeile af-erscheint" />
    <rect x={sx(jS) + 4} y={sy(iZ) + 4} width={cw - 8} height={ch - 8} rx={3} className="k2-z-zelle af-erscheint" />
    <line x1={x0 + lab} x2={sx(6)} y1={sy(0)} y2={sy(0)} className="af-achsenlinie" />
    {L_SPALTEN.map((s, k) => <text key={k} x={sx(k) + cw / 2} y={sy(-1) + ch / 2 + 5} textAnchor="middle" className={`af-text${k === jS ? ' fett' : ''}`}>{s}</text>)}
    {L_ZEILEN.map((zl, r) => <g key={r}>
      <text x={x0 + lab - 6} y={sy(r) + ch / 2 + 5} textAnchor="end" className={`af-text${r === iZ ? ' fett' : ''}`}>{zl === '⋮' || schmal ? zl : `Fall ${zl}`}</text>
      {L_SPALTEN.map((s, k) => {
        const cx = sx(k) + cw / 2, cy = sy(r) + ch / 2 + 5;
        if (zl === '⋮') return <text key={k} x={cx} y={cy} textAnchor="middle" className="af-text">{s === '…' ? '⋱' : '⋮'}</text>;
        if (s === '…') return <text key={k} x={cx} y={cy} textAnchor="middle" className="af-text">…</text>;
        return <X key={k} x={cx - 3} y={cy - 2} i={zl} j={s} fett={r === iZ && k === jS} />;
      })}
    </g>)}
  </svg>;
}

/** Rückmeldung zu einer falschen Zelle: nennt, wo nachzusehen ist, nicht den Code. */
function zellHinweis(j: number, eingabe: number | null): string {
  const f = F[j], soll = CODES[j], name = f.name;
  if (f.bereich) return `Bei ${name}: Stehen in der Spalte Value Labels Wörter für die gültigen Werte, oder steht in der Spalte Values nur ein Bereich?`;
  if (soll < 0) return `Bei ${name}: Auch diese Antwort steht im Codebuch. Lies die Zeile ganz, auch kursiv unter dem Trennstrich.`;
  const platz = (ANFASSEN_PERSON[j] as number) + 1;
  if (f.antworten[0].code !== 1) return eingabe === platz
    ? `Bei ${name}: Hast du die Kästchen abgezählt? Schau in der Spalte Value Labels, wofür die 1 steht.`
    : `Bei ${name}: Such das Wort vom Fragebogen in der Spalte Value Labels. Wofür steht die 1?`;
  return `Bei ${name}: Such das Wort vom Fragebogen in der Spalte Value Labels und nimm den Code links daneben, in der Spalte Values.`;
}

/* =============================================================================================
   Teil 2 und 3: die Tafel der Skalenniveaus
   ============================================================================================= */

const codesText = (k: SkalenKarte) => (k.bereich ? `Zahlen von ${k.bereich[0]} bis ${k.bereich[1]}, ohne Wertelabels` : k.werte.map(([c, l]) => `${c} = ${l}`).join(', '));

/** Rückmeldung zu einer falsch sortierten Variable: die Leitfrage, an der es hakt. */
function leitfrage(k: SkalenKarte, gewaehlt: Niveau): string {
  const n = k.name;
  if (k.niveau === 'nominal') return `Bei ${n}: Ergeben die Wertelabels eine Reihenfolge von weniger zu mehr, oder sind es nur verschiedene Namen?`;
  if (k.niveau === 'ordinal') return gewaehlt === 'nominal'
    ? `Bei ${n}: Lies die Wertelabels von oben nach unten. Haben sie eine Reihenfolge?`
    : `Bei ${n}: Weißt du, ob der Schritt von „${k.werte[0][1]}“ zu „${k.werte[1][1]}“ genauso groß ist wie von „${k.werte[1][1]}“ zu „${k.werte[2][1]}“? Das hat niemand gemessen; die Wertelabels geben nur eine Reihenfolge.`;
  return gewaehlt === 'nominal'
    ? `Bei ${n}: Die Zahlen zählen etwas, nämlich ${k.einheit}. Haben sie eine Reihenfolge?`
    : `Bei ${n}: Ist eine Einheit mehr überall gleich viel, egal von wo aus du zählst?`;
}

function Karte({ k, wahl, setWahl, fertig, gezeigt }: { k: SkalenKarte; wahl: Niveau | null; setWahl: (n: Niveau) => void; fertig: boolean; gezeigt: boolean }) {
  const id = useId();
  return <fieldset className="k2-karte" disabled={fertig} aria-describedby={`${id}-codes`}>
    <legend><code>{k.name}</code> {k.titel}</legend>
    <p className="k2-karte-codes" id={`${id}-codes`}>{codesText(k)}</p>
    <div className="k2-felder">
      {SKALEN_FELDER.map(f => <label key={f.niveau} className="k2-feld">
        <input type="radio" name={`${id}-feld`} value={f.niveau} checked={wahl === f.niveau} onChange={() => setWahl(f.niveau)} />
        <span>{f.feld}</span>
      </label>)}
    </div>
    {gezeigt && wahl !== k.niveau ? <Richtig text={`← richtig: ${NIVEAU_FELD[k.niveau].feld}`} /> : null}
  </fieldset>;
}

/** Die Tafel: Spalten nominal, ordinal, metrisch; Zeilen je nach Stand (Teil 2: Was die Codes sind; Teil 3: dazu Was geht). */
function Tafel({ mitGeht, begriffe }: { mitGeht: boolean; begriffe: boolean }) {
  const kopf = (n: Niveau) => (begriffe ? <Begriff id={n}>{n}</Begriff> : n);
  return <div className="k2-tafel-rahmen" role="region" tabIndex={0} aria-label="Tafel der Skalenniveaus, waagerecht verschiebbar">
    <table className="daten k2-tafel">
      <caption>{mitGeht ? 'Die Tafel der Skalenniveaus' : 'Die Tafel der Skalenniveaus, erste Zeile'}</caption>
      <thead><tr><td />{NIVEAUS.map(n => <th key={n} scope="col">{kopf(n)}</th>)}</tr></thead>
      <tbody>
        <tr><th scope="row">Was die Codes sind</th>{NIVEAUS.map(n => <td key={n}>{NIVEAU_FELD[n].codes}</td>)}</tr>
        {mitGeht ? <tr><th scope="row">Was geht</th>{NIVEAUS.map(n => <td key={n}>{WAS_GEHT_LOESUNG[n].map(g => WAS_GEHT.find(w => w.id === g)!.wort).join(', ')}</td>)}</tr> : null}
        <tr><th scope="row">Beispiele aus dem ALLBUS</th>{NIVEAUS.map(n => <td key={n}>{SKALEN_KARTEN.filter(k => k.niveau === n).map(k => k.name).join(', ')}</td>)}</tr>
      </tbody>
    </table>
  </div>;
}

type Geht = Record<Niveau, Record<'zaehlen' | 'ordnen' | 'rechnen', boolean>>;
const leerGeht = (): Geht => ({ nominal: { zaehlen: false, ordnen: false, rechnen: false }, ordinal: { zaehlen: false, ordnen: false, rechnen: false }, metrisch: { zaehlen: false, ordnen: false, rechnen: false } });

/** Variablen einer Spalte aus Teil 2, als Text. */
const beispiele = (n: Niveau) => SKALEN_KARTEN.filter(k => k.niveau === n).map(k => k.name).join(', ');

/** Teil 3 (Gegenlesung K02, Befund 7): Jede Spalte nennt ihre Variablen aus Teil 2, die Kästchen probieren eine Tätigkeit an ihnen aus. */
function WasGeht({ geht, setGeht, fertig }: { geht: Geht; setGeht: (n: Niveau, g: 'zaehlen' | 'ordnen' | 'rechnen', an: boolean) => void; fertig: boolean }) {
  return <div className="k2-geht">
    {NIVEAUS.map(n => <fieldset key={n} className="k2-geht-spalte" disabled={fertig}>
      <legend>{`${n}: ${beispiele(n)}`}</legend>
      {WAS_GEHT.map(w => <label key={w.id} className="k2-feld">
        <input type="checkbox" checked={geht[n][w.id]} onChange={e => setGeht(n, w.id, e.target.checked)} />
        <span>{w.wort}: {WAS_GEHT_TEXT[n][w.id]}</span>
      </label>)}
    </fieldset>)}
  </div>;
}

/** Rückmeldung zur ersten Spalte, die noch nicht passt. */
function gehtHinweis(n: Niveau, g: Geht[Niveau]): string {
  const v = beispiele(n);
  if (!g.zaehlen) return `Bei ${n} (${v}): Kannst du auszählen, wie viele jede Antwort gegeben haben? Das geht auch bei Namen.`;
  if (n === 'nominal' && g.ordnen) return `Bei nominal (${v}): Ist eine Konfession oder ein Familienstand „mehr“ als ein anderer?`;
  if (n !== 'metrisch' && g.rechnen) return `Bei ${n} (${v}): Ein Mittelwert rechnet mit Abständen. Bedeuten die Abstände zwischen den Codes hier überall gleich viel?`;
  if (n !== 'nominal' && !g.ordnen) return `Bei ${n} (${v}): Die Codes haben eine Reihenfolge. Kannst du dann sagen, wer mehr hat?`;
  return `Bei metrisch (${v}): Eine Stunde oder eine Person mehr ist überall gleich viel. Sagt dann ein Mittelwert etwas?`;
}

/* =============================================================================================
   Das Element
   ============================================================================================= */

function CodesUndTafel() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [zeile, setZeile] = useState<string[]>(F.map(() => ''));
  const [wahl, setWahl] = useState<(Niveau | null)[]>(SKALEN_KARTEN.map(() => null));
  const [geht, setGehtAlle] = useState<Geht>(leerGeht);
  const [ref, W] = useBreite();
  const fertig = (i: number) => !!status[i];
  const setze = (j: number, s: string) => setZeile(alt => alt.map((x, k) => (k === j ? s : x)));
  const setGeht = (n: Niveau, g: 'zaehlen' | 'ordnen' | 'rechnen', an: boolean) => setGehtAlle(alt => ({ ...alt, [n]: { ...alt[n], [g]: an } }));

  const pruefeZeile = (): Pruefung => {
    const ein = zeile.map(zahlAus);
    if (ein.some(x => x === null)) return { ok: false, unvollstaendig: true, hinweis: 'Trag zuerst in alle vier Zellen von Zeile 4 eine ganze Zahl ein.' };
    const falsch = F.map((_, j) => j).filter(j => ein[j] !== CODES[j]);
    if (!falsch.length) return { ok: true };
    return { ok: false, hinweis: `${falsch.length === 1 ? 'Eine Zelle passt' : `${falsch.length} Zellen passen`} noch nicht. ${falsch.map(j => zellHinweis(j, ein[j])).join(' ')}` };
  };
  const pruefeKarten = (): Pruefung => {
    if (wahl.some(w => w === null)) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst für alle sechs Variablen ein Feld.' };
    const falsch = SKALEN_KARTEN.map((k, i) => i).filter(i => wahl[i] !== SKALEN_KARTEN[i].niveau);
    if (!falsch.length) return { ok: true };
    return { ok: false, hinweis: `${falsch.length} von 6 ${falsch.length === 1 ? 'passt' : 'passen'} noch nicht. ${falsch.slice(0, 2).map(i => leitfrage(SKALEN_KARTEN[i], wahl[i]!)).join(' ')}` };
  };
  const pruefeGeht = (): Pruefung => {
    if (NIVEAUS.some(n => !Object.values(geht[n]).some(Boolean))) return { ok: false, unvollstaendig: true, hinweis: 'Kreuz in jeder Spalte mindestens eines an.' };
    const falsch = NIVEAUS.find(n => WAS_GEHT.some(w => geht[n][w.id] !== WAS_GEHT_LOESUNG[n].includes(w.id)));
    if (!falsch) return { ok: true };
    const anzahl = NIVEAUS.filter(n => WAS_GEHT.some(w => geht[n][w.id] !== WAS_GEHT_LOESUNG[n].includes(w.id))).length;
    return { ok: false, hinweis: `${anzahl === 1 ? 'Eine Spalte passt' : `${anzahl} Spalten passen`} noch nicht. ${gehtHinweis(falsch, geht[falsch])}` };
  };

  const stufen: Stufe[] = [
    { titel: 'Codes eintragen',
      aufgabe: {
        auftrag: <>Person 4 hat den Beispiel-Fragebogen so ausgefüllt. Im Datensatz stehen aber keine Kreuze, sondern Zahlen. Trag in Zeile 4 der <Begriff id="datenmatrix">Datenmatrix</Begriff> für jede Antwort den Code ein; was welcher Code heißt, steht im Codebuch darunter.</>,
        pruefen: pruefeZeile,
        hilfe: 'Geh Frage für Frage vor: im Codebuch die Zeile mit dem Namen der Spalte suchen, das Wort vom Fragebogen in der Spalte Value Labels finden, den Code links daneben in der Spalte Values nehmen. Lies jede Zeile ganz, auch kursiv unter dem Trennstrich.',
        gezeigt: 'So ist es richtig: Neben deinen Zahlen steht der Code aus dem Codebuch. Deine Eingaben bleiben stehen.',
      },
      satz: <>So wird aus jeder Antwort ein Code: Das heißt <Begriff id="kodieren">Kodieren</Begriff>. Bei <code>sport</code> läuft das Codebuch andersherum als der Bogen, und auch „weiß nicht“ hat einen Code.</>,
      zahlen: <>Die Richtung einer Skala heißt <Begriff id="polung">Polung</Begriff>, kurz gesagt: wofür die hohe Zahl steht. Sie steht im Codebuch, nicht auf dem Fragebogen. Im Lehrbuch ist Person 4 eine Zeile i, jede Antwort eine Zelle x<sub>ij</sub>. <b>Vereinfachung:</b> Dort ist jedes x einfach „der Wert“; in echten Daten steht oft ein Code, den erst das Codebuch übersetzt, oder ein Missing-Code statt einer Antwort, auch bei „weiß nicht“, obwohl das eine Auskunft ist: Das Codebuch zählt es zu den fehlenden Werten.</>,
      bild: `oben der ausgefüllte Beispiel-Fragebogen von Person 4 mit vier Fragen; darunter eine Tabelle mit vier Zeilen (Befragte) und vier Spalten (Variablen), in Zeile 4 vier Eingabefelder; darunter das Codebuch des Beispiels als Tabelle mit einer Zeile je Variable.${fertig(0) ? ' Nach dem Prüfen darunter die Datenmatrix aus dem Lehrbuch: n Fälle mal k Variablen, in jeder Zelle x mit zwei Indizes, Zeile und Spalte; hervorgehoben sind Zeile i und darin die Zelle x i j.' : ''}` },
    { titel: 'Name, Reihenfolge oder Zahl?',
      aufgabe: {
        auftrag: <>Sechs Variablen aus dem ALLBUS mit ihren gültigen Codes aus dem Codebuch. Was sind ihre Codes: nur Namen, eine Reihenfolge oder Zahlen mit gleichen Abständen? Wähl zu jeder Variable ein Feld. Zwei Leitfragen helfen: Haben die Codes eine Reihenfolge? Bedeutet ein Schritt überall gleich viel?</>,
        pruefen: pruefeKarten,
        hilfe: 'Frag bei jeder Variable zuerst: Haben die Codes eine Reihenfolge? Wenn nein, sind es nur Namen. Wenn ja, frag weiter: Bedeutet ein Schritt überall gleich viel?',
        gezeigt: 'So ist es richtig: Neben deinen falschen Wahlen steht das richtige Feld. Deine Wahl bleibt markiert.',
      },
      satz: <>Was die Codes einer Variable sind, heißt ihr <Begriff id="skalenniveau">Skalenniveau</Begriff>. Die drei Felder heißen nominal, ordinal und metrisch.</>,
      zahlen: 'Kurz gesagt: Nominale Codes sind nur Namen, ordinale haben eine Reihenfolge, metrische sind Zahlen, bei denen ein Schritt überall gleich viel bedeutet. Dass im Datensatz Zahlen stehen, sagt darüber nichts: Auch bei rd01 und mstat stehen Zahlen, und doch sind es Namen. Auch fehlende Wertelabels entscheiden nichts: Eine Postleitzahl hat keine und ist doch nur ein Name.',
      bild: `sechs Variablen untereinander, je mit Name, Titel und gültigen Codes, darunter drei Felder zur Wahl: nur Namen, Reihenfolge, Zahl mit gleichen Abständen.${fertig(1) ? ' Nach dem Prüfen eine Tafel mit drei Spalten (nominal, ordinal, metrisch), der Zeile „Was die Codes sind“ und den Variablen in ihrer Spalte.' : ''}` },
    { titel: 'Was geht?',
      aufgabe: {
        auftrag: 'Was darfst du mit den Codes jeder Spalte tun? Jede Spalte nennt ihre Variablen aus Teil 2. Kreuz je Spalte alles an, was mit ihnen geht.',
        pruefen: pruefeGeht,
        hilfe: 'Nimm eine Variable aus der Spalte und probier jede Tätigkeit an ihr aus.',
        gezeigt: 'So ist es richtig: Die Tafel zeigt jetzt, was in jeder Spalte geht. Deine Kreuze bleiben stehen.',
      },
      satz: 'Das ist die Tafel der Skalenniveaus. In Sitzung 3 bekommt sie die Zeile „welche Mitte“, in Sitzung 4 „welche Streuung“ und „welche Grafik“, in Sitzung 6 „welches Zusammenhangsmaß“.',
      zahlen: <>Rechnen heißt hier: mit Abständen rechnen, etwa einen <Begriff id="mittelwert">Mittelwert</Begriff> bilden; den baust du in Sitzung 3. R rechnet ihn auch aus Codes, die nur Namen sind. Ob die Zahl etwas bedeutet, sagt erst das Skalenniveau. Skalen mit vielen Stufen, etwa 0 bis 10, behandelt man in der Forschung oft wie metrisch. Das ist eine Annahme; mehr dazu in Sitzung 4.</>,
      bild: `drei Spalten, je mit ihren Variablen aus Teil 2 und drei Kästchen: zählen, ordnen, rechnen; darunter die Tafel mit der ersten Zeile.${fertig(2) ? ' Nach dem Prüfen die fertige Tafel der Skalenniveaus mit den Zeilen „Was die Codes sind“, „Was geht“ und den Beispielen aus dem ALLBUS.' : ''}` },
  ];

  const vonVorn = () => { setZeile(F.map(() => '')); setWahl(SKALEN_KARTEN.map(() => null)); setGehtAlle(leerGeht()); };
  const stand = JSON.stringify([stufe, zeile, wahl, geht]);
  const lehrbuch = stufe === 0 && fertig(0);
  let bild: ReactNode = null;
  if (stufe === 0) bild = <>
    <BogenAusgefuellt />
    <ZeileEintragen zeile={zeile} setze={setze} fertig={fertig(0)} gezeigt={status[0] === 'gezeigt'} />
    <p className="af-hilfe-zeile">Ein Beispiel-Fragebogen mit eigenem Codebuch: Codes und Wertelabels sind ausgedacht, auch wo der ALLBUS Ähnliches fragt; nur die Missing-Codes −9 und −8 heißen dort genauso. Zeile 1 bis 3 sind drei andere Befragte.</p>
    <p className="k2-eintrag-titel">Das Codebuch des Beispiels, aufgebaut wie die Ausgabe von codebook()</p>
    <CodebuchTabelle datensatz="beispiel" mitFreq={false} variablen={BEISPIEL_CODEBUCH}
      info={`${ANFASSEN_BOGEN.andere.length + 1} observations | ${F.length} variables | ${F.length} labelled | ${MIT_FEHLEND} with missing data`}
      beschreibung="Codebuch des Beispiels: je Variable eine Zeile mit ID, Name, Typ, Variablenlabel, gültigen Codes und Wertelabels, darunter die fehlenden Werte" />
    <p className="af-hilfe-zeile">Die Spalte Freq. lässt das Beispiel weg: Sie zählt auch Person 4 mit und würde ihre Codes schon verraten. In R steht sie ganz rechts.</p>
  </>;
  if (stufe === 1) bild = <>
    <div className="k2-karten">{SKALEN_KARTEN.map((k, i) => <Karte key={k.name} k={k} wahl={wahl[i]} fertig={fertig(1)} gezeigt={status[1] === 'gezeigt'}
      setWahl={n => setWahl(alt => alt.map((x, j) => (j === i ? n : x)))} />)}</div>
    {fertig(1) ? <Tafel mitGeht={false} begriffe={false} /> : null}
  </>;
  if (stufe === 2) bild = <>
    <WasGeht geht={geht} setGeht={setGeht} fertig={fertig(2)} />
    {fertig(2) ? <Tafel mitGeht begriffe /> : <Tafel mitGeht={false} begriffe={false} />}
  </>;

  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={stand}>
    {bild}
    {/* Das Lehrbuch-Bild von Teil 1. Sein Rahmen steht immer da (verborgen), damit useBreite ihn misst, auch nach Zurück und Weiter. */}
    <div className="af-bild" ref={ref} hidden={!lehrbuch}>{lehrbuch ? <LehrbuchBild W={Math.min(W, 560)} /> : null}</div>
    {lehrbuch ? <Legende eintraege={[
      [<rect x={1} y={4} width={20} height={9} className="k2-z-zeile" />, 'Zeile i: ein Fall'],
      [<rect x={4} y={2} width={14} height={12} className="k2-z-zelle" />, <span>Zelle: der Wert x<sub>ij</sub></span>],
    ]} /> : null}
  </Stufen>;
}

/** Aufgabe 1, Schritt 1: Codes eintragen, Variablen sortieren, die Tafel der Skalenniveaus. */
export const AnfassenZeile = () => <CodesUndTafel />;
