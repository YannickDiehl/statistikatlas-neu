// Kapitel 5: Bilder in den Aufgaben, „Verfahren zum Anfassen“ und die Antwortprüfung des Kapitels (check.ts).
// „Zum Anfassen“ (Design docs/entwicklung/spezifikationen/2026-11-25-lernpfad-anfassen-design.md): jeder Teil eine echte Aufgabe
// (Prüfen, Tipp nach dem 1. Fehlversuch, „Zeig es mir“ nach dem 2.). Seit Auftrag 2 (29.11.2026, .superpowers/sdd/k05-intuitiv/auftrag2.md)
// nach dem gebilligten Prototyp docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/prototyp/k05-kreuztabelle.html, alles am
// Beispiel der 16 Befragten (Wohnort × täglich Auto):
//  - Aufgabe 1 (a1-z): Einsortieren (gleiche Figuren, Antworten nur in Sprechblasen), die Ränder als zwei Häufigkeitstabellen,
//    Zeile, Spalte, Zelle antippen, darf man die Zellen vergleichen?
//  - Aufgabe 2 (a3-z): die 100-%-Brille (Variante B): Zeilen-Brille mit eigenen Prozenten, drei Brillen, die Brille der Leitfrage.
//  - Aufgabe 3 (a5-z): die erwartete Tabelle einstellen, beobachtet gegen erwartet, Chi-Quadrat zusammensetzen, Zufallstabellen ziehen (p-Wert).
//  - Übung 2 (a2-m): die echte Tabelle als Mosaik. Übung 5 (u5-z): die Kurve des Abstands der Anteile für gedachte Gruppengrößen.
// Gerüst, Regler, Punkte-Achse, Sperre und Breite kommen aus dem Baukasten lernpfad/react/anfassen/ (README dort). Alle Zahlen:
// src/chapter/s05/content.ts, geprüft in content.test.ts und sitzung05-zahlen.R. Nichts wird gespeichert.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Baustein } from '../../react/typen';
import { Begriff } from '@lernpfad/Begriff';
import { Legende, PunkteAchseBild, Regler, Stufen, deZahl, useAntworten, useAufdecken, useBreite, useStatus, type Stufe } from '@lernpfad/anfassen';
import '@atlas/chapter/s05/s05.css';
import { judge5, wrongText } from '@atlas/chapter/s05/check';
import {
  A2_REVEAL, A3_BEISPIEL, A3_GRUPPEN, ANFASSEN_BRILLEN, ANFASSEN_BRILLE_FRAGE, ANFASSEN_LEITBRILLE, ANFASSEN_PERSONEN, ANFASSEN_RAND,
  ANFASSEN_SPALTEN, ANFASSEN_TABELLE, ANFASSEN_VERGLEICH, ANFASSEN_VORGELEGT, ANFASSEN_ZEILEN_TOL, GRUPPENGROESSE, KERN_FRAGEN, MISS_NW,
  NULLWELT, QUESTIONS, ZUFALL, anfassenWorte, beispielMit, chiQuadrat, erwartet, margins, percent, round1, zieheBeispieltabelle, type Basis, type Q5,
} from '@atlas/chapter/s05/content';
import { random } from '@atlas/tasks/kit/stats';
import { countOf } from '@atlas/chapter/s05/figures/Tables';
import { de, whole } from '@atlas/chapter/s05/figures/parts';
import { DenominatorFigure } from '@atlas/chapter/s05/figures/Bars5';
import { MutateA1Figure, UmpolenPe05Figure } from '@atlas/chapter/s05/figures/Towers';
import './anfassen.css';

/**
 * Antwortprüfung wie in Questions5 des Atlas: ganze Zahlen zählen bei Prozentfragen innerhalb ±0,55,
 * „2,630“ wird als Tausender gelesen, und typische falsche Werte bekommen ihre eigene Rückmeldung (`wrong`).
 */
export function PRUEFEN(q: Q5, input: string | undefined): { result: 'open' | 'right' | 'wrong'; text: string } {
  const result = judge5(q, input);
  if (result === 'right') return { result, text: q.right };
  if (result === 'wrong') return { result, text: wrongText(q, input ?? '') };
  return { result, text: '' };
}

/** Dieselbe Prüfung als „richtig?“ für die Aufdecken-Sperre des Baukastens. */
const richtig5 = (q: Q5, eingabe: string | undefined) => judge5(q, eingabe) === 'right';
/** Die Fragen, die der Lernpfad im Kern zeigt (Aufgabe 1 und 2); sie öffnen die gesperrten Bilder der Übungen. */
const KERN_A1 = QUESTIONS.a1.filter(q => KERN_FRAGEN.a1.includes(q.id));
const KERN_A3 = QUESTIONS.a3.filter(q => KERN_FRAGEN.a3.includes(q.id));

/* ---------- Bilder, die Antworten zeigen: erst nach richtigen Antworten ---------- */

/** Zeigt `bild`, sobald alle `fragen` richtig sind (Sperre aus dem Baukasten), und meldet den Schritt dann als erledigt. */
function Aufdecken({ fragen, schritt, welche, bild, fertig }: { fragen: Q5[]; schritt: number; welche: string; bild: ReactNode; fertig: () => void }) {
  const offen = !useAufdecken(fragen, richtig5);
  useEffect(() => { if (!offen) fertig(); }, [offen]); // eslint-disable-line react-hooks/exhaustive-deps
  if (offen) return <p className="s-text">{`Das Bild erscheint hier, sobald in Schritt ${schritt} ${welche} richtig sind. Es zeigt Antworten.`}</p>;
  return <>{bild}</>;
}

/* ---------- Das Beispiel: 16 Befragte, Wohnort × täglich Auto ---------- */

const P = ANFASSEN_PERSONEN, T = ANFASSEN_TABELLE, N = P.length;
const ZEILEN = T.rows as ('Stadt' | 'Land')[];
const SPALTEN = T.cols as ('nein' | 'ja')[];
const RAND = margins(T);
/** Index des Rands in der Tabelle (Zeile bzw. Spalte nach den beiden Kategorien). */
const R = 2;

/** Prozent wie im Kapitel: ganze Zahlen ohne Nachkommastelle, sonst eine („42,9 %“). */
const pz = (x: number) => { const r = round1(x); return `${de(r, Number.isInteger(r) ? 0 : 1)} %`; };
/** Eine eingetippte Zahl: Komma oder Punkt, „%“ und Leerzeichen dürfen dabeistehen; leer oder unlesbar → null. */
const zahlAus = (t: string) => {
  const s = t.replace(/%/g, '').replace(/\s/g, '').replace(',', '.');
  return s === '' || !/^-?\d+(\.\d+)?$/.test(s) ? null : Number(s);
};

/** Wo eine Zahl der Tabelle mit Rand steht, in Worten wie die Kopfzeilen (Name der Knöpfe und Ansagen). */
const ortText = (i: number, j: number) => {
  if (i === R && j === R) return 'unten rechts, alle in der Tabelle';
  if (j === R) return `Rand der Zeile ${ZEILEN[i]}`;
  if (i === R) return `Rand der Spalte ${ANFASSEN_SPALTEN[SPALTEN[j]]}`;
  return `Zeile ${ZEILEN[i]}, Spalte ${ANFASSEN_SPALTEN[SPALTEN[j]]}`;
};

/**
 * Die Tabelle des Beispiels als echte HTML-Tabelle: Zeilen Stadt und Land, Spalten „nicht täglich“ und „täglich“, auf Wunsch mit Rand
 * (rechts die Summe jeder Zeile, unten die Summe jeder Spalte, unten rechts alle). `inhalt(i, j)` zeichnet jede Zelle; i bzw. j = 2 ist der Rand.
 */
function BspTabelle({ inhalt, rand, caption, klasse = '', zellKlasse }: {
  inhalt: (i: number, j: number) => ReactNode; rand: boolean; caption: string; klasse?: string; zellKlasse?: (i: number, j: number) => string;
}) {
  const idx = rand ? [0, 1, R] : [0, 1];
  return <table className={`af-kt ${klasse}`}>
    <caption className="sr-only">{caption}</caption>
    <colgroup><col className="c1" /><col /><col />{rand ? <col className="ct" /> : null}</colgroup>
    <thead>
      <tr><td className="af-kt-leer" /><th scope="colgroup" colSpan={2}>Fährst du täglich Auto?</th>{rand ? <td className="af-kt-leer" /> : null}</tr>
      <tr><th scope="col">Wohnort</th>{SPALTEN.map(s => <th scope="col" key={s}>{ANFASSEN_SPALTEN[s]}</th>)}{rand ? <th scope="col">Rand</th> : null}</tr>
    </thead>
    <tbody>{idx.map(i => <tr key={i} className={i === R ? 'af-kt-total' : undefined}>
      <th scope="row">{i === R ? 'Rand' : ZEILEN[i]}</th>
      {idx.map(j => <td key={j} className={`${j === R && i !== R ? 'af-kt-rand ' : ''}${zellKlasse?.(i, j) ?? ''}`}>{inhalt(i, j)}</td>)}
    </tr>)}</tbody>
  </table>;
}

/** Eine befragte Person: alle gleich, damit nur die Antworten in der Sprechblase entscheiden (Entscheidung des Dozenten, 29.11.2026). */
const Figur = () => <svg className="k5-figur" viewBox="0 0 34 40" aria-hidden="true" focusable="false"><circle cx={17} cy={10} r={8} /><path d="M3 40c0-9 6-16 14-16s14 7 14 16z" /></svg>;
/** Eine Person in der Tabelle: nur ihre Nummer. `markiert`: nach „Zeig es mir“ die Personen, die zuerst anders gelegt waren (Ring). */
const Chip = ({ i, markiert = false }: { i: number; markiert?: boolean }) =>
  <span className={`k5-chip${markiert ? ' k5-war-falsch' : ''}`} aria-hidden="true">{i + 1}</span>;
/** Was Person i gesagt hat, als Satz für Ansagen. */
const sagt = (i: number) => { const w = anfassenWorte(i); return `Person ${i + 1} sagt: „${w.wohnort}“, Auto: „${w.auto}“`; };

/* ---------- Aufgabe 1: Was habe ich vor mir? ---------- */

// Teile: 0 Einsortieren (die ersten 8 liegen schon in ihrer Zelle, die übrigen 8 der Reihe nach; Prüfen schickt falsch gelegte zurück und
// zählt als Fehlversuch; nach „Zeig es mir“ bleiben die zuerst falsch gelegten markiert), 1 Die Ränder sind zwei Häufigkeitstabellen
// (Wohnort allein und Autofahren allein eintragen; danach die Tabelle mit Rand), 2 Zeile, Spalte, Zelle (vier Fragen, je eine Zahl
// antippen), 3 Darf man die Zellen vergleichen? (Auswahl mit drei Antworten).
const SORTIEREN = 0, RAENDER = 1, ANTIPPEN = 2, VERGLEICH = 3;
const V = ANFASSEN_VORGELEGT;
const AUSSEN = 'aussen';
/** Wohin Person i gehört: „Zeile|Spalte“ oder außerhalb der Tabelle. */
const soll = (i: number) => (P[i].auto === null ? AUSSEN : `${P[i].wohnort}|${P[i].auto}`);
/** Teil 3: die Zahl, nach der Frage k fragt, als „i|j“ (2 ist der Rand). */
const TIPP_SOLL = ANFASSEN_RAND.map(f => `${f.ziel[0] === 'Total' ? R : ZEILEN.indexOf(f.ziel[0] as 'Stadt')}|${f.ziel[1] === 'Total' ? R : SPALTEN.indexOf(f.ziel[1] as 'ja')}`);
const tippZahl = (key: string) => { const [i, j] = key.split('|').map(Number); return countOf(T, i, j); };
const tippOrt = (key: string) => { const [i, j] = key.split('|').map(Number); return ortText(i, j); };
const RAENDER_LEER = { stadt: '', land: '', nein: '', ja: '' };
type RandFeld = keyof typeof RAENDER_LEER;
const RAENDER_SOLL: Record<RandFeld, number> = { stadt: RAND.rowSums[0], land: RAND.rowSums[1], nein: RAND.colSums[0], ja: RAND.colSums[1] };
const VGL = ANFASSEN_VERGLEICH;

function Zellen() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [lage, setLage] = useState<Record<number, string>>({});
  const [frueher, setFrueher] = useState<number[]>([]);
  const [ansage, setAnsage] = useState('');
  // Zahl der eigenen Züge: Ändert sie sich, verschwindet die alte Rückmeldung (Prüfen selbst schickt Personen zurück, ohne sie zu löschen).
  const [zuege, setZuege] = useState(0);
  const [raender, setRaender] = useState(RAENDER_LEER);
  const [tipps, setTipps] = useState<(string | undefined)[]>(() => TIPP_SOLL.map(() => undefined));
  const [vergleich, setVergleich] = useState<string | null>(null);
  const fertig = (i: number) => !!status[i];
  const vonVorn = () => { setLage({}); setFrueher([]); setAnsage(''); setZuege(0); setRaender(RAENDER_LEER); setTipps(TIPP_SOLL.map(() => undefined)); setVergleich(null); };
  const alle = P.map((_, i) => i);
  const offen = alle.filter(i => i >= V && lage[i] === undefined);
  const jetzt = offen.length ? offen[0] : -1;
  const geloest = stufe > SORTIEREN || fertig(SORTIEREN);
  const wo = (i: number) => (i < V || geloest ? soll(i) : lage[i]);
  const drin = (r: string, s: string) => alle.filter(i => wo(i) === `${r}|${s}`);
  const aussen = alle.filter(i => wo(i) === AUSSEN);
  const markiert = status[SORTIEREN] === 'gezeigt' ? frueher : [];
  const nr = (xs: number[]) => xs.map(i => i + 1).join(', ');

  const lege = (ziel: string) => {
    if (jetzt < 0 || geloest) return;
    setLage(l => ({ ...l, [jetzt]: ziel }));
    setZuege(z => z + 1);
    setAnsage(`Person ${jetzt + 1} liegt jetzt ${ziel === AUSSEN ? 'unter der Tabelle' : `in der Zelle ${ziel.split('|')[0]} und ${ANFASSEN_SPALTEN[ziel.split('|')[1] as 'ja']}`}.${offen.length > 1 ? ` Als Nächstes: ${sagt(offen[1])}.` : ' Alle liegen. Prüf jetzt deine Tabelle.'}`);
  };
  const zuruecknehmen = () => {
    const gelegt = alle.filter(i => i >= V && lage[i] !== undefined);
    const letzte = gelegt[gelegt.length - 1];
    if (letzte === undefined) return;
    setLage(l => { const n = { ...l }; delete n[letzte]; return n; });
    setZuege(z => z + 1);
    setAnsage(`Wieder an der Reihe: ${sagt(letzte)}.`);
  };

  // Teil 3: Antippen der Reihe nach; „Letzte zurücknehmen“ wie beim Einsortieren.
  const tippJetzt = tipps.findIndex(t => t === undefined);
  const tippe = (key: string) => {
    if (tippJetzt < 0 || fertig(ANTIPPEN)) return;
    const neu = tipps.map((t, k) => (k === tippJetzt ? key : t));
    const naechste = neu.findIndex(t => t === undefined);
    setTipps(neu);
    setZuege(z => z + 1);
    setAnsage(`Frage ${tippJetzt + 1}: ${tippZahl(key)} gewählt.${naechste >= 0 ? ` Als Nächstes: Frage ${naechste + 1}, ${ANFASSEN_RAND[naechste].frage}` : ' Alle vier gewählt. Prüf jetzt.'}`);
  };
  const tippZurueck = () => {
    const letzte = tipps.reduce((l, t, k) => (t === undefined ? l : k), -1);
    if (letzte < 0) return;
    setTipps(tipps.map((t, k) => (k === letzte ? undefined : t)));
    setZuege(z => z + 1);
    setAnsage(`Frage ${letzte + 1} ist wieder an der Reihe: ${ANFASSEN_RAND[letzte].frage}`);
  };
  /** Nummern der Fragen, die auf eine Zahl zeigen: eigene Wahl, nach „Zeig es mir“ die Lösung. */
  const marken = (key: string) => (status[ANTIPPEN] === 'gezeigt' ? TIPP_SOLL : tipps).flatMap((t, k) => (t === key ? [k] : []));

  const stufen: Stufe[] = [
    { titel: 'Einsortieren',
      aufgabe: {
        auftrag: <>16 Befragte haben zwei Fragen beantwortet: <b>Wo wohnst du?</b> (Stadt oder Land) und <b>Fährst du täglich Auto?</b> (ja oder nein). Eine <Begriff id="kreuztabelle">Kreuztabelle</Begriff> hat für jede Kombination der beiden Antworten eine Zelle. Die ersten {V} liegen schon in ihrer Zelle. Lies, was die übrigen {N - V} geantwortet haben, und tipp die Zelle an, in die die Person gehört. Passt jemand in keine Zelle, leg die Person unter die Tabelle. Dann prüf.<span className="af-hilfe"> Mit der Tastatur Tab zur Zelle, dann Enter.</span></>,
        pruefen: () => {
          if (offen.length) return { ok: false, unvollstaendig: true, hinweis: `Es warten noch ${offen.length} von ${N - V} Personen. Jede kommt in eine Zelle oder unter die Tabelle.` };
          const falsch = alle.filter(i => i >= V && lage[i] !== soll(i));
          if (!falsch.length) return { ok: true };
          setFrueher(f => [...new Set([...f, ...falsch])]);
          setLage(l => { const n = { ...l }; for (const i of falsch) delete n[i]; return n; });
          setAnsage('');
          return { ok: false, hinweis: `${falsch.length} von ${N - V} Personen ${falsch.length === 1 ? 'lag' : 'lagen'} nicht in ${falsch.length === 1 ? 'ihrer' : 'ihren'} Zelle${falsch.length === 1 ? '' : 'n'}. ${falsch.length === 1 ? 'Sie ist' : 'Sie sind'} wieder an der Reihe: Person ${nr(falsch)}.` };
        },
        hilfe: 'Lies beide Antworten. Die Wohnort-Antwort entscheidet die Zeile, die Auto-Antwort die Spalte. „Nur am Wochenende“ heißt: nicht täglich. Wer eine Frage nicht beantwortet hat, passt in keine Zelle.',
        gezeigt: <>So sieht es richtig aus: Jede Person liegt in ihrer Zelle, Person 12 unter der Tabelle.{frueher.length ? ` Umrandet sind die Personen, die du zuerst anders gelegt hattest: ${nr(frueher)}.` : ''}</>,
      },
      satz: <>Jede Person liegt in der Zelle, in der ihre beiden Antworten zusammentreffen. Jede Zelle zählt sie: ihre <Begriff id="absolute-haeufigkeit">absolute Häufigkeit</Begriff>.</>,
      zahlen: <>{`Stadt und nicht täglich: ${T.cells[0][0]}, Stadt und täglich: ${T.cells[0][1]}, Land und nicht täglich: ${T.cells[1][0]}, Land und täglich: ${T.cells[1][1]}. `}Person 12 hat die Autofrage nicht beantwortet: Sie passt in keine Zelle und zählt in der Tabelle nicht mit, ein <Begriff id="fehlende-werte">fehlender Wert</Begriff>.</>,
      bild: `eine Tabelle mit den Zeilen Stadt und Land und den Spalten nicht täglich und täglich. In den Zellen liegen schon die Personen 1 bis ${V}, als Nummern. Jede Zelle ist ein Knopf. Darüber steht, wer als Nächstes an der Reihe ist und was die Person gesagt hat; darunter ein Knopf für Personen, die in keine Zelle passen. Nach dem Prüfen steht in jeder Zelle ihre Anzahl.` },
    { titel: 'Die Ränder sind zwei Häufigkeitstabellen',
      aufgabe: {
        auftrag: <>Vergiss kurz die Kombinationen. Zähl aus der Tabelle nur eine Frage aus, wie in Sitzung 3: Wie viele der {RAND.n} in der Tabelle wohnen in der Stadt, wie viele auf dem Land? Und wie viele fahren täglich Auto, wie viele nicht? Trag die vier Zahlen ein und prüf.</>,
        pruefen: () => {
          const werte = Object.fromEntries(Object.entries(raender).map(([k, v]) => [k, zahlAus(v)])) as Record<RandFeld, number | null>;
          if (Object.values(werte).some(v => v === null)) return { ok: false, unvollstaendig: true, hinweis: 'Trag in alle vier Felder eine Zahl ein.' };
          const ok = (k: RandFeld) => werte[k] === RAENDER_SOLL[k];
          if ((Object.keys(RAENDER_SOLL) as RandFeld[]).every(ok)) return { ok: true };
          const teile = [
            !(ok('stadt') && ok('land')) ? 'Wohnort allein stimmt noch nicht.' : 'Wohnort allein stimmt.',
            !(ok('nein') && ok('ja')) ? 'Autofahren allein stimmt noch nicht.' : 'Autofahren allein stimmt.',
            werte.stadt === RAND.rowSums[0] + T.missing ? `${werte.stadt} wären alle aus der Stadt; Person 12 steht aber nicht in der Tabelle.` : '',
          ];
          return { ok: false, hinweis: teile.filter(Boolean).join(' ') };
        },
        hilfe: 'Für „Stadt“ zählst du die ganze Zeile Stadt zusammen, egal in welcher Spalte. Für „täglich“ die ganze Spalte täglich.',
        gezeigt: 'So sieht es richtig aus: Die Ränder der Tabelle mit Rand sind die beiden Häufigkeitstabellen. Deine Zahlen bleiben in den Feldern stehen.',
      },
      satz: <>Genau diese Zahlen stehen am Rand der Kreuztabelle: rechts der Wohnort allein, unten das Autofahren allein. Das sind die <Begriff id="randhaeufigkeit">Randverteilungen</Begriff>.</>,
      zahlen: <>Kurz gesagt: Am Rand steht jede Frage für sich. Wie die beiden zusammenhängen, verraten die Ränder nicht; das steht nur im Inneren, in der <Begriff id="gemeinsame-verteilung">gemeinsamen Verteilung</Begriff>. Unten rechts steht, wie viele in der Tabelle sind.</>,
      bild: 'links die Tabelle aus Teil 1 mit ihren vier Zahlen, daneben zwei kleine Häufigkeitstabellen mit je zwei Eingabefeldern: Wohnort allein (Stadt, Land) und Autofahren allein (nicht täglich, täglich). Nach dem Prüfen die Tabelle mit Rand: rechts die Summe jeder Zeile, unten die Summe jeder Spalte, unten rechts alle.' },
    { titel: 'Zeile, Spalte, Zelle',
      aufgabe: {
        auftrag: <>Vier Fragen an die Tabelle mit Rand. Tipp für jede Frage auf die passende Zahl; die Frage, die an der Reihe ist, steht über der Tabelle. Dann prüf.<span className="af-hilfe"> Mit der Tastatur Tab zur Zahl, dann Enter.</span></>,
        pruefen: () => {
          const fehlen = tipps.filter(t => t === undefined).length;
          if (fehlen) return { ok: false, unvollstaendig: true, hinweis: `Es fehlen noch ${fehlen} von ${TIPP_SOLL.length} Fragen. Tipp für jede Frage auf eine Zahl in der Tabelle.` };
          const falsch = TIPP_SOLL.flatMap((s, k) => (tipps[k] === s ? [] : [k]));
          if (!falsch.length) return { ok: true };
          setTipps(t => t.map((x, k) => (falsch.includes(k) ? undefined : x)));
          setAnsage('');
          return { ok: false, hinweis: `${falsch.map(k => ANFASSEN_RAND[k].falsch).join(' ')} ${falsch.length === 1 ? 'Sie ist' : 'Sie sind'} wieder an der Reihe.` };
        },
        hilfe: 'Eine Zelle ist eine Kombination; Summen einer ganzen Zeile oder Spalte stehen am Rand.',
        gezeigt: `So sieht es richtig aus: ${ANFASSEN_RAND.map((f, k) => `Frage ${k + 1} ist ${f.was}`).join(', ')}.`,
      },
      satz: <>Eine <b>Zeile</b> ist eine Gruppe (hier: wo jemand wohnt), eine <b>Spalte</b> eine Antwort (fährt täglich oder nicht), eine <b>Zelle</b> eine Kombination aus beidem.</>,
      zahlen: `Unten rechts steht N: alle ${RAND.n} in der Tabelle. In R heißt der Rand Total, N steht dort als N (valid).`,
      bild: 'die Tabelle mit Rand: Zeilen Stadt und Land, Spalten nicht täglich und täglich, rechts und unten der Rand. Jede Zahl ist ein Knopf und nennt ihre Zeile und Spalte. Darüber steht die Frage, die an der Reihe ist, darunter die Liste der vier Fragen mit deiner Wahl.' },
    { titel: 'Darf man die Zellen vergleichen?',
      aufgabe: {
        auftrag: <>{VGL.frage} Wähl unter der Tabelle eine Antwort und prüf.</>,
        pruefen: () => {
          if (vergleich === null) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst eine Antwort.' };
          return vergleich === VGL.richtig ? { ok: true } : { ok: false, hinweis: VGL.falsch[vergleich] };
        },
        hilfe: 'Vergleich nicht nur die beiden Zellen, sondern auch die Größe ihrer Gruppen am Rand.',
        gezeigt: `So sieht es richtig aus: ${VGL.optionen.find(o => o[0] === VGL.richtig)?.[1]} Deine Wahl bleibt unter der Tabelle stehen.`,
      },
      satz: 'Anzahlen ungleich großer Gruppen sind kein fairer Vergleich: Die größere Gruppe hat fast überall mehr Menschen.',
      zahlen: <>Zwei Fragen bleiben. <b>Wie vergleicht man fair?</b> Mit Anteilen, jede Gruppe für sich 100 % (Aufgabe 2). <b>Und ist ein Unterschied mehr als Zufall?</b> Das klärt Aufgabe 3. In Schritt 3 liest du die echte Tabelle genauso; R schreibt den Rand als Total und die Fehlenden als Missing.</>,
      bild: 'dieselbe Tabelle mit Rand, darunter drei Antworten zur Auswahl.' },
  ];

  const sortieren = stufe === SORTIEREN && !fertig(SORTIEREN);
  const tippen = stufe === ANTIPPEN && !fertig(ANTIPPEN);
  const stand = JSON.stringify([stufe, zuege, raender, vergleich]);

  /** Teil 1: die Zellen als Knöpfe (Einsortieren) oder mit den Personen und ihrer Anzahl. */
  const sortZelle = (i: number, j: number) => {
    const r = ZEILEN[i], s = SPALTEN[j], leute = drin(r, s);
    // Leerzeichen zwischen den Nummern, damit der sichtbare Text „2 5“ lautet und im Namen des Knopfs steht (WCAG 2.5.3).
    const chips = <span className="af-kt-leute">{leute.map((k, n) => <span key={k}>{n ? ' ' : null}<Chip i={k} markiert={markiert.includes(k)} /></span>)}</span>;
    return sortieren
      ? <button type="button" className="af-zelle-knopf" onClick={() => lege(`${r}|${s}`)}
        aria-label={`${leute.length ? `Person ${leute.map(k => k + 1).join(' ')}` : 'Leer'} – in die Zelle ${r} und ${ANFASSEN_SPALTEN[s]} legen`}>{chips}</button>
      : <div className="af-zelle">{chips}{geloest ? <b className="af-anzahl af-erscheint">{T.cells[i][j]}</b> : null}</div>;
  };
  /** Teil 3: jede Zahl der Tabelle mit Rand als Knopf, mit den Nummern der Fragen, die auf sie zeigen. */
  const tippZelle = (i: number, j: number) => {
    const key = `${i}|${j}`, wert = countOf(T, i, j), m = marken(key);
    const zeichen = m.length ? <span className="k5-wahl-marken" aria-hidden="true">{m.map(k => <span key={k} className="k5-wahl-marke">{k + 1}</span>)}</span> : null;
    const name = `${wert}: ${ortText(i, j)}${m.length ? `; gewählt für Frage ${m.map(k => k + 1).join(' und ')}` : ''}`;
    // Die Nummern stehen neben dem Knopf, nicht in ihm: So enthält sein Name den sichtbaren Text (WCAG 2.5.3).
    return <div className="k5-tipp-zelle">
      {tippen
        ? <button type="button" className="k5-tipp-knopf" onClick={() => tippe(key)} aria-label={name}><b>{wert}</b></button>
        : <span className="k5-tipp-fest" aria-label={name} role="img"><b>{wert}</b></span>}
      {zeichen}
    </div>;
  };
  const feld = (k: RandFeld, name: string) => <input className="k5-feld" type="text" inputMode="numeric" autoComplete="off" aria-label={name}
    value={raender[k]} readOnly={fertig(RAENDER)} onChange={e => setRaender(alt => ({ ...alt, [k]: e.target.value }))} />;

  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={stand}>
    {sortieren ? <div className="af-jetzt">
      {jetzt >= 0
        ? <div className="k5-person"><Figur /><div><b>{`Person ${jetzt + 1}`}</b>
          <p className="k5-blase">{`„${anfassenWorte(jetzt).wohnort}“`}<br />{`Auto? „${anfassenWorte(jetzt).auto}“`}</p></div></div>
        : <p><b>Alle liegen.</b> Prüf jetzt deine Tabelle.</p>}
      <p className="af-hilfe-zeile" aria-live="polite">{ansage}</p>
    </div> : null}
    {tippen ? <div className="af-jetzt">
      {tippJetzt >= 0
        ? <p><span className="k5-wahl-marke" aria-hidden="true">{tippJetzt + 1}</span><span><b>{`Frage ${tippJetzt + 1} von ${TIPP_SOLL.length}:`}</b>{` ${ANFASSEN_RAND[tippJetzt].frage}`}</span></p>
        : <p><b>Alle vier gewählt.</b> Prüf jetzt deine Antworten.</p>}
      <p className="af-hilfe-zeile" aria-live="polite">{ansage}</p>
    </div> : null}

    {stufe === SORTIEREN ? <div className="af-bild af-kt-rahmen">
      <BspTabelle rand={false} inhalt={sortZelle} caption={`Kreuztabelle: Wohnort in den Zeilen, „Fährst du täglich Auto?“ in den Spalten${geloest ? ', mit den Anzahlen' : ''}`} />
    </div> : null}

    {stufe === RAENDER ? <div className="af-bild k5-raender">
      <div className="k5-reihe">
        {fertig(RAENDER)
          ? <div className="af-kt-rahmen k5-mit-rand af-erscheint"><BspTabelle rand inhalt={(i, j) => <b>{countOf(T, i, j)}</b>} klasse="lehrbuch" caption="Die Kreuztabelle mit Rand: rechts die Summe jeder Zeile, unten die Summe jeder Spalte, unten rechts alle" /></div>
          : <div className="af-kt-rahmen"><BspTabelle rand={false} inhalt={(i, j) => <b>{T.cells[i][j]}</b>} klasse="lehrbuch" caption="Die Tabelle aus Teil 1" /></div>}
        <table className="af-kt k5-klein">
          <caption>Wohnort allein</caption>
          <tbody>
            <tr><th scope="row">Stadt</th><td>{feld('stadt', 'Wohnort allein: Stadt')}</td></tr>
            <tr><th scope="row">Land</th><td>{feld('land', 'Wohnort allein: Land')}</td></tr>
          </tbody>
        </table>
        <table className="af-kt k5-klein">
          <caption>Autofahren allein</caption>
          <tbody>
            <tr><th scope="row">nicht täglich</th><td>{feld('nein', 'Autofahren allein: nicht täglich')}</td></tr>
            <tr><th scope="row">täglich</th><td>{feld('ja', 'Autofahren allein: täglich')}</td></tr>
          </tbody>
        </table>
      </div>
    </div> : null}

    {stufe === ANTIPPEN || stufe === VERGLEICH ? <div className="af-bild af-kt-rahmen">
      <BspTabelle rand inhalt={stufe === ANTIPPEN ? tippZelle : (i, j) => <b>{countOf(T, i, j)}</b>} klasse={stufe === ANTIPPEN ? 'k5-tippen' : 'lehrbuch'}
        caption="Die Kreuztabelle mit Rand: Wohnort in den Zeilen, „Fährst du täglich Auto?“ in den Spalten, rechts und unten die Summen" />
    </div> : null}

    {sortieren ? <div className="af-knoepfe af-kt-aktionen">
      <button type="button" className={`af-fehlt-knopf${aussen.length ? ' belegt' : ''}`} onClick={() => lege(AUSSEN)}
        aria-label={`Passt in keine Zelle${aussen.length ? `, dort liegt schon Person ${nr(aussen)}` : ''}`}>
        <span>Passt in keine Zelle</span>{aussen.map(i => <Chip key={i} i={i} />)}
      </button>
      {offen.length < N - V ? <button type="button" className="knopf hell" onClick={zuruecknehmen}>Letzte zurücknehmen</button> : null}
    </div> : null}
    {stufe === SORTIEREN && !sortieren ? <p className="af-kt-fehlt"><span>Unter der Tabelle:</span>{aussen.map(i => <Chip key={i} i={i} markiert={markiert.includes(i)} />)}
      <span>{`Person ${(aussen[0] ?? 11) + 1}, keine Angabe zur Autofrage`}</span></p> : null}

    {stufe === ANTIPPEN ? <ol className="k5-tipp-liste">
      {ANFASSEN_RAND.map((f, k) => {
        const t = status[ANTIPPEN] === 'gezeigt' ? TIPP_SOLL[k] : tipps[k];
        return <li key={k} className={tippen && k === tippJetzt ? 'jetzt' : undefined}>
          <span className="k5-wahl-marke" aria-hidden="true">{k + 1}</span>
          <span>{f.frage} <b>{t === undefined ? 'noch offen' : `${status[ANTIPPEN] === 'gezeigt' ? 'richtig' : 'deine Zahl'}: ${tippZahl(t)} (${tippOrt(t)})`}</b></span>
        </li>;
      })}
    </ol> : null}
    {tippen && tipps.some(t => t !== undefined) ? <div className="af-knoepfe af-kt-aktionen">
      <button type="button" className="knopf hell" onClick={tippZurueck}>Letzte zurücknehmen</button>
    </div> : null}

    {stufe === VERGLEICH ? <fieldset className="af-wahl k5-wahl-spalte" disabled={fertig(VERGLEICH)}>
      <legend>{VGL.frage}</legend>
      {VGL.optionen.map(([k, text]) => <label key={k}><input type="radio" name="k5-vergleich" value={k} checked={vergleich === k} onChange={() => setVergleich(k)} />{text}</label>)}
    </fieldset> : null}
    <p className="af-achse">Ein Beispiel mit 16 Befragten. Zeilen: Wohnort. Spalten: Fährst du täglich Auto?</p>
  </Stufen>;
}

/* ---------- Aufgabe 2: Gruppen fair vergleichen, die 100-%-Brille (Variante B des Prototyps) ---------- */

// Teile: 0 Die Zeilen-Brille (Prozente für Stadt und Land selbst eintragen), 1 Drei Brillen (Zeilen-, Spalten-, Gesamt-Brille umschalten,
// dann die Frage „aller Befragten …“), 2 Die richtige Brille für die Leitfrage.
const ZEILENBRILLE = 0, DREI = 1, LEIT = 2;
const brilleName = (b: Basis) => ANFASSEN_BRILLEN.find(x => x.basis === b)?.name ?? '';
/** Ist die Zahl (i, j) mit dieser Brille die Basis, also 100 %? */
const istBasis = (b: Basis | null, i: number, j: number) =>
  b === 'row' ? j === R && i !== R : b === 'col' ? i === R && j !== R : b === 'total' ? i === R && j === R : false;

/**
 * Die Tabelle mit Rand unter einer Brille: eingerahmt, was 100 % ist, in jeder Zelle unter der Anzahl ihr Prozent.
 * `felder`: Teil 1, statt der Prozente der Spalte „täglich“ je ein Eingabefeld (die übrigen Zellen ohne Prozent).
 */
function BrillenTabelle({ brille, felder }: { brille: Basis | null; felder?: (i: number) => ReactNode }) {
  return <BspTabelle rand klasse="lehrbuch k5-brille"
    caption={brille ? `Die Kreuztabelle mit der ${brilleName(brille)}: eingerahmt ist, was 100 % ist; in jeder Zelle unter der Anzahl ihr Prozent` : 'Die Kreuztabelle mit Rand'}
    zellKlasse={(i, j) => (istBasis(brille, i, j) ? 'k5-basis' : '')}
    inhalt={(i, j) => {
      const n = countOf(T, i, j);
      if (i !== R && j !== R) {
        if (felder) return j === 1 ? <span className="k5-eingabe"><b>{n}</b><span className="k5-pfeil">{'→ '}{felder(i)}{' %'}</span></span> : <b>{n}</b>;
        return <><b>{n}</b>{brille ? <span className="k5-pz">{pz(percent(T, brille, i, j))}</span> : null}</>;
      }
      return <><b>{n}</b>{istBasis(brille, i, j) ? <span className="k5-pz">= 100 %</span> : null}</>;
    }} />;
}

function Prozent({ vorlage }: { vorlage: number }) {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [eingabe, setEingabe] = useState(['', '']);
  const [brille, setBrille] = useState<Basis>('row');
  const [wahl2, setWahl2] = useState<Basis | null>(null);
  const [wahl3, setWahl3] = useState<Basis | null>(null);
  const a = useAntworten();
  const a1Offen = KERN_A1.some(q => !richtig5(q, a[q.id]));
  const fertig = (i: number) => !!status[i];
  const vonVorn = () => { setEingabe(['', '']); setBrille('row'); setWahl2(null); setWahl3(null); };
  // Nach „Zeig es mir“ in Teil 2 ist die richtige Brille aufgesetzt.
  useEffect(() => { if (status[DREI] === 'gezeigt') setBrille(ANFASSEN_BRILLE_FRAGE.richtig); }, [status]);
  const soll = [0, 1].map(i => percent(T, 'row', i, 1));
  const [zi, zj] = ANFASSEN_BRILLE_FRAGE.zelle;
  const drei = ANFASSEN_BRILLEN.map(b => pz(percent(T, b.basis, zi, zj)));
  const stufen: Stufe[] = [
    { titel: 'Die Zeilen-Brille',
      aufgabe: {
        auftrag: <>In Aufgabe 1 hast du gesehen: 4 gegen 3 ist kein fairer Vergleich, weil die Gruppen verschieden groß sind. Hier machst du sie vergleichbar. Mit der Zeilen-Brille ist jede Zeile 100 %. Rechne aus, wie viel Prozent jeder Gruppe täglich fahren, und trag es ein.</>,
        pruefen: () => {
          const w = eingabe.map(zahlAus);
          if (w.some(v => v === null)) return { ok: false, unvollstaendig: true, hinweis: 'Trag für Stadt und Land je eine Zahl ein.' };
          const teil = (k: number) => {
            const v = w[k] as number;
            if (Math.abs(v - soll[k]) <= ANFASSEN_ZEILEN_TOL) return '';
            if (Math.abs(v * 100 - soll[k]) <= ANFASSEN_ZEILEN_TOL) return `${ZEILEN[k]}: Das ist der Anteil als Kommazahl; in Prozent nimmst du ihn mal 100.`;
            return `${ZEILEN[k]} stimmt noch nicht.`;
          };
          const t = [teil(0), teil(1)].filter(Boolean);
          return t.length ? { ok: false, hinweis: t.join(' ') } : { ok: true };
        },
        hilfe: 'Teil die Zahl in der Zelle durch die Größe ihrer Zeile (am Rand) und nimm mal 100.',
        gezeigt: `So sieht es richtig aus: Stadt ${pz(soll[0])}, Land ${pz(soll[1])}. Deine Zahlen stehen unter der Tabelle.`,
      },
      satz: <>Das sind <Begriff id="zeilenprozente">Zeilenprozente</Begriff>: Jede Gruppe (Zeile) ist 100 %. Stadt {pz(soll[0])}, Land {pz(soll[1])}.</>,
      zahlen: <>{`Der Abstand: ${de(soll[1], 0)} − ${de(soll[0], 0)} = ${de(soll[1] - soll[0], 0)} `}<Begriff id="prozentpunkte">Prozentpunkte</Begriff>. Kurz gesagt: Prozentpunkte messen, wie weit zwei Prozentzahlen auseinanderliegen. So vergleicht man Gruppen fair. {`Geteilt ergäbe sich ein Verhältnis, ${de(soll[1], 0)} ÷ ${de(soll[0], 0)} ≈ ${de(round1(soll[1] / soll[0]), 1)}: eine andere Zahl für denselben Unterschied.`}</>,
      bild: 'die Tabelle mit Rand. Die Zeilen Stadt und Land sind am Rand eingerahmt, dort steht „= 100 %“. In der Spalte täglich steht neben jeder Anzahl ein Eingabefeld für das Prozent. Nach dem Prüfen stehen in allen Zellen die Zeilenprozente.' },
    { titel: 'Drei Brillen',
      aufgabe: {
        auftrag: <>Setz nacheinander jede Brille auf und schau, was eingerahmt wird. Dann beantworte die Frage unter der Tabelle.</>,
        pruefen: () => {
          if (wahl2 === null) return { ok: false, unvollstaendig: true, hinweis: 'Wähl unter der Tabelle eine Brille als Antwort.' };
          return wahl2 === ANFASSEN_BRILLE_FRAGE.richtig ? { ok: true } : { ok: false, hinweis: ANFASSEN_BRILLE_FRAGE.falsch[wahl2] };
        },
        hilfe: '„Aller Befragten“: Wer ist dann 100 %? Setz die Brillen auf und schau, was eingerahmt ist.',
        gezeigt: `So sieht es richtig aus: die ${brilleName(ANFASSEN_BRILLE_FRAGE.richtig)}, jetzt aufgesetzt. Deine Wahl bleibt unter der Tabelle stehen.`,
      },
      satz: <>„Aller Befragten“ heißt: Die ganze Tabelle ist 100 %. Das sind <Begriff id="gesamtprozente">Gesamtprozente</Begriff>: {countOf(T, zi, zj)} von {RAND.n} = {drei[2]}.</>,
      zahlen: <>Dieselbe Zelle hat also drei Prozentwerte, je nachdem, wer 100 % ist: {drei[0]} (Zeile), {drei[1]} (Spalte), {drei[2]} (gesamt). Mit der Spalten-Brille heißen sie <Begriff id="spaltenprozente">Spaltenprozente</Begriff>.</>,
      bild: 'die Tabelle mit Rand, darüber drei Knöpfe für die Zeilen-, Spalten- und Gesamt-Brille. Mit jeder Brille ist eingerahmt, was 100 % ist, und in jeder Zelle steht unter der Anzahl ihr Prozent. Unter der Tabelle ein Satz zur aufgesetzten Brille und die Frage mit drei Antworten.' },
    { titel: 'Die richtige Brille für die Leitfrage',
      aufgabe: {
        auftrag: <>{ANFASSEN_LEITBRILLE.frage} Wähl unter der Tabelle und prüf.</>,
        pruefen: () => {
          if (wahl3 === null) return { ok: false, unvollstaendig: true, hinweis: 'Wähl zuerst eine Brille.' };
          return wahl3 === ANFASSEN_LEITBRILLE.richtig ? { ok: true } : { ok: false, hinweis: ANFASSEN_LEITBRILLE.falsch[wahl3] };
        },
        hilfe: 'Was vergleicht die Leitfrage, zwei Gruppen oder zwei Antworten? Wo stehen diese Gruppen?',
        gezeigt: `So sieht es richtig aus: ${ANFASSEN_LEITBRILLE.optionen.find(o => o[0] === ANFASSEN_LEITBRILLE.richtig)?.[1]}. Deine Wahl bleibt unter der Tabelle stehen.`,
      },
      satz: <>Die Leitfrage vergleicht <b>Gruppen</b> (Stadt gegen Land). Die Gruppen stehen in den Zeilen, also Zeilenprozente.</>,
      zahlen: <>Faustregel: Die Gruppen, die du vergleichen willst, sind die 100 %. {`In R heißt das im nächsten Schritt `}<code>percentages = "row"</code>{`; in Schritt ${vorlage} setzt du der echten Tabelle diese Brille auf.`}</>,
      bild: 'die Tabelle mit Rand ohne Brille, darunter drei Antworten. Nach dem Prüfen ist die Brille der Leitfrage aufgesetzt.' },
  ];
  const stand = JSON.stringify([stufe, eingabe, wahl2, wahl3]);
  const feld = (i: number) => <input className="k5-feld" type="text" inputMode="decimal" autoComplete="off" aria-label={`${ZEILEN[i]}, täglich in Prozent`}
    value={eingabe[i]} onChange={e => setEingabe(alt => alt.map((x, k) => (k === i ? e.target.value : x)))} />;
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={stand}>
    {stufe === 0 && a1Offen ? <p className="af-hilfe-zeile af-hinweis">Am besten bearbeitest du erst <a href="#a1">Aufgabe 1</a>: Das Beispiel stammt von dort.</p> : null}
    {stufe === DREI ? <div className="af-knoepfe k5-brillen" role="group" aria-label="Brille aufsetzen">
      {ANFASSEN_BRILLEN.map(b => <button key={b.basis} type="button" className="knopf hell" aria-pressed={brille === b.basis} onClick={() => setBrille(b.basis)}>{b.name}</button>)}
    </div> : null}
    <div className="af-bild af-kt-rahmen">
      {stufe === ZEILENBRILLE ? (fertig(ZEILENBRILLE) ? <BrillenTabelle brille="row" /> : <BrillenTabelle brille="row" felder={feld} />)
        : stufe === DREI ? <BrillenTabelle brille={brille} />
          : <BrillenTabelle brille={fertig(LEIT) ? 'row' : null} />}
    </div>
    {stufe === ZEILENBRILLE && fertig(ZEILENBRILLE) ? <p className="af-hilfe-zeile">{`Deine Zahlen: Stadt ${eingabe[0] || '–'} %, Land ${eingabe[1] || '–'} %.`}</p> : null}
    {stufe === DREI ? <p className="af-hilfe-zeile k5-erklaert" aria-live="polite">{ANFASSEN_BRILLEN.find(b => b.basis === brille)?.erklaert}</p> : null}
    {stufe === DREI ? <fieldset className="af-wahl" disabled={fertig(DREI)}>
      <legend>{`Frage: ${ANFASSEN_BRILLE_FRAGE.frage}`}</legend>
      {ANFASSEN_BRILLEN.map(b => <label key={b.basis}><input type="radio" name="k5-brille-frage" value={b.basis} checked={wahl2 === b.basis} onChange={() => setWahl2(b.basis)} />{b.name}</label>)}
    </fieldset> : null}
    {stufe === LEIT ? <fieldset className="af-wahl k5-wahl-spalte" disabled={fertig(LEIT)}>
      <legend>{ANFASSEN_LEITBRILLE.frage}</legend>
      {ANFASSEN_LEITBRILLE.optionen.map(([b, text]) => <label key={b}><input type="radio" name="k5-leitbrille" value={b} checked={wahl3 === b} onChange={() => setWahl3(b)} />{text}</label>)}
    </fieldset> : null}
    <p className="af-achse">Das Beispiel aus Aufgabe 1: {RAND.n} Befragte in der Tabelle. Zeilen: Wohnort. Spalten: Fährst du täglich Auto?</p>
  </Stufen>;
}

/* ---------- Übung 2, letzter Schritt: die echte Tabelle als Mosaik (gesperrt bis zu den Kernfragen von Aufgabe 1 und 2) ---------- */

type Zeile = { name: string; n: number; ja: number; k: 'a' | 'b' };
const ECHT_RAND = margins(MISS_NW);
const ECHT: Zeile[] = MISS_NW.rows.map((r, i) => ({ name: r, n: ECHT_RAND.rowSums[i], ja: MISS_NW.cells[i][1], k: i === 0 ? 'a' : 'b' }));
const anteil = (z: Zeile) => 100 * z.ja / z.n;
const klemmen = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Doppelpfeil zwischen zwei x-Werten; ist er zu kurz für Spitzen, wird er eine Klammer mit Beschriftung rechts daneben. */
function Abstand({ x1, x2, y, text, links, rechts }: { x1: number; x2: number; y: number; text: string; links: number; rechts: number }) {
  const l = Math.min(x1, x2), r = Math.max(x1, x2), kurz = r - l < 22;
  const daneben = r - l < 120 && r + 8 + text.length * 7.4 <= rechts;
  const tx = daneben ? r + 8 : klemmen((l + r) / 2, links + 80, rechts - 80);
  return <g className="af-erscheint">
    <line x1={kurz ? l : l + 2} x2={kurz ? r : r - 2} y1={y} y2={y} className="af-pfeil" />
    {kurz ? <>
      <line x1={l} x2={l} y1={y - 5} y2={y + 5} className="af-pfeil" /><line x1={r} x2={r} y1={y - 5} y2={y + 5} className="af-pfeil" />
    </> : <>
      <polygon points={`${l},${y} ${l + 7},${y - 4.5} ${l + 7},${y + 4.5}`} className="af-pfeilspitze" />
      <polygon points={`${r},${y} ${r - 7},${y - 4.5} ${r - 7},${y + 4.5}`} className="af-pfeilspitze" />
    </>}
    <text x={tx} y={daneben ? y + 4.5 : y + 22} textAnchor={daneben ? 'start' : 'middle'} className="af-text fett">{text}</text>
  </g>;
}

/** Achse 0 bis 100 % mit Hilfslinien. */
function Achse({ x, y, oben, rechts }: { x: (p: number) => number; y: number; oben: number; rechts: number }) {
  return <>
    {[0, 25, 50, 75, 100].map(p => <line key={p} x1={x(p)} x2={x(p)} y1={oben} y2={y} className="af-gitter" />)}
    <line x1={x(0)} x2={rechts} y1={y} y2={y} className="af-achsenlinie" />
    {[0, 25, 50, 75, 100].map(p => <text key={p} x={x(p)} y={y + 17} textAnchor={p === 0 ? 'start' : p === 100 ? 'end' : 'middle'} className="af-text">{`${p} %`}</text>)}
  </>;
}

/** Mosaik: Jede Gruppe ein Balken auf 100 %, so dick, wie die Gruppe groß ist; jede Fläche eine Zelle. Gefüllt die Kategorie, um die es geht. */
function MosaikBild({ W, zeilen, einheit, abstand }: { W: number; zeilen: Zeile[]; einheit: string; abstand: boolean }) {
  if (W < 120) return null;
  const pl = 16, pr = 16, inner = W - pl - pr, x = (p: number) => pl + p / 100 * inner;
  const alle = zeilen.reduce((s, z) => s + z.n, 0), hoehe = 150, labelH = 22, gap = 6;
  const dicke = zeilen.map(z => Math.max(16, hoehe * z.n / alle));
  const tops = dicke.map((_, i) => 4 + labelH + dicke.slice(0, i).reduce((s, d) => s + d + labelH + gap, 0));
  const unten = tops[tops.length - 1] + dicke[dicke.length - 1];
  const yAbstand = unten + 6, yAchse = yAbstand + (abstand ? 36 : 0), H = yAchse + 24;
  const schmal = W < 440;
  const [p0, p1] = zeilen.map(z => round1(anteil(z)));
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false" className="af-svg">
    <Achse x={x} y={yAchse} oben={tops[0] - 4} rechts={W - pr} />
    {abstand ? zeilen.map((z, i) => <line key={z.name} x1={x(anteil(z))} x2={x(anteil(z))} y1={tops[i] + dicke[i]} y2={yAbstand + 16} className="af-fuehrung" />) : null}
    {zeilen.map((z, i) => {
      const p = anteil(z), y = tops[i], d = dicke[i], mitte = y + d / 2 + 4.5;
      const jaText = pz(p), breitJa = x(p) - x(0) >= jaText.length * 8 + 10;
      return <g key={z.name} className="af-erscheint">
        <text x={pl} y={y - 7} className="af-text fett">{`${z.name}: ${whole(z.n)}${schmal ? '' : ` ${einheit}`}`}</text>
        <rect x={x(0)} y={y} width={x(p) - x(0)} height={d} className={`af-kasten ${z.k} ja`} />
        <rect x={x(p)} y={y} width={x(100) - x(p)} height={d} className={`af-kasten ${z.k} nein`} />
        <text x={breitJa ? (x(0) + x(p)) / 2 : x(p) + 6} y={mitte} textAnchor={breitJa ? 'middle' : 'start'} className="af-text fett">{jaText}</text>
        <text x={x(100) - 6} y={mitte} textAnchor="end" className="af-text">{pz(100 - p)}</text>
      </g>;
    })}
    {abstand ? <Abstand x1={x(anteil(zeilen[0]))} x2={x(anteil(zeilen[1]))} y={yAbstand + 12} text={`${de(round1(Math.abs(p1 - p0)), 1)} Prozentpunkte`} links={pl} rechts={W - pr} /> : null}
  </svg>;
}

function MosaikLegende({ ja, nein, dicke }: { ja: string; nein: string; dicke: string }) {
  return <Legende eintraege={[
    [<rect x={1} y={2} width={20} height={12} className="af-kasten a ja" />, `gefüllt: ${ja}`],
    [<rect x={1} y={2} width={20} height={12} className="af-kasten a nein" />, `leer: ${nein}`],
    [<><rect x={1} y={1} width={20} height={8} className="af-kasten b nein" /><rect x={1} y={11} width={20} height={4} className="af-kasten b nein" /></>, dicke],
  ]} />;
}

function MosaikEcht({ fertig }: { fertig: () => void }) {
  // Seit Auftrag 2 auch die Kernfragen von Aufgabe 1: Das Bild nennt die Größe beider Gruppen (Antwort von a1a).
  const offen = !useAufdecken([...KERN_A1, ...KERN_A3], richtig5);
  const [ref, W] = useBreite();
  useEffect(() => { if (!offen) fertig(); }, [offen]); // eslint-disable-line react-hooks/exhaustive-deps
  const [eN, eM] = ECHT, rN = round1(anteil(eN)), rM = round1(anteil(eM));
  return <div className="af">
    {offen
      ? <p className="af-gesperrt">Das Bild zeigt deine Tabelle aus <a href="#a3">Aufgabe 2</a> und erscheint, sobald in <a href="#a1-3">Aufgabe 1</a> und in <a href="#a3-8">Aufgabe 2</a> alle Fragen richtig sind. Es zeigt Antworten.</p>
      : <>
        <p className="af-satz">So zeigen Lehrbücher eine Kreuztabelle: als Mosaik. Jede Gruppe ist ein Balken auf 100 %, so dick, wie die Gruppe groß ist; jede Fläche ist eine Zelle.</p>
        <p className="af-zahlen">{`In deiner Tabelle würden ${pz(rM)} der Misstrauenden und ${pz(rN)} der übrigen nicht wählen: ${de(round1(rM - rN), 1)} Prozentpunkte Abstand. Beide Flächen für „würde nicht wählen“ sind schmal: Die große Mehrheit beider Gruppen will wählen. Die Misstrauenden sind gut doppelt so viele (${whole(eM.n)} und ${whole(eN.n)}).`}</p>
        <p className="sr-only">{`Im Bild: zwei Balken auf 100 %: misstraut nicht (${whole(eN.n)}) mit ${pz(rN)} würde nicht wählen, misstraut (${whole(eM.n)}, gut doppelt so dick) mit ${pz(rM)}. Eine Klammer zeigt den Abstand von ${de(round1(rM - rN), 1)} Prozentpunkten.`}</p>
      </>}
    <div className="af-bild" ref={ref} hidden={offen}>
      {offen ? null : <MosaikBild W={Math.min(W, 680)} zeilen={ECHT} einheit="Befragte" abstand />}
    </div>
    {offen ? null : <>
      <p className="af-achse">Misstrauen (<code>pe01</code>, voll oder eher zugestimmt) und Wahlabsicht (<code>pv01</code>): ALLBUS 2023, ungewichtet, {whole(ECHT_RAND.n)} Befragte in der Tabelle.</p>
      <MosaikLegende ja="würde nicht wählen" nein="würde wählen" dicke="Dicke: so viele Befragte hat die Gruppe" />
    </>}
  </div>;
}

/* ---------- Aufgabe 3: Wie sähe die Tabelle ohne Zusammenhang aus? ---------- */

// Teile (Prototyp, Auftrag 2): 0 Die erwartete Tabelle bauen (Regler „Stadt, täglich“ in Dritteln, richtig 4,67), 1 Beobachtet gegen
// erwartet (je Zelle „mehr“ oder „weniger“), 2 Chi-Quadrat zusammensetzen (Regler 2 bis 7: erst am kleinsten, dann am größten),
// 3 Wie groß ist groß? (Zufallstabellen mit denselben Rändern ziehen, ab 200 prüfen; danach der p-Wert).
// Gezogen wird mit random() aus stats.ts: ein neuer Startwert je Laden und je „Gezogene löschen“ (echter Zufall für die Studierenden);
// die Tests prüfen zieheBeispieltabelle() mit festem Startwert (content.test.ts).
const ERWARTET = 0, MEHR = 1, CHI = 2, ZIEHEN = 3;
const E = erwartet(T);
const A3 = A3_BEISPIEL;
const drittel = (i: number) => A3.von + i / 3;
const chiVon = (a: number) => chiQuadrat(beispielMit(a), E);
const CHI_EIGEN = chiVon(T.cells[0][1]).chi;
const STADT_TAEGLICH = Array.from({ length: A3.bis - A3.von + 1 }, (_, k) => A3.von + k);
/** Chi-Quadrat je möglicher Zufallstabelle (Stadt täglich 2 bis 7) und ob es mindestens so groß ist wie bei der eigenen Tabelle. */
const CHI_JE = Object.fromEntries(STADT_TAEGLICH.map(a => [a, chiVon(a).chi])) as Record<number, number>;
const weitDraussen = (a: number) => CHI_JE[a] >= CHI_EIGEN - 1e-9;
const neuerStart = () => Math.floor(Math.random() * 2 ** 31);
const HOECHSTENS = 1000;
const anteilText = (x: number) => `${de(x, 1)} %`;
const zeileText = (i: number) => (i === 0 ? 'Stadt' : 'Land');

/** Punkte über einer Achse für Chi-Quadrat: je gezogene Zufallstabelle ein Punkt; rot (Quadrat) heißt mindestens so groß wie bei deiner Tabelle. */
function ZufallsBild({ W, zuege }: { W: number; zuege: number[] }) {
  if (W < 120) return null;
  const pl = 16, pr = 16, inner = W - pl - pr, bis = 10, x = (c: number) => pl + c / bis * inner;
  const oben = 26, hoehe = 130, basis = oben + hoehe, H = basis + 26;
  const je: Record<number, number> = {};
  for (const a of zuege) je[a] = (je[a] ?? 0) + 1;
  const hoechster = Math.max(1, ...Object.values(je));
  // Stapel: Punkte mit demselben Chi-Quadrat übereinander; werden sie zu hoch, rücken sie zusammen und bilden eine Säule.
  const schritt = Math.min(7, hoehe / hoechster), r = 3;
  const stand: Record<number, number> = {};
  const lx = x(CHI_EIGEN), text = `deine Tabelle: ${de(A3.chi, 2)}`, rechtsPlatz = lx + 5 + text.length * 6.8 <= W - pr;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false" className="af-svg">
    {[0, 2, 4, 6, 8, 10].map(v => <line key={v} x1={x(v)} x2={x(v)} y1={oben} y2={basis} className="af-gitter" />)}
    <line x1={lx} x2={lx} y1={oben - 8} y2={basis} className="af-beobachtet" />
    <text x={rechtsPlatz ? lx + 5 : lx - 5} y={oben - 10} textAnchor={rechtsPlatz ? 'start' : 'end'} className="af-text fett">{text}</text>
    {zuege.map((a, k) => {
      const ebene = stand[a] ?? 0; stand[a] = ebene + 1;
      const cx = x(CHI_JE[a]), cy = basis - r - 1 - ebene * schritt;
      return weitDraussen(a)
        ? <rect key={k} x={cx - r} y={cy - r} width={2 * r} height={2 * r} className="k5-punkt rot" />
        : <circle key={k} cx={cx} cy={cy} r={r} className="k5-punkt" />;
    })}
    <line x1={x(0)} x2={W - pr} y1={basis} y2={basis} className="af-achsenlinie" />
    {[0, 2, 4, 6, 8, 10].map(v => <text key={v} x={x(v)} y={basis + 17} textAnchor={v === 0 ? 'start' : v === bis ? 'end' : 'middle'} className="af-text">{String(v)}</text>)}
  </svg>;
}

function Zufall({ schritt }: { schritt: number }) {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [stelle, setStelle] = useState<number>(A3.start);
  const [bewegt, setBewegt] = useState(false);
  const [mehr, setMehr] = useState<(number | null)[][]>([[null, null], [null, null]]);
  const [chiI, setChiI] = useState(T.cells[0][1] - A3.von);
  const [chiStufe, setChiStufe] = useState(0);
  const [zuege, setZuege] = useState<number[]>([]);
  const [wahl, setWahl] = useState<string | null>(null);
  const rng = useRef(random(neuerStart()));
  // „Zeig es mir“ in Teil 1 und 3 stellt den Regler auf die Lösung; der eigene Versuch bleibt als Zeile darunter stehen.
  const [versuch, setVersuch] = useState<{ t1?: number; t3?: number }>({});
  const [ref, W] = useBreite();
  const fertig = (i: number) => !!status[i];
  useEffect(() => {
    if (status[ERWARTET] === 'gezeigt' && versuch.t1 === undefined) { setVersuch(v => ({ ...v, t1: stelle })); setStelle(A3.richtig); }
    if (status[CHI] === 'gezeigt' && versuch.t3 === undefined) { setVersuch(v => ({ ...v, t3: chiI })); setChiI(A3.groesste - A3.von); }
  }, [status]); // eslint-disable-line react-hooks/exhaustive-deps
  const vonVornZiehen = () => { rng.current = random(neuerStart()); setZuege([]); };
  const vonVorn = () => { setVersuch({}); setStelle(A3.start); setBewegt(false); setMehr([[null, null], [null, null]]); setChiI(T.cells[0][1] - A3.von); setChiStufe(0); vonVornZiehen(); setWahl(null); };
  const ziehe = (k: number) => setZuege(alt => {
    const neu = [...alt];
    for (let n = 0; n < k && neu.length < HOECHSTENS; n++) neu.push(zieheBeispieltabelle(rng.current));
    return neu;
  });

  const a = drittel(stelle), m1 = beispielMit(a);
  const anteile = [100 * a / RAND.rowSums[0], 100 * m1[1][1] / RAND.rowSums[1]], alleAnteil = 100 * RAND.colSums[1] / RAND.n;
  const aChi = A3.von + chiI, chiJetzt = chiVon(aChi);
  const weit = zuege.filter(weitDraussen).length;
  const richtigMehr = (i: number, j: number) => Math.sign(T.cells[i][j] - E[i][j]);

  const stufen: Stufe[] = [
    { titel: 'Die erwartete Tabelle bauen',
      aufgabe: {
        auftrag: <>Die Ränder bleiben, wie sie sind: {RAND.rowSums[0]} in der Stadt, {RAND.rowSums[1]} auf dem Land, {RAND.colSums[1]} von {RAND.n} fahren täglich. Ohne Zusammenhang hätten Stadt und Land <b>denselben</b> Anteil täglich Fahrender wie alle zusammen. Stell die Zelle „Stadt, täglich“ so ein. Die anderen Zellen ergeben sich aus den Rändern.</>,
        pruefen: () => {
          if (!bewegt) return { ok: false, unvollstaendig: true, hinweis: 'Stell zuerst am Regler die Zelle „Stadt, täglich“ ein.' };
          return stelle === A3.richtig ? { ok: true } : { ok: false, hinweis: `Die Stadt läge dann bei ${anteilText(anteile[0])}, das Land bei ${anteilText(anteile[1])}.` };
        },
        hilfe: `Beide Gruppen sollen bei ${anteilText(alleAnteil)} landen, wie alle zusammen. ${anteilText(alleAnteil)} von ${RAND.rowSums[0]} sind wie viele?`,
        gezeigt: 'So sieht es richtig aus: Der Regler steht jetzt auf der erwarteten Tabelle. Dein Versuch steht unter dem Regler.',
      },
      satz: <>So sähe die Tabelle ohne Zusammenhang aus: die <Begriff id="erwartete-haeufigkeit">erwarteten Häufigkeiten</Begriff>. Kurz gesagt: dieselben Ränder, aber in jeder Gruppe derselbe Anteil.</>,
      zahlen: <>Die Regel dahinter: <b>erwartet = Zeilensumme × Spaltensumme ÷ N</b>, {`hier ${RAND.rowSums[0]} × ${RAND.colSums[1]} ÷ ${RAND.n} = ${de(E[0][1], 2)}`}. Kommastellen sind in Ordnung, es ist ein Gedankenexperiment. Die ganze Tabelle heißt auch Indifferenztabelle. <b>Häufige Verwechslung:</b> {`Ohne Zusammenhang heißt nicht, dass alle Zellen gleich voll sind (${de(A3.gleichverteilt, 2)} überall). Es heißt, dass alle Gruppen dieselben Anteile haben wie der Rand.`}</>,
      bild: 'die Tabelle mit Rand; die Ränder stehen fest, die vier Zellen folgen aus der Zelle „Stadt, täglich“, die du am Regler darunter einstellst. Unter der Tabelle der Anteil täglich Fahrender in der Stadt, auf dem Land und bei allen.' },
    { titel: 'Beobachtet gegen erwartet',
      aufgabe: {
        auftrag: <>Vergleich deine Tabelle mit der erwarteten. Tipp in jeder Zelle an, ob mehr oder weniger Menschen darin sind als erwartet.</>,
        pruefen: () => {
          if (mehr.flat().some(v => v === null)) return { ok: false, unvollstaendig: true, hinweis: 'Entscheide in allen vier Zellen: mehr oder weniger.' };
          const falsch = [0, 1].flatMap(i => [0, 1].filter(j => mehr[i][j] !== richtigMehr(i, j))).length;
          return falsch ? { ok: false, hinweis: `${falsch} von 4 ${falsch === 1 ? 'Zelle stimmt' : 'Zellen stimmen'} noch nicht.` } : { ok: true };
        },
        hilfe: 'Ist die beobachtete Zahl größer als die erwartete, sind es mehr.',
        gezeigt: 'So sieht es richtig aus: In jeder Zelle steht jetzt die Lösung unter deiner Wahl.',
      },
      satz: `In der Stadt fahren weniger täglich als erwartet (${T.cells[0][1]} statt ${de(E[0][1], 2)}), auf dem Land mehr (${T.cells[1][1]} statt ${de(E[1][1], 2)}).`,
      zahlen: 'Alle vier Abweichungen sind gleich groß, nur das Vorzeichen wechselt: Die Ränder stehen fest, was in einer Zelle fehlt, liegt in der Nachbarzelle zu viel.',
      bild: 'die vier Zellen deiner Tabelle, in jeder die beobachtete und die erwartete Anzahl und zwei Knöpfe: mehr und weniger.' },
    { titel: 'Chi-Quadrat zusammensetzen',
      aufgabe: {
        auftrag: <>Jede Zelle trägt ihren Abstand zur Erwartung bei: (beobachtet − erwartet)² ÷ erwartet. Die Summe heißt <b>Chi-Quadrat</b>. Verschieb die Tabelle mit dem Regler. {chiStufe === 0 ? 'Wo wird Chi-Quadrat am kleinsten? Stell das ein und prüf.' : 'Und wo am größten? Stell das ein und prüf.'}</>,
        pruefen: () => {
          if (chiStufe === 0) {
            if (aChi === A3.kleinste) { setChiStufe(1); return { ok: false, unvollstaendig: true, hinweis: `✓ Richtig: ${A3.kleinste} liegt am nächsten an der Erwartung ${de(E[0][1], 2)}, Chi-Quadrat ist fast 0. Jetzt die zweite Frage: Wo wird es am größten?` }; }
            return { ok: false, hinweis: `Bei ${aChi} ist Chi-Quadrat ${de(chiJetzt.chi, 2)}. Es geht noch kleiner.` };
          }
          return aChi === A3.groesste ? { ok: true } : { ok: false, hinweis: `Bei ${aChi} ist Chi-Quadrat ${de(chiJetzt.chi, 2)}. Es geht noch größer.` };
        },
        hilfe: chiStufe === 0 ? `Welche ganze Zahl liegt am nächsten an der erwarteten ${de(E[0][1], 2)}?` : `Je weiter weg von ${de(E[0][1], 2)}, desto größer. Probier beide Enden des Reglers.`,
        gezeigt: `So sieht es richtig aus: am kleinsten bei ${A3.kleinste}, am größten bei ${A3.groesste}. Der Regler steht jetzt am größten; dein Versuch steht unter dem Regler.`,
      },
      satz: <><Begriff id="chi-quadrat">Chi-Quadrat</Begriff> fasst den Abstand der ganzen Tabelle von der erwarteten in einer Zahl zusammen. Kurz gesagt: 0 hieße, die Tabelle sieht genau so aus wie ohne Zusammenhang; je größer, desto weiter weg.</>,
      zahlen: `Deine Tabelle (${T.cells[0][1]} in der Stadt) hat Chi-Quadrat = ${de(A3.chi, 2)}. Das Quadrat sorgt dafür, dass sich Abweichungen nach oben und unten nicht aufheben; das Teilen durch erwartet wiegt sie nach der Größe der Zelle.`,
      bild: 'die vier Zellen mit beobachteter und erwarteter Anzahl, dem Abstand und dem Beitrag jeder Zelle als Zahl und als Balken; darunter die Summe, Chi-Quadrat, und ein Regler für die beobachtete Zelle „Stadt, täglich“ von 2 bis 7.' },
    { titel: 'Wie groß ist groß?',
      aufgabe: {
        auftrag: <><b>Warum ziehen wir Stichproben?</b> Der ALLBUS fragt nicht alle Erwachsenen in Deutschland, die <Begriff id="grundgesamtheit">Grundgesamtheit</Begriff>, sondern eine zufällig ausgewählte <Begriff id="stichprobe">Stichprobe</Begriff> (kennst du aus Sitzung 1). Auch wenn es in der Grundgesamtheit keinen Zusammenhang gäbe, sähe jede Stichprobe ein wenig anders aus: Wer zufällig gefragt wird, verschiebt die Zellen. Darum spielst du hier viele Stichproben aus einer Welt ohne Zusammenhang durch, mit denselben Rändern wie deine Tabelle. Kurz gesagt: Du siehst, wie weit sich Tabellen allein durch die Zufallsauswahl von der erwarteten entfernen. Wie oft ist Chi-Quadrat dabei mindestens so groß wie bei deiner Tabelle ({de(A3.chi, 2)})? Zieh mindestens {A3.mindestens} Zufallstabellen und wähl dann unter dem Bild.</>,
        pruefen: () => {
          if (zuege.length < A3.mindestens) return { ok: false, unvollstaendig: true, hinweis: `Zieh zuerst mindestens ${A3.mindestens} Zufallstabellen (bisher ${zuege.length}): Bei wenigen schwankt der Anteil stark.` };
          if (wahl === null) return { ok: false, unvollstaendig: true, hinweis: 'Wähl unter dem Bild eine Antwort.' };
          if (wahl === A3.richtigeWahl) return { ok: true };
          return { ok: false, hinweis: wahl === 'nie' ? 'Sind es wirklich weniger als 1 von 100? Schau, wie viele rot sind.' : 'Ist es wirklich mehr als die Hälfte? Schau, wie viele rot sind.' };
        },
        hilfe: 'Zähl die roten Punkte und teil durch alle gezogenen; zieh ruhig noch mehr.',
        gezeigt: 'So sieht es richtig aus: etwa 10 bis 15 von 100. Deine Wahl bleibt unter dem Bild stehen.',
      },
      satz: <>Knapp 12 von 100 Zufallstabellen kommen mindestens so weit von der erwarteten Tabelle weg wie deine. Dieser Anteil heißt <Begriff id="p-wert">p-Wert</Begriff>, hier p ≈ {de(A3.p, 2)}.</>,
      zahlen: <>{`In deinen Ziehungen: ${weit} von ${zuege.length}; genau gerechnet ${de(A3.p, 3)}. `}<b>Kurz gesagt:</b> Der p-Wert sagt, wie oft ein mindestens so großer Abstand vorkäme, wenn es in der Grundgesamtheit keinen Zusammenhang gäbe. Je kleiner p, desto seltener schafft der Zufall allein so etwas, und desto eher spricht die Tabelle für einen echten Zusammenhang. <b>Wann gilt etwas als selten?</b> In den Sozialwissenschaften meist dann, wenn p unter 0,05 liegt, also seltener als in 5 von 100 Zufallstabellen. Dann heißt das Ergebnis <Begriff id="signifikanzniveau">signifikant</Begriff>; die Grenze 0,05 heißt Signifikanzniveau. Sie ist eine Konvention, kein Naturgesetz. <b>Hier:</b> {`p ≈ ${de(A3.p, 2)} liegt darüber. ${pz(percent(T, 'row', 0, 1))} gegen ${pz(percent(T, 'row', 1, 1))} klingt nach viel, aber bei ${RAND.n} Befragten schafft der Zufall so etwas nicht selten. Gegen „nur Zufall“ spricht das Ergebnis nicht. (Bei so kleinen erwarteten Zellen ist die Rechnung ohnehin wacklig; der Test braucht genug Befragte.) `}<b>Häufige Verwechslung:</b> p ist nicht die Wahrscheinlichkeit, dass es Zufall ist. p rechnet in der Welt ohne Zusammenhang und sagt, wie selten dort ein so großer Abstand wäre. {`In Schritt ${schritt + 1} rechnet R das für deine echte Tabelle.`}</>,
      bild: 'eine Achse für Chi-Quadrat von 0 bis 10, grün eine senkrechte Linie bei deiner Tabelle. Jede gezogene Zufallstabelle setzt einen Punkt bei ihrem Chi-Quadrat; Punkte mit demselben Wert stapeln sich, rote Quadrate sind mindestens so groß wie deine Tabelle. Darüber drei Knöpfe zum Ziehen, darunter eine Zeile mit der Zahl der gezogenen und der roten Tabellen und drei Antworten zur Auswahl. Alle Ziehungen stehen auch unter „Werte als Tabelle“.' },
  ];

  const breite = Math.min(W, 680);
  // chiStufe gehört nicht dazu: Die Meldung „✓ Richtig … Jetzt die zweite Frage“ soll stehen bleiben, wenn die zweite Frage erscheint.
  const stand = JSON.stringify([stufe, stelle, mehr, chiI, zuege.length, wahl]);
  const tabelleMit = (m: number[][], d: number, hervor?: [number, number]) => <BspTabelle rand klasse="lehrbuch k5-a3"
    caption="Die Tabelle des Beispiels mit Rand; die Ränder stehen fest"
    zellKlasse={(i, j) => (hervor && i === hervor[0] && j === hervor[1] ? 'k5-hervor' : '')}
    inhalt={(i, j) => <b>{i === R || j === R ? countOf(T, i, j) : de(m[i][j], d)}</b>} />;

  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={stand}>
    {stufe === ERWARTET ? <>
      <div className="af-bild af-kt-rahmen">{tabelleMit(m1, 2, [0, 1])}</div>
      <Regler label="Stadt, täglich:" anzahl={A3.stellen} index={stelle} setIndex={i => { setStelle(i); setBewegt(true); }} gesperrt={fertig(ERWARTET)}
        anzeige={i => de(drittel(i), 2)} wertText={i => `Stadt, täglich: ${de(drittel(i), 2)}; Anteil täglich in der Stadt ${anteilText(100 * drittel(i) / RAND.rowSums[0])}, auf dem Land ${anteilText(100 * beispielMit(drittel(i))[1][1] / RAND.rowSums[1])}`} />
      <p className="af-hilfe-zeile">{`Anteil täglich: Stadt ${anteilText(anteile[0])}, Land ${anteilText(anteile[1])}, alle ${anteilText(alleAnteil)}.`}</p>
      {versuch.t1 !== undefined ? <p className="af-hilfe-zeile">{`Dein Versuch: Stadt, täglich ${de(drittel(versuch.t1), 2)}.`}</p> : null}
    </> : null}

    {stufe === MEHR ? <div className="af-bild af-kt-rahmen">
      <BspTabelle rand={false} klasse="k5-mehr" caption="Beobachtet und erwartet in jeder Zelle, mit je zwei Knöpfen: mehr oder weniger als erwartet"
        inhalt={(i, j) => <div className="k5-mehr-zelle">
          <span>beobachtet <b>{T.cells[i][j]}</b></span><span>erwartet {de(E[i][j], 2)}</span>
          <span className="k5-mehr-knoepfe">{[[1, 'mehr'], [-1, 'weniger']].map(([v, t]) =>
            <button key={t} type="button" className="knopf hell" aria-pressed={mehr[i][j] === v} disabled={fertig(MEHR)}
              aria-label={`${t}: ${zeileText(i)}, ${ANFASSEN_SPALTEN[SPALTEN[j]]}`}
              onClick={() => setMehr(alt => alt.map((r, a2) => r.map((x, b2) => (a2 === i && b2 === j ? Number(v) : x))))}>{t}</button>)}</span>
          {status[MEHR] === 'gezeigt' ? <span className="k5-loesung">{`richtig: ${richtigMehr(i, j) > 0 ? 'mehr' : 'weniger'}`}</span> : null}
        </div>} />
    </div> : null}

    {stufe === CHI ? <>
      <div className="af-bild af-kt-rahmen">
        <BspTabelle rand={false} klasse="k5-chi" caption="Je Zelle: beobachtet, erwartet, Abstand und Beitrag zum Chi-Quadrat"
          inhalt={(i, j) => {
            const d = chiJetzt.teile[i][j], ab = beispielMit(aChi)[i][j] - E[i][j];
            return <div className="k5-chi-zelle">
              <span>beobachtet <b>{beispielMit(aChi)[i][j]}</b></span><span>erwartet {de(E[i][j], 2)}</span>
              <span className={ab >= 0 ? 'k5-plus' : 'k5-minus'}>{`Abstand ${ab >= 0 ? '+' : ''}${deZahl(ab, 2)}`}</span>
              <span>Beitrag <b>{de(d, 2)}</b> <span className="k5-balken" aria-hidden="true" style={{ width: `${Math.min(64, d * 7)}px` }} /></span>
            </div>;
          }} />
      </div>
      <p className="k5-chi-summe">Chi-Quadrat = <b>{de(chiJetzt.chi, 2)}</b></p>
      <Regler label="Stadt, täglich (beobachtet):" anzahl={A3.bis - A3.von + 1} index={chiI} setIndex={setChiI} gesperrt={fertig(CHI)}
        anzeige={i => String(A3.von + i)} wertText={i => `Stadt, täglich: ${A3.von + i}; Chi-Quadrat ${de(chiVon(A3.von + i).chi, 2)}`} />
      {versuch.t3 !== undefined ? <p className="af-hilfe-zeile">{`Dein Versuch: Stadt, täglich ${A3.von + versuch.t3}.`}</p> : null}
    </> : null}

    {stufe === ZIEHEN ? <>
      <div className="af-knoepfe k5-ziehen">
        <button type="button" className="knopf hell" onClick={() => ziehe(20)} aria-disabled={zuege.length >= HOECHSTENS ? true : undefined}>20 Zufallstabellen ziehen</button>
        <button type="button" className="knopf hell" onClick={() => ziehe(100)} aria-disabled={zuege.length >= HOECHSTENS ? true : undefined}>100 auf einmal</button>
        <button type="button" className="knopf hell" onClick={vonVornZiehen} aria-disabled={zuege.length ? undefined : true}>Gezogene löschen</button>
      </div>
    </> : null}
    {/* Immer da (nur versteckt), damit useBreite die Breite schon beim ersten Zeichnen kennt. */}
    <div className="af-bild" ref={ref} hidden={stufe !== ZIEHEN}>{stufe === ZIEHEN ? <ZufallsBild W={breite} zuege={zuege} /> : null}</div>
    {stufe === ZIEHEN ? <>
      <p className="af-hilfe-zeile k5-stand" aria-live="polite">{zuege.length
        ? `${whole(zuege.length)} Zufallstabellen gezogen, ${whole(weit)} davon mit Chi-Quadrat mindestens ${de(A3.chi, 2)} (rot).${zuege.length >= HOECHSTENS ? ' Mehr als 1.000 braucht es nicht.' : ''}`
        : 'Noch keine Zufallstabelle gezogen.'}</p>
      <Legende eintraege={[
        [<circle cx={11} cy={8} r={4} className="k5-punkt" />, `Chi-Quadrat unter ${de(A3.chi, 2)}`],
        [<rect x={7} y={4} width={8} height={8} className="k5-punkt rot" />, `mindestens ${de(A3.chi, 2)}`],
        [<line x1={11} x2={11} y1={1} y2={15} className="af-beobachtet" />, 'deine Tabelle'],
      ]} />
      <fieldset className="af-wahl" disabled={fertig(ZIEHEN)}>
        <legend>{`Wie oft ist Chi-Quadrat mindestens ${de(A3.chi, 2)}?`}</legend>
        {A3.wahlen.map(([k, t]) => <label key={k}><input type="radio" name="k5-p-wahl" value={k} checked={wahl === k} onChange={() => setWahl(k)} />{t}</label>)}
      </fieldset>
      <details className="af-werte">
        <summary>Werte als Tabelle</summary>
        <table className="daten">
          <caption>Gezogene Zufallstabellen nach „Stadt, täglich“</caption>
          <thead><tr><th scope="col">Stadt, täglich</th><th scope="col">Chi-Quadrat</th><th scope="col">gezogen</th></tr></thead>
          <tbody>{STADT_TAEGLICH.map(v => <tr key={v}><th scope="row">{v}</th><td>{de(CHI_JE[v], 2)}</td><td>{zuege.filter(x => x === v).length}</td></tr>)}</tbody>
        </table>
      </details>
    </> : null}
    <p className="af-achse">Das Beispiel aus Aufgabe 1: {RAND.n} Befragte in der Tabelle. Zeilen: Wohnort. Spalten: Fährst du täglich Auto?</p>
  </Stufen>;
}

/* ---------- Übung 5: Wie viele Befragte braucht es? (Plan §3.7, Teil 4) ---------- */

// Ein Teil: Gruppengröße je Gruppe am Regler, die Kurve des Abstands der beiden Anteile in der Welt ohne Zusammenhang mit ihren
// 95-von-100-Grenzen und die Linie der echten Tabelle; gesucht ist die kleinste Gruppengröße, bei der die Linie draußen liegt.
// Gesperrt bis zu den Kernfragen von Aufgabe 1 und 2 (das Bild zeigt den Abstand aus Aufgabe 2).
function Gruppengroesse() {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [ni, setNi] = useState(0);
  const [ref, W] = useBreite();
  const frei = useAufdecken([...KERN_A1, ...KERN_A3], richtig5);
  const G = GRUPPENGROESSE, n = G.n[ni], grenze = G.grenze[ni];
  const draussen = (i: number) => G.grenze[i] < NULLWELT.diff;
  const stufen: Stufe[] = [
    { titel: 'Wie viele Befragte braucht es?',
      aufgabe: {
        auftrag: `In Aufgabe 3 hast du gesehen: Ob der Zufall allein einen Abstand schafft, hängt auch an der Zahl der Befragten. Hier siehst du das am Abstand der beiden Anteile in Prozentpunkten statt am Chi-Quadrat. Die Kurve zeigt, wie weit dieser Abstand in einer Welt ohne Zusammenhang allein durch Zufall streut, für zwei gleich große Gruppen; die gefüllten Ränder sind die seltensten 5 von 100. Die grüne Linie ist der Abstand deiner Tabelle (${deZahl(NULLWELT.diff, 1)} Prozentpunkte). Schieb den Regler: Ab welcher Gruppengröße liegt die Linie im gefüllten Rand? Stell die kleinste ein.`,
        pruefen: () => (n === G.kleinste ? { ok: true }
          : { ok: false, hinweis: draussen(ni) ? `Bei je ${whole(n)} liegt die Linie draußen, aber es geht noch kleiner.` : `Bei je ${whole(n)} liegt die Linie noch zwischen den Grenzen.` }),
        hilfe: 'Achte auf den rechten gefüllten Rand der Kurve: Beginnt er links oder rechts der grünen Linie?',
      },
      satz: `Ab je ${G.kleinste} Befragten läge derselbe Abstand im gefüllten Rand, bei je ${G.n[G.n.indexOf(G.kleinste) - 1]} noch nicht. Kleine Gruppen liefern wackelige Prozent: Ihre Kurve ist breit, und auch ein großer Unterschied kommt dann ohne Zusammenhang leicht vor.`,
      zahlen: `Grenzen: bei je ${G.n[0]} ± ${deZahl(G.grenze[0], 1)}, bei je ${G.kleinste} ± ${deZahl(G.grenze[G.n.indexOf(G.kleinste)], 1)}, bei je ${whole(G.n[G.n.length - 1])} ± ${deZahl(G.grenze[G.n.length - 1], 1)} Prozentpunkte. Liegt ein Abstand im gefüllten Rand, wäre er signifikant (p unter 0,05). Bei zwei mal zwei Zellen ist das derselbe Test wie Chi-Quadrat, nur am Abstand der Anteile statt am Chi-Quadrat gezeichnet. Nenne darum im Bericht immer, wie viele Befragte in jeder Gruppe stehen.`,
      bild: 'eine Achse für den Abstand der Anteile in Prozentpunkten von −10 bis +10, gestrichelt die 0, grün durchgezogen der Abstand deiner Tabelle. Darüber die glatte Kurve der Welt ohne Zusammenhang mit gefüllten Rändern; je mehr Befragte, desto schmaler die Kurve und desto enger die Grenzen. Darunter ein Regler für die Gruppengröße.' },
  ];
  const gesperrt = !frei
    ? <p className="af-gesperrt">Diese Übung zeigt dein Ergebnis aus Aufgabe 2. Sie öffnet sich, sobald in <a href="#a1-3">Aufgabe 1</a> und in <a href="#a3-8">Aufgabe 2</a> alle Fragen richtig sind.</p>
    : undefined;
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} gesperrt={gesperrt} status={status} setStatus={setStatus} onVonVorn={() => setNi(0)} stand={String(ni)}>
    <div className="af-bild" ref={ref} hidden={!!gesperrt}>
      {gesperrt ? null : <PunkteAchseBild W={Math.min(W, 680)} werte={[]} gezogen={0} leer="" von={ZUFALL.von} bis={ZUFALL.bis} striche={ZUFALL.striche}
        referenz={{ wert: 0, text: 'kein Zusammenhang' }} beobachtet={{ wert: NULLWELT.diff, text: 'deine Tabelle' }}
        kurve={{ sd: grenze / 1.96, raender: [-grenze, grenze], spitze: 110 }} />}
    </div>
    {gesperrt ? null : <>
      <Regler label="Befragte je Gruppe" anzahl={G.n.length} index={ni} setIndex={setNi} anzeige={i => `je ${whole(G.n[i])}`}
        wertText={i => `je ${whole(G.n[i])} Befragte, Grenzen ± ${deZahl(G.grenze[i], 1)} Prozentpunkte${status[0] ? `; deine ${deZahl(NULLWELT.diff, 1)} liegen ${draussen(i) ? 'draußen' : 'dazwischen'}` : ''}`} />
      {/* Kein aria-live: Der Regler sagt dieselben Zahlen schon in aria-valuetext an (sonst doppelt bei jedem Wischen). */}
      <p className="af-zahlen af-rechnung">{`Bei je ${whole(n)} Befragten liegen die 95-von-100-Grenzen bei ± ${deZahl(grenze, 1)} Prozentpunkten.${status[0] ? ` Deine ${deZahl(NULLWELT.diff, 1)} liegen ${draussen(ni) ? 'draußen' : 'dazwischen'}.` : ''}`}</p>
      <p className="af-achse">Abstand „würde nicht wählen“ in Prozentpunkten: misstraut minus misstraut nicht. Gedachte gleich große Gruppen aus der Welt ohne Zusammenhang ({pz(NULLWELT.anteil)} würden nicht wählen).</p>
      <Legende eintraege={[
        [<path d="M1,14 C6,14 7,2 11,2 C15,2 16,14 21,14" className="af-kurve" />, 'Welt ohne Zusammenhang'],
        [<path d="M1,14 L1,9 C3,11 4,13 6,14 Z M21,14 L21,9 C19,11 18,13 16,14 Z" className="af-kurve-rand" />, 'die seltensten 5 von 100'],
        [<line x1={11} x2={11} y1={1} y2={15} className="af-beobachtet" />, 'deine Tabelle'],
        [<line x1={11} x2={11} y1={1} y2={15} className="af-null" />, 'die 0: kein Zusammenhang'],
      ]} />
    </>}
  </Stufen>;
}

export const BAUSTEINE: Record<string, Baustein> = {
  AnfassenZellen: () => <Zellen />,
  AnfassenProzent: () => <Prozent vorlage={2} />,
  MosaikEcht: ({ fertig }) => <MosaikEcht fertig={fertig} />,
  AnfassenZufall: () => <Zufall schritt={1} />,
  AnfassenGruppengroesse: () => <Gruppengroesse />,
  MutateA1: ({ fertig }) => <Aufdecken fertig={fertig} fragen={QUESTIONS.a3.filter(q => A3_GRUPPEN.includes(q.id))} schritt={5} welche="die Fragen zu den beiden Gruppen" bild={<MutateA1Figure caption={<><code>mutate()</code> stellt neue <Begriff id="variable">Variablen</Begriff> neben die alten (im Bild: Türme), in Schritt 3 <code>misstrauen</code>, in Schritt 4 <code>nichtwahl</code>. Bei <code>nichtwahl</code> wird aus 91 eine 1 und aus jeder Partei eine 0. Wer nicht wahlberechtigt ist (Code −50), steht in keiner Regel und wird mit <code>else=NA</code> leer. Wer im Split die Frage nicht bekam, bleibt auch bei <code>misstrauen</code> leer. Wie die übrigen <Begriff id="wert">Werte</Begriff> von <code>misstrauen</code> aussehen (im Bild: Steine), entscheidet deine Regel. <span>Die Werte sind ein Beispiel mit fünf Befragten.</span></>} />} />,
  UmpolenPe05: ({ fertig }) => <Aufdecken fertig={fertig} fragen={QUESTIONS.a4} schritt={5} welche="alle Fragen" bild={<UmpolenPe05Figure caption={<><Begriff id="umpolen">Umpolen</Begriff> dreht die Codes, die Wertelabels wandern mit. Danach heißt eine kleine Zahl bei pe05 dasselbe wie bei pe01: Misstrauen. Fehlende Werte bleiben leer. <span>Die Werte sind ein Beispiel mit fünf Befragten.</span></>} />} />,
  Nenner: ({ fertig }) => <Aufdecken fertig={fertig} fragen={QUESTIONS.a2.filter(q => A2_REVEAL.includes(q.id))} schritt={4} welche="die Fragen zur Einstellung, zur Zelle, zu den Nichtwählenden in der Tabelle und (1) bis (3)"
    bild={<DenominatorFigure caption={<>Das orange Stück ist immer gleich: 127 Menschen, die misstrauen und nicht wählen würden. Wie groß es wirkt, hängt am Balken, in den du es legst. <span>ALLBUS 2023, n = 2.785, ungewichtet.</span></>} />} />,
};
