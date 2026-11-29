/* Kapitel 8 „Index und Skala“: Aufgaben, Zusatzinfos und eigene Schrittarten für die Lernpfad-Engine.
   Kursplan (26.11.2026, docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md §3.10; Regeln docs/entwicklung/arbeitsregeln/regeln.md):
   Kern im Reiter „Aufgaben“ (etwa 45 Minuten; neu gebaut: Index aus Items mit Mittelwertindex, Messfehler, Trennschärfe mit der
   Korrelationsmatrix, Cronbachs α; aufgefrischt: Mittelwert als Schwerpunkt (Sitzung 3), Pearson-r und Streudiagramm (Sitzung 6),
   Umpolen mit rec(…, rules = "rev") (Sitzung 6), Polung (Sitzung 2), Validität (Sitzung 1)):
     Aufgabe 1 (a1)  Wie populistisch denken die Befragten? Zum Anfassen „sieben Antworten, ein Wert“ (Indexwert, Ausrutscher,
                     wer bekommt einen Wert), der gewichtete Mittelwert in R, Fragen a1d und a1e.
     Aufgabe 2 (a2)  Messen die sieben Aussagen dasselbe? Zum Anfassen „Wer tanzt aus der Reihe?“ (Linien, Trennschärfe schätzen,
                     umpolen, Korrelationsmatrix, α ohne die schwächste Aussage), reliability() in R, Fragen a2a, a2b, a2c, a2e.
   Übungsaufgaben (uebung: true, freiwillig; kein Kern baut auf ihnen auf):
     Übung 1 (a3)  Andersherum gefragt (bisher Aufgabe 3), Zum Anfassen „eine Aussage umpolen“ als zwei Aufgaben.
     Übung 2 (a4)  Im Schnitt oder durchgehend? (Kombinationsindex, bisher Zusatzaufgabe 4).
     Übung 3 (u3)  Wer bekommt einen Wert? min_valid = 7 und „Weniger streng: mindestens fünf von sieben“ (bisher a1-5 bis a1-7).
     Übung 4 (u4)  Gegenprobe ohne eine Aussage und Bericht (bisher a2-2, a2-3, a2-5), mit der echten Korrelationsmatrix nach dem Prüfen.
   Schritt- und Fragen-Ids bleiben; neu sind a2-z, u4-f und die Aufgaben u3, u4. Weggefallen im Kern: die Festlegungen a1-p, a2-p
   (Ids bleiben in PREDICTIONS für die Atlas-Seite) und der Lesen-Schritt a1-3 (die Deutung fragt a1e).
   Fragen je Abschnitt aus KERN_FRAGEN (content.ts); Verweise auf Schritte der Atlas-Seite schreibt TEXT unten um.
   Funktionen im Kern (27.11.2026, .superpowers/sdd/funktionen/auftrag.md): A1 Schritt 2 hat die Vorlage a1t_lp (der Index im t_test(),
   Westen gegen Osten), A2 Schritt 2 die Vorlage a2k_lp (pa32 und pa35 als crosstab(), was hinter einer Zahl der Korrelationsmatrix
   steckt); beide nur im Lernpfad (TEMPLATES_LERNPFAD in content.ts).
   Aufgaben-Abgleich (28.11.2026, .superpowers/sdd/aufgaben-abgleich/k07-k09-bericht.md): Übung 3 und 4 beginnen wieder mit „Erst festlegen“
   (neue Festlegungen u3-tipp und u4-tipp aus FESTLEGUNG_LERNPFAD, weil Lage des Mittelwerts und schwächste Aussage heute Kernfragen sind).
   Ihre übrigen Schritte rücken um eins. Schritt-Ids u3-p und u4-p (Nachbesserung 28.11.2026, Gegenlesung Befund 3): Die alten Ids a1-p
   und a2-p gehörten zu den alten Festlegungen; ein alter Haken dort hätte die neue Festlegung als erledigt gezeigt, ohne Wahl.
   Wird nach daten.js geladen; die Engine ruft window.KAPITEL(hilfen) einmal auf. */
'use strict';
window.KAPITEL = ({ D, T, esc, warum, denk }) => {
// Vorlagen nur im Lernpfad (A1: der Index im t-Test, A2: zwei Aussagen als Kreuztabelle); T ist D.TEMPLATES.
Object.assign(T, D.TEMPLATES_LERNPFAD);

/* ---------- Fragen: Texte an die Schritte dieser Seite anpassen ----------
   Die Texte aus content.ts zählen die Schritte der Atlas-Seite. TEXT (TEXT_LERNPFAD in content.ts) ersetzt je Frage Wortlaut für Wortlaut, auch in den Optionen; Übung 1 und 2 haben
   dieselbe Schrittfolge wie bisher und rücken nur mit (SCHRITT, ohne Eintrag eins weiter). */
const SCHRITT = { a3: { 1: 3, 2: 4, 3: 5, 4: 6, 5: 7 } };
const seite = (s, a) => typeof s !== 'string' ? s : s
  .replace(/(Schritt(?:e|en)?)((?: (?:\d|und|bis))+)/g, (m, w, r) => w + r.replace(/\d/g, d => String(SCHRITT[a]?.[d] ?? +d + 1)))
  .replace(/Grundlage 4a/g, 'Verstehen zu Übung 2');
const TEXT = D.TEXT_LERNPFAD;
const umschreiben = (s, paare) => typeof s !== 'string' ? s : paare.reduce((t, [a, b]) => t.split(a).join(b), s);
const ALLE = Object.fromEntries(Object.values(D.QUESTIONS).flat().map(q => [q.id, q]));
const frage = (id, abschnitt) => {
  const q = ALLE[id];
  // Erst der Wortlaut aus TEXT; Übung 1 und 2 rücken danach mit den Schritten nach (SCHRITT), die übrigen Abschnitte stehen ganz in TEXT.
  const u = s => { const t = umschreiben(s, TEXT[id] ?? []); return (abschnitt === 'a3' || abschnitt === 'a4' || !TEXT[id]) ? seite(t, abschnitt) : t; };
  return {
    ...q,
    label: u(q.label), help: u(q.help), right: u(q.right), hint: u(q.hint), short: u(q.short),
    ...(q.options ? { options: q.options.map(o => ({ ...o, label: u(o.label) })) } : {}),
    ...(q.special ? { special: q.special.map(x => ({ ...x, text: u(x.text) })) } : {}),
    ...(q.alsoRight ? { alsoRight: q.alsoRight.map(x => ({ ...x, text: u(x.text) })) } : {}),
  };
};
const fragen = (ids, abschnitt) => ids.map(id => frage(id, abschnitt));

/* ---------- Hilfe in drei Stufen (Engine: D.HINTS[Aufgaben-Id]) ---------- */
D.HINTS = {
  ...D.HINTS_LERNPFAD,
  a3: D.HINTS.a3.map(h => seite(h, 'a3')),
  a4: D.HINTS.a4.map(h => seite(h, 'a4')),
};
const lernjournal = p => typeof p === 'string' ? p.replace(' (Werkstatt: ', ' (im Lernjournal: ')
  : p.href === '#r1' ? { ...p, text: 'Startblock oben im Lernjournal' }
    : p.href === '#g3' ? { ...p, text: 'Verstehen zu Übung 1' } : p;
D.ERROR_HELP = D.ERROR_HELP.map(r => ({ says: r.says.map(lernjournal), helps: r.helps.map(lernjournal) }));

/** Die Aussagen einer Aufgabe als Liste (Variable und Wortlaut). */
const aussagen = (items, titel) => `<p style="margin:10px 0 0"><b>${esc(titel)}</b></p><ul style="margin:4px 0 0;padding-left:20px">${items.map(([id, text]) => `<li><code>${esc(id)}</code> „${esc(text)}“</li>`).join('')}</ul>`;

/** Festlegung nur im Lernpfad (Übung 3 und 4); die Auflösung erscheint, sobald alle Fragen der Übung richtig sind. */
const vorL = k => { const p = D.FESTLEGUNG_LERNPFAD[k]; return { id: p.id, prompt: p.prompt, options: p.options, aufloesung: p.resolution }; };

const RSTUDIO = warum('Lieber in RStudio?', 'Dann führst du dort vorher den Startblock aus (Pakete laden, ALLBUS einlesen). Danach kopierst du die Vorlage mit <b>Kopieren</b> in dein ⟪Skript⟫.<pre>' + esc(T.start.code) + '</pre>', 'r1');

/* ---------- Aufgaben ---------- */
const TASKS = [
  { id: 'a1', n: 1, titel: 'Wie populistisch denken die Befragten?', pflicht: true, grund: 'g1',
    frage: 'Wie misst man Populismus mit sieben Aussagen, und was heißt der Wert einer Person?',
    ziel: 'du hast selbst gebaut, wie aus sieben Antworten ein ⟪Indexwert|skalenwert⟫ wird, warum ein Ausrutscher dabei wenig zählt und wer einen Wert bekommt, und kannst den gewichteten Mittelwert des Populismus-Index ablesen und in Worten deuten.',
    info: 'Populismus heißt grob: Man sieht „das Volk“ als Einheit gegen eine abgehobene Elite und will, dass das Volk selbst entscheidet. Populismus ist ein ⟪Konstrukt⟫: eine Idee, die man nicht direkt beobachten kann. Der ALLBUS 2023 misst sie darum mit sieben Aussagen, den ⟪Items|item⟫ (nur in einem Teil der Fragebögen). Antworten: 1 stimme voll zu, 2 stimme eher zu, 3 teils/teils, 4 lehne eher ab, 5 lehne ganz ab.'
      + aussagen(D.PA_ITEMS, 'Die sieben Populismus-Aussagen'),
    infoMehr: [warum('Mit oder ohne Gewicht?', 'Wie seit Sitzung 6 rechnest du Aussagen über alle Menschen in Deutschland ⟪gewichtet|gewichte⟫: den Mittelwert des Index mit <code>weights = wghtpew</code>. Ohne Gewicht rechnest du, was die Befragung selbst beschreibt: wie viele Befragte einen Indexwert bekommen (Übung 3) und wie zuverlässig die Fragen zusammen messen (Aufgabe 2).', 'v1-gewicht')],
    schritte: [
      { id: 'a1-1', art: 'bild', titel: 'Zum Anfassen: sieben Antworten, ein Wert je Person', baustein: 'AnfassenIndex', haken: 'Alle Teile erledigt',
        text: 'Person A antwortet auf die sieben Aussagen mit 1, 2, 3, 2, 2, 4 und 3. Wenn du nur ihre 4 kennst: Wie würdest du sie einschätzen? Und wenn du nur ihre 1 kennst? Du baust ihren Wert selbst: erst einzeichnen, dann prüfen, was ein Ausrutscher anrichtet, und zum Schluss festlegen, wer überhaupt einen Wert bekommt. Jede Aufgabe prüfst du mit <b>Prüfen</b>.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'v1a',
          kurz: 'Du baust den Wert einer Person selbst auf. Ihre sieben Antworten stehen als Punkte neben den Aussagen, verbunden zu ihrem Profil. Ihr Wert ist der Punkt, an dem die Antworten im Gleichgewicht wären. Danach kommen ein ⟪Messfehler⟫ und die Regel, wer einen Wert bekommt, dazu.',
          denken: [
            'Schau dir das Profil an: Wo liegen die meisten Antworten, wo die einzelnen Ausreißer?',
            'Denk an die Wippe aus Sitzung 3: An welcher Stelle wären die sieben Antworten im Gleichgewicht?',
            'Frag dich beim Ausrutscher: Wie viel ändert eine einzelne Antwort am Wert, wenn sieben zählen?',
            'Zähl in der Tabelle je Zeile die Zellen mit einer Zahl. Was gilt für eine leere Zelle?',
          ],
          verwechslung: 'Mehrere Items helfen gegen zufällige Fehler, nicht gegen einen gemeinsamen. Messen alle Aussagen etwas anderes als gedacht, misst auch ihr Mittelwert das Falsche.' })] },
      { id: 'a1-2', art: 'code', titel: 'Wie populistisch sind die Befragten im Mittel?', wk: ['a1w', 'a1t_lp'], neu: true, bekannt: 'describe() aus Sitzung 3, weights = wghtpew aus Sitzung 6, t_test() aus Sitzung 7',
        text: 'Jetzt rechnet R den Index für alle Befragten. Die Zeile mit <code>row_means()</code> bildet für jede Person den Mittelwert ihrer sieben Antworten, für alle mit mindestens fünf gültigen Antworten (<code>min_valid = 5</code>, wie in Teil 3 von Schritt 1). Dann fasst <code>describe()</code> den neuen Index zusammen, mit ⟪Gewicht|gewichte⟫, weil die Aussage für alle Menschen in Deutschland gelten soll. Führ die Vorlage im Journal aus und lies die Spalte <b>Mean</b>.<p style="margin:8px 0 0">Mit dem Index rechnest du weiter wie mit jeder Variable: Vorlage 2 bildet ihn noch einmal und vergleicht ihn mit dem ⟪t-Test⟫ aus Sitzung 7 zwischen Westen und Osten (<code>eastwest</code>). Lies in der einen Zeile p und ⟪Hedges\' g|hedges-g⟫: Unterscheiden sich die beiden, und wie groß ist der Unterschied? Das Vorzeichen von t sagt wie in Sitzung 7, welche Gruppe den höheren Indexwert hat (R rechnet erste minus zweite Gruppe, hier Westen minus Osten). Was ein höherer Wert bei diesem Index heißt, klärst du mit der Antwortskala in Schritt 3.</p>',
        mehr: [
          denk('Was lese ich ab?', { grund: 'v1-gewicht',
            kurz: 'Die Vorlage hat zwei Teile: <code>mutate()</code> baut den Index <code>populismus</code>, einen Wert je Person. <code>row_means()</code> rechnet dabei quer durch die Zeile eines ⟪Falls|fall⟫, nicht entlang einer Spalte. Dann fasst <code>describe()</code> den Index zusammen wie jede andere Variable, mit Gewicht.',
            denken: [
              'Lies die Zeile in <code>mutate()</code>: Wie heißt die neue Variable, und welche sieben Variablen stehen in <code>pick()</code>?',
              'Such in der Ausgabe die Zeile <code>populismus</code> und darin die Spalte Mean.',
              'Daneben steht der ⟪Median⟫; der ist hier nicht gefragt.',
              'Schau auf N: Mit Gewicht zählt <code>describe()</code> dort die Gewichte zusammen, keine Personen.',
            ],
            bild: 'RowMean', bildtext: 'Drei Befragte mit den vier Fragen zu Geflüchteten, zum Beispiel. Geh die Schritte durch und schalte <code>min_valid</code> um.',
            verwechslung: 'Das gewichtete N als Zahl der Befragten lesen. Mit Gewicht ist N die Summe der Gewichte, keine Personenzahl.',
            zusatz: 'R schreibt Kommazahlen mit Punkt: <code>1.234</code> heißt 1,234.' }),
          RSTUDIO] },
      { id: 'a1-4', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.a1, 'a1'),
        text: 'Für die Deutung achtest du auf die Richtung der Antworten: 1 heißt „stimme voll zu“, 5 „lehne ganz ab“. Liegt der Mittelwert näher an 1 oder an 5, und was bedeutet das für die Aussagen?',
        mehr: [denk('Wo lese ich das ab?', { grund: 'v1c',
          kurz: 'Du hältst zwei Dinge fest: den gewichteten Mittelwert aus Schritt 2 und, was er in Worten heißt. Einen Index liest du wie die Antwortskala seiner Items.',
          denken: [
            '<b>Gewichteter Mittelwert:</b> Schritt 2, Spalte Mean, mit drei Nachkommastellen.',
            '<b>Deutung:</b> Leg den Mittelwert auf die Antwortskala: Zwischen welchen zwei Antworten liegt er?',
            'Frag dich: Was heißt Zustimmung zu diesen sieben Aussagen für das ⟪Konstrukt⟫ Populismus? Und was heißt dann ein niedriger Indexwert?',
          ],
          verwechslung: 'Eine kleine Zahl heißt nicht automatisch „wenig“. Bei den Fragen zu Geflüchteten heißt 1 zum Beispiel „Risiko überwiegt“; ein niedriger Wert heißt dort „eher Risiko“.' })] },
    ],
    ohneGrafik: 'Das Element „Zum Anfassen“ hat eine Textfassung und Tabellen; Teil 3 ist selbst eine Tabelle. Der Mittelwert steht in der Textausgabe von <code>describe()</code> in Schritt 2.' },

  { id: 'a2', n: 2, titel: 'Messen die sieben Aussagen dasselbe?', pflicht: true, grund: 'g2',
    frage: 'Darf man die sieben Populismus-Aussagen zu einem Index zusammenfassen, und passt jede dazu?',
    ziel: 'du hast an einem Beispiel selbst gefunden, woran man eine Aussage erkennt, die aus der Reihe tanzt (⟪Trennschärfe⟫), und was ⟪Cronbachs α⟫ zusammenfasst, und kannst für die sieben Populismus-Aussagen α ablesen, die schwächste Aussage finden und begründen, ob sie bleiben soll.',
    info: 'In Aufgabe 1 hast du aus den sieben Aussagen pa29 bis pa35 einen Index gebildet. Ob das erlaubt ist, prüfst du jetzt: Messen die sieben zuverlässig dasselbe? Erst übst du an einem kleinen Beispiel, worauf es ankommt, dann rechnet R die echten Befragten.',
    infoMehr: [warum('Die sieben Aussagen', aussagen(D.PA_ITEMS, 'Die sieben Populismus-Aussagen') + '<p style="margin:8px 0 0">Antworten: 1 stimme voll zu, 2 stimme eher zu, 3 teils/teils, 4 lehne eher ab, 5 lehne ganz ab.</p>')],
    schritte: [
      { id: 'a2-z', art: 'bild', titel: 'Zum Anfassen: Wer tanzt aus der Reihe?', baustein: 'AnfassenReihe', haken: 'Alle Teile erledigt',
        text: 'Bevor R rechnet, prüfst du an sechs Personen und vier Aussagen selbst, ob Aussagen zusammenpassen. Du suchst die Aussage, die gegen die anderen läuft, schätzt, wie gut sie passt, polst sie um und legst zum Schluss fest, was ohne die schwächste Aussage passiert. Jede Aufgabe prüfst du mit <b>Prüfen</b>.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'v2a',
          kurz: 'Aussagen passen zusammen, wenn dieselben Menschen bei ihnen ähnlich antworten: wenn ihre ⟪Korrelationen|pearson⟫ positiv sind. Die Korrelation einer Aussage mit dem Mittelwert der übrigen heißt ⟪Trennschärfe⟫, alle Paare zusammen zeigt die ⟪Korrelationsmatrix⟫, und ⟪Cronbachs α⟫ fasst alles in einer Zahl zusammen. Das Beispiel verrät nichts über die echten Befragten.',
          denken: [
            'Teil 1: Verfolg zwei Personen, die sonst weit auseinanderliegen. Bei welcher Aussage tauschen sie die Plätze?',
            'Teil 2: Steigt oder fällt die Wolke im Streudiagramm, und wie eng liegen die Punkte an einer Geraden?',
            'Teil 3: Lies den Wortlaut. Wofür spricht „stimme voll zu“ bei jeder Aussage?',
            'Teil 4: Welche Aussage hat in Zeile und Spalte die kleinsten Zahlen? Was wiegt schwerer: eine Aussage weniger oder diese kleinen Zahlen?',
          ],
          verwechslung: '„Passen“ heißt nicht, dass alle gleich antworten. Es heißt: Wer bei einem Item hoch liegt, liegt auch bei den anderen eher hoch.' })] },
      { id: 'a2-1', art: 'code', titel: 'Wie zuverlässig messen die sieben zusammen?', wk: ['a2', 'a2k_lp'], neu: true, bekannt: 'summary() aus Sitzung 7, crosstab() aus Sitzung 5',
        text: 'Jetzt prüft R die sieben echten Aussagen mit <code>reliability()</code>. Führ die Vorlage im Journal aus. Oben steht ⟪Cronbachs α⟫, in der Mitte die Korrelationsmatrix der Aussagen („Inter-Item Correlation Matrix“) wie in Teil 3 von Schritt 1, und unten unter „Item-Total Statistics“ je Aussage eine Zeile: Corrected Item-Total ist die ⟪Trennschärfe⟫, Alpha if Deleted ist α ohne diese Aussage.<p style="margin:8px 0 0">Vorlage 2 zeigt, was hinter einer einzigen Zahl der Korrelationsmatrix steckt: die ⟪Kreuztabelle⟫ aus Sitzung 5 für pa32 und pa35, mit ⟪Zeilenprozent|zeilenprozente⟫ und wie <code>reliability()</code> ohne Gewicht. Such in Zeile 1 und Zeile 5 das größte Prozent: Liegt es auf oder neben der Diagonale von links oben nach rechts unten? Dann antworten dieselben Menschen bei beiden Aussagen ähnlich. Genau das fasst r in der Matrix zu einer Zahl zusammen.</p>',
        mehr: [
          denk('Wo steht was in der Ausgabe?', { grund: 'v2c',
            kurz: '<code>reliability()</code> prüft, wie zuverlässig die genannten Items zusammen messen: ihre ⟪Reliabilität⟫. Mit <code>summary()</code> zeigt R oben α für alle Items und ganz unten je Item die Trennschärfe und α ohne dieses Item.',
            denken: [
              'Oben unter „Reliability Statistics“: Such die Zeile „Cronbach\'s Alpha“. Darunter stehen das standardisierte α und McDonalds ω; die brauchst du heute nicht.',
              'Die Korrelationsmatrix darunter liest du wie in Teil 3 von Schritt 1: Welche Aussage hat in ihrer Zeile die kleinsten Zahlen?',
              'Unten in „Item-Total Statistics“: Vergleich die Spalte Corrected Item-Total über alle sieben Zeilen. Welche Zahl ist die kleinste?',
              'Vergleich in der Spalte Alpha if Deleted jede Zahl mit dem α von oben: Ist eine größer?',
            ],
            bild: 'ReliabilityOutput', bildtext: 'Dieselbe Ausgabe für ein anderes Beispiel, die vier Fragen zur Verbundenheit mit Gemeinde, Bundesland, Deutschland und EU. Wähl eine Zahl und lies, was sie sagt.',
            verwechslung: 'Trennschärfe und „Alpha if Deleted“ verwechseln. Die Trennschärfe ist die Korrelation des Items mit der Summe der übrigen Items (hoch ist gut). „Alpha if Deleted“ ist α ohne das Item (höher als α heißt: das Item passt schlecht).' }),
          RSTUDIO] },
      { id: 'a2-4', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.a2, 'a2'),
        text: 'Ob eine Aussage im Index bleibt, wägst du mit zwei Blickwinkeln ab: Was sagen die Zahlen, und was misst die Aussage inhaltlich?',
        mehr: [denk('Wo lese ich das ab?', { grund: 'v2-ergebnis',
          kurz: 'Du hältst vier Dinge fest: zwei Zahlen aus der Ausgabe von Schritt 2 und zwei Überlegungen. Achte bei den Zahlen genau auf die Zeile; in der Ausgabe stehen ähnliche Werte nah beieinander.',
          denken: [
            '<b>Cronbachs α:</b> Schritt 2, ganz oben, Zeile „Cronbach\'s Alpha“, mit drei Nachkommastellen; nicht „Alpha (standardized)“, nicht ω.',
            '<b>Schwächste Trennschärfe:</b> Schritt 2, Spalte Corrected Item-Total, die kleinste Zahl.',
            '<b>Was α sagt:</b> Lies noch einmal die Erklärung nach Teil 4 von Schritt 1: Was fasst α zusammen, und was sagt es nicht?',
            '<b>Behalten oder streichen:</b> Wie viel gewinnt α ohne die Aussage (Alpha if Deleted)? Und gehört sie inhaltlich zu dem, was die Aufgabe unter Populismus versteht?',
          ],
          verwechslung: 'Die Grenzen 0,7 und 0,8 sind Gewohnheiten, keine Naturgesetze: 0,69 ist nicht schlecht und 0,71 nicht gut. Nenn immer die Zahl.' })] },
    ],
    plenum: 'Würdet ihr die Aussage mit der schwächsten Trennschärfe im Index behalten? Was spricht dafür, was dagegen?',
    ohneGrafik: 'Das Element „Zum Anfassen“ hat eine Textfassung und Tabellen, auch für die Korrelationsmatrix. Alle Zahlen der Fragen stehen in der Textausgabe von <code>reliability()</code> in Schritt 2.' },

  { id: 'a3', n: 3, uebung: true, titel: 'Andersherum gefragt: Einstellungen zu Islam und Muslimen', grund: 'g3',
    frage: 'Wie fasst man sechs Aussagen, die in verschiedene Richtungen gestellt sind, richtig zu einem Index zusammen?',
    ziel: 'du hast die andersherum gestellten Aussagen erkannt und umgepolt und kannst sagen, wie sich Cronbachs α dadurch verändert und wofür ein hoher Wert jetzt steht.',
    info: 'Der ALLBUS 2023 misst in einem Teil der Fragebögen mit sechs Aussagen, wie Menschen in Deutschland zum Islam und zu Muslimen eingestellt sind. Solche Fragen sind in der Einstellungsforschung üblich, um Vorbehalte und Offenheit in der Bevölkerung zu beschreiben. Die Befragten sagen zu jeder Aussage, wie sehr sie zustimmen: von 1 „stimme gar nicht zu“ bis 7 „stimme voll und ganz zu“; dazwischen stehen nur Zahlen. Die Aussagen sind Fragen aus dem Fragebogen, keine Feststellungen dieses Kurses. Ob sie zutreffen, ist hier nicht die Frage: Du prüfst nur, wie man sie richtig zu einem Index zusammenfasst. Sinngemäß nach den ⟪Variablenlabels⟫:'
      + aussagen(D.MM_ITEMS, 'Die sechs Aussagen zu Islam und Muslimen'),
    schritte: [
      { id: 'a3-p', art: 'festlegen', titel: 'Erst festlegen',
        vorhersage: { ...D.PREDICTIONS.a3, aufloesung: 'Andersherum gestellt sind mm02 und mm05: Bei ihnen drückt Zustimmung eine offene Haltung aus, bei den anderen vier Vorbehalte.' },
        mehr: [denk('Wie lege ich mich fest?', { grund: 'v3a',
          kurz: 'Du sagst vorher, welche zwei der sechs Aussagen andersherum gestellt sind als die übrigen vier. „Andersherum“ heißt: Zustimmung bedeutet bei ihnen das Gegenteil von Zustimmung bei den anderen. Erkennen kannst du das am Wortlaut, noch bevor du rechnest.',
          denken: [
            'Lies die sechs Aussagen in der Einleitung der Übung, eine nach der anderen.',
            'Frag dich bei jeder: Wofür spricht es, wenn jemand hier „stimme voll und ganz zu“ (7) sagt, eher für Vorbehalte oder eher für eine offene Haltung?',
            'Sortier die Aussagen nach dieser Antwort in zwei Gruppen.',
            'Wähl das Paar. Sind in Schritt 6 alle Fragen richtig, steht deine Festlegung neben dem Ergebnis.',
          ],
          verwechslung: 'Umpolen und ⟪Umkodieren⟫ in Gruppen verwechseln. Beim Umpolen bleiben alle Stufen erhalten, nur ihre Reihenfolge dreht sich.',
          zusatz: 'Die Aussagen sind Fragen aus dem Fragebogen, keine Feststellungen dieses Kurses. Du prüfst nur, wie man sie richtig zu einem Index zusammenfasst.' })] },
      { id: 'a3-z', art: 'bild', titel: 'Zum Anfassen: eine Aussage umpolen', baustein: 'AnfassenUmpolen', haken: 'Alle Teile erledigt',
        text: 'Bevor du die sechs Aussagen rechnest, polst du an Person A aus Aufgabe 1 eine Aussage um: Eine ihrer Populismus-Aussagen ist hier andersherum gefragt. Danach übst du dieselbe Regel auf der Skala 1 bis 7 dieser Übung. Jede Aufgabe prüfst du mit <b>Prüfen</b>.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'v3a',
          kurz: 'Du spielst an einer Person durch, was eine andersherum gestellte Aussage mit ihrem Indexwert macht. Stell dir vor, pa33 wäre umgekehrt formuliert: Dann heißt bei ihr Ablehnung, was bei den anderen Zustimmung heißt. Das Beispiel nutzt keine der sechs Aussagen zu Islam und Muslimen.',
          denken: [
            'Lies die andersherum gestellte Fassung von pa33: Was meint Person A mit ihrer 4?',
            'Beim Umpolen tauschen die Enden der Skala ihre Plätze. Wohin wandert dann die 4?',
            'Auf der Skala 1 bis 7: Was ist der kleinste, was der größte Code?',
          ],
          verwechslung: 'Umpolen ändert nicht die Meinung einer Person, nur die Zahl, mit der ihre Antwort verschlüsselt ist.' })] },
      { id: 'a3-1', art: 'code', titel: 'Passen die sechs zusammen, so wie gefragt?', wk: ['a3'], bekannt: 'reliability() aus Aufgabe 2',
        text: 'Die Vorlage rechnet α mit den sechs Aussagen so, wie sie im Datensatz stehen. Führ sie im Journal aus und schau auf α und auf die Spalte Corrected Item-Total.',
        mehr: [denk('Woran erkenne ich ein falsch gepoltes Item?', { grund: 'v3b',
          kurz: 'Die Vorlage rechnet α mit den sechs Aussagen so, wie sie im Datensatz stehen, mit <code>summary()</code> wie in Aufgabe 2. Schau, was dir in der Ausgabe auffällt: bei α und bei den Trennschärfen (Corrected Item-Total).',
          denken: [
            'Lies oben „Cronbach\'s Alpha“: Wie zuverlässig messen die sechs Aussagen zusammen, nach der Faustregel (ab 0,7 annehmbar, ab 0,8 gut)?',
            'Geh unten die Spalte Corrected Item-Total durch: Steht vor einer Zahl ein Minus?',
            'Frag dich: Was heißt eine negative Trennschärfe? Läuft das Item mit den anderen oder gegen sie, wie Aussage 3 in Aufgabe 2?',
            'Vergleich mit deiner Festlegung aus Schritt 1: Passen die auffälligen Zeilen zum Wortlaut?',
          ],
          bild: 'ReverseLab', bildtext: 'Ein anderes Beispiel: vier Aussagen zu Rollenbildern in Familie und Beruf. Pol einzelne Aussagen um und sieh, was mit α und den Trennschärfen passiert.',
          verwechslung: 'Eine negative Trennschärfe zeigt, dass etwas nicht stimmt. Welche Items andersherum gefragt sind, sagt dir aber erst der Wortlaut: zuerst lesen, dann rechnen.' })] },
      { id: 'a3-2', art: 'code', titel: 'Hohe Werte sollen überall dasselbe heißen', wk: ['a3um'], bekannt: 'rec(…, rules = "rev") aus Sitzung 6',
        text: 'Damit eine hohe Zahl bei allen sechs Aussagen dasselbe heißt, polst du die andersherum gestellten um. Die Vorlage baut dafür mit <code>rec(…, rules = "rev")</code> zwei umgepolte Aussagen (Endung <code>_um</code>). Führst du sie so aus, ändert sich α noch nicht: In <code>reliability()</code> stehen noch die alten Aussagen. Tausch im Journal die beiden markierten Stellen gegen ihre umgepolte Fassung und führ die Vorlage erneut aus.',
        mehr: [denk('Was macht rules = "rev"?', { grund: 'v3-um',
          kurz: 'Die Vorlage hat zwei Teile: <code>mutate()</code> baut mit <code>rec(…, rules = "rev")</code> zwei umgepolte Aussagen (Endung <code>_um</code>), dann schätzt <code>reliability()</code> die Reliabilität. <code>rules = "rev"</code> spiegelt die Skala: Auf 1 bis 7 wird aus 1 eine 7 und aus 2 eine 6; die Wörter wandern mit, fehlende Werte bleiben leer.',
          denken: [
            'Führ die Vorlage zuerst unverändert aus: Ändert sich α? Schau, welche Namen in <code>reliability()</code> stehen.',
            'Tausch im Journal beide gelben Stellen gegen ihre umgepolte Fassung mit <code>_um</code> und führ den ganzen Block erneut aus.',
            'Lies wieder α und die Spalte Corrected Item-Total: Was hat sich bei den Trennschärfen geändert?',
          ],
          bild: 'Reverse',
          verwechslung: 'Nur eine der beiden Stellen tauschen. Dann steht die andere noch in der alten Richtung und läuft weiter gegen die übrigen.' }),
          warum('R meldet: „Column … doesn’t exist“?', 'Die umgepolte Variable gibt es nur in der Kette, die sie mit <code>mutate()</code> baut. Lass den <code>mutate()</code>-Teil stehen und führ den ganzen Block aus, nicht nur die letzte Zeile.', 'v3-um')] },
      { id: 'a3-3', art: 'lesen', titel: 'Deuten: Wofür steht eine hohe Zahl?',
        text: 'Wofür steht nach dem Umpolen eine hohe Zahl, bei allen sechs Aussagen? Lies dazu noch einmal die vier Aussagen, die du nicht umgepolt hast.',
        mehr: [denk('Warum die Richtung nennen?', { grund: 'v3-richtung',
          kurz: 'Nach dem Umpolen zeigen alle sechs Aussagen in dieselbe Richtung. In welche, bestimmen die Aussagen, die du <b>nicht</b> umgepolt hast. Einen Index deutest du immer mit seiner Richtung: Wofür steht eine hohe Zahl? Ohne diese Angabe kann niemand einen Indexwert lesen.',
          denken: [
            'Lies die vier Aussagen ohne <code>_um</code> noch einmal.',
            'Frag dich bei ihnen: Wofür steht dort eine 7, „stimme voll und ganz zu“?',
            'Prüf es an einer umgepolten Aussage: Welche Antwort auf die ursprüngliche Aussage steckt jetzt hinter einer 7?',
            'Formulier die Richtung in einem Satz: „Eine hohe Zahl steht für …“.',
          ],
          verwechslung: 'Die Richtung zu nennen ist keine Wertung. Die Aussagen sind Fragen aus dem Fragebogen; die Richtung sagt nur, was eine Zahl im Index bedeutet.' })] },
      { id: 'a3-4', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.QUESTIONS.a3.map(q => q.id), 'a3'),
        mehr: [denk('Wo lese ich das ab?', { grund: 'v3-ergebnis',
          kurz: 'Du hältst fünf Dinge fest: drei aus den Ausgaben von Schritt 3 und 4 und zwei Überlegungen. Leg dir beide Ausgaben nebeneinander, vor und nach dem Umpolen.',
          denken: [
            '<b>Negative Trennschärfe:</b> Schritt 3, Spalte Corrected Item-Total, die zwei Zahlen mit Minuszeichen.',
            '<b>α vorher und nachher:</b> Schritt 3 und Schritt 4, jeweils Zeile „Cronbach\'s Alpha“; nicht das standardisierte α darunter, nicht ω. Steht in Schritt 4 dieselbe Zahl wie in Schritt 3, rechnet R noch mit den alten Namen.',
            '<b>Die Richtung:</b> deine Überlegung aus Schritt 5.',
            '<b>Warum α vorher so niedrig war:</b> Vergleich α vor und nach dem Umpolen. Was hat sich zwischen beiden Rechnungen geändert, was nicht?',
          ],
          verwechslung: 'Tauschst du nur eine der beiden Stellen, kommt ein drittes α heraus, das weder „vorher“ noch „nachher“ ist.' })] },
      { id: 'a3-5', art: 'nachher', titel: 'Im Bild: Trennschärfen vorher und nachher', baustein: 'VorherNachher',
        text: 'Das Bild zeigt die Trennschärfen der sechs Aussagen vor und nach dem Umpolen, mit α. Vergleich es mit deinen Antworten.',
        mehr: [denk('Wie lese ich das Bild?', { grund: 'v3b',
          kurz: 'Das Bild zeigt die ⟪Trennschärfen⟫ der sechs Items vor und nach dem ⟪Umpolen⟫, unter jedem Teil Cronbachs α. Es erscheint erst nach dem Prüfen und ist gebaut wie die Balken im Umpol-Labor in Verstehen.',
          denken: [
            'Jeder Balken ist die Trennschärfe einer Aussage. Ein Balken nach links (negativ) heißt: Diese Aussage ist anders ⟪gepolt|polung⟫ und läuft gegen die anderen.',
            'Vergleich die beiden Teile: Welche Balken wechseln die Seite?',
            'Lies unter jedem Teil α und vergleich es mit deinen Antworten aus Schritt 6.',
          ],
          verwechslung: 'Ein langer Balken nach links heißt nicht „besonders wichtig“, sondern: Diese Aussage läuft deutlich gegen die anderen.' })] },
    ],
    plenum: 'Wofür steht im umgepolten Index eine hohe Zahl, und warum gehört diese Angabe in jeden Bericht?',
    ohneGrafik: 'Alle Zahlen stehen in den Ausgaben von Schritt 3 und Schritt 4. Das Element in Schritt 2 und das Bild in Schritt 7 haben eine Textfassung.' },

  { id: 'a4', n: 4, uebung: true, titel: 'Im Schnitt oder durchgehend?', grund: 'g4',
    frage: 'Wie viele Befragte sind „durchgehend“ populistisch, und wie viele nur im Schnitt?',
    ziel: 'du kannst sagen, wie viel Prozent drei Populismus-Aussagen allen zustimmen und wie viel Prozent ihnen im Schnitt zustimmen, und erklären, warum sich die beiden Zahlen unterscheiden.',
    info: 'In der Forschung wird diskutiert, ob man Populismus wie einen Mittelwert messen darf oder ob jemand allen Seiten des ⟪Konstrukts⟫ zustimmen muss. Du nimmst drei Aussagen, je eine für eine Seite des Populismus: pa31 (einfache Bürger statt Berufspolitiker: gegen die Elite), pa32 (Kompromiss ist Verrat: ein einiger Volkswille), pa33 (das Volk soll entscheiden). Zustimmung heißt hier 1 oder 2.',
    schritte: [
      { id: 'a4-p', art: 'festlegen', titel: 'Erst festlegen',
        vorhersage: { ...D.PREDICTIONS.a4, aufloesung: 'Allen drei Aussagen stimmen 14,2 % zu, im Schnitt stimmen 21,71 % zu: durchgehend sind es also 7,5 ⟪Prozentpunkte⟫ weniger.' },
        mehr: [denk('Wie lege ich mich fest?', { grund: 'v4a',
          kurz: 'Du vergleichst zwei Regeln, bevor du rechnest. „Allen drei zugestimmt“ heißt: bei jeder Aussage 1 oder 2. „Im Schnitt zugestimmt“ heißt: Mittelwert der drei Antworten höchstens 2. Es zählt nicht, ob du richtig liegst; deine Festlegung ist dein Vergleichspunkt.',
          denken: [
            'Lies die drei Aussagen pa31, pa32 und pa33 in der Einleitung der Übung.',
            'Lies die beiden Regeln noch einmal: Was verlangt „allen drei zugestimmt“, was verlangt „im Schnitt zugestimmt“?',
            'Schätz, wie viele Befragte unter die eine und wie viele unter die andere Regel fallen, und wähl eine Antwort.',
            'Sind in Schritt 5 alle Fragen richtig, steht deine Festlegung neben dem Ergebnis.',
          ] })] },
      { id: 'a4-1', art: 'code', titel: 'Wie viele stimmen allen drei zu?', wk: ['a4'], neu: true, bekannt: 'rec() aus Sitzung 5, frequency() mit Gewicht aus Sitzung 6',
        text: 'Die Vorlage baut zwei Indizes in einer Kette: <code>zustimmungen</code> zählt, wie vielen der drei Aussagen jemand zustimmt (0 bis 3), <code>kurz</code> ist der Mittelwert der drei Antworten. Führ sie im Journal aus: Sie zeigt die Zahl der Zustimmungen.',
        mehr: [
          denk('Was macht row_sums()?', { grund: 'v4-zaehlen',
            kurz: 'Die Vorlage hat drei Teile. Zuerst macht <code>rec()</code> aus jeder Aussage eine 0/1-Variable, du ⟪rekodierst|rekodieren⟫ sie also: 1 heißt zugestimmt (1 oder 2), 0 nicht. Dann zählt <code>row_sums(pick(…))</code> die Einsen je Person (<code>zustimmungen</code>, 0 bis 3). Eine solche Summe heißt ⟪Summenindex⟫. Daneben bildet <code>row_means()</code> den Mittelwert <code>kurz</code>. Zum Schluss zeigt <code>frequency()</code> die Zustimmungen, gewichtet.',
            denken: [
              'Lies die Regel in <code>rec()</code>: Welche Antworten werden zu 1, welche zu 0, was wird <code>NA</code>?',
              'Was heißt bei <code>zustimmungen</code> „allen drei zugestimmt“? In welcher Zeile der Tabelle steht das?',
              'Warum steht auch bei <code>row_sums()</code> ein <code>min_valid = 3</code>? Was wäre sonst mit jemandem, der eine Aussage übersprungen hat?',
              'Lies in der Ausgabe von <code>frequency()</code> die Spalte Valid %: den ⟪Anteil|relative-haeufigkeit⟫ an allen mit Wert.',
            ],
            verwechslung: 'Die 0 in <code>z31</code> heißt „stimmt nicht zu“, nicht „lehnt ab“: Nach der Regel in <code>rec()</code> wird auch „teils/teils“ (3) zu 0.' }),
          RSTUDIO] },
      { id: 'a4-2', art: 'aendern', titel: 'Wie viele stimmen im Schnitt zu?', block: 'a4-1',
        text: 'Ändere im Journal im Block aus Schritt 2 die gelb markierte Stelle <code>zustimmungen</code> in <code>kurz</code> und führ den Block erneut aus. Jetzt siehst du den Mittelwertindex. Er hat 13 mögliche Werte; R schreibt 1,33 als 1.33333333333333. „Im Schnitt Zustimmung“ heißt: Wert höchstens 2. Lies die Spalte ⟪Cum. %⟫ in der Zeile 2.',
        mehr: [denk('Was heißt Cum. %?', { grund: 'v4-kurz',
          kurz: 'Du tauschst im Journal nur die gelbe Stelle: <code>kurz</code> statt <code>zustimmungen</code>. Jetzt zeigt <code>frequency()</code> den Mittelwertindex. Ein Mittelwert aus drei Antworten von 1 bis 5 kann auch Drittelwerte haben; das sind 13 mögliche Werte.',
          denken: [
            'Führ den ganzen Block erneut aus; <code>kurz</code> wird in derselben Kette schon gebaut.',
            '„Im Schnitt Zustimmung“ heißt: Wert höchstens 2. Welche Werte gehören also dazu?',
            'Cum. % zählt die Prozente von oben bis zu dieser Zeile zusammen. In welcher Zeile stecken alle Werte bis einschließlich 2?',
          ],
          verwechslung: 'Für „höchstens“ liest du Cum. %, für „genau“ Valid %. Valid % in der Zeile 2 wären nur die mit genau 2.',
          zusatz: 'R schreibt 1,33 als 1.33333333333333.' })] },
      { id: 'a4-3', art: 'lesen', titel: 'Deuten: Warum im Schnitt mehr?',
        text: 'Warum sind es im Schnitt mehr als durchgehend? Denk an Person A und B, und überleg, welche Antworten jemand haben kann, der im Schnitt höchstens 2 hat, aber nicht allen drei Aussagen zustimmt.',
        mehr: [denk('Person A und B', { grund: 'v4a',
          kurz: 'Zwei Regeln, zwei Zahlen: „allen drei zugestimmt“ aus Schritt 2 und „im Schnitt zugestimmt“ aus Schritt 3. Hier überlegst du, warum die zweite Zahl größer ist. Zwei Beispielpersonen helfen dabei.',
          denken: [
            'Person A antwortet 1, 1 und 4, Person B 2, 2 und 2. Rechne für beide den Mittelwert aus.',
            'Prüf für beide die Regel „allen zugestimmt“ (bei jeder Aussage 1 oder 2): Wer erfüllt sie?',
            'Frag dich: Welche Antworten kann jemand haben, der im Schnitt höchstens 2 hat, aber nicht allen drei zustimmt?',
            'Formulier in einem Satz, was der Mittelwert mit den drei Antworten macht.',
          ],
          verwechslung: '„Im Schnitt Zustimmung“ heißt Wert höchstens 2, nicht genau 2: Dazu gehören auch 1, 1,33 und 1,67.' })] },
      { id: 'a4-4', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.QUESTIONS.a4.map(q => q.id), 'a4'),
        mehr: [denk('Wo lese ich das ab?', { grund: 'v4-ergebnis',
          kurz: 'Du hältst drei Dinge fest: zwei Prozentzahlen aus den Ausgaben von Schritt 2 und 3 und eine Begründung. Nimm die Ausgaben so, wie die Vorlage sie rechnet.',
          denken: [
            '<b>Allen drei zugestimmt:</b> Ausgabe von Schritt 2, Zeile 3, Spalte Valid %. Die Zeile 0 sind die, die keiner Aussage zustimmen.',
            '<b>Im Schnitt zugestimmt:</b> Ausgabe von Schritt 3, Zeile 2, Spalte Cum. %.',
            '<b>Warum im Schnitt mehr:</b> deine Überlegung aus Schritt 4 mit Person A und B.',
          ],
          verwechslung: 'Valid % und Cum. % verwechseln: In der Zeile 2 aus Schritt 3 ist Valid % nur der Anteil mit genau 2.' })] },
    ],
    plenum: 'Ist jemand populistisch, der zwei Aussagen zustimmt, eine davon voll, und bei der dritten „teils/teils“ sagt? Welche Regel passt besser zum Begriff: Mittelwert oder „allen zugestimmt“?',
    ohneGrafik: 'Diese Übung hat keine Grafik. Alle Zahlen stehen in den Ausgaben von Schritt 2 und Schritt 3.' },

  { id: 'u3', n: 5, uebung: true, titel: 'Wer bekommt einen Wert? Strenger und lockerer', grund: 'gu3',
    frage: 'Wie viele Befragte bekommen einen Populismus-Index, wenn man alle sieben Antworten verlangt, und wie viele mit mindestens fünf?',
    ziel: 'du kannst sagen, wie viele Befragte mit <code>min_valid = 7</code> und mit <code>min_valid = 5</code> einen Indexwert bekommen und wer mit der lockereren Regel dazukommt.',
    info: 'In Aufgabe 1, Teil 3 hast du an fünf Zeilen entschieden, wer nach der Regel „mindestens fünf gültige Antworten“ einen Wert bekommt. Jetzt zählst du das für alle Befragten, einmal streng und einmal lockerer. Personen zählst du ohne Gewicht.',
    schritte: [
      { id: 'u3-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: vorL('u3'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'v1-streng',
          kurz: 'Du schätzt, wie viele Befragte einen Indexwert dazubekommen, wenn die Regel lockerer wird. Es zählt nicht, ob du richtig liegst; deine Festlegung ist dein Vergleichspunkt für Schritt 2 und 3.',
          denken: [
            'Streng heißt: alle sieben Antworten gültig. Locker heißt: mindestens fünf. Wer kommt mit der lockeren Regel dazu?',
            'Überleg, wie oft jemand, der die sieben Aussagen vorgelegt bekommt, eine oder zwei davon auslässt: oft oder selten?',
            'Wähl eine Antwort. Sind in Schritt 4 alle Fragen richtig, steht die Auflösung neben deiner Festlegung.',
          ],
          verwechslung: 'Wer die Fragen gar nicht bekommen hat (ein anderer Teil der Fragebögen), hat keine einzige Antwort. An ihm ändert keine Regel etwas.' })] },
      { id: 'a1-5', art: 'code', titel: 'Streng: alle sieben Antworten', wk: ['a1'], bekannt: 'row_means() aus Aufgabe 1',
        text: 'Die Vorlage verlangt alle sieben Antworten (<code>min_valid = 7</code>) und rechnet ohne Gewicht, denn hier zählst du Personen. Führ sie im Journal aus und lies in der Spalte <b>N</b>, wie viele Befragte einen Wert bekommen.',
        mehr: [
          denk('Was macht row_means()?', { grund: 'v1b',
            kurz: 'Bisher hat jede Funktion eine ⟪Variable⟫ angeschaut, also eine Spalte. <code>row_means()</code> rechnet quer dazu, in der Zeile eines ⟪Falls|fall⟫: Es nimmt die Antworten einer Person auf die Fragen in <code>pick()</code> und bildet ihren Mittelwert. <code>min_valid</code> sagt, wie viele gültige Antworten jemand mindestens braucht.',
            denken: [
              'Was verlangt <code>min_valid = 7</code>? Wer bekommt damit keinen Wert?',
              'Lies in der Ausgabe von <code>describe(populismus)</code> die Spalte N: die Zahl der Befragten mit Wert. Missing daneben zählt die ohne Wert.',
              'Frag dich, warum hier ohne Gewicht gerechnet wird: Zählst du Personen, oder beschreibst du die Bevölkerung?',
            ],
            bild: 'RowMean', bildtext: 'Drei Befragte mit den vier Fragen zu Geflüchteten, zum Beispiel. Geh die Schritte durch und schalte <code>min_valid</code> um.',
            verwechslung: 'Ein ⟪fehlender Wert⟫ zählt nicht als 0; er fällt einfach weg. Ohne <code>min_valid</code> reicht eine einzige Antwort für einen Wert.' }),
          warum('Warum hier ohne Gewicht?', 'Wie viele Befragte einen Wert bekommen, beschreibt die Befragung selbst, nicht die Bevölkerung. Personen zählst du darum ohne Gewicht. Mit Gewicht stünde bei N die Summe der Gewichte.', 'v1-gewicht')] },
      { id: 'a1-6', art: 'aendern', titel: 'Weniger streng: mindestens fünf von sieben', block: 'a1-5', baustein: 'MinValid',
        text: 'Alle sieben zu verlangen ist streng. Lockere die Regel: Ändere im Journal im Block aus Schritt 2 die gelb markierte <code>7</code> in <code>5</code> (mindestens fünf von sieben) und führ den Block erneut aus. Wie viele Befragte bekommen jetzt einen Wert, und wer kommt dazu?',
        mehr: [denk('Wie streng soll min_valid sein?', { grund: 'v1-streng',
          kurz: 'Du lockerst die Regel: Statt aller sieben Antworten verlangt der Index nur noch mindestens fünf. Das ist die Regel, mit der auch die Vorlage in Aufgabe 1, Schritt 2 gerechnet hat. Eine verbreitete Faustregel ist: mindestens zwei Drittel der Items, bei sieben also 5.',
          denken: [
            'Such im Block aus Schritt 2 die gelbe <code>7</code> und setz <code>5</code> ein.',
            'Führ den ganzen Block erneut aus und lies wieder die Spalte N. Vergleich sie mit dem N aus Schritt 2 und mit deiner Festlegung.',
            'Frag dich, was <code>min_valid</code> genau regelt: Wer bekommt mit 5 einen Wert, wer weiterhin nicht?',
          ],
          verwechslung: 'Eine lockere Regel ist nicht falsch, sondern eine Entscheidung: Zu streng, und viele bekommen keinen Wert; zu locker, und manche Werte beruhen auf einer einzigen Antwort. Regel und n gehören in den Bericht.' })] },
      { id: 'a1-7', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.u3, 'u3'),
        mehr: [denk('Wo lese ich das ab?', { grund: 'v1-wer',
          kurz: 'Du hältst drei Dinge fest: zwei Personenzahlen aus der Ausgabe ohne Gewicht und, wer mit der lockereren Regel dazukommt.',
          denken: [
            '<b>Wert mit <code>min_valid = 7</code>:</b> Ausgabe von Schritt 2, Spalte N.',
            '<b>Wert mit <code>min_valid = 5</code>:</b> dieselbe Spalte, nachdem du in Schritt 3 die Zahl geändert und den Block erneut ausgeführt hast. Nicht das N aus Aufgabe 1: Das ist mit Gewicht.',
            '<b>Wer dazukommt:</b> Denk an Teil 3 in Aufgabe 1, Schritt 1.',
          ],
          verwechslung: 'N und Missing verwechseln: N zählt die Befragten mit Wert, Missing die ohne.' })] },
    ],
    ohneGrafik: 'Alle Zahlen stehen in der Ausgabe von Schritt 2, einmal mit 7 und einmal mit 5. Das Bild in Schritt 3 hat eine Textfassung.' },

  { id: 'u4', n: 6, uebung: true, titel: 'Gegenprobe und Bericht', grund: 'gu4',
    frage: 'Stimmt „Alpha if Deleted“, und wie fasst du den Populismus-Index in einem Satz für einen Bericht zusammen?',
    ziel: 'du hast α ohne die schwächste Aussage selbst nachgerechnet und kannst den Index mit Items, Richtung, Regel, n und α berichten.',
    info: 'In Aufgabe 2 hast du α und „Alpha if Deleted“ abgelesen. Hier rechnest du α ohne eine Aussage selbst nach und schreibst einen Satz für einen Bericht.',
    schritte: [
      { id: 'u4-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: vorL('u4'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'v2-gegenprobe',
          kurz: 'Du schätzt, was mit der Zahl der Befragten passiert, wenn in <code>reliability()</code> eine Aussage fehlt. Es zählt nicht, ob du richtig liegst; deine Festlegung ist dein Vergleichspunkt für Schritt 2.',
          denken: [
            'Frag dich: Mit welchen Befragten rechnet <code>reliability()</code>, mit allen oder nur mit einem Teil? Und ändert sich das, wenn eine Aussage gar nicht mehr verlangt wird?',
            'Wähl eine Antwort. Sind in Schritt 4 alle Fragen richtig, steht die Auflösung neben deiner Festlegung.',
          ],
          verwechslung: 'Hier geht es um N in <code>reliability()</code>, ohne Gewicht, nicht um N aus Aufgabe 1 mit Gewicht.' })] },
      { id: 'a2-2', art: 'code', titel: 'Gegenprobe ohne eine Aussage', wk: ['a2ohne'], bekannt: 'reliability() aus Aufgabe 2',
        text: 'Prüf nach, was „Alpha if Deleted“ bedeutet: Lösch in der Vorlage im Journal die markierte Aussage samt Komma und führ sie erneut aus.',
        mehr: [denk('Was prüfst du mit der Gegenprobe?', { grund: 'v2-gegenprobe',
          kurz: '„Alpha if Deleted“ sagt, wie hoch α ohne ein Item wäre. In der <b>Gegenprobe</b> rechnest du das nach: dieselbe Rechnung noch einmal, diesmal ohne die markierte Aussage.',
          denken: [
            'Die gelbe Stelle umfasst die Aussage samt Komma und Leerzeichen; lösch beides. Danach stehen in <code>reliability()</code> nur noch sechs Aussagen.',
            'Ohne <code>summary()</code> bekommst du die kurze Fassung: eine Zeile mit Cronbach\'s Alpha, McDonalds Omega und N. Lies „Cronbach\'s Alpha“.',
            'Vergleich die Zahl mit „Alpha if Deleted“ aus Aufgabe 2, in der Zeile der gelöschten Aussage.',
            'Schau auch auf N und vergleich mit deiner Festlegung aus Schritt 1: <code>reliability()</code> rechnet nur mit Befragten, die alle genannten Aussagen beantwortet haben.',
          ],
          bild: 'AlphaOhneBeispiel',
          verwechslung: 'Cronbach\'s Alpha und McDonalds ω stehen in derselben Zeile. Gefragt ist α.' })] },
      { id: 'a2-3', art: 'lesen', titel: 'Berichten: der Index in einem Satz',
        text: 'Schreib einen Satz für einen Bericht über den Populismus-Index. Er nennt:<ul style="margin:4px 0 0;padding-left:20px"><li>aus welchen Aussagen der Index besteht,</li><li>wofür ein hoher Wert steht,</li><li>wer einen Wert bekommt: die Regel (mindestens fünf von sieben) und n aus Übung 3,</li><li>wie hoch α ist, und ob du eine Aussage streichst.</li></ul>',
        mehr: [denk('Was gehört in den Bericht?', { grund: 'v2-behalten',
          kurz: 'Wer deinen Index nicht selbst gebaut hat, braucht vier Angaben: Items, Richtung, Regel mit n und α. Hast du eine Aussage gestrichen, nennst du das mit Grund.',
          denken: [
            'Items: pa29 bis pa35, oder ohne die gestrichene Aussage.',
            'Richtung: Wofür steht die 1? Was heißt dann ein niedriger Indexwert?',
            'Regel und n: aus Übung 3, ohne Gewicht.',
            'α: aus Aufgabe 2 oder, wenn du streichst, aus Schritt 2.',
          ],
          verwechslung: 'Das gewichtete N aus Aufgabe 1 als n berichten. Wie viele einen Wert haben, zählst du ohne Gewicht.' })] },
      { id: 'u4-f', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.u4, 'u4'),
        mehr: [denk('Wo lese ich das ab?', { grund: 'v2-gegenprobe',
          kurz: 'Du hältst α ohne die gelöschte Aussage fest, aus der Ausgabe von Schritt 2.',
          denken: ['<b>α ohne die Aussage:</b> Schritt 2, Zeile „Cronbach\'s Alpha =“. Nicht ω daneben, und nicht die Trennschärfe aus Aufgabe 2.'],
          zusatz: 'R schreibt Kommazahlen mit Punkt: <code>0.123</code> heißt 0,123.' })] },
      { id: 'a2-5', art: 'nachher', titel: 'Im Bild: α ohne jede Aussage und die echte Korrelationsmatrix', baustein: 'AlphaOhne',
        text: 'Das erste Bild zeigt für jede der sieben Aussagen, wie hoch α ohne sie wäre, das zweite die Korrelationsmatrix der sieben Aussagen. Darunter steht ein Mustersatz für den Bericht; vergleich ihn mit deinem Satz aus Schritt 3.',
        mehr: [denk('Wie lese ich die Bilder?', { grund: 'v2-gegenprobe',
          kurz: 'Die Bilder erscheinen erst nach dem Prüfen. Das erste ist gebaut wie das Beispiel zur Verbundenheit in Verstehen, das zweite wie die Matrix in Aufgabe 2, Teil 3 und 4.',
          denken: [
            'Such die gestrichelte Linie: Sie ist α mit allen sieben Aussagen. Reicht ein ⟪Balken|balkendiagramm⟫ über die Linie hinaus?',
            'Schau auf die Achse: Sie beginnt nicht bei 0, damit die kleinen Unterschiede sichtbar sind.',
            'In der Matrix: Welche Aussage hat in Zeile und Spalte die kleinsten Zahlen?',
          ],
          verwechslung: 'Eine Achse, die nicht bei 0 beginnt, lässt kleine Unterschiede groß aussehen. Lies die Zahlen, nicht nur die Längen.' })] },
    ],
    ohneGrafik: 'α steht in der Textausgabe von Schritt 2. Die Bilder in Schritt 5 haben eine Textfassung und eine Tabelle.' },
];

/* ---------- Weiter, wenn du magst ---------- */
const FREI = {
  a1: [
    { stufe: 'Abwandeln', text: 'Ändert sich der Mittelwert, wenn du alle sieben Antworten verlangst?', tipp: 'Setz in deinem Block aus Schritt 2 <code>min_valid = 7</code> und vergleich Mean.' },
    { stufe: 'Erweitern', text: 'Welche Seite ist im Populismus-Index höher, der Westen oder der Osten, und um wie viel?', tipp: 'Häng an Vorlage 2 aus Schritt 2 noch <code>%&gt;% summary()</code> an: Dann stehen die Mittelwerte beider Gruppen, ihr Unterschied und das ⟪Konfidenzintervall⟫ da. Denk an die Richtung des Index.' },
  ],
  a2: [
    { stufe: 'Abwandeln', text: 'Wie hoch ist α für nur drei der sieben Aussagen?', tipp: '<code>reliability(pa31, pa32, pa33)</code>. Vergleich α mit dem Wert für alle sieben: Was macht die Zahl der Items mit α?' },
    { stufe: 'Eigene Frage', text: 'Wie zuverlässig messen die vier Fragen zu Geflüchteten (mp16 bis mp19) zusammen?', tipp: '<code>reliability(mp16, mp17, mp18, mp19) %&gt;% summary()</code>. Zeigen alle vier in dieselbe Richtung? Bei allen heißt 1 „Risiko überwiegt“.' },
  ],
  a3: [
    { stufe: 'Abwandeln', text: 'Was passiert mit α, wenn du nur eine der beiden Aussagen umpolst?', tipp: 'Tausch in deinem Block aus Schritt 4 nur <code>mm02</code> gegen <code>mm02_um</code>. Wie sehen die Trennschärfen jetzt aus?' },
    { stufe: 'Erweitern', text: 'Was passiert mit dem Index, wenn man das Umpolen vergisst?', tipp: 'Bilde in einem <code>mutate()</code> zwei Indizes mit <code>row_means(pick(…), min_valid = 5)</code>: einmal mit <code>mm02_um</code> und <code>mm05_um</code>, einmal mit <code>mm02</code> und <code>mm05</code>. Vergleich beide mit <code>describe(…, weights = wghtpew)</code>.' },
  ],
  a4: [
    { stufe: 'Abwandeln', text: 'Wie viele stimmen keiner der drei Aussagen zu, und heißt das schon „Ablehnung“?', tipp: 'Lies in Schritt 2 die Zeile 0. Schau in die Regel von <code>rec()</code>: Was passiert mit „teils/teils“ (3)?' },
    { stufe: 'Eigene Frage', text: 'Stimmen im Osten mehr Befragte allen drei Aussagen zu als im Westen?', tipp: 'Bilde <code>zustimmungen</code> wie in der Vorlage aus Schritt 2; das <code>mutate()</code> bleibt. Statt <code>frequency()</code>: <code>crosstab(zustimmungen, eastwest, percentages = "col", weights = wghtpew)</code>.' },
  ],
  u3: [
    { stufe: 'Abwandeln', text: 'Wie viele Befragte bekommen einen Wert, wenn du nur vier von sieben Antworten verlangst?', tipp: 'Setz in deinem Block aus Schritt 2 <code>min_valid = 4</code>. Nach der Zwei-Drittel-Regel ist 4 zu locker, nach „mehr als die Hälfte“ gerade noch erlaubt.' },
  ],
};

/* ---------- Eigene Schrittart: im Journal ändern (Schritt ohne eigene Vorlage) ----------
   Öffnet den Block des genannten Schritts im Journal (über dessen „→ Journal“-Knopf) und lässt den Schritt abhaken. */
function aendern(s, H) {
  const div = document.createElement('div'); div.className = 'aendern';
  const t = TASKS.find(x => x.schritte.some(y => y.id === s.block));
  const nr = t ? t.schritte.findIndex(y => y.id === s.block) + 1 : '';
  div.innerHTML = `<div style="margin-top:8px"><button type="button" class="knopf hell">Block aus Schritt ${nr} im Journal öffnen</button></div>
    <label class="erledigt"><input type="checkbox" ${H.S.fertig[s.id] ? 'checked' : ''}> Im Journal geändert und erneut ausgeführt</label>`;
  div.querySelector('button').onclick = () => document.querySelector(`#${s.block} .ins-journal`)?.click();
  div.querySelector('input').onchange = e => H.fertig(s.id, e.target.checked);
  return div;
}

/* ---------- Eigene Schrittart: Bild nach dem Prüfen ----------
   Nur Text und Baustein (die Engine setzt beide); der Baustein meldet den Schritt beim Aufklappen als erledigt. */
const nachher = () => document.createDocumentFragment();

return { TASKS, FREI, typen: { aendern, nachher } };
};
