/* Kapitel 5 „Kreuztabellen“: Aufgaben und Zusatzinfos für die Lernpfad-Engine.
   Kursplan (26.11.2026, docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md §3.7; Regeln docs/entwicklung/arbeitsregeln/regeln.md):
   Kern im Reiter „Aufgaben“ (seit Auftrag 2, 29.11.2026, nach dem gebilligten Prototyp prototyp/k05-kreuztabelle.html; Kern im Mittel
   etwa 57 Minuten, vom Dozenten gebilligt; .superpowers/sdd/k05-intuitiv/auftrag2.md):
     Aufgabe 1 (a1)  Was habe ich vor mir? Zum Anfassen: einsortieren, die Ränder als zwei Häufigkeitstabellen, Zeile, Spalte, Zelle,
                     darf man die Zellen vergleichen? Dann die echte Tabelle mit Anzahlen (Zellen, Randverteilungen, N).
     Aufgabe 2 (a3)  Gruppen fair vergleichen: Zum Anfassen die 100-%-Brille (Zeilen-Brille, drei Brillen, die Brille der Leitfrage),
                     dann die Zeilenprozente der echten Tabelle (die Vorlage steht auf "none").
     Aufgabe 3 (a5)  Wie sähe die Tabelle ohne Zusammenhang aus? Zum Anfassen: erwartete Tabelle, beobachtet gegen erwartet,
                     Chi-Quadrat zusammensetzen, Zufallstabellen ziehen (p-Wert); dann der Chi-Quadrat-Test in R.
   Übungsaufgaben (uebung: true, freiwillig; kein Kern baut auf ihnen auf):
     Übung 1 (u1)  Gruppen bilden: das Umkodieren (bisher Aufgabe 3, Schritte 1 bis 6; Entscheidung des Controllers).
     Übung 2 (a2)  Stimmt die 87 %? (bisher Aufgabe 2), am Ende die echte Tabelle als Mosaik (a2-m).   Übung 3 (u3) Den Bericht schreiben (bisher Aufgabe 3, Schritt 11),
                   davor seit dem Aufgaben-Abgleich (28.11.2026) der Satz zur Leitfrage (u3-q mit a3i, bisher im Vergleichsblock von Aufgabe 3).
     Übung 4 (a4)  Gegenprobe mit einer umgedrehten Aussage.   Übung 5 (u5) Wie viele Befragte braucht es? (Plan, Teil 4).
   Schritt-, Fragen- und Festlegungs-Ids bleiben, damit der Fortschritt erhalten bleibt; neu sind a5-*, u5-z, a2-m und die Aufgaben-Ids u1, u3, u5.
   Aufgabe 3 hat keine Festlegung (gestrichen für die Zeit); PREDICTIONS a1 bis a4 bleiben für die Atlas-Seite.
   Weggefallen sind nur die Lesen-Schritte a1-2 und a3-7 (ihr Auftrag steht jetzt im Code-Schritt davor).
   Im Kern zeigt der Lernpfad nur die Fragen aus KERN_FRAGEN (content.ts); die übrigen bleiben für die Atlas-Seite.
   Wird nach daten.js geladen; die Engine ruft window.KAPITEL(hilfen) einmal auf.
   Geprüft wird mit PRUEFEN aus bausteine.tsx (check.ts des Atlas: ganze Zahlen ±0,55, Rückmeldung je typischem Wert). */
'use strict';
window.KAPITEL = ({ D, T, esc, warum, denk }) => {
// Barrierefreiheit Stufe 2a (28.11.2026): neutrale Bildbeschreibung je Vorlage mit Grafik, „Was steht wo“ (Achsen, Felder, Farben, Linien).
// Die Engine zeigt sie unter der Grafik im Journal in „Grafik als Tabelle“, über den Vorlagen-Schlüssel des Blocks. Lösungsschutz:
// kein Befund, nach dem eine Frage oder ein Arbeitsauftrag fragt; die Zahlen dazu stehen in der Tabelle, die R zur Laufzeit bildet.
D.BILDTEXTE = {
  frei_a3: 'Je Gruppe von misstrauen ein Balken, auf volle Höhe gestreckt (position = "fill"): Waagrecht stehen die beiden Gruppen, senkrecht der Anteil von 0 bis 1 (die Achse heißt trotzdem count). Die Füllfarbe teilt jeden Balken nach nichtwahl; die Legende rechts nennt, welche Farbe welche Antwort ist.',
};
// Dieses Kapitel hat keine bilder/; die Engine fragt in denk-Fenstern trotzdem D.SVG[bild] ab. Leeres Objekt, damit React-Bilder aus BILDER greifen.
if (!D.SVG) D.SVG = {};

/* ---------- Nummern ----------
   Die Texte aus content.ts zählen Schritte und Aufgaben wie die Atlas-Seite. Hier ist „Erst festlegen“ Schritt 1, die Aufgaben sind neu
   geschnitten, und das Umkodieren steht in Übung 1. Darum erst die Aufgaben-Verweise umschreiben (AUFGABE_NEU), dann die Schritte
   je Abschnitt übersetzen („Schritt n im Atlas → Schritt auf dieser Seite“; ohne Eintrag: eins weiter). */
const SCHRITT = {
  a1: { 1: 3, 2: 3, 3: 4 },
  u1: { 1: 2, 2: 3, 3: 4 }, // Fragen a3a bis a3d (Übung 1)
  a3: { 4: 2, 5: 3 },        // Fragen a3e bis a3j (Aufgabe 2)
};
const weiter = (s, a) => typeof s === 'string'
  ? s.replace(/(Schritt(?:e|en)?)((?: (?:\d|und|bis))+)/g, (m, w, r) => w + r.replace(/\d/g, d => String(SCHRITT[a]?.[d] ?? +d + 1)))
  : s;
/** Verweise auf Aufgaben der Atlas-Seite, so wie die Aufgaben hier heißen (die Regel steht vorbereitet in Aufgabe 1). */
const AUFGABE_NEU = [
  ['klären die Aufgaben 2 und 3', 'klärt Aufgabe 2'], ['die Aufgaben 2 und 3', 'Aufgabe 2'], ['in Aufgabe 2 und 3', 'in Aufgabe 2'], ['das war die Frage aus Aufgabe 2', 'das war die Frage aus Übung 2'],
  ['die Regel aus Aufgabe 3', 'die Regel aus Aufgabe 1'], ['Nimm die Regel aus Schritt 2, die zur Aussage passt.', 'Nimm die vorbereitete Regel aus Aufgabe 1 (voll oder eher zugestimmt).'],
  ['Aufgabe 3', 'Aufgabe 2'],
];
const umbenennen = s => typeof s === 'string' ? AUFGABE_NEU.reduce((t, [alt, neu]) => t.split(alt).join(neu), s) : s;
const nummern = (s, a) => weiter(umbenennen(s), a);
/** Hinweise, die auf Grundlagen-Karten des Atlas zeigten, zeigen hier auf Verstehen. */
const HILFE_NEU = {
  a3d: 'Verstehen zu Übung 1: Eine Regel lesen.',
  a3j: 'Verstehen zu Aufgabe 2: Zusammenhang und Ursache.',
};
const abschnitt = q => (q.id.startsWith('a3') ? (D.A3_GRUPPEN.includes(q.id) ? 'u1' : 'a3') : q.id.slice(0, 2));
const frage = q => {
  const a = abschnitt(q);
  const neu = { ...q, label: nummern(q.label, a), help: HILFE_NEU[q.id] ?? nummern(q.help, a), hint: nummern(q.hint, a), right: nummern(q.right, a) };
  if (q.wrong) neu.wrong = Object.fromEntries(Object.entries(q.wrong).map(([k, v]) => [k, nummern(v, a)]));
  return neu;
};
const FRAGEN = Object.fromEntries(Object.entries(D.QUESTIONS).map(([k, qs]) => [k, qs.map(frage)]));
/* „erwarten“ ist in Aufgabe 3 der Fachbegriff für die Nullwelt (103); a1e misst mit den übrigen als Maßstab (45). Darum hier ohne „erwarten“. */
FRAGEN.a1 = FRAGEN.a1.map(q => (q.id === 'a1e' ? { ...q, label: 'Angenommen, Misstrauende würden genauso häufig nicht wählen wie die übrigen. Wie viele misstrauende Nichtwählende stünden dann etwa in der Tabelle?' } : q));
/* Endprüfung (27.11.2026, fallstricke 11 und 14): Keine Option, keine Rückmeldung und keine Hilfe nennt die Antwort einer anderen Frage.
   Nur der Wortlaut im Lernpfad; die Atlas-Seite behält ihre Texte. Geprüft in src/chapter/s05/content.test.ts. */
const ersetzen = (o, paare) => {
  for (const k of Object.keys(o)) {
    if (typeof o[k] === 'string') o[k] = paare.reduce((t, [x, y]) => t.split(x).join(y), o[k]);
    else if (o[k] && typeof o[k] === 'object') ersetzen(o[k], paare);
  }
};
const LECKFREI = {
  a1e: [['etwa 127', 'so viele, wie tatsächlich in der Tabelle stehen'], ['Es sind aber 127, also mehr als bei gleichem Anteil.', 'Tatsächlich stehen in der Tabelle mehr, also mehr als bei gleichem Anteil.']],
  // Auftrag 2 (29.11.2026): a1a (1.956 Misstrauende) ist Kernfrage; a1d und a3f nennen die Zahl darum nicht.
  a1d: [['In der Tabelle stehen 1.956 Misstrauende, aber nur 829 übrige.', 'In der Tabelle stehen weit mehr Misstrauende als übrige: Schau in die Spalte Total.']],
  a2b: [['Die Anzahl bleibt: 127 Befragte misstrauen und würden nicht wählen.', 'Die Anzahl bleibt: Es sind dieselben Befragten wie in Aufgabe 1.']],
  a2c: [['146: 127 Misstrauende und 19 übrige. 127 von 146 sind 87,0 %.', '146: die Misstrauenden aus Aufgabe 1 und 19 übrige. Von diesen 146 misstrauen 87,0 %.']],
  a2d1: [['Zeilenprozent: Die 1.956 Misstrauenden sind 100 %.', 'Zeilenprozent: Die Misstrauenden sind 100 %.']],
  a2d2: [['Spaltenprozent: Die 146 Nichtwählenden sind 100 %.', 'Spaltenprozent: Die Nichtwählenden sind 100 %.']],
  a3f: [['6,5 %: 127 von 1.956 Misstrauenden.', '6,5 %: Die Misstrauenden sind hier 100 %.']],
  a3h: [['4,2 Prozentpunkte: 6,5 minus 2,3.', '4,2 Prozentpunkte: die beiden Zeilenprozente voneinander abgezogen.'], ['2,8 ist das Verhältnis (6,5 geteilt durch 2,3).', '2,8 ist das Verhältnis (die beiden Prozente geteilt).']],
  a4d: [['Genau: 3,2 % und 6,9 % tauschen die Plätze.', 'Genau: Die beiden Prozente tauschen die Plätze.'], [' (6,9 %)', ''], [' (3,2 %)', '']],
  a4e: [[' (6,9 % gegenüber 3,2 %)', '']],
  // Aufgaben-Abgleich (28.11.2026): a3i steht in Übung 3, die jederzeit offen ist; ihre Rückmeldungen nennen nicht a3f, a3g und a3h aus Aufgabe 2.
  a3i: [['Welcher Satz passt zu deiner Tabelle?', 'Welcher Satz passt zu deiner Tabelle aus Aufgabe 2?'],
    ['Es sind 6,5 %.', 'Schau in deiner Tabelle in die Spalte ‚würde wählen‘: Was tut die große Mehrheit der Misstrauenden?'],
    ['6,5 % gegenüber 2,3 % sind 4,2 Prozentpunkte, und', 'Der Abstand in Prozentpunkten ist klein, und'],
    ['Die Anteile unterscheiden sich: 6,5 % gegenüber 2,3 %.', 'Die Anteile in deiner Tabelle unterscheiden sich.']],
};
for (const q of Object.values(FRAGEN).flat()) if (LECKFREI[q.id]) ersetzen(q, LECKFREI[q.id]);
/** Im Kern nur die Fragen aus KERN_FRAGEN (Budget 6 bis 8 Fragen); Übung 1 bekommt den ersten Fragenblock der bisherigen Aufgabe 3. */
const KERN = { a1: FRAGEN.a1.filter(q => D.KERN_FRAGEN.a1.includes(q.id)), a3: FRAGEN.a3.filter(q => D.KERN_FRAGEN.a3.includes(q.id)) };
const A3_GRUPPEN = FRAGEN.a3.filter(q => D.A3_GRUPPEN.includes(q.id));
/** Übung 3 (Aufgaben-Abgleich 28.11.2026): der Satz zur Leitfrage (a3i, bisher im Vergleichsblock von Aufgabe 3) vor dem Bericht. */
const UEB_U3 = FRAGEN.a3.filter(q => D.UEBUNG_FRAGEN.u3.includes(q.id));
// Hilfe in drei Stufen: dieselben Texte, Nummern wie auf dieser Seite (die Engine liest D.HINTS[Aufgaben-Id]);
// Aufgabe 2, Aufgabe 3 und Übung 1 haben eigene Texte (HINTS_LERNPFAD, schon mit den Nummern dieser Seite).
for (const k of Object.keys(D.HINTS)) D.HINTS[k] = D.HINTS[k].map(h => nummern(h, k));
// Übung 2, Stufe 3: ohne die Antworten aus Aufgabe 1 und 2 (127 Befragte, 6,5 %); die Zuordnung nennt die Basis statt der Zahl.
if (Array.isArray(D.HINTS.a2)) ersetzen(D.HINTS.a2, [['Mit `"col"`: 87,0 %, 127 Befragte (die Anzahl', 'Mit `"col"`: 87,0 % (die Anzahl'], ['Misstrauende → 6,5 % (row)', 'Misstrauende → Zeilenprozent (row)']]);
Object.assign(D.HINTS, D.HINTS_LERNPFAD);
// Kommentare in Vorlagen, die auf die Aufgaben der Atlas-Seite zeigen (der Code bleibt gleich).
for (const v of Object.values(T)) {
  v.code = v.code.replace('(wie das geht, entscheidest du in Aufgabe 3)', '(wie das geht, zeigt Übung 1)')
    .replace('# misstrauen und nichtwahl bilden: wie oben in dieser Aufgabe', '# misstrauen und nichtwahl bilden: wie in Aufgabe 1')
    .replace('die Regel aus Aufgabe 3 ohne Umpolen', 'die Regel aus Aufgabe 1 ohne Umpolen');
}
// Aufgabe 2 erklärt Spaltenprozente nicht mehr (sie stehen in Übung 2): Die Vorlage beginnt mit Anzahlen.
T.a3_ct.code = T.a3_ct.code.replace('percentages = "⟦col⟧"', 'percentages = "⟦none⟧"');

/** Festlegung aus PREDICTIONS; `resolve` wird zur Auflösung, sobald alle Fragen der Aufgabe richtig sind. */
const festlegung = k => {
  const p = D.PREDICTIONS[k];
  return { id: p.id, prompt: umbenennen(p.prompt), options: p.options, ...(p.resolve ? { aufloesung: umbenennen(p.resolve) } : {}) };
};

/* ---------- Aufgaben ---------- */
const TASKS = [
  { id: 'a1', n: 1, titel: 'Gehen Misstrauende nicht mehr wählen?', pflicht: true, grund: 'g1',
    frage: 'Gehen Misstrauende nicht mehr wählen?',
    ziel: 'du hast eine ⟪Kreuztabelle⟫ selbst gebaut und weißt, was Zeilen, Spalten, Zellen und Ränder zählen: Am Rand stehen die beiden ⟪Randverteilungen|randhaeufigkeit⟫, im Inneren die ⟪gemeinsame Verteilung|gemeinsame-verteilung⟫. Dann hast du eine echte gelesen: wie viele Misstrauende und übrige nicht wählen würden. Du weißt, warum Anzahlen aus verschieden großen Gruppen noch keinen fairen Vergleich ergeben.',
    info: 'Im ALLBUS 2023 sollten die Befragten sagen, ob sie einer Aussage zustimmen. Sie lautet: „Die Politiker kümmern sich nicht viel darum, was Leute wie ich denken.“ Die Antworten stehen in <code>pe01</code>, von „stimme voll zu“ bis „stimme gar nicht zu“. Außerdem wurden sie gefragt, welche Partei sie wählen würden, wenn am nächsten Sonntag Bundestagswahl wäre (<code>pv01</code>, kennst du aus Sitzung 2 und 3). Wer nicht wählen würde, hat den Code 91. Ob Misstrauen und Nichtwahl ⟪zusammenhängen|zusammenhang⟫, zeigt eine ⟪Kreuztabelle⟫: Sie zählt, wie viele Befragte jede Kombination aus zwei Antworten haben.',
    infoMehr: [warum('Misst pe01 wirklich Misstrauen?', 'Das ist eine Frage der <b>⟪Validität⟫</b>, auf Deutsch Gültigkeit (kennst du aus Sitzung 1): Streng genommen fragt <code>pe01</code>, ob man sich von Politikern beachtet fühlt, nicht nach Vertrauen. Wir nennen die Variable hier kurz <code>misstrauen</code>. Wenn du über das Ergebnis berichtest, nennst du die genaue Aussage.', 'k1-aussage')],
    schritte: [
      { id: 'a1-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: festlegung('a1'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k1-aussage',
          kurz: 'Du schätzt, wie viele der Misstrauenden nicht wählen gehen würden. Es zählt nicht, ob du richtig liegst: Deine Festlegung ist der Vergleichspunkt, an dem du später merkst, ob dich das Ergebnis überrascht.',
          denken: [
            'Lies die Aussage genau: „Die Politiker kümmern sich nicht viel darum, was Leute wie ich denken.“ Als misstrauend zählt, wer der Aussage zustimmt; wie genau, kannst du in Übung 1 selbst festlegen.',
            'Denk an Menschen, die so etwas sagen: Würden sie trotzdem wählen gehen, wenn am Sonntag Wahl wäre?',
            'Wähl eine der drei Möglichkeiten. Ob sie stimmt, siehst du, wenn in Schritt 4 alle Fragen richtig sind.',
          ],
          verwechslung: '<code>pe01</code> fragt streng genommen, ob man sich von Politikern beachtet fühlt, nicht nach Vertrauen. Der Name <code>misstrauen</code> ist eine Abkürzung; im Bericht nennst du die genaue Aussage (<b>⟪Validität⟫</b>, Gültigkeit).' })] },
      { id: 'a1-z', art: 'bild', titel: 'Zum Anfassen: Was habe ich vor mir?', baustein: 'AnfassenZellen', haken: 'Alle Teile erledigt',
        text: 'Bevor du die echte ⟪Kreuztabelle⟫ liest, baust du an einem Beispiel mit 16 Befragten selbst eine. Vier kleine Aufgaben: Befragte einsortieren, die Ränder als zwei Häufigkeitstabellen auszählen, Zeile, Spalte und Zelle antippen und klären, ob man zwei Zellen direkt vergleichen darf. Jeder Teil hat <b>Prüfen</b>; danach geht es mit <b>Weiter</b> voran.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k1-tabelle',
          kurz: 'Eine <b>Kreuztabelle</b> entsteht, indem man jede befragte Person in die Zelle legt, in der ihre beiden Antworten zusammentreffen. Hier tust du das selbst, mit 16 Befragten und zwei Fragen. Danach zählst du die Ränder aus und tippst an, wo welche Zahl steht. Das Beispiel verrät nichts über die echte Tabelle.',
          denken: [
            '<b>Teil 1:</b> Die Antwort zum Wohnort bestimmt die Zeile, die Antwort zum Auto die Spalte. Lies genau: Die Befragten sagen es mit eigenen Worten.',
            '<b>Teil 1:</b> Hat jede Person beide Fragen beantwortet? Wer bei einer fehlt, passt in keine Zelle.',
            '<b>Teil 2:</b> Zähl nur eine Frage aus, wie bei einer Häufigkeitstabelle in Sitzung 3.',
            '<b>Teil 3:</b> Fragt die Frage nach einer Kombination, nach einer ganzen Zeile, einer ganzen Spalte oder nach allen?',
            '<b>Teil 4:</b> Wie groß ist jede Gruppe?',
          ],
          verwechslung: 'Eine Zelle zählt nur, wer genau diese beiden Antworten gegeben hat. Die Summe einer ganzen Zeile ist eine andere Zahl: Sie steht ganz rechts unter Total.' })] },
      { id: 'a1-1', art: 'code', titel: 'Die Kreuztabelle lesen', wk: ['a1_ct'], neu: true,
        text: 'Zwei Gruppen sind vorbereitet. Die ersten Zeilen der Vorlage bilden aus <code>pe01</code> die Variable <code>misstrauen</code> und aus <code>pv01</code> die Variable <code>nichtwahl</code>. Das macht jeweils <code>rec()</code>: Es gibt den alten Codes nach der Regel in <code>rules</code> neue, bei <code>misstrauen</code> wird aus 1 und 2 (voll oder eher zugestimmt) die 1, aus 3 und 4 die 0. Führe die Vorlage im Journal aus. <code>crosstab()</code> legt beide in eine ⟪Kreuztabelle⟫: <code>misstrauen</code> in den Zeilen, <code>nichtwahl</code> in den Spalten, mit <code>percentages = "none"</code> nur Anzahlen. Lies sie wie das Beispiel in Schritt 2: Jede Zelle zählt eine Kombination (⟪absolute Häufigkeit⟫), alle Zellen zusammen sind die ⟪gemeinsame Verteilung|gemeinsame-verteilung⟫. Am Rand, den R Total nennt, stehen die ⟪Randverteilungen|randhaeufigkeit⟫: in der Spalte Total <code>misstrauen</code> allein, in der Zeile Total <code>nichtwahl</code> allein, unten rechts N. Such in der Ausgabe die Zellen, die beiden Randverteilungen und N.',
        mehr: [denk('Wie lese ich die Tabelle?', { grund: 'k1-tabelle',
          kurz: 'Eine <b>Kreuztabelle</b> legt zwei Variablen übereinander: Jede Zeile ist eine Gruppe von <code>misstrauen</code>, jede Spalte eine von <code>nichtwahl</code>. In jeder Zelle steht, wie viele Befragte genau diese zwei Antworten haben. Am Rand stehen die Summen, die <b>Randhäufigkeiten</b>.',
          denken: [
            'Schau in die Kopfzeilen der Ausgabe: Welche Variable steht in den Zeilen, welche in den Spalten?',
            'Such eine Zelle: Zu welcher Zeile und welcher Spalte gehört sie? Sag dir in einem Satz, wen sie zählt.',
            'Such die beiden Randverteilungen: Die Spalte Total zählt <code>misstrauen</code> allein, die Zeile Total <code>nichtwahl</code> allein. Ergibt jede Zeile zusammen ihre Zahl in der Spalte Total?',
            'Lies oben bei <code>N (valid)</code> und <code>Missing</code>, wie viele Befragte in der Tabelle stehen und wie viele fehlen.',
          ],
          verwechslung: 'Die vorbereiteten Zeilen mit <code>mutate()</code> und <code>rec()</code> musst du hier nicht ändern. Wie man eine Regel selbst schreibt und welche zur Aussage passt, zeigt Übung 1.' }),
          warum('Wer steht überhaupt in der Tabelle?', 'Nur wer bei <b>beiden</b> Variablen eine gültige Angabe hat. Wie viele das sind, sagt die Kopfzeile bei <code>N (valid)</code>, wie viele fehlen, bei <code>Missing</code>. Wer genau fehlt, klärt Übung 1.', 'k1-tabelle')] },
      { id: 'a1-3', art: 'fragen', titel: 'Ergebnis festhalten', fragen: KERN.a1,
        mehr: [denk('Wo lese ich das ab?', { grund: 'k1-eindruck',
          kurz: 'Alle Fragen beziehen sich auf die Tabelle aus Schritt 3. Eine fragt nach einem Rand, eine nach einer Zelle, eine danach, ob du die Anzahlen schon vergleichen kannst.',
          denken: [
            '<b>Rand:</b> Wie viele eine ganze Gruppe hat, steht in der Spalte Total.',
            '<b>Zelle:</b> Such zuerst die Zeile, dann die Spalte.',
            '<b>Vergleich der Anzahlen:</b> Leg die beiden Zellen in der Spalte ‚würde nicht wählen‘ neben die Größe ihrer Gruppen, wie im Beispiel in Schritt 2, Teil 4.',
          ],
          verwechslung: 'R schreibt Tausender ohne Punkt: 2785 heißt 2.785.' })] },
    ],
    probier: { idee: 'Wer fehlt in der Tabelle? Antworten die Befragten mit gültiger Wahlabsicht anders auf pe01?', code: T.frei_a1.code },
    ohneGrafik: 'Alle Antworten stehen in der Tabelle aus Schritt 3. Der Schritt zum Anfassen hat eine Textfassung.' },

  { id: 'a3', n: 2, titel: 'Misstrauende und übrige vergleichen', pflicht: true, grund: 'g3',
    frage: 'Würden Misstrauende häufiger nicht wählen als die übrigen, und um wie viel?',
    ziel: 'du hast mit der Zeilen-Brille jede Gruppe für sich auf 100 % gesetzt und mit drei Brillen gesehen, wer für welche Frage 100 % ist (⟪Zeilenprozente⟫, ⟪Spaltenprozente⟫, ⟪Gesamtprozente⟫). An der echten Tabelle hast du die beiden Anteile verglichen und den Unterschied in ⟪Prozentpunkten⟫ angegeben. Du weißt, was die Tabelle nicht zeigt.',
    info: 'In Aufgabe 1 waren die beiden Gruppen verschieden groß. Anzahlen reichen dann nicht für einen fairen Vergleich: Eine große Gruppe hat in fast jeder Zelle mehr Menschen. Hier machst du die Gruppen vergleichbar: Jede Gruppe ist für sich 100 %. Ob der Unterschied dann mehr als Zufall ist, klärt Aufgabe 3. Die Gruppen sind wieder vorbereitet; wie man sie selbst bildet, zeigt Übung 1.',
    schritte: [
      { id: 'a3-z', art: 'bild', titel: 'Zum Anfassen: Gruppen fair vergleichen', baustein: 'AnfassenProzent', haken: 'Alle Teile erledigt',
        text: 'Bevor du die echte Tabelle umstellst, arbeitest du am Beispiel aus Aufgabe 1 mit der 100-%-Brille: Wer eine Brille aufsetzt, sieht, was in dieser Sicht 100 % ist (eingerahmt), und die Prozente in den Zellen. Erst rechnest du mit der Zeilen-Brille selbst, dann vergleichst du drei Brillen, zuletzt wählst du die Brille für die Leitfrage.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k3-vergleich',
          kurz: 'Gruppen verschiedener Größe vergleichst du über Anteile: Jede Gruppe ist für sich 100 %. Welcher Teil der Tabelle 100 % ist, hängt an der Frage: eine Zeile, eine Spalte oder alle. Jede Brille nimmt einen dieser Teile als 100 %. Wie Lehrbücher die echte Tabelle als Mosaik zeichnen, zeigt Übung 2.',
          denken: [
            '<b>Teil 1:</b> Wie viele von wie vielen fahren in jeder Gruppe täglich Auto? Die Größe der Gruppe steht am Rand.',
            '<b>Teil 2:</b> Wer ist bei „aller Befragten“ 100 %? Welche Brille rahmt genau diese Menschen ein?',
            '<b>Teil 3:</b> Was vergleicht die Leitfrage, und wo stehen diese Gruppen?',
          ],
          verwechslung: 'Prozent und Prozentpunkte: Der Abstand zweier Anteile wird in Prozentpunkten angegeben, nicht in Prozent.' })] },
      { id: 'a3-6', art: 'code', titel: 'Die Zeilen-Brille an der echten Tabelle', wk: ['a3_ct'],
        text: 'Die Vorlage bildet <code>misstrauen</code> und <code>nichtwahl</code> wie in Aufgabe 1 und zeigt noch nur Anzahlen. <code>misstrauen</code> ist die ⟪unabhängige Variable|unabhaengige-variable⟫ (UV), kurz gesagt die mögliche Ursache, und steht in den Zeilen; <code>nichtwahl</code> ist die ⟪abhängige Variable|abhaengige-variable⟫ (AV), kurz gesagt das, was erklärt werden soll. Setz der echten Tabelle die Zeilen-Brille aus Schritt 1 auf: Stell im Journal die markierte Stelle so ein, dass jede Gruppe von <code>misstrauen</code> 100 % ist. Lies dann in der Spalte ‚würde nicht wählen‘ beide Gruppen ab und zieh die kleinere Zahl von der größeren ab: der Abstand in ⟪Prozentpunkten⟫.',
        mehr: [denk('Wer ist hier 100 %?', { grund: 'k3-vergleich',
          kurz: 'Dieselbe Brille wie in Schritt 1, Teil 3, jetzt an der echten Tabelle. Die Leitfrage vergleicht die Gruppen der <b>UV</b>, also ist jede Gruppe für sich 100 %.',
          denken: [
            'Wo steht <code>misstrauen</code>: in den Zeilen oder in den Spalten?',
            'Welche Einstellung in R ist die Brille, die diesen Teil der Tabelle als 100 % nimmt?',
            'Führ die Vorlage aus und prüf an der Ausgabe: Steht 100.0% jetzt am Ende jeder Gruppe von <code>misstrauen</code>?',
          ],
          verwechslung: 'Den Frauenanteil unter Teilzeit- und Vollzeitkräften vergleichen statt den Teilzeit-Anteil von Frauen und Männern: Das beantwortet eine andere Frage.' })] },
      { id: 'a3-8', art: 'fragen', titel: 'Ergebnis festhalten', fragen: KERN.a3,
        text: 'Sind hier und in Aufgabe 1 alle richtig, zeigt in <a href="#a2-m">Übung 2</a> ein Bild deine Tabelle als Mosaik.',
        mehr: [denk('Wo lese ich das ab?', { grund: 'k3-ergebnis',
          kurz: 'Schritt 3 fragt nach dem Anteil der Misstrauenden, nach dem Abstand beider Anteile und danach, ob die Tabelle eine Ursache zeigt. Alle Zahlen stehen in der Tabelle aus Schritt 2.',
          denken: [
            '<b>Anteile:</b> Steht in Schritt 2 jetzt <code>"row"</code>? Lies dann in der Spalte ‚würde nicht wählen‘ beide Zeilen ab.',
            '<b>Abstand:</b> abziehen, in Prozentpunkten.',
            '<b>Ursache:</b> Überleg, was genau eine Kreuztabelle zählt.',
          ],
          verwechslung: 'Den Abstand durch Teilen statt durch Abziehen bilden: Das ergibt ein Verhältnis, keine Prozentpunkte.' })] },
    ],
    probier: { idee: 'Wie sieht die Tabelle als Bild aus?', code: T.frei_a3.code },
    ohneGrafik: 'Alle Antworten stehen in der Ausgabe von Schritt 2. Der Schritt zum Anfassen hat eine Textfassung.' },

  { id: 'a5', n: 3, titel: 'Zufall oder Zusammenhang?', pflicht: true, grund: 'gz',
    frage: 'Ist der Unterschied zwischen Misstrauenden und übrigen größer, als der Zufall allein erwarten lässt?',
    ziel: 'du hast die Tabelle gebaut, die du ohne Zusammenhang erwarten würdest, den Abstand deiner Tabelle davon als ⟪Chi-Quadrat|chi-quadrat⟫ zusammengesetzt und mit Zufallstabellen abgezählt, wie oft der Zufall allein so einen Abstand schafft: der ⟪p-Wert⟫. Du kannst den p-Wert des ⟪Chi-Quadrat-Tests⟫ in R ablesen und sagen, was „signifikant“ heißt und was nicht.',
    info: 'In Aufgabe 2 hast du die Anteile zweier Gruppen verglichen, am Beispiel und an der echten Tabelle. Bevor du fragst, ob so ein Unterschied mehr als Zufall ist, brauchst du einen Vergleichspunkt: die Tabelle, die du <b>erwarten</b> würdest, wenn die beiden Fragen nichts miteinander zu tun hätten. Und weil die Befragten nur eine ⟪Stichprobe⟫ aus allen Erwachsenen sind, der ⟪Grundgesamtheit⟫, schaust du dann, wie weit schon der Zufall der Auswahl eine Tabelle davon wegschiebt. Das baust du am Beispiel aus Aufgabe 1 auf, bevor R es für die echte Tabelle rechnet.',
    schritte: [
      { id: 'a5-z', art: 'bild', titel: 'Zum Anfassen: Wie sähe die Tabelle ohne Zusammenhang aus?', baustein: 'AnfassenZufall', haken: 'Alle Teile erledigt',
        text: 'Vier Teile, die vier Gedanken eines Tests: Wie sähe die Tabelle ohne Zusammenhang aus? Wo weicht deine Tabelle davon ab? Wie fasst man den Abstand in einer Zahl zusammen? Und wie groß ist groß, wenn schon der Zufall der Auswahl Abstände macht? Du stellst ein, tippst an und ziehst Zufallstabellen, alles am Beispiel aus Aufgabe 1.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'kz-null',
          kurz: 'Ein Test vergleicht deine Tabelle mit einer gedachten Welt, in der es keinen Zusammenhang gibt: der ⟪Nullhypothese⟫. Die Tabelle dieser Welt sind die ⟪erwarteten Häufigkeiten|erwartete-haeufigkeit⟫. Wie weit deine Tabelle davon entfernt ist, fasst ⟪Chi-Quadrat|chi-quadrat⟫ in einer Zahl zusammen. Weil auch der Zufall der Auswahl Abstände macht, ziehst du viele ⟪Stichproben⟫ aus der Welt ohne Zusammenhang und zählst, wie oft der Zufall allein so einen Abstand schafft.',
          denken: [
            '<b>Teil 1:</b> Ohne Zusammenhang: Hätten Stadt und Land dann denselben Anteil täglich Fahrender oder verschiedene?',
            '<b>Teil 2:</b> Ist die beobachtete Zahl größer oder kleiner als die erwartete?',
            '<b>Teil 3:</b> Welche Tabelle läge am nächsten an der erwarteten, welche am weitesten weg?',
            '<b>Teil 4:</b> Jeder Punkt ist eine ganze gedachte Umfrage. Wie viele davon kommen mindestens so weit weg wie deine Tabelle?',
          ],
          verwechslung: 'Ohne Zusammenhang heißt nicht, dass alle Zellen gleich voll sind. Es heißt, dass alle Gruppen denselben Anteil haben wie alle zusammen.' })] },
      { id: 'a5-1', art: 'code', titel: 'Der Chi-Quadrat-Test in R', wk: ['a5_chi'], neu: true,
        text: 'Jetzt rechnet R dasselbe für deine echte Tabelle. Die Vorlage bildet <code>misstrauen</code> und <code>nichtwahl</code> wie in Aufgabe 1; statt <code>crosstab()</code> steht in der letzten Zeile <code>chi_square()</code>. Führe sie im Journal aus. Der ⟪Chi-Quadrat-Test⟫ rechnet die ⟪erwarteten Häufigkeiten|erwartete-haeufigkeit⟫ aus, setzt das Chi-Quadrat aus allen vier Zellen zusammen wie in Teil 3 und gibt den ⟪p-Wert⟫ dazu: wie oft ein mindestens so großer Abstand vorkäme, wenn es in der Grundgesamtheit keinen Zusammenhang gäbe. Statt Zufallstabellen zu ziehen, rechnet er das genau. Lies p in der Zeile mit <code>chi2</code> ab und vergleich mit dem Beispiel: Dort lagen die Anteile weit auseinander, aber es waren nur 15 Befragte. Hier liegen die Anteile nur wenige Prozentpunkte auseinander, dafür stehen rund 2.800 Befragte in der Tabelle. Hinter p steht <code>V</code>, kurz für Cramér-V: wie stark der Zusammenhang ist. Das baust du in Sitzung 6.',
        mehr: [denk('Wie lese ich die Ausgabe?', { grund: 'k5-chi',
          kurz: 'Die Ausgabe hat eine Zeile: <code>chi2(1) = …</code> ist das Chi-Quadrat, die Zahl in Klammern die Freiheitsgrade, dann folgt <code>p</code>, dann <code>V</code> mit einer Einordnung in Worten, zuletzt <code>N</code>. Der p-Wert ist der Anteil, den du in Teil 4 von Schritt 1 abgezählt hast, nur genau gerechnet.',
          denken: [
            'Such in der Zeile <code>p</code>: Steht dort eine Zahl oder ein „kleiner als“?',
            'Die Sterne *** sind eine Abkürzung für sehr kleine p-Werte. Was heißt „p kleiner als 0.001“ als „von 1.000“?',
            'Vergleich mit Teil 4 in Schritt 1: Wie viele von 100 Zufallstabellen kamen dort so weit? Wie viele Befragte waren es dort, wie viele hier?',
            'Was sagt das Wort in Klammern hinter <code>V</code> über die Stärke?',
          ],
          verwechslung: 'p und V stehen in derselben Zeile, beantworten aber verschiedene Fragen. Lies beide getrennt.',
          zusatz: 'R schreibt Kommazahlen mit Punkt: 0.001 heißt 0,001.' })] },
      { id: 'a5-2', art: 'fragen', titel: 'Ergebnis festhalten', fragen: D.ZUFALL_FRAGEN,
        mehr: [denk('Wo lese ich das ab?', { grund: 'kz-p',
          kurz: 'Beide Fragen beziehen sich auf die Zeile mit <code>chi2</code> aus Schritt 2: eine auf p, eine auf V.',
          denken: [
            '<b>p:</b> Über welche Welt rechnet der p-Wert, über die Welt ohne Zusammenhang oder über deine Daten?',
            '<b>V:</b> Was fragt p, und was fragt V? Denk an das Beispiel in Teil 4 von Schritt 1: großer Unterschied, wenige Befragte.',
          ],
          verwechslung: 'Ein kleines p und ein kleines V schließen sich nicht aus. Überleg, was jede der beiden Zahlen misst.' })] },
    ],
    plenum: 'Im Beispiel lagen die Anteile von Stadt und Land weit auseinander, bei nur 15 Befragten. Was hätte der Test gesagt, wenn es mit denselben Anteilen 1.500 Befragte gewesen wären? Und wie passen „signifikant“ und „vernachlässigbar“ bei deiner echten Tabelle zusammen?',
    ohneGrafik: 'Alle Antworten stehen in der Ausgabe von Schritt 2. Der Schritt zum Anfassen hat eine Textfassung; die gezogenen Zufallstabellen stehen unter „Werte als Tabelle“.' },

  { id: 'u1', n: 6, uebung: true, titel: 'Gruppen bilden: Wer zählt als misstrauend?', grund: 'gu1',
    frage: 'Wie bildest du aus den vier Antworten von pe01 selbst zwei Gruppen, und was macht die Regel mit dem Ergebnis?',
    ziel: 'du hast aus den Antworten selbst zwei Gruppen gebildet (⟪Umkodieren|rekodieren⟫), weißt, wer dabei leer bleibt, und kannst deine Regel im Bericht nennen.',
    info: 'In den Aufgaben waren die Gruppen vorbereitet. Hier triffst du die Entscheidung selbst: Wer zählt als misstrauend? In der Sitzung hast du das Umkodieren im Input gesehen; hier übst du es Schritt für Schritt.',
    schritte: [
      { id: 'a3-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: festlegung('a3'),
        mehr: [denk('Was macht die Regel aus?', { grund: 'k1-zuschnitt',
          kurz: 'Bevor du die Gruppen bildest, schätzt du, wie viel die Regel ausmacht. Mit der engeren Regel zählen nur die als misstrauend, die am stärksten zustimmen. Du legst fest, ob der Unterschied bei der Nichtwahl dadurch größer, kleiner oder gleich wird.',
          denken: [
            'Lies die Aussage noch einmal: Wer stimmt voll zu, wer eher? Sind das wohl ähnliche Menschen?',
            'Überleg: Wer bleibt bei der engeren Regel in der Gruppe ‚misstraut‘, und wer wechselt zu den übrigen?',
            'Was passiert mit dem Anteil der Nichtwählenden in beiden Gruppen, wenn sich ihre Zusammensetzung so ändert?',
            'Wähl eine Möglichkeit. Die Auflösung erscheint, sobald alle Fragen dieser Übung richtig sind.',
          ],
          verwechslung: 'Eine Regel ist keine Rechenfrage, sondern eine Entscheidung über die Antworten im Fragebogen. Sie gehört deshalb in den Bericht.' })] },
      { id: 'a3-1', art: 'code', titel: 'Welche Antworten gibt es?', wk: ['a3_freq'], bekannt: 'frequency() aus Sitzung 3',
        text: 'Bevor du Gruppen bildest, brauchst du die Antworten und ihre Codes. Führe die Vorlage im Journal aus. In der Spalte Value steht der ⟪Code⟫ jeder Antwort, daneben ihr Wort, das ⟪Wertelabel⟫. Unten fällt eine große Zahl auf: 1.596 Befragte bei ‚TNZ: SPLIT‘. Das heißt: Diese Frage stand nur in einem Teil der Fragebögen (⟪Fragebogensplit⟫). Diese Menschen haben also nicht verweigert, sie wurden nicht gefragt.',
        mehr: [denk('Was heißt Fragebogensplit?', { grund: 'k1-codes',
          kurz: '<code>frequency(pe01)</code> zeigt jede Antwort mit ihrem <b>Code</b> (Spalte Value), ihrem Wertelabel, ihrer Anzahl (N) und ihrem Anteil (Valid %). N ist die ⟪absolute Häufigkeit⟫, Valid % der Anteil an allen ⟪gültigen Werten|gueltige-werte⟫. Darunter stehen die fehlenden Werte. Viele fehlen wegen des <b>Fragebogensplits</b>: Kurz gesagt, nicht alle Befragten bekamen diese Frage.',
          denken: [
            'Such die Spalte Value: Welcher Code gehört zu welchem Wertelabel? Diese Codes brauchst du in Schritt 3 für die Regel.',
            'Schau unter die gültigen Antworten: Welche Zeilen sind fehlende Werte, und welche davon ist die größte?',
            'Frag dich: Haben diese Menschen verweigert, oder wurden sie gar nicht gefragt? Das Wertelabel ‚TNZ: SPLIT‘ sagt es dir.',
            'Merk dir: Wer bei <code>pe01</code> fehlt, fehlt später auch in jeder Tabelle mit <code>pe01</code>.',
          ],
          verwechslung: 'Fehlend heißt nicht verweigert. Wer im Split die Frage nicht bekam, hat keine Antwort, ohne verweigert zu haben.' })] },
      { id: 'a3-2', art: 'code', titel: 'Wer zählt als misstrauend?', wk: ['a3_misstrauen'], bekannt: 'rec() aus Aufgabe 1',
        text: 'Damit du Gruppen vergleichen kannst, fasst du die vier Antworten von <code>pe01</code> zu zwei Kategorien zusammen. Das heißt ⟪Umkodieren⟫: Die Antworten bekommen nach einer Regel neue Codes, 1 für ‚misstraut‘ und 0 für ‚misstraut nicht‘. Eine Regel liest du ‚aus diesen alten Codes wird dieser neue Code‘: <code>1=1</code> heißt, aus 1 wird 1; <code>2:4=0</code> heißt, aus 2 bis 4 wird 0. Die Vorlage zählt nur ‚stimme voll zu‘. Führe sie im Journal so aus. Dann ändere die beiden markierten Stellen auf die Regel aus der vorbereiteten Vorlage in Aufgabe 1 und führe sie noch einmal aus. Vergleiche die Spalte N und die Kopfzeile mit <code>mean=</code>: Was ändert sich? Welche Fassung passt zur Aussage „Die Politiker kümmern sich nicht viel darum, was Leute wie ich denken“? Behalte diese. Die Wörter zu den Codes stehen in Schritt 2 in der Spalte Value.',
        mehr: [denk('Wie lese ich die Vorlage?', { grund: 'k1-regel',
          kurz: '<code>mutate()</code> fügt die neue Variable <code>misstrauen</code> hinzu, <code>rec()</code> kodiert die Codes von <code>pe01</code> nach der Regel in <code>rules</code> um (<b>umkodieren</b>), <code>frequency()</code> zählt das Ergebnis gleich aus. Du passt nur die gelben alten Codes links vom <code>=</code> an.',
          denken: [
            'Lies jeden Teil der Regel als ‚aus diesen alten Codes wird dieser neue Code‘. Was zählt die Vorlage bisher als ‚misstraut‘?',
            'Führ beide Fassungen aus: Wie ändern sich die Spalte N und die Kopfzeile mit <code>mean=</code>?',
            'Geh zu den Wörtern aus Schritt 2: Welche Antworten sagen, dass sich Politiker nicht kümmern? Gibt es diese Zustimmung in mehr als einer Stärke?',
            'Mehrere Codes schreibst du von bis mit Doppelpunkt, Regeln trennt ein Semikolon. Prüf, ob jeder gültige Code in einer der beiden Kategorien landet.',
          ],
          bild: 'Regel', bildtext: 'So ist jede Regel gebaut, hier am Beispiel <code>teilzeit</code> aus „R lesen“. Beide Fassungen für <code>misstrauen</code> folgen demselben Muster.',
          verwechslung: 'Regeln trennt ein Semikolon <code>;</code>, kein Komma. Mit Komma meldet R <code>Invalid new value</code>. Und links vom <code>=</code> stehen Codes, keine Wörter.' }),
          warum('Warum heißt das eine Entscheidung?', 'Welche Antworten in eine Kategorie gehören, entscheidet die Frage, nicht die Statistik. Jede Umkodierung ergibt eine andere Zahl. Darum sagst du im Bericht, wie du zusammengefasst hast.', 'k1-zuschnitt')] },
      { id: 'a3-3', art: 'code', titel: 'Gruppen bilden: Wer würde nicht wählen?', wk: ['a3_nichtwahl'],
        text: 'Diese Regel ist fertig: <code>91=1</code> heißt, aus 91 wird 1; <code>1:90=0</code> heißt, aus 1 bis 90 wird 0 (das sind alle Parteien); alles andere wird leer. Führe die Vorlage im Journal aus und schau, wie viele in jeder Kategorie sind und wie viele leer bleiben (Zeile System).',
        mehr: [denk('Was steht in der Zeile System?', { grund: 'k1-nichtwahl',
          kurz: 'Die Regel für <code>nichtwahl</code> ist fertig: <code>91=1</code> macht aus „würde nicht wählen“ eine 1, <code>1:90=0</code> macht aus jeder Partei eine 0. Jeder Code, der in keiner Regel steht, fällt unter <code>else</code>. Bei neuen Variablen fasst <code>frequency()</code> alle Leeren in der Zeile <b>System</b> zusammen.',
          denken: [
            'Lies die beiden Regeln: Welche Codes von <code>pv01</code> kommen darin vor?',
            'Welche Antworten gibt es bei <code>pv01</code> außer den Parteien und 91? Kommen ihre Codes in einer der beiden Regeln vor?',
            'Schau nach dem Ausführen auf die Spalte N: Wie viele haben den Code 1, wie viele den Code 0?',
            'Schau dann in die Zeile System: Wer alles steckt darin?',
          ],
          verwechslung: '„leer“ und „0“: Eine 0 ist eine Antwort („trifft nicht zu“) und zählt im Nenner mit. Leer (NA) heißt „gehört nicht dazu“ und fällt aus der Rechnung.' })] },
      { id: 'a3-4', art: 'fragen', titel: 'Ergebnis festhalten', fragen: A3_GRUPPEN,
        mehr: [denk('Wo lese ich das ab?', { grund: 'k3-gruppen',
          kurz: 'Jede der Fragen hat einen festen Ort: die Ausgabe von Schritt 3 für <code>misstrauen</code>, die von Schritt 4 für <code>nichtwahl</code> und die Regel selbst für alle, die herausfallen.',
          denken: [
            '<b>Wie viele misstrauen:</b> Ausgabe von Schritt 3, Spalte N, Zeile ‚misstraut‘, mit der Fassung, die du behalten hast. Prüf vorher, ob sie zur Aussage passt.',
            '<b>Wie viele nicht wählen würden:</b> Ausgabe von Schritt 4, Spalte N, Zeile ‚würde nicht wählen‘.',
            '<b>Nicht Wahlberechtigte:</b> Kommt ihr Code in einer der beiden Regeln vor? Wenn nicht, greift <code>else</code>.',
            '<b><code>mean=</code>:</b> Was kann ein Mittelwert bei einer Variable bedeuten, die nur 0 und 1 kennt? Leg die Zahl neben die Spalte Valid %.',
          ],
          verwechslung: 'R schreibt Tausender mit Komma: 1,596 heißt 1.596.' })] },
      { id: 'a3-5', art: 'bild', titel: 'Im Bild: zwei neue Variablen', baustein: 'MutateA1',
        mehr: [denk('Was zeigt das Bild?', { grund: 'k3-gruppen',
          kurz: 'Das Bild erscheint, wenn in Schritt 5 alle Fragen richtig sind. Es zeigt an fünf Befragten als Beispiel, was <code>mutate()</code> gemacht hat: Neben <code>pe01</code> und <code>pv01</code> stehen zwei neue Variablen, <code>misstrauen</code> und <code>nichtwahl</code>. Im Bild ist jede Variable ein Turm und jeder Wert ein Stein.',
          denken: [
            'Folge jeder grauen Linie: Aus welchem alten Wert wird welcher neue?',
            'Welcher fehlende Wert ist orange markiert, und warum?',
            'Vergleich mit deinen Regeln aus Schritt 3 und 4: Passt jeder neue Wert dazu?',
          ],
          verwechslung: '<code>mutate()</code> ersetzt die alte Variable nicht. <code>pe01</code> und <code>pv01</code> bleiben, wie sie waren; die neuen Variablen kommen dazu.' })] },
    ] },

  { id: 'a2', n: 7, uebung: true, titel: 'Stimmt die 87 %?', grund: 'g2',
    frage: 'Angenommen, du liest diesen Satz: „87 Prozent der Nichtwähler sagen, dass sich Politiker nicht darum kümmern, was Leute wie sie denken.“ Stimmt die Zahl, und worauf bezieht sie sich?',
    ziel: 'du hast geprüft, worauf sich die 87 % beziehen, wer dabei 100 % ist und welche Zahl derselben Zelle welche Frage beantwortet.',
    info: 'In Aufgabe 2 hast du am Beispiel mit drei Brillen gesehen, wer für welche Frage 100 % ist: eine Zeile, eine Spalte oder die ganze Tabelle. Hier vertiefst du das an deiner echten Tabelle. In Zeitungen und Berichten stehen Prozent oft ohne Basis; eine Prozentzahl sagt aber erst etwas, wenn klar ist, wer 100 % ist. Das prüfst du an einem Satz, wie man ihn lesen könnte.',
    schritte: [
      { id: 'a2-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: festlegung('a2'),
        mehr: [denk('Wie finde ich die Basis?', { grund: 'k2-drei',
          kurz: 'Eine Prozentzahl sagt erst etwas, wenn klar ist, wer 100 % ist: die <b>Basis</b>, kurz gesagt der Nenner. Du legst fest, wer bei „87 Prozent der Nichtwähler“ die 100 % bildet. In Schritt 2 prüfst du es in R.',
          denken: [
            'Lies den Satz langsam: Über welche Menschen spricht er, und wer davon wäre 100 %?',
            'Denk an die drei Brillen in Aufgabe 2 und an deine ⟪Kreuztabelle⟫: Wären diese Menschen eine Zeile, eine Spalte oder die ganze Tabelle?',
            'Wähl eine Antwort. In Schritt 2 prüfst du sie in R.',
          ],
          verwechslung: 'Spaltenprozente lesen und eine Aussage über die Zeile machen: „73,7 % der Teilzeitkräfte sind Frauen“ heißt nicht „73,7 % der Frauen arbeiten Teilzeit“.' })] },
      { id: 'a2-1', art: 'code', titel: 'Wo steht die 87 %?', wk: ['a2_ct'], neu: true,
        text: 'Die ersten Zeilen der Vorlage bilden <code>misstrauen</code> und <code>nichtwahl</code> wie in Aufgabe 1, die Tabelle ist dieselbe. Du änderst im Journal nur die markierte Stelle in der letzten Zeile. Die Vorlage zeigt ⟪Zeilenprozente⟫ (<code>"row"</code>). Probier auch die beiden anderen Brillen aus Aufgabe 2: <code>"col"</code> (⟪Spaltenprozente⟫) und <code>"total"</code> (⟪Gesamtprozente⟫). Schau jedes Mal auf dieselbe Zelle: Zeile ‚misstraut‘, Spalte ‚würde nicht wählen‘. Bei welcher Basis steht dort 87.0%?',
        mehr: [denk('Woran erkenne ich, wer 100 % ist?', { grund: 'k2-code',
          kurz: '<code>percentages =</code> legt fest, worauf sich die Prozent in jeder Zelle beziehen: <code>"row"</code> nimmt jede Zeile als 100 % (<b>Zeilenprozente</b>), <code>"col"</code> jede Spalte (<b>Spaltenprozente</b>), <code>"total"</code> die ganze Tabelle (<b>Gesamtprozente</b>). Die Anzahl in der Zelle, ihre ⟪absolute Häufigkeit⟫, bleibt gleich, nur der Nenner wechselt.',
          denken: [
            'Such zuerst die Zelle: Zeile ‚misstraut‘, Spalte ‚würde nicht wählen‘. Oben steht die Anzahl, darunter das Prozent.',
            'Stell im Journal die letzte Zeile nacheinander auf alle drei Einstellungen und schau jedes Mal auf dieselbe Zelle.',
            'Prüf an der Kopfzeile <code>- Percentages:</code> und an den 100 %, welche Basis gerade gilt: am Ende jeder Zeile, unter jeder Spalte oder nur ganz unten rechts?',
            'Vergleich mit dem Satz aus der Aufgabe: Bei welcher Einstellung ist die Kategorie nach „der“ die 100 %?',
          ],
          bild: 'BasisSchalter', bildtext: 'Am Beispiel der Erwerbstätigkeit: Stell die Prozent um und wähle eine Zelle. Gelb umrahmt ist die Basis, der Satz darunter sagt, welche Frage die Zahl beantwortet.',
          verwechslung: '<code>percentages</code> falsch geschrieben oder ohne Anführungszeichen: R meldet <code>\'arg\' should be one of …</code>. Erlaubt sind <code>"row"</code>, <code>"col"</code>, <code>"total"</code>, <code>"all"</code> und <code>"none"</code>.',
          zusatz: 'R schreibt Kommazahlen mit Punkt: 51.7% heißt 51,7 %.' }),
          warum('Warum stehen die mutate()-Zeilen schon wieder da?', 'Jede Vorlage bildet ihre Variablen selbst. So läuft sie für sich allein mit dem frisch geladenen ALLBUS, auch in RStudio und egal, welche Vorlagen du vorher ausgeführt hast.', 'k2-neu')] },
      { id: 'a2-2', art: 'code', titel: 'Eine Zelle, drei Prozentbasen', wk: ['a2_all'],
        text: 'Mit <code>"all"</code> stehen in jeder Zelle drei Prozentzahlen untereinander: <code>row %</code>, <code>col %</code> und <code>total %</code>. Alle drei gehören zu denselben Menschen in dieser Zelle. Ordne in Schritt 4 jeder Frage ihre Zahl zu.',
        mehr: [denk('Drei Zahlen in einer Zelle', { grund: 'k2-all',
          kurz: 'Mit <code>"all"</code> stehen in jeder Zelle unter der Anzahl drei Prozentzahlen: <code>row %</code>, <code>col %</code> und <code>total %</code>. Alle drei teilen dieselbe Anzahl, nur durch verschiedene Nenner.',
          denken: [
            'Such wieder die Zelle ‚misstraut‘ und ‚würde nicht wählen‘ und lies die drei Prozent untereinander.',
            'Frag dich bei jeder Zahl: Wer ist hier 100 %, die Zeile, die Spalte oder alle in der Tabelle?',
            'Nimm dann jede der drei Fragen aus Schritt 4 und such die Kategorie nach „der“: Steht sie in den Zeilen, in den Spalten, oder sind es alle?',
            'Die Nenner selbst findest du am Rand, in der Spalte und der Zeile Total.',
          ],
          bild: 'NennerBeispiel',
          verwechslung: 'Die drei Prozentzahlen einer Zelle ergeben zusammen keine 100 %. Jede hat ihren eigenen Nenner.' }),
          warum('Wer steht überhaupt in der Tabelle?', 'Nur wer bei <b>beiden</b> Variablen eine gültige Angabe hat. Wie viele das sind, steht in der Kopfzeile bei <code>N (valid)</code>, wie viele fehlen, bei <code>Missing</code>.', 'k2-ergebnis')] },
      { id: 'a2-3', art: 'fragen', titel: 'Ergebnis festhalten', fragen: FRAGEN.a2,
        text: 'Bei (1) bis (3) geht es um eine Zelle: Welche Zahl derselben Zelle beantwortet welche Frage?',
        mehr: [denk('Wo lese ich das ab?', { grund: 'k2-ergebnis',
          kurz: 'Schritt 4 fragt nach der Einstellung und danach, was sich in der Zelle ändert. Dann geht es um die Basis, die Zuordnung der drei Zahlen und darum, ob die Zahl aus dem Satz stimmt. Alles steht in den Ausgaben von Schritt 2 und 3.',
          denken: [
            '<b>Einstellung:</b> Bei welcher der drei Einstellungen aus Schritt 2 stand in der Zelle die Zahl aus dem Satz?',
            '<b>Zelle und Basis:</b> Welche der beiden Zahlen in der Zelle hat sich beim Umstellen bewegt, welche nicht? Die Nichtwählenden in der Tabelle stehen in der Zeile Total unter ‚würde nicht wählen‘.',
            '<b>Zuordnung (1) bis (3):</b> Such in jeder Frage die Kategorie nach „der“ und nimm aus Schritt 3 die Prozentzahl mit dieser Basis.',
            '<b>Stimmt die Zahl?</b> Steht sie in einer der Ausgaben? Ob sie die Leitfrage beantwortet, hast du in Aufgabe 2 geklärt.',
          ],
          verwechslung: 'Die Zahl der Nichtwählenden in der Tabelle ist nicht die aus der Häufigkeitstabelle der Variable <code>nichtwahl</code> (die du in Übung 1 bildest). In der Tabelle fehlen alle ohne gültige Angabe bei <code>pe01</code>.' })] },
      { id: 'a2-4', art: 'bild', titel: 'Im Bild: deine Tabelle, drei Nenner', baustein: 'Nenner',
        mehr: [denk('Was zeigt das Bild?', { grund: 'k2-all',
          kurz: 'Das Bild erscheint, wenn in Schritt 4 die Fragen zur Einstellung, zur Zelle, zu den Nichtwählenden und (1) bis (3) richtig sind. Was du in Aufgabe 2 am Beispiel mit den drei Brillen gesehen hast, zeigt es an deiner echten Tabelle: dieselben Menschen aus der Zelle in drei Balken, so lang wie ihr Nenner.',
          denken: [
            'Das orange Stück ist in allen drei Balken gleich groß. Warum wirkt es einmal fast wie alles und einmal klein?',
            'Ordne jeden Balken einer ⟪Prozentbasis⟫ zu: ⟪Zeilenprozent|zeilenprozente⟫ (jede Zeile ist 100 %), ⟪Spaltenprozent|spaltenprozente⟫ (jede Spalte) oder ⟪Gesamtprozent|gesamtprozente⟫ (die ganze Tabelle).',
            'Die Länge der beiden oberen Balken steht in der Tabelle am Rand, in der Zeile oder Spalte Total. Diese Summen heißen ⟪Randhäufigkeiten⟫.',
            'Leg das Bild neben deine Zuordnung aus Schritt 4.',
          ],
          verwechslung: 'Ein hohes Prozent heißt nicht, dass viele Menschen gemeint sind. Dieselben Menschen können ein großer Teil einer kleinen Kategorie und ein kleiner Teil aller sein.' })] },
      { id: 'a2-m', art: 'bild', titel: 'Wenn du Zeit hast: deine Tabelle als Mosaik', baustein: 'MosaikEcht',
        text: 'So zeichnen Lehrbücher die Tabelle aus <a href="#a3">Aufgabe 2</a>: jede Gruppe als Balken auf 100 %, so dick, wie die Gruppe groß ist. Das Bild zeigt Antworten aus Aufgabe 2 und öffnet sich, sobald dort alle Fragen richtig sind.',
        mehr: [denk('Was zeigt das Bild?', { grund: 'k3-vergleich',
          kurz: 'Ein Mosaik zeigt Zeilenprozente und Gruppengröße zugleich: Die Breite der Flächen sind die Anteile, die Dicke der Balken die Zahl der Befragten.',
          denken: [
            'Welche Fläche steht für ‚würde nicht wählen‘, und wie breit ist sie in beiden Gruppen?',
            'Welche Gruppe ist dicker, und warum ist das für den Vergleich egal?',
          ],
          verwechslung: 'Die Dicke ist keine Prozentzahl. Sie zeigt nur, wie viele Befragte in der Gruppe stehen.' })] },
    ],
    probier: { idee: 'Misstrauen Befragte im Osten häufiger als im Westen?', code: T.frei_a2.code },
    ohneGrafik: 'Alle Zahlen stehen in der Ausgabe von Schritt 3. Die Bilder in Schritt 5 und 6 haben eine Textfassung.' },

  { id: 'u3', n: 8, uebung: true, titel: 'Den Bericht schreiben', grund: 'gu3',
    frage: 'Wie hältst du das Ergebnis der Aufgaben so fest, dass jemand es ohne die Tabelle versteht?',
    ziel: 'du hast geprüft, welcher Satz die Leitfrage trägt, und zwei bis drei Sätze für einen Bericht geschrieben, mit Messung, Anteilen und Basis, Fallzahl, Test und Grenzen.',
    schritte: [
      { id: 'u3-q', art: 'fragen', titel: 'Welcher Satz trägt?', fragen: UEB_U3,
        text: 'Bevor du schreibst, prüfst du deinen Kernsatz. Nimm deine Tabelle aus <a href="#a3">Aufgabe 2</a> mit Zeilenprozenten. Lies in der Spalte ‚würde nicht wählen‘ beide Gruppen und schau dann in die Spalte ‚würde wählen‘: Wie viele der Misstrauenden wollen wählen? Passt ein Satz mit „gar nicht mehr“ dazu?',
        mehr: [denk('Welcher Satz trägt?', { grund: 'k3-satz',
          kurz: 'Ein Satz für den Bericht beantwortet die Leitfrage „Gehen Misstrauende nicht mehr wählen?“, ohne mehr zu behaupten, als die Tabelle zeigt. Er nennt den Unterschied zwischen den Gruppen in seiner wirklichen Größe.',
          denken: [
            'Lies in der Spalte ‚würde nicht wählen‘ beide Gruppen: Gibt es einen Unterschied?',
            'Schau in die Spalte ‚würde wählen‘: Was tut die große Mehrheit der Misstrauenden?',
            'Prüf jeden Satz: Behauptet er mehr, als die Zahlen tragen, oder weniger?',
            'Einen Unterschied kann man als Verhältnis sagen („wievielmal so häufig“) oder als Abstand in ⟪Prozentpunkten⟫. Wie groß ist er als Abstand?',
          ],
          verwechslung: 'Ein Verhältnis aus zwei kleinen Anteilen klingt groß, auch wenn der Abstand in Prozentpunkten klein ist. Nenne im Bericht beide Anteile, dann sieht man das.' })] },
      { id: 'a3-9', art: 'journal', titel: 'Den Bericht schreiben',
        text: 'Schreib im Journal zwei bis drei Sätze, wie sie in einem Bericht stehen könnten. Nenne darin fünf Dinge. Erstens die Aussage, mit der Misstrauen gemessen wurde, und wie zusammengefasst wurde (voll oder eher zugestimmt). Zweitens beide Anteile mit ihrer Basis und den Abstand in Prozentpunkten aus <a href="#a3">Aufgabe 2</a>. Drittens, wie viele Befragte in der Tabelle stehen (<code>N (valid)</code>) und wer fehlt. Viertens den Test aus <a href="#a5">Aufgabe 3</a>: den p-Wert und was er heißt. Fünftens, dass ungewichtet gerechnet wurde. Schließ mit den Grenzen: Was kann eine Kreuztabelle über Ursachen sagen, und wie verlässlich sind Prozent aus kleinen Gruppen?',
        mehr: [denk('Was gehört in den Bericht?', { grund: 'k3-bericht',
          kurz: 'Ein Bericht soll ohne die Tabelle verständlich sein. Darum nennt er nicht nur Zahlen, sondern auch, wie sie entstanden sind: welche Frage, welche Gruppen, welche Basis, wie viele Befragte. Dazu kommen die Grenzen der Auswertung.',
          denken: [
            '<b>Messung:</b> Wie lautet die Aussage genau, und welche Antworten hast du als Misstrauen gezählt?',
            '<b>Ergebnis:</b> Welche zwei Anteile vergleichst du, wer ist jeweils 100 %, und wie groß ist der Abstand?',
            '<b>Test:</b> Was sagt der p-Wert, und was sagt er nicht?',
            '<b>Wer steht in der Tabelle:</b> Wie viele sind es, und warum fehlen die übrigen? Denk an den Fragebogensplit und an die Wahlabsicht.',
            '<b>Grenzen:</b> Was zeigt die Tabelle nicht? Und wie groß ist die kleinere Gruppe?',
          ],
          verwechslung: 'Eine Prozentzahl ohne Basis: Wer den Bericht liest, weiß dann nicht, wer 100 % ist.' })] },
    ],
    plenum: 'Bring deinen Bericht mit, dazu den Faktencheck in einem Satz. Was stimmt an „87 Prozent der Nichtwähler …“? Beantwortet die Zahl die Frage, ob Misstrauende nicht mehr wählen gehen? Nenne beide Zahlen mit ihrer Basis.' },

  { id: 'a4', n: 4, uebung: true, titel: 'Gegenprobe mit einer umgedrehten Aussage', grund: 'g4',
    frage: 'Kommt dasselbe heraus, wenn man Misstrauen mit einer anderen Aussage misst?',
    ziel: 'du hast geprüft, ob eine andersherum gestellte Aussage dasselbe Bild ergibt, und weißt, warum ihre Richtung vorher angeglichen werden muss.',
    info: 'Im selben Fragebogenteil stand die Aussage: „Die Politiker vertreten die Interessen der Bevölkerung.“ (<code>pe05</code>, wieder von 1 „stimme voll zu“ bis 4 „stimme gar nicht zu“). Wer hier zustimmt, vertraut den Politikern. Misstrauen zeigt, wer <b>nicht</b> zustimmt. Die Aussage ist also andersherum gestellt als <code>pe01</code>.',
    schritte: [
      { id: 'a4-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: festlegung('a4'),
        mehr: [denk('Was misst die Regel?', { grund: 'k4-richtung',
          kurz: 'Eine Regel arbeitet nur mit Codes; sie kennt die Aussage dahinter nicht. Du legst fest, wen die Regel aus Aufgabe 1 als ‚misstraut‘ zählt, wenn du sie unverändert auf <code>pe05</code> anwendest.',
          denken: [
            'Lies beide Aussagen noch einmal, in Aufgabe 1 und in dieser Übung.',
            'Schau dir die Regel aus Aufgabe 1 an: Sie arbeitet nur mit Codes.',
            'Wähl eine Option. In Schritt 4 siehst du, was ohne Umpolen herauskommt.',
          ],
          verwechslung: 'Umpolen ist kein Fehlerbeheben. Die Daten sind nicht falsch; es geht darum, was ein Code bei dieser Aussage bedeutet.' })] },
      { id: 'a4-1', art: 'code', titel: 'Hohe Werte sollen dasselbe heißen', wk: ['a4_um'], neu: true,
        text: '<code>rules = "rev"</code> dreht die Codes um: Aus 1 wird 4, aus 2 wird 3, aus 3 wird 2, aus 4 wird 1. Prüf in der Ausgabe im Journal, welches Wort jetzt bei Code 1 steht.',
        mehr: [denk('Wie rechnet rev?', { grund: 'k4-umpolen',
          kurz: '<code>rec(pe05, rules = "rev")</code> dreht die Codes der Skala um (<b>⟪umpolen⟫</b>): Kurz gesagt wird der kleinste zum größten und umgekehrt. R rechnet kleinster plus größter minus alter Code. Die Antworten bleiben dieselben, die Wörter wandern mit ihren Codes mit.',
          denken: [
            'Nimm ein Wort aus <code>pe05</code>, etwa „stimme eher zu“: Welchen Code hatte es vorher, und welchen bekommt es nach der Rechnung?',
            'Lies in der Ausgabe der Vorlage (sie bildet <code>pe05_um</code> selbst und zählt sie mit <code>frequency()</code> aus) die Spalte Value und daneben das Wort: Was steht jetzt bei Code 1?',
            'Schau auf die fehlenden Werte: Bleiben sie leer?',
          ],
          bild: 'Umpolen', bildtext: 'Am Beispiel der Wirtschaftslage mit fünf Ausprägungen. Bei <code>pe05</code> mit vier Ausprägungen geht es genauso.',
          verwechslung: 'Umpolen ändert keine Antwort und keine Anzahl. In jeder Kategorie stehen gleich viele Menschen wie vorher, nur unter einem anderen Code.' })] },
      { id: 'a4-2', art: 'code', titel: 'Misstrauen nach der zweiten Aussage', wk: ['a4_mutate'],
        text: 'Die Vorlage polt pe05 wie in Schritt 2 um, bildet daraus <code>misstrauen_pe05</code> und dazu <code>nichtwahl</code> wie in Aufgabe 1. Wie in der Vorlage von Übung 1 zählt bisher nur der äußerste Code als Misstrauen. Passe im Journal die markierten Stellen an: Welche Codes von <code>pe05_um</code> heißen jetzt Misstrauen? Das Wort zu jedem Code steht in der Ausgabe von Schritt 2.',
        mehr: [denk('Welche Codes heißen jetzt Misstrauen?', { grund: 'k4-gegenprobe',
          kurz: 'Ein einziges <code>mutate()</code> bildet drei Variablen von oben nach unten: <code>pe05_um</code>, daraus <code>misstrauen_pe05</code>, dann <code>nichtwahl</code>. Die gelben Stellen sind wieder alte Codes, diesmal von <code>pe05_um</code>. <code>crosstab()</code> vergleicht die Gruppen von <code>misstrauen_pe05</code> dann mit ⟪Zeilenprozenten⟫ wie in Aufgabe 2.',
          denken: [
            'Hol dir die Ausgabe aus Schritt 2: Welches Wort steht jetzt bei welchem Code von <code>pe05_um</code>?',
            'Frag dich wie in Übung 1: Welche Antworten auf „Die Politiker vertreten die Interessen der Bevölkerung.“ zeigen Misstrauen, und in wie vielen Stärken gibt es sie?',
            'Trag diese Codes links vom <code>=</code> bei ‚misstraut‘ ein, die übrigen bei ‚misstraut nicht‘.',
            'Lies dann in der Spalte ‚würde nicht wählen‘ beide Zeilen ab.',
          ],
          verwechslung: 'Fehlt eine der Zeilen im <code>mutate()</code>, meldet R, dass es die Variable nicht gibt. Kopiere die Vorlage dann neu und ändere nur die markierten Stellen.' })] },
      { id: 'a4-3', art: 'code', titel: 'Zum Vergleich: ohne Umpolen', wk: ['a4_ohne'],
        text: 'Was wäre passiert, wenn du die Regel aus Aufgabe 1 einfach auf pe05 übertragen hättest? Führe die Vorlage im Journal aus und vergleiche mit Schritt 3. Hier fehlt die Zeile mit <code>rev</code>.',
        mehr: [denk('Rechnet R hier falsch?', { grund: 'k4-ohne',
          kurz: 'Die Vorlage überträgt die Regel aus Aufgabe 1 ohne Umpolen auf <code>pe05</code>; die Zeile mit <code>rev</code> fehlt. Sonst ist die Vorlage gebaut wie in Schritt 3.',
          denken: [
            'Lies die Regel: Welche Codes von <code>pe05</code> zählen hier als ‚misstraut‘?',
            'Schau in die Aufgabe: Was sagen Menschen mit diesen Codes über die Politiker?',
            'Leg die Tabelle neben die aus Schritt 3: Was ist mit der Zeile ‚misstraut‘ passiert?',
            'Frag dich: Liegt ein Unterschied zu Schritt 3 an R oder an der Regel?',
          ],
          verwechslung: 'Ohne die Zeile mit <code>rev</code> bezieht sich die Regel auf die Codes von <code>pe05</code>, nicht auf die von <code>pe05_um</code>.' })] },
      { id: 'a4-4', art: 'fragen', titel: 'Ergebnis festhalten', fragen: FRAGEN.a4,
        mehr: [denk('Wo lese ich das ab?', { grund: 'k4-ohne',
          kurz: 'Schritt 5 fragt nach dem Wort bei Code 1, nach den beiden Anteilen mit <code>pe05</code>, nach der Tabelle ohne Umpolen und danach, ob die Gegenprobe Aufgabe 2 bestätigt.',
          denken: [
            '<b>Wort bei Code 1:</b> die Ausgabe von Schritt 2, Zeile mit Value 1.',
            '<b>Die beiden Anteile:</b> die Tabelle aus Schritt 3, Spalte ‚würde nicht wählen‘, beide Zeilen.',
            '<b>Ohne Umpolen:</b> Vergleich die Zeile ‚misstraut‘ in Schritt 3 und Schritt 4. Wer steht jeweils darin?',
            '<b>Gegenprobe:</b> Zeigt der Vergleich aus Schritt 3 in dieselbe Richtung wie Aufgabe 2? Und wie viele der Misstrauenden würden trotzdem wählen?',
          ],
          verwechslung: 'R schreibt Kommazahlen mit Punkt: 51.7% heißt 51,7 %.' })] },
      { id: 'a4-5', art: 'bild', titel: 'Im Bild: pe05 umgepolt', baustein: 'UmpolenPe05',
        mehr: [denk('Was zeigt das Bild?', { grund: 'k4-umpolen',
          kurz: 'Das Bild erscheint, wenn in Schritt 5 alle Fragen richtig sind. Es zeigt an fünf Befragten als Beispiel, wie <code>rules = "rev"</code> die Codes von <code>pe05</code> dreht und die Wertelabels mitwandern.',
          denken: [
            'Folge jedem Wert: Welcher Code wird zu welchem, und welches Wertelabel nimmt er mit?',
            'Schau auf die Klammer unter <code>pe05_um</code>: Welche Codes heißen jetzt Misstrauen, wie bei <code>pe01</code>?',
            'Vergleich mit deiner Regel aus Schritt 3.',
          ],
          verwechslung: 'Ein fehlender Wert bekommt beim Umpolen keinen Code. Er bleibt leer.' })] },
    ],
    probier: { idee: 'Eine dritte Aussage mit fünf Ausprägungen: pa35', code: T.frei_a4.code },
    ohneGrafik: 'Alle Zahlen stehen in den Ausgaben der Schritte 2 bis 4. Das Bild in Schritt 6 hat eine Textfassung.' },

  { id: 'u5', n: 9, uebung: true, titel: 'Wie viele Befragte braucht es?', grund: 'gu5',
    frage: 'Ab welcher Gruppengröße wäre ein Unterschied wie deiner aus Aufgabe 2 signifikant?',
    ziel: 'du weißt, warum kleine Gruppen wackelige Prozent liefern und warum ein Bericht immer die Fallzahl jeder Gruppe nennt.',
    schritte: [
      { id: 'u5-z', art: 'bild', titel: 'Zum Anfassen: Wie viele Befragte braucht es?', baustein: 'AnfassenGruppengroesse', haken: 'Alle Teile erledigt',
        text: 'In <a href="#a5">Aufgabe 3</a> hast du gesehen: Bei wenigen Befragten schafft der Zufall allein auch große Abstände. Hier schiebst du die Gruppengröße und suchst die kleinste, bei der der Abstand deiner Tabelle aus Aufgabe 2 nicht mehr zum Zufall passt. Die Übung zeigt dein Ergebnis aus Aufgabe 2 und öffnet sich, sobald in Aufgabe 1 und 2 alle Fragen richtig sind.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'ku5-n',
          kurz: 'Die Kurve zeigt, wie weit der Abstand der beiden Anteile in Prozentpunkten in einer Welt ohne Zusammenhang allein durch Zufall streut, für zwei gleich große Gruppen. Die gefüllten Ränder sind die seltensten 5 von 100. Liegt ein Unterschied dort, ist er ⟪signifikant|signifikanzniveau⟫.',
          denken: [
            'Schieb den Regler ganz nach links und ganz nach rechts: Was passiert mit der Breite der Kurve?',
            'Achte auf den rechten gefüllten Rand: Beginnt er links oder rechts der grünen Linie?',
            'Such die kleinste Gruppengröße, bei der die Linie im gefüllten Rand liegt.',
          ],
          verwechslung: 'Die Kurve wird mit mehr Befragten schmaler, die Befragten selbst streuen aber nicht weniger. Schmaler wird nur, wie stark das Ergebnis von Umfrage zu Umfrage wackelt.' })] },
    ] },
];

/* ---------- Weiter, wenn du magst (aus den Probier-Werkstätten des Atlas) ---------- */
const FREI = {
  a1: [
    { stufe: 'Erweitern', text: 'In der Tabelle fehlen alle ohne gültige Angabe bei einer der beiden Fragen; bei nichtwahl fallen 1.262 Befragte heraus, darunter 603 mit „weiß nicht“. Antworten die übrigen auf pe01 anders als alle zusammen?', tipp: 'Bilde <code>nichtwahl</code> wie in der Vorlage aus Schritt 3, dann <code>drop_na(nichtwahl) %&gt;% frequency(pe01)</code> (<code>drop_na()</code> kennst du aus Sitzung 4). Vergleiche die Spalte Valid % mit <code>allbus %&gt;% frequency(pe01)</code>.' },
    { stufe: 'Abwandeln', text: 'Tausch die Reihenfolge in crosstab(): erst nichtwahl, dann misstrauen. Was steht jetzt in den Zeilen, und ändern sich die Anzahlen?', tipp: 'Die erste Variable kommt in die Zeilen, die zweite in die Spalten. Die Zellen zählen dieselben Menschen, nur an anderer Stelle.' },
    { stufe: 'Eigene Frage', text: 'Misstrauen Befragte im Osten häufiger als im Westen? Lies zuerst nur die Anzahlen.', tipp: 'Bilde <code>misstrauen</code> wie in der Vorlage aus Schritt 3, dann <code>crosstab(eastwest, misstrauen, percentages = "none")</code>. Wie viele Befragte stehen im Westen, wie viele im Osten? Was heißt das für einen Vergleich der Anzahlen?' },
  ],
  a2: [
    { stufe: 'Erweitern', text: 'Misstrauen Befragte im Osten häufiger als im Westen?', tipp: 'Bilde <code>misstrauen</code> wie in Aufgabe 1, dann <code>crosstab(eastwest, misstrauen, percentages = "row")</code>. Wer ist hier 100 %?' },
    { stufe: 'Abwandeln', text: 'Tausch die Reihenfolge: crosstab(nichtwahl, misstrauen, …). Bei welcher Einstellung steht jetzt die 87 %?', tipp: 'Die erste Variable kommt in die Zeilen. Tauschst du sie, tauschen auch Zeilen- und Spaltenprozente ihre Namen.' },
  ],
  a3: [
    { stufe: 'Erweitern', text: 'Wie sieht die Tabelle als ⟪Balkendiagramm⟫ aus? Balken auf 100 % zeigen genau die Zeilenprozente.', tipp: 'Bilde <code>misstrauen</code> und <code>nichtwahl</code> wie in der Vorlage aus Schritt 2 und häng dann an: <code>drop_na(misstrauen, nichtwahl) %&gt;% to_label(misstrauen, nichtwahl) %&gt;% ggplot(aes(x = misstrauen, fill = nichtwahl)) + geom_bar(position = "fill")</code>. <code>drop_na()</code>, <code>to_label()</code> und <code>position = "fill"</code> kennst du aus Sitzung 4.' },
  ],
  a5: [
    { stufe: 'Erweitern', text: 'Wie viele Nichtwählende hätte man ohne Zusammenhang in jeder Zelle erwartet? Vergleich mit Teil 1 in Schritt 1.', tipp: 'Häng an die Vorlage aus Schritt 2 noch <code>%&gt;% summary()</code> an. Unter <code>Expected Frequencies</code> stehen die ⟪erwarteten Häufigkeiten|erwartete-haeufigkeit⟫, darüber unter <code>Observed Frequencies</code> die gezählten.' },
    { stufe: 'Eigene Frage', text: 'Misstrauen Befragte im Osten häufiger als im Westen, und ist der Unterschied signifikant?', tipp: 'Bilde <code>misstrauen</code> wie in Aufgabe 1, dann <code>chi_square(eastwest, misstrauen)</code>. Lies p und V und sag in einem Satz, was beide heißen.' },
  ],
  u1: [
    { stufe: 'Abwandeln', text: 'Prüf deine Festlegung aus Schritt 1 selbst. Wie sieht der Vergleich aus Aufgabe 2 mit der engeren Regel aus, bei der nur ‚stimme voll zu‘ zählt?', tipp: 'Setz in der Vorlage aus Aufgabe 2, Schritt 2, die Regel für <code>misstrauen</code> auf <code>1=1</code> und <code>2:4=0</code> und lies wieder die Spalte ‚würde nicht wählen‘. Jede Umkodierung ist eine Entscheidung, die du im Bericht nennst.' },
  ],
  a4: [
    { stufe: 'Erweitern', text: 'Eine dritte Aussage, „Politiker vertreten nur die Interessen der Reichen“ (pa35), hat fünf Ausprägungen mit „teils/teils“ in der Mitte. Wohin gehört „teils/teils“, und ändert das etwas?', tipp: '<code>misstrauen_pa35 = rec(pa35, rules = "1:2=1 [misstraut]; 3:5=0 [misstraut nicht]; else=NA")</code> zählt teils/teils als „misstraut nicht“. Probier auch <code>1:3=1</code> und <code>4:5=0</code>.' },
    { stufe: 'Abwandeln', text: 'Pol die Wirtschaftslage (ep01) um und prüf, welches Wort danach bei Code 1 steht.', tipp: '<code>mutate(ep01_um = rec(ep01, rules = "rev")) %&gt;% frequency(ep01_um)</code>. Bei fünf Ausprägungen gilt: neuer Code = 6 − alter Code.' },
  ],
};

return { TASKS, FREI };
};
