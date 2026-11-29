// Kapitel 1: „Zum Anfassen“ in den Aufgaben. Kursplan (26.11.2026, docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md §3.3;
// Regeln docs/entwicklung/arbeitsregeln/regeln.md). Jeder Teil ist eine echte Aufgabe (Baukasten `Aufgabe`): antippen, wählen, eintragen,
// ankreuzen, einstellen; dann „Prüfen“, Tipp nach dem ersten und „Zeig es mir“ nach dem zweiten Fehlversuch; erst danach Erklärung und
// Lehrbuch-Bild. Arbeitsteilung mit K02: K01 zeigt Zelle, Spalte und Matrix als Ganzes, K02 die Zeile eines Fragebogens und x_ij.
//  - Aufgabe 1, Schritt 2 (AnfassenTabelle): eine kleine, konstruierte Befragung (MINI, acht Personen, fünf Fragen).
//    Teil 1 „Wo steht die Antwort?“: die Zelle von Person 6 bei der Frage nach der Wohnung antippen und ihren Code übersetzen
//    (Fall, Code, Wertelabel). Teil 2 „Was steht in einer Spalte?“: zählen, wie vielen die Gesundheit sehr wichtig ist (Variable, Wert);
//    Lehrbuch-Bild: Datenmatrix n Fälle × k Variablen mit Spalte j und ihrem Eintrag im Codebuch.
//  - Aufgabe 1, Schritt 6 (AnfassenStichprobe, Plan §3.3, Schätzfrage zur Stichprobe): die Größe der Grundgesamtheit am Regler
//    schätzen; Stichprobe und Grundgesamtheit als Wort, Bild: kleiner Kasten im großen. Gesperrt, bis a1-befragte richtig ist.
//  - Aufgabe 3, Schritt 2 (AnfassenFehlend): dieselbe Befragung, v02 mit Filter. Teil 1 „Mit welchen Zellen rechnest du?“ (gültig,
//    fehlend), Teil 2 „Gefragt oder nicht gefragt?“ (KEINE ANGABE, TNZ: FILTER); Lehrbuch-Bild: Balken mit der Klammer „gefragt“.
// Aus der Teilarbeit vom 25.11. übernommen: MINI, Tabelle, Codebuch-Karte, Lehrbuch-Matrix und Balken; die Stufen sind jetzt Aufgaben.
// Lösungsschutz: Das Beispiel ist ausgedacht und beantwortet keine Frage; die Größe des ALLBUS steht nur im gesperrten Teil. Nichts wird gespeichert.
import { useState, type ReactNode } from 'react';
import { Begriff } from '@lernpfad/Begriff';
import { Legende, Regler, Stufen, useAufdecken, useBreite, useStatus, type Pruefung, type Stufe } from '@lernpfad/anfassen';
import { ANFASSEN_SPALTE, ANFASSEN_ZELLE, DIM, GRUNDGESAMTHEIT, MINI, QUESTIONS, SCHAETZ_STUFEN, type MiniEintrag } from '@atlas/chapter/s01/content';
import './anfassen.css';

/* =============================================================================================
   Gemeinsam: Daten, Tabelle, Codebuch
   ============================================================================================= */

const PERSONEN = Array.from({ length: MINI.personen }, (_, i) => i);
const K = MINI.codebuch.length;
const tausend = (n: number) => n.toLocaleString('de-DE');
/** Code, wie er im Datensatz steht, mit echtem Minuszeichen. */
const codeText = (c: number) => (c < 0 ? `−${-c}` : String(c));
const spalteVon = (name: string) => MINI.codebuch.findIndex(e => e.name === name);
const wertelabel = (e: MiniEintrag, c: number) => e.codes.find(([k]) => k === c)?.[1] ?? '';
/** Nach „Zeig es mir“: die richtige Lösung neben der eigenen Eingabe. */
const Richtig = ({ text }: { text: string }) => <span className="k1-richtig">{text.startsWith('← ') ? <><span aria-hidden="true">← </span>{text.slice(2)}</> : text}</span>;

/** Ein Eintrag im Codebuch: Name, Variablenlabel, Frage, Codes mit Wertelabels, fehlende Werte getrennt, Filter. */
function CodebuchKarte({ e, hervor }: { e: MiniEintrag; hervor?: (c: number) => string }) {
  const antworten = e.codes.filter(([c]) => c >= 0), fehlend = e.codes.filter(([c]) => c < 0);
  const li = ([c, l]: [number, string]) => <li key={c} className={hervor?.(c) || undefined}><span className="k1-cb-c">{codeText(c)}</span>{l}</li>;
  return <div className="k1-cb">
    <p className="k1-cb-kopf"><code>{e.name}</code> {e.label}</p>
    <p className="k1-cb-frage">„{e.frage}“</p>
    {e.filter ? <p className="k1-cb-filter">{`Gestellt: ${e.filter}`}</p> : null}
    <ul className="k1-cb-codes">{antworten.map(li)}</ul>
    {fehlend.length ? <>
      <p className="k1-cb-zwischen">fehlende Werte</p>
      <ul className="k1-cb-codes">{fehlend.map(li)}</ul>
    </> : null}
  </div>;
}

function Codebuch({ spalten, hervor }: { spalten: number[]; hervor?: (j: number, c: number) => string }) {
  return <div className="k1-codebuch">
    <p className="k1-codebuch-titel">Das Codebuch der kleinen Befragung</p>
    <div className="k1-cb-reihe">{spalten.map(j => <CodebuchKarte key={j} e={MINI.codebuch[j]} hervor={hervor ? c => hervor(j, c) : undefined} />)}</div>
  </div>;
}

type Zelle = { i: number; j: number };

/**
 * Die kleine Datenmatrix als echte Tabelle mit Codes (sie ist zugleich ihre Textfassung).
 * `antippen`: Zellen sind Knöpfe; `zeile`/`spalte` heben einen Fall oder eine Variable hervor; `klasse` markiert einzelne Zellen.
 * `extra`: eine zusätzliche Spalte am Ende (Kästchen oder Wahl je Person).
 * `zusatz`: unsichtbarer Text je Zelle für Bildschirmleser, wenn eine Markierung nach dem Prüfen etwas bedeutet (Stufe 2b).
 */
function Matrix({ spalten, caption, antippen, gewaehlt, zeile, spalte, klasse, sperre, extra, zusatz }: {
  spalten: number[]; caption: string; antippen?: (z: Zelle) => void; gewaehlt?: Zelle | null; zeile?: number; spalte?: number;
  klasse?: (i: number, j: number) => string; sperre?: boolean; extra?: { kopf: string; zelle: (i: number) => ReactNode };
  zusatz?: (i: number, j: number) => string;
}) {
  return <div className="k1-matrix-rahmen" role="region" tabIndex={0} aria-label={`${caption}, waagerecht verschiebbar`}>
    <table className="k1-matrix">
      <caption>{caption}</caption>
      <thead><tr>
        <th scope="col">Person</th>
        {spalten.map(j => <th key={j} scope="col" className={j === spalte ? 'k1-hervor' : undefined}><code>{MINI.codebuch[j].name}</code></th>)}
        {extra ? <th scope="col" className="k1-extra-kopf">{extra.kopf}</th> : null}
      </tr></thead>
      <tbody>{PERSONEN.map(i => <tr key={i} className={i === zeile ? 'k1-zeile' : undefined}>
        <th scope="row">{`Person ${i + 1}`}</th>
        {spalten.map(j => {
          const c = MINI.daten[i][j];
          const an = !!gewaehlt && gewaehlt.i === i && gewaehlt.j === j;
          const k = [j === spalte ? 'k1-hervor' : '', klasse?.(i, j) ?? ''].filter(Boolean).join(' ');
          const z = zusatz?.(i, j);
          return <td key={j} className={k || undefined}>
            {antippen
              ? <button type="button" className="k1-zelle" aria-pressed={an} disabled={sperre} aria-label={`Person ${i + 1}, ${MINI.codebuch[j].name}: ${codeText(c)}`}
                onClick={() => antippen({ i, j })}>{codeText(c)}</button>
              : <span className={c < 0 ? 'k1-neg' : undefined}>{codeText(c)}</span>}
            {z ? <span className="sr-only">{` (${z})`}</span> : null}
          </td>;
        })}
        {extra ? <td className="k1-extra">{extra.zelle(i)}</td> : null}
      </tr>)}</tbody>
    </table>
  </div>;
}

/**
 * Klassische Darstellung: die Datenmatrix im Lehrbuch, n Fälle × k Variablen (Fall 1, 2, …, n als Zeilen; Variable 1, …, j, …, k als
 * Spalten; in den Zellen x mit i und j). Hervorgehoben ist Spalte j, die eine Variable, mit ihrem Eintrag im Codebuch (Zeile und Zelle
 * zeigt K02). Nur Bild; Textfassung in der Stufe.
 */
function Lehrbuch() {
  const zeilen = ['1', '2', '⋮', 'n'], spalten = ['1', '…', 'j', '…', 'k'];
  const kopfZeile = (z: string) => (z === '⋮' ? '⋮' : `Fall ${z}`);
  const kopfSpalte = (s: string) => (s === '…' ? '…' : <>Variable<br />{s}</>);
  const zelle = (z: string, s: string) => (z === '⋮' ? (s === '…' ? '⋱' : '⋮') : s === '…' ? '…' : <>x<sub>{`${z}${s}`}</sub></>);
  const k = (s: string) => [s === 'j' ? 'k1-hervor' : '', s === '…' ? 'k1-lb-aus' : ''].filter(Boolean).join(' ') || undefined;
  return <div className="k1-lb af-erscheint" aria-hidden="true">
    <div className="k1-lb-rahmen"><table className="k1-lb-matrix">
      <thead><tr><th />{spalten.map((s, sj) => <th key={sj} className={k(s)}>{kopfSpalte(s)}</th>)}</tr></thead>
      <tbody>{zeilen.map((z, zi) => <tr key={zi}><th>{kopfZeile(z)}</th>{spalten.map((s, sj) => <td key={sj} className={k(s)}>{zelle(z, s)}</td>)}</tr>)}</tbody>
    </table></div>
    <div className="k1-lb-pfeil" />
    <div className="k1-cb k1-lb-cb">
      <p className="k1-cb-kopf">Codebuch: Variable j</p>
      <p>Name und Variablenlabel</p>
      <p>Wortlaut der Frage</p>
      <p>Codes mit Wertelabels</p>
      <p>fehlende Werte mit eigenen Codes</p>
    </div>
  </div>;
}

/* =============================================================================================
   Aufgabe 1, Schritt 2: eine kleine Befragung als Tabelle
   ============================================================================================= */

const ZELLE = { i: ANFASSEN_ZELLE.person - 1, j: spalteVon(ANFASSEN_ZELLE.variable) };
const ZELLE_E = MINI.codebuch[ZELLE.j];
const ZELLE_CODE = MINI.daten[ZELLE.i][ZELLE.j];
const ZELLE_LABEL = wertelabel(ZELLE_E, ZELLE_CODE);
/** Antwortmöglichkeiten in Teil 1: die Wertelabels der Frage und die Lesart „Anzahl“. */
const ZELLE_OPTIONEN = [...ZELLE_E.codes.filter(([c]) => c >= 0).map(([, l]) => l), ANFASSEN_ZELLE.anzahl];
const SP_J = spalteVon(ANFASSEN_SPALTE.variable);
const SP_E = MINI.codebuch[SP_J];
const SP_CODE = SP_E.codes.find(([, l]) => l === ANFASSEN_SPALTE.wertelabel)![0];
const SP_ANZAHL = MINI.daten.filter(z => z[SP_J] === SP_CODE).length;
const ALLE_SPALTEN = MINI.codebuch.map((_, j) => j);

function Tabelle() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [wahl, setWahl] = useState<Zelle | null>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [anzahl, setAnzahl] = useState('');
  const fertig = (i: number) => !!status[i];

  const pruefeZelle = (): Pruefung => {
    if (!wahl || !label) return { ok: false, unvollstaendig: true, hinweis: 'Tipp zuerst eine Zelle an und wähl darunter eine Antwort.' };
    if (wahl.i !== ZELLE.i && wahl.j !== ZELLE.j) return { ok: false, hinweis: 'Die Zelle liegt weder in der Zeile von Person 6 noch in der Spalte der Frage nach der Wohnung. Such zuerst die Zeile, dann die Spalte.' };
    if (wahl.i !== ZELLE.i) return { ok: false, hinweis: 'Die Spalte stimmt, aber die Zeile gehört einer anderen Person. Jede Person hat ihre eigene Zeile.' };
    if (wahl.j !== ZELLE.j) return { ok: false, hinweis: 'Die Zeile stimmt, aber die Spalte gehört zu einer anderen Frage. Welcher Variablenname steht im Codebuch vor der Frage nach der Wohnung?' };
    if (label === ANFASSEN_ZELLE.anzahl) return { ok: false, hinweis: 'Die Zelle stimmt. Aber ist die Zahl darin eine Anzahl von Personen, oder ein Code, den das Codebuch übersetzt?' };
    if (label !== ZELLE_LABEL) return { ok: false, hinweis: 'Die Zelle stimmt. Schlag ihre Zahl im Codebuch bei der Frage nach der Wohnung nach: Welches Wort steht dahinter?' };
    return { ok: true };
  };
  const pruefeSpalte = (): Pruefung => {
    const t = anzahl.trim();
    if (!/^\d+$/.test(t)) return { ok: false, unvollstaendig: true, hinweis: 'Tipp zuerst eine ganze Zahl ein.' };
    const n = Number(t);
    if (n === SP_ANZAHL) return { ok: true };
    if (n === SP_CODE) return { ok: false, hinweis: 'Das ist der Code für SEHR WICHTIG, keine Anzahl. Zähl, in wie vielen Zeilen er in der Spalte steht.' };
    if (n === MINI.personen) return { ok: false, hinweis: 'Das sind alle acht Personen. Zähl nur die Zeilen, in denen der Code für SEHR WICHTIG steht.' };
    return { ok: false, hinweis: 'Noch nicht. Hast du die Spalte der Frage nach der Gesundheit genommen? Zähl dort, wie oft der Code für SEHR WICHTIG steht.' };
  };

  const stufen: Stufe[] = [
    { titel: 'Wo steht die Antwort?',
      aufgabe: {
        auftrag: <>Person 6 wurde gefragt, wie zufrieden sie mit ihrer Wohnung ist. Tipp in der Tabelle die Zelle mit ihrer Antwort an und wähl darunter, was sie geantwortet hat. Das Codebuch steht unter der Tabelle.</>,
        pruefen: pruefeZelle,
        hilfe: 'Such zuerst im Codebuch die Frage nach der Wohnung und merk dir den Namen davor: Das ist die Spalte. Dann gehst du in dieser Spalte bis zur Zeile von Person 6.',
        gezeigt: 'So ist es richtig: Die Zelle ist umrandet, die Antwort darunter markiert. Deine Wahl bleibt stehen.',
      },
      satz: <>Die Zeile von Person 6 ist ein <Begriff id="fall">Fall</Begriff>: alle Antworten einer befragten Person, nebeneinander.</>,
      zahlen: <>In ihrer Zelle bei <code>{ZELLE_E.name}</code> steht die {ZELLE_CODE}. Diese Zahl ist ein <Begriff id="code">Code</Begriff>, keine Anzahl. Das Wort dazu, {ZELLE_LABEL}, ist ihr <Begriff id="wertelabel">Wertelabel</Begriff>; es steht im Codebuch.</>,
      bild: `eine Tabelle mit acht Zeilen (Person 1 bis 8) und fünf Spalten (v01 bis v05), in jeder Zelle ein Code als Knopf zum Antippen; darunter sechs Antworten zur Wahl und das Codebuch mit den fünf Fragen und ihren Codes.${fertig(0) ? ` Nach dem Prüfen ist die Zeile von Person 6 hervorgehoben und ihre Zelle in Spalte ${ZELLE_E.name} umrandet.` : ''}` },
    { titel: 'Was steht in einer Spalte?',
      aufgabe: {
        auftrag: <>Wie vielen der acht Personen ist ihre Gesundheit sehr wichtig? Such die passende Spalte, zähl nach und tipp die Anzahl ein.</>,
        pruefen: pruefeSpalte,
        hilfe: 'Such im Codebuch die Frage nach der Gesundheit und darin den Code für SEHR WICHTIG. Geh dann die Spalte von oben nach unten durch und zähl mit.',
        gezeigt: 'So ist es richtig: In der Spalte sind die Zellen mit diesem Code markiert. Deine Zahl bleibt stehen.',
      },
      satz: <>Die Spalte <code>{SP_E.name}</code> ist eine <Begriff id="variable">Variable</Begriff>: eine Frage, und für jeden Fall eine Zelle.</>,
      zahlen: <>{SP_ANZAHL} der acht haben dort den Code {SP_CODE}, {ANFASSEN_SPALTE.wertelabel}. Was in einer Zelle steht, heißt <Begriff id="wert">Wert</Begriff>. Lehrbücher zeigen die <Begriff id="datenmatrix">Datenmatrix</Begriff> so wie unten: n Fälle × k Variablen, hier n = {MINI.personen} und k = {K}. <b>Vereinfachung:</b> Dort ist jedes x einfach ein Wert; in echten Daten steht oft ein Code, den erst das Codebuch übersetzt, oder ein fehlender Wert (Aufgabe 3). Eine Spalte auszählen macht in Aufgabe 3 R für dich.</>,
      bild: `dieselbe Tabelle ohne Knöpfe; darunter ein Eingabefeld für die Anzahl und das Codebuch.${fertig(1) ? ` Nach dem Prüfen ist die Spalte ${SP_E.name} hervorgehoben, ihre Zellen mit dem Code ${SP_CODE} sind markiert. Darunter die Datenmatrix aus dem Lehrbuch: Zeilen Fall 1 bis Fall n, Spalten Variable 1 bis Variable k, hervorgehoben Spalte j mit den Zellen x 1 j bis x n j, und ein Pfeil zu ihrem Eintrag im Codebuch: Name und Variablenlabel, Wortlaut der Frage, Codes mit Wertelabels, fehlende Werte mit eigenen Codes.` : ''}` },
  ];

  const vonVorn = () => { setWahl(null); setLabel(null); setAnzahl(''); };
  const stand = JSON.stringify([stufe, wahl, label, anzahl]);
  let bild: ReactNode = null;
  if (stufe === 0) {
    const zeigen = status[0] === 'gezeigt';
    bild = <>
      <Matrix spalten={ALLE_SPALTEN} caption="Die kleine Befragung: acht Personen, fünf Fragen, in jeder Zelle ein Code" antippen={z => setWahl(z)} gewaehlt={wahl} sperre={fertig(0)}
        zeile={fertig(0) ? ZELLE.i : undefined} klasse={(i, j) => (fertig(0) && i === ZELLE.i && j === ZELLE.j ? 'k1-ziel' : '')}
        zusatz={(i, j) => (fertig(0) && i === ZELLE.i && j === ZELLE.j ? 'die gesuchte Zelle, umrandet' : '')} />
      {zeigen && (wahl?.i !== ZELLE.i || wahl?.j !== ZELLE.j) ? <p className="af-hilfe-zeile"><Richtig text={`richtig: Person 6, Spalte ${ZELLE_E.name}`} /></p> : null}
      <fieldset className="k1-wahl" disabled={fertig(0)}>
        <legend>Was hat Person 6 geantwortet?</legend>
        {ZELLE_OPTIONEN.map(o => <label key={o} className="k1-option">
          <input type="radio" name="k1-zelle-label" checked={label === o} onChange={() => setLabel(o)} /> <span>{o}</span>
          {zeigen && o === ZELLE_LABEL && label !== o ? <Richtig text="← richtig" /> : null}
        </label>)}
      </fieldset>
      <Codebuch spalten={ALLE_SPALTEN} />
    </>;
  }
  if (stufe === 1) {
    const zeigen = status[1] === 'gezeigt';
    bild = <>
      <Matrix spalten={ALLE_SPALTEN} caption="Die kleine Befragung: acht Personen, fünf Fragen, in jeder Zelle ein Code"
        spalte={fertig(1) ? SP_J : undefined} klasse={(i, j) => (fertig(1) && j === SP_J && MINI.daten[i][j] === SP_CODE ? 'k1-ziel' : '')}
        zusatz={(i, j) => (fertig(1) && j === SP_J && MINI.daten[i][j] === SP_CODE ? `markiert: ${ANFASSEN_SPALTE.wertelabel}` : '')} />
      <p className="k1-eingabe-zeile">
        <label htmlFor="k1-anzahl">Wie vielen ist ihre Gesundheit sehr wichtig?</label>
        <input id="k1-anzahl" className="k1-eingabe" type="text" inputMode="numeric" autoComplete="off" value={anzahl} disabled={fertig(1)} onChange={e => setAnzahl(e.target.value)} />
        {zeigen && anzahl.trim() !== String(SP_ANZAHL) ? <Richtig text={`richtig: ${SP_ANZAHL}`} /> : null}
      </p>
      {fertig(1) ? <Lehrbuch /> : null}
      <Codebuch spalten={ALLE_SPALTEN} />
    </>;
  }
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={stand}>
    <div className="af-bild">{bild}</div>
    <p className="af-achse">Eine kleine, ausgedachte Befragung zum Ausprobieren; sie verrät nichts über den ALLBUS.</p>
  </Stufen>;
}

/* =============================================================================================
   Aufgabe 1, Schritt 6: Für wen stehen die Befragten?
   ============================================================================================= */

const RICHTIG_STUFE = SCHAETZ_STUFEN.findIndex(s => s.wert === GRUNDGESAMTHEIT.erwachsene);

/** Kleiner Kasten (die Befragten) im großen Kasten (alle, für die sie sprechen sollen). Nicht maßstabsgetreu. */
function Kaesten({ W, offen }: { W: number; offen: boolean }) {
  if (W < 200) return null;
  const B = Math.min(W, 560), H = B < 400 ? 230 : 250;
  const gx = 4, gy = 4, gw = B - 8, gh = H - 8;
  const kw = Math.min(150, gw * 0.4), kh = 92, kx = gx + 14, ky = gy + gh - kh - 14;
  const zeilenX = (n: number) => Array.from({ length: n }, (_, i) => i);
  return <svg width={B} height={H} viewBox={`0 0 ${B} ${H}`} aria-hidden="true" focusable="false" className="af-svg">
    <rect x={gx} y={gy} width={gw} height={gh} rx={14} className={offen ? 'k1-gg af-erscheint' : 'k1-gg offen'} />
    {offen
      ? <>
        <text x={gx + 14} y={gy + 24} className="af-text fett">Grundgesamtheit</text>
        <text x={gx + 14} y={gy + 42} className="af-text">{B < 400 ? 'Erwachsene in Privathaushalten,' : 'Erwachsene in Privathaushalten in Deutschland,'}</text>
        <text x={gx + 14} y={gy + 58} className="af-text">{B < 400 ? 'in Deutschland: rund 70 Millionen' : 'rund 70 Millionen'}</text>
      </>
      : <text x={gx + gw / 2} y={gy + gh / 2 - 10} textAnchor="middle" className="af-text fett k1-frage-zeichen">?</text>}
    <rect x={kx} y={ky} width={kw} height={kh} rx={8} className="k1-sp" />
    <text x={kx + 8} y={ky + 18} className="af-text fett">{offen ? 'Stichprobe' : 'die Befragten'}</text>
    <text x={kx + 8} y={ky + 34} className="af-text">{`${tausend(DIM.rows)} Befragte`}</text>
    {zeilenX(4).map(r => zeilenX(6).map(c => <rect key={`${r}-${c}`} x={kx + 8 + c * ((kw - 16) / 6)} y={ky + 44 + r * 10} width={(kw - 16) / 6 - 2} height={8} className="k1-sp-zelle" />))}
  </svg>;
}

function Stichprobe() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [index, setIndex] = useState(0);
  // Prüfen ohne Bewegen zählt nicht als Fehlversuch (Gegenlesung K01, Nr. 7).
  const [bewegt, setBewegt] = useState(false);
  const [ref, W] = useBreite();
  const offen = useAufdecken(QUESTIONS.a1.filter(q => q.id === 'a1-befragte'));
  const fertig = !!status[0];
  const pruefen = (): Pruefung => (!bewegt ? { ok: false, unvollstaendig: true, hinweis: 'Stell zuerst den Regler auf deine Schätzung.' }
    : index === RICHTIG_STUFE ? { ok: true } : { ok: false, hinweis: SCHAETZ_STUFEN[index].rueck });
  const stufen: Stufe[] = [
    { titel: 'Für wen stehen die Befragten?',
      aufgabe: {
        auftrag: <>Der ALLBUS hat {tausend(DIM.rows)} Menschen befragt. Sprechen sollen sie für alle Erwachsenen, die in Deutschland in Privathaushalten leben. Wie viele Menschen sind das ungefähr? Stell deine Schätzung am Regler ein.</>,
        pruefen,
        hilfe: `Wie viele Menschen leben ungefähr in Deutschland? Zieh davon die Kinder und Jugendlichen ab: Die jüngsten Befragten im ALLBUS sind ${GRUNDGESAMTHEIT.alterMin}.`,
        gezeigt: 'So ist es richtig: rund 70 Millionen. Deine Schätzung bleibt am Regler stehen.',
      },
      satz: <>Die {tausend(DIM.rows)} Befragten sind eine <Begriff id="stichprobe">Stichprobe</Begriff> aus rund 70 Millionen Erwachsenen.</>,
      zahlen: <>Alle, für die eine Befragung sprechen soll, heißen <Begriff id="grundgesamtheit">Grundgesamtheit</Begriff>. Kurz gesagt: Die Stichprobe ist der kleine Teil, den man wirklich fragt; die Grundgesamtheit sind alle, über die man etwas wissen will. Eine befragte Person steht hier im Schnitt für gut {tausend(GRUNDGESAMTHEIT.jeBefragte)} Erwachsene. Weil der Osten absichtlich stärker vertreten ist, sind es für Befragte im Westen mehr, im Osten weniger; darum geht es in Sitzung 6. Was im Datensatz steht, gilt darum zuerst für die Befragten. Wie man von ihnen auf alle schließt, baust du in Sitzung 5 auf.</>,
      bild: fertig
        ? `ein kleiner Kasten Stichprobe mit ${tausend(DIM.rows)} Befragten, darin eine winzige Tabelle, in einem großen Kasten Grundgesamtheit: Erwachsene in Privathaushalten in Deutschland, rund 70 Millionen. Das Bild ist nicht maßstabsgetreu.`
        : `ein kleiner Kasten für die ${tausend(DIM.rows)} Befragten, darin eine winzige Tabelle, und darum ein großer gestrichelter Kasten mit einem Fragezeichen; darüber der Regler für deine Schätzung.` },
  ];
  const gesperrt = !offen
    ? <p className="af-gesperrt">Dieser Teil braucht die Zahl der Befragten. Er öffnet sich, sobald in <a href="#a1-5">Schritt 5</a> die Frage nach den Befragten richtig ist.</p>
    : undefined;
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={() => { setIndex(0); setBewegt(false); }} stand={String(index)} gesperrt={gesperrt}>
    {offen ? <div className={fertig ? 'k1-regler gesperrt' : 'k1-regler'}>
      <Regler label="Deine Schätzung: für wie viele Erwachsene?" anzahl={SCHAETZ_STUFEN.length} index={index}
        setIndex={i => { if (!fertig) { setIndex(i); setBewegt(true); } }} anzeige={i => SCHAETZ_STUFEN[i].text} wertText={i => (i === 0 ? `${SCHAETZ_STUFEN[i].text}: ${tausend(DIM.rows)} Erwachsene` : `${SCHAETZ_STUFEN[i].text} Erwachsene`)} gesperrt={fertig} />
      {status[0] === 'gezeigt' && index !== RICHTIG_STUFE ? <p className="af-hilfe-zeile"><Richtig text={`richtig: ${SCHAETZ_STUFEN[RICHTIG_STUFE].text}`} /></p> : null}
    </div> : null}
    {/* Der Rahmen des Bilds steht immer da (verborgen, solange der Teil gesperrt ist), damit useBreite ihn misst. */}
    <div className="af-bild" ref={ref} hidden={!offen}>{offen ? <Kaesten W={W} offen={fertig} /> : null}</div>
    {offen && fertig ? <p className="af-achse">Nicht maßstabsgetreu: Maßstabsgetreu wäre der kleine Kasten nur ein winziger Punkt.</p> : null}
  </Stufen>;
}

/* =============================================================================================
   Aufgabe 3, Schritt 2: gültig, fehlend, nicht gefragt
   ============================================================================================= */

const V01 = spalteVon('v01'), V02 = spalteVon('v02');
const V02_CODES = MINI.daten.map(z => z[V02]);
const GUELTIG = PERSONEN.filter(i => V02_CODES[i] >= 0);
const FEHLEND = PERSONEN.filter(i => V02_CODES[i] < 0);
const NICHT_GEFRAGT = PERSONEN.filter(i => V02_CODES[i] === -10);
const KA = PERSONEN.filter(i => V02_CODES[i] === -9);
const GEFRAGT = MINI.personen - NICHT_GEFRAGT.length;
type Grund = 'gefragt' | 'nicht';
const GRUND_TEXT: Record<Grund, string> = { gefragt: 'gefragt', nicht: 'nicht gefragt' };
const sollGrund = (i: number): Grund => (V02_CODES[i] === -10 ? 'nicht' : 'gefragt');

type Teil = { n: number; art: 'gueltig' | 'ka' | 'tnz' };
/** Balken aus Kästchen: gültig, gefragt ohne Antwort, nicht gefragt; darüber die Klammer „gefragt“. */
function Anteile({ W, teile, alle }: { W: number; teile: Teil[]; alle: number }) {
  if (W < 160) return null;
  const B = Math.min(W, 480), pl = 8, inner = B - 2 * pl, x = (v: number) => pl + v / alle * inner;
  const yK = 30, yB = 42, bh = 30, H = yB + bh + 8;
  const gefragt = teile.filter(t => t.art !== 'tnz').reduce((s, t) => s + t.n, 0);
  let start = 0;
  return <svg width={B} height={H} viewBox={`0 0 ${B} ${H}`} aria-hidden="true" focusable="false" className="af-svg">
    <line x1={x(0) + 1} x2={x(gefragt) - 1} y1={yK} y2={yK} className="af-pfeil af-erscheint" />
    <line x1={x(0) + 1} x2={x(0) + 1} y1={yK} y2={yK + 8} className="af-pfeil" />
    <line x1={x(gefragt) - 1} x2={x(gefragt) - 1} y1={yK} y2={yK + 8} className="af-pfeil" />
    <text x={x(0) + 4} y={yK - 9} className="af-text fett">{`gefragt: ${gefragt} von ${alle}`}</text>
    {teile.map((t, k) => {
      const a = start; start += t.n;
      return <g key={k}>{Array.from({ length: t.n }, (_, m) => <rect key={m} x={x(a + m) + 2} y={yB} width={x(1) - x(0) - 4} height={bh} rx={3} className={`k1-teil ${t.art} af-erscheint`} />)}</g>;
    })}
  </svg>;
}

function Fehlend() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [kreuz, setKreuz] = useState<boolean[]>(PERSONEN.map(() => false));
  const [grund, setGrund] = useState<Record<number, Grund | undefined>>({});
  const [ref, W] = useBreite();
  const fertig = (i: number) => !!status[i];

  const pruefeGueltig = (): Pruefung => {
    if (!kreuz.some(Boolean)) return { ok: false, unvollstaendig: true, hinweis: 'Kreuz zuerst die Personen an, mit deren Wert in v02 du rechnen kannst.' };
    const falsch = PERSONEN.filter(i => kreuz[i] !== (V02_CODES[i] >= 0));
    if (!falsch.length) return { ok: true };
    return { ok: false, hinweis: `${falsch.length === 1 ? 'Eine Person passt' : `${falsch.length} Personen passen`} noch nicht. Bei Person ${falsch[0] + 1}: Lies im Codebuch, was ihr Code in v02 bedeutet.` };
  };
  const pruefeGrund = (): Pruefung => {
    if (FEHLEND.some(i => !grund[i])) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst für jede Person ohne Antwort einen Grund.' };
    const falsch = FEHLEND.filter(i => grund[i] !== sollGrund(i));
    if (!falsch.length) return { ok: true };
    return { ok: false, hinweis: `${falsch.length === 1 ? 'Eine Wahl passt' : `${falsch.length} Wahlen passen`} noch nicht. Bei Person ${falsch[0] + 1}: Schau in v01 und in den Eintrag „Gestellt“ im Codebuch.` };
  };

  const stufen: Stufe[] = [
    { titel: 'Mit welchen Zellen rechnest du?',
      aufgabe: {
        auftrag: <>Das ist die Frage <code>v02</code> der kleinen Befragung aus Aufgabe 1, mit allen Codes. Kreuz die Personen an, bei denen in <code>v02</code> eine Antwort auf die Frage steht, mit der du rechnen kannst.</>,
        pruefen: pruefeGueltig,
        hilfe: 'Im Codebuch stehen oben die Antworten auf die Frage, darunter die Codes für fehlende Antworten. Rechnen kannst du nur mit Antworten.',
        gezeigt: 'So ist es richtig: Zellen mit einer Antwort sind grün umrandet, die übrigen rot gestrichelt. Deine Kreuze bleiben stehen.',
      },
      satz: <>Codes aus der Antwortliste sind <Begriff id="gueltige-werte">gültige Antworten</Begriff>; nur mit ihnen rechnest du.</>,
      zahlen: <>Die negativen Codes sind <Begriff id="fehlende-werte">fehlende Werte</Begriff>: Dort steht keine Antwort. In <code>v02</code> fehlen {FEHLEND.length} von {MINI.personen}. Warum ein Wert fehlt, sagt sein Code; darum geht es in Teil 2.</>,
      bild: `eine Tabelle mit acht Personen, den Spalten v01 und v02 mit ihren Codes und einem Kästchen je Person; darunter die Einträge im Codebuch zu v01 und v02, mit allen Codes und dem Hinweis, wem v02 gestellt wurde.${fertig(0) ? ' Nach dem Prüfen sind die gültigen Zellen in v02 grün umrandet, die fehlenden rot gestrichelt.' : ''}` },
    { titel: 'Gefragt oder nicht gefragt?',
      aufgabe: {
        auftrag: <>Bei {FEHLEND.length} Personen fehlt in <code>v02</code> eine Antwort. Wurden sie gefragt und haben nicht geantwortet, oder wurde ihnen die Frage gar nicht gestellt? Wähl für jede: gefragt oder nicht gefragt.</>,
        pruefen: pruefeGrund,
        hilfe: 'Lies im Codebuch bei v02, wem die Frage gestellt wurde. Dann schau bei jeder Person ohne Antwort in v01.',
        gezeigt: 'So ist es richtig: Neben deinen Wahlen steht die richtige. Deine Wahl bleibt stehen.',
      },
      satz: <>−10 heißt <Begriff id="tnz">TNZ</Begriff>: FILTER, kurz für ‚trifft nicht zu‘: Diesen Personen wurde <code>v02</code> gar nicht gestellt.</>,
      zahlen: <>−9 KEINE ANGABE heißt dagegen: gefragt, aber keine Antwort. Gefragt wurden also {GEFRAGT} der {MINI.personen}, gültig geantwortet haben {GUELTIG.length}. Im Lehrbuch steht für einen fehlenden Wert oft nur eine leere Zelle oder NA; im ALLBUS sagt der negative Code, warum er fehlt.</>,
      bild: `dieselbe Tabelle; in der letzten Spalte für jede Person ohne Antwort ein Auswahlfeld: gefragt oder nicht gefragt.${fertig(1) ? ` Nach dem Prüfen ein Balken aus acht Kästchen: ${GUELTIG.length} gültige Antworten, ${KA.length} gefragt ohne Antwort, ${NICHT_GEFRAGT.length} nicht gefragt; eine Klammer über den ersten ${GEFRAGT} heißt gefragt.` : ''}` },
  ];

  const vonVorn = () => { setKreuz(PERSONEN.map(() => false)); setGrund({}); };
  const stand = JSON.stringify([stufe, kreuz, grund]);
  const markeV02 = (sichtbar: boolean) => (i: number, j: number) => (sichtbar && j === V02 ? (V02_CODES[i] >= 0 ? 'k1-gueltig' : V02_CODES[i] === -10 ? 'k1-tnz' : 'k1-fehlend') : '');
  const cbMarke = (sichtbar: boolean) => (j: number, c: number) => (sichtbar && j === V02 ? (c >= 0 ? 'k1-gueltig' : c === -10 ? 'k1-tnz' : 'k1-fehlend') : '');

  let bild: ReactNode = null;
  if (stufe === 0) {
    const zeigen = status[0] === 'gezeigt';
    bild = <>
      <Matrix spalten={[V01, V02]} caption="Die kleine Befragung: die Spalten v01 und v02" spalte={V02} klasse={markeV02(fertig(0))}
        zusatz={(i, j) => (fertig(0) && j === V02 ? (V02_CODES[i] >= 0 ? 'gültige Antwort, grün umrandet' : 'fehlender Wert, rot gestrichelt') : '')}
        extra={{ kopf: 'rechnen?', zelle: i => <label className="k1-kreuz">
          <input type="checkbox" checked={kreuz[i]} disabled={fertig(0)} aria-label={`Person ${i + 1}: Mit diesem Wert in v02 rechnen`}
            onChange={e => setKreuz(alt => alt.map((x, k) => (k === i ? e.target.checked : x)))} />
          {zeigen && kreuz[i] !== (V02_CODES[i] >= 0) ? <Richtig text={V02_CODES[i] >= 0 ? 'ja' : 'nein'} /> : null}
        </label> }} />
      <Codebuch spalten={[V01, V02]} hervor={cbMarke(fertig(0))} />
    </>;
  }
  if (stufe === 1) {
    const zeigen = status[1] === 'gezeigt';
    bild = <>
      <Matrix spalten={[V01, V02]} caption="Die kleine Befragung: die Spalten v01 und v02" spalte={V02} klasse={markeV02(true)}
        zusatz={(i, j) => (fertig(1) && j === V02 ? (V02_CODES[i] >= 0 ? 'gültige Antwort' : V02_CODES[i] === -10 ? 'fehlt: nicht gefragt' : 'fehlt: gefragt, keine Antwort') : '')}
        extra={{ kopf: 'Grund', zelle: i => (V02_CODES[i] >= 0 ? <span className="k1-klein">Antwort</span>
          : <span className="k1-grund">
            <select value={grund[i] ?? ''} disabled={fertig(1)} aria-label={`Person ${i + 1}: Grund für den fehlenden Wert`}
              onChange={e => setGrund(alt => ({ ...alt, [i]: (e.target.value || undefined) as Grund | undefined }))}>
              <option value="">Grund …</option>
              {(['gefragt', 'nicht'] as Grund[]).map(g => <option key={g} value={g}>{GRUND_TEXT[g]}</option>)}
            </select>
            {zeigen && grund[i] !== sollGrund(i) ? <Richtig text={`richtig: ${GRUND_TEXT[sollGrund(i)]}`} /> : null}
          </span>) }} />
      <Codebuch spalten={[V01, V02]} />
    </>;
  }
  const balken = stufe === 1 && fertig(1);

  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={stand}>
    <div className="af-bild">{bild}</div>
    {/* Das Lehrbuch-Bild von Teil 2. Sein Rahmen steht immer da (verborgen), damit useBreite ihn misst, auch nach Zurück und Weiter. */}
    <div className="af-bild" ref={ref} hidden={!balken}>{balken ? <Anteile W={W} alle={MINI.personen} teile={[{ n: GUELTIG.length, art: 'gueltig' }, { n: KA.length, art: 'ka' }, { n: NICHT_GEFRAGT.length, art: 'tnz' }]} /> : null}</div>
    {balken ? <Legende eintraege={[
      [<rect x={2} y={2} width={18} height={12} rx={2} className="k1-teil gueltig" />, 'gültige Antwort'],
      [<rect x={2} y={2} width={18} height={12} rx={2} className="k1-teil ka" />, 'gefragt, keine Antwort (KEINE ANGABE)'],
      [<rect x={2} y={2} width={18} height={12} rx={2} className="k1-teil tnz" />, 'nicht gefragt (TNZ)'],
    ]} /> : null}
    <p className="af-achse">Die kleine, ausgedachte Befragung aus Aufgabe 1: <code>v02</code> fragt nach der Zufriedenheit mit der Arbeit.</p>
  </Stufen>;
}

/** Aufgabe 1, Schritt 2. */
export const AnfassenTabelle = () => <Tabelle />;
/** Aufgabe 1, Schritt 6 (gesperrt bis a1-befragte). */
export const AnfassenStichprobe = () => <Stichprobe />;
/** Aufgabe 3, Schritt 2. */
export const AnfassenFehlend = () => <Fehlend />;
