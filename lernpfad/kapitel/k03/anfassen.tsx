// Kapitel 3: „Zum Anfassen“ in den Übungsaufgaben (Kursplan 26.11.2026, Plan §3.5). Jeder Teil ist eine Aufgabe mit Prüfen,
// Tipp nach dem ersten und „Zeig es mir“ nach dem zweiten falschen Versuch.
//  - Übung 2 (AnfassenWahlabsicht): die echte Wahlabsicht (pv01, nur Aggregate). Die Gründe für fehlende Antworten so zuschalten,
//    dass alle Wahlberechtigten in der Basis stehen. Gesperrt, bis die Fragen von Aufgabe 2 richtig sind (sie zeigt deren Antworten).
//  - Übung 5 (AnfassenStichproben): „Dieselbe Frage, 30 andere Befragte“. Stichproben aus der Verteilung von ep04 (Anteil „etwas
//    schlechter“, fester Startwert, ZUEGE_30 und ZUEGE_1000 aus content.ts), je ein Punkt auf der Punkte-Achse aus dem Baukasten.
//    Teil 1 und 2: zwei Grenzen so ziehen, dass fast alle Punkte dazwischen liegen (30 und 1.000 Befragte); Teil 3: auswählen, was
//    mit den Grenzen passiert. Gesperrt, bis die Fragen von Aufgabe 1 richtig sind (der Anteil steht in der Antwort zum Modus).
// Zahlen geprüft in content.test.ts und sitzung03-zahlen.R. Nichts wird gespeichert.
import { useState } from 'react';
import type { Baustein } from '../../react/typen';
import { Begriff } from '@lernpfad/Begriff';
import {
  Legende, PunkteAchse, PunkteAchseBild, Stufen, pruefFastAlle, useAufdecken, useBreite, useStatus, useZiehen, zaehleZwischen,
  type Pruefung, type Stufe, type Ziehen,
} from '@lernpfad/anfassen';
import { KERN_FRAGEN, PV01, QUESTIONS, STICHPROBEN, ZUEGE_1000, ZUEGE_30 } from '@atlas/chapter/s03/content';
import { de, whole } from '@atlas/chapter/s03/figures/util';
import { BasisBalken, Chips, Schalter, minus, zeichenFehlt, zeichenGueltig, zeichenZaehler } from './teile';

const kern = (id: 'a1' | 'a2') => QUESTIONS[id].filter(q => KERN_FRAGEN[id].includes(q.id));

/* ---------- Übung 2: die echte Wahlabsicht ---------- */

/** Gründe in der Reihenfolge, in der frequency(pv01) sie druckt; −50 gehört nicht in die Basis einer Wahlumfrage. */
const GRUENDE: [number, string, number][] = [
  [-50, 'NICHT WAHLBERECHTIGT', PV01.missing.notEligible], [-42, 'DATENFEHLER: MFN', PV01.missing.dataError],
  [-9, 'KEINE ANGABE', PV01.missing.noAnswer], [-8, 'WEISS NICHT', PV01.missing.dontKnow], [-7, 'VERWEIGERT', PV01.missing.refused],
];
const WAHLBERECHTIGT = PV01.total - PV01.missing.notEligible;

function Wahlabsicht({ fragenSchritt }: { fragenSchritt: string }) {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const [mit, setMit] = useState<Record<number, boolean>>({});
  const offen = useAufdecken(kern('a2'));
  const an = GRUENDE.filter(([c]) => mit[c]);
  const basis = PV01.valid + an.reduce((s, [, , n]) => s + n, 0);
  const anteil = PV01.cdu.n / basis * 100;
  const pruefen = (): Pruefung => {
    if (mit[-50]) return { ok: false, hinweis: 'Wer nicht wahlberechtigt ist, gehört nicht in die Basis einer Wahlumfrage.' };
    const fehlen = GRUENDE.filter(([c]) => c !== -50 && !mit[c]).length;
    if (!fehlen) return { ok: true };
    return { ok: false, hinweis: an.length === 0
      ? 'Bisher zählen nur die gültigen Antworten, das ist Valid %. Wer „weiß nicht“ sagt oder nichts angibt, darf trotzdem wählen.'
      : `Es fehlen noch ${fehlen === 1 ? 'Menschen aus einem Grund' : `Menschen aus ${fehlen} Gründen`}, die wählen dürfen.` };
  };
  const stufen: Stufe[] = [
    { titel: 'Wer darf wählen?',
      aufgabe: {
        auftrag: <>Jetzt die echte Wahlabsicht: {whole(PV01.cdu.n)} Befragte nennen CDU/CSU. Eine Wahlumfrage spricht über alle, die wählen dürfen. Schalt die Gründe für fehlende Antworten so, dass genau diese Menschen in der <Begriff id="prozentbasis">Prozentbasis</Begriff> stehen.</>,
        pruefen,
        hilfe: 'Geh die fünf Gründe durch und frag bei jedem: Darf diese Person wählen? Auch ein Datenfehler sagt nichts darüber, ob jemand wählen darf.',
      },
      satz: `Die Basis sind alle ${whole(WAHLBERECHTIGT)} Wahlberechtigten: Darauf kommt die CDU/CSU auf ${de(PV01.cdu.n / WAHLBERECHTIGT * 100)} %. Das liegt zwischen Raw % (${de(PV01.cdu.raw)}) und Valid % (${de(PV01.cdu.valid)}).`,
      zahlen: 'Jede Basis erzählt eine andere Geschichte. Darum gehört sie in den Satz: „… der Wahlberechtigten“, „… der Befragten mit gültiger Antwort“ oder „… aller Befragten“.',
      bild: `Schalter für die fünf Gründe, darunter ein Balken für die Basis, volle Breite sind alle ${whole(PV01.total)} Befragten: CDU/CSU dunkel, die übrigen gültigen hell, jeder zugeschaltete Grund als gestricheltes Stück.` },
  ];
  const gesperrt = !offen
    ? <p className="af-gesperrt">Diese Übung zeigt die echte Wahlabsicht mit allen Gründen für fehlende Antworten. Sie öffnet sich, sobald in <a href="#a2-5">{fragenSchritt}</a> alle Fragen richtig sind.</p>
    : undefined;
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={() => setMit({})} stand={JSON.stringify(mit)} gesperrt={gesperrt}>
    {offen ? <>
      <div className="af3-schalter-reihe" role="group" aria-label="Welche Gründe für fehlende Antworten zählen zur Basis?">
        <Schalter an fest>{`${whole(PV01.valid)} gültige Antworten`}</Schalter>
        {GRUENDE.map(([c, label, n]) => <Schalter key={c} an={!!mit[c]} onClick={() => setMit(m => ({ ...m, [c]: !m[c] }))}>{`${minus(c)} ${label} (${whole(n)})`}</Schalter>)}
      </div>
      <BasisBalken titel={`Basis: ${whole(basis)} Befragte`} gesamt={PV01.total}
        teile={[{ n: PV01.cdu.n, art: 'zaehler' }, { n: PV01.valid - PV01.cdu.n, art: 'gueltig' }, ...an.map(([c, , n]) => ({ n, art: 'fehlt' as const, text: n >= 250 ? minus(c) : '' }))]}
        rechnung={`${whole(PV01.cdu.n)} ÷ ${whole(basis)} × 100 = ${de(anteil)} %`} />
      <p className="af-zahlen af3-rechnung" aria-live="polite">{`Basis: ${whole(basis)}. CDU/CSU: ${whole(PV01.cdu.n)} ÷ ${whole(basis)} × 100 = ${de(anteil)} %.`}</p>
      <Legende eintraege={[[zeichenZaehler, 'Zähler: CDU/CSU'], [zeichenGueltig, 'übrige gültige Antworten'], [zeichenFehlt, 'zugeschalteter Grund']]} />
      <p className="af-achse">Wahlabsicht (<code>pv01</code>), ALLBUS 2023, ungewichtet. Volle Breite: alle {whole(PV01.total)} Befragten.</p>
      <details className="af-werte">
        <summary>Werte als Tabelle</summary>
        <table className="daten">
          <caption>Wahlabsicht: gültige und fehlende Antworten nach Grund, ALLBUS 2023, ungewichtet</caption>
          <thead><tr><th scope="col">Antworten</th><th scope="col">Befragte</th></tr></thead>
          <tbody>
            <tr><th scope="row">{`gültige Antworten, darunter CDU/CSU ${whole(PV01.cdu.n)}`}</th><td>{whole(PV01.valid)}</td></tr>
            {GRUENDE.map(([c, label, n]) => <tr key={c}><th scope="row">{`${minus(c)} ${label}`}</th><td>{whole(n)}</td></tr>)}
            <tr><th scope="row">alle Befragten</th><td>{whole(PV01.total)}</td></tr>
          </tbody>
        </table>
      </details>
    </> : null}
  </Stufen>;
}

/* ---------- Übung 5: Dieselbe Frage, 30 andere Befragte ---------- */

const S = STICHPROBEN;
const STRICHE = [10, 20, 30, 40, 50, 60, 70];
/** Teil 2 (1.000 Befragte): Achse vergrößert, damit die zwei Grenzen auch bei 390 px getrennt greifbar sind. */
const ZOOM = { von: 30, bis: 50, striche: [30, 35, 40, 45, 50] };
const START: [number, number] = [36, 44];
const proz = (v: number) => `${de(v, 1)} %`;
type Wie = 'viel' | 'halb' | 'gleich' | 'weiter';
const WIE: [Wie, string][] = [
  ['halb', 'etwas enger, etwa halb so weit auseinander'],
  ['gleich', 'gleich weit, denn der Anteil unter allen Befragten ist derselbe'],
  ['viel', 'viel enger, nur noch ein kleiner Teil der Breite'],
  ['weiter', 'weiter auseinander: mehr Befragte, mehr verschiedene Ergebnisse'],
];
const WIE_HINWEIS: Record<Exclude<Wie, 'viel'>, string> = {
  halb: 'Vergleich die Breite deiner beiden Grenzpaare: Ist die zweite wirklich halb so breit wie die erste, oder noch viel schmaler?',
  gleich: 'Der Anteil unter allen Befragten ist derselbe, aber wie weit die Stichproben um ihn herum streuen, hängt davon ab, wie viele du fragst.',
  weiter: 'Schau auf deine beiden Bilder: Wo liegen die Punkte näher beieinander?',
};

/** Eine Punkte-Achse mit zwei Grenzen zum Ziehen (Teil 1 und 2). */
function Achse({ zug, werte, n, grenzen, setze, fertig, W, zoom }: {
  zug: Ziehen; werte: number[]; n: number; grenzen: [number, number]; setze: (i: number, v: number) => void; fertig: boolean; W: number; zoom?: boolean;
}) {
  const ax = zoom ? ZOOM : { von: S.von, bis: S.bis, striche: STRICHE };
  return <PunkteAchse zug={zug} W={Math.min(W, 680)} werte={werte} von={ax.von} bis={ax.bis} striche={ax.striche} radius={4}
    strichText={v => `${v} %`}
    titel={`Anteil „etwas schlechter“ je Stichprobe mit ${whole(n)} Befragten: ${zug.gezogen} von ${S.anzahl}`}
    referenz={{ wert: S.wahr, text: `alle: ${de(S.wahr)} %` }}
    grenzen={{ werte: grenzen, bearbeitbar: !fertig, setze, schritt: n < 100 ? 0.5 : 0.1, grossSchritt: n < 100 ? 5 : 1, vSchritt: n < 100 ? 1 : 0.2,
      label: ['Linke Grenze', 'Rechte Grenze'], wertText: v => `Grenze bei ${de(v, 1)} Prozent` }}
    loesungGrenzen={fertig ? (n < 100 ? S.klein.loesung : S.gross.loesung) : undefined}
    achse={`Anteil „etwas schlechter“ in Prozent${zoom ? ` (Achse vergrößert: ${ax.von} bis ${ax.bis} %)` : ''}. Gestrichelt: der Anteil unter allen ${whole(S.anteile.reduce((a, b) => a + b, 0))} Befragten mit gültiger Antwort.`}
    texte={{ punkt: `eine Stichprobe von ${whole(n)} Befragten`, grenzen: 'deine Grenzen', loesung: 'Grenzen, zwischen denen fast alle liegen', referenz: 'Anteil unter allen Befragten' }}
    tabelle={{ titel: `Gezogene Stichproben mit je ${whole(n)} Befragten`, spalten: ['Anteil „etwas schlechter“ in %'], zeile: i => [de(werte[i], 1)] }}>
    {zug.gezogen ? <p className="af-hilfe-zeile">{`Deine Grenzen: ${proz(Math.min(...grenzen))} bis ${proz(Math.max(...grenzen))}.`}</p> : null}
  </PunkteAchse>;
}

const U5 = { KLEIN: 0, GROSS: 1, VERGLEICH: 2 };

function Stichproben({ fragenSchritt }: { fragenSchritt: string }) {
  const [stufe, setStufe] = useState(0);
  const [status, setStatus] = useStatus();
  const zug30 = useZiehen(S.anzahl, i => `Anteil ${proz(ZUEGE_30[i])}`);
  const zug1000 = useZiehen(S.anzahl, i => `Anteil ${proz(ZUEGE_1000[i])}`);
  const [g30, setG30] = useState<[number, number]>(START);
  const [g1000, setG1000] = useState<[number, number]>(START);
  const [wie, setWie] = useState<Wie | null>(null);
  const [ref, W] = useBreite();
  const offen = useAufdecken(kern('a1'));
  const fertig = (i: number) => !!status[i];
  const tausche = (f: (u: (alt: [number, number]) => [number, number]) => void) => (i: number, v: number) =>
    f(alt => (i === 0 ? [v, alt[1]] : [alt[0], v]));
  const vonVorn = () => { zug30.zuruecksetzen(); zug1000.zuruecksetzen(); setG30(START); setG1000(START); setWie(null); };
  const pruefGrenzen = (zug: Ziehen, werte: number[], g: [number, number]) => () => pruefFastAlle({
    drin: zaehleZwischen(werte.slice(0, zug.gezogen), g[0], g[1]), gesamt: zug.gezogen, noetig: S.anzahl, was: 'Stichproben',
  });
  const breite = (g: [number, number]) => Math.abs(g[1] - g[0]);
  const stufen: Stufe[] = [
    { titel: '30 Befragte',
      aufgabe: {
        auftrag: <>Stell dir vor, du fragst nur 30 zufällig ausgewählte Personen statt aller. Jeder Punkt ist eine solche <Begriff id="stichprobe">Stichprobe</Begriff>: der Anteil „etwas schlechter“ unter ihren 30. Zieh alle {S.anzahl} Stichproben, erst einzeln, dann viele auf einmal. Setz dann die beiden Grenzen so, dass fast alle Punkte dazwischen liegen.</>,
        pruefen: pruefGrenzen(zug30, ZUEGE_30, g30),
        hilfe: 'Rück die linke Grenze knapp an die äußersten Punkte links heran, die rechte an die rechts. Fast alle heißt nicht alle: Ein paar Punkte ganz außen sollen draußen bleiben.',
      },
      satz: <>Fast alle Stichproben liegen zwischen etwa {de(S.klein.loesung[0], 0)} und {de(S.klein.loesung[1], 0)} %. Die gestrichelte Linie ist der Anteil unter allen Befragten: Hier spielen sie die <Begriff id="grundgesamtheit">Grundgesamtheit</Begriff>, kurz gesagt alle, über die du etwas wissen willst.</>,
      zahlen: `Mit 30 Befragten trifft kaum eine Stichprobe die ${de(S.wahr)} % genau; einzelne liegen über 15 Prozentpunkte daneben. Deine Grenzen: ${proz(Math.min(...g30))} bis ${proz(Math.max(...g30))}.`,
      bild: `eine waagerechte Achse von ${S.von} bis ${S.bis} Prozent, gestrichelt der Anteil unter allen Befragten. Jede gezogene Stichprobe wird ein Punkt bei ihrem Anteil, gestapelt. Darunter zwei Marken für deine Grenzen; nach dem Prüfen die Grenzen, zwischen denen fast alle liegen, gefüllt.` },
    { titel: '1.000 Befragte',
      aufgabe: {
        auftrag: `Jetzt fragst du je Stichprobe 1.000 Personen. Die Achse ist vergrößert, sie reicht nur von ${ZOOM.von} bis ${ZOOM.bis} %. Zieh wieder alle ${S.anzahl} Stichproben und setz die beiden Grenzen so, dass fast alle Punkte dazwischen liegen.`,
        pruefen: pruefGrenzen(zug1000, ZUEGE_1000, g1000),
        hilfe: 'Die Punkte liegen jetzt dicht beieinander. Rück die Grenzen ganz nah an den Stapel heran; mit der Tastatur gehen die Pfeiltasten in kleinen Schritten.',
      },
      satz: `Mit 1.000 Befragten liegen fast alle Stichproben zwischen etwa ${de(S.gross.loesung[0], 0)} und ${de(S.gross.loesung[1], 0)} %, dicht um die ${de(S.wahr)} % aller Befragten.`,
      zahlen: `Deine Grenzen: ${proz(Math.min(...g1000))} bis ${proz(Math.max(...g1000))}.`,
      bild: `eine vergrößerte Achse von ${ZOOM.von} bis ${ZOOM.bis} Prozent; jede Stichprobe mit 1.000 Befragten wird ein Punkt. Darunter zwei Marken für deine Grenzen; nach dem Prüfen die Grenzen, zwischen denen fast alle liegen, gefüllt.` },
    { titel: 'Enger oder weiter?',
      aufgabe: {
        auftrag: 'Leg deine beiden Bilder nebeneinander. Was passiert mit den Grenzen, wenn du 1.000 statt 30 Personen fragst? Wähl unter den Bildern.',
        pruefen: () => (wie === null ? { ok: false, unvollstaendig: true, hinweis: 'Wähl unter den Bildern eine Antwort.' } : wie === 'viel' ? { ok: true } : { ok: false, hinweis: WIE_HINWEIS[wie] }),
        hilfe: `Rechne die Breite deiner Grenzen aus: bei 30 Befragten ${de(breite(g30), 1)} Prozentpunkte, bei 1.000 ${de(breite(g1000), 1)}.`,
      },
      satz: 'Ergebnisse schwanken von Stichprobe zu Stichprobe, mit mehr Befragten viel weniger. Darum befragt der ALLBUS über 5.000 Menschen.',
      zahlen: `Fast alle Ergebnisse: mit 30 Befragten zwischen ${de(S.klein.loesung[0], 0)} und ${de(S.klein.loesung[1], 0)} %, mit 1.000 zwischen ${de(S.gross.loesung[0], 0)} und ${de(S.gross.loesung[1], 0)} %. Dieses Bild, die Punkte-Achse, kommt wieder: in Sitzung 5 für Unterschiede in Prozentpunkten, in Sitzung 7 für Unterschiede zwischen Mittelwerten.`,
      bild: 'die beiden Punkte-Achsen untereinander, oben 30, unten 1.000 Befragte je Stichprobe, jeweils mit deinen Grenzen; darunter die Auswahl.' },
  ];
  const gesperrt = !offen
    ? <p className="af-gesperrt">Diese Übung zieht Stichproben aus der echten Tabelle von Aufgabe 1. Sie öffnet sich, sobald in <a href="#a1-6">{fragenSchritt}</a> alle Fragen richtig sind.</p>
    : undefined;
  const stand = JSON.stringify([stufe, zug30.gezogen, zug1000.gezogen, g30, g1000, wie]);
  const wB = Math.min(W, 680);
  return <Stufen stufen={stufen} stufe={stufe} setStufe={setStufe} status={status} setStatus={setStatus} onVonVorn={vonVorn} stand={stand} gesperrt={gesperrt}>
    <div ref={ref} className="af-bild" />
    {offen && stufe === U5.KLEIN ? <Achse zug={zug30} werte={ZUEGE_30} n={S.klein.n} grenzen={g30} setze={tausche(setG30)} fertig={fertig(U5.KLEIN)} W={W} /> : null}
    {offen && stufe === U5.GROSS ? <Achse zug={zug1000} werte={ZUEGE_1000} n={S.gross.n} grenzen={g1000} setze={tausche(setG1000)} fertig={fertig(U5.GROSS)} W={W} zoom /> : null}
    {offen && stufe === U5.VERGLEICH ? <>
      {([[S.klein.n, ZUEGE_30, zug30, g30, S.klein.loesung], [S.gross.n, ZUEGE_1000, zug1000, g1000, S.gross.loesung]] as const).map(([n, werte, zug, g, loes]) => <div key={n}>
        <p className="af-unterbild">{`Je Stichprobe ${whole(n)} Befragte: ${zug.gezogen} Stichproben`}</p>
        <div className="af-bild">
          <PunkteAchseBild W={wB} werte={[...werte]} gezogen={zug.gezogen} von={S.von} bis={S.bis} striche={STRICHE} strichText={v => `${v} %`} radius={4}
            referenz={{ wert: S.wahr, text: `alle: ${de(S.wahr)} %` }} loesungGrenzen={fertig(U5.VERGLEICH) ? [...loes] as [number, number] : undefined}
            grenzen={{ werte: [g[0], g[1]], bearbeitbar: false, setze: () => {}, schritt: 0.1, grossSchritt: 1, vSchritt: 0.2, wertText: v => `Grenze bei ${de(v, 1)} Prozent` }}
            leer="Noch keine Stichprobe gezogen" />
        </div>
        <p className="af-hilfe-zeile">{`Deine Grenzen: ${proz(Math.min(g[0], g[1]))} bis ${proz(Math.max(g[0], g[1]))}, Breite ${de(Math.abs(g[1] - g[0]), 1)} Prozentpunkte.`}</p>
      </div>)}
      <Chips frage="Mit 1.000 statt 30 Befragten liegen die Grenzen …" optionen={WIE} wert={wie} setWert={setWie} aus={fertig(U5.VERGLEICH)} />
    </> : null}
  </Stufen>;
}

export const BAUSTEINE_UEBUNG: Record<string, Baustein> = {
  /** Übung 2, Schritt 1: die echte Wahlabsicht, die Basis aller Wahlberechtigten zuschalten (gesperrt bis zu den Fragen von Aufgabe 2). */
  AnfassenWahlabsicht: () => <Wahlabsicht fragenSchritt="Aufgabe 2, Schritt 3" />,
  /** Übung 5, Schritt 1: Stichproben mit 30 und mit 1.000 Befragten auf der Punkte-Achse (gesperrt bis zu den Fragen von Aufgabe 1). */
  AnfassenStichproben: () => <Stichproben fragenSchritt="Aufgabe 1, Schritt 4" />,
};
