/* Kapitel 11 „Logistische Regression“: Aufgaben und Zusatzinfos für die Lernpfad-Engine.
   Kursplan (26.11.2026, docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md §3.13; Regeln docs/entwicklung/arbeitsregeln/regeln.md):
   Kern im Reiter „Aufgaben“ (etwa 45 Minuten; neu gebaut: die Wahrscheinlichkeit als Anteil auf lange Sicht und warum eine Gerade für
   Anteile scheitert, die Chance (Odds) mit dem Logit, die S-Kurve mit Exp(B) als Faktor für die Chance; aufgefrischt: Anteil (Sitzung 3),
   Kreuztabelle mit Zeilenprozent, Prozentpunkte und 0/1-Variable (Sitzung 5), Gewichtung (Sitzung 6), Konfidenzintervall (Sitzung 7),
   Gerade, Konstante und B (Sitzung 9), „bei gleichem …“ (Sitzung 10)):
     Aufgabe 1 (a1)  Wer will wählen gehen? Zum Anfassen „von Anteilen zu Chance und Logit“ (Gerade verlängern, drei Sprachen;
                     gesperrt: die echte Kreuztabelle), Kreuztabelle (a1-2), Chance mit R als Taschenrechner (a1-4, ohne Vorlage),
                     Fragen a1c, a1f, a1g.
     Aufgabe 2 (a2)  Was heißt Exp(B) für das Pflichtgefühl? Zum Anfassen „die S-Kurve anpassen“ (Faktor einstellen, zwei Schritte
                     vergleichen; gesperrt: dein Modell), Modell mit pflicht + interesse (a2-1), Fragen a2a, a2b, a2c, dann
                     dein Modell in Wahrscheinlichkeiten (a2-6, Vorlage a2p_lp: frequency(), tibble(), predict(), marginal_effects()).
   Übungsaufgaben (uebung: true, freiwillig; kein Kern baut auf ihnen auf):
     Übung 1 (a3)  Was heißt das in Prozent? (vorhergesagte Wahrscheinlichkeiten, AME; bisher Aufgabe 3)
     Übung 2 (a4)  Erkennt das Modell, wer nicht wählen will? (Güte; bisher Aufgabe 4)
     Übung 3 (u3)  Wie viele wollen wählen, und was bringt jede Stufe? (bisher a1-1 und a1-3; Fragen a1b, a1d, a1e)
     Übung 4 (u4)  Was bringt das Interesse, und wer steckt im Modell? (bisher a2-3, dazu a2-2 ohne das Interesse;
                   Fragen a1a, a2d, u4-ohne, a2e)
   Schritt- und Fragen-Ids bleiben; neu sind a2-z, die Schritte u3-f und u4-f und die Aufgaben u3, u4. Weggefallen sind die Festlegungen
   a1-p und a2-p (ihre Frage beantwortet jetzt das Element im Kern), a2-2 (das Interesse kommt in a2-1 vor dem Ausführen dazu; seit der
   Nachbesserung vom 28.11. steht a2-2 umgekehrt als Übung 4, Schritt 3) und der
   Lesen-Schritt a2-4 (steht in a2-z und im Text von a2-5). Die Taschenrechner-Schritte a1-4 und a1-3 haben keine Vorlage mehr: Die
   Vorlagen der Atlas-Seite zeigen als Beispiel den Anteil, nach dem a1c fragt.
   Fragen je Abschnitt aus KERN_FRAGEN (content.ts); Wortlaut aus TEXT_LERNPFAD; in Übung 1 und 2 rücken die Schrittnummern der
   Atlas-Seite um eins nach („Erst festlegen“).
   Aufgaben-Abgleich (28.11.2026, .superpowers/sdd/aufgaben-abgleich/auftrag.md): Übung 3 und 4 beginnen wieder mit „Erst festlegen“
   (neue Festlegungen u3-tipp und u4-tipp aus FESTLEGUNG_LERNPFAD, weil der Anteil bei „stimme gar nicht zu“ und der Faktor des
   Pflichtgefühls heute Kernfragen sind). Alle übrigen Schritte der beiden Übungen rücken um eins.
   Nachbesserung (28.11.2026, .superpowers/sdd/aufgaben-abgleich/review.md): Die Festlegungen heißen u3-p und u4-p (die alten Ids a1-p
   und a2-p gehörten zu den alten Festlegungen; ein alter Haken dort hätte die neue als erledigt gezeigt, ohne Wahl). Übung 4 hat wieder
   den alten Schritt a2-2, jetzt „Ohne das Interesse“ (Schritt 3: zwei Modelle, Exp(B) des Pflichtgefühls vergleichen), mit der Frage
   u4-ohne aus FRAGEN_LERNPFAD (content.ts).
   Funktionen im Kern (27.11.2026, .superpowers/sdd/funktionen/auftrag.md): A2 Schritt 4 (a2-6, neu) mit der Vorlage a2p_lp, nur im
   Lernpfad (TEMPLATES_LERNPFAD in content.ts). Er steht nach den Fragen, weil predict() die Punkte des gesperrten Teils von A2 Schritt 1
   rechnet. In Übung 1 sind tibble(), predict() und marginal_effects() darum nicht mehr neu.
   Wiederholung (28.11.2026, .superpowers/sdd/klausurnah/auftrag.md): Übung 5 (u5) „Sitzung 7 bis 11 verknüpfen“ steht am Ende, damit sich
   die Nummern der Übungen 1 bis 4 nicht verschieben. Drei Fragenschritte (u5-1 bis u5-3) ohne Lernjournal und ohne ALLBUS-Datei; die Fragen
   stehen in FRAGEN_WIEDERHOLUNG (content.ts), die Querverbindungen in Verstehen zu Übung 5 (gu5).
   Wird nach daten.js geladen; die Engine ruft window.KAPITEL(hilfen) einmal auf. Antwortprüfung: PRUEFEN in bausteine.tsx. */
'use strict';
window.KAPITEL = ({ D, T, esc, warum, probier, denk }) => {
// Vorlagen nur im Lernpfad (A2 Schritt 4: dein Modell in Wahrscheinlichkeiten); T ist D.TEMPLATES.
Object.assign(T, D.TEMPLATES_LERNPFAD);

/* Kapitel 11 hat keine Aufgabenbilder (kein src/chapter/s11/bilder/), also kein D.SVG. denkHtml in der Engine fragt
   D.SVG[bild] aber auch für Bilder aus „Verstehen“ (BILDER in inhalt.tsx) ab; ein leeres Objekt verhindert den Fehler. */
D.SVG = D.SVG || {}; D.ALT = D.ALT || {};

/* ---------- Fragen: Texte an die Schritte dieser Seite anpassen ---------- */
const TEXT = D.TEXT_LERNPFAD;
const umschreiben = (s, id) => (typeof s !== 'string' ? s : (TEXT[id] || []).reduce((t, [a, b]) => t.split(a).join(b), s));
/* Die Rückmeldungen in content.ts verweisen auf die alten Grundlagen („Grundlage 2b“). Hier zeigen sie auf die Karten in „Verstehen“.
   Dieselbe Zuordnung nutzt PRUEFEN in bausteine.tsx für die Sonderfälle. */
const KARTE = { '1b': 'Warum eine Gerade scheitert', '1c': 'Drei Sprachen', '2b': 'Exp(B): ein Faktor für die Chance', '3b': 'Zwei Ausgangspunkte auf der S-Kurve', '3c': 'Eine Zahl im Mittel: der AME', '4a': 'Die Trefferquote einordnen', '4c': 'Pseudo-R²' };
const neuerVerweis = t => t.replace(/Grundlage (\d[a-c])/g, (m, k) => KARTE[k] ? `„${KARTE[k]}“ in Verstehen` : m);
/* Die Atlas-Texte zählen die Schritte ohne „Erst festlegen“; in Übung 1 und 2 ist Festlegen Schritt 1, alle anderen rücken eins weiter.
   Aufgabe 1 und 2 und Übung 3 und 4 haben ihre eigenen Schrittnummern in TEXT_LERNPFAD. */
const VERSATZ = { a3: 1, a4: 1 };
const nr = (t, plus) => (!plus ? t : t.replace(/Schritt (\d)(?: und (\d))?/g, (m, a, b) => 'Schritt ' + (+a + plus) + (b ? ' und ' + (+b + plus) : '')));
const ALLE = Object.fromEntries([...Object.values(D.QUESTIONS).flat(), ...D.FRAGEN_LERNPFAD.u4].map(q => [q.id, q]));
/** Eine Frage im Wortlaut dieser Seite. IDs und Zielwerte bleiben. */
const frage = (id, abschnitt) => {
  const q = ALLE[id];
  const u = s => (s == null ? s : neuerVerweis(nr(umschreiben(s, id), VERSATZ[abschnitt])));
  return { ...q, label: u(q.label), help: u(q.help), hint: u(q.hint), right: u(q.right), short: q.short,
    ...(q.options ? { options: q.options.map(o => ({ ...o, label: u(o.label) })) } : {}) };
};
const fragen = (ids, abschnitt) => ids.map(id => frage(id, abschnitt));

/* ---------- Hilfe in drei Stufen (Engine: D.HINTS[Aufgaben-Id]); in Übung 1 und 2 rücken die Schritte nach ---------- */
if (D.HINTS_LERNPFAD && !D.HINTS_LERNPFAD.__k11) {
  D.HINTS = Object.fromEntries(Object.entries(D.HINTS_LERNPFAD).map(([k, h]) => [k, h.map(t => neuerVerweis(nr(t, VERSATZ[k])))]));
  Object.defineProperty(D.HINTS_LERNPFAD, '__k11', { value: true });
}
/** Festlegen mit Auflösung (erscheint, sobald alle Fragen der Übung richtig sind), ohne Antworten anderer Abschnitte. */
const festlegen = k => ({ ...D.PREDICTIONS[k], aufloesung: D.AUFLOESUNG_LERNPFAD[k] });
/** Festlegen in Übung 3 und 4 (Aufgaben-Abgleich): eigene Festlegungen des Lernpfads, Auflösung ohne Antworten anderer Abschnitte. */
const vorL = k => { const p = D.FESTLEGUNG_LERNPFAD[k]; return { id: p.id, prompt: p.prompt, options: p.options, aufloesung: p.resolution }; };
/* „R meldet einen Fehler“: gearbeitet wird im Journal, nicht in einer Werkstatt. */
D.ERROR_HELP = D.ERROR_HELP.map(r => ({ ...r, says: r.says.map(x => (typeof x === 'string' ? x.replace(' (in der Werkstatt: ', ' (im Journal: ') : x)) }));

/* ---------- Zusatzinfos ---------- */
const RSTUDIO = warum('Lieber in RStudio?', 'Dann führst du dort vorher den Startblock aus (Pakete laden, ALLBUS einlesen). Danach kopierst du die Vorlage mit <b>Kopieren</b> in dein ⟪Skript⟫. Jede Vorlage bildet die Variablen, die sie braucht, selbst.<pre>' + esc(T.start.code) + '</pre>', 'r1');
const GEWICHT = warum('Warum weicht N ab?', 'Alle Zahlen in diesem Kapitel sind ⟪gewichtet⟫ mit <code>wghtpew</code>, genau wie die Ausgabe deiner Vorlagen (kennst du aus Sitzung 6). Darum steht unter N oft eine gewichtete Zahl, die etwas von der Zahl der befragten Personen abweicht.');
const ZAHLEN = 'Kommazahlen schreibst du in R mit Punkt, etwa <code>12.5</code>, nicht <code>12,5</code>.';
/** Gegenlesung K11, Befund 9: Der Knopf am Abschnittsende des Journals heißt „+ Code-Block“. */
const eigenerBlock = wo => `Leg dafür im Journal unter ${wo} einen eigenen Block an (<b>+ Code-Block</b>) und schreib die Rechnung hinein, etwa <code>50 / 50</code> für „50 zu 50“. Führ den Block aus.`;

/* ---------- Aufgaben ---------- */
const TASKS = [
  { id: 'a1', n: 1, titel: 'Wer will wählen gehen?', pflicht: true, grund: 'g1',
    frage: 'Wie hängt die Absicht zu wählen damit zusammen, ob jemand Wählen für eine Bürgerpflicht hält?',
    ziel: 'du hast an einem Beispiel selbst gesehen, warum eine Gerade für Anteile scheitert, und einen Anteil als ⟪Wahrscheinlichkeit⟫, als ⟪Chance|odds⟫ und als ⟪Logit⟫ geschrieben. Für die echten Befragten kannst du sagen, wie viele je Stufe Pflichtgefühl wählen wollen, wie groß ihre Chance ist und was diese Zahl heißt.',
    info: 'Der ALLBUS fragt, welche Partei man wählen würde, wenn am nächsten Sonntag Bundestagswahl wäre (<code>pv01</code>). Eine Antwort ist „würde nicht wählen“ (Code 91). Außerdem sollten die Befragten sagen, wie sehr sie zustimmen, dass die Beteiligung an Wahlen eine Bürgerpflicht ist (<code>pe09</code>, 1 = stimme voll zu bis 4 = stimme gar nicht zu). Diese Frage wurde nur einem Teil der Befragten gestellt, gut zwei Dritteln (1.596 haben ⟪TNZ: SPLIT⟫, kennst du aus Sitzung 1). Es geht um die geäußerte Absicht, nicht um tatsächliches Wählen.',
    infoMehr: [GEWICHT],
    schritte: [
      { id: 'a1-z', art: 'bild', titel: 'Zum Anfassen: von Anteilen zu Chance und Logit', baustein: 'AnfassenAnteile', haken: 'Alle Teile erledigt',
        text: 'Bevor du die echten Befragten auszählst, probierst du an einem Rechenbeispiel mit vier Stufen aus, warum eine Gerade für Anteile nicht taugt und wie man einen Anteil noch schreiben kann. Jede Aufgabe prüfst du mit <b>Prüfen</b>. Der letzte Teil zeigt deine echte Kreuztabelle; er öffnet sich, sobald in <a href="#a1-5">Schritt 4</a> alle Fragen richtig sind.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k1-gerade',
          kurz: 'Du baust an einem Rechenbeispiel auf, was ein ⟪Anteil|relative-haeufigkeit⟫ ist, wenn man ihn als ⟪Wahrscheinlichkeit⟫ liest, und warum er einer S-Kurve folgt, keiner Geraden. Dann schreibst du zwei Anteile in drei Sprachen. Das Beispiel verrät nichts über die echten Befragten.',
          denken: [
            'Teil 1: Schau, wie viele Prozentpunkte von Stufe zu Stufe dazukommen, und frag dich, ob das so weitergehen kann.',
            'Teil 2: Geh Zeile für Zeile vor. Welche Karte ist ein Anteil, welche teilt Ja durch Nein, welche hat ein Vorzeichen?',
          ],
          verwechslung: 'Chance und Wahrscheinlichkeit: Im Alltag sind sie dasselbe Wort. Hier ist die Chance immer „Ja zu Nein“, etwa „3 zu 1“, und kann größer als 1 werden.' })] },
      { id: 'a1-2', art: 'code', titel: 'Der Anteil je Stufe Pflichtgefühl', wk: ['a1k'], bekannt: 'crosstab() mit Zeilenprozent aus Sitzung 5', baustein: 'Umgepolt',
        text: 'Wie viel Prozent jeder Stufe Pflichtgefühl wollen wählen? Die Vorlage bereitet zwei Variablen vor. <code>waehlen</code> kennt nur zwei Werte, 1 = würde wählen und 0 = würde nicht wählen; so eine Variable heißt ⟪dichotom⟫, wie die ⟪Dummys|dummy⟫ aus Sitzung 10, nur ist sie jetzt die abhängige Variable. <code>pflicht</code> ist <code>pe09</code> ⟪umgepolt⟫, damit ein höherer Wert mehr Pflichtgefühl heißt: 1 = stimme gar nicht zu bis 4 = stimme voll zu (die Tabelle unter der Vorlage). Führe die Vorlage im Journal aus und lies die ⟪Zeilenprozente⟫, die Zeilen <code>row %</code>, in der Spalte „würde wählen“.',
        mehr: [denk('Was zeigt die Kreuztabelle?', { grund: 'k1-kreuz',
          kurz: 'Die ⟪Kreuztabelle⟫ aus <code>crosstab()</code> mit <b>Zeilenprozent</b> (kurz gesagt: jede Zeile für sich auf 100 %) zeigt je Stufe den Anteil derer, die wählen wollen. Bei einer 0/1-Variable ist das je Stufe der ⟪Anteil|relative-haeufigkeit⟫ der Einsen, gelesen als Wahrscheinlichkeit wie in Schritt 1.',
          denken: [
            'Schau in die kleine Tabelle unter der Vorlage: Welche Antwort hat bei <code>pflicht</code> welchen Code?',
            'Such in der Ausgabe die Zeile der Stufe, die dich interessiert, und darunter die Zeile <code>row %</code>.',
            'Geh in dieser Zeile zur Spalte „würde wählen“. Daneben steht „würde nicht wählen“; zusammen ergeben beide 100 %.',
            'Lies die vier Stufen von oben nach unten: Wie verändert sich der Anteil von Stufe zu Stufe?',
          ],
          bild: 'ZeroOneTower', bildtext: 'Ein anderes Beispiel: die dichotome Variable <code>lm30</code> (Smartphone genannt oder nicht) von zehn Befragten, im Bild ein Turm aus Nullen und Einsen. Der Mittelwert ist der Anteil der Einsen.',
          verwechslung: '⟪Spaltenprozent⟫ statt Zeilenprozent lesen. Dann steht da, wie sich die Wählenden auf die Stufen verteilen, nicht, wie viele jeder Stufe wählen wollen.' }),
          warum('Was tun die ersten Zeilen der Vorlage?', 'Sie bilden die beiden Variablen: <code>mutate()</code> macht mit <code>rec()</code> aus den vielen Codes von <code>pv01</code> die Variable <code>waehlen</code> mit 1 und 0, und <code>rec(pe09, rules = "rev")</code> dreht die Codes des Pflichtgefühls um. Du musst hier nichts ändern. Wie die Regel für <code>waehlen</code> gebaut ist, steht in Verstehen zu Aufgabe 2.', 'k2-null-eins'),
          RSTUDIO] },
      { id: 'a1-4', art: 'journal', titel: 'Die Chance bei „stimme voll zu“',
        text: 'Wie groß ist die ⟪Chance|odds⟫ zu wählen bei „stimme voll zu“? Wie in Teil 2 von Schritt 1 teilst du Ja durch Nein: Prozent „würde wählen“ geteilt durch Prozent „würde nicht wählen“, beide aus der Zeile „stimme voll zu“ deiner Kreuztabelle. ' + eigenerBlock('Aufgabe 1') + ' ' + ZAHLEN,
        mehr: [denk('Was ist eine Chance?', { grund: 'k1-sprachen',
          kurz: 'Die <b>Odds</b> (deutsch: <b>Chance</b>) teilen Ja durch Nein in einer Gruppe. Kurz gesagt: Du teilst zwei Prozentzahlen aus derselben Zeile. R rechnet das wie ein Taschenrechner: <code>/</code> teilt.',
          denken: [
            'Such in der Kreuztabelle aus Schritt 2 die Zeile „stimme voll zu“ und darunter <code>row %</code>.',
            'Oben in die Rechnung kommt Prozent „würde wählen“, unten Prozent „würde nicht wählen“. Beide stammen aus derselben Zeile.',
            'Sprich dein Ergebnis als „… zu 1“ aus: Welche Antwort steht vor dem „zu“, welche dahinter?',
          ],
          bild: 'ThreeLanguages', bildtext: 'Ein anderes Beispiel: Von 100 Internetnutzenden zwischen 70 und 79 nennen 77,7 das Smartphone, 22,3 nicht. Dieselbe Gruppe in drei Sprachen.',
          verwechslung: 'Im Alltag heißt „Chance“ oft Wahrscheinlichkeit („die Chance liegt bei 80 %“). Hier meint Chance immer die Odds, nicht die Wahrscheinlichkeit.' })] },
      { id: 'a1-5', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.a1, 'a1'),
        text: 'Sind alle Fragen richtig, öffnet sich in <a href="#a1-z">Schritt 1</a> der letzte Teil: deine echten Anteile in drei Sprachen.',
        mehr: [denk('Wo lese ich das ab?', { grund: 'k1-ergebnis',
          kurz: 'Jede der drei Fragen hat einen festen Ort: deine Kreuztabelle aus Schritt 2 oder deine Rechnung aus Schritt 3.',
          denken: [
            '<b>Anteil bei „stimme gar nicht zu“:</b> Kreuztabelle aus Schritt 2, Zeile <code>row %</code>, Spalte „würde wählen“.',
            '<b>Die Chance:</b> deine Rechnung aus Schritt 3.',
            '<b>Was sie heißt:</b> Prüf jede Deutung: Spricht sie über eine Gruppe oder über zwei, über Prozent oder über ein Verhältnis?',
          ],
          verwechslung: 'Fragt die Seite nach Prozent, will sie keinen Anteil zwischen 0 und 1.' })] },
    ],
    probier: { idee: 'Was sagt eine Gerade (⟪lineare Regression⟫ aus Sitzung 9) für die vier Stufen voraus?', code: T.frei_a1.code },
    ohneGrafik: 'Das Element in Schritt 1 hat eine Textfassung und Tabellen; die Karten wählst du in Auswahlfeldern. Alle echten Zahlen stehen in der Ausgabe von <code>crosstab()</code>.' },

  { id: 'a2', n: 2, titel: 'Was heißt Exp(B) für das Pflichtgefühl?', pflicht: true, grund: 'g2',
    frage: 'Wie stark hängt die Absicht zu wählen mit dem Pflichtgefühl zusammen, wenn man das politische Interesse berücksichtigt?',
    ziel: 'du hast an einem Beispiel selbst eine S-Kurve an Anteile angepasst und weißt, was ihr Faktor für die Chance ist. Mit einem ⟪logistischen Modell|logistische-regression⟫ kannst du für die echten Befragten sagen, welche Antwort die 1 ist, wie groß Exp(B) für das Pflichtgefühl ist und was diese Zahl heißt.',
    schritte: [
      { id: 'a2-z', art: 'bild', titel: 'Zum Anfassen: die S-Kurve anpassen', baustein: 'AnfassenSKurve', haken: 'Alle Teile erledigt',
        text: 'Wie kommt eine S-Kurve zustande, und was hat sie mit einer Zahl in der Ausgabe von R zu tun? Bevor R rechnet, passt du am Rechenbeispiel aus Aufgabe 1 selbst eine S-Kurve an die vier Anteile an. Die Aufgabe prüfst du mit <b>Prüfen</b>. Der letzte Teil zeigt dein Modell als S-Kurve; er öffnet sich, sobald in <a href="#a2-5">Schritt 3</a> alle Fragen richtig sind.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k2-faktor',
          kurz: 'Eine S-Kurve wächst so, dass die ⟪Chance|odds⟫ von Stufe zu Stufe mit demselben Faktor malgenommen wird. Du stellst diesen Faktor ein, bis die Kurve zu den Anteilen passt, und vergleichst danach zwei Schritte auf der Kurve. Das Beispiel verrät nichts über die echten Befragten.',
          denken: [
            'Bei Stufe 2 ist die Chance 1. Welche Chance hat Stufe 3? Du kennst sie aus Teil 2 von Aufgabe 1.',
            'Schieb den Regler auch einmal unter 1: Was macht die Kurve dann?',
            'Für die Wahl: Lies an den Punkten ab, wie viele Prozentpunkte jeder der beiden Schritte bringt.',
          ],
          verwechslung: 'Ein Faktor ist ein „mal“, kein „plus“: Er vervielfacht die Chance, er addiert keine Prozentpunkte.' })] },
      { id: 'a2-1', art: 'code', titel: 'Das logistische Modell', wk: ['a2'], neu: true, bekannt: 'rec() in mutate() aus Sitzung 5, mehrere Prädiktoren mit + aus Sitzung 10',
        text: 'Jetzt kommt das Verfahren selbst, die ⟪logistische Regression⟫: Du erklärst die Wahlabsicht aus Aufgabe 1 mit zwei ⟪Prädiktoren⟫, dem Pflichtgefühl und dem politischen Interesse. Die Vorlage bildet wie in Aufgabe 1 <code>waehlen</code> und <code>pflicht</code>, dazu <code>interesse</code> aus <code>pa02a</code> (kennst du aus Sitzung 2), umgepolt von 1 = überhaupt nicht bis 5 = sehr stark. Dann schätzt sie mit <code>logistic_regression()</code> das Modell. Ergänze vor dem Ausführen im Journal die gelbe Stelle in der Formel: Aus <code>pflicht</code> wird <code>pflicht + interesse</code>, sodass dort <code>logistic_regression(waehlen ~ pflicht + interesse, weights = wghtpew)</code> steht. Mit zwei ⟪Prädiktoren⟫ gilt jedes Exp(B) bei gleichem Wert des anderen, wie B in Sitzung 10. Führe die Vorlage aus. Lies zuerst „Dependent Variable Encoding“, dann in „Variables in the Equation“ die Zeile <code>pflicht</code>, Spalte Exp(B).',
        mehr: [denk('Wo steht was in Vorlage und Ausgabe?', { grund: 'k2-ausgabe',
          kurz: 'Die ⟪Funktion⟫ <code>logistic_regression()</code> schätzt eine ⟪logistische Regression⟫, ein Modell für eine 0/1-Variable. Aufgebaut ist sie wie <code>linear_regression()</code> aus Sitzung 9: links von <code>~</code> die abhängige Variable (0/1), rechts die Prädiktoren, gewichtet. <code>summary()</code> zeigt viele Tabellen; zum Deuten brauchst du zuerst drei Stellen.',
          denken: [
            '„Dependent Variable Encoding“: Welche Antwort hat den Internal Value 1? Über sie spricht das ganze Modell.',
            '„Variables in the Equation“, Zeile <code>pflicht</code>: B ist der Schritt im ⟪Logit⟫, Exp(B) der Faktor wie in Schritt 1, ⟪Sig.|p-wert⟫ und das ⟪Konfidenzintervall⟫ sagen, wie sicher er ist. Die Zeile Intercept ist die ⟪Konstante⟫, kein Prädiktor.',
            'Prüf in der Zeile „Formula“, ob <code>pflicht + interesse</code> dasteht; sonst fehlt das Interesse.',
            'Ganz oben <code>N:</code>, die gewichtete Zahl der ⟪Fälle⟫ im Modell.',
          ],
          bild: 'ReadOutput', bildtext: 'Ein anderes Beispiel: die Ausgabe des Smartphone-Modells aus „R lesen“. Die Knöpfe markieren die drei Stellen.',
          verwechslung: '<code>logistic_regression()</code> mit <code>pv01</code> statt <code>waehlen</code>: R meldet „must be binary“. Erst mit <code>rec()</code> eine 0/1-Variable bilden.' }),
          warum('Warum gilt Exp(B) „bei gleichem Interesse“?', 'Mit <code>pflicht + interesse</code> stehen zwei Prädiktoren im Modell. Dann vergleicht Exp(B) des Pflichtgefühls Menschen mit gleichem Interesse, die sich im Pflichtgefühl um eine Stufe unterscheiden. Das Interesse ist eine ⟪Kontrollvariable⟫, wie in Sitzung 10.', 'k2-zwei'),
          RSTUDIO] },
      { id: 'a2-5', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.a2, 'a2'),
        text: 'Für den Satz zum Pflichtgefühl hilft das Beispiel aus Schritt 1: Dort hast du gesehen, wofür der Faktor gilt. Sind alle Fragen richtig, öffnet sich in <a href="#a2-z">Schritt 1</a> der letzte Teil: dein Modell als S-Kurve.',
        mehr: [denk('Wo lese ich das ab?', { grund: 'k2-ergebnis',
          kurz: 'Alle Fragen beziehen sich auf die Ausgabe aus Schritt 2, das Modell mit beiden Prädiktoren.',
          denken: [
            '<b>Wofür das Modell vorhersagt:</b> „Dependent Variable Encoding“, die Antwort mit dem Internal Value 1.',
            '<b>Exp(B) des Pflichtgefühls:</b> „Variables in the Equation“, Zeile <code>pflicht</code>, Spalte Exp(B).',
            '<b>Der richtige Satz:</b> Prüf bei jedem Satz: Worauf wirkt der Faktor, und unter welcher Bedingung gilt er?',
          ],
          verwechslung: 'B statt Exp(B) ablesen, oder das Modell ohne <code>+ interesse</code>.' })] },
      { id: 'a2-6', art: 'code', titel: 'Nach den Fragen: dein Modell in Wahrscheinlichkeiten', wk: ['a2p_lp'], bekannt: 'frequency() aus Sitzung 1, drop_na() aus Sitzung 4, Modell wie in Schritt 2',
        text: 'Wenn die drei Fragen in Schritt 3 geprüft sind: Was heißt dein Modell in Wahrscheinlichkeiten? Die Vorlage rechnet das Modell aus Schritt 2 noch einmal. Vorher zählt <code>frequency(waehlen)</code> die abhängige Variable bei den Befragten im Modell aus, gezählt: nur 0 und 1, und genug Nullen? Dann rechnet <code>exp(coef(modell))</code> das Exp(B) des Pflichtgefühls nach: <code>exp()</code> macht aus dem Schritt B im ⟪Logit⟫ den Faktor für die Chance, dieselbe Zahl wie in der Spalte Exp(B) in Schritt 2. Danach baut <code>tibble()</code> vier Personen von Hand, je Stufe Pflichtgefühl eine, alle mit mittlerem Interesse, und <code>predict(…, type = "response")</code> gibt für jede ihre ⟪vorhergesagte Wahrscheinlichkeit⟫ als Anteil. Kurz gesagt: wie viele von 100 Menschen wie sie laut Modell wählen wollen. Das sind die Punkte der S-Kurve im letzten Teil von Schritt 1. Lies die vier Anteile und rechne zwei Schritte nach, von Stufe 1 auf 2 und von Stufe 3 auf 4: Bringen beide gleich viele Prozentpunkte? <code>marginal_effects()</code> mittelt solche Schritte über alle im Modell; was die Zahl genau heißt, klärt Übung 1.',
        mehr: [denk('Wie lese ich die vier Ausgaben?', { grund: 'k2-wahrsch',
          kurz: 'Die Vorlage rechnet das Modell aus Schritt 2 noch einmal und übersetzt es in Wahrscheinlichkeiten. Sie druckt vier Ausgaben untereinander; lies sie von oben nach unten.',
          denken: [
            '<code>frequency()</code>: Welche Werte hat <code>waehlen</code>, und wie viele Befragte haben die seltenere Antwort? Die Faustregel dazu steht in Verstehen unter „Voraussetzungen“.',
            '<code>exp()</code>: eine Zahl unter <code>pflicht</code>. Vergleich sie mit Exp(B) in der Ausgabe von Schritt 2.',
            '<code>predict()</code>: Über den Zahlen stehen 1 bis 4, die vier Personen, also die vier Stufen Pflichtgefühl. Darunter stehen Anteile: 0.5 heißt 50 %.',
            'Rechne die Differenz von Stufe 1 auf 2 und von Stufe 3 auf 4, jeweils mal 100. Bringen beide Schritte gleich viele Prozentpunkte, obwohl die Chance jedes Mal mit demselben Faktor wächst?',
            '<code>marginal_effects()</code>: eine Zeile je Prädiktor. Mehr musst du hier nicht lesen.',
          ],
          verwechslung: '<code>predict()</code> ohne <code>type = "response"</code>: Dann stehen da Logits, keine Wahrscheinlichkeiten.' }),
          RSTUDIO] },
    ],
    plenum: 'Exp(B) des Pflichtgefühls ist ein Faktor für die Chance. Wie würdet ihr ihn in einem Zeitungsartikel in einen Satz bringen, ohne „mal so wahrscheinlich“ zu schreiben? Bringt einen Satz mit.',
    probier: { idee: 'Bleibt der Zusammenhang, wenn auch das Alter im Modell ist?', code: T.frei_a2.code },
    ohneGrafik: 'Das Element in Schritt 1 hat eine Textfassung und eine Tabelle. Alle Zahlen der Fragen stehen in der Ausgabe von <code>summary()</code>.' },

  { id: 'a3', n: 3, uebung: true, titel: 'Was heißt das in Prozent?', grund: 'g3',
    frage: 'Was bringt eine Stufe mehr Pflichtgefühl, in Prozent ausgedrückt, und bringt sie allen gleich viel?',
    ziel: 'du hast für zwei Beispielpersonen berechnet, wie wahrscheinlich sie wählen wollen (die ⟪vorhergesagte Wahrscheinlichkeit⟫), mit und ohne eine Stufe mehr Pflichtgefühl, und kannst die Prozentpunkte der beiden vergleichen. Du kennst den AME als eine Zahl für alle.',
    info: 'Zwei Beispielpersonen. Person A stimmt „eher nicht zu“, dass Wählen Bürgerpflicht ist, und interessiert sich „wenig“ für Politik. Person B stimmt „eher zu“ und interessiert sich „stark“. Auf den umgepolten Skalen (Pflichtgefühl: 1 = stimme gar nicht zu, 2 = stimme eher nicht zu, 3 = stimme eher zu, 4 = stimme voll zu; Interesse: 1 = überhaupt nicht, 2 = wenig, 3 = mittel, 4 = stark, 5 = sehr stark) hat A also <code>pflicht</code> 2 und <code>interesse</code> 2, B hat <code>pflicht</code> 3 und <code>interesse</code> 4. Die Zahlen des Modells kennst du aus Aufgabe 2: ⟪Konstante⟫ −2.154, B für pflicht 1.326, B für interesse 0.340.',
    schritte: [
      { id: 'a3-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: festlegen('a3'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k3-zwei-schritte',
          kurz: 'Beide Personen bekommen eine Stufe mehr Pflichtgefühl. Du schätzt, bei wem die <b>Wahrscheinlichkeit</b> zu wählen dadurch um mehr <b>⟪Prozentpunkte⟫</b> steigt; kurz gesagt: um mehr Punkte auf der Skala von 0 bis 100 %. Es zählt nicht, ob du richtig liegst: Deine Festlegung ist dein Vergleichspunkt.',
          denken: [
            'Lies, wie A und B beschrieben sind: Wer hält Wählen eher für eine Pflicht, wer interessiert sich mehr für Politik?',
            'Frag dich, wo jede Person vor dem Schritt ungefähr steht: eher in der Mitte zwischen 0 und 100 % oder schon nah an einem Ende?',
            'Wähl eine Antwort. Ob sie stimmt, siehst du, sobald alle Fragen in Schritt 5 richtig sind.',
          ],
          verwechslung: 'Prozentpunkte und Prozent: Von 50 % auf 70 % sind es 20 Prozentpunkte. „20 % mehr“ hieße etwas anderes (20 % von 50).' })] },
      { id: 'a3-1', art: 'code', titel: 'Person A: vom Logit zur Wahrscheinlichkeit', wk: ['a3h'], neu: true,
        text: '<code>exp()</code> kennst du aus Aufgabe 2, Schritt 4. Die Vorlage rechnet eine Person mit 1 und 1 (stimme gar nicht zu, überhaupt kein Interesse). Setz im Journal an den beiden markierten Stellen die Werte von Person A ein: die erste Stelle ist das Pflichtgefühl, die zweite das Interesse. R zeigt nacheinander Logit, Chance und Wahrscheinlichkeit.',
        mehr: [denk('Was rechnen die drei Zeilen?', { grund: 'k3-rueckweg',
          kurz: 'Die ⟪logistische Regression⟫ rechnet in Logits. Die Vorlage geht den Weg zurück, in drei Zeilen: erst der <b>⟪Logit⟫</b> (Konstante + B × Wert für jeden Prädiktor), dann mit <code>exp()</code> die <b>⟪Chance⟫</b>, dann Chance / (1 + Chance), die <b>Wahrscheinlichkeit</b>. <code>exp()</code> rechnet „e hoch“.',
          denken: [
            'Hol die Werte von Person A aus der Aufgabenbeschreibung, auf den umgepolten Skalen.',
            'Setz sie in der richtigen Reihenfolge ein: Die erste markierte Stelle steht hinter dem B des Pflichtgefühls, die zweite hinter dem B des Interesses.',
            'Führe alle Zeilen aus. R zeigt drei Zahlen: Welche ist der Logit, welche die Chance, welche die Wahrscheinlichkeit?',
            'Die Wahrscheinlichkeit steht als Anteil da: 0.38 heißt 38 %.',
          ],
          bild: 'WayBack', bildtext: 'Ein anderes Beispiel: eine 70-Jährige im Smartphone-Modell, in drei Schritten vom Logit zurück zur Wahrscheinlichkeit.',
          verwechslung: 'Die Chance als Wahrscheinlichkeit lesen. Wahrscheinlichkeiten liegen zwischen 0 und 1; eine Chance von 4,28 heißt „4,28 zu 1“, also 81,1 %.' })] },
      { id: 'a3-2', art: 'code', titel: 'Vier Personen im Vergleich', wk: ['a3p'], bekannt: 'tibble() und predict() aus Aufgabe 2, Modell wie in Aufgabe 2',
        text: '<code>tibble()</code> und <code>predict()</code> kennst du aus Aufgabe 2, Schritt 4. Jetzt rechnet R für vier Personen auf einmal: A, A mit einer Stufe mehr Pflichtgefühl, B und B mit einer Stufe mehr. Jede Spalte in <code>tibble()</code> zählt mit <code>c()</code> vier Werte auf, einen je Person. Die ersten zwei Personen stehen schon da. Setz im Journal an den markierten Stellen die Werte für B (pflicht 3, interesse 4) und B mit einer Stufe mehr (pflicht 4, interesse 4) ein.',
        mehr: [denk('Wie lese ich die Ausgabe?', { grund: 'k3-predict',
          kurz: '<code>tibble()</code> baut eine kleine Tabelle von Hand: jede Zeile eine Person, jede Spalte ein ⟪Prädiktor⟫. <code>predict(…, type = "response")</code> gibt für jede Person die <b>⟪vorhergesagte Wahrscheinlichkeit⟫</b> einer 1. So rechnet R vier Personen auf einmal, mit allen Stellen.',
          denken: [
            'Lies die beiden <code>c()</code> spaltenweise: Die erste Zahl in <code>pflicht</code> gehört zur ersten Zahl in <code>interesse</code>, und so weiter.',
            'Prüf vor dem Ausführen: Stehen an dritter und vierter Stelle die Werte von B und von B mit einer Stufe mehr?',
            'Über den Zahlen der Ausgabe stehen 1 bis 4, die vier Personen. Darunter stehen Anteile.',
            'Prozentpunkte: Person 2 minus Person 1 und Person 4 minus Person 3, jeweils mal 100. Vergleich die beiden Differenzen.',
          ],
          verwechslung: '<code>predict()</code> ohne <code>type = "response"</code>: Dann stehen da Logits, keine Wahrscheinlichkeiten.' })] },
      { id: 'a3-3', art: 'code', titel: 'Eine Zahl für alle: der AME', wk: ['a3m'], neu: true, bekannt: 'marginal_effects() aus Aufgabe 2, Modell wie in Aufgabe 2',
        text: '<code>marginal_effects()</code> kennst du aus Aufgabe 2, Schritt 4. Neu ist, was die Zahl heißt; <code>summary()</code> dahinter zeigt sie als Tabelle. Lies in der Ausgabe den AME des Pflichtgefühls.',
        mehr: [denk('Was ist der AME?', { grund: 'k3-ame',
          kurz: 'Der <b>durchschnittliche marginale Effekt</b> (AME) sagt, um wie viele Prozentpunkte sich die Wahrscheinlichkeit je Einheit im Mittel über alle Befragten im Modell ändert. Kurz gesagt: eine Zahl in Prozentpunkten für alle zusammen. <code>marginal_effects()</code> rechnet ihn, <code>summary()</code> zeigt ihn als Tabelle.',
          denken: [
            'Such in der Tabelle die Zeile <code>pflicht</code>, Spalte AME.',
            'R zeigt den AME als Anteil. Wie wird daraus eine Zahl in Prozentpunkten?',
            'Vergleich ihn mit deinen Prozentpunkten für A und B aus Schritt 3: Wo liegt er?',
            'Frag dich: Für wen gilt diese Zahl, für eine bestimmte Person oder für alle im Modell zusammen?',
          ],
          verwechslung: 'Den Anteil für Prozentpunkte halten: Beim Smartphone-Modell heißt −0.005 −0,5 Prozentpunkte je Lebensjahr.' })] },
      { id: 'a3-4', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.QUESTIONS.a3.map(q => q.id), 'a3'),
        mehr: [denk('Wo lese ich das ab?', { grund: 'k3-ergebnis',
          kurz: 'Die Fragen in Schritt 5 folgen den drei Vorlagen: erst Person A von Hand, dann die vier Personen mit <code>predict()</code>, dann der AME. Zum Schluss wählst du, was bei A und B gleich ist, und einen Satz für einen Bericht.',
          denken: [
            '<b>Chance und Wahrscheinlichkeit von A:</b> die zweite und dritte Zahl aus Schritt 2. Gefragt ist Prozent, R zeigt einen Anteil.',
            '<b>Prozentpunkte bei A und bei B:</b> die vier Anteile aus Schritt 3, jeweils die Differenz mal 100.',
            '<b>Was bei beiden gleich ist:</b> Geh die drei Sprachen durch, Logit, Chance, Wahrscheinlichkeit. Rechne für A und B in jeder der drei Sprachen nach, was sich ändert.',
            '<b>Der AME:</b> Schritt 4, Zeile <code>pflicht</code>, Spalte AME, mal 100.',
            '<b>Satz für den Bericht:</b> Welche Zahl verstehen Leserinnen ohne Statistik, und für wen gilt sie?',
          ],
          verwechslung: 'Anteil und Prozent: R zeigt etwa 0.55, gemeint sind 55 %.' })] },
      { id: 'a3-5', art: 'nachbild', titel: 'Im Bild: Person A und Person B', baustein: 'PersonAB',
        text: 'Wo stehen A und B auf ihrer S-Kurve, der Kurve der ⟪logistischen Regression⟫? Das Bild erscheint, sobald du die Fragen in Schritt 5 geprüft hast, damit es die Antworten nicht vorwegnimmt.',
        mehr: [denk('Was zeigt das Bild?', { grund: 'k3-ergebnis',
          kurz: 'Das Bild zeigt für Person A und Person B je eine S-Kurve über die vier Stufen des Pflichtgefühls und, wie weit jede Person mit ihrer zusätzlichen Stufe nach oben kommt. Es erscheint erst, wenn du die Fragen in Schritt 5 geprüft hast.',
          denken: [
            'Such auf jeder Kurve den Punkt vor und den Punkt nach der zusätzlichen Stufe.',
            'Vergleich, wie weit es jeweils nach oben geht, mit deinen Prozentpunkten aus Schritt 5.',
            'Frag dich: Wo ist die Kurve steil, wo flach, und wo steht jede Person?',
            'Halt deine Festlegung aus Schritt 1 daneben.',
          ],
          verwechslung: 'Die Höhe eines Punkts ist eine Wahrscheinlichkeit, keine Chance.',
          zusatz: 'Die Kurven sind mit den gerundeten Zahlen aus Aufgabe 2 gezeichnet, die Punkte stammen aus <code>predict()</code>.' })] },
    ],
    plenum: 'Welche Zahl gehört in eine Pressemitteilung: Exp(B) des Pflichtgefühls, die Prozentpunkte für Person A oder für Person B oder der AME? Bring eine Antwort mit Begründung mit und einen Satz, wie eine Zeitung die Zahl falsch verstehen könnte.',
    probier: { idee: 'Wie sieht die S-Kurve des Pflichtgefühls aus, wenn das Interesse sehr stark ist? Die Vorlage beginnt mit mittlerem Interesse wie in Aufgabe 2, Schritt 4; tausch in <code>interesse</code> die 3 gegen 5.', code: T.frei_a3.code },
    ohneGrafik: 'Alle Zahlen stehen in den Ausgaben der drei Vorlagen. Das Bild in Schritt 6 hat eine Textfassung.' },

  { id: 'a4', n: 4, uebung: true, titel: 'Erkennt das Modell, wer nicht wählen will?', grund: 'g4',
    frage: 'Wie gut sagen Pflichtgefühl und Interesse die Wahlabsicht vorher?',
    ziel: 'du kannst einschätzen, was die Treffer eines Modells wert sind, das −2LL des Nullmodells ausrechnen und Nagelkerke R² richtig in einen Satz bringen.',
    schritte: [
      { id: 'a4-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: festlegen('a4'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k4-treffer',
          kurz: 'Ein Modell sagt für jede Person „will wählen“ oder „will nicht wählen“ vorher. Die <b>Trefferquote</b> zählt, wie oft das stimmt; kurz gesagt: richtige Vorhersagen von 100. Du schätzt, wie viel 95 von 100 wert sind. Es zählt nicht, ob du richtig liegst: Deine Festlegung ist dein Vergleichspunkt.',
          denken: [
            'Frag dich, was eine Trefferquote misst und was nicht.',
            'Frag dich, womit du eine Trefferquote vergleichen würdest.',
            'Wähl eine Antwort. Ob dein Urteil trägt, siehst du, sobald alle Fragen in Schritt 5 richtig sind.',
          ],
          verwechslung: 'Die Trefferquote sagt nicht, wie sicher das Modell im Einzelfall ist. Sie zählt nur, ob die Vorhersage mit der Schwelle 50 % stimmt.' })] },
      { id: 'a4-1', art: 'code', titel: 'Wie gut passt das Modell als Ganzes?', wk: ['a4'], bekannt: 'Modell wie in Aufgabe 2',
        text: 'Die Vorlage schätzt das Modell aus Aufgabe 2, diesmal mit dem Blick auf Classification Table (die ⟪Klassifikationstabelle⟫), Model Summary und Omnibus Tests.',
        mehr: [denk('Was steht in den drei Tabellen?', { grund: 'k4-tabellen',
          kurz: 'Die Vorlage ist das Modell aus Aufgabe 2. Neu ist nur der Blick: nicht auf die Prädiktoren, sondern auf drei Tabellen, die sagen, wie gut das Modell als Ganzes ist.',
          denken: [
            '<b>Classification Table:</b> In den Zeilen steht, was beobachtet wurde, in den Spalten, was das Modell mit der Schwelle 50 % vorhersagt. % Correct zeigt je Zeile, wie oft es bei dieser Antwort richtig liegt; Overall Percentage gilt für alle.',
            '<b>Model Summary:</b> ⟪−2 Log Likelihood|minus-2ll⟫ und drei Pseudo-R²; such Nagelkerke.',
            '<b>Omnibus Tests:</b> Chi-square und Sig., der Vergleich mit einem Modell ohne Prädiktoren.',
            'Schau dir die Zeile „würde nicht wählen“ genau an: Wie oft liegt das Modell dort richtig, verglichen mit der anderen Zeile?',
          ],
          verwechslung: '% Correct einer einzelnen Zeile für die Trefferquote halten. Die Trefferquote insgesamt steht unter Overall Percentage.' })] },
      { id: 'a4-2', art: 'code', titel: 'Die Regel „alle wählen“', wk: ['a4r'],
        text: 'Wie oft läge die Regel „alle wählen“ richtig? Die Vorlage rechnet noch das Smartphone-Beispiel aus Verstehen (im Kommentar steht „Grundlage 4“). Tausch im Journal die drei markierten Zahlen: oben die beiden Zellen der Zeile „würde wählen“, unten die Summe aller vier Zellen der Classification Table.',
        mehr: [denk('Woher kommt die Summe?', { grund: 'k4-treffer',
          kurz: 'Die Regel „alle wählen“ braucht kein Modell: Sie sagt für alle „würde wählen“ vorher. Sie liegt genau bei denen richtig, die wirklich wählen wollen. Ihre Trefferquote ist der Maßstab, an dem du das Modell misst.',
          denken: [
            'Such in der Classification Table die Zeile „würde wählen“: Ihre beiden Zellen kommen oben in die Rechnung.',
            'Für unten addierst du alle vier Zellen. Die Summe ist N oben in der Ausgabe (gewichtet).',
            'Tausch alle drei markierten Zahlen; die Rechnung selbst bleibt.',
            'Leg dein Ergebnis neben Overall Percentage: Wie groß ist der Abstand?',
          ],
          bild: 'HitRate', bildtext: 'Ein anderes Beispiel: die Classification Table des Smartphone-Modells. Die Knöpfe zeigen, wo das Modell richtig liegt und wo die Regel, für alle „Ja“ vorherzusagen, richtig liegt.',
          verwechslung: 'Den Anteil aller mit gültiger Wahlabsicht aus Übung 3 nehmen. Die Regel misst man an denselben Befragten wie das Modell, also mit den Zellen der Classification Table. Auch die Prozent aus <code>frequency()</code> in Aufgabe 2, Schritt 4 passen nicht: Sie sind gezählt, die Classification Table ist gewichtet.' })] },
      { id: 'a4-3', art: 'code', titel: '−2LL des Nullmodells', wk: ['a4l'],
        text: 'Die Vorlage rechnet noch das Smartphone-Beispiel aus Verstehen. Tausch im Journal die beiden Zahlen gegen −2 Log Likelihood (Model Summary) und Chi-square (Omnibus Tests) deines Modells.',
        mehr: [denk('Was ist das Nullmodell?', { grund: 'k4-2ll',
          kurz: '<b>⟪−2LL⟫</b> (−2 Log Likelihood) misst, wie schlecht die geschätzten Wahrscheinlichkeiten zu den beobachteten Nullen und Einsen passen; kleiner ist besser. Das <b>Nullmodell</b> kennt nur die Konstante und sagt allen denselben Anteil vorher. Es steht nicht direkt in der Ausgabe: −2LL des Modells plus Chi-square ergibt es.',
          denken: [
            'Such in der Model Summary −2 Log Likelihood deines Modells.',
            'Such in den Omnibus Tests Chi-square.',
            'Tausch beide Zahlen in der Vorlage, mit Punkt statt Komma.',
            'Prüf dein Ergebnis: Ist das Nullmodell größer als −2LL deines Modells? Warum muss es das sein?',
          ],
          bild: 'FormulaNull', bildtext: 'Am Smartphone-Beispiel aus der Vorlage.',
          verwechslung: '−2LL für sich allein deuten. Die Zahl hängt von der Zahl der Fälle ab; aussagekräftig ist nur der Vergleich mit dem Nullmodell.' })] },
      { id: 'a4-4', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.QUESTIONS.a4.map(q => q.id), 'a4'),
        mehr: [denk('Wo lese ich das ab?', { grund: 'k4-ergebnis',
          kurz: 'Die Fragen in Schritt 5 nehmen die drei Tabellen aus Schritt 2 und deine Rechnungen aus Schritt 3 und 4 zusammen. Am Ende beurteilst du Nagelkerke R² und wählst, was in einen Bericht gehört.',
          denken: [
            '<b>Trefferquote:</b> Classification Table, Overall Percentage.',
            '<b>Regel „alle wählen“:</b> deine Rechnung aus Schritt 3.',
            '<b>Wer nicht wählen will:</b> Classification Table, Zeile „würde nicht wählen“, Spalte % Correct.',
            '<b>−2LL des Nullmodells:</b> deine Rechnung aus Schritt 4.',
            '<b>Nagelkerke R² und der Bericht:</b> Wie darf man Pseudo-R² lesen, und wie nicht?',
          ],
          verwechslung: '−2LL des Modells für das Nullmodell halten: Das Nullmodell steht nicht direkt in der Ausgabe.' })] },
    ],
    probier: { idee: 'Wie gut ist ein Modell nur mit dem Interesse? Vergleich die Kopfzeile mit deinem Modell.', code: T.frei_a4.code },
    ohneGrafik: 'Diese Aufgabe hat keine Grafik. Alle Zahlen stehen in der Ausgabe von <code>summary()</code>.' },

  { id: 'u3', n: 5, uebung: true, titel: 'Wie viele wollen wählen, und was bringt jede Stufe?', grund: 'gu3',
    frage: 'Wie viel Prozent aller Befragten mit gültiger Antwort wollen wählen, und wie viel bringt die letzte Stufe Pflichtgefühl noch?',
    ziel: 'du kannst eine 0/1-Variable auszählen und ihren Mittelwert als Anteil lesen, mit Prozentpunkten rechnen und an den echten Anteilen erklären, warum oben wenig dazukommt.',
    info: 'Du arbeitest mit der Wahlabsicht aus Aufgabe 1 (<code>waehlen</code>: 1 = würde wählen, 0 = würde nicht wählen) und deiner Kreuztabelle aus Aufgabe 1, Schritt 2.',
    schritte: [
      { id: 'u3-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: vorL('u3'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'ku3-auszaehlen',
          kurz: 'Du schätzt, wie viel Prozent aller Befragten mit gültiger Antwort wählen wollen, über alle Stufen des Pflichtgefühls hinweg und auch bei denen, die die Pflichtfrage gar nicht bekommen haben. Es zählt nicht, ob du richtig liegst: Deine Festlegung ist der Vergleichspunkt, an dem du später merkst, ob dich das Ergebnis überrascht.',
          denken: [
            'Erinner dich an deine Kreuztabelle aus Aufgabe 1: In welchen Stufen stehen die meisten Befragten, und wie viele davon wollen wählen?',
            'Bedenk, dass es um die geäußerte Absicht geht, nicht um tatsächliches Wählen.',
            'Wähl einen Bereich. Sind in Schritt 4 alle Fragen richtig, steht die Auflösung neben deiner Festlegung.',
          ],
          verwechslung: 'Gültige Antwort heißt: „würde wählen“ oder „würde nicht wählen“. Wer „weiß nicht“ sagt oder nicht wählen darf, zählt hier nicht mit.' })] },
      { id: 'a1-1', art: 'code', titel: 'Wie viele wollen wählen?', wk: ['a1f'], bekannt: 'frequency() aus Sitzung 1 und Aufgabe 2, weights aus Sitzung 6',
        text: 'Die ersten Zeilen der Vorlage bilden <code>waehlen</code> aus <code>pv01</code>, wie in Aufgabe 1. Führe die Vorlage im Journal aus. <code>frequency()</code> zählt gewichtet aus, wie viele wählen wollen, und zeigt in der Kopfzeile den ⟪Mittelwert⟫. Anders als in Aufgabe 2, Schritt 4 zählt sie alle mit gültiger Wahlabsicht, nicht nur die im Modell. Passt der Anteil, der wählen will, zu deiner Festlegung?',
        mehr: [denk('Wie lese ich die Auszählung?', { grund: 'ku3-auszaehlen',
          kurz: 'Eine ⟪dichotome⟫ Variable hat genau zwei ⟪Ausprägungen⟫, hier 1 und 0. <code>frequency()</code> zählt, wie viele Befragte welche Antwort haben. In der Kopfzeile steht der Mittelwert; bei einer 0/1-Variable ist er der ⟪Anteil⟫ der Einsen.',
          denken: [
            'Such die Zeilen „würde wählen“ und „würde nicht wählen“. Darunter steht, wer keine der beiden Antworten hat.',
            'Vergleich die Spalten Raw % und Valid %: Welche rechnet mit allen Befragten, welche nur mit ⟪gültigen Antworten⟫?',
            'Frag dich bei jeder Prozentzahl: Wer ist hier 100 %?',
          ],
          verwechslung: 'Die 0 heißt nicht „fehlt“: 0 ist eine gültige Antwort, „würde nicht wählen“.' }),
          RSTUDIO] },
      { id: 'a1-3', art: 'journal', titel: 'Prozentpunkte der letzten Stufe',
        text: 'Wie viele ⟪Prozentpunkte⟫ bringt die letzte Stufe, von „stimme eher zu“ zu „stimme voll zu“? Zieh in deiner Kreuztabelle aus Aufgabe 1, Schritt 2 die beiden Anteile „würde wählen“ voneinander ab, die größere Zahl zuerst. ' + eigenerBlock('Übung 3') + ' ' + ZAHLEN,
        mehr: [denk('Wie rechne ich Prozentpunkte?', { grund: 'ku3-decke',
          kurz: '<b>Prozentpunkte</b> sind die Differenz zweier Prozentzahlen; kurz gesagt: Du ziehst die eine von der anderen ab. Vergleich das Ergebnis danach mit den Stufen davor.',
          denken: [
            'Such in der Kreuztabelle die Zeilen „stimme eher zu“ und „stimme voll zu“, jeweils <code>row %</code> unter „würde wählen“.',
            'Setz die größere Zahl zuerst ein, sonst kommt eine negative Zahl heraus.',
            'Rechne zum Vergleich auch die erste Stufe: Ist die letzte größer, kleiner oder gleich?',
          ],
          verwechslung: 'Prozentpunkte und Prozent: Von 50 % auf 70 % sind es 20 Prozentpunkte. „20 % mehr“ hieße etwas anderes (20 % von 50).' })] },
      { id: 'u3-f', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.u3, 'u3'),
        mehr: [denk('Wo lese ich das ab?', { grund: 'ku3-ergebnis',
          kurz: 'Die erste Frage gehört zur Auszählung aus Schritt 2, die beiden anderen zu deiner Rechnung aus Schritt 3.',
          denken: [
            '<b>Wie viel Prozent wählen wollen:</b> Ausgabe von Schritt 2, Zeile „würde wählen“. Welche Spalte rechnet nur mit gültigen Antworten?',
            '<b>Die letzte Stufe und warum so wenig:</b> deine Rechnung aus Schritt 3. Prüf jede Erklärung an deinen vier Anteilen: Was müsstest du in der Tabelle sehen, wenn sie stimmt?',
          ],
          verwechslung: 'Fragt die Seite nach Prozent, will sie keinen Anteil: <code>mean=</code> zeigt einen Anteil zwischen 0 und 1.' })] },
    ],
    ohneGrafik: 'Diese Übung braucht keine Grafik. Alle Zahlen stehen in der Ausgabe von <code>frequency()</code> und in deiner Kreuztabelle.' },

  { id: 'u4', n: 6, uebung: true, titel: 'Was bringt das Interesse, und wer steckt im Modell?', grund: 'gu4',
    frage: 'Um wie viel Prozent steigt die Chance zu wählen je Stufe mehr Interesse, und warum stecken im Modell weniger Befragte, als befragt wurden?',
    ziel: 'du kannst Exp(B) in eine Veränderung der Chance in Prozent umrechnen, sagen, was das Interesse an Exp(B) des Pflichtgefühls ändert, und mit der Regel in <code>rec()</code> und der Zahl N sagen, wer im Modell steckt.',
    info: 'Du nutzt die Vorlage und die Ausgabe aus Aufgabe 2, Schritt 2 (<code>waehlen ~ pflicht + interesse</code>).',
    schritte: [
      { id: 'u4-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: vorL('u4'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'ku4-prozent',
          kurz: 'Du schätzt, wie stark die Chance zu wählen mit dem politischen Interesse wächst: um wie viel Prozent je Stufe, bei gleichem Pflichtgefühl. Es zählt nicht, ob du richtig liegst: Deine Festlegung ist der Vergleichspunkt, an dem du später merkst, ob dich das Ergebnis überrascht.',
          denken: [
            'Ein Faktor von 1 hieße: Die Chance bleibt gleich, 0 % mehr. Ein Faktor von 2 hieße: Sie verdoppelt sich, 100 % mehr.',
            'Frag dich: Hängt die Absicht zu wählen eher am Pflichtgefühl oder eher am Interesse an Politik, wenn das andere gleich ist?',
            'Wähl einen Bereich. Sind in Schritt 4 alle Fragen richtig, steht die Auflösung neben deiner Festlegung.',
          ],
          verwechslung: 'Prozent der Chance sind keine Prozentpunkte der Wahrscheinlichkeit: 40 % mehr Chance heißt nicht 40 Prozentpunkte mehr, die wählen wollen.' })] },
      { id: 'a2-3', art: 'code', titel: 'Exp(B) in Prozent', wk: ['a2r'], bekannt: 'R als Taschenrechner aus Sitzung 1',
        text: 'Wie viel Prozent mehr Chance bringt eine Stufe mehr Interesse? Die Vorlage rechnet noch das Smartphone-Beispiel aus Verstehen vor (Alter, 0.927; im Kommentar steht „Grundlage 2“). Tausch im Journal die markierte Zahl gegen Exp(B) des Interesses aus der Ausgabe von Aufgabe 2. Passt das Ergebnis zu deiner Festlegung?',
        mehr: [denk('Warum minus 1?', { grund: 'ku4-prozent',
          kurz: 'Exp(B) ist ein Faktor. Ein Faktor von 1 heißt „bleibt gleich“, also 0 % Veränderung. Darum ziehst du 1 ab und nimmst mal 100: So wird aus dem Faktor eine <b>Veränderung der Chance in Prozent</b>. Die Vorlage rechnet das Smartphone-Beispiel vor.',
          denken: [
            'Such in der Ausgabe von Aufgabe 2, dem Modell mit beiden Prädiktoren, die Zeile <code>interesse</code>.',
            'Nimm die Spalte Exp(B), nicht B.',
            'Tausch in der Vorlage nur die markierte Zahl; Klammer, <code>- 1</code> und <code>* 100</code> bleiben stehen.',
            'Prüf das Vorzeichen: Ein Faktor über 1 ergibt ein Plus, einer unter 1 ein Minus.',
          ],
          bild: 'FormulaPercent', bildtext: 'Am Smartphone-Beispiel aus der Vorlage: Exp(B) = 0,927 für das Alter.',
          verwechslung: 'Den Faktor selbst als Prozent lesen. Exp(B) = 0,927 heißt nicht 0,927 %, sondern: Die Chance sinkt um 7,3 % je Lebensjahr. Das sind Prozent der Chance, keine Prozentpunkte der Wahrscheinlichkeit.' }),
          RSTUDIO] },
      { id: 'a2-2', art: 'journal', titel: 'Ohne das Interesse', bekannt: 'mehrere Prädiktoren mit + aus Sitzung 10',
        text: 'Was ändert das Interesse an Exp(B) des Pflichtgefühls? Notier dir zuerst mit <b>+ Notiz</b> Exp(B) in der Zeile <code>pflicht</code> aus der Ausgabe von Aufgabe 2, Schritt 2; beim erneuten Ausführen wird die Ausgabe ersetzt. Lösch dann im Journal im Block aus Aufgabe 2, Schritt 2 in der Formel <code>+ interesse</code>, sodass dort <code>logistic_regression(waehlen ~ pflicht, weights = wghtpew)</code> steht, und führ den Block erneut aus. Leg Exp(B) von <code>pflicht</code> neben deine Notiz. Setz zum Schluss <code>+ interesse</code> wieder ein und führ den Block noch einmal aus, damit die Ausgabe wieder zum Modell aus Aufgabe 2 passt.',
        mehr: [denk('Was vergleichst du?', { grund: 'ku4-ohne',
          kurz: 'Du rechnest dasselbe Modell zweimal: mit dem Interesse als zweitem ⟪Prädiktor⟫ und ohne. Mit dem Interesse gilt Exp(B) des Pflichtgefühls <b>bei gleichem Interesse</b>, wie B in der multiplen Regression aus Sitzung 10. Ohne das Interesse vergleicht Exp(B) alle Befragten, egal wie stark sie sich für Politik interessieren.',
          denken: [
            'Hast du Exp(B) von <code>pflicht</code> notiert, bevor du den Block erneut ausführst?',
            'Lösch nur <code>+ interesse</code>, samt Pluszeichen. Prüf in der Zeile „Formula“, dass nur noch <code>pflicht</code> dasteht.',
            'Lies in „Variables in the Equation“ wieder die Zeile <code>pflicht</code>, Spalte Exp(B), und vergleich mit deiner Notiz: größer, kleiner oder gleich?',
            'Frag dich, was es heißen könnte, wenn sich Exp(B) ändert, sobald das Interesse dazukommt.',
          ],
          verwechslung: 'B und Exp(B) vergleichen: Beide ändern sich in dieselbe Richtung, gefragt ist Exp(B). Und <code>N:</code> kann sich ein wenig ändern, weil ohne das Interesse auch zählt, wer nur beim Interesse keine Antwort hat.' })] },
      { id: 'u4-f', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen([...D.KERN_FRAGEN.u4.slice(0, 2), ...D.FRAGEN_LERNPFAD.u4.map(q => q.id), ...D.KERN_FRAGEN.u4.slice(2)], 'u4'),
        text: 'Für die erste und die letzte Frage brauchst du die Vorlage und die Ausgabe aus Aufgabe 2, Schritt 2: die Regel in <code>rec()</code> und die Zahl <code>N:</code> oben in der Ausgabe.',
        mehr: [denk('Wo lese ich das ab?', { grund: 'ku4-ergebnis',
          kurz: 'Eine Frage gehört zur Regel in <code>rec()</code>, eine zu deiner Rechnung aus Schritt 2, eine zu deinem Vergleich aus Schritt 3, eine zu <code>N:</code> in der Ausgabe von Aufgabe 2.',
          denken: [
            '<b>Andere Antworten:</b> Lies den letzten Teil der Regel in <code>rec()</code>.',
            '<b>Das Interesse in Prozent:</b> deine Rechnung aus Schritt 2.',
            '<b>Ohne das Interesse:</b> dein Vergleich aus Schritt 3, die Zeile <code>pflicht</code> in beiden Ausgaben.',
            '<b>Warum so wenige im Modell:</b> Vergleich <code>N:</code> mit der Zahl der Befragten. Was weißt du über die Antworten zu <code>pe09</code> und <code>pv01</code>?',
          ],
          verwechslung: 'B statt Exp(B) in die Vorlage setzen.' })] },
    ],
    ohneGrafik: 'Diese Übung braucht keine Grafik. Alle Zahlen stehen in der Ausgabe von Aufgabe 2, mit und ohne das Interesse, und in deiner Rechnung.' },

  { id: 'u5', n: 7, uebung: true, titel: 'Wiederholung: Sitzung 7 bis 11 verknüpfen', grund: 'gu5',
    frage: 'Welches Verfahren passt zu welcher Frage, was sagen p, Intervall, B und Exp(B), und wer steckt in einem Modell?',
    ziel: 'du hast Verfahren und Zahlen aus Sitzung 7 bis 11 auseinandergehalten, sie mit Sitzung 1 bis 6 verknüpft und weißt, in welcher Sitzung du jedes noch einmal nachlesen kannst.',
    info: 'Diese Übung braucht weder das Lernjournal noch die ALLBUS-Datei. Sie fragt zwischen den Sitzungen: Was gehört zusammen, was unterscheidet sich? Antworte aus dem Kopf; jede Rückmeldung sagt dir, wo das gebaut wurde. Du brauchst etwa eine Viertelstunde.',
    schritte: [
      { id: 'u5-1', art: 'fragen', titel: 'Welches Verfahren, und was steckt im Modell?', fragen: D.FRAGEN_WIEDERHOLUNG['u5-1'],
        text: 'Drei Fragen zu den Verfahren der Sitzungen 6 bis 11: welches zu welcher Frage passt, was B bei einer 0/1-Variable heißt und wie man eine dritte Variable berücksichtigt. Für die erste Frage brauchst du diese drei Fragen an den ALLBUS:',
        html: '<table class="daten voll"><caption class="sr-only">Drei Fragen an den ALLBUS</caption><thead><tr><th scope="col"></th><th scope="col" style="text-align:left">abhängige Variable</th><th scope="col" style="text-align:left">Gruppen oder Prädiktor</th></tr></thead><tbody>'
          + '<tr><th scope="row">A</th><td style="text-align:left">Vertrauen in den Bundestag (<code>pt03</code>, 1 bis 7)</td><td style="text-align:left">mit oder ohne Abitur</td></tr>'
          + '<tr><th scope="row">B</th><td style="text-align:left">Links-rechts-Einstufung (<code>pa01</code>, 1 bis 10)</td><td style="text-align:left">fünf Wohnorte, von der Großstadt bis zum Einzelgehöft</td></tr>'
          + '<tr><th scope="row">C</th><td style="text-align:left">würde wählen oder nicht (0 oder 1)</td><td style="text-align:left">Pflichtgefühl in vier Stufen</td></tr></tbody></table>',
        mehr: [denk('Wie gehe ich vor?', { grund: 'kw-verfahren',
          kurz: 'Jede Frage verbindet zwei Sitzungen. Antworte aus dem Kopf und prüf dann; die Rückmeldung nennt die Sitzung zum Nachlesen. Verstehen zu Übung 5 sammelt die Querverbindungen.',
          denken: [
            'Bei der Tabelle: Welches ⟪Skalenniveau⟫ hat die abhängige Variable, und in wie viele Gruppen zerfällt die zweite Spalte?',
            'Beim Dummy: Was sagt das Modell für die Gruppe mit 0 vorher, was für die mit 1?',
            'Bei der dritten Variable: Wer wird in Sitzung 6 und wer in Sitzung 10 miteinander verglichen?',
          ] })] },
      { id: 'u5-2', art: 'fragen', titel: 'p, Intervall, B und Exp(B) deuten', fragen: D.FRAGEN_WIEDERHOLUNG['u5-2'],
        text: 'Drei Fragen zu den Zahlen, die in fast jeder Ausgabe stehen: Was sagt p, was ein Konfidenzintervall, was B und was Exp(B)?',
        mehr: [denk('Wie gehe ich vor?', { grund: 'kw-zahlen',
          kurz: 'Hier treffen der Chi-Quadrat-Test (Sitzung 5), der t-Test und das Konfidenzintervall (Sitzung 7), die lineare (Sitzung 9) und die logistische Regression zusammen.',
          denken: [
            'Beim p: In welcher Welt hast du in Sitzung 5 gezählt?',
            'Beim Intervall: Beschreibt es, wo die Befragten liegen, oder wie genau B geschätzt ist?',
            'Bei B und Exp(B): Rechnet das Modell je Einheit plus oder mal?',
          ] })] },
      { id: 'u5-3', art: 'fragen', titel: 'Wer steckt drin, in welche Richtung, und was folgt?', fragen: D.FRAGEN_WIEDERHOLUNG['u5-3'],
        text: 'Zum Schluss drei Fragen, die durch alle Sitzungen laufen: wer in einer Zahl mitzählt, was eine vergessene Polung anrichtet und was ein Modell über Ursachen sagt.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'kw-drin',
          kurz: 'Hier kommen Sitzung 1 (fehlende Werte), Sitzung 5 und 6 (Umpolen, Zusammenhang und Ursache), Sitzung 7 (Korrelationsmatrix), Sitzung 8 (Index) und Sitzung 10 (Modelle mit mehreren Prädiktoren) zusammen.',
          denken: [
            'Wer zählt mit, wenn zwei Variablen gebraucht werden, und wer, wenn vier?',
            'Was heißt bei jeder Aussage ein hoher Wert, und was passiert, wenn man Gegenteiliges mittelt?',
            'Was zeigt ein Modell, und was müsste man wissen, um von einer Ursache zu sprechen?',
          ] })] },
    ] },
];

/* ---------- Weiter, wenn du magst ---------- */
const FREI = {
  a1: [
    { stufe: 'Abwandeln', text: 'Rechne die Chance für alle vier Stufen aus. Wie wächst sie von Stufe zu Stufe?', tipp: 'Wie in Schritt 3: je Zeile der Kreuztabelle Prozent „würde wählen“ geteilt durch Prozent „würde nicht wählen“. Teil dann jede Chance durch die davor.' },
    { stufe: 'Erweitern', text: 'Was sagt eine Gerade (lineare Regression aus Sitzung 9) für die vier Stufen voraus?', tipp: 'Nimm die Vorlage aus Schritt 2 und ersetze <code>crosstab(…)</code> durch <code>linear_regression(waehlen ~ pflicht, weights = wghtpew) %&gt;% summary()</code>. Rechne dann die Vorhersage für die oberste Stufe, Konstante plus B mal Stufe: Wie nah kommt sie an 1?' },
    { stufe: 'Eigene Frage', text: 'Hängt die Wahlabsicht auch mit dem politischen Interesse zusammen? Steigen die Anteile gleichmäßig?', tipp: 'Bilde in <code>mutate()</code> zusätzlich <code>interesse = rec(pa02a, rules = "rev")</code> und nimm <code>crosstab(interesse, waehlen, percentages = "row", weights = wghtpew)</code>.' },
  ],
  a2: [
    { stufe: 'Abwandeln', text: 'Bleibt Exp(B) des Pflichtgefühls, wenn auch das Alter im Modell ist?', tipp: 'Schreib in der Vorlage aus Schritt 2 <code>waehlen ~ pflicht + interesse + age</code>. Vergleich Exp(B) von <code>pflicht</code> mit deinem Modell und achte auf N.' },
    { stufe: 'Erweitern', text: 'Was ändert die Gewichtung am Ergebnis?', tipp: 'Lass <code>, weights = wghtpew</code> weg und vergleich Exp(B) des Pflichtgefühls mit dem gewichteten Modell.' },
    { stufe: 'Eigene Frage', text: 'Welche andere Einstellung könnte mit der Wahlabsicht zusammenhängen?', tipp: 'Tipp im Journal ein paar Buchstaben eines Stichworts und drück <kbd>Tab</kbd>: Die Vorschläge zeigen Variablen mit ihrer Frage. Höhere Werte sollten „mehr“ heißen, sonst polst du mit <code>rules = "rev"</code> um.' },
  ],
  a3: [
    { stufe: 'Abwandeln', text: 'Wie sieht die S-Kurve des Pflichtgefühls aus, wenn das Interesse sehr stark ist? Vergleich mit dem mittleren Interesse aus Aufgabe 2, Schritt 4.', tipp: 'In <code>tibble()</code>: <code>pflicht = c(1, 2, 3, 4)</code> und <code>interesse = c(5, 5, 5, 5)</code>. Zwischen welchen Stufen ist der Sprung am größten?' },
    { stufe: 'Erweitern', text: 'Rechne Person B auch von Hand und vergleich mit predict().', tipp: 'In der Vorlage aus Schritt 2 setzt du 3 und 4 ein. Die Wahrscheinlichkeit sollte nahe an der dritten Zahl aus <code>predict()</code> liegen; kleine Abweichungen kommen vom Runden.' },
    { stufe: 'Eigene Frage', text: 'Bau dir eine eigene Beispielperson, etwa mit deinen eigenen Antworten.', tipp: 'Eine fünfte Person in <code>tibble()</code>: je eine Zahl mehr in beiden <code>c()</code>. Jede Spalte braucht gleich viele Werte.' },
  ],
  a4: [
    { stufe: 'Abwandeln', text: 'Wie gut ist ein Modell nur mit dem Interesse?', tipp: 'Lass das Pflichtgefühl weg und vergleich in der Kopfzeile Nagelkerke R2, chi2 und Accuracy mit deinem Modell. Achte auf N: Ohne das Pflichtgefühl stecken mehr Befragte im Modell.' },
    { stufe: 'Erweitern', text: 'Wie oft läge die Regel „alle wollen nicht wählen“ richtig?', tipp: 'Mit der Vorlage aus Schritt 3: oben die beiden Zellen der Zeile „würde nicht wählen“.' },
    { stufe: 'Eigene Frage', text: 'Welches Merkmal könnte helfen, die zu erkennen, die nicht wählen wollen?', tipp: 'Nimm es mit <code>+</code> ins Modell und schau in der Classification Table auf die Zeile „würde nicht wählen“, Spalte % Correct.' },
  ],
  u3: [
    { stufe: 'Abwandeln', text: 'Rechne die Prozentpunkte für alle drei Schritte aus. Wo kommt am meisten dazu?', tipp: 'Wie in Schritt 3, je zwei benachbarte Zeilen der Kreuztabelle, die größere Zahl zuerst.' },
  ],
  u4: [
    { stufe: 'Abwandeln', text: 'Rechne auch Exp(B) des Pflichtgefühls in Prozent um. Warum ist die Zahl so groß?', tipp: 'Wie in Schritt 2 mit Exp(B) von <code>pflicht</code>. Ein Faktor von 3 hieße 200 % mehr Chance, nicht 200 Prozentpunkte.' },
  ],
};

return { TASKS, FREI };
};
