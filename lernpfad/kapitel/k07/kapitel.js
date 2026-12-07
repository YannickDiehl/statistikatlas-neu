/* Kapitel 7 „Mittelwerte vergleichen“: Aufgaben und Zusatzinfos für die Lernpfad-Engine. „Verfahren zuerst“ (25.11.2026):
   A1 Mittelwerte zweier Gruppen vergleichen (ohne Test), A2 der t-Test vollständig mit Deutung und Bericht, A3 signifikant oder groß (Zusatz),
   A4 ANOVA und Tukey, A5 Korrelationsmatrix (Zusatz). Die bisherigen Aufgaben 1 bis 4 sind jetzt 2 bis 5 (A1 ohne den Gruppenvergleich).
   „Zum Anfassen“ (25.11.2026): A1 Schritt 2 (kleines Beispiel) und A2 Schritt 2 (echte Aggregate bis zum Konfidenzintervall) aus
   bausteine.tsx. Spätere Schritte knüpfen ausdrücklich daran an (Pfeil, Band, Standardfehler).
   Durchgang 2 (25.11.2026, anfassen.tsx): A2 Schritt 6 „das Ergebnis in einem Satz berichten“ (Satzbaukasten, offen nach den Fragen von A2),
   A3 Schritt 2 „signifikant oder groß?“ (konstruiert, zwei Regler), A4 Schritt 2 „zwischen den Gruppen gegen innerhalb“ (F-Labor als Aufgabe).
   Kern und Übungen (26.11.2026, docs/entwicklung/spezifikationen/2026-11-26-lernpfad-kern-uebungen-design.md): Im Reiter „Aufgaben“ stehen nur
   A1 und A2 (Kern der Sitzung). Der Bericht-Baukasten (Schritt a2-b) ist jetzt Übung 1 (u1); A3, A4, A5 sind Übung 2 bis 4 (uebung: true).
   Ids bleiben, damit der Fortschritt erhalten bleibt; im Text heißen sie „Übung 2“ usw.
   Kursplan (26.11.2026, docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md, §4): Der Kern frischt Mittelwert (Sitzung 3), Band
   (Sitzung 4), Punkte-Achse, Welt ohne Zusammenhang und p-Wert (Sitzung 5) nur auf und baut Standardfehler, t-Wert und
   Konfidenzintervall neu. A1 Schritt 2 hat drei Teile (Mittelwerte, Unterschied, in Bändern messen), A2 Schritt 2 vier (Stichproben,
   Standardfehler, t-Wert mit der Nullhypothese, Intervall). Der Lesen-Schritt a1-2 geht in den Fragen-Schritt a1-3 auf.
   „Wer passt wohin?“ ist jetzt Übung 5 (u5), „Wann fällt die 0 hinein?“ Übung 6 (u6). Nachbesserung: a2-p entfällt (A2-Schritte rücken um eins),
   im Kern von A1 nur die Fragen aus KERN_FRAGEN (a1d bleibt für die Atlas-Seite).
   Wird nach daten.js geladen; die Engine ruft window.KAPITEL(hilfen) einmal auf.
   Aufgaben-Abgleich (28.11.2026, .superpowers/sdd/aufgaben-abgleich/k07-k09-bericht.md): Übung 5 hat wieder den Teil „Über Kreuz“ mit den
   echten Anteilen (bis zum Kursplan Aufgabe 2, Teil 2), als Teil 2 nach „Wer passt wohin?“.
   Funktionen im Kern (27.11.2026, .superpowers/sdd/funktionen/auftrag.md): A2 Schritt 2 hat die Vorlage a2_alter_lp (pearson_cor() für
   Vertrauen und Alter), A2 Schritt 3 die Vorlage a2_anova_lp (derselbe Vergleich als oneway_anova() mit tukey_test()); beide nur im Lernpfad
   (TEMPLATES_LERNPFAD in content.ts). Übung 3 und 4 nennen die Funktionen jetzt „aus Aufgabe 2“.
   Übung 7 (29.11.2026, Prototyp docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/prototyp/k07-streuung.html, Variante A):
   „Das Band von Hand“ (u7, bandvonhand.tsx) am Ende der Übungen, damit sich keine Nummer verschiebt; ohne Sperre, ohne Journal. Dazu im Kern
   vier Sätze: a1-1 (Rechnung der SD in Übung 7), „?“-Fenster von a2-1 (Freiheitsgrade, kurz gesagt), in bausteine.tsx A1 Teil 3 (z-Wert)
   und A2 Teil 4 (die 1,97 hängt an den Freiheitsgraden; seit 30.11.2026 im Lehrbuch-Kasten von A2 Teil 3).
   Band in Aufgabe 1 (29.11.2026, .superpowers/sdd/s7-band-in-a1/auftrag.md, vom Dozenten gebilligt): Teil 1 bis 3 von Übung 7 stehen jetzt
   im Kern, als Teil 3 bis 5 von a1-z (verdeckte Person und Freiheitsgrade, Varianz, Standardabweichung); a1-z hat sechs Teile, der alte
   Teil 3 (in Bändern messen) ist Teil 6. a1-1 und das „?“-Fenster von a2-1 verweisen auf Aufgabe 1, Teil 3 bis 5. Übung 7 (u7, Id und
   Nummer bleiben) heißt „Die Zahl hinter t“ und behält nur den bisherigen Teil 4 (df zweier Gruppen, Tabelle, Welch).
   Aufgabe 2 neu (30.11.2026, Prototyp docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/prototyp/k07-a2-v3.html, vom Dozenten
   freigegeben; Auftrag .superpowers/sdd/s7-a2-einbau/auftrag.md): a2-z hat drei Teile (die Umfrage in Gedanken wiederholen und das Band um
   zwei von drei Mittelwerte legen, lila Stücke von je einem Standardfehler an den Unterschied legen, Standardfehler zu jeder Seite für das
   Intervall), Baustein in signal.tsx. „Signal durch Rauschen“, „Rauschen“ und „grauer Balken“ sind aus den Texten des Lernpfads verschwunden
   (nur der Bildtext zur Formel TFormula der Atlas-Seite sagt, dass sie die beiden so nennt): Der Standardfehler ist das lila Stück, t der
   Unterschied in Standardfehlern gemessen. Fragen und Hilfe aus content.ts (Atlas-Wortlaut)
   bekommen dafür im Lernpfad den Wortlaut von BILDSPRACHE.
   Konzept A (30.11.2026, Prototyp prototyp/k07-a2-konzept-a.html, vom Dozenten freigegeben; Auftrag .superpowers/sdd/s7-a2-konzept-a/
   einbau-auftrag.md): a2-z „Ein Pfeil wird ein Punkt“. Teil 1 wiederholt die Umfrage und legt das Band um zwei von drei Unterschiede
   (der Standardfehler des Unterschieds, keine Standardfehler je Gruppe, keine Tabelle „Zwei typische Abstände“), Teil 2 misst 0,66 in
   lila Stücken, danach rutschen die Punkte auf die 0 und die t-Verteilung blendet ein (keine Glocke mehr), Teil 3 legt das Intervall.
   Texte von a2-z, a2-1 und a2-2 nach den Vorschlägen des Prototyps.
   Vorlagen, Fragen und Frage-IDs kommen aus src/chapter/s07/content.ts. */
'use strict';
window.KAPITEL = ({ D, T, esc, warum, probier, denk }) => {
// Vorlagen nur im Lernpfad (A2: Alter und Vertrauen, derselbe Vergleich als ANOVA); T ist D.TEMPLATES.
Object.assign(T, D.TEMPLATES_LERNPFAD);

/* ---------- Abbildungen auf das Format der Engine ---------- */

/* Die Fragetexte verweisen auf Karten der alten Grundlagen („Karte 1c“) und auf alte Schrittnummern („Schritt 1“).
   Hier heißen die Karten nach ihrem Titel, und „Erst festlegen“ ist Schritt 1: Die Schritte rücken um eins nach,
   in Aufgabe 1 bis 4 wegen des Schritts „Zum Anfassen“ um zwei (VERSATZ unten). */
const KARTE = {
  '1b': 'Der t-Wert: Unterschied durch Standardfehler',
  '1c': 'p-Wert und Konfidenzintervall in Worten',
  '1d': 'Wie groß ist der Unterschied? Die Effektstärke',
  '2c': 'Welch oder Student? Zwei Zeilen in der Ausgabe',
  '3b': 'Zwischen den Gruppen gegen innerhalb der Gruppen: F',
};
const umschreiben = (s, plus = 1) => (typeof s !== 'string' ? s : s
  .replace(/Karte (\d[a-d])/g, (_, k) => `Karte „${KARTE[k]}“ in Verstehen`)
  .replace('Lies Marke ④ in Grundlage 4.', 'Lies in Verstehen zu Übung 4 Marke ④ der Korrelationsmatrix.')
  .replace('(das sind die 6 % aus Grundlage 3)', '(das sind die 6 % aus dem Beispiel in Verstehen)')
  .replace(/Schritt (\d)/g, (_, n) => `Schritt ${Number(n) + plus}`));
/* In Aufgabe 1, 3 und 4 steht nach „Erst festlegen“ noch der Schritt „Zum Anfassen“: Dort rücken die alten Nummern um zwei nach.
   Aufgabe 2 hat seit dem Kursplan keine Festlegung mehr (a2-p entfällt), dort rücken sie um eins. */
const VERSATZ = { a1: 2, a2: 1, a3: 2, a4: 2 };
/* Rückbezüge auf die Schritte „Zum Anfassen“, nur im Lernpfad (die Atlas-Seite hat diese Schritte nicht). Sie stehen hinter dem
   Hinweis nach einer falschen Antwort und nennen einen Weg, keine Lösung. Schrittnummern sind schon die der Seite. */
const ANFASSEN_HINWEIS = {
  a1c: 'Im Bild aus Schritt 2: Ist der Pfeil länger oder kürzer als ein halbes Band?',
  a2a: 'SE Diff. ist der Standardfehler des Unterschieds, das lila Stück aus Schritt 1, Teil 2 und 3, nur für rund 1.700 statt 100 Befragte je Gruppe.',
  a3b: 'Wo läge diese Lage im Bild aus Schritt 2?',
  a2d: 'Denk an die zwei Maßstäbe für deinen Pfeil: t zählt Standardfehler, Hedges\' g zählt Standardabweichungen, also halbe Bänder wie beim Messen in Aufgabe 1, Schritt 2.',
};
/* Zusatz zur Rückmeldung nach der richtigen Antwort, nur im Lernpfad (die Atlas-Seite hat keine Übung 6). */
const RICHTIG_ZUSATZ = {
  a2c: 'Das probierst du in Übung 6 aus.',
};
/* Endprüfung (27.11.2026, fallstricke 11 und 14): Kein Stamm, keine Option und keine Rückmeldung nennt die Antwort einer anderen Frage
   (a1b und a1c verrieten, welche Gruppe höher liegt, a3b das g aus a3a, a4e mit den Vorzeichen der Tukey-Unterschiede die Lage der Großstadt).
   Nur der Wortlaut im Lernpfad; die Atlas-Seite behält ihre Texte. Geprüft in src/chapter/s07/content.test.ts. */
const LECKFREI = {
  a1b: [['Um wie viele Punkte liegt die Gruppe mit Abitur im Mittel höher?', 'Um wie viele Punkte liegen die beiden Gruppen im Mittel auseinander?'],
    ['Zieh den Mittelwert ohne Abitur vom Mittelwert mit Abitur ab', 'Zieh den kleineren Mittelwert vom größeren ab']],
  a1c: [['Alle mit Abitur vertrauen dem Bundestag mehr als alle ohne Abitur.', 'Alle in der einen Gruppe vertrauen dem Bundestag mehr als alle in der anderen.'],
    ['Viele ohne Abitur vertrauen dem Bundestag mehr als viele mit Abitur.', 'Viele aus der Gruppe mit dem kleineren Mittelwert vertrauen dem Bundestag mehr als viele aus der anderen.']],
  a2b: [['dass die zweite Gruppe (mit Abitur) höher liegt', 'dass die zweite Gruppe höher liegt']],
  a2c: [['zugunsten der Gruppe mit Abitur', 'zugunsten der Gruppe mit dem höheren Mittelwert'], ['Der Unterschied ist zu 95 % genau −0,660.', 'Der Unterschied ist zu 95 % genau so groß wie Mean Diff.']],
  a3b: [['die ⟪Effektstärke⟫ g = −0,18 ist vernachlässigbar', 'die ⟪Effektstärke⟫ g ist vernachlässigbar']],
  a4e: [[' (−0,600)', ''], [' (−0,668)', '']],
};
/* Bildsprache seit Aufgabe 2 neu (30.11.2026): Rückmeldung und Hilfe aus content.ts (Atlas-Wortlaut) nennen den Standardfehler „Rauschen“
   und den Unterschied „Signal“. Im Lernpfad ist er das lila Stück aus Schritt 1. Nur der Wortlaut im Lernpfad; die Atlas-Seite behält ihre Texte. */
const BILDSPRACHE = [
  ['Im Bild ist er das „Rauschen“, mit dem der t-Test den Unterschied vergleicht.', 'Im Bild aus Schritt 1 ist der Standardfehler das lila Stück, mit dem du den Unterschied gemessen hast.'],
  ['Er fragt, ob das Signal, der Unterschied, deutlich größer ist als das Rauschen, sein Standardfehler.', 'Er fragt, ob der Unterschied deutlich größer ist als sein Standardfehler, das lila Stück aus Schritt 1.'],
];
const bildsprache = t => (typeof t === 'string' ? BILDSPRACHE.reduce((s, [x, y]) => s.split(x).join(y), t) : t);
D.HINTS.a2 = D.HINTS.a2.map(bildsprache);
const leckfrei = (id, t) => (typeof t === 'string' ? (LECKFREI[id] || []).reduce((s, [x, y]) => s.split(x).join(y), t) : t);
const fragen = k => D.QUESTIONS[k].map(q => {
  const u = t => leckfrei(q.id, bildsprache(umschreiben(t, VERSATZ[k] ?? 1)));
  const neu = { ...q, label: u(q.label), right: [u(q.right), RICHTIG_ZUSATZ[q.id]].filter(Boolean).join(' '), hint: [u(q.hint), ANFASSEN_HINWEIS[q.id]].filter(Boolean).join(' '), help: u(q.help) };
  if (q.options) neu.options = q.options.map(o => ({ ...o, label: leckfrei(q.id, o.label) }));
  if (q.wrongByOption) neu.wrongByOption = Object.fromEntries(Object.entries(q.wrongByOption).map(([o, t]) => [o, u(t)]));
  return neu;
});

/* „Erst festlegen“ mit Vergleich je gewählter Möglichkeit (ersetzt TipCompare). Gleiche ID wie in PREDICTIONS.
   Die Engine schreibt „Deine Festlegung: …“ davor; darum fällt der Vorspann „Dein Tipp: …“ der compare-Texte weg. */
const vorhersage = (k, eigen = {}) => {
  const p = D.PREDICTIONS[k];
  return { id: p.id, prompt: p.prompt, options: p.options,
    vergleich: Object.fromEntries(p.options.map(o => [o, eigen[o] || p.compare[o].replace(/^Dein Tipp: [^.]*\. /, '')])) };
};

/* ---------- Aufgaben ---------- */
const TASKS = [
  { id: 'a1', n: 1, titel: 'Wer vertraut dem Bundestag mehr?', pflicht: true, grund: 'g1',
    frage: 'Vertrauen Menschen mit Abitur dem Bundestag im Mittel mehr als Menschen ohne Abitur?',
    ziel: 'du hast die Mittelwerte zweier Gruppen verglichen, den Unterschied in Punkten der Skala eingeordnet, ihn an der Streuung in den Gruppen gemessen (in Standardabweichungen, dem Band aus Sitzung 4) und einen ersten Eindruck festgehalten.',
    info: 'Der ALLBUS fragt: <em>„Wie viel Vertrauen haben Sie in den Bundestag?“</em> (<code>pt03</code>, 1 = gar kein Vertrauen bis 7 = großes Vertrauen). Als „mit Abitur“ zählt, wer die Fachhochschulreife oder die allgemeine Hochschulreife hat (<code>educ</code> 4 oder 5). Als „ohne Abitur“ zählt, wer keinen Abschluss, einen Haupt- oder Volksschulabschluss oder die Mittlere Reife hat (<code>educ</code> 1 bis 3). Ob sich zwei Gruppen unterscheiden, zeigt zuerst ihr ⟪Mittelwert⟫: Wie viel Vertrauen haben die Befragten der Gruppe im Durchschnitt?',
    infoMehr: [warum('Warum antworten nur gut 3.500?', 'Gestellt wurde die Frage nur etwa zwei Dritteln der Befragten: 1.596 haben sie nicht bekommen, im ⟪Datensatz⟫ steht bei ihnen „⟪TNZ: SPLIT|tnz⟫“. Wer noch zur Schule geht oder einen anderen Abschluss hat, fällt aus dem Vergleich heraus.', 'k1-gruppen')],
    schritte: [
      { id: 'a1-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: vorhersage('a1'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k1-gruppen',
          kurz: 'Du sagst vorher, welche Gruppe dem Bundestag im Mittel mehr vertraut. Es zählt nicht, ob du richtig liegst: Deine Festlegung ist der Vergleichspunkt, an dem du später merkst, ob dich das Ergebnis überrascht.',
          denken: [
            'Was wird verglichen? Der <b>⟪Mittelwert⟫</b> des Vertrauens in den Bundestag (<code>pt03</code>, 1 = gar kein Vertrauen bis 7 = großes Vertrauen) in jeder Gruppe, nicht das Vertrauen einzelner Personen.',
            'Wer gehört wohin? „Mit Abitur“ heißt Fachhochschulreife oder allgemeine Hochschulreife; „ohne Abitur“ heißt kein Abschluss, Haupt- oder Volksschulabschluss oder Mittlere Reife.',
            'Überleg, was für einen Unterschied im Vertrauen spricht und was dagegen. Auch „beide etwa gleich“ ist eine mögliche Festlegung.',
            'Wähl eine Antwort. Sind in Schritt 4 alle Fragen richtig, steht deine Festlegung neben dem Ergebnis.',
          ],
          verwechslung: 'Verglichen werden Mittelwerte von Gruppen, nicht einzelne Personen: Auch in der Gruppe, die im Mittel höher liegt, gibt es Menschen mit wenig Vertrauen.' })] },
      { id: 'a1-z', art: 'bild', titel: 'Zum Anfassen: zwei Gruppen im Mittel vergleichen', baustein: 'AnfassenBeispiel', haken: 'Alle Teile erledigt',
        text: 'Bevor du die echten Befragten liest, baust du den Vergleich an einem Beispiel mit zwei kleinen Gruppen selbst, in sechs Teilen. Du setzt die Mittelwerte wie bei der Wippe aus Sitzung 3 und zeichnest den Unterschied ein. Dann baust du das Band aus Sitzung 4 für eine der Gruppen von Hand: aus den ⟪Abweichungen|abweichung⟫ über die ⟪Varianz⟫ zur ⟪Standardabweichung⟫. Zuletzt misst du den Unterschied an den Bändern. Jede Aufgabe prüfst du mit <b>Prüfen</b>; danach erklärt ein Satz, was du gebaut hast. Zum Schluss siehst du dasselbe als Bild aus dem Lehrbuch.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k1-abstand',
          kurz: 'Du baust einen Mittelwertvergleich an zwei kleinen Gruppen selbst auf. Du siehst die Antworten als Punkte und setzt die ⟪Mittelwerte⟫; dann zeichnest du ihren Unterschied ein. Für eine Gruppe rechnest du das Band von Hand: Die ⟪Abweichungen|abweichung⟫ vom Mittelwert werden quadriert, auf die ⟪Freiheitsgrade⟫ verteilt (das ergibt die ⟪Varianz⟫), und die Seite dieses Durchschnittsquadrats ist die ⟪Standardabweichung⟫. Daneben legst du den Unterschied. Zum Schluss wird daraus das Bild aus dem Lehrbuch: zwei Glockenkurven, also ⟪Normalverteilungen|normalverteilung⟫, ein Modell der beiden Gruppen. Das Beispiel verrät nichts über die echten Gruppen.',
          denken: [
            '<b>Teil 1:</b> Schau dir die Punkte jeder Gruppe an: Wo häufen sie sich? Schätz jeden Mittelwert als Schwerpunkt: An welcher Stelle wäre die Wippe im Gleichgewicht?',
            '<b>Teil 2:</b> Zeichne den Unterschied von Strich zu Strich und frag dich: In welcher Einheit misst du ihn?',
            '<b>Teil 3:</b> Zähl die Pfeile nach oben und nach unten getrennt zusammen. Was muss die verdeckte Person ausgleichen?',
            '<b>Teil 4:</b> Tipp jede Person an. Wer genau auf dem Mittelwert liegt, hat kein Quadrat. Welche Zahl in der Tabelle zählt alle Kästchen zusammen?',
            '<b>Teil 5:</b> Eine Fläche ist Seite mal Seite. Schieb den Regler, bis die Fläche der aus Teil 4 entspricht.',
            '<b>Teil 6:</b> Leg den Pfeil ans Band: Reicht er bis zum Rand des Bands, weniger weit oder weiter?',
          ],
          verwechslung: 'Das Band zeigt eine Standardabweichung um den Mittelwert. Es ist kein Bereich, in dem alle Antworten liegen: Bei Verteilungen mit einem Gipfel, die nicht stark schief sind, liegt etwa ein Drittel außerhalb. Und die Varianz ist nicht das Band: Sie misst dieselbe Streuung in Punkten zum Quadrat, das Band ist ihre Seite.' })] },
      { id: 'a1-1', art: 'code', titel: 'Die beiden Gruppen im Mittel', wk: ['a1_mittel'], bekannt: 'filter() und describe() aus Sitzung 2 und 3',
        text: 'Die Gruppen sind vorbereitet: Die Vorlage rechnet zweimal dasselbe, oben nur für die Befragten ohne Abitur (<code>educ</code> 1 bis 3), unten nur für die mit Abitur (<code>educ</code> 4 und 5). <code>filter()</code> wählt die Gruppe aus, <code>describe()</code> beschreibt das Vertrauen in den Bundestag in dieser Gruppe, ⟪gewichtet|gewichte⟫. Hol die Vorlage mit <b>→ Journal</b> in dein Lernjournal und führe sie dort aus. Lies in beiden Ausgaben die Spalten Mean, SD und N. Mean ist der rote Strich aus Schritt 2, SD die halbe Breite des Bands. Wie R sie aus den Abweichungen ausrechnet, hast du in Schritt 2, Teil 3 bis 5 von Hand nachgebaut: Varianz durch n − 1, dann die Wurzel.',
        mehr: [
          denk('Was zeigt die Vorlage?', { grund: 'k1-mittel',
            kurz: 'Du beschreibst jede Gruppe für sich. Mean ist der <b>⟪Mittelwert⟫</b> der Gruppe, SD die <b>⟪Standardabweichung⟫</b>, die halbe Breite des Bands aus Sitzung 4: wie weit die Befragten typischerweise vom Mittelwert entfernt liegen. N ist die ⟪Fallzahl⟫.',
            denken: [
              'Lies die Kommentarzeilen: Welcher Block gehört zu welcher Gruppe, und welche Codes von <code>educ</code> wählt <code>filter()</code> jeweils aus?',
              'Such in jeder Ausgabe die Spalte Mean. Das ist der Mittelwert auf der Skala von 1 bis 7.',
              'Lies daneben SD und N: Wie stark streuen die Antworten, und wie viele Befragte gehen ein?',
              'Halte die Zahlen fest. In Schritt 4 legst du die beiden Gruppen nebeneinander und beantwortest die Fragen.',
            ],
            verwechslung: 'N ist hier gewichtet: R zählt jede Person mit ihrem Gewicht. Missing zählt, wer in der Gruppe keine gültige Antwort auf <code>pt03</code> hat, etwa weil die Frage nicht gestellt wurde.' }),
          warum('Lieber in RStudio?', 'Dann führst du dort vorher den Startblock aus (Pakete laden, ALLBUS einlesen). Danach kopierst du die Vorlage mit <b>Kopieren</b> in dein ⟪Skript⟫.<pre>' + esc(T.start.code) + '</pre>', 'r1'),
        ] },
      { id: 'a1-3', art: 'fragen', titel: 'Wie weit liegen die Gruppen auseinander?', fragen: fragen('a1').filter(q => D.KERN_FRAGEN.a1.includes(q.id)),
        text: 'Leg die beiden Ausgaben nebeneinander und zeichne in Gedanken das Bild aus Schritt 2: zwei rote Striche, den Pfeil, die Bänder. Wie lang ist der Pfeil hier im Vergleich zu einem halben Band? Die Fragen gehen deinen Vergleich durch: welche Gruppe höher liegt, um wie viel und wie das zur Streuung passt.',
        mehr: [denk('Wo lese ich das ab?', { grund: 'k1-eindruck',
          kurz: 'Die ersten zwei Fragen beantwortest du mit der Spalte Mean, die dritte mit der Spalte SD.',
          denken: [
            '<b>Welche Gruppe höher:</b> Spalte Mean; die erste Ausgabe gehört zu ohne, die zweite zu mit Abitur.',
            '<b>Um wie viele Punkte:</b> größerer minus kleinerer Mittelwert, als Zahl ohne Minus.',
            '<b>Unterschied und Streuung:</b> Leg den Unterschied neben die SD beider Gruppen, wie den Pfeil neben das Band in Schritt 2.',
          ],
          verwechslung: 'Ein höherer Mittelwert heißt nicht, dass jede Person der Gruppe mehr vertraut. R schreibt Kommazahlen mit Punkt: <code>4.5</code> heißt 4,5.' }),
          warum('Was ist eine Stichprobe?', 'Eine ⟪Stichprobe⟫ ist eine Auswahl aus der ⟪Grundgesamtheit⟫, hier aus allen Erwachsenen in Deutschland. In Sitzung 5 hast du gesehen, dass jede Stichprobe ein etwas anderes Ergebnis zeigt. Was das für einen Unterschied zwischen zwei Gruppen heißt, zeigt eine Simulation in Verstehen.', 'k1a')] },
    ],
    probier: { idee: 'Unterscheiden sich die Gruppen auch beim Vertrauen in die Polizei (pt14)?', code: T.frei_a1.code },
    ohneGrafik: 'Alle Antworten stehen in der Textausgabe von <code>describe()</code>; diese Aufgabe braucht keine Grafik.' },

  { id: 'a2', n: 2, titel: 'Mehr als Zufall?', pflicht: true, grund: 'g2',
    frage: 'Geht der Unterschied im Vertrauen in den Bundestag zwischen Menschen mit und ohne Abitur über den Zufall hinaus, und wie groß ist er?',
    ziel: 'du hast selbst gesehen, wie stark dein Unterschied von Umfrage zu Umfrage wackelt (der ⟪Standardfehler⟫), deinen Unterschied in Standardfehlern gemessen (der t-Wert), das ⟪Konfidenzintervall⟫ selbst um dein Ergebnis gelegt und kannst mit einem ⟪t-Test⟫ sagen, ob der Unterschied über den Zufall hinausgeht (t, p, Konfidenzintervall) und wie groß er ist (Hedges\' g).',
    info: 'Du rechnest den Vergleich aus <a href="#a1">Aufgabe 1</a> noch einmal, jetzt als Test: dieselbe Frage (<code>pt03</code>), dieselben Gruppen. Für den Test braucht R beide Gruppen in <b>einer</b> ⟪Variable⟫. Darum bildet die Vorlage sie mit <code>rec()</code> aus <code>educ</code> (kennst du aus Sitzung 5).',
    schritte: [
      { id: 'a2-z', art: 'bild', titel: 'Zum Anfassen: Standardfehler, t-Wert und Konfidenzintervall', baustein: 'AnfassenSignal', haken: 'Alle Teile erledigt',
        text: 'Bevor R den Test rechnet, baust du ihn mit den Zahlen aus Aufgabe 1 selbst, in drei Teilen. Du wiederholst die Umfrage in Gedanken und siehst, wie stark dein Unterschied dabei wackelt: Das ist der ⟪Standardfehler⟫. Dann misst du deinen Unterschied in Standardfehlern, das ist der ⟪t-Wert|t-test⟫. Zum Schluss legst du das ⟪Konfidenzintervall⟫ um dein Ergebnis. Weil die Teile die Ergebnisse von Aufgabe 1 zeigen, öffnen sie sich, sobald dort alle Fragen richtig sind.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k1b',
          kurz: 'Ein ⟪t-Test⟫ misst den Unterschied der Mittelwerte in <b>⟪Standardfehlern|standardfehler⟫</b>: So weit liegt das Ergebnis einer Umfrage typischerweise neben dem wahren Unterschied. Hier baust du das an einer gedachten Umfrage mit 100 Befragten je Gruppe auf. Ein Bild trägt alle drei Teile: die Achse für den Unterschied.',
          denken: [
            'Wiederhol die Umfrage wie das Stichprobenziehen in Sitzung 5: Oben zeigt der Pfeil den Unterschied der beiden Mittelwerte, unten wird er ein Punkt. Das Band um zwei von drei Punkten legst du wie das Band um die Personen aus Sitzung 4.',
            'Vergleich bei der ⟪Standardabweichung⟫ und beim Standardfehler, was gemessen wird: einzelne Personen oder der Unterschied ganzer Umfragen?',
            'Ein lila Stück ist ein Standardfehler, eine Seite deines Bands. Wie oft passt es in deinen orangen Balken? Diese Zahl ist t. Die gestrichelte 0 ist die Welt ohne Unterschied, die ⟪Nullhypothese⟫ aus Sitzung 5.',
            'Für das Intervall: Wie weit reichte in Teil 2 der grüne Bereich, in dem ohne Unterschied etwa 95 von 100 Ergebnisse landen? So weit gehst du um dein Ergebnis zu jeder Seite.',
          ],
          verwechslung: 'Die Standardabweichung beschreibt, wie weit einzelne Antworten auseinanderliegen. Der Standardfehler des Unterschieds beschreibt, wie stark dein Unterschied von Umfrage zu Umfrage wackelt. Er ist viel kleiner und wird mit mehr Befragten noch kleiner.' })] },
      { id: 'a2-1', art: 'code', titel: 'Der t-Test in einer Zeile', wk: ['a2_kurz', 'a2_alter_lp'], neu: true,
        text: `In Schritt 1 hast du t selbst gebaut: deinen Unterschied, gemessen in ⟪Standardfehlern|standardfehler⟫. Jetzt rechnet R den ⟪t-Test⟫ für die echte Stichprobe. Sie hat rund 1.700 Befragte je Gruppe. Darum wackelt der Unterschied weniger, und t wird viel größer als dein t aus Schritt 1. Die Vorlage bildet dafür mit <code>rec()</code> die Variable <code>abitur</code>. Hol sie mit <b>→ Journal</b> in dein Lernjournal und führe sie einmal aus, wie sie ist: Sie vergleicht das Alter. Zur Kontrolle: <code>${esc(D.A2_SHORT.age)}</code>. Mit Abitur sind die Befragten im Mittel jünger. Tausch dann im Journal die markierte Stelle <code>age</code> gegen <code>pt03</code> und führe den Block noch einmal aus. Lies die Zeile, die mit <code>t(</code> beginnt.`
          + '<br>Ob das Alter selbst mit dem Vertrauen zusammenhängt, rechnet die zweite Vorlage mit <code>pearson_cor()</code>: ⟪Pearsons r⟫ für Vertrauen und Alter. Führ sie aus und lies r. Was das heißt, besprecht ihr im Plenum.',
        mehr: [
          denk('Was macht die Vorlage?', { grund: 'k1-vorlage',
            kurz: 'Die Vorlage macht zwei Dinge nacheinander. <code>rec()</code> ⟪rekodiert|rekodieren⟫ <code>educ</code> in die Variable <code>abitur</code> mit zwei Gruppen; sie ist hier die ⟪unabhängige Variable⟫. <code>t_test()</code> vergleicht dann die Mittelwerte der beiden Gruppen. Sie rechnet zuerst mit dem Alter, zur Kontrolle; erst danach tauschst du <code>age</code> gegen <code>pt03</code>.',
            denken: [
              'Lies die Regel in <code>rec()</code>: Welche ⟪Codes⟫ von <code>educ</code> werden zu 0 „ohne Abitur“, welche zu 1 „mit Abitur“, und was wird zu <code>NA</code>, also zum ⟪fehlenden Wert⟫? Vergleich mit den beiden <code>filter()</code>-Zeilen aus Aufgabe 1.',
              'Lies <code>t_test()</code> von links nach rechts: zuerst die ⟪abhängige Variable⟫, deren Mittelwerte verglichen werden, nach <code>group =</code> die Gruppen, dann das ⟪Gewicht⟫.',
              'Führ den Block einmal so aus und vergleich die Zeile mit der Kontrollausgabe im Text. Stimmt sie, tausch im Journal die gelbe Stelle und führ den Block noch einmal aus.',
              'Lies die Zeile, die mit <code>t(</code> beginnt, von links nach rechts: ⟪Freiheitsgrade⟫ (df), t, p, g und N. Die Freiheitsgrade in Klammern sind, kurz gesagt, wie viele Abweichungen noch frei sind, wenn die Mittelwerte der beiden Gruppen feststehen, wie bei der verdeckten Person in Aufgabe 1, Teil 3; bei zwei Gruppen etwa die Zahl der Befragten minus 2. R rechnet immer erste minus zweite Gruppe: Was sagt dir dann das Vorzeichen von t?',
              'Die Vorlage zum Alter: Lies r wie in Sitzung 6 (Vorzeichen für die Richtung, Betrag für die Stärke) und die Sterne getrennt davon.',
            ],
            bild: 'TFormula', bildtext: 'Dasselbe wie in Schritt 1 mit einem anderen Beispiel, den Arbeitsstunden von Männern und Frauen: Der t-Wert teilt den Unterschied der Mittelwerte durch seinen ⟪Standardfehler⟫; die Formel nennt die beiden auch Signal und Rauschen.',
            verwechslung: 'Die Zeile <code>t(…) = …</code> ist nur die Kurzfassung. Mittelwerte und Konfidenzintervall stehen dort nicht; die holt erst <code>summary()</code> in Schritt 3.' }),
          warum('Was heißen t, p und g?', '<b>t</b> kennst du aus Schritt 1: wie oft der Standardfehler, das lila Stück, in deinen Unterschied passt. <b>p</b> kennst du aus Sitzung 5: wie oft ein mindestens so großer Unterschied vorkäme, wenn es in der ⟪Grundgesamtheit⟫ keinen gäbe, die ⟪Nullhypothese⟫ also stimmt. <b>g</b> (Hedges\' g) sagt, wie groß der Unterschied ist, gemessen in Standardabweichungen.', 'k1b'),
        ] },
      { id: 'a2-2', art: 'code', titel: 'Unterschied, Intervall und Effektstärke', wk: ['a2_tabelle', 'a2_anova_lp'],
        text: 'Vorlage 2 hängt <code>summary()</code> an und zeigt die ganze Tabelle. Hol sie mit <b>→ Journal</b> ins Lernjournal und führe sie dort aus. Lies zuerst die Gruppen: dieselben Mittelwerte wie in Aufgabe 1. Dann die Zeile „Equal variances not assumed“. Dort ist Mean Diff. dein Unterschied, der orange Balken aus Schritt 1, und SE Diff. sein ⟪Standardfehler⟫, das lila Stück. Mit rund 1.700 statt 100 Befragten je Gruppe ist es viel kürzer. Dazu kommen t, p und das ⟪Konfidenzintervall⟫. Ist die Tabelle für das Journal zu breit, setzt R sie darunter in einem zweiten Block mit denselben Zeilennamen fort. Zuletzt die Effektstärke.'
          + '<br>Vorlage 3 rechnet denselben Vergleich als ⟪Varianzanalyse|anova⟫ mit <code>oneway_anova()</code> und vergleicht danach mit <code>tukey_test()</code> Paar für Paar. Beides ist für mehr als zwei Gruppen gedacht (mehr dazu in Übung 3). Führ sie aus. Bei zwei Gruppen kommt sie zum selben Schluss wie der t-Test.',
        mehr: [
          denk('Wie lese ich die Tabelle?', { grund: 'k1-tabelle',
            kurz: 'Mit <code>summary()</code> zeigt R statt einer Zeile die ganze Tabelle in drei Teilen: die Gruppen, den Test und die Effektstärke. Du liest sie in dieser Reihenfolge und beim Test nur die Zeile „Equal variances not assumed“. Das ist der <b>⟪Welch-Test⟫</b>, eine Form des t-Tests. „Variances“ sind ⟪Varianzen|varianz⟫, das Quadrat der Standardabweichung. Kurz gesagt: auch ein Maß dafür, wie stark die Antworten streuen.',
            denken: [
              '<b>Weighted Group Statistics:</b> Welche Gruppe steht oben, welche unten? Lies je Gruppe N und Mean und vergleich mit Aufgabe 1.',
              '<b>Weighted Independent Samples Test:</b> Such die Zeile „Equal variances not assumed“. Im Journal steht sie zweimal: oben mit t, p und dem Unterschied der Mittelwerte (Mean Diff.), im Block darunter mit SE Diff. und dem 95-%-Konfidenzintervall (95% CI Lower bis Upper).',
              '<b>Effect Sizes:</b> Von den drei Maßen brauchst du nur Hedges\' g.',
              'Vergleich t, p und g mit deiner Kurzfassung aus Schritt 2: Die Kurzfassung zeigt genau die Welch-Zeile.',
              '<b>Vorlage 3:</b> In der Zeile <code>F(1, …) = …</code> stehen F und p, darunter zählt Tukey die verglichenen Paare. Nimm t aus Schritt 2 mal sich selbst und vergleich mit F.',
            ],
            verwechslung: 'Ein Minus vor t und Mean Diff. ist kein Fehler. Es heißt nur: Die zweite Gruppe liegt höher. R schreibt Kommazahlen mit Punkt: <code>-0.123</code> heißt −0,123.' }),
          warum('Warum die Welch-Zeile?', 'Beide Zeilen testen dasselbe; sie rechnen nur den ⟪Standardfehler⟫ verschieden aus. Welch nimmt jede Gruppe mit ihrer eigenen ⟪Streuung⟫. Er braucht keine gleich starke Streuung in beiden Gruppen, also keine ⟪Varianzhomogenität⟫. Der Standardfehler des Unterschieds in Schritt 1 ist schon so gerechnet: jede Gruppe mit ihrer eigenen Streuung.', 'k2c'),
        ] },
      { id: 'a2-3', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen('a2'),
        text: 'Die Fragen gehen die Ausgabe in der Reihenfolge eines Berichts durch: Wie stark schwankt der Unterschied (Standardfehler), geht er über den Zufall hinaus, wo liegt er plausibel, wie groß ist er? Sind alle richtig, öffnen sich im Reiter Übungsaufgaben <a href="#u1">Übung 1</a> (ein Satz wie in einem Bericht) und <a href="#u6">Übung 6</a> (wann die 0 ins Intervall fällt, mit der echten Stichprobe).',
        mehr: [
          denk('Wo lese ich das ab?', { grund: 'k1-ergebnis',
            kurz: 'Die Fragen gehen die Ausgabe aus Schritt 3 in der Reihenfolge eines Berichts durch. Jede Antwort hat einen festen Ort in der Tabelle. Bei den Fragen zur Deutung hilft dir, was t, p, das Konfidenzintervall und g jeweils messen.',
            denken: [
              '<b>Standardfehler:</b> Spalte SE Diff. in der Zeile „Equal variances not assumed“. Frag dich, was er misst: die Streuung der einzelnen Befragten oder die Schwankung des Unterschieds von Stichprobe zu Stichprobe? SE Diff. ist das Wackeln des Unterschieds, das lila Stück aus Schritt 1.',
              '<b>t und p:</b> Frag dich, was t durch was teilt und unter welcher Annahme p gerechnet wird: Denk an die Welt ohne Unterschied in Schritt 1, Teil 2. Beides steht in Verstehen bei „Der t-Wert“ und „p-Wert und Konfidenzintervall“.',
              '<b>Konfidenzintervall:</b> Frag dich, wofür das Intervall einen Bereich angibt, und ob die 0 darin liegt.',
              '<b>Hedges\' g:</b> unter „Effect Sizes“. Es misst deinen Pfeil nicht in Standardfehlern wie t, sondern in Standardabweichungen, dem halben Band aus Aufgabe 1. Lass ein Vorzeichen weg und vergleich den Betrag mit 0,2, 0,5 und 0,8.',
            ],
            bild: 'EffectRuler', bildtext: 'Die Grenzen 0,2, 0,5 und 0,8 mit zwei anderen Beispielen: Lebenszufriedenheit (0,005) und Arbeitsstunden (0,85) von Männern und Frauen.',
            verwechslung: 'Mean Diff. ist ein Unterschied in Punkten der Skala, Hedges\' g eine Zahl ohne Einheit, gemessen in Standardabweichungen. Für die Größe fragst du g.' }),
          warum('Was gehört in einen Bericht-Satz?', 'Die Mittelwerte beider Gruppen, der Unterschied mit Einheit und Intervall, der Test mit p, die Effektstärke, dazu Quelle, ⟪Fallzahl⟫ und „gewichtet“. In Übung 1 baust du so einen Satz; ein Muster mit den Arbeitsstunden steht im Überblick von Verstehen.', 'kue2'),
        ] },
    ],
    probier: { idee: 'Gilt der Unterschied auch beim Vertrauen in die Polizei (pt14)?', code: T.frei_a2.code },
    plenum: 'In Aufgabe 1 überlappten die beiden Gruppen stark. Wie passt das zu eurem Testergebnis? Denkt an die Standardabweichung der Antworten (Aufgabe 1) und den Standardfehler deines Unterschieds (Schritt 1): Was beschreibt was? Ist der Unterschied, den ihr gefunden habt, auf einer Skala von 1 bis 7 politisch bedeutsam? Und erklärt das Abitur den Unterschied, oder könnte eine ⟪Drittvariable⟫ dahinterstecken (etwa das Alter: Schaut auf Schritt 2, die Ausgabe vor dem Tausch und die Vorlage zum Alter)?',
    ohneGrafik: 'Alle Antworten stehen in der Textausgabe von <code>summary()</code>; diese Aufgabe braucht keine Grafik.' },

  { id: 'u1', n: 6, uebung: true, titel: 'Das Ergebnis in einem Satz berichten', grund: 'gu1',
    frage: 'Wie hältst du das Ergebnis aus Aufgabe 2 so fest, dass andere es nachprüfen können?',
    ziel: 'du hast aus deinen Antworten zu Aufgabe 2 einen Satz wie in einem Bericht gebaut und typische Fehler darin erkannt.',
    schritte: [
      { id: 'a2-b', art: 'bild', titel: 'Zum Anfassen: das Ergebnis in einem Satz berichten', baustein: 'AnfassenBericht', haken: 'Alle Teile erledigt',
        text: 'Du fasst dein Ergebnis aus <a href="#a2">Aufgabe 2</a> in einem Satz zusammen, wie in einem Bericht. Der Satz hat drei Lücken: Unterschied mit Intervall, Test und Größe. Für jede Lücke wählst du einen Baustein und prüfst ihn; unter den Bausteinen stecken typische Fehler. Weil die Bausteine die Antworten aus Aufgabe 2 enthalten, öffnet sich der Baukasten, sobald dort in <a href="#a2-3">Schritt 4</a> alle Fragen richtig sind.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'ku1-luecken',
          kurz: 'Ein Bericht-Satz hält ein Testergebnis so fest, dass andere es nachprüfen können. Mittelwerte und Quelle stehen schon da; die drei Lücken füllst du aus deiner Ausgabe von Aufgabe 2, Schritt 3. Bei jedem Baustein fragst du: Stimmt die Zahl, und stimmt, was der Satz über sie sagt?',
          denken: [
            'Lies jeden Baustein ganz. Oft stimmt die Zahl, aber die Deutung nicht.',
            '<b>Unterschied:</b> In welcher Einheit steht er, und passt das ⟪Konfidenzintervall⟫ zur Richtung des Satzes?',
            '<b>Test und Größe:</b> Was sagt p, was sagt Hedges\' g? Und was kann ein Test nicht zeigen?',
          ],
          verwechslung: 'Ein Bericht-Satz trennt drei Fragen: ob ein Unterschied über den Zufall hinausgeht, wie groß er ist und warum es ihn gibt. Die dritte beantwortet kein Test.' })] },
    ],
    plenum: 'Welcher Fehlbaustein hat dich verführt, und warum? Bring deinen Satz mit.' },

  { id: 'a3', n: 3, uebung: true, titel: 'Macht Abitur zufriedener?', grund: 'g3',
    frage: 'Wie groß ist der Unterschied in der Lebenszufriedenheit zwischen Menschen mit und ohne Abitur, und hängt die Antwort davon ab, wen man fragt?',
    ziel: 'du kannst prüfen, ob ein signifikanter Unterschied auch groß ist, und erklären, wann die Welch-Zeile ein breiteres Intervall zeigt.',
    info: 'Du vergleichst die Lebenszufriedenheit (<code>ls01</code>, 0 bis 10) zwischen ohne und mit Abitur, einmal bei allen Befragten und einmal nur bei den unter 30-Jährigen. Die Gruppen bildest du wie in <a href="#a2">Aufgabe 2</a>.',
    schritte: [
      { id: 'a3-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: vorhersage('a3'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k2-frage',
          kurz: 'Du sagst vorher, bei wem der Unterschied in der Lebenszufriedenheit zwischen ohne und mit Abitur größer ist: bei allen Befragten oder bei den unter 30-Jährigen. Es zählt nicht, ob du richtig liegst; deine Festlegung ist dein Vergleichspunkt.',
          denken: [
            '„Größer“ meint den Unterschied der Mittelwerte in Punkten der Skala von 0 bis 10, die Spalte Mean Diff.',
            'Überleg, was das Abitur mit der Lebenszufriedenheit zu tun haben könnte, und ob das in jungen Jahren anders sein könnte als über alle Altersgruppen hinweg.',
            'Bedenk: Bei den unter 30-Jährigen gehen viel weniger Befragte ein. Das macht die Rechnung unsicherer: Der ⟪Standardfehler⟫ wird größer: Er ist die Standardabweichung geteilt durch die Wurzel aus der Zahl der Befragten, wie im Lehrbuch-Kasten von Aufgabe 2, Schritt 1, Teil 1. Es sagt aber noch nichts darüber, wie groß der Unterschied ist.',
            'Wähl eine Antwort. Sind in Schritt 5 alle Fragen richtig, steht deine Festlegung neben dem Ergebnis.',
          ],
          verwechslung: '„Signifikant“, „groß“ und „größer als bei anderen“ sind drei verschiedene Aussagen: p sagt das Erste, die Effektstärke das Zweite, der Vergleich zweier Rechnungen das Dritte.' })] },
      { id: 'a3-z', art: 'bild', titel: 'Zum Anfassen: signifikant oder groß?', baustein: 'AnfassenGroesse', haken: 'Alle Teile erledigt',
        text: 'Bevor du die Lebenszufriedenheit testest, trennst du an einem Beispiel zwei Fragen: Geht ein Unterschied über den Zufall hinaus, und wie groß ist er? Mit zwei Reglern stellst du die ⟪Effektstärke|effektgroesse⟫ und die Zahl der Befragten ein. Oben misst du den Unterschied an der Streuung der Befragten wie mit den Bändern in Aufgabe 1, unten am ⟪Standardfehler⟫, den lila Stücken, wie in Aufgabe 2. Jede Lage prüfst du mit <b>Prüfen</b>.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k2a',
          kurz: 'Ein Unterschied lässt sich an zwei Maßstäben messen. Die <b>⟪Effektstärke|effektgroesse⟫</b> d misst ihn in Standardabweichungen, an der Streuung der Befragten. t misst ihn in ⟪Standardfehlern|standardfehler⟫, den lila Stücken. Du stellst beides ein und suchst Lagen, in denen die zwei Maßstäbe Verschiedenes sagen.',
          denken: [
            'Schieb jeden Regler einmal allein: Was bewegt sich im oberen Bild, was im unteren?',
            'Lies d an der ⟪Faustregel nach Cohen|faustregel-cohen⟫ mit den Grenzen 0,2, 0,5 und 0,8. Lies p an der Grenze 0,05.',
            'Frag dich bei jeder Lage: Was macht den Standardfehler, das lila Stück, breit oder schmal?',
          ],
          verwechslung: 'Das Beispiel nennt d, deine Ausgabe Hedges\' g. Beide messen den Unterschied in Standardabweichungen; g korrigiert bei kleinen Gruppen etwas nach unten.' })] },
      { id: 'a3-1', art: 'code', titel: 'Alle Befragten', wk: ['a3_alle'],
        text: 'Hol die Vorlage ins Journal und führe sie dort aus. Lies den Unterschied (Mean Diff.), p und Hedges\' g.',
        mehr: [denk('Signifikant oder groß?', { grund: 'k2a',
          kurz: 'Du rechnest den t-Test für die Lebenszufriedenheit (<code>ls01</code>, 0 bis 10) mit allen Befragten und liest die drei Zahlen aus Schritt 2 ab: <b>Mean Diff.</b> in Punkten, <b>p</b> und <b>Hedges\' g</b>.',
          denken: [
            'Lies Mean Diff. und p in der Zeile „Equal variances not assumed“, g unter „Effect Sizes“.',
            'Beurteil p und g getrennt, wie in Schritt 2, Teil 1 und 3.',
            'Schau auf N in der Gruppentabelle: Wie viele Befragte gehen ein (die ⟪Fallzahl⟫), und was heißt das für den ⟪Standardfehler⟫?',
          ],
          verwechslung: 'Hedges\' g in der Ausgabe misst wie d in Schritt 2: den Unterschied in Standardabweichungen.' })] },
      { id: 'a3-2', art: 'code', titel: 'Nur die unter 30-Jährigen', wk: ['a3_jung'], bekannt: 'filter() aus Sitzung 2',
        text: 'Die Vorlage hat eine Zeile mehr: <code>filter(age &lt; 30)</code>. Führe sie im Journal aus und vergleiche die beiden Zeilen „Equal variances assumed“ und „not assumed“: Wo ist das Intervall breiter?',
        mehr: [
          denk('Zwei Zeilen, zwei Intervalle?', { grund: 'k2c',
            kurz: '<code>filter(age &lt; 30)</code> behält nur die unter 30-Jährigen, bevor gerechnet wird. Danach vergleichst du die zwei Zeilen des Tests: „Equal variances assumed“ (<b>Student</b>) nimmt eine gemeinsame Streuung für beide Gruppen an, „not assumed“ (<b>Welch</b>) nimmt jede Gruppe mit ihrer eigenen Streuung und Größe. Das ist die Rechnung, die du in Aufgabe 2 als lila Stück gesehen hast, als ⟪Standardfehler⟫ des Unterschieds.',
            denken: [
              'Lies in beiden Zeilen SE Diff. und das 95-%-⟪Konfidenzintervall⟫ (Lower bis Upper): Wo ist das Intervall breiter?',
              'Schau dann oben in die Gruppentabelle: Wie viele Befragte (N) hat jede Gruppe, und wie stark streut sie (⟪Standardabweichung⟫, Std. Deviation)?',
              'Frag dich: Welche Zeile rechnet die Streuung jeder Gruppe für sich ein, und welche verlässt sich auf eine gemeinsame?',
              'Prüf auch, ob in jeder Gruppe noch genug Befragte sind (Faustregel: etwa 30 je Gruppe).',
            ],
            bild: 'WelchFormula', bildtext: 'Ein anderes Beispiel: Gruppe A hat 400 Befragte mit Standardabweichung 1, Gruppe B 40 Befragte mit Standardabweichung 3; B liegt im Mittel 0,8 Punkte höher.',
            verwechslung: '„Equal variances not assumed“ heißt nicht, dass die Streuungen ungleich <b>sind</b>. Es heißt nur, dass der Test es nicht <b>voraussetzt</b>.',
            zusatz: '<code>filter(age &lt; 30)</code> heißt „jünger als 30“; wer genau 30 ist, fällt heraus.' }),
          warum('Passt der t-Test bei so wenigen Befragten?', 'Als Faustregel reichen etwa 30 Befragte je Gruppe. Gleiche Streuung braucht nur der klassische Test, der Welch-Test kommt ohne aus.', 'k2b'),
        ] },
      { id: 'a3-3', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen('a3'),
        mehr: [denk('Wo lese ich das ab?', { grund: 'k2-ergebnis',
          kurz: 'Die ersten zwei Fragen gehören zu Schritt 3 (alle Befragten), die letzten zwei zu Schritt 4 (unter 30). Leg dir beide Ausgaben nebeneinander.',
          denken: [
            '<b>Hedges\' g bei allen:</b> Ausgabe von Schritt 3, „Effect Sizes“, mit Vorzeichen, so wie R es druckt.',
            '<b>Signifikant oder groß:</b> Beurteil p und g getrennt, wie in Schritt 2, Teil 1 und 3.',
            '<b>Unterschied unter 30:</b> Ausgabe von Schritt 4, Spalte Mean Diff., mit Vorzeichen, so wie R sie druckt.',
            '<b>Warum ein Intervall breiter ist:</b> Vergleich oben N und Std. Deviation der beiden Gruppen und überleg, welche Zeile diese Unterschiede einrechnet.',
          ],
          verwechslung: 'R schreibt Kommazahlen mit Punkt: <code>-0.123</code> heißt −0,123.' })] },
    ],
    probier: { idee: 'Wie sieht es bei den Befragten ab 65 aus?', code: T.frei_a3.code },
    ohneGrafik: 'Alle Antworten stehen in der Textausgabe von <code>summary()</code>; diese Aufgabe braucht keine Grafik.' },

  { id: 'a4', n: 4, uebung: true, titel: 'Links, rechts und der Wohnort', grund: 'g4',
    frage: 'Stehen Menschen in der Großstadt politisch weiter links als in Kleinstadt und Dorf?',
    ziel: 'du kannst sagen, ob sich die Wohnorte in der Links-rechts-Einstufung unterscheiden (F, p), wie stark (η²) und welche Wohnorte genau (Tukey), und warum ein großer Unterschied in einer kleinen Gruppe nicht signifikant sein kann.',
    info: 'Der ALLBUS fragt: <em>„Viele Leute verwenden die Begriffe links und rechts … Wo würden Sie sich einordnen?“</em> (<code>pa01</code>, 1 = links bis 10 = rechts). Den Wohnort beschreiben die Befragten selbst (<code>gs01</code>): Großstadt, Vorort einer Großstadt, Mittel- oder Kleinstadt, ländliches Dorf, Einzelgehöft auf dem Land. Fünf Gruppen, also eine Varianzanalyse (⟪ANOVA|anova⟫). Ihr Name kommt von der ⟪Varianz⟫, dem Quadrat der Standardabweichung (aus Aufgabe 1, Teil 4). Kurz gesagt: Auch die Varianz misst, wie stark die Antworten streuen.',
    schritte: [
      { id: 'a4-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: vorhersage('a4'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k3-frage',
          kurz: 'Du sagst vorher, an welchem Wohnort die Befragten im Mittel am weitesten links stehen. Es zählt nicht, ob du richtig liegst; deine Festlegung ist dein Vergleichspunkt für später.',
          denken: [
            'Lies die Skala: <code>pa01</code> geht von 1 = links bis 10 = rechts. „Weiter links“ heißt also ein kleinerer Mittelwert.',
            'Geh die fünf Wohnorte durch: Großstadt, Vorort einer Großstadt, Mittel- oder Kleinstadt, ländliches Dorf, Einzelgehöft. Den Wohnort beschreiben die Befragten selbst.',
            'Überleg, was du über politische Einstellungen in Stadt und Land weißt, und wähl einen Wohnort.',
            'Sind in Schritt 5 alle Fragen richtig, steht deine Festlegung neben dem Ergebnis.',
          ],
          verwechslung: 'Ein Unterschied in den Mittelwerten ist noch kein Befund: Ob sich die Wohnorte über den Zufall hinaus unterscheiden, sagt erst die ANOVA in Schritt 3.' })] },
      { id: 'a4-z', art: 'bild', titel: 'Zum Anfassen: zwischen den Gruppen gegen innerhalb', baustein: 'AnfassenF', haken: 'Alle Teile erledigt',
        text: 'Bevor R die fünf Wohnorte vergleicht, baust du die Idee der ⟪ANOVA|anova⟫ an drei kleinen Gruppen selbst. Mit zwei Schaltern stellst du den Abstand zwischen den Gruppen und die ⟪Streuung⟫ in ihnen ein. Das Bild zeigt F als Verhältnis, so wie t in Aufgabe 2. Jede Lage prüfst du mit <b>Prüfen</b>.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k3b',
          kurz: 'Die <b>⟪ANOVA|anova⟫</b> vergleicht, wie weit die Gruppenmittelwerte auseinanderliegen, mit der ⟪Streuung⟫ der Befragten in ihren Gruppen. Dieses Verhältnis heißt F. Du stellst an drei kleinen Gruppen ein, wovon F abhängt; das Beispiel verrät nichts über die Wohnorte.',
          denken: [
            'Schau zuerst ins Bild: Welche Pfeile zeigen den Abstand zwischen den Gruppen, welche Bänder die Streuung in ihnen?',
            'Ändere einen Schalter nach dem anderen und beobachte, was mit F passiert.',
            'Denk an t aus Aufgabe 2: Was steht dort oben im Bruch, was unten? Wo findest du beides hier wieder?',
            'Leg dich vor jedem Prüfen fest und begründe deine Wahl mit dem Bild.',
          ],
          verwechslung: 'Die Streuung innerhalb der Gruppen ist nicht der ⟪Standardfehler⟫: Sie beschreibt Befragte und wird mit mehr Befragten nicht kleiner.' })] },
      { id: 'a4-1', art: 'code', titel: 'Unterscheiden sich die Wohnorte?', wk: ['a4_anova'], neu: true, bekannt: 'oneway_anova() aus Aufgabe 2',
        text: '<code>oneway_anova()</code> kennst du aus Aufgabe 2, Schritt 3, dort mit nur zwei Gruppen. Hol die Vorlage ins Journal und führe sie dort aus, wie sie ist: Sie rechnet das Alter nach ⟪Erhebungsweg⟫, das Beispiel aus Verstehen. Du solltest F = 160.989 wiederfinden. Tausch dann <b>im Journal</b> <code>age</code> gegen <code>pa01</code> und <code>mode</code> gegen <code>gs01</code> und führe den Block noch einmal aus.',
        mehr: [
          denk('Wie lese ich die Ausgabe der ANOVA?', { grund: 'k3-vorlage',
            kurz: 'Die <b>⟪einfaktorielle Varianzanalyse (ANOVA)|anova⟫</b> vergleicht die Mittelwerte von drei oder mehr Gruppen mit einem einzigen Test. „Einfaktoriell“ heißt: Eine einzige unabhängige Variable bildet die Gruppen, hier der Wohnort. Die Vorlage startet mit dem Beispiel aus Verstehen, dem Alter nach Erhebungsweg; erst wenn das läuft, tauschst du die zwei gelben Stellen.',
            denken: [
              'Führ die Vorlage aus, wie sie ist, und such F = 160.989. Dann weißt du, dass alles läuft.',
              'Tausch im Journal <code>age</code> gegen <code>pa01</code> und <code>mode</code> gegen <code>gs01</code> und führ den Block noch einmal aus. Steht danach noch 160.989 da, ist ein Tausch nicht angekommen.',
              'Lies die neue Ausgabe von oben nach unten: die Gruppen mit N, Mean und Std. Deviation, dann F und p in der Zeile „Between Groups“, darunter die Welch-Zeile, ganz unten Eta Squared (η²) unter „Effect Sizes“.',
              'Wie in Schritt 2 ist F ein Verhältnis: Was steht hier oben, was unten? Und bei η²: Bezieht sich die Zahl auf Personen oder auf die Unterschiede in den Antworten?',
            ],
            bild: 'FFormula', bildtext: 'Das Beispiel aus der Vorlage, Alter nach Erhebungsweg (gewichtet): So entsteht F, und daneben η².',
            verwechslung: '„ANOVA signifikant“ heißt nicht „alle Gruppen unterscheiden sich“. Es reicht, dass sich eine Gruppe von einer anderen unterscheidet; welche, sagt erst Tukey in Schritt 4.' }),
          warum('Warum nicht zehn t-Tests?', 'Jeder Test hat ein Risiko von 5 % für einen ⟪Fehler 1. Art⟫, einen Fehlalarm. Bei fünf Wohnorten gibt es zehn Paare, und die Chance auf mindestens einen Fehlalarm steigt auf etwa 40 %. Das heißt ⟪Alpha-Fehler-Kumulierung⟫. Die ANOVA prüft mit einem einzigen Test, ob sich irgendwelche Gruppen unterscheiden.', 'k3a'),
        ] },
      { id: 'a4-2', art: 'code', titel: 'Welche Wohnorte genau?', wk: ['a4_tukey'], neu: true, bekannt: 'tukey_test() aus Aufgabe 2',
        text: 'Die zweite Vorlage hängt <code>tukey_test()</code> direkt hinter die ANOVA und <code>summary()</code> ans Ende. Sie ist fertig. Hol sie mit <b>→ Journal</b> ins Lernjournal und führe sie dort aus. Ohne <code>summary()</code> würde die Kurzfassung nur zählen, wie viele Paare signifikant sind; mit <code>summary()</code> siehst du alle zehn.',
        mehr: [denk('Was zeigt die Tukey-Tabelle?', { grund: 'k3c',
          kurz: 'Die ANOVA sagt nur, ob sich irgendwelche Wohnorte unterscheiden. Der <b>⟪Tukey-Test⟫</b> vergleicht danach alle Paare und rechnet ein, dass es mehrere Vergleiche sind: Seine ⟪p-Werte⟫ sind für die Zahl der Vergleiche korrigiert.',
          denken: [
            'Lies die Kette: <code>tukey_test()</code> arbeitet mit dem Ergebnis der ANOVA weiter, <code>summary()</code> steht am Ende.',
            'Jede Zeile ist ein Paar: erste minus zweite Gruppe. Lies je Paar Mean Difference, Std. Error, p-value und das ⟪Konfidenzintervall⟫ (Lower CI bis Upper CI). Im Journal stehen p-value und Intervall in einem zweiten Block darunter.',
            'Frag dich je Zeile: Liegt p unter 0,05? Enthält das Intervall die 0? Beides muss zusammenpassen.',
          ],
          bild: 'MeansCI', bildtext: 'Das Beispiel Alter nach Erhebungsweg: die Mittelwerte der drei Erhebungswege mit ihren 95-%-Intervallen (gewichtet; die Achse beginnt bei 40). Das sind Intervalle der Mittelwerte, nicht der Unterschiede in der Tukey-Tabelle.',
          verwechslung: 'Steht <code>summary()</code> vor <code>tukey_test()</code>, meldet R einen Fehler: <code>tukey_test()</code> braucht das Ergebnis der ANOVA, <code>summary()</code> gehört ans Ende.' })] },
      { id: 'a4-3', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen('a4'),
        text: 'Die Fragen gehen erst darauf ein, wo die Befragten stehen, dann ob sich die Wohnorte unterscheiden (F), wie stark (η²), welche Paare (Tukey) und warum ein Paar trotz großem Unterschied offen bleibt. Wenn du fertig bist und Zeit hast: Schreib im Journal einen Satz, was man über Stadt und Land sagen darf und was nicht.',
        mehr: [denk('Wo lese ich das ab?', { grund: 'k3-ergebnis',
          kurz: 'Die Fragen folgen den Ausgaben von oben nach unten: erst die Mittelwerte, dann F, η² und die Paare aus Tukey. Zum Schluss geht es um ein Paar, das trotz großem Unterschied nicht signifikant ist.',
          denken: [
            '<b>Am weitesten links:</b> „Weighted Descriptive Statistics“, Spalte Mean. Denk an die Richtung der Skala: 1 = links.',
            '<b>F:</b> „Weighted ANOVA Results“, Zeile „Between Groups“, Spalte F. <b>η²:</b> unter „Effect Sizes“, Spalte Eta Squared; frag dich, wovon es ein Anteil ist.',
            '<b>Signifikante Paare:</b> In der Tukey-Tabelle aus Schritt 4 die Zeilen mit p-value unter .05 zählen.',
            '<b>Das Paar, das offen bleibt:</b> Schau auf N dieser Gruppe in der Gruppentabelle und auf Std. Error in ihrer Tukey-Zeile. Was hängt am Standardfehler, und wie breit wird dadurch das Intervall? Denk an den Lehrbuch-Kasten in Aufgabe 2, Schritt 1, Teil 1: Der Standardfehler ist die Standardabweichung geteilt durch die Wurzel aus der Zahl der Befragten. Wie lang wird er bei wenigen Befragten?',
          ],
          verwechslung: 'R schreibt Kommazahlen mit Punkt: <code>12.345</code> heißt 12,345.' })] },
    ],
    probier: { idee: 'Sind Verheiratete zufriedener mit ihrem Leben als Ledige, Geschiedene oder Verwitwete?', code: T.frei_a4.code },
    plenum: 'Bring deinen Satz über Stadt und Land mit. Schreib eine Schlagzeile, die stimmt, und eine, die zu weit geht. Woran liegt der Unterschied: am Wohnort selbst oder an einer Drittvariable, weil an den Wohnorten verschiedene Menschen wohnen (jünger oder älter, mit oder ohne Abitur)?',
    ohneGrafik: 'Alle Antworten stehen in der Textausgabe von <code>summary()</code>; diese Aufgabe braucht keine Grafik. Die Ausgabe mit Marken in Verstehen ist nur eine Lesehilfe.' },

  { id: 'a5', n: 5, uebung: true, titel: 'Vertrauen in Institutionen', grund: 'g5',
    frage: 'Hängt das Vertrauen in verschiedene Institutionen zusammen, und spielt das Alter dabei eine Rolle?',
    ziel: 'du kannst eine Korrelationsmatrix lesen: das stärkste Paar finden, signifikante von nicht signifikanten Paaren unterscheiden und erklären, warum die Fallzahlen je Paar verschieden sind.',
    info: 'Vier Vertrauensfragen (1 = gar kein Vertrauen bis 7 = großes Vertrauen): Bundestag (<code>pt03</code>), Bundesregierung (<code>pt12</code>), Polizei (<code>pt14</code>), Hochschulen und Universitäten (<code>pt11</code>). Dazu das Alter (<code>age</code>).',
    schritte: [
      { id: 'a5-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: vorhersage('a5', {
        'Bundestag und Bundesregierung': 'Stimmt: r = 0,79.',
        'Bundestag und Polizei': 'Bundestag und Polizei hängen mit r = 0,46 zusammen. Am stärksten hängen Bundestag und Bundesregierung zusammen: r = 0,79.',
        'Polizei und Hochschulen': 'Polizei und Hochschulen hängen mit r = 0,44 zusammen. Am stärksten hängen Bundestag und Bundesregierung zusammen: r = 0,79.',
      }),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k4-frage',
          kurz: 'Du sagst vorher, welche zwei Institutionen im Vertrauen am stärksten zusammenhängen. Es zählt nicht, ob du richtig liegst; deine Festlegung ist dein Vergleichspunkt für die Matrix.',
          denken: [
            '„Hängen zusammen“ heißt: Wer der einen Institution mehr vertraut, vertraut der anderen eher auch mehr (oder, bei negativem r, eher weniger). Diesen ⟪Zusammenhang⟫ misst ⟪Pearsons r⟫.',
            'Überleg für jedes der drei Paare, was dafür und was dagegen spricht, dass Menschen beiden ähnlich viel vertrauen.',
            'Wähl ein Paar. Sind in Schritt 3 alle Fragen richtig, steht deine Festlegung neben dem Ergebnis.',
          ],
          verwechslung: 'Für die Stärke zählt der Betrag von r; das Vorzeichen sagt nur die Richtung.' })] },
      { id: 'a5-1', art: 'code', titel: 'Welche Paare hängen zusammen?', wk: ['a5_matrix'], bekannt: 'pearson_cor() aus Sitzung 6 und Aufgabe 2',
        text: 'Hol die Vorlage ins Journal und führe sie dort aus. Lies zuerst die „Correlation Matrix“, dann die „Sample Size Matrix“.',
        mehr: [denk('Wie lese ich die Matrix?', { grund: 'k4a',
          kurz: 'Eine <b>⟪Korrelationsmatrix⟫</b> zeigt die Korrelation jedes Paars aus mehreren Variablen in einer Tabelle. Die Vorlage gibt <code>pearson_cor()</code> fünf Variablen und das Gewicht; <code>summary()</code> holt die ganze Ausgabe.',
          denken: [
            'Such zuerst die Diagonale: Was steht dort, und warum?',
            'Die Matrix ist gespiegelt. Entscheide dich für eine Hälfte und lies nur sie, ohne die Diagonale.',
            'Lies in jeder Zelle die Zahl (Stärke und Richtung) und die Sterne (signifikant) getrennt.',
            'Schau dann in die „Sample Size Matrix“: Sie zeigt, wie viele Befragte in jedes Paar eingehen.',
          ],
          verwechslung: 'Ein Minus heißt nicht „schlecht“ oder „kein Zusammenhang“. Es sagt nur die Richtung: Steigt die eine Zahl, sinkt die andere.' })] },
      { id: 'a5-2', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen('a5'),
        mehr: [denk('Wo lese ich das ab?', { grund: 'k4-ergebnis',
          kurz: 'Alle Antworten stehen in der Ausgabe aus Schritt 2. Zwei Fragen wollen Zahlen, zwei wollen wissen, was die Zahlen bedeuten.',
          denken: [
            '<b>r eines Paars:</b> die Zelle in der Zeile der einen und der Spalte der anderen Variable, ohne Sterne gelesen.',
            '<b>Wie viele Paare signifikant:</b> in einer Hälfte der Matrix die Zellen mit Sternen zählen, ohne die Diagonale.',
            '<b>Kleines r mit Sternen:</b> Frag dich, was die Sterne sagen und was die Zahl. Denk an den Regler in Aufgabe 2 und an Übung 2: Wie viele Befragte gehen ein?',
            '<b>Verschiedene N:</b> Vergleich in der „Sample Size Matrix“ die Zeile <code>age</code> mit den anderen. Wem wurden die Vertrauensfragen gestellt, wem das Alter?',
          ],
          verwechslung: 'R schreibt Kommazahlen mit Punkt: <code>0.123</code> heißt 0,123.' })] },
    ],
    probier: { idee: 'Neun Vertrauensfragen auf einmal: Wie viele Paare sind das, und wie viele bekommen Sterne?', code: T.frei_a5.code },
    ohneGrafik: 'Alle Antworten stehen in der Textausgabe von <code>summary()</code>; diese Aufgabe braucht keine Grafik.' },

  { id: 'u5', n: 7, uebung: true, titel: 'Wer passt wohin?', grund: 'gu5',
    frage: 'Beschreibt ein Mittelwert jede Person seiner Gruppe?',
    ziel: 'du hast an einem Beispiel und an den echten Befragten aus Aufgabe 1 gesehen, dass sich zwei Gruppen trotz verschiedener Mittelwerte stark überlappen können.',
    schritte: [
      { id: 'u5-z', art: 'bild', titel: 'Zum Anfassen: Wer passt wohin?', baustein: 'AnfassenKreuz', haken: 'Alle Teile erledigt',
        text: 'Zwei Teile. In Teil 1 nimmst du das Beispiel mit den zwei kleinen Gruppen aus <a href="#a1">Aufgabe 1</a>, mit Mittelwerten und Bändern: Du tippst die Personen an, die eher zur anderen Gruppe passen, und prüfst deine Auswahl. In Teil 2 fragst du dasselbe bei den echten Befragten aus Aufgabe 1: Wie viele aus der einen Gruppe liegen jenseits des Mittelwerts der anderen? Weil Teil 2 die Mittelwerte aus Aufgabe 1 zeigt, öffnet er sich, sobald dort in <a href="#a1-3">Schritt 4</a> alle Fragen richtig sind.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'ku5-kreuz',
          kurz: 'Ein ⟪Mittelwert⟫ beschreibt eine Gruppe im Durchschnitt. Ob er auch für jede Person passt, siehst du, wenn du jede Person mit beiden Mittelwerten vergleichst.',
          denken: [
            'Nimm eine Person nach der anderen: Wie weit liegt sie vom roten Strich der eigenen Gruppe entfernt, wie weit vom Strich der anderen?',
            'Tipp sie an, wenn der andere Strich näher liegt. Nochmal antippen nimmt sie wieder heraus.',
            'Schau zum Schluss auf die Bänder: Wo überlappen sie?',
            'Teil 2: Die gestrichelte Linie verlängert den Mittelwert der einen Gruppe. Welche Balken der anderen Gruppe liegen jenseits davon? Zähl ihre Prozente zusammen.',
          ],
          verwechslung: 'Liegt eine Person näher an der anderen Gruppe, gehört sie trotzdem zu ihrer eigenen. Es geht nur darum, wie gut der Mittelwert sie beschreibt.' })] },
    ] },

  { id: 'u6', n: 8, uebung: true, titel: 'Wann fällt die 0 hinein?', grund: 'gu6',
    frage: 'Ab wie vielen Befragten je Gruppe wäre der Unterschied aus Aufgabe 2 signifikant?',
    ziel: 'du weißt, wie die Zahl der Befragten über das Konfidenzintervall entscheidet und warum „nicht signifikant“ nicht „kein Unterschied“ heißt.',
    schritte: [
      { id: 'u6-z', art: 'bild', titel: 'Zum Anfassen: Wann fällt die 0 hinein?', baustein: 'AnfassenNull', haken: 'Alle Teile erledigt',
        text: 'In <a href="#a2">Aufgabe 2</a> hast du das Intervall bei 100 Befragten je Gruppe gelegt. Hier schätzt du zuerst, ab wie vielen Befragten ein Unterschied wie dieser kaum noch Zufall wäre, und suchst dann am Regler die kleinste Gruppengröße, bei der die 0 noch draußen liegt. Zum Schluss steht die echte Stichprobe im Bild. Weil sie Antworten aus Aufgabe 2 zeigt, öffnet sich die Übung, sobald dort in <a href="#a2-3">Schritt 4</a> alle Fragen richtig sind.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'ku6-null',
          kurz: 'Das 95-%-⟪Konfidenzintervall⟫ reicht einige ⟪Standardfehler|standardfehler⟫ nach links und rechts vom Unterschied (wie viele, zeigt Aufgabe 2, Schritt 1, Teil 3). Liegt die 0 darin, ist der Unterschied nicht ⟪signifikant|signifikanzniveau⟫.',
          denken: [
            'Leg dich zuerst fest: Ab wie vielen Befragten je Gruppe wäre so ein Unterschied kaum noch Zufall?',
            'Schieb den Regler nach links: Was passiert mit dem Standardfehler, dem lila Stück, und mit dem Intervall?',
            'Achte auf das linke Ende des Intervalls: Ab wann liegt es links der 0?',
          ],
          verwechslung: 'Liegt die 0 im Intervall, heißt das nicht „kein Unterschied“. Es heißt: Mit so wenigen Befragten lässt es sich nicht entscheiden.' })] },
    ] },
  { id: 'u7', n: 9, uebung: true, titel: 'Die Zahl hinter t', grund: 'gu7',
    frage: 'Was bedeutet die Zahl in Klammern hinter t, wenn man zwei Gruppen vergleicht?',
    ziel: 'du hast die ⟪Freiheitsgrade⟫ zweier Gruppen selbst gezählt und weißt, warum R damit für das Intervall etwas mehr als zwei Standardfehler nimmt und warum der Welch-Test bei einer krummen Zahl landet.',
    info: 'In <a href="#a1">Aufgabe 1</a> hast du das Band von Gruppe B von Hand gebaut. Dabei waren von 12 Abweichungen nur 11 frei, weil der Mittelwert feststand. Hier zählst du die freien Abweichungen bei zwei Gruppen und siehst, was die Zahl in Klammern hinter <code>t</code> damit zu tun hat.',
    schritte: [
      { id: 'u7-z', art: 'bild', titel: 'Zum Anfassen: die Zahl hinter t', baustein: 'AnfassenBandVonHand', haken: 'Alle Teile erledigt',
        text: 'Ein Teil mit den beiden Gruppen aus Aufgabe 1: Du setzt die Zahl der Befragten in eine Formel ein und zählst so die freien Abweichungen bei zwei Gruppen. Du prüfst mit <b>Prüfen</b>; danach erklärt ein Satz, wozu R die Zahl braucht, eine Tabelle zeigt, wie viele Standardfehler R für das Intervall nimmt, und ein Kasten zeigt, wie es im Lehrbuch steht. Die Übung braucht weder Lernjournal noch ALLBUS-Datei.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'ku7-df',
          kurz: 'Steht ein ⟪Mittelwert⟫ fest, ist eine ⟪Abweichung|abweichung⟫ nicht mehr frei; das hast du in Aufgabe 1, Teil 3 an der verdeckten Person gesehen. Bei zwei Gruppen hat jede ihren eigenen Mittelwert.',
          denken: [
            'Wie viele Mittelwerte gibt es bei zwei Gruppen, und was legt jeder davon fest?',
            'In jeden Platz der Formel gehört die Zahl der Befragten einer Gruppe; das „− 1“ steht schon dahinter.',
            'Nach dem Prüfen: Lies in der Tabelle, wie die Zahl der Standardfehler mit mehr Freiheitsgraden kleiner wird.',
          ],
          verwechslung: 'Die Freiheitsgrade sind nicht die Zahl der Befragten. Sie zählen, wie viele Abweichungen frei sind, wenn die Mittelwerte feststehen: bei zwei Gruppen etwa die Befragten minus 2.' })] },
    ] },
];

/* ---------- Weiter, wenn du magst (die Probier-Ideen des Kapitels zuerst) ---------- */
const vorlage = k => 'Diese Vorlage kannst du kopieren und im Journal ausführen:<pre>' + esc(T[k].code.trim()) + '</pre>';
const FREI = {
  a1: [
    { stufe: 'Abwandeln', text: 'Unterscheiden sich die Gruppen auch beim Vertrauen in die Polizei (pt14)?', tipp: vorlage('frei_a1') },
    { stufe: 'Erweitern', text: 'Schreib deinen ersten Eindruck in zwei Sätzen auf: welche Gruppe höher liegt, um wie viel, und wie das zur Streuung passt.', tipp: 'Nenne beide Mittelwerte, den Unterschied in Punkten der Skala von 1 bis 7 und die Standardabweichung. Ob der Unterschied über den Zufall hinausgeht, kommt in Aufgabe 2.' },
  ],
  a2: [
    { stufe: 'Abwandeln', text: 'Gilt der Unterschied auch beim Vertrauen in die Polizei (pt14)?', tipp: vorlage('frei_a2') },
    { stufe: 'Eigene Frage', text: 'Mit Abitur sind die Befragten im Mittel jünger. Bleibt der Unterschied im Vertrauen, wenn du nur eine Altersgruppe vergleichst?', tipp: 'Setz eine Zeile <code>filter(age &lt; 30)</code> vor <code>mutate()</code> (<code>filter()</code> kennst du aus Sitzung 2), oder wähl eine andere Altersgrenze.' },
  ],
  u1: [
    { stufe: 'Erweitern', text: 'Schreib nach dem Muster aus dem Baukasten einen Bericht-Satz für das Vertrauen in die Polizei (pt14).', tipp: 'Rechne zuerst die Idee unter Aufgabe 2 („Gilt der Unterschied auch beim Vertrauen in die Polizei?“). Bausteine: beide Mittelwerte, der Unterschied mit Einheit und Intervall, der Test mit p, die Effektstärke, dazu Quelle, gewichtetes N und „gewichtet“. Ein Muster steht in Verstehen im Überblick.' },
  ],
  a3: [
    { stufe: 'Abwandeln', text: 'Wie sieht es bei den Befragten ab 65 aus?', tipp: vorlage('frei_a3') },
    { stufe: 'Erweitern', text: 'Vergleiche alle Befragten, die unter 30-Jährigen und die ab 65-Jährigen: Wo ist der Unterschied am größten, wo am deutlichsten?', tipp: 'Halte für jede Gruppe Mean Diff., p und Hedges\' g fest. „Groß“ sagt g, „deutlich“ sagen t und p.' },
  ],
  a4: [
    { stufe: 'Abwandeln', text: 'Sind Verheiratete zufriedener mit ihrem Leben als Ledige, Geschiedene oder Verwitwete? Und wäre das eine Wirkung der Ehe?', tipp: vorlage('frei_a4') },
    { stufe: 'Erweitern', text: 'Unterscheiden sich die Wohnorte auch im Vertrauen in den Bundestag?', tipp: 'Nimm die Tukey-Vorlage aus Schritt 4 und tausch <code>pa01</code> gegen <code>pt03</code>.' },
    { stufe: 'Eigene Frage', text: 'Wohnen in der Großstadt andere Menschen, zum Beispiel jüngere?', tipp: 'Rechne eine ANOVA des Alters nach Wohnort: <code>oneway_anova(age, group = gs01, weights = wghtpew)</code>.' },
  ],
  u5: [
    // Neutral gehalten wie der Kern (Gegenlesung Aufgaben-Abgleich, Befund 2): keine Richtung des Unterschieds, die a1a und a1-p auflöst.
    { stufe: 'Erweitern', text: 'Zähl in R nach, was du in Teil 2 geschätzt hast: Wie viele Befragte der Gruppe mit dem kleineren Mittelwert liegen über dem Mittelwert der anderen Gruppe?', tipp: 'Bilde die Gruppe wie in Aufgabe 1 mit <code>filter()</code> und zähl mit <code>frequency(pt03, weights = wghtpew)</code>, wie viele über dem Mittelwert der anderen Gruppe aus Aufgabe 1 stehen.' },
  ],
  u6: [
    { stufe: 'Erweitern', text: 'Wie groß müssten die Gruppen beim Vertrauen in die Polizei (pt14) sein?', tipp: 'Rechne zuerst die Idee unter Aufgabe 2 („Gilt der Unterschied auch beim Vertrauen in die Polizei?“). Ein kleinerer Unterschied braucht mehr Befragte, damit die 0 aus dem Intervall fällt.' },
  ],
  u7: [
    { stufe: 'Erweitern', text: 'Rechne die Standardabweichung von Gruppe A aus Aufgabe 1 so von Hand wie das Band von Gruppe B in Aufgabe 1, Teil 3 bis 5: 10 Befragte mit den Antworten 1, 2, 2, 3, 3, 3, 4, 4, 5, 6. Kommst du auf die Zahl, die im Bild von Aufgabe 1 steht?', tipp: 'Erst der Mittelwert, dann jede Abweichung zum Quadrat, alle Quadrate zusammen, geteilt durch die Freiheitsgrade, zuletzt die Wurzel.' },
  ],
  a5: [
    { stufe: 'Abwandeln', text: 'Neun Vertrauensfragen auf einmal: Wie viele Paare sind das, und wie viele bekommen Sterne?', tipp: vorlage('frei_a5') + 'Häng <code>%&gt;% summary()</code> an, wenn du die ganze Matrix sehen willst.' },
    { stufe: 'Erweitern', text: 'Nimm die Lebenszufriedenheit (ls01) mit in die Matrix.', tipp: 'Schreib <code>ls01</code> in die Klammer von <code>pearson_cor()</code>, vor <code>weights =</code>.' },
  ],
};

return { BILD: {}, TASKS, FREI };
};
