/* Kapitel 10 „Regression vertiefen“: Aufgaben, Zusatzinfos und eine eigene Schrittart für die Lernpfad-Engine.
   Kursplan (26.11.2026, docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md §3.12; Regeln docs/entwicklung/arbeitsregeln/regeln.md):
   Kern im Reiter „Aufgaben“ (etwa 45 Minuten; neu gebaut: kontrollieren mit der Kontrollvariable, Brutto- und Nettoeffekt, die
   Drittvariable samt „keine Ursache“, die Dummyvariable (0/1) mit der Referenzgruppe; aufgefrischt: Gerade, Steigung, Konstante und
   R² (Sitzung 9), Mittelwerte zweier Gruppen, Standardfehler und Konfidenzintervall (Sitzung 7)):
     Aufgabe 1 (a1)  Eigene Lage oder Lage des Landes? Zum Anfassen „einen Zusammenhang kontrollieren“ (Steigung innerhalb der Gruppen
                     einzeichnen, Gruppen verschieben, bis Brutto = Netto; Pfaddiagramm), Modell mit lage, dann + dlage, Fragen a1a,
                     a1b, a1e, a1f.
     Aufgabe 2 (a2)  Prägung oder Ort? Zum Anfassen „vier Gruppen, eine als Maßstab“ (Pfeile vom Maßstab, Klammer über der 0;
                     gesperrt: dasselbe Bild für Aufgabe 2), Modell mit drei Dummies, Fragen a2b, a2d, a2e.
   Übungsaufgaben (uebung: true, freiwillig; kein Kern baut auf ihnen auf):
     Übung 1 (a3)  Was wiegt mehr, und was bleibt vom Ost-West-Unterschied? (B und Beta, korrigiertes R², VIF, Bericht; bisher
                     Aufgabe 3; Zum Anfassen jetzt mit zwei Aufgaben)
     Übung 2 (a4)  Ist der Ost-West-Unterschied mit Abitur kleiner? (Interaktion, bisher Zusatzaufgabe 4)
     Übung 3 (u3)  Die Referenzgruppe wechseln (Zum Anfassen u3-z „ein anderer Maßstab“, bisher Teil 2 von A2; a2-2, a2-3; Fragen a2a, a2c, a2f)
     Übung 4 (u4)  Was die Lage Deutschlands selbst beiträgt (bisher a1-3; Fragen a1c, a1d)
   Schritt- und Fragen-Ids bleiben; neu sind a2-z, die Schritte u3-z, u3-f, u4-f und die Aufgaben u3, u4. Weggefallen sind die Festlegungen
   a1-p und a2-p (ihre Frage beantwortet jetzt das Element im Kern) und der Lesen-Schritt a2-4 (steht im Text von a2-5).
   Fragen je Abschnitt aus KERN_FRAGEN (content.ts); Wortlaut aus TEXT_LERNPFAD; in Übung 1 und 2 rücken die Schrittnummern der
   Atlas-Seite um zwei bzw. eins nach („Erst festlegen“, „Zum Anfassen“).
   Aufgaben-Abgleich (28.11.2026, .superpowers/sdd/aufgaben-abgleich/auftrag.md): Übung 3 und 4 beginnen wieder mit „Erst festlegen“
   (neue Festlegungen u3-tipp und u4-tipp aus FESTLEGUNG_LERNPFAD, weil Prägung/Ort und das kleinere B der eigenen Lage heute Kernfragen
   sind). Alle übrigen Schritte der beiden Übungen rücken um eins. Schritt-Ids u3-p und u4-p (Nachbesserung 28.11.2026, Gegenlesung Befund 3):
   Die alten Ids a2-p und a1-p gehörten zu den alten Festlegungen; ein alter Haken dort hätte die neue Festlegung als erledigt gezeigt, ohne Wahl.
   Funktionen im Kern (27.11.2026, .superpowers/sdd/funktionen/auftrag.md): A2 Schritt 2 hat die Vorlage a2f_lp (frequency() zählt den
   Dummy dg03_2 bei den Befragten mit Demokratiefrage aus, als Kontrolle von to_dummy()), nur im Lernpfad (TEMPLATES_LERNPFAD in content.ts).
   Wird nach daten.js geladen; die Engine ruft window.KAPITEL(hilfen) einmal auf. */
'use strict';
window.KAPITEL = ({ D, T, esc, warum, probier, denk }) => {
// Vorlagen nur im Lernpfad (A2: einen Dummy auszählen); T ist D.TEMPLATES.
Object.assign(T, D.TEMPLATES_LERNPFAD);

/* ---------- Fragen: Texte an die Schritte dieser Seite anpassen ---------- */
const ohneTicks = s => String(s).replace(/`([^`]+)`/g, '$1');
const VERSATZ = { a3: 2, a4: 1 };
const seite = (s, plus) => (typeof s !== 'string' || !plus ? s : s.replace(/Schritt (\d+)/g, (_, n) => `Schritt ${+n + plus}`));
const TEXT = D.TEXT_LERNPFAD;
const umschreiben = (s, paare) => (typeof s !== 'string' ? s : paare.reduce((t, [a, b]) => t.split(a).join(b), s));
const ALLE = Object.fromEntries(Object.values(D.QUESTIONS).flat().map(q => [q.id, q]));
/** Eine Frage im Wortlaut dieser Seite: Ersetzungen aus TEXT_LERNPFAD, dann (nur Übung 1 und 2) die Schrittnummern. IDs und Zielwerte bleiben. */
const frage = (id, abschnitt) => {
  const q = ALLE[id];
  const u = s => seite(umschreiben(s, TEXT[id] ?? []), VERSATZ[abschnitt]);
  return {
    ...q,
    label: u(q.label), help: u(q.help), hint: u(q.hint), short: q.short ? ohneTicks(u(q.short)) : q.short,
    right: u(q.right).replace('(Grundlage 4a)', '(Verstehen zu Übung 2)'),
    ...(q.cases ? { cases: q.cases.map(c => ({ ...c, text: u(c.text) })) } : {}),
    ...(q.wrong ? { wrong: Object.fromEntries(Object.entries(q.wrong).map(([k, v]) => [k, u(v)])) } : {}),
    ...(q.options ? { options: q.options.map(o => ({ ...o, label: ohneTicks(u(o.label)) })) } : {}),
  };
};
const fragen = (ids, abschnitt) => ids.map(id => frage(id, abschnitt));

/* ---------- Hilfe in drei Stufen (Engine: D.HINTS[Aufgaben-Id]); in Übung 1 und 2 rücken die Schritte nach ---------- */
if (D.HINTS_LERNPFAD && !D.HINTS_LERNPFAD.__k10) {
  D.HINTS = Object.fromEntries(Object.entries(D.HINTS_LERNPFAD).map(([k, h]) => [k, h.map(t => seite(t, VERSATZ[k]))]));
  Object.defineProperty(D.HINTS_LERNPFAD, '__k10', { value: true });
}
/** Festlegen mit der Auflösung aus RESOLUTIONS (erscheint, sobald alle Fragen der Übung richtig sind). */
const festlegen = key => ({ ...D.PREDICTIONS[key], aufloesung: D.RESOLUTIONS[key] });
/** Festlegen in Übung 3 und 4 (Aufgaben-Abgleich): eigene Festlegungen des Lernpfads, Auflösung ohne Antworten anderer Abschnitte. */
const vorL = k => { const p = D.FESTLEGUNG_LERNPFAD[k]; return { id: p.id, prompt: p.prompt, options: p.options, aufloesung: p.resolution }; };

// „R meldet einen Fehler“: content.ts hat { says, plain, what, todo }, die Engine erwartet { says: Teile, helps: Teile }.
const teile = t => t.split(/`([^`]+)`/).map((x, i) => (i % 2 ? { code: x } : x)).filter(x => x !== '');
if (Array.isArray(D.ERROR_HELP) && D.ERROR_HELP.length && !D.ERROR_HELP[0].helps) {
  D.ERROR_HELP = D.ERROR_HELP.map(r => {
    const what = r.what.replace('Jede Werkstatt beginnt mit dem frischen `allbus`.', 'Jeder Block beginnt mit dem eingelesenen `allbus` und bildet seine Variablen selbst.');
    const todo = r.todo.replace('Mit „Zurücksetzen“ holst du sie zurück.', 'Fehlt etwas, kopier die Vorlage aus der Aufgabe neu.');
    return { says: r.plain ? [r.says] : [{ code: r.says }], helps: [...teile(what), ' ', ...teile(todo)] };
  });
}

/* ---------- Zusatzinfos ---------- */
const RSTUDIO = warum('Lieber in RStudio?', 'Dann führst du dort vorher den Startblock aus (Pakete laden, ALLBUS einlesen). Danach kopierst du die Vorlage mit <b>Kopieren</b> in dein ⟪Skript⟫.<pre>' + esc(T.start.code) + '</pre>', 'r1');
const ZAHLEN = 'Kommazahlen schreibst du mit Punkt, ein Minus gehört mit dazu, etwa <code>-0.5</code>.';
const GEWICHTET = warum('Alle Zahlen gewichtet', 'Alle Zahlen in diesem Kapitel sind ⟪gewichtet⟫ mit <code>wghtpew</code>, genau wie die Ausgabe deiner Vorlagen (kennst du aus Sitzung 6). In der Ausgabe ist N dann die Summe der Gewichte, gerundet, nicht die Zahl der Befragten.');
const INFO_A1 = 'Der ALLBUS fragt, wie zufrieden man mit der Demokratie in Deutschland ist (<code>ps03</code>), wie man die eigene wirtschaftliche Lage einschätzt (<code>ep03</code>) und wie die wirtschaftliche Lage in Deutschland (<code>ep01</code>). Alle drei zählen von „sehr gut“ oder „sehr zufrieden“ nach unten. Die Vorlage polt sie um: <code>demo</code> reicht dann von 1 (sehr unzufrieden) bis 6 (sehr zufrieden), <code>lage</code> und <code>dlage</code> von 1 (sehr schlecht) bis 5 (sehr gut).';
const GRUPPEN_TABELLE = '<table class="daten"><caption class="sr-only">Die vier Gruppen von dg03</caption><thead><tr><th scope="col">Code</th><th scope="col">Gruppe</th><th scope="col">Dummy</th></tr></thead><tbody>'
  + '<tr><td>1</td><td>Ost-Bleibende: im Osten aufgewachsen, lebt im Osten</td><td><code>dg03_1</code></td></tr>'
  + '<tr><td>2</td><td>Ost→West: im Osten aufgewachsen, lebt im Westen</td><td><code>dg03_2</code></td></tr>'
  + '<tr><td>3</td><td>West→Ost: im Westen aufgewachsen, lebt im Osten</td><td><code>dg03_3</code></td></tr>'
  + '<tr><td>4</td><td>West-Bleibende: im Westen aufgewachsen, lebt im Westen</td><td><code>dg03_4</code></td></tr></tbody></table>';

/* ---------- Aufgaben ---------- */
const TASKS = [
  { id: 'a1', n: 1, titel: 'Eigene Lage oder Lage des Landes?', pflicht: true, grund: 'g1',
    frage: 'Hängt die Zufriedenheit mit der Demokratie an der eigenen wirtschaftlichen Lage, oder daran, wie man die Lage in Deutschland sieht?',
    ziel: 'du hast an einem Beispiel selbst gesehen, was kontrollieren heißt und wann sich B dabei ändert, und kannst für die echten Befragten sagen, wie stark die eigene Lage mit der Demokratiezufriedenheit zusammenhängt, einmal allein und einmal bei gleicher Einschätzung der Lage Deutschlands, und warum sich die Zahl ändert.',
    info: INFO_A1,
    infoMehr: [
      warum('Warum fehlen so viele Befragte?', 'Die Demokratiefrage haben nur etwa zwei Drittel der Befragten bekommen; die anderen haben ⟪TNZ: SPLIT⟫ (kennst du aus Sitzung 1).', 'k1-variablen'),
      GEWICHTET,
    ],
    schritte: [
      { id: 'a1-z', art: 'bild', titel: 'Zum Anfassen: einen Zusammenhang kontrollieren', baustein: 'AnfassenKontrolle', haken: 'Alle Teile erledigt',
        text: 'Was heißt es, einen Zusammenhang zu ⟪kontrollieren|kontrollvariable⟫? Bevor du die echten Befragten rechnest, probierst du es an 16 Personen aus: Einkommen und Lebenszufriedenheit, getrennt nach Erwerbstätigkeit. Du zeichnest die Steigung innerhalb der Gruppen ein und verschiebst die Gruppen, bis Kontrollieren an B nichts mehr ändert. Jede Aufgabe prüfst du mit <b>Prüfen</b>.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k1-kontrolle',
          kurz: 'Ein Modell mit mehreren ⟪Prädiktoren⟫ heißt <b>⟪multiple Regression|lineare-regression⟫</b>. Du baust an einem Beispiel auf, was sie mit B macht: Die Linie für alle zeigt den ⟪Bruttoeffekt⟫, die Linien innerhalb der Gruppen den ⟪Nettoeffekt⟫. Das Beispiel verrät nichts über die echten Befragten.',
          denken: [
            'Teil 1: Schau dir die Punkte an. Wo liegen die Kreise, wo die Quadrate, beim Einkommen und bei der Zufriedenheit?',
            'Teil 1: Stell die Marke so ein, dass deine beiden gestrichelten Linien möglichst gut durch ihre Gruppe laufen. Ist das steiler oder flacher als die graue Linie für alle?',
            'Teil 2: Beobachte die graue Linie, während du die Gruppen verschiebst. Wann verbindet sie nur noch, was es innerhalb der Gruppen auch gibt?',
          ],
          verwechslung: '„Kontrolliert für die Erwerbstätigkeit“ heißt nicht, dass die Erwerbstätigkeit keine Rolle spielt. Sie hat im Modell ihr eigenes B: den Abstand der beiden Linien.' })] },
      { id: 'a1-1', art: 'code', titel: 'Die eigene Lage allein', wk: ['a1'], bekannt: 'linear_regression() aus Sitzung 9',
        text: 'Zuerst der Zusammenhang ohne weitere Prädiktoren: Wie stark hängt die eigene Lage allein mit der Demokratiezufriedenheit zusammen? Die Vorlage sagt dafür die Demokratiezufriedenheit aus der eigenen Lage vorher. Lies unter <b>Coefficients</b> das B von <code>lage</code> und unter <b>Model Summary</b> R Square. Die gelbe Stelle in Zeile 9, <code>lage</code> in der Formel, ergänzt du in Schritt 3.',
        mehr: [denk('Was macht die Vorlage?', { grund: 'k1-variablen',
          kurz: 'Die Vorlage bildet drei umgepolte Variablen, damit eine höhere Zahl „zufriedener“ bzw. „besser“ heißt: <code>demo</code> (1 bis 6), <code>lage</code> und <code>dlage</code> (1 bis 5). Dann rechnet sie <code>demo ~ lage</code>, gewichtet. <b>⟪B|regressionskoeffizient⟫</b> sagt, wie stark sich die Vorhersage mit jeder Stufe des Prädiktors ändert, wie die Steigung der Geraden in Sitzung 9.',
          denken: [
            'Lies <code>mutate()</code>: Welche drei ⟪Variablen⟫ entstehen, und aus welchen ALLBUS-Variablen?',
            'Schau in die Formel: <code>dlage</code> gibt es schon, steht aber noch nicht drin. Das kommt in Schritt 3.',
            'Such in der Ausgabe unter Coefficients die Zeile <code>lage</code>, Spalte B, und unter Model Summary R Square.',
            'Prüf im Kopf der Ausgabe Formula, Weights und N.',
          ],
          verwechslung: 'In der Zeile <code>lage</code> stehen mehrere Zahlen nebeneinander. Lies den Spaltenkopf, bevor du eine nimmst.',
          zusatz: 'Notier dir B und R Square gleich mit <b>+ Notiz</b>: Schritt 3 ersetzt die Ausgabe.' }),
          RSTUDIO,
          warum('Wo steht was in der Ausgabe?', 'B steht unter Coefficients in der Spalte B, in der Zeile der Variable. R Square steht unter Model Summary. Im Kopf prüfst du Formula, Weights und N.', 'r2')] },
      { id: 'a1-2', art: 'aendern', titel: 'Die Lage Deutschlands mit berücksichtigen', neu: true, block: 'a1-1',
        text: 'Jetzt kommt die Einschätzung der Lage Deutschlands als zweiter Prädiktor ins Modell, wie die Erwerbstätigkeit im Beispiel aus Schritt 1. Dafür änderst du nur die Formel. Notier dir zuerst B von <code>lage</code> und R Square aus Schritt 2 mit <b>+ Notiz</b>; beim erneuten Ausführen wird die Ausgabe ersetzt, und die Zahlen brauchst du in Schritt 4. Ändere dann im Journal den Block aus Schritt 2: Schreib in Zeile 9 hinter die gelbe Stelle <code>lage</code> noch <code>+ dlage</code>, sodass dort <code>demo ~ lage + dlage</code> steht, und führ den Block erneut aus. Lies wieder B von <code>lage</code>. Prüf in der Ausgabe die Zeile „Formula“: Dort muss <code>demo ~ lage + dlage</code> stehen.',
        mehr: [
          denk('Plus oder Komma?', { grund: 'k1-formel',
            kurz: 'Ein zweiter Prädiktor kommt ins Modell. Dafür holst du keine neue Vorlage, sondern änderst eine Stelle: In der Formel kommt ein Prädiktor dazu. Das <code>+</code> heißt „und dieser Prädiktor auch“. Jeder Prädiktor bekommt dann unter Coefficients seine eigene Zeile mit eigenem B.',
            denken: [
              'Hast du B von <code>lage</code> und R Square aus Schritt 2 notiert? Die neue Ausgabe ersetzt die alte.',
              'Such in Zeile 9 die gelbe Stelle <code>lage</code> und schreib dahinter <code>+ dlage</code>.',
              'Prüf nach dem Ausführen die Zeile „Formula“ und ob es unter Coefficients eine Zeile <code>dlage</code> gibt.',
              'Schau auf N: Ins Modell kommt nur, wer bei allen Variablen der Formel einen gültigen ⟪Wert⟫ hat (⟪fallweiser Ausschluss⟫).',
            ],
            verwechslung: 'Komma statt Plus: Mit <code>demo ~ lage, dlage</code> meldet R keinen Fehler, rechnet aber still nur mit <code>lage</code>.' }),
          warum('Muss ich dlage erst bilden?', 'Nein. Die Vorlage bildet <code>dlage</code> schon in <code>mutate()</code> (Zeile 7). Du änderst nur die Formel.')] },
      { id: 'a1-4', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.a1, 'a1'),
        text: 'Für die Deutung hilft das Beispiel aus Schritt 1: Dort hast du gesehen, wen ein B mit Kontrolle vergleicht und wann es sich ändert.',
        mehr: [denk('Wo lese ich das ab?', { grund: 'k1-ergebnis',
          kurz: 'Zwei Zahlen stehen in deinen Ausgaben, die beiden Deutungen bereitest du mit dem Beispiel aus Schritt 1 vor.',
          denken: [
            '<b>B von <code>lage</code> allein:</b> deine Notiz aus Schritt 2, Coefficients, Zeile <code>lage</code>, Spalte B.',
            '<b>B von <code>lage</code> mit beiden:</b> Ausgabe nach Schritt 3, dieselbe Zeile und Spalte.',
            '<b>Was das B mit beiden heißt:</b> Achte in den Möglichkeiten auf „bei gleicher …“, auf „Prozent“ und auf „dadurch“.',
            '<b>Warum es kleiner wird:</b> Denk an Teil 2 von Schritt 1. Wann ändert Kontrollieren an B etwas?',
          ],
          verwechslung: 'Für jede Zahl gilt: erst die Zeile der Variable suchen, dann die Spalte lesen, nach der gefragt ist.' }),
          warum('Welche der beiden Zahlen stimmt?', 'Beide. Sie beantworten verschiedene Fragen: ohne Kontrolle, wie sich Menschen insgesamt unterscheiden; mit Kontrolle, wie sie sich unterscheiden, wenn der andere Prädiktor gleich ist.', 'k1-kontrolle'),
          probier('Besser oder schlechter in einem Jahr?', 'Spielt auch eine Rolle, ob man erwartet, dass die Lage Deutschlands in einem Jahr besser oder schlechter ist? Die Vorlage nimmt <code>zukunft</code> (ep04 ⟪umgepolt⟫: höher = besser) als dritten Prädiktor dazu.', T.frei_a1.code, 'a1')] },
    ],
    probier: { idee: 'Spielt auch eine Rolle, ob man erwartet, dass die Lage Deutschlands in einem Jahr besser oder schlechter ist (ep04)?', code: T.frei_a1.code },
    ohneGrafik: 'Das Element in Schritt 1 hat eine Textfassung und eine Tabelle. Alle Zahlen, nach denen gefragt wird, stehen in der Ausgabe von <code>summary()</code> unter Coefficients.' },

  { id: 'a2', n: 2, titel: 'Prägung oder Ort?', pflicht: true, grund: 'g2',
    frage: 'Im Osten sind die Befragten im Schnitt weniger zufrieden mit der Demokratie. Liegt das daran, wo jemand aufgewachsen ist, oder daran, wo er heute lebt?',
    ziel: 'du hast an einem Beispiel selbst gebaut, wie Gruppen als ⟪Dummyvariablen|dummy⟫ ins Modell kommen und was die ⟪Referenzgruppe⟫ ist, und kannst für vier Gruppen sagen, wie weit sie von der Referenzgruppe entfernt liegen, wie sicher das ist und ob die Umgezogenen eher ihrer Herkunft oder ihrem Wohnort ähneln.',
    info: 'Die Variable <code>dg03</code> teilt die Befragten in vier Gruppen, je nachdem, wo sie ihre Jugend verbracht haben und wo sie heute befragt wurden:' + GRUPPEN_TABELLE
      + '<b>Prägung:</b> Wer im Osten aufwuchs, bleibt so zufrieden oder unzufrieden wie dort, egal wo er heute lebt. Dann ähneln die Ost→West-Umgezogenen den Ost-Bleibenden. <b>Ort:</b> Es zählt, wo man heute lebt. Dann ähneln die West→Ost-Umgezogenen den Ost-Bleibenden. Die Umgezogenen sind wenige: Von den Befragten mit Demokratiefrage sind 91 von Ost nach West und 97 von West nach Ost gezogen (gezählt, nicht gewichtet).',
    infoMehr: [
      warum('Wertelabels im ALLBUS', 'Im ⟪Datensatz⟫ tragen die Gruppen diese ⟪Wertelabels⟫: O.JUGEND-O.INT. (1), O.JUGEND-W.INT. (2), W.JUGEND-O.INT. (3) und W.JUGEND-W.INT. (4). Gemeint ist: Jugend im Osten oder Westen, Interview im Osten oder Westen.'),
      warum('Die vier Gruppen als Kreuztabelle', 'Ordne die vier Gruppen wie in einer ⟪Kreuztabelle⟫: zwei Zeilen (aufgewachsen im Osten oder im Westen), zwei Spalten (lebt heute im Osten oder im Westen). Bei Prägung wären die Gruppen einer Zeile gleich, bei Ort die Gruppen einer Spalte.', 'k2-gruppen'),
    ],
    schritte: [
      { id: 'a2-z', art: 'bild', titel: 'Zum Anfassen: vier Gruppen, eine als Maßstab', baustein: 'AnfassenDummy', haken: 'Alle Teile erledigt',
        text: 'Wie kommen vier Gruppen ins Modell? Bevor R rechnet, probierst du es an einem Rechenbeispiel aus: vier Gruppen nach Wohnform und ihre mittlere Lebenszufriedenheit. Du wählst einen Maßstab, ziehst Pfeile zu den anderen Gruppen und schaust, wie sicher jeder Pfeil ist. Jede Aufgabe prüfst du mit <b>Prüfen</b>. Der letzte Teil legt die echten Zahlen aus Aufgabe 2 in dasselbe Bild; er öffnet sich, sobald in <a href="#a2-5">Schritt 3</a> alle Fragen richtig sind.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k2-dummies',
          kurz: 'Gruppen ohne Reihenfolge kommen nicht als eine Zahl ins Modell. Du baust selbst, was R stattdessen tut: Eine Gruppe ist der Maßstab, und jede andere bekommt einen Pfeil vom Maßstab aus. Das Beispiel verrät nichts über die echten Befragten.',
          denken: [
            'Teil 1: Wo beginnt jeder Pfeil, wo endet er? Zeigt er nach links oder nach rechts?',
            'Teil 2: Wie breit ist jede Klammer, und wie viele Personen stehen hinter ihrer Gruppe?',
          ],
          verwechslung: 'Ein Pfeil ist kein Mittelwert, sondern ein Abstand: vom Maßstab bis zur Gruppe, mit Vorzeichen.' })] },
      { id: 'a2-1', art: 'code', titel: 'Vier Gruppen, eine Referenzgruppe', wk: ['a2', 'a2f_lp'], neu: true, bekannt: 'frequency() aus Sitzung 1, drop_na() aus Sitzung 4',
        text: 'Vier Gruppen ohne Reihenfolge kommen als Dummyvariablen ins Modell, je Gruppe eine 0/1-Variable. Eine Gruppe bleibt als Vergleichspunkt draußen, wie der Maßstab in Schritt 1. Das Werkzeug dafür ist <code>to_dummy(dg03)</code>: Es bildet die vier Dummies, in die Formel kommen drei. <code>dg03_4</code> fehlt, also sind die West-Bleibenden die Referenz. Lies unter Coefficients die ⟪Konstante⟫ (Intercept) und die drei B, dazu für dieselben Zeilen das ⟪Konfidenzintervall⟫ (95% CI Lower und Upper). Im Journal steht es in einem zweiten Block darunter, mit denselben Zeilennamen. Die gelbe Stelle in Zeile 9, <code>dg03_1</code>, tauschst du in Übung 3, wenn du magst. Die zweite Vorlage prüft, was <code>to_dummy()</code> gebildet hat: <code>frequency(dg03_2)</code> zählt den Dummy der Ost→West-Umgezogenen bei allen mit Demokratiefrage aus, gezählt, nicht gewichtet. Lies, welche Werte vorkommen und wie oft die 1: Passt das zur Zahl für Ost→West oben in der Aufgabe?',
        mehr: [denk('Warum nur drei von vier Dummies?', { grund: 'k2-dummies',
          kurz: '<code>to_dummy(dg03)</code> macht aus den vier Gruppen vier <b>⟪Dummyvariablen⟫</b>, kurz gesagt: je Gruppe eine 0/1-Variable. Ins Modell kommen nur drei. Die Gruppe, deren Dummy fehlt, ist die <b>⟪Referenzgruppe⟫</b>: Die Konstante ist ihr ⟪Mittelwert⟫, und jedes B ist der Pfeil von ihr zu einer anderen Gruppe.',
          denken: [
            'Lies die Formel: Welcher der vier Dummies fehlt? Welche Gruppe ist damit die Referenz?',
            'Such unter Coefficients die Zeile (Intercept): Wessen Mittelwert ist das?',
            'Geh die drei Zeilen <code>dg03_1</code>, <code>dg03_2</code>, <code>dg03_3</code> durch: Zu welcher Gruppe gehört jede, und liegt sie über oder unter der Referenz?',
            'Lies für dieselben drei Zeilen 95% CI Lower und Upper, im Journal im Block darunter: Das sind die Enden der Klammer aus Teil 2 von Schritt 1.',
            'In der zweiten Vorlage: Welche gültigen Werte hat <code>dg03_2</code>, und wie viele Befragte haben die 1? Unter „System“ stehen alle ohne gültigen Wert bei <code>dg03</code>.',
          ],
          bild: 'DummyTable', bildtext: 'Ein anderes Beispiel: der Familienstand mit fünf Gruppen als fünf 0/1-Variablen.',
          verwechslung: 'Lies die Zahl in der Zeile eines Dummys als Unterschied zur Referenzgruppe, wie den Pfeil in Schritt 1, nicht als Mittelwert der Gruppe.' }),
          RSTUDIO,
          warum('Was macht to_dummy()?', 'Es macht aus einer Variable mit Gruppen für jede Gruppe eine 0/1-Variable. <code>dg03_1</code> ist 1 für die Gruppe mit dem ⟪Code⟫ 1 (Ost-Bleibende) und 0 für alle anderen. <code>demo</code> bildet die Vorlage wie in Aufgabe 1.', 'r3')] },
      { id: 'a2-5', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.a2, 'a2'),
        text: 'Für das Muster vergleichst du die B der beiden Umzugsgruppen mit dem B der Ost-Bleibenden, für die Unsicherheit ihre Konfidenzintervalle, wie die Klammern in Schritt 1, Teil 2. Sind alle Fragen richtig, öffnet sich in <a href="#a2-z">Schritt 1</a> der letzte Teil: dasselbe Bild für Aufgabe 2.',
        mehr: [denk('Wo lese ich das ab?', { grund: 'k2-deuten',
          kurz: 'Alle Zahlen stehen in der Ausgabe aus Schritt 2. Mit Referenz West-Bleibende ist jedes B der Unterschied zu den West-Bleibenden.',
          denken: [
            '<b>B der Ost-Bleibenden:</b> Ausgabe aus Schritt 2, Coefficients, Zeile <code>dg03_1</code>, Spalte B, mit Vorzeichen.',
            '<b>Muster:</b> Bei Prägung läge Ost→West nah bei den Ost-Bleibenden, bei Ort läge West→Ost nah bei ihnen. Liegt jede Umzugsgruppe nah am B der Ost-Bleibenden oder nah bei 0?',
            '<b>Konfidenzintervalle:</b> Schließt das Intervall jeder Umzugsgruppe die 0 ein? Wie viele Befragte stehen hinter diesen Gruppen?',
          ],
          verwechslung: 'Jedes B und jedes Intervall gilt für den Unterschied zur Referenzgruppe, nicht zu den anderen Gruppen.' }),
          warum('Warum steht N = 3.222 in der Ausgabe?', 'N = 3.222 ist die Summe der Gewichte. Gezählt sind es 3.254 Befragte: 1.003 Ost-Bleibende, 91 Ost→West, 97 West→Ost, 2.063 West-Bleibende. Weil der Osten im ALLBUS absichtlich stärker vertreten ist, zählen Befragte im Osten gewichtet weniger.'),
          probier('Wer von West nach Ost zieht, hat oft Abitur. Ändert sich das Bild, wenn du das Abitur konstant hältst?', 'Die Vorlage nimmt <code>abitur</code> als vierten Prädiktor dazu.', T.frei_a2.code, 'a2')] },
    ],
    plenum: 'Die beiden Umzugsgruppen beruhen auf 91 und 97 Befragten. Wie würdet ihr das Ergebnis in einem Zeitungsartikel vorsichtig formulieren? Bringt einen Satz mit.',
    probier: { idee: 'Wer von West nach Ost zieht, hat oft Abitur. Ändert sich das Bild, wenn du das Abitur konstant hältst?', code: T.frei_a2.code },
    ohneGrafik: 'Das Element in Schritt 1 hat eine Textfassung und eine Tabelle. Die vier Gruppen stehen als Tabelle oben in der Aufgabe; alle Zahlen stehen in der Ausgabe von <code>summary()</code> unter Coefficients.' },

  { id: 'a3', n: 3, uebung: true, titel: 'Was wiegt mehr, und was bleibt vom Ost-West-Unterschied?', grund: 'g3',
    frage: 'Welche von vier Eigenschaften hängt am stärksten mit der Demokratiezufriedenheit zusammen, und wie groß bleibt der Unterschied zwischen Ost und West, wenn die anderen drei gleich sind?',
    ziel: 'du kannst Prädiktoren mit Beta vergleichen, sagen, wie viel vom Ost-West-Unterschied bleibt, wenn wirtschaftliche Lage und Abitur konstant gehalten werden, und mit korrigiertem R² und VIF prüfen, ob das Modell trägt. Dein Ergebnis hältst du in einem kurzen Bericht fest.',
    info: 'Ins Modell kommen vier Prädiktoren: die eigene wirtschaftliche Lage (<code>lage</code>) und die Lage Deutschlands (<code>dlage</code>) aus Aufgabe 1, beide von 1 sehr schlecht bis 5 sehr gut; das Wohngebiet (<code>ost</code>: 1 Osten, 0 Westen, eine 0/1-Variable) und der Schulabschluss (<code>abitur</code>: 1 Fachhochschulreife oder Abitur, 0 ohne Abschluss, Volks- oder Hauptschule oder Mittlere Reife; „anderer Abschluss“ und „noch Schüler“ fehlen im Modell).',
    schritte: [
      { id: 'a3-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: festlegen('a3'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k3-luecke',
          kurz: 'Der <b>Ost-West-Unterschied</b> (im Alltag oft „Ost-West-Lücke“) ist das B von <code>ost</code>: wie weit der Osten in der Demokratiezufriedenheit von der ⟪Referenzgruppe⟫ Westen entfernt liegt. Du legst fest, wie viel davon bleibt, wenn eigene Lage, Lage Deutschlands und Abitur konstant gehalten werden. Es zählt nicht, ob du richtig liegst.',
          denken: [
            'Frag dich: Unterscheiden sich Osten und Westen in diesen drei Dingen, in der eigenen Lage, im Blick auf die Lage Deutschlands, im Abitur?',
            'Und wie eng hängen diese drei mit der Demokratiezufriedenheit zusammen?',
            'Je mehr vom Ost-West-Unterschied mit diesen drei Dingen zusammenhängt, desto weniger bleibt. Wähl eine Antwort; ob sie passt, siehst du in Schritt 5.',
          ],
          verwechslung: 'Was bleibt, sagt nicht, woran der Unterschied liegt. Eine Regression zeigt Zusammenhänge, keine ⟪Ursachen⟫.' })] },
      { id: 'a3-z', art: 'bild', titel: 'Zum Anfassen: Brutto- und Nettounterschied zweier Gruppen', baustein: 'AnfassenGruppen', haken: 'Alle Teile erledigt',
        text: 'Der Ost-West-Unterschied ist das B einer 0/1-Variable, eines ⟪Dummys|dummy⟫ wie in Aufgabe 2. Was mit so einem Unterschied passiert, wenn weitere Prädiktoren ins Modell kommen, probierst du am Beispiel aus Aufgabe 1 aus: Erwerbstätige und Nicht-Erwerbstätige, ihr Einkommen und ihre Lebenszufriedenheit. Jede Aufgabe prüfst du mit <b>Prüfen</b>.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k3-luecke',
          kurz: 'Steht ein Dummy allein im Modell, misst sein B den Unterschied der Mittelwerte: den ⟪Bruttoeffekt⟫. Kommt ein weiterer Prädiktor dazu, misst B des Dummys den Unterschied bei gleichem Wert dieses Prädiktors: den ⟪Nettoeffekt⟫. Das Beispiel verrät nichts über die echten Daten.',
          denken: [
            'Teil 1: Lies zuerst den Unterschied der Mittelwerte ab: Wie weit liegen die waagerechten Linien auseinander?',
            'Teil 1: Schau dann auf Kreise und Quadrate mit ähnlichem Einkommen. Liegen sie genauso weit auseinander?',
            'Teil 2: Vergleich den Abstand der Mittelwerte mit dem Abstand der parallelen Linien.',
          ],
          verwechslung: 'Brutto und netto sind beide richtig. Sie beantworten verschiedene Fragen: Unterschied insgesamt, oder Unterschied bei gleichem Einkommen.' })] },
      { id: 'a3-1', art: 'code', titel: 'Vier Eigenschaften zugleich berücksichtigen', wk: ['a3'], bekannt: '0/1-Variable mit rec() aus Sitzung 5',
        text: 'Jetzt stehen vier Prädiktoren zugleich im Modell. Jedes B gilt dann bei gleichen Werten der anderen drei. Lies unter <b>Coefficients</b> die Spalten B und Beta, unter <b>Model Summary</b> R Square und Adjusted R Square, unter <b>Collinearity Statistics</b> die VIF.',
        mehr: [denk('Wie entstehen ost und abitur?', { grund: 'k3-modell',
          kurz: 'Ins Modell kommen vier Prädiktoren. <code>lage</code> und <code>dlage</code> kennst du aus Aufgabe 1. <code>ost</code> und <code>abitur</code> macht <code>rec()</code> zu <b>0/1-Variablen</b>, kurz gesagt: 1 für die eine Gruppe, 0 für die andere. Jedes B gilt bei gleichen Werten der anderen drei; sie sind füreinander ⟪Kontrollvariablen⟫.',
          denken: [
            'Lies die beiden <code>rec()</code>-Zeilen: Wer bekommt bei <code>ost</code> die 1, wer bei <code>abitur</code>? Was macht <code>else=NA</code>?',
            'Such unter Coefficients die Spalten B und Beta nebeneinander.',
            'Such unter Model Summary R Square und Adjusted R Square, ganz unten unter Collinearity Statistics die VIF.',
            'Frag dich bei B von <code>ost</code>: Bei welchen gleichen Werten vergleicht es Osten und Westen?',
          ],
          verwechslung: 'Ein höheres R² heißt nicht, dass jeder Prädiktor etwas beiträgt. Das zeigt erst sein eigenes B mit Konfidenzintervall und ⟪Signifikanz⟫.' }),
          RSTUDIO,
          warum('Was ist Adjusted R Square?', 'Das korrigierte R², ein R² mit einer Korrektur für die Zahl der Prädiktoren. Wie die Korrektur wirkt, zeigt Verstehen.', 'k3-r2'),
          warum('Was sagt der VIF?', 'Wie sehr ein Prädiktor schon in den anderen steckt. 1 heißt: gar nicht. Wie du die Werte einordnest, überlegst du in Schritt 6.', 'k3-vif')] },
      { id: 'a3-2', art: 'lesen', titel: 'Was wiegt mehr? B und Beta',
        text: 'Jetzt vergleichst du die vier Prädiktoren miteinander. Welcher Prädiktor hat das größte Beta? Vergleiche die Zahlen ohne Vorzeichen. Stimmt die Reihenfolge der B mit der Reihenfolge der Beta überein? Schau besonders auf <code>lage</code> und <code>abitur</code>.',
        mehr: [denk('Wie vergleiche ich B und Beta?', { grund: 'k3-beta',
          kurz: 'Der <b>standardisierte Koeffizient Beta</b> ist B, umgerechnet auf die ⟪Standardabweichung⟫ (das Band aus Sitzung 4).',
          denken: [
            'Geh die Spalte Beta durch und vergleich die Zahlen ohne Vorzeichen: Welcher Betrag ist der größte?',
            'Bring dann die B ohne Vorzeichen in eine Reihenfolge. Ist es dieselbe wie bei Beta?',
            'Schau auf <code>lage</code> und <code>abitur</code>: Welches B ist größer, welches Beta?',
          ],
          bild: 'BetaRuler', bildtext: 'Ein anderes Beispiel: Alter in Jahren und Gesundheit in Stufen, beide auf dasselbe Lineal gebracht.',
          verwechslung: 'B und Beta stehen nebeneinander. Lies den Spaltenkopf, bevor du vergleichst.' })] },
      { id: 'a3-3', art: 'code', titel: 'Was bleibt vom Ost-West-Unterschied?', wk: ['a3_ost'],
        text: 'Wie viel vom Ost-West-Unterschied bleibt, siehst du erst im Vergleich mit einem Modell ohne Kontrollen. Dafür rechnet die zweite Vorlage <code>ost</code> ohne weitere Prädiktoren. Ihr B heißt ⟪Bruttoeffekt⟫: der Unterschied, den du siehst, wenn du nichts anderes berücksichtigst. Das B von <code>ost</code> aus Schritt 3 heißt ⟪Nettoeffekt⟫: der Unterschied, der bei gleicher Lage und gleichem Abitur bleibt. Führ die Vorlage aus und vergleiche die beiden.',
        mehr: [
          denk('Wie vergleiche ich die beiden B?', { grund: 'k3-luecke',
            kurz: 'Die zweite Vorlage rechnet <code>ost</code> allein: Ihr B ist der <b>Bruttoeffekt</b>, der Ost-West-Unterschied insgesamt, so wie die Menschen sind. Das B aus Schritt 3 ist der <b>Nettoeffekt</b>, der Unterschied bei gleicher Lage und gleichem Abitur. Der Anteil, der bleibt, ist Nettoeffekt ÷ Bruttoeffekt, wie in Teil 2 von Schritt 2.',
            denken: [
              'Lies in der Ausgabe der zweiten Vorlage B von <code>ost</code>.',
              'Nimm B von <code>ost</code> aus Schritt 3 dazu.',
              'Teil den Nettoeffekt (B mit Kontrollen) durch den Bruttoeffekt (B ohne Kontrollen). Zum Beispiel: −0,3 ÷ −0,9 ≈ 0,33, dann bliebe ein Drittel.',
              'Je näher das Ergebnis an 1 liegt, desto weniger hängt der Ost-West-Unterschied an Lage und Abitur. Vergleich mit deiner Festlegung aus Schritt 1.',
            ],
            verwechslung: 'Beide B stimmen. Sie beantworten verschiedene Fragen: insgesamt, oder bei gleicher Lage und gleichem Abitur.',
            zusatz: ZAHLEN + ' Du kannst den Bruch mit R als Taschenrechner ausrechnen.' }),
          probier('Wie viel trägt die Lage Deutschlands?', 'Nimm sie heraus und vergleiche R², korrigiertes R² und die übrigen B.', T.frei_a3.code, 'a3')] },
      { id: 'a3-4', art: 'fragen', titel: 'Ergebnis festhalten und Modell prüfen', fragen: fragen(D.QUESTIONS.a3.map(q => q.id), 'a3'),
        mehr: [denk('Wo lese ich das ab?', { grund: 'k3-luecke',
          kurz: 'Fast alles steht in der Ausgabe aus Schritt 3, nur B von <code>ost</code> allein steht in der Ausgabe aus Schritt 5.',
          denken: [
            '<b>Größtes Beta und Beta von <code>lage</code>:</b> Ausgabe aus Schritt 3, Spalte Beta, ohne Vorzeichen vergleichen.',
            '<b>Welcher Satz über B und Beta stimmt:</b> dein Vergleich aus Schritt 4.',
            '<b>Korrigiertes R² und VIF:</b> Model Summary, Zeile Adjusted R Square; ganz unten Collinearity Statistics, Spalte VIF. Wie man den VIF liest, steht in Verstehen auf der Karte „Zwei Prädiktoren, die fast dasselbe sagen: Multikollinearität“.',
            '<b>B von <code>ost</code> allein:</b> Ausgabe aus Schritt 5.',
          ],
          verwechslung: 'B und Beta stehen nebeneinander. Für die Fragen nach Beta zählt nur die Spalte Beta.' })] },
      { id: 'a3-5', art: 'journal', titel: 'Den Bericht schreiben',
        text: 'Schreib im Journal zwei bis drei Sätze, wie sie in einem Bericht stehen könnten. Nenne den Ost-West-Unterschied ohne und mit Kontrollen und sag dazu, was konstant gehalten wurde. Nenne, welcher Prädiktor nach Beta am stärksten mit der Demokratiezufriedenheit zusammenhängt. Sag, auf wie vielen Befragten das Modell beruht und dass gewichtet gerechnet wurde. Sag, ob korrigiertes R² und VIF Bedenken wecken. Schließ mit den Grenzen: Was kann eine Regression über Ursachen sagen?',
        mehr: [denk('Was gehört in den Bericht?', { grund: 'k5-satz',
          kurz: 'Ein Bericht soll ohne die Ausgabe verständlich sein. Darum nennt er zu jedem B, was konstant gehalten wurde und in welcher Einheit es zählt. Dazu kommen die Fallzahl, die Gewichtung, die Prüfung des Modells und die Grenzen der Auswertung. Zur Prüfung gehören zwei Zahlen: Das <b>⟪korrigierte R²|korrigiertes-r2⟫</b> zieht für jeden Prädiktor etwas ab, der <b>VIF</b> zeigt je Prädiktor, wie sehr er schon in den anderen steckt (⟪Multikollinearität⟫).',
          denken: [
            '<b>Ergebnis:</b> Wie stark unterscheiden sich Osten und Westen ohne Kontrollen, wie stark mit? Bei welchen gleichen Werten gilt die zweite Zahl?',
            '<b>Vergleich:</b> Welcher Prädiktor hat das größte Beta, und warum nimmst du dafür nicht B?',
            '<b>Grundlage:</b> Wie groß ist N, und was heißt N bei Gewichtung?',
            '<b>Prüfung:</b> Wie weit liegen R² und korrigiertes R² auseinander? Wie liegt der größte VIF zur Schwelle unter der Tabelle?',
            '<b>Grenzen:</b> Was zeigt ein Nettoeffekt nicht?',
          ],
          verwechslung: '„Der Osten ist dadurch weniger zufrieden“ behauptet eine Ursache. Eine Regression zeigt Zusammenhänge; schreib „geht einher mit“ oder „liegt im Mittel … unter“.' })] },
    ],
    probier: { idee: 'Wie viel trägt die Lage Deutschlands? Nimm sie heraus und vergleiche R², korrigiertes R² und die übrigen B.', code: T.frei_a3.code },
    ohneGrafik: 'Das Element in Schritt 2 hat eine Textfassung und eine Tabelle. Alle Zahlen stehen in den Ausgaben der beiden Vorlagen.' },

  { id: 'a4', n: 4, uebung: true, titel: 'Ist der Ost-West-Unterschied mit Abitur kleiner?', grund: 'g4',
    frage: 'Sind Befragte mit Abitur im Osten ähnlich zufrieden mit der Demokratie wie im Westen, oder gilt der Ost-West-Unterschied für beide gleich?',
    ziel: 'du kannst eine Interaktion rechnen und lesen, den Ost-West-Unterschied für Befragte mit und ohne Abitur ausrechnen und begründen, ob er verschieden groß ist. Dazu kannst du sagen, warum kleine Gruppen vorsichtig machen.',
    info: 'In Übung 1 hast du gesehen, wie viel vom Ost-West-Unterschied bleibt, wenn Lage und Abitur gleich sind: den ⟪Nettoeffekt⟫. Das sagt aber noch nicht, ob der Unterschied bei Befragten mit und ohne Abitur gleich groß ist. Das prüft eine Interaktion.',
    schritte: [
      { id: 'a4-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: festlegen('a4'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k4-interaktion',
          kurz: 'Du legst fest, ob sich Osten und Westen unter Befragten mit Abitur anders unterscheiden als unter denen ohne. Gilt ein Unterschied nicht für alle gleich, heißt das <b>Interaktion</b>, kurz gesagt: Der Unterschied, den der eine Prädiktor macht, hängt vom anderen ab. Es zählt nicht, ob du richtig liegst.',
          denken: [
            'Stell dir zwei Vergleiche vor: Osten gegen Westen bei Befragten ohne Abitur, und Osten gegen Westen bei Befragten mit Abitur.',
            'Frag dich: Gibt es einen Grund, warum der Unterschied in der einen Gruppe größer oder kleiner sein sollte als in der anderen?',
            'Wähl eine Antwort. Ob sie passt, siehst du in Schritt 4 und 5.',
          ],
          verwechslung: 'Interaktion heißt nicht, dass Wohngebiet und Abitur miteinander zusammenhängen. Es heißt: Der Ost-West-Unterschied ist je nach Abitur verschieden groß.' })] },
      { id: 'a4-1', art: 'code', titel: 'Ein Unterschied für alle', wk: ['a4'],
        text: 'Zuerst das Modell ohne Interaktion: Es nimmt an, dass sich Osten und Westen mit und ohne Abitur gleich stark unterscheiden. Die Vorlage rechnet dafür <code>demo ~ ost + abitur</code>: ein Ost-West-Unterschied für alle. Lies B von <code>ost</code>. Die gelbe Stelle in Zeile 9, das Plus zwischen <code>ost</code> und <code>abitur</code>, tauschst du in Schritt 3.',
        mehr: [denk('Was macht die Vorlage?', { grund: 'k4-interaktion',
          kurz: 'Mit <code>+</code> zwischen <code>ost</code> und <code>abitur</code> nimmt das Modell an, dass sich Osten und Westen mit und ohne Abitur gleich stark unterscheiden: ein B von <code>ost</code> für alle. Ob das stimmt, prüft erst das Modell mit <code>*</code> in Schritt 3.',
          denken: [
            'Lies <code>mutate()</code>: <code>demo</code>, <code>ost</code> und <code>abitur</code> entstehen wie in Aufgabe 1 und Übung 1.',
            'Lies die Formel: Wie viele B erwartest du unter Coefficients, außer der Konstante?',
            'Such die Zeile <code>ost</code>, Spalte B: Das ist der eine Ost-West-Unterschied für alle, bei gleichem Abitur.',
            'Notier dir dieses B mit <b>+ Notiz</b>: Schritt 3 ersetzt die Ausgabe.',
          ],
          verwechslung: 'B von <code>ost</code> ist hier kein Wert für Befragte mit oder ohne Abitur, sondern ein Unterschied, den das Modell für beide gleich annimmt.' }),
          RSTUDIO] },
      { id: 'a4-2', art: 'aendern', titel: 'Den Unterschied je nach Abitur zulassen', neu: true, block: 'a4-1',
        text: 'Jetzt darf der Ost-West-Unterschied mit und ohne Abitur verschieden groß sein. Dafür bekommt das Modell eine Interaktion; in der Formel schreibst du sie mit <code>*</code> statt <code>+</code>. Notier dir zuerst B von <code>ost</code> aus Schritt 2 mit <b>+ Notiz</b>; beim erneuten Ausführen wird die Ausgabe ersetzt. Ändere dann im Journal den Block aus Schritt 2: Tausch in Zeile 9 das gelbe <code>+</code> gegen <code>*</code> und führ den Block erneut aus. Jetzt gibt es eine Zeile <code>ost:abitur</code>. Lies B, ⟪Sig.|p-wert⟫ und das Konfidenzintervall dieser Zeile, dazu das neue B von <code>ost</code>.',
        mehr: [denk('Was heißt * in der Formel?', { grund: 'k4-stern',
          kurz: '<code>ost * abitur</code> heißt: beide Prädiktoren und dazu ihre <b>Interaktion</b>. Die Zeile mit dem Doppelpunkt sagt, um wie viel B von <code>ost</code> für Befragte mit Abitur anders ist. Das B von <code>ost</code> selbst steht dann nur noch für die Befragten mit <code>abitur</code> = 0.',
          denken: [
            'Hast du B von <code>ost</code> aus Schritt 2 notiert? Dann tausch in Zeile 9 nur das gelbe <code>+</code> gegen <code>*</code>.',
            'Prüf nach dem Ausführen: Gibt es unter Coefficients eine Zeile <code>ost:abitur</code>?',
            'Lies zu dieser Zeile drei Dinge: B, Sig. und das Konfidenzintervall (95% CI Lower und Upper, im Journal im Block darunter).',
            'Lies dazu das neue B von <code>ost</code>: Für wen gilt es jetzt?',
          ],
          bild: 'InteractionPlot', bildtext: 'Ein anderes Beispiel: Erwerbstätigkeit und Alter ab 60. Der Unterschied zwischen Erwerbstätigen und Nicht-Erwerbstätigen hängt vom Alter ab.',
          verwechslung: '<code>*</code> in der Formel heißt nicht, dass du B malnimmst, sondern: beide Prädiktoren und ihre Interaktion.' })] },
      { id: 'a4-3', art: 'code', titel: 'Der Unterschied bei Befragten mit Abitur', wk: ['a4_rechnen'],
        text: 'Mit Interaktion hat jede Gruppe ihren eigenen Ost-West-Unterschied. Der Ost-West-Unterschied mit Abitur ist B von <code>ost</code> plus B von <code>ost:abitur</code>; B von <code>ost</code> ist jetzt der Unterschied ohne Abitur. Die Vorlage rechnet noch das Beispiel aus Verstehen (im Kommentar „Grundlage 4b“), den Unterschied der Erwerbstätigen ab 60; R gibt <code>[1] 0.056</code> aus. Tausch in Zeile 3 beide gelben Zahlen gegen B von <code>ost</code> und B von <code>ost:abitur</code> aus Schritt 3. ' + ZAHLEN,
        mehr: [denk('Wie rechne ich den Unterschied mit Abitur?', { grund: 'k4-rechnen',
          kurz: 'Mit Interaktion ergibt sich der Unterschied für die zweite Gruppe aus <b>B des Prädiktors plus B der Interaktion</b>. Die Vorlage rechnet das noch für das Beispiel aus Verstehen. Dort bildet man mit <code>rec()</code> zwei 0/1-Variablen: <code>erwerb</code> (1 erwerbstätig, <code>work</code> 1 bis 3) und <code>ab60</code> (1 ab 60 Jahren, aus <code>age</code>). Im Modell <code>ls01 ~ erwerb * ab60</code> ist 1,091 der Unterschied der Erwerbstätigen unter 60, −1,035 sagt, um wie viel er ab 60 anders ist.',
          denken: [
            'Such die zwei gelben Zahlen in Zeile 3: Welche ist B des Prädiktors, welche B der Interaktion?',
            'Hol aus der Ausgabe nach Schritt 3 B von <code>ost</code> und B von <code>ost:abitur</code>, beide mit dem Vorzeichen, das R zeigt.',
            'Tausch sie ein und führ den Block aus.',
            'Vergleich das Ergebnis mit B von <code>ost</code> nach Schritt 3, dem Unterschied ohne Abitur: Wie weit liegen die beiden auseinander?',
          ],
          verwechslung: 'Nimm B von <code>ost</code> aus dem Modell mit <code>*</code> (Schritt 3), nicht das aus Schritt 2 mit <code>+</code>.',
          zusatz: ZAHLEN })] },
      { id: 'a4-4', art: 'lesen', titel: 'Deuten: Ist der Unterschied anders?',
        text: 'Ist der Ost-West-Unterschied mit Abitur anders? Und: In Aufgabe 2 beruhten zwei Gruppen auf 91 und 97 Befragten. Was folgt daraus für ihre B? Dazu gibt es zwei Fragen im nächsten Schritt.',
        mehr: [
          denk('Was sagt die Zeile mit dem Doppelpunkt?', { grund: 'k4-deuten',
            kurz: 'Die Antwort auf die erste Frage steht in der Zeile <code>ost:abitur</code>, aber nicht in einer Zahl allein: B, Sig. und das <b>Konfidenzintervall</b> gehören zusammen (kennst du aus Sitzung 7). Die zweite Frage dreht sich um kleine Gruppen.',
            denken: [
              'Lies das Konfidenzintervall der Zeile: Von wo bis wo reicht es?',
              'Lies Sig. in derselben Zeile und erinner dich, was der Wert aussagt und was nicht (Sitzung 5).',
              'Leg B von <code>ost:abitur</code> neben B von <code>ost</code>.',
              'Für die zweite Frage: Wie viele Befragte standen in Aufgabe 2 hinter Ost→West, verglichen mit den anderen Gruppen? Was zeigt das Bild über einzelne ⟪Fälle⟫?',
            ],
            bild: 'EinflussErklaert', bildtext: 'Ein anderes Beispiel mit zwölf Befragten: Person L in vier Zuständen zum Durchschalten.',
            verwechslung: 'Sig. und Konfidenzintervall gehören zum selben B. Lies sie zusammen, nicht einzeln, auch wenn das Intervall im Block darunter steht.' }),
          warum('Was haben kleine Gruppen damit zu tun?', 'Schau dir das Bild mit Person L an: Schalte die vier Zustände durch. Überleg dann, was das für eine Gruppe mit nur 91 Befragten heißt.', 'k4-einfluss'),
          probier('Ist der Ost-West-Unterschied bei Menschen, die sich politisch links einstufen, anders?', '<code>links</code>: <code>pa01</code> 1 bis 4 = links, 5 bis 10 = Mitte oder rechts.', T.frei_a4.code, 'a4')] },
      { id: 'a4-5', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.QUESTIONS.a4.map(q => q.id), 'a4'),
        mehr: [denk('Wo lese ich das ab?', { grund: 'k4-deuten',
          kurz: 'Die Zahlen stehen in der Ausgabe nach Schritt 3 und in deiner Rechnung aus Schritt 4; die beiden Deutungen kommen aus Schritt 5.',
          denken: [
            '<b>B von <code>ost:abitur</code>:</b> Ausgabe nach Schritt 3, Spalte B.',
            '<b>Ost-West-Unterschied mit Abitur:</b> das Ergebnis der Taschenrechner-Vorlage aus Schritt 4.',
            '<b>Was die Zeile <code>ost:abitur</code> sagt:</b> B, Sig. und Konfidenzintervall zusammen, wie in Schritt 5.',
            '<b>Was kleine Gruppen bedeuten:</b> deine Überlegung aus Schritt 5 zu den 91 Ost→West-Umgezogenen.',
          ],
          verwechslung: 'Neben B steht Beta. Für die Zahl der Interaktion zählt die Spalte B.' })] },
    ],
    plenum: 'Zwei Sätze zur Wahl: „Mit und ohne Abitur ist der Ost-West-Unterschied gleich groß.“ und „Wir finden keinen Hinweis, dass der Ost-West-Unterschied mit Abitur anders ist.“ Welcher passt zu den Daten, und warum ist der Unterschied wichtig? Zum Vergleich: Rechne die Probier-Idee mit der Links-rechts-Einstufung und schau, ob dort die Zeile mit dem Doppelpunkt signifikant ist.',
    probier: { idee: 'Ist der Ost-West-Unterschied bei Menschen, die sich politisch links einstufen, anders?', code: T.frei_a4.code },
    ohneGrafik: 'Diese Übung hat keine Grafik. Die Zahlen stehen in der Ausgabe der Vorlage, einmal mit <code>+</code> und einmal mit <code>*</code>.' },

  { id: 'u3', n: 5, uebung: true, titel: 'Die Referenzgruppe wechseln', grund: 'gu3',
    frage: 'Was ändert sich am Modell aus Aufgabe 2, wenn die Ost-Bleibenden der Vergleichspunkt sind, und was bleibt?',
    ziel: 'du kannst aus Konstante und B die Vorhersage einer Gruppe rechnen und mit den echten Befragten prüfen, was ein Wechsel der Referenzgruppe am Modell ändert und was nicht.',
    info: 'Du arbeitest mit dem Rechenbeispiel und dem Modell aus Aufgabe 2 weiter (Herkunft und Wohnort, <code>dg03</code>, Referenz West-Bleibende). Nach deiner Festlegung wechselst du in Schritt 2 am Rechenbeispiel den Maßstab, in Schritt 3 und 4 rechnest du dasselbe mit den echten Befragten nach.',
    schritte: [
      { id: 'u3-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: vorL('u3'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k2-wechsel',
          kurz: 'Du legst fest, in welche Richtung die Pfeile zeigen, wenn die Ost-Bleibenden der Maßstab sind. Es zählt nicht, ob du richtig liegst; deine Festlegung ist dein Vergleichspunkt für Schritt 4.',
          denken: [
            'Jedes B ist ein Pfeil vom Maßstab zu einer Gruppe: positiv, wenn die Gruppe über dem Maßstab liegt, negativ, wenn darunter.',
            'Leg dich fest, bevor du in deinen Ausgaben nachschaust. In Schritt 4 siehst du es.',
            'Wähl eine Antwort. Sind in Schritt 5 alle Fragen richtig, steht die Auflösung neben deiner Festlegung.',
          ],
          verwechslung: 'Das Vorzeichen eines B gehört zum Vergleich, nicht zur Gruppe allein: Derselbe Abstand hat von der anderen Seite gemessen das andere Vorzeichen.' })] },
      { id: 'u3-z', art: 'bild', titel: 'Zum Anfassen: ein anderer Maßstab', baustein: 'AnfassenMassstab', haken: 'Alle Teile erledigt',
        text: 'Im Rechenbeispiel aus Aufgabe 2 war jeder Pfeil der Abstand einer Gruppe zum Maßstab. Hier wählst du einen anderen Maßstab und vergleichst, was sich ändert und was bleibt. Die Aufgabe prüfst du mit <b>Prüfen</b>.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k2-wechsel',
          kurz: 'Ein anderer Maßstab heißt im Modell: eine andere ⟪Referenzgruppe⟫. Die Pfeile beginnen dann an einer anderen Stelle. Das Beispiel verrät nichts über die echten Befragten.',
          denken: [
            'Vergleich die blassen Pfeile mit den neuen: Was ist anders, was ist gleich geblieben?',
            'Rechne für eine Gruppe Konstante plus Pfeil, einmal mit dem alten, einmal mit dem neuen Maßstab.',
          ],
          verwechslung: 'Die Punkte der Gruppen bewegen sich nicht. Neu ist nur, von wo aus gemessen wird.' })] },
      { id: 'a2-2', art: 'code', titel: 'Was sagt das Modell für Ost→West voraus?', wk: ['a2_rechnen'], bekannt: 'R als Taschenrechner aus Sitzung 1',
        text: 'Aus Konstante und B bekommst du, was das Modell für eine Gruppe vorhersagt: Die Vorhersage einer Gruppe ist Konstante plus B ihres Dummys. Die Vorlage rechnet noch das Beispiel aus Verstehen (im Kommentar „Grundlage 2a“): Konstante 7,042 plus B 0,652 für die Verheirateten, R gibt <code>[1] 7.694</code> aus. Tausch in Zeile 3 beide gelben Zahlen gegen die Konstante und das B von <code>dg03_2</code> aus Aufgabe 2, Schritt 2, und führ den Block aus. ' + ZAHLEN,
        mehr: [denk('Wie rechne ich die Vorhersage?', { grund: 'k2-zwei',
          kurz: 'Für eine Gruppe ist die <b>⟪Vorhersage⟫</b> die Konstante plus das B ihres Dummys, denn ihr Dummy ist 1: Maßstab plus Pfeil, wie in Schritt 2. Die Vorlage rechnet das noch für das Beispiel aus Verstehen. Dort bildet man aus <code>mstat</code> die 0/1-Variable <code>verheiratet</code> (1 verheiratet, 0 alle anderen). Im Modell <code>ls01 ~ verheiratet</code> ist 7,042 der Mittelwert der Nicht-Verheirateten, 0,652 der Unterschied der Verheirateten zu ihnen.',
          denken: [
            'Such die zwei gelben Zahlen in Zeile 3: Welche ist die Konstante, welche das B?',
            'Hol aus deiner Ausgabe von Aufgabe 2, Schritt 2 die Konstante (Intercept) und das B der Gruppe Ost→West. Welcher Dummy gehört zu Ost→West?',
            'Übernimm das Vorzeichen, so wie R es zeigt.',
            'Prüf grob: Liegt die Vorhersage über oder unter der Konstante? Passt das zum Vorzeichen von B?',
          ],
          bild: 'TwoGroups', bildtext: 'Das Beispiel aus Verstehen: zwei Gruppen, die Konstante als Mittelwert der Gruppe mit 0, B als Unterschied zu ihr.',
          verwechslung: 'Prüf, ob beide gelben Stellen getauscht sind, nicht nur eine.',
          zusatz: 'Kommazahlen mit Punkt, ein Minus gehört mit dazu: Bei einem negativen B steht dort zum Beispiel <code>4.1 + -0.5</code>.' })] },
      { id: 'a2-3', art: 'aendern', titel: 'Die Referenzgruppe wechseln', block: 'a2-1',
        text: 'Mit welcher Gruppe das Modell vergleicht, legst du selbst fest. Jetzt sollen die Ost-Bleibenden der Vergleichspunkt sein. Notier dir zuerst die Konstante und die B aus Aufgabe 2 und die Vorhersage aus Schritt 3 mit <b>+ Notiz</b> (die Konstante brauchst du in Schritt 5); beim erneuten Ausführen werden die Ausgaben ersetzt. Ändere dann im Journal den Block aus Aufgabe 2, Schritt 2: Tausch in Zeile 9 die gelbe Stelle <code>dg03_1</code> gegen <code>dg03_4</code> und führ ihn erneut aus. Jetzt fehlt <code>dg03_1</code>, die Ost-Bleibenden sind die Referenz. In der Zeile „Formula“ muss <code>demo ~ dg03_4 + dg03_2 + dg03_3</code> stehen. Lies wieder Konstante und B, mit Vorzeichen: Passt das zu deiner Festlegung? Rechne dann im Block aus Schritt 3 die Vorhersage für Ost→West noch einmal: die neue Konstante plus das neue B von <code>dg03_2</code>.',
        mehr: [denk('Was ändert sich, was nicht?', { grund: 'k2-wechsel',
          kurz: 'Du wechselst die Referenzgruppe, wie den Maßstab in Schritt 2. Damit ist jedes B der Unterschied zu einer anderen Gruppe als vorher. Und die Vorhersage für Ost→West: Was erwartest du, wenn du sie neu ausrechnest?',
          denken: [
            'Hast du Konstante, B und Vorhersage notiert? Die neuen Ausgaben ersetzen die alten.',
            'Tausch in Zeile 9 nur <code>dg03_1</code> gegen <code>dg03_4</code>. Welche Gruppe fehlt jetzt in der Formel, wer ist also die Referenz?',
            'Prüf die Zeile „Formula“ und lies die neue Konstante und die neuen B, mit Vorzeichen.',
            'Rechne im Block aus Schritt 3 die Vorhersage für Ost→West noch einmal und vergleich sie mit der ersten.',
          ],
          bild: 'Reference', bildtext: 'Ein anderes Beispiel: der Familienstand. Schalte die Referenzgruppe um und beobachte Konstante, Pfeile und Vorhersagen.',
          verwechslung: 'Derselbe Unterschied kann mit anderer Referenz ein anderes Vorzeichen haben: Er wird dann von der anderen Seite gemessen.' })] },
      { id: 'u3-f', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.u3, 'u3'),
        mehr: [denk('Wo lese ich das ab?', { grund: 'k2-wechsel',
          kurz: 'Die erste Konstante steht in der Ausgabe aus Aufgabe 2, die Vorhersage im Ergebnis deiner Taschenrechner-Vorlage, die neue Konstante in der Ausgabe nach Schritt 4.',
          denken: [
            '<b>Konstante mit Referenz West-Bleibende:</b> Ausgabe aus Aufgabe 2, Schritt 2, Zeile (Intercept), Spalte B. Notier sie, bevor du in Schritt 4 tauschst.',
            '<b>Vorhersage für Ost→West:</b> das Ergebnis aus Schritt 3, mit Referenz West-Bleibende.',
            '<b>Konstante mit Referenz Ost-Bleibende:</b> Ausgabe nach Schritt 4, Zeile (Intercept).',
          ],
          verwechslung: 'Achte bei jeder Frage darauf, welche Referenz gerade gilt: die aus Aufgabe 2 oder die aus Schritt 4.' })] },
    ],
    plenum: 'Ost→West hat mit Referenz West-Bleibende ein anderes B als mit Referenz Ost-Bleibende. Welche Zahl würdet ihr in einem Zeitungsartikel nennen, und welchen Satz schreibt ihr dazu? Bringt eure Antwort mit.',
    ohneGrafik: 'Das Element in Schritt 2 hat eine Textfassung und eine Tabelle. Alle Zahlen, nach denen gefragt wird, stehen in den Ausgaben vor und nach dem Tausch und in der Taschenrechner-Vorlage.' },

  { id: 'u4', n: 6, uebung: true, titel: 'Was die Lage Deutschlands selbst beiträgt', grund: 'gu4',
    frage: 'Wie hängt die Einschätzung der Lage Deutschlands mit der Demokratiezufriedenheit zusammen, bei gleicher eigener Lage, und um wie viel besser sagen beide zusammen vorher?',
    ziel: 'du kannst im Modell mit zwei Prädiktoren auch das B des zweiten Prädiktors deuten und mit R² sagen, um wie viel besser beide zusammen vorhersagen als die eigene Lage allein.',
    info: 'Du nutzt die Ausgabe aus Aufgabe 1, Schritt 3 (<code>demo ~ lage + dlage</code>). Dort hat auch die Lage Deutschlands ihr eigenes B, und R Square gilt für beide zusammen.',
    schritte: [
      { id: 'u4-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: vorL('u4'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k1-vorhersage',
          kurz: 'Du legst fest, wie stark die Einschätzung der Lage Deutschlands mit der Demokratiezufriedenheit zusammenhängt, bei gleicher eigener Lage, verglichen mit der eigenen Lage bei gleicher Einschätzung des Landes. Es zählt nicht, ob du richtig liegst; deine Festlegung ist dein Vergleichspunkt für Schritt 2.',
          denken: [
            'Beide Prädiktoren reichen von 1 (sehr schlecht) bis 5 (sehr gut). Darum kannst du ihre B direkt vergleichen: Was eine Stufe mehr bringt.',
            'Frag dich: Hängt die Zufriedenheit mit der Demokratie eher am eigenen Geldbeutel oder eher daran, wie man die Lage des ganzen Landes sieht?',
            'Wähl eine Antwort. Sind in Schritt 3 alle Fragen richtig, steht die Auflösung neben deiner Festlegung.',
          ],
          verwechslung: 'Du vergleichst zwei B aus demselben Modell, dem mit beiden Prädiktoren, nicht das B der eigenen Lage allein aus Aufgabe 1, Schritt 2.' })] },
      { id: 'a1-3', art: 'lesen', titel: 'Die Ausgabe mit beiden Prädiktoren lesen',
        text: 'Öffne im Journal die Ausgabe nach Aufgabe 1, Schritt 3. Lies B von <code>dlage</code> und leg es neben das B von <code>lage</code> in derselben Ausgabe: Passt das zu deiner Festlegung? Lies dann R Square und vergleich es mit dem Modell nur mit <code>lage</code> (deine Notiz aus Aufgabe 1, Schritt 2). Dazu gibt es zwei Fragen im nächsten Schritt.',
        mehr: [
          denk('Was heißt das B des zweiten Prädiktors?', { grund: 'k1-vorhersage',
            kurz: 'Im Modell mit beiden vergleicht jedes B Menschen, die sich im anderen Prädiktor gleichen: Das B von <code>dlage</code> vergleicht Menschen, die ihre eigene Lage gleich einschätzen. ⟪R²⟫ sagt, um welchen Anteil die Quadratsumme der Residuen gegenüber dem Mittelwert allein kleiner ist (Sitzung 9).',
            denken: [
              'Such die Zeile <code>dlage</code>, Spalte B: Bei welchem gleichen Wert gilt diese Zahl?',
              'Such R Square unter Model Summary und leg deine Notiz aus Aufgabe 1, Schritt 2 daneben: Wie viel größer ist es mit beiden?',
              'Für den Satz: „Bei gleicher … geht eine Stufe … mit … einher.“',
            ],
            bild: 'AgeHealth', bildtext: 'Ein anderes Beispiel: Alter und Lebenszufriedenheit. Schalte auf „getrennt nach Gesundheit“ und vergleich die Linien mit dem Bild für alle zusammen.',
            verwechslung: 'R² gilt für das ganze Modell, nicht für einen einzelnen Prädiktor.' })] },
      { id: 'u4-f', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.u4, 'u4'),
        mehr: [denk('Wo lese ich das ab?', { grund: 'k1-ergebnis',
          kurz: 'Beide Zahlen stehen in der Ausgabe nach Aufgabe 1, Schritt 3.',
          denken: [
            '<b>B von <code>dlage</code>:</b> Coefficients, Zeile <code>dlage</code>, Spalte B.',
            '<b>R Square mit beiden:</b> Model Summary, Zeile R Square.',
          ],
          verwechslung: 'Neben B steht Beta. Gefragt ist B.' })] },
    ],
    ohneGrafik: 'Diese Übung braucht keine Grafik. Beide Zahlen stehen in der Ausgabe von Aufgabe 1, Schritt 3.' },
];

/* ---------- Weiter, wenn du magst ---------- */
const FREI = {
  a1: [
    { stufe: 'Erweitern', text: 'Spielt auch eine Rolle, ob man erwartet, dass die wirtschaftliche Lage Deutschlands in einem Jahr besser oder schlechter ist (ep04)?', tipp: '<code>ep04</code> zählt von 1 „wesentlich besser“ bis 5 „wesentlich schlechter“; umgepolt heißt eine höhere Zahl „besser“. Bilde in <code>mutate()</code> zusätzlich <code>zukunft = rec(ep04, rules = "rev")</code> und ergänze in der Formel <code>+ zukunft</code>. Was passiert mit den B von <code>lage</code> und <code>dlage</code>?' },
    { stufe: 'Eigene Frage', text: 'Hängt die Demokratiezufriedenheit auch mit dem Alter zusammen, bei gleicher Einschätzung von eigener Lage und Lage Deutschlands?', tipp: '<code>demo</code>, <code>lage</code> und <code>dlage</code> bildest du wie in der Vorlage aus Aufgabe 1, <code>age</code> kommt direkt in die Formel: <code>demo ~ lage + dlage + age</code>. Für deinen Satz hilft das Satzmuster im Überblick von „Verstehen“.' },
  ],
  a2: [
    { stufe: 'Erweitern', text: 'Wer von West nach Ost zieht, hat oft Abitur. Ändert sich das Bild, wenn du das Abitur konstant hältst?', tipp: 'Bilde <code>abitur</code> wie in Übung 1 und nimm es als vierten Prädiktor dazu: <code>demo ~ dg03_1 + dg03_2 + dg03_3 + abitur</code>.' },
  ],
  a3: [
    { stufe: 'Abwandeln', text: 'Wie viel trägt die Lage Deutschlands? Nimm sie heraus und vergleiche R², korrigiertes R² und die übrigen B.', tipp: 'Streich <code>dlage</code> in der Formel. Schau besonders auf B von <code>lage</code>: Erinnert es dich an Aufgabe 1?' },
    { stufe: 'Erweitern', text: 'Nimm das Alter als fünften Prädiktor dazu. Wo steht es in der Reihenfolge der Beta?', tipp: '<code>age</code> kommt direkt in die Formel. Vergleiche Beta ohne Vorzeichen, und schau auch auf die VIF.' },
    { stufe: 'Eigene Frage', text: 'Was passiert mit dem Nettoeffekt von ost, wenn du zusätzlich das Vertrauen in den Bundestag kontrollierst?', tipp: '<code>pt03</code> (Vertrauen in den Bundestag, 1 gar kein bis 7 großes Vertrauen) kommt direkt in die Formel; N wird etwas kleiner. Überleg vorher, ob man das kontrollieren sollte: „Was du kontrollierst“ im Überblick von „Verstehen“ hilft dabei.' },
  ],
  a4: [
    { stufe: 'Abwandeln', text: 'Ist der Ost-West-Unterschied bei Menschen, die sich politisch links einstufen, anders?', tipp: 'Bilde <code>links = rec(pa01, rules = "1:4=1 [links]; 5:10=0 [Mitte oder rechts]; else=NA")</code> und rechne <code>demo ~ ost * links</code>. Lies die Zeile <code>ost:links</code>.' },
    { stufe: 'Erweitern', text: 'Rechne den Ost-West-Unterschied für die links Eingestuften aus.', tipp: 'Wie in Schritt 4: B von <code>ost</code> plus B von <code>ost:links</code>, mit R als Taschenrechner.' },
    { stufe: 'Eigene Frage', text: 'Hängt die eigene Lage im Osten genauso mit der Demokratiezufriedenheit zusammen wie im Westen?', tipp: 'Ergänze in <code>mutate()</code> der Vorlage die Zeile <code>lage = rec(ep03, rules = "rev")</code> wie in Aufgabe 1 und rechne <code>demo ~ lage * ost</code>. Die Zeile <code>lage:ost</code> sagt, um wie viel B der Lage im Osten anders ist.' },
  ],
  u3: [
    { stufe: 'Abwandeln', text: 'Nimm die Ost→West-Umgezogenen als Referenz.', tipp: 'Lass <code>dg03_2</code> in der Formel weg und nimm dafür die drei anderen Dummies. Welche Zahlen ändern sich, welche Vorhersagen bleiben?' },
    { stufe: 'Eigene Frage', text: 'Was passiert, wenn du alle vier Dummies in die Formel schreibst?', tipp: 'Lies die Meldung über der Ausgabe genau. Das Stichwort ist die ⟪Dummyfalle⟫.' },
  ],
  u4: [
    { stufe: 'Abwandeln', text: 'Tausch die Reihenfolge der Prädiktoren: demo ~ dlage + lage. Ändert sich etwas?', tipp: 'Vergleiche B und R Square mit Aufgabe 1, Schritt 3. Warum das so ist, steht in „Werkzeug: R lesen“ unter „Plus in der Formel“.' },
  ],
};

/* ---------- Eigene Schrittart: im Journal ändern (Schritt ohne eigene Vorlage) ----------
   Öffnet den Block des genannten Schritts im Journal (über dessen „→ Journal“-Knopf) und lässt den Schritt abhaken.
   Der Block kann in einer anderen Aufgabe stehen; der Knopf nennt sie dann (Übung 3 ändert den Block aus Aufgabe 2). */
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
