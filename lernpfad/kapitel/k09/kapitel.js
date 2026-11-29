/* Kapitel 9 „Lineare Regression“: Aufgaben, Zusatzinfos und eigene Schrittarten für die Lernpfad-Engine.
   Kursplan (26.11.2026, docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md §3.11; Regeln docs/entwicklung/arbeitsregeln/regeln.md):
   Kern im Reiter „Aufgaben“ (etwa 45 Minuten; neu gebaut: Regressionsgerade nach den kleinsten Quadraten mit dem Residuum, Steigung und
   Konstante, R² als gesparter Anteil der Quadrate; die Varianz (seit 29.11.2026 in Sitzung 7, Aufgabe 1 gebaut) kommt als Bild wieder (Quadrate um den Mittelwert); das Band um die Gerade als typischer
   Fehler frischt das Band aus Sitzung 4 auf; aufgefrischt außerdem Mittelwert als Wippe (Sitzung 3), Streudiagramm (Sitzung 6),
   p-Wert und Konfidenzintervall (Sitzung 5 und 7, eine Frage)):
     Aufgabe 1 (a1)  Vertrauen in den Bundestag und Zufriedenheit mit der Demokratie. Zum Anfassen „die Gerade mit den kleinsten
                     Quadraten“ (eigene Gerade, Quadratsumme klein machen, Steigung und Konstante ablesen), linear_regression() in R,
                     Fragen a1a, a1b, a1d, a1g.
     Aufgabe 2 (a2)  Wie gut trifft die Gerade? Zum Anfassen „besser als der Mittelwert?“ (waagerechte Linie mit den kleinsten Quadraten,
                     Varianz; gesparter Anteil, R²; das Band um die Gerade), dieselbe Regression für Model Summary, Fragen a2a, a2b, a2c.
   Übungsaufgaben (uebung: true, freiwillig; kein Kern baut auf ihnen auf):
     Übung 1 (a3)  Für wen liegt die Gerade daneben? (gleiche Fehlervarianz, Levene; bisher Aufgabe 3)
     Übung 2 (a4)  Links, Mitte, rechts (Linearität; bisher Zusatzaufgabe 4)
     Übung 3 (u3)  Die Gerade sehen und von Hand vorhersagen (bisher a1-p, a1-w, a1-3; Fragen a1c, a1e, a1f)
     Übung 4 (u4)  Vertrauen oder Schicht: steil heißt nicht gut (bisher a2-p, a2-2, a2-3; Fragen a2d, a2e, a2f)
   Schritt- und Fragen-Ids bleiben; neu sind u3-f, u4-f, die Frage a1g (QUESTIONS_LERNPFAD) und die Aufgaben u3, u4. Weggefallen sind die
   Lesen-Schritte a1-2 (steht jetzt im Text von a1-1) und a1-4 (im Text der Fragen).
   Fragen je Abschnitt aus KERN_FRAGEN (content.ts); Wortlaut aus TEXT_LERNPFAD; Übung 1 und 2 rücken danach um einen Schritt nach.
   Funktionen im Kern (27.11.2026, .superpowers/sdd/funktionen/auftrag.md): A2 Schritt 2 hat die Vorlage a2b_lp (to_label(), geom_boxplot()
   und stat_summary() am Beispiel aus Verstehen, Lebenszufriedenheit nach Lage), nur im Lernpfad (TEMPLATES_LERNPFAD in content.ts).
   Wird nach daten.js geladen; die Engine ruft window.KAPITEL(hilfen) einmal auf. */
'use strict';
window.KAPITEL = ({ D, T, esc, warum, denk }) => {
// Vorlage nur im Lernpfad (A2: Boxplots mit dem Mittelwert je Stufe); T ist D.TEMPLATES.
Object.assign(T, D.TEMPLATES_LERNPFAD);
// Barrierefreiheit Stufe 2a (28.11.2026): neutrale Bildbeschreibung je Vorlage mit Grafik, „Was steht wo“ (Achsen, Felder, Farben, Linien).
// Die Engine zeigt sie unter der Grafik im Journal in „Grafik als Tabelle“, über den Vorlagen-Schlüssel des Blocks. Lösungsschutz:
// kein Befund, nach dem eine Frage oder ein Arbeitsauftrag fragt; die Zahlen dazu stehen in der Tabelle, die R zur Laufzeit bildet.
D.BILDTEXTE = {
  a1p: 'Streudiagramm: Waagrecht steht das Vertrauen in den Bundestag (1 bis 7), senkrecht die Zufriedenheit mit der Demokratie nach dem Umpolen (1 bis 6). Jeder Punkt ist eine Person, leicht gestreut (geom_jitter()) und blass (alpha = 0.2). Die blaue Linie ist die Gerade der linearen Regression (geom_smooth() mit method = "lm"); das graue Band um sie zeigt, wie unsicher ihre Lage ist.',
  frei_a3: 'Ein Boxplot je Stufe des Vertrauens in den Bundestag. Waagrecht stehen die sieben Stufen (die beiden Enden mit Wörtern), senkrecht das Residuum: Antwort minus Vorhersage, 0 heißt genau getroffen. Die Box reicht vom unteren bis zum oberen Quartil, der Strich in der Box ist der Median, die Whisker reichen bis zum letzten Wert innerhalb von anderthalb Boxlängen; einzelne Punkte dahinter sind Ausreißer.',
  a2b_lp: 'Ein Boxplot je Stufe der wirtschaftlichen Lage, nach dem Umpolen von SEHR SCHLECHT links bis SEHR GUT rechts. Senkrecht steht die Lebenszufriedenheit (0 bis 10). Die Box reicht vom unteren bis zum oberen Quartil, der Strich in der Box ist der Median, die Whisker reichen bis zum letzten Wert innerhalb von anderthalb Boxlängen; einzelne Punkte dahinter sind Ausreißer. Der große rote Punkt in jeder Box ist der Mittelwert der Stufe (stat_summary()).',
};

// Vorlagentitel nennen die Aufgaben der Atlas-Seite; im Lernpfad sind diese Vorlagen Übungen (Gegenlesung K09, F12).
// Das Skript zum Mitnehmen (SCRIPT in content.ts) behält die Titel der Atlas-Seite.
for (const [k, n] of [['a1p', 'Übung 3'], ['a1r', 'Übung 3'], ['a3', 'Übung 1'], ['a4', 'Übung 2'], ['a4r', 'Übung 2']]) T[k].title = T[k].title.replace(/^Aufgabe \d/, n);

/* ---------- Fragen: Texte an die Schritte dieser Seite anpassen ----------
   TEXT (TEXT_LERNPFAD in content.ts) ersetzt je Frage Wortlaut für Wortlaut, auch in den Optionen. In Übung 1 und 2 ist
   „Erst festlegen“ Schritt 1; alle Schritte der Atlas-Seite rücken dort um eins nach (seite). */
const seite = s => typeof s !== 'string' ? s : s.replace(/Schritt (\d+)/g, (_, n) => `Schritt ${+n + 1}`);
const TEXT = D.TEXT_LERNPFAD;
const umschreiben = (s, paare) => typeof s !== 'string' ? s : paare.reduce((t, [a, b]) => t.split(a).join(b), s);
const ALLE = Object.fromEntries([...Object.values(D.QUESTIONS).flat(), ...D.QUESTIONS_LERNPFAD.a1].map(q => [q.id, q]));
const frage = (id, abschnitt) => {
  const q = ALLE[id];
  const u = s => { const t = umschreiben(s, TEXT[id] ?? []); return abschnitt === 'a3' || abschnitt === 'a4' ? seite(t) : t; };
  return {
    ...q,
    label: u(q.label), help: u(q.help), right: u(q.right), hint: u(q.hint), short: u(q.short),
    ...(q.options ? { options: q.options.map(o => ({ ...o, label: u(o.label) })) } : {}),
    ...(q.special ? { special: q.special.map(x => ({ ...x, text: u(x.text) })) } : {}),
    ...(q.wrong ? { wrong: Object.fromEntries(Object.entries(q.wrong).map(([o, v]) => [o, u(v)])) } : {}),
  };
};
const fragen = (ids, abschnitt) => ids.map(id => frage(id, abschnitt));

/* ---------- Hilfe in drei Stufen (Engine: D.HINTS[Aufgaben-Id]) ---------- */
D.HINTS = D.HINTS_LERNPFAD;
// Fehlerhilfe: Der Satz über die Code-Werkstatt gilt im Lernjournal nicht.
D.ERROR_HELP = D.ERROR_HELP.map(r => ({ ...r, helps: r.helps.map(p => typeof p === 'string'
  ? p.replace('In der Code-Werkstatt startet jede Vorlage frisch; das Umpolen muss in jeder Vorlage stehen, die ', 'Eine Pipe-Kette ohne allbus <- speichert nichts; darum muss das Umpolen in jeder Vorlage stehen, die ')
  : p) }));

/** Festlegung mit Auflösung (erscheint, sobald alle Fragen der Aufgabe richtig sind). */
const P = v => ({ ...v, aufloesung: v.resolution });

const RSTUDIO = warum('Lieber in RStudio?', 'Dann führst du dort vorher den Startblock aus (Pakete laden, ALLBUS einlesen). Danach kopierst du die Vorlage mit <b>Kopieren</b> in dein ⟪Skript⟫.<pre>' + esc(T.start.code) + '</pre>', 'r1');
const INFO_A1 = 'Der ALLBUS fragt, wie zufrieden man mit der Demokratie in Deutschland ist (<code>ps03</code>, 1 = sehr zufrieden … 6 = sehr unzufrieden), und wie viel Vertrauen man in den Bundestag hat (<code>pt03</code>, 1 = gar kein Vertrauen … 7 = großes Vertrauen). Bei ps03 heißt eine kleine Zahl „zufrieden“. Die Vorlagen polen darum um: In <code>demo</code> heißt 6 „sehr zufrieden“.';

/* ---------- Aufgaben ---------- */
const TASKS = [
  { id: 'a1', n: 1, titel: 'Vertrauen in den Bundestag und Zufriedenheit mit der Demokratie', pflicht: true, grund: 'g1',
    frage: 'Wie viel zufriedener mit der Demokratie sind Menschen, die dem Bundestag mehr vertrauen?',
    ziel: 'du hast an einem Beispiel selbst gefunden, welche Gerade die Regression durch die Punkte legt (die mit den kleinsten Quadraten) und was Steigung und Konstante sind, und kannst beide für die echten Befragten aus R ablesen und in einem Satz deuten.',
    info: INFO_A1,
    infoMehr: [warum('Alle Zahlen gewichtet', 'Alle Zahlen aus dem ALLBUS sind in diesem Kapitel gewichtet (<code>weights = wghtpew</code>, kennst du aus Sitzung 6), genau wie die Ausgabe deiner Vorlagen.', 'r1')],
    schritte: [
      { id: 'a1-z', art: 'bild', titel: 'Zum Anfassen: die Gerade mit den kleinsten Quadraten', baustein: 'AnfassenGerade', haken: 'Alle Teile erledigt',
        text: 'Wie legt eine ⟪lineare Regression|lineare-regression⟫ die Gerade durch ein ⟪Streudiagramm⟫? Bevor R rechnet, probierst du es an acht Personen aus: Du ziehst eine eigene Gerade, machst die Quadrate ihrer Abstände möglichst klein und liest dann die zwei Zahlen ab, die jede Gerade beschreiben. Jede Aufgabe prüfst du mit <b>Prüfen</b>.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k2-quadrate',
          kurz: 'Du legst selbst eine Gerade durch acht Punkte und siehst, wie weit jede Person danebenliegt: ihr ⟪Residuum⟫. Quadriert und zusammengezählt ergibt das die Quadratsumme. Die Regression nimmt die Gerade, bei der sie am kleinsten ist. Das Beispiel verrät nichts über die echten Befragten.',
          denken: [
            'Teil 1: Liegen links und rechts etwa gleich viele Punkte über und unter deiner Geraden?',
            'Teil 2: Welches Quadrat ist am größten? Wohin müsste die Gerade, damit es kleiner wird, ohne dass andere stärker wachsen?',
            'Teil 3: Geh auf der grünen Geraden eine Stufe nach rechts: Wie viel höher liegt sie? Und wo trifft ihre Verlängerung die senkrechte Achse?',
          ],
          verwechslung: 'Die beste Gerade muss keinen Punkt genau treffen. Sie liegt so, dass die Quadrate zusammen am kleinsten sind.' })] },
      { id: 'a1-1', art: 'code', titel: 'Die Gerade in Zahlen', wk: ['a1'], neu: true, bekannt: 'rec() aus Sitzung 6, summary() aus Sitzung 7',
        text: 'Jetzt rechnet R die Gerade mit den kleinsten Quadraten für die echten Befragten aus. Die Vorlage polt ps03 um und rechnet die Regression von <code>demo</code> auf pt03, gewichtet. Neu ist <code>linear_regression()</code> mit der Formel <code>demo ~ pt03</code>: links, was vorhergesagt wird, rechts, woraus. Führ sie im Journal aus. In der Tabelle Coefficients steht in der Spalte <b>B</b> die ⟪Konstante⟫ (Zeile <code>(Intercept)</code>) und die ⟪Steigung|regressionskoeffizient⟫ (Zeile <code>pt03</code>); in derselben Zeile stehen Sig. und das 95%-⟪Konfidenzintervall⟫ der Steigung.',
        mehr: [denk('Was macht die Vorlage, und wo steht was?', { grund: 'k1-ablesen',
          kurz: 'Die Vorlage hat zwei Teile. Erst polt <code>rec(ps03, rules = "rev")</code> die Zufriedenheit um: In <code>demo</code> heißt 6 „sehr zufrieden“. Dann rechnet <code>linear_regression()</code> die Gerade, gewichtet. Die Formel <code>demo ~ pt03</code> liest du als „demo aus pt03“: links die abhängige Variable (AV), rechts die unabhängige (UV, in der Regression auch <b>⟪Prädiktor⟫</b>).',
          denken: [
            'Such die Tilde <code>~</code>: Was steht links, was rechts?',
            'Schau oben in die Ausgabe: Steht dort <code>- Weights: wghtpew</code>? Dann ist das ⟪Gewicht⟫ dabei.',
            'Such den Abschnitt Coefficients und darin die Spalte <b>B</b>. In der Zeile <code>(Intercept)</code> steht die Konstante, in der Zeile <code>pt03</code> die Steigung.',
            'Lies in der Zeile <code>pt03</code> weiter nach rechts: Sig. ist der ⟪p-Wert⟫, 95% CI Lower und Upper sind die Grenzen des Konfidenzintervalls.',
          ],
          verwechslung: 'In jeder Zeile stehen mehrere Zahlen nebeneinander. Für die Gerade zählt die Spalte B, nicht Beta und nicht Std. Error.' }),
          RSTUDIO] },
      { id: 'a1-5', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.a1, 'a1'),
        text: 'Für die Deutung der Steigung hilft das Bild aus Schritt 1, Teil 3: Dort hast du den Anstieg je Stufe an einer Geraden abgelesen.',
        mehr: [denk('Wo lese ich das ab?', { grund: 'k1-ergebnis',
          kurz: 'Alle Zahlen stehen in der Ausgabe von Schritt 2, Abschnitt Coefficients. Die Deutungen bereitest du mit dem Bild aus Schritt 1 vor.',
          denken: [
            '<b>Konstante und Steigung:</b> Ausgabe aus Schritt 2, Spalte B, Zeilen <code>(Intercept)</code> und <code>pt03</code>. Gib sie so ein, wie R sie zeigt.',
            '<b>Was die Steigung bedeutet:</b> Was ändert sich an der Vorhersage, wenn pt03 um eine Stufe steigt, und in welcher Einheit? Achte auf „vorhergesagt“ und „dadurch“.',
            '<b>Sig. und Konfidenzintervall:</b> Was sagt der p-Wert aus Sitzung 5, was das Intervall aus Sitzung 7, hier für die Steigung?',
          ],
          verwechslung: 'Neben B stehen ⟪Beta⟫ und Std. Error. Für Konstante und Steigung zählt nur die Spalte B.' })] },
    ],
    ohneGrafik: 'Das Element in Schritt 1 hat eine Textfassung und eine Tabelle. Alle Zahlen, nach denen gefragt wird, stehen in der Textausgabe von Schritt 2.' },

  { id: 'a2', n: 2, titel: 'Wie gut trifft die Gerade?', pflicht: true, grund: 'g2',
    frage: 'Um wie viel besser sagt das Vertrauen in den Bundestag die Zufriedenheit mit der Demokratie vorher als der Mittelwert allein?',
    ziel: 'du hast an einem Beispiel die Varianz aus Sitzung 7 als Quadrate um den Mittelwert wiedergefunden, selbst gebaut, was R² misst (den Anteil, den die Gerade davon spart) und was das Band um die Gerade zeigt, und kannst R² und den Standardfehler der Schätzung für die echten Befragten ablesen und deuten.',
    info: 'In Aufgabe 1 hast du die Gerade für das Vertrauen in den Bundestag gerechnet. Jetzt prüfst du, wie gut sie trifft. Der Maßstab ist die einfachste Vorhersage ohne UV: allen denselben Wert.',
    schritte: [
      { id: 'a2-z', art: 'bild', titel: 'Zum Anfassen: besser als der Mittelwert?', baustein: 'AnfassenGuete', haken: 'Alle Teile erledigt',
        text: 'Was „gut trifft“ heißt, probierst du an denselben acht Personen aus wie in Aufgabe 1: erst eine Vorhersage ohne die Lage, dann mit der Geraden. Du findest die beste waagerechte Linie, schätzt, wie viel die Gerade an Quadratfläche spart, und vergleichst zwei Bänder. Jede Aufgabe prüfst du mit <b>Prüfen</b>.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'kv-varianz',
          kurz: 'Ohne UV bleibt nur eine waagerechte Linie. Ihre Quadrate fassen zusammen, wie stark die Personen streuen; mit der Geraden werden die Quadrate kleiner. Wie viel kleiner, als Anteil, ist ⟪R²|r-quadrat⟫. Das Beispiel verrät nichts über die echten Befragten.',
          denken: [
            'Teil 1: Wo werden die Quadrate über und unter der Linie zusammen am kleinsten? Denk an die Wippe aus Sitzung 3.',
            'Teil 2: Leg die beiden Balken übereinander: Welcher Teil des oberen fehlt beim unteren?',
            'Teil 3: Miss die beiden Bänder senkrecht, von der Linie bis zum Rand.',
          ],
          verwechslung: 'Gespart wird an der Quadratsumme, nicht an den Residuen selbst: Zusammengezählt ergeben die Residuen bei beiden Linien 0.' })] },
      { id: 'a2-1', art: 'code', titel: 'Wie gut trifft die Gerade mit dem Vertrauen?', wk: ['a2', 'a2b_lp'], bekannt: 'to_label() und der Boxplot aus Sitzung 4',
        text: 'Führ die Vorlage aus, wie sie ist. Sie rechnet dieselbe Regression wie Aufgabe 1; das Umpolen steht wieder drin, weil die Kette mit der ⟪Pipe⟫ aus Aufgabe 1 <code>demo</code> nicht gespeichert hat. Lies im Abschnitt Model Summary <b>R Square</b> und den ⟪Standardfehler der Schätzung|standardfehler-schaetzung⟫ (<b>Std. Error of the Estimate</b>). In Descriptive Statistics steht die ⟪Standardabweichung⟫ von demo: das Band um den Mittelwert.<p style="margin:8px 0 0">Vorlage 2 zeigt im Bild, was eine Gerade erfasst und was übrig bleibt, an einem anderen Paar als in Vorlage 1: die Lebenszufriedenheit nach der eigenen wirtschaftlichen Lage (das Beispiel aus Verstehen), ohne Gewicht. Für das Vertrauen schaust du in Übung 1 selbst nach, bei wem die Gerade weiter danebenliegt. <code>to_label(lage)</code> schreibt die Stufen an die Achse, <code>geom_boxplot()</code> zeichnet je Stufe einen ⟪Boxplot⟫ wie in Sitzung 4, und <code>stat_summary(fun = mean, …)</code> setzt den Mittelwert jeder Stufe als roten Punkt dazu. Steigen die roten Punkte etwa gleichmäßig, passt eine Gerade. Die Boxen zeigen, wie weit die Befragten derselben Stufe trotzdem auseinanderliegen.</p>',
        mehr: [denk('Was sagen R² und der Std. Error of the Estimate?', { grund: 'k2-vorlage',
          kurz: '<b>R²</b> (erklärter Varianzanteil) ist das, was du in Teil 2 von Schritt 1 geschätzt hast. <b>Std. Error of the Estimate</b> ist die halbe Breite des Bands um die Gerade, in Punkten der Zufriedenheit, wie in Teil 3.',
          denken: [
            'Such den Abschnitt Model Summary: Dort stehen R Square und Std. Error of the Estimate.',
            'Such in Descriptive Statistics die Standardabweichung von demo: So weit läge man mit dem Mittelwert allein typischerweise daneben.',
            'Vergleich die beiden Zahlen: Welches Band ist schmaler?',
            'Vorlage 2: Jede Box ist die mittlere Hälfte der Befragten einer Stufe, der rote Punkt ihr Mittelwert. Vergleich, wie weit die roten Punkte von links nach rechts steigen und wie hoch die Boxen sind.',
          ],
          verwechslung: 'R und R Square stehen direkt untereinander. Lies die Zeilenbeschriftung genau, bevor du eine Zahl nimmst.' }),
          RSTUDIO] },
      { id: 'a2-4', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.a2, 'a2'),
        mehr: [denk('Wo lese ich das ab?', { grund: 'k2-ergebnis',
          kurz: 'Beide Zahlen stehen in der Ausgabe von Schritt 2, Model Summary. Die Deutung von R² bereitest du mit Teil 2 von Schritt 1 vor.',
          denken: [
            '<b>R²:</b> Zeile R Square. Gib es als Anteil ein, so wie R es zeigt, nicht in Prozent.',
            '<b>Was R² heißt:</b> Leg jede Möglichkeit neben die Balken aus Teil 2 von Schritt 1.',
            '<b>Standardfehler der Schätzung:</b> Zeile Std. Error of the Estimate, nicht die Standardabweichung von demo.',
          ],
          verwechslung: 'In der Ausgabe gibt es mehrere Zahlen mit „Std.“ im Namen. Lies die Zeilenbeschriftung genau.' })] },
    ],
    plenum: 'Das Vertrauen in den Bundestag sagt die Zufriedenheit mit der Demokratie gut vorher. Ist das eine Erklärung, oder fragen beide Fragen fast dasselbe? Bringt ein Argument für jede Seite mit.',
    ohneGrafik: 'Das Element in Schritt 1 hat eine Textfassung und eine Tabelle. Alle Zahlen, nach denen gefragt wird, stehen in der Textausgabe von Schritt 2. Das Bild aus Vorlage 2 ist ein Zusatz; keine Frage braucht es.' },

  { id: 'a3', n: 3, uebung: true, titel: 'Für wen liegt die Gerade daneben?', grund: 'g3',
    frage: 'Sagt das Vertrauen in den Bundestag die Zufriedenheit für alle gleich gut vorher, oder für manche viel schlechter?',
    ziel: 'du hast für jede Person das Residuum gebildet, seine Streuung je Stufe des Vertrauens verglichen und den Levene-Test gelesen. Du kannst sagen, ob die Voraussetzung gleicher Fehlervarianz hält und für wen die Gerade am weitesten danebenliegt.',
    info: INFO_A1,
    schritte: [
      { id: 'a3-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: P(D.PREDICTIONS.a3),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k3-fehlervarianz',
          kurz: 'Die Gerade sagt allen in einer Stufe des Vertrauens denselben Wert vorher. Wie weit die Befragten um diesen Wert streuen, kann von Stufe zu Stufe verschieden sein. Streuen sie überall gleich stark, heißt das <b>gleiche Fehlervarianz</b>. Du legst fest, für wen die Gerade wohl weiter danebenliegt. Es zählt nicht, ob du richtig liegst.',
          denken: [
            'Denk an die Menschen ganz ohne Vertrauen in den Bundestag: Wie einig sind sie sich wohl in ihrer Zufriedenheit mit der Demokratie?',
            'Denk dann an die Menschen mit großem Vertrauen: Wie einig sind sie sich?',
            'Wähl eine Antwort. Ob sie passt, siehst du in Schritt 3, wenn du die Streuung je Stufe liest.',
          ],
          verwechslung: 'Gleiche Fehlervarianz heißt nicht, dass die Gruppen gleich zufrieden sind. Es geht darum, wie weit die Menschen jeder Gruppe um die Gerade herum streuen.' })] },
      { id: 'a3-1', art: 'code', titel: 'Wie weit liegt jede Person neben der Geraden?', wk: ['a3'], neu: true, bekannt: 'mutate() aus Sitzung 5',
        text: 'Um zu sehen, für wen die Gerade danebenliegt, brauchst du für jede Person ihren Abstand zur Geraden. Die Vorlage bildet dafür die Vorhersage (Konstante + Steigung mal pt03) und das ⟪Residuum⟫ (beobachtet minus vorhergesagt). Noch stehen dort die Zahlen aus dem Beispiel in Verstehen (Lebenszufriedenheit nach Lage). Tausch im Journal die beiden markierten Zahlen gegen ⟪Konstante⟫ und Steigung aus Aufgabe 1, mit Punkt, und führ den Block aus. Zwei neue Werkzeuge helfen beim Vergleich: <code>group_by()</code> rechnet für jede Stufe des Vertrauens getrennt, <code>levene_test()</code> prüft, ob das Residuum überall gleich stark streut.',
        mehr: [denk('Was macht die Vorlage?', { grund: 'k3-vorlage',
          kurz: 'Die Vorlage hat drei Teile. Erst bildet sie für jede Person die <b>Vorhersage</b> (Konstante plus Steigung mal pt03) und das <b>Residuum</b>, kurz gesagt: beobachtet minus vorhergesagt. Dann beschreibt sie das Residuum für jede Stufe von pt03 getrennt, und zuletzt testet sie, ob es überall gleich stark streut.',
          denken: [
            'Such die zwei gelben Zahlen: Noch stehen dort Konstante und Steigung aus dem Beispiel der Lebenszufriedenheit. Tausch sie gegen die Konstante und die Steigung, die du in Aufgabe 1 abgelesen hast, mit Punkt.',
            'Lies <code>allbus &lt;- allbus %&gt;%</code>: Die neuen Spalten werden im ⟪Datensatz⟫ gespeichert, damit die beiden Pipe-Ketten darunter sie benutzen können.',
            'Lies <code>group_by(pt03)</code>: In wie viele Gruppen teilt es die Befragten, und was rechnet <code>describe()</code> danach für jede?',
            'Ganz unten steht <code>levene_test()</code>: Welche Variable wird verglichen, und was steht nach <code>group =</code>?',
          ],
          bild: 'GroupBy', bildtext: 'Zum Beispiel sechs Befragte: <code>group_by(pt03)</code> fasst alle mit derselben Antwort bei pt03 zu einer eigenen Gruppe zusammen.',
          verwechslung: 'Ein Komma in der Zahl, etwa <code>vorhersage = 3,570 + …</code>: R meldet keinen Fehler, liest aber nur 3 und bildet aus dem Rest eine eigene, unbenannte Spalte. In R schreibst du Kommazahlen mit Punkt.' }),
          warum('Was macht group_by()?', '<code>group_by(pt03)</code> teilt die Befragten nach ihrer Antwort bei pt03 in sieben Gruppen, eine je ⟪Ausprägung⟫. Alles, was danach kommt, rechnet R für jede Gruppe getrennt. <code>describe()</code> gibt darum sieben kleine Tabellen aus, eine je Stufe, in der Reihenfolge 1 bis 7. Nur 1 und 7 haben einen Namen (GAR KEIN VERTRAUEN, GROSSES VERTRAUEN); die Stufen 2 bis 6 zeigt R als „..“. N ist gewichtet gezählt. <code>drop_na(residuum)</code> lässt alle weg, für die die Vorlage kein Residuum bilden konnte, weil ps03 oder pt03 fehlt (kennst du aus Sitzung 4).', 'k3-groupby')] },
      { id: 'a3-2', art: 'lesen', titel: 'Die Streuung je Stufe lesen',
        text: 'Lies in jeder der sieben Tabellen die Spalte <b>SD</b>: So stark streut das Residuum in dieser Stufe. Wo ist sie am größten, wo am kleinsten?',
        mehr: [denk('Wie lese ich die Streuung je Stufe?', { grund: 'k3-sd',
          kurz: 'Die Spalte <b>SD</b> sagt, wie stark die Residuen in einer Stufe streuen: wie unterschiedlich weit die Befragten dort über oder unter der Geraden liegen. Ob die Gerade die Stufe im Mittel trifft, zeigt <b>Mean</b>.',
          denken: [
            'Die sieben Tabellen stehen in der Reihenfolge 1 bis 7. Nur 1 und 7 haben einen Namen; die Stufen dazwischen zählst du ab.',
            'Geh die Spalte SD der Reihe nach durch: Wo ist sie am größten, wo am kleinsten?',
            'Wunder dich nicht, wenn die SD schon vor dem Tausch der Zahlen stimmt: Innerhalb einer Stufe sagt die Gerade allen denselben Wert vorher. Nur Mean braucht die richtige Gerade.',
            'Lies bei Mean das Vorzeichen mit: Was heißt ein positiver, was ein negativer Mittelwert, wenn das Residuum „beobachtet minus vorhergesagt“ ist?',
          ],
          bild: 'SpreadBars', bildtext: 'Ein anderes Beispiel: wie stark die Residuen der Lebenszufriedenheit in jeder Stufe der wirtschaftlichen Lage streuen. So liest du SD je Stufe als Säulen.',
          verwechslung: 'SD und Mean stehen nebeneinander. Lies den Spaltenkopf, bevor du eine Zahl nimmst.' })] },
      { id: 'a3-3', art: 'lesen', titel: 'Den Levene-Test lesen',
        text: 'Lies die letzte Zeile der Ausgabe: den Levene-Test. „variances unequal“ heißt: Die Streuungen sind nicht gleich. Prüf dazu die Größe mit einer verbreiteten Faustregel: Ist die größte SD mehr als doppelt so groß wie die kleinste?',
        mehr: [denk('Wie lese ich Test und Faustregel?', { grund: 'k3-levene',
          kurz: 'Du prüfst auf zwei Wegen, wie die Residuen in den sieben Stufen streuen: mit dem <b>Levene-Test</b> (letzte Zeile der Ausgabe, mit F und p) und mit der <b>Faustregel</b> (größte SD gegen kleinste).',
          denken: [
            'Such die letzte Zeile der Ausgabe: Was steht bei F und bei p, und was schreibt R dazu?',
            'Nimm aus Schritt 3 die größte und die kleinste SD und teil die größte durch die kleinste.',
            'Vergleich das Ergebnis mit 2: Ist die größte mehr als doppelt so groß?',
            'Leg beides zusammen: Was sagt der Test, was die Faustregel?',
          ],
          verwechslung: 'Der ⟪p-Wert⟫ steht in der letzten Zeile, die SD-Werte stehen in den sieben Tabellen. Für diesen Schritt brauchst du beide Stellen.' })] },
      { id: 'a3-4', art: 'lesen', titel: 'Deuten: Was heißt das für einen Bericht?',
        text: 'Überleg dir einen Satz für einen Bericht, gern mit <b>+ Notiz</b> im Journal: Für wen sagt die Gerade die Zufriedenheit genauer vorher, für wen ungenauer? Die Fragen im nächsten Schritt greifen das auf.',
        mehr: [denk('Wie wird daraus ein Satz?', { grund: 'k3-bericht',
          kurz: 'Du übersetzt die Zahlen aus Schritt 3 und 4 in einen Satz für Leser ohne Ausgabe.',
          denken: [
            'Wer steckt in den Stufen mit der größten und der kleinsten SD?',
            'Welche Zahl stützt deinen Satz?',
            'Gilt dein Satz für alle Befragten oder für bestimmte Gruppen?',
            'Notier den Satz mit <b>+ Notiz</b>; die Fragen im nächsten Schritt greifen ihn auf.',
          ] })] },
      { id: 'a3-5', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.QUESTIONS.a3.map(q => q.id), 'a3'),
        mehr: [denk('Wo lese ich das ab?', { grund: 'k3-bericht',
          kurz: 'Alle Zahlen stehen in der Ausgabe von Schritt 2: in den sieben Tabellen und in der letzten Zeile. Die beiden Deutungen hast du in Schritt 4 und 5 vorbereitet.',
          denken: [
            '<b>Kleinste Streuung und Streuung in Stufe 1:</b> Spalte SD; die erste Tabelle ist Stufe 1, die anderen zählst du ab.',
            '<b>Wie weit die Gerade in Stufe 7 im Mittel danebenliegt:</b> letzte Tabelle, Spalte Mean, mit Vorzeichen. Prüf vorher, ob in Schritt 2 die Zahlen aus Aufgabe 1 stehen.',
            '<b>Levene-Test und SD zusammen:</b> dein Ergebnis aus Schritt 4.',
            '<b>Der Satz für den Bericht:</b> dein Satz aus Schritt 5.',
          ],
          verwechslung: 'SD und Mean stehen nebeneinander. Gefragt ist mal die eine, mal die andere Spalte; lies die Frage genau.' })] },
    ],
    plenum: 'Die Gerade liegt bei Menschen ohne Vertrauen am weitesten daneben. Warum könnte das so sein? Und was heißt das, wenn eine Zeitung schreibt: „Wer dem Bundestag vertraut, ist zufrieden mit der Demokratie“?',
    ohneGrafik: 'Diese Übung braucht keine Grafik. Alle Zahlen stehen in der Ausgabe von Schritt 2.' },

  { id: 'a4', n: 4, uebung: true, titel: 'Links, Mitte, rechts', grund: 'g4',
    frage: 'Sind Menschen umso weniger zufrieden mit der Demokratie, je weiter rechts sie sich einstufen?',
    ziel: 'du kannst eine Gerade mit den Mittelwerten je Stufe vergleichen und sagen, ob sie den Zusammenhang richtig beschreibt.',
    info: 'Die Befragten stufen sich politisch selbst ein, von 1 (links) bis 10 (rechts) (<code>pa01</code>). Die Zufriedenheit mit der Demokratie wird wie in Aufgabe 1 umgepolt.',
    schritte: [
      { id: 'a4-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: P(D.PREDICTIONS.a4),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k4-vorlage',
          kurz: 'Du legst fest, welche Form der Zusammenhang hat: wie die Zufriedenheit mit der Demokratie von links (1) nach rechts (10) verläuft. Es zählt nicht, ob du richtig liegst; deine Festlegung ist der Vergleichspunkt für Schritt 4.',
          denken: [
            'Geh in Gedanken von links (1) nach rechts (10): Wie zufrieden ist man wohl an jeder Stelle?',
            'Wähl eine Antwort. Ob sie passt, siehst du in Schritt 4, wenn du die Mittelwerte je Stufe liest.',
          ] })] },
      { id: 'a4-1', art: 'code', titel: 'Gerade und Mittelwerte je Stufe', wk: ['a4'], bekannt: 'group_by() aus Übung 1',
        text: 'Führ die Vorlage aus. Sie rechnet die Gerade und die Mittelwerte von demo für jede Stufe von pa01. <code>group_by()</code> rechnet für jede Stufe getrennt. Die zehn Tabellen stehen in der Reihenfolge 1 bis 10; nur 1 (LINKS) und 10 (RECHTS) haben einen Namen.',
        mehr: [denk('Warum Mittelwerte je Stufe?', { grund: 'k4-vorlage',
          kurz: 'Die Vorlage rechnet zwei Dinge, die du danach vergleichst: die Gerade (<code>demo ~ pa01</code>) und die Mittelwerte von demo je Stufe von pa01. Eine Gerade kann nur steigen oder fallen. Ob sie den Zusammenhang richtig beschreibt, zeigen erst die Mittelwerte daneben.',
          denken: [
            'Lies den ersten Teil: <code>allbus &lt;- allbus %&gt;% mutate(…)</code> polt ps03 um und speichert demo, damit beide Pipe-Ketten darunter es benutzen können.',
            'Lies die Regression: Konstante und Steigung stehen danach wie in Aufgabe 1 unter Coefficients, Spalte B.',
            'Lies den letzten Teil: <code>drop_na()</code>, <code>group_by(pa01)</code>, <code>describe()</code>. Wie viele Tabellen erwartest du?',
            'Achte auf die Richtung der Codes: pa01 ist nicht umgepolt, 1 heißt links, 10 rechts.',
          ],
          verwechslung: 'Mittelwert je Stufe und Vorhersage der Geraden sind verschiedene Zahlen: Das eine ist, was die Befragten einer Stufe im Mittel sagen, das andere, was die Gerade für sie vorhersagt.' })] },
      { id: 'a4-2', art: 'code', titel: 'Vorhersage für ganz links', wk: ['a4r'],
        text: 'Rechne die Vorhersage der Geraden für „ganz links“ (pa01 = 1). Die Vorlage rechnet noch das Beispiel aus Verstehen (Lebenszufriedenheit bei Lage 4; im Kommentar „Grundlage 1“). Tausch im Journal die drei markierten Zahlen: Konstante, Steigung und den Wert 1. Die Steigung ist negativ: Schreib sie mit Minus. <code>Konstante + -Steigung * 1</code> und <code>Konstante - Steigung * 1</code> ergeben dasselbe.',
        mehr: [denk('Mit Vorzeichen rechnen', { grund: 'k4-minus',
          kurz: 'Du rechnest Konstante plus Steigung mal Wert, wie die Gerade in Aufgabe 1, diesmal für „ganz links“ (pa01 = 1). Das Vorzeichen gehört zur Steigung. Ist B negativ, sinkt die Vorhersage mit jeder Stufe nach rechts.',
          denken: [
            'Hol Konstante und Steigung aus der Ausgabe von Schritt 2, Coefficients, Spalte B, mit dem Vorzeichen, das R zeigt.',
            'Such die drei gelben Stellen und tausch sie: Konstante, Steigung, Wert 1.',
            'Prüf grob: Liegt deine Vorhersage für ganz links über oder unter der Konstante? Passt das zum Vorzeichen der Steigung?',
          ],
          verwechslung: 'Wer das Vorzeichen der Steigung nicht mitnimmt, rechnet in die falsche Richtung.',
          zusatz: '<code>Konstante + -Steigung * 1</code> und <code>Konstante - Steigung * 1</code> ergeben dasselbe. Kommazahlen schreibst du mit Punkt.' })] },
      { id: 'a4-3', art: 'lesen', titel: 'Vergleichen: Gerade gegen Mittelwerte',
        text: 'Vergleiche die Vorhersage für ganz links mit dem Mittelwert der ersten Tabelle (LINKS). Lies dann die Mittelwerte der zehn Tabellen der Reihe nach: Fallen sie gleichmäßig, so wie die Gerade?',
        mehr: [denk('Wie prüfe ich, ob die Gerade passt?', { grund: 'k4-vergleich',
          kurz: 'Ob eine Gerade den Zusammenhang gut beschreibt, prüfst du, indem du die Mittelwerte jeder Stufe neben die Gerade legst: erst an einer Stelle, dann im Ganzen.',
          denken: [
            'Vergleich deine Vorhersage für ganz links aus Schritt 3 mit Mean in der ersten Tabelle (LINKS): Wie weit liegen sie auseinander?',
            'Lies dann Mean in allen zehn Tabellen der Reihe nach, von 1 bis 10, und schreib die Werte als Reihe auf.',
            'Welche Form haben die Mittelwerte, wenn du sie der Reihe nach liest? Und welche Form hat die Gerade?',
            'Wo liegen die Mittelwerte über der Vorhersage der Geraden, wo darunter?',
          ],
          verwechslung: 'Die Vorhersage für ganz links stammt aus deiner Rechnung in Schritt 3, der Mittelwert aus der ersten Tabelle: zwei verschiedene Zahlen.' })] },
      { id: 'a4-4', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.QUESTIONS.a4.map(q => q.id), 'a4'),
        mehr: [denk('Wo lese ich das ab?', { grund: 'k4-vergleich',
          kurz: 'Die Zahlen stehen in der Ausgabe von Schritt 2 und in deiner Rechnung aus Schritt 3. Die beiden Deutungen kommen aus deinem Vergleich in Schritt 4.',
          denken: [
            '<b>Steigung:</b> Ausgabe aus Schritt 2, Coefficients, Zeile <code>pa01</code>, Spalte B, mit Vorzeichen.',
            '<b>Vorhersage für ganz links:</b> dein Ergebnis aus Schritt 3.',
            '<b>Wie zufrieden die ganz Linken tatsächlich sind:</b> erste Tabelle (LINKS), Spalte Mean.',
            '<b>Muster und Folgerung:</b> deine Reihe der zehn Mittelwerte aus Schritt 4.',
          ],
          verwechslung: 'Neben Mean steht SD, die Streuung. Und neben B steht Beta; für die Steigung zählt B.' })] },
      { id: 'a4-5', art: 'bild', titel: 'Im Bild: Gerade und Mittelwerte', baustein: 'LinksRechts',
        text: 'Das Bild legt die Mittelwerte je Stufe neben die Gerade aus R. Weil es die Antworten zeigt, erscheint es erst, sobald alle deine Antworten in Schritt 5 richtig sind.',
        mehr: [denk('Wie lese ich das Bild?', { grund: 'k4-vergleich',
          kurz: 'Das Bild legt zwei Dinge übereinander: die Gerade aus R und die Mittelwerte der Befragten je Stufe. Weil es die Antworten zeigt, erscheint es erst, wenn alle Fragen in Schritt 5 richtig sind. Seine Textfassung nennt alle Mittelwerte.',
          denken: [
            'Such die grüne Gerade und die orangen Rauten: Was ist Vorhersage, was Mittelwert der Befragten?',
            'Geh von links nach rechts: Wo liegen die Rauten über der Geraden, wo darunter?',
            'Schau an den rechten Rand: Wie viele Befragte stehen hinter den letzten beiden Stufen (n im Bild)?',
            'Vergleich das Bild mit deiner Festlegung aus Schritt 1.',
          ],
          verwechslung: 'Die Rauten sind keine einzelnen Befragten, sondern Mittelwerte einer ganzen Stufe. Am rechten Rand stehen hinter ihnen nur wenige Befragte.' })] },
    ],
    ohneGrafik: 'Alle Zahlen stehen in der Ausgabe von Schritt 2 und im Ergebnis von Schritt 3; das Bild in Schritt 6 hat eine Textfassung.' },

  { id: 'u3', n: 5, uebung: true, titel: 'Die Gerade sehen und von Hand vorhersagen', grund: 'gu3',
    frage: 'Wie sieht die Gerade aus Aufgabe 1 im Streudiagramm der echten Befragten aus, und welche Zufriedenheit sagt sie für großes Vertrauen vorher?',
    ziel: 'du hast die Gerade im Streudiagramm der Befragten gesehen, eine Vorhersage von Hand gerechnet, kannst die Konstante deuten und weißt, wie viele Befragte mitrechnen.',
    info: INFO_A1 + ' Für diese Übung brauchst du Konstante und Steigung aus Aufgabe 1.',
    schritte: [
      { id: 'a1-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: P(D.PREDICTIONS_LERNPFAD.a1),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'ku3-hand',
          kurz: 'Du schätzt, wie weit die ⟪Vorhersagen|vorhersage⟫ für „gar kein Vertrauen“ (1) und „großes Vertrauen“ (7) auseinanderliegen. Das ist der Anstieg der Geraden über sechs Stufen. Es zählt nicht, ob du richtig liegst: Deine Festlegung ist der Vergleichspunkt.',
          denken: [
            'Schau auf die Skala: Die Zufriedenheit mit der Demokratie (<code>demo</code>) reicht von 1 bis 6.',
            'Stell dir zwei Gruppen vor: Menschen, die dem Bundestag gar nicht vertrauen, und Menschen, die ihm sehr vertrauen. Wie verschieden zufrieden sind sie wohl im Mittel?',
            'Wähl eine Antwort. Sind in Schritt 4 alle Fragen richtig, steht deine Festlegung neben dem Ergebnis.',
          ],
          verwechslung: 'Die Vorhersage gilt für eine Gruppe im Mittel, nicht für jede einzelne Person. Gefragt ist der Abstand zweier solcher Mittel.' })] },
      { id: 'a1-w', art: 'code', titel: 'Erst hinschauen: das Streudiagramm mit der Geraden', wk: ['a1p'], bekannt: 'Streudiagramm mit geom_jitter() aus Sitzung 6',
        text: 'Die Vorlage zeichnet ein ⟪Streudiagramm⟫ der echten Befragten: Jeder Punkt ist eine Person, nach rechts ihr Vertrauen in den Bundestag, nach oben ihre Zufriedenheit mit der Demokratie. Die Linie ist die Gerade, die eine ⟪lineare Regression|lineare-regression⟫ durch die Punkte legt. Steigt sie? Wie hoch liegt sie ungefähr über 1, wie hoch über 7? Die Grafik zeigt alle Befragten ohne Gewicht; für einen ersten Blick reicht das.',
        mehr: [denk('Was sehe ich im Streudiagramm?', { grund: 'k1-hinschauen',
          kurz: 'Ein <b>Streudiagramm</b> (Punktwolke) zeigt zwei Merkmale zugleich, jede Person als Punkt. Die Linie fasst die Wolke zusammen: Für jede Stufe des Vertrauens zeigt sie, welche Zufriedenheit man im Mittel erwartet.',
          denken: [
            'Lies die Achsen: Was steht unten, was links? Bei beiden heißt eine höhere Zahl „mehr“.',
            'Geh die Wolke von links nach rechts durch: Liegen die Punkte rechts im Großen und Ganzen höher oder tiefer als links?',
            'Folge der Linie von links nach rechts: Steigt sie oder fällt sie? Wie hoch liegt sie ungefähr über 1 und über 7?',
            'Leg das neben deine Festlegung aus Schritt 1: Passt der Abstand?',
          ],
          bild: 'PunktwolkeMitGerade', bildtext: 'Ein anderes Beispiel: die Lebenszufriedenheit nach der wirtschaftlichen Lage. So liest du ein Streudiagramm mit Gerade.',
          verwechslung: 'Die Punkte liegen nicht wirklich nebeneinander: <code>geom_jitter()</code> streut sie nur leicht, damit sie bei so wenigen Stufen nicht übereinanderliegen.',
          zusatz: 'R meldet beim Zeichnen kurz, mit welcher Formel die Linie gerechnet wurde. Das ist eine Auskunft, kein Fehler.' }),
          RSTUDIO] },
      { id: 'a1-3', art: 'code', titel: 'Vorhersage von Hand', wk: ['a1r'], bekannt: 'R als Taschenrechner aus Sitzung 1',
        text: 'Rechne die Vorhersage für Menschen mit großem Vertrauen (pt03 = 7) aus. Die Vorlage rechnet noch das Beispiel aus Verstehen (Lebenszufriedenheit bei Lage 4; im Kommentar „Grundlage 1“). Tausch im Journal die drei markierten Zahlen: Konstante und Steigung aus Aufgabe 1 und den Wert 7.',
        mehr: [denk('Wie rechne ich von Hand?', { grund: 'ku3-hand',
          kurz: 'Jede Gerade ist durch zwei Zahlen festgelegt. Die <b>Vorhersage</b> für einen Wert der UV ist Konstante plus Steigung mal Wert; fachlich heißt sie ⟪linearer Prädiktor|vorhersage⟫. Die Vorlage rechnet das noch für das Beispiel aus Verstehen; du setzt die Zahlen aus Aufgabe 1 ein.',
          denken: [
            'Such die drei gelben Stellen: Welche ist die Konstante, welche die Steigung, welche der Wert der UV?',
            'Nimm Konstante und Steigung aus der Ausgabe von Aufgabe 1, Schritt 2, Spalte B, so wie R sie zeigt.',
            'Für welchen Wert von pt03 sagst du vorher? Die Übung nennt ihn: großes Vertrauen.',
            'Prüf dein Ergebnis grob: Liegt es auf der Skala von 1 bis 6?',
          ],
          bild: 'FormulaSteps', bildtext: 'Das Beispiel aus Verstehen: die Lebenszufriedenheit bei guter Lage (Stufe 4). Klick dich durch die drei Rechenschritte.',
          verwechslung: 'Die Steigung wird mit dem Wert malgenommen, die Konstante nicht.',
          zusatz: 'Kommazahlen schreibst du in R mit Punkt, etwa 3.570 statt 3,570.' })] },
      { id: 'u3-f', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.u3, 'u3'),
        mehr: [denk('Wo lese ich das ab?', { grund: 'ku3-ergebnis',
          kurz: 'Du hältst drei Dinge fest: deine Rechnung aus Schritt 3, was die Konstante hier bedeutet, und N aus der Ausgabe von Aufgabe 1.',
          denken: [
            '<b>Vorhersage für großes Vertrauen:</b> das Ergebnis deiner Rechnung in Schritt 3.',
            '<b>Was die Konstante bedeutet:</b> Sie ist die Höhe der Geraden beim Wert 0 der UV, wie in Aufgabe 1, Teil 3 von Schritt 1. Lies die Skala von pt03 in der Einleitung.',
            '<b>N:</b> Ausgabe von Aufgabe 1, Schritt 2, ganz oben in der Zeile <code>- N:</code>.',
          ],
          verwechslung: 'N ist kleiner als die Zahl aller Befragten: ps03 und pt03 standen nur in einem Teil der Fragebögen.' }),
          warum('Warum rechnen nicht alle mit?', 'ps03 und pt03 standen nur in einem Teil der Fragebögen; 1.596 Befragten wurden sie nicht gestellt (⟪TNZ: SPLIT⟫, kennst du aus Sitzung 1). Es rechnen nur die mit, die beide Fragen gültig beantwortet haben, deutlich weniger als die 5.246 Befragten.', 'ku3-ergebnis')] },
    ],
    ohneGrafik: 'Das Streudiagramm in Schritt 2 ist nur ein erster Blick. Die Fragen beantwortest du mit deiner Rechnung aus Schritt 3 und der Textausgabe aus Aufgabe 1.' },

  { id: 'u4', n: 6, uebung: true, titel: 'Vertrauen oder Schicht: steil heißt nicht gut', grund: 'gu4',
    frage: 'Sagt das Vertrauen in den Bundestag die Zufriedenheit mit der Demokratie besser vorher als die eigene Schicht?',
    ziel: 'du kannst zwei Regressionen mit derselben AV vergleichen und begründen, was eine fast gleich steile Gerade über die Güte der Vorhersage sagt und was nicht.',
    info: 'In Aufgabe 2 hast du die Güte der Geraden für das Vertrauen in den Bundestag gelesen. Jetzt vergleichst du sie mit einer zweiten Frage: Welcher Schicht rechnen sich die Befragten zu? (<code>id02</code>, 1 = Unterschicht, 2 = Arbeiterschicht, 3 = Mittelschicht, 4 = obere Mittelschicht, 5 = Oberschicht). Eine hohe Zahl heißt hier schon „höher“; umpolen musst du id02 nicht.',
    schritte: [
      { id: 'a2-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: P(D.PREDICTIONS_LERNPFAD.a2),
        mehr: [denk('Was heißt „besser vorhersagen“?', { grund: 'ku4-tausch',
          kurz: 'Du legst fest, welche der beiden Fragen die Zufriedenheit mit der Demokratie besser vorhersagt. Gemessen wird das mit <b>R²</b>, kurz gesagt: welchen Anteil der Quadrate um den Mittelwert die Gerade spart. Es zählt nicht, ob du richtig liegst.',
          denken: [
            'Lies beide Fragen noch einmal: Was wird bei pt03 gefragt, was bei id02?',
            'Stell dir vor, du kennst von einer Person nur ihre Antwort auf eine der beiden Fragen. Mit welcher könntest du ihre Zufriedenheit genauer raten?',
            'Wähl eine Antwort. Ob sie passt, siehst du, sobald alle Fragen in Schritt 4 richtig sind.',
          ] })] },
      { id: 'a2-2', art: 'aendern', titel: 'Mit der Schicht vorhersagen', block: 'a2-1',
        text: 'Tausch im Journal im Block aus Aufgabe 2, Schritt 2 die markierte Stelle <code>pt03</code> gegen <code>id02</code> und führ ihn erneut aus. Lies wieder <b>R Square</b>, den Std. Error of the Estimate und die Steigung <b>B</b> in der Zeile id02. Notier dir vorher die Zahlen für pt03, denn die neue Ausgabe ersetzt die alte. Oder du kopierst die Vorlage mit <b>Kopieren</b> in einen Block <b>+ Eigener Code</b> und tauschst dort; dann stehen beide Ausgaben untereinander.',
        mehr: [denk('Was tausche ich, was bleibt?', { grund: 'ku4-tausch',
          kurz: 'Du tauschst genau eine Stelle, die UV: Aus <code>demo ~ pt03</code> wird <code>demo ~ id02</code>. Die AV bleibt demo, darum bleibt auch das Umpolen von ps03. Mit derselben AV und einer anderen UV vergleichst du, welche UV die AV besser vorhersagt.',
          denken: [
            'Hast du die Zahlen für pt03 notiert? Die neue Ausgabe ersetzt die alte.',
            'Such die gelbe Stelle in der Formel und tausch nur sie.',
            'Prüf in der neuen Ausgabe, ob in Coefficients jetzt eine Zeile <code>id02</code> steht.',
            'Lies dann R Square, den Std. Error of the Estimate und die Steigung B in der Zeile <code>id02</code>.',
          ],
          verwechslung: 'Umgepolt wird nur die AV ps03, nicht die neue UV. Bei id02 heißt eine hohe Zahl schon „höher“.' })] },
      { id: 'a2-3', art: 'lesen', titel: 'Die beiden Ausgaben vergleichen',
        text: 'Vergleiche die beiden Ausgaben: erst die Steigungen B, dann R² und Std. Error of the Estimate. Was passt nicht zusammen?',
        mehr: [denk('Wie vergleiche ich die beiden Ausgaben?', { grund: 'k2-vergleich',
          kurz: 'Du legst zwei Ausgaben nebeneinander und liest zwei Arten von Zahlen: die <b>Steigung</b> B in Coefficients und <b>R²</b> mit Std. Error of the Estimate in Model Summary. Dabei achtest du darauf, ob beide dasselbe Bild ergeben.',
          denken: [
            'Leg die beiden Ausgaben nebeneinander. Vergleich zuerst nur die Steigungen B.',
            'Vergleich dann R² und den Std. Error of the Estimate: Welches Band um die Gerade ist schmaler?',
            'Passt die Reihenfolge bei B zur Reihenfolge bei R²? Wenn nicht: Was misst jede der beiden Zahlen?',
          ],
          verwechslung: 'B steht in Coefficients, R² in Model Summary. Achte darauf, aus welcher der beiden Ausgaben du gerade liest.' })] },
      { id: 'u4-f', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.u4, 'u4'),
        mehr: [denk('Wo lese ich das ab?', { grund: 'ku4-ergebnis',
          kurz: 'Du hältst zwei Zahlen aus der Ausgabe mit der Schicht fest und eine Deutung.',
          denken: [
            '<b>R² und Steigung mit der Schicht:</b> Ausgabe nach dem Tausch in Schritt 2; die Steigung in der Zeile <code>id02</code>, Spalte B.',
            '<b>Steigung gegen R²:</b> Nimm deinen Vergleich aus Schritt 3.',
          ],
          verwechslung: 'In der Ausgabe gibt es mehrere Zahlen mit „Std.“ im Namen. Lies die Zeilenbeschriftung genau.' })] },
    ],
    ohneGrafik: 'Diese Übung braucht keine Grafik. Alle Zahlen stehen in den Ausgaben vor und nach dem Tausch.' },
];

/* ---------- Weiter, wenn du magst ---------- */
const FREI = {
  a1: [
    { stufe: 'Abwandeln', text: 'Tausch die Seiten: Sag das Vertrauen aus der Zufriedenheit vorher. Ist es dieselbe Gerade, nur rückwärts gelesen?', tipp: 'In der Vorlage aus Schritt 2 wird aus <code>demo ~ pt03</code> die Formel <code>pt03 ~ demo</code>. Vergleiche danach B und R² mit Aufgabe 1.' },
    { stufe: 'Eigene Frage', text: 'Sagt das Vertrauen in den Bundestag auch die Lebenszufriedenheit vorher?', tipp: '<code>linear_regression(ls01 ~ pt03, weights = wghtpew)</code>. Bei ls01 (0 bis 10) heißt eine hohe Zahl schon „zufrieden“; umpolen musst du nicht.' },
  ],
  a2: [
    { stufe: 'Erweitern', text: 'Rechne R² selbst aus dem ⟪Standardfehler der Schätzung⟫ und der Standardabweichung von demo nach.', tipp: 'Für das Beispiel aus Verstehen lautet die Rechnung <code>1 - (1.720 / 1.926)^2</code>: Standardfehler der Schätzung geteilt durch die Standardabweichung der AV, quadriert, von 1 abgezogen. Setz die beiden Zahlen aus deiner Ausgabe ein. Bei vielen Befragten kommt fast genau R² heraus.' },
    { stufe: 'Eigene Frage', text: 'Welche andere Frage sagt die Zufriedenheit mit der Demokratie gut vorher?', tipp: 'Tausch die markierte Stelle gegen eine Variable deiner Wahl. Tipp im Journal ein paar Buchstaben, dann <kbd>Tab</kbd>: Die Vorschläge zeigen Variablen mit ihrer Frage. Prüf, in welche Richtung ihre Codes laufen.' },
  ],
  a3: [
    { stufe: 'Abwandeln', text: 'Zeig die Streuung des Residuums je Stufe als Boxplots.', tipp: '<code>to_label(pt03)</code> schreibt die Stufen an die Achse, <code>geom_boxplot()</code> zeichnet je Stufe einen ⟪Boxplot⟫ (wie in Aufgabe 2, Schritt 2). Eine lange Box heißt: Das Residuum streut dort stark.' },
    { stufe: 'Erweitern', text: 'Prüf die ⟪gleiche Fehlervarianz⟫ auch für das Beispiel aus Verstehen: Lebenszufriedenheit nach der eigenen wirtschaftlichen Lage.', tipp: 'Wie in der Vorlage, nur mit <code>lage = rec(ep03, rules = "rev")</code>, <code>vorhersage = 3.570 + 1.073 * lage</code> und <code>residuum = ls01 - vorhersage</code>; danach <code>group_by(lage)</code> und <code>levene_test(residuum, group = lage, weights = wghtpew)</code>.' },
    { stufe: 'Eigene Frage', text: 'Liegt die Gerade für Frauen und Männer gleich weit daneben?', tipp: 'Bilde das Residuum wie in der Vorlage aus Schritt 2, dann <code>group_by(sex)</code> statt <code>group_by(pt03)</code> (sex: 1 Mann, 2 Frau, 3 divers) und <code>levene_test(residuum, group = sex, weights = wghtpew)</code>.' },
  ],
  a4: [
    { stufe: 'Abwandeln', text: 'Zeigt die Lebenszufriedenheit dasselbe Muster nach Links-rechts?', tipp: 'Nimm den unteren Teil der Vorlage aus Schritt 2 und tausch <code>demo</code> gegen <code>ls01</code>, auch in <code>drop_na()</code>.' },
    { stufe: 'Erweitern', text: 'Zeichne die Mittelwerte je Stufe als Linie.', tipp: '<code>allbus %&gt;% mutate(demo = rec(ps03, rules = "rev")) %&gt;% drop_na(demo, pa01) %&gt;% ggplot(aes(x = pa01, y = demo)) + stat_summary(fun = mean, geom = "line")</code>. Mit <code>+ stat_summary(fun = mean, geom = "point")</code> kommen Punkte dazu wie in Aufgabe 2, Schritt 2. Die Linie verbindet ungewichtete Mittelwerte.' },
    { stufe: 'Eigene Frage', text: 'Fass die Einstufung in drei Gruppen zusammen (links, Mitte, rechts). Wie zufrieden ist jede Gruppe?', tipp: 'Bilde im <code>mutate()</code> der Vorlage aus Schritt 2 eine neue Variable: <code>richtung = rec(pa01, rules = "1:3=1 [links]; 4:7=2 [Mitte]; 8:10=3 [rechts]; else=NA")</code>, dann <code>group_by(richtung)</code> und <code>describe(demo, weights = wghtpew, show = c("mean", "sd"))</code>.' },
  ],
  u3: [
    { stufe: 'Erweitern', text: 'Rechne die Vorhersage für alle sieben Stufen des Vertrauens auf einmal aus.', tipp: '<code>1:7</code> steht in R für die Zahlen 1 bis 7. <code>Konstante + Steigung * 1:7</code> rechnet alle sieben Vorhersagen in einer Zeile; setz deine Zahlen aus Aufgabe 1 ein.' },
  ],
  u4: [
    { stufe: 'Abwandeln', text: 'Sagt die Wirtschaftslage in Deutschland (ep01, 1 = sehr gut … 5 = sehr schlecht) die Zufriedenheit besser vorher als die Schicht? Und warum ist ihre Steigung negativ?', tipp: 'Tausch die markierte Stelle im Block aus Aufgabe 2, Schritt 2 gegen <code>ep01</code>. Achte auf die Richtung der Codes: Bei ep01 heißt 1 „sehr gut“.' },
  ],
};

/* ---------- Eigene Schrittart: im Journal ändern (Schritt ohne eigene Vorlage) ----------
   Öffnet den Block des genannten Schritts im Journal (über dessen „→ Journal“-Knopf) und lässt den Schritt abhaken.
   Der Block kann in einer anderen Aufgabe stehen; der Knopf nennt sie dann (Übung 4 ändert den Block aus Aufgabe 2). */
function aendern(s, H) {
  const div = document.createElement('div'); div.className = 'aendern';
  const t = TASKS.find(x => x.schritte.some(y => y.id === s.block));
  const nr = t ? t.schritte.findIndex(y => y.id === s.block) + 1 : '';
  const eigene = t && t.schritte.some(y => y.id === s.id);
  const wo = eigene ? `Schritt ${nr}` : `${t?.uebung ? 'Übung' : 'Aufgabe'} ${t ? TASKS.filter(x => !!x.uebung === !!t.uebung).indexOf(t) + 1 : ''}, Schritt ${nr}`;
  div.innerHTML = `<div style="margin-top:8px"><button type="button" class="knopf hell">Block aus ${esc(wo)} im Journal öffnen</button></div>
    <label class="erledigt"><input type="checkbox" ${H.S.fertig[s.id] ? 'checked' : ''}> Im Journal geändert und erneut ausgeführt</label>`;
  div.querySelector('button').onclick = () => document.querySelector(`#${s.block} .ins-journal`)?.click();
  div.querySelector('input').onchange = e => H.fertig(s.id, e.target.checked);
  return div;
}

return { BILD: {}, TASKS, FREI, typen: { aendern } };
};
