/* Kapitel 4 „Daten sehen“: Aufgaben, Zusatzinfos und eigene Schrittarten für die Lernpfad-Engine.
   Kursplan (26.11.2026, docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md §3.6; Regeln docs/entwicklung/arbeitsregeln/regeln.md):
   Kern im Reiter „Aufgaben“ (höchstens 45 Minuten, Zeiten in sitzung04.md, Abschnitt „Kursplan“):
     Aufgabe 1 (a1)  Wie beurteilen die Befragten ihre Gesundheit? Warum Grafiken (Einstieg), Balkendiagramm, fehlende Werte und n,
                     seit 29.11.2026 Zum Anfassen „Eine Grafik Schicht für Schicht“ (a1-z: Zuordnung, Geometrie, coord_flip; Grammar of Graphics).
                     Der Schritt „Deuten: Wo beginnt die Achse?“ (a1-4, Id bleibt) steht seitdem in Übung 5.
     Aufgabe 2 (a4)  Papier, online oder Interview? Zum Anfassen „Box und Band“ (Median, Quartile und Box, Mittelwert, das Band von
                     einer Standardabweichung, Box oder Band an einer schiefen Verteilung), dann SD je Erhebungsweg in R (a4-s, neu),
                     seit 27.11.2026 mit zwei fertigen Bildern (a4h_lp, a4v_lp: Histogramm, Violine).
   Übungsaufgaben (uebung: true, freiwillig; kein Kern baut auf ihnen auf):
     Übung 1 (a2)  Welche Frage steckt hinter welcher Form? (bisher Aufgabe 2)
     Übung 2 (a3)  Wie lange dauert der Fragebogen? Histogramm und Klassenbreite (bisher Aufgabe 3; das Element jetzt mit Aufgaben)
     Übung 3 (u3)  Hineinzoomen oder abschneiden? Boxplots, Filter und der Bericht (bisher Aufgabe 4, Schritte a4-1 bis a4-5)
     Übung 4 (u4)  Zwei von drei, 95 von 100: die Normalverteilung (neu, Plan §3.6)
     Übung 5 (u5)  Wer steckt im Balken ganz rechts? (Aufgaben-Abgleich 28.11.2026: die Frage a1b und der Titel aus dem alten Schritt a1-2;
                   am Ende, damit Übung 1 bis 4 ihre Nummern behalten; seit 29.11.2026 mit der Achse a1-4 aus Aufgabe 1)
   Schritt-, Fragen- und Festlegungs-Ids bleiben; neu sind a1-z, a4-s, a4-q, u4-z und die Aufgaben-Ids u3, u4. Die Kernfragen stehen in
   KERN_FRAGEN (content.ts); a1b steht in Übung 5 (UEBUNG_FRAGEN), a4a hat im Lernpfad einen eigenen Hinweis (QUESTIONS_LERNPFAD).
   Wird nach daten.js geladen; die Engine ruft window.KAPITEL(hilfen) einmal auf. */
'use strict';
window.KAPITEL = ({ D, T, esc, bild, warum, probier, denk }) => {
const $ = (s, el = document) => el.querySelector(s);

// Die Texte in content.ts zählen die Schritte von Aufgabe 3 der Atlas-Seite ohne „Erst festlegen“ und ohne „Zum Anfassen“; auf der Seite
// (jetzt Übung 2) ist Festlegen Schritt 1 und „Zum Anfassen“ Schritt 2. Darum rücken die Nummern dort um zwei nach.
const plus = t => String(t).replace(/Schritt (\d)/g, (_, n) => 'Schritt ' + (+n + 2));
if (Array.isArray(D.HINTS?.a3)) D.HINTS.a3 = D.HINTS.a3.map(plus);
for (const q of D.QUESTIONS?.a3 || []) if (q.help) q.help = plus(q.help);
// Hilfe in drei Stufen für den neuen Kern von Aufgabe 2 und die Übungen 3 und 4 (Nummern schon wie auf dieser Seite).
Object.assign(D.HINTS, D.HINTS_LERNPFAD);
const KERN_A1 = D.QUESTIONS.a1.filter(q => D.KERN_FRAGEN.a1.includes(q.id));
// Übung 5 (Aufgaben-Abgleich 28.11.2026): die Vorlage mit beiden Lücken, Titel und n, wie im alten Schritt a1-2; vor dem Ersetzen gemerkt.
const A1N_BEIDE = T.a1n.code;
// Aufgabe 1 (Kursplan, Nachbesserung): Der Titel ist vorgegeben, nur n bleibt eine Lücke; die Frage a1a steht jetzt im Ergebnis-Schritt.
T.a1n.code = T.a1n.code.replace('⟦Titel⟧', 'Wie beurteilen die Befragten ihre Gesundheit?');
// Stufe 3 nennt nicht mehr die 37 im NA-Balken: Das ist die Antwort von a1b in Übung 5 (fallstricke 14, Hilfe nur mit Antworten der eigenen Aufgabe).
if (Array.isArray(D.HINTS.a1)) D.HINTS.a1[2] = D.HINTS.a1[2].replace('In der zweiten Vorlage ersetzt du den Titel durch `"Gesundheitszustand"` und n durch `5.209`.', 'In der zweiten Vorlage trägst du bei n `5.209` ein.')
  .replace('Im NA-Balken stecken 37 Personen, übrig bleiben 5.209.', 'Übrig bleiben 5.209.');
const UEB_A4 = D.QUESTIONS.a4.filter(q => q.id !== 'a4a');
// Endprüfung (27.11.2026, fallstricke 14): Die Rückmeldung zu a4d nennt nicht die Antwort von a4c (306), die im selben Block steht. Nur im Lernpfad.
for (const q of UEB_A4) if (q.id === 'a4d') q.right = q.right.replace('Der Filter wirft 306 Papierbögen hinaus, aber nur 14 Interviews.', 'Der Filter wirft viele Papierbögen hinaus, aber kaum Interviews.');
// Funktionen im Kern (27.11.2026, .superpowers/sdd/funktionen/auftrag.md): zwei fertige Grafik-Vorlagen in Aufgabe 2, Schritt 3 (a4-s),
// nur im Lernpfad. Beide zeigen nur Fälle bis 180 Minuten; keine Kennzahl wird aus dem Ausschnitt gerechnet (das Thema von Übung 3).
D.TEMPLATES.a4h_lp = { title: 'Bild 1: die Dauer je Erhebungsweg als Histogramm', code: '# Dauer je Erhebungsweg als Histogramm, nur Fälle bis 180 Minuten\nallbus %>%\n  filter(xt10 <= 180) %>%\n  to_label(mode) %>%\n  ggplot(aes(x = xt10)) +\n  geom_histogram(binwidth = 5, boundary = 0) +\n  geom_vline(xintercept = 60) +\n  facet_wrap(~ mode, ncol = 1)' };
// Übung 5: die Häufigkeiten mit den Gründen für fehlende Werte, und die Vorlage aus Aufgabe 1 mit eigenem Titel.
D.TEMPLATES.u5f_lp = { title: 'Vorlage 1: Wer steckt im Balken ganz rechts?', code: '# Häufigkeiten der Gesundheit, mit den Gründen für fehlende Werte\nallbus %>%\n  frequency(hs01)' };
D.TEMPLATES.u5t_lp = { title: 'Vorlage 2: Titel und n selbst eintragen', code: A1N_BEIDE };
// Der Stamm von a1b nennt auf der Atlas-Seite den „NA-Balken“, die Antwort von a1a im Kern (fallstricke 11): im Lernpfad ohne „NA“.
const UEB_A1 = D.QUESTIONS.a1.filter(q => D.UEBUNG_FRAGEN.u5.includes(q.id))
  .map(q => ({ ...q, label: 'Wie viele Personen stecken im Balken ganz rechts der ersten Grafik aus Aufgabe 1?', short: 'Personen im Balken ganz rechts' }));
D.TEMPLATES.a4v_lp = { title: 'Bild 2: dieselben Fälle als Violinen', code: '# Dieselben Fälle als Violinen, quer gelegt\nallbus %>%\n  filter(xt10 <= 180) %>%\n  to_label(mode) %>%\n  ggplot(aes(x = mode, y = xt10)) +\n  geom_violin() +\n  geom_point(alpha = 0.05) +\n  coord_flip() +\n  labs(x = "Erhebungsweg")' };
// Barrierefreiheit Stufe 2a (28.11.2026): neutrale Bildbeschreibung je Vorlage mit Grafik, „Was steht wo“ (Achsen, Felder, Farben, Linien).
// Die Engine zeigt sie unter der Grafik im Journal in „Grafik als Tabelle“, über den Vorlagen-Schlüssel des Blocks. Lösungsschutz:
// kein Befund, nach dem eine Frage oder ein Arbeitsauftrag fragt; die Zahlen dazu stehen in der Tabelle, die R zur Laufzeit bildet.
D.BILDTEXTE = {
  schichten: 'Balkendiagramm der Lebenszufriedenheit. Waagrecht stehen die Antworten 0 bis 10, senkrecht die Anzahl der Personen (count). Je Antwort ein dunkelgrauer Balken; seine Höhe zählt die Personen. Oben steht der Titel, unten rechts die Bildunterschrift.',
  a1v: 'Balkendiagramm der Gesundheit. Waagrecht stehen die Antworten als Wörter (to_label() tauscht die Codes gegen ihre Wertelabels), senkrecht die Anzahl der Personen (count). Je Antwort ein dunkelgrauer Balken, alle gleich breit; seine Höhe zählt die Personen.',
  a1n: 'Balkendiagramm der Gesundheit, gezeichnet nach drop_na(hs01). Oben steht der Titel, unten rechts die Bildunterschrift mit n. Waagrecht stehen die Antworten als Wörter, senkrecht die Anzahl der Personen (count), je Antwort ein dunkelgrauer Balken.',
  u5t_lp: 'Balkendiagramm der Gesundheit, gezeichnet nach drop_na(hs01). Oben steht der Titel, unten rechts die Bildunterschrift, beide so, wie du sie einträgst. Waagrecht stehen die Antworten als Wörter, senkrecht die Anzahl der Personen (count), je Antwort ein dunkelgrauer Balken.',
  a2: 'Balkendiagramm der Variable, die du einsetzt. Waagrecht stehen ihre Codes, senkrecht die Anzahl der Personen (count). Je Code ein dunkelgrauer Balken; seine Höhe zählt die Personen.',
  a3o: 'Histogramm der Bearbeitungsdauer, ohne weitere Angaben. Waagrecht steht die Dauer in Minuten, senkrecht die Anzahl der Fälle (count). Jede dunkelgraue Säule zählt die Fälle einer Klasse; ohne Angabe bildet ggplot 30 gleich breite Klassen.',
  a3m: 'Histogramm der Bearbeitungsdauer, nur Fälle bis 180 Minuten. Waagrecht steht die Dauer in Minuten, senkrecht die Anzahl der Fälle (count). Jede dunkelgraue Säule zählt die Fälle einer Klasse. binwidth legt fest, wie viele Minuten eine Klasse breit ist; boundary = 0 lässt die Klassen bei 0 beginnen.',
  a4: 'Ein Boxplot je Erhebungsweg, nebeneinander. Waagrecht stehen die Erhebungswege, senkrecht die Bearbeitungsdauer in Minuten. Die Box reicht vom unteren bis zum oberen Quartil, der Strich in der Box ist der Median, die Whisker reichen bis zum letzten Wert innerhalb von anderthalb Boxlängen; einzelne Punkte dahinter sind Ausreißer. coord_cartesian() zeigt nur den Ausschnitt von 0 bis 180 Minuten: Was darüber liegt, ist im Bild abgeschnitten, zählt beim Rechnen aber mit.',
  a4f: 'Ein Boxplot je Erhebungsweg, nebeneinander, gerechnet nur aus den Fällen bis 180 Minuten (filter()). Waagrecht stehen die Erhebungswege, senkrecht die Bearbeitungsdauer in Minuten. Box, Strich, Whisker und Punkte bedeuten dasselbe wie in der Grafik zum Hineinzoomen.',
  frei_a2: 'Balkendiagramm des Vertrauens in den Bundestag. Waagrecht stehen die Codes 1 bis 7, senkrecht die Anzahl der Personen (count), je Code ein dunkelgrauer Balken.',
  frei_a4: 'Ein Boxplot je Erhebungsweg, nebeneinander. Waagrecht stehen die Erhebungswege, senkrecht das Alter in Jahren. Die Box reicht vom unteren bis zum oberen Quartil, der Strich in der Box ist der Median, die Whisker reichen bis zum letzten Wert innerhalb von anderthalb Boxlängen; einzelne Punkte dahinter sind Ausreißer.',
  a4h_lp: 'Drei Histogramme untereinander, eins je Erhebungsweg (facet_wrap(), ein Feld je Weg, der Name steht über dem Feld). Alle drei haben dieselbe waagrechte Achse: die Dauer in Minuten bis 180, in Klassen von 5 Minuten. Senkrecht steht die Anzahl der Fälle (count). Eine senkrechte schwarze Linie markiert in jedem Feld 60 Minuten.',
  a4v_lp: 'Je Erhebungsweg eine Violine, quer gelegt (coord_flip()): Senkrecht stehen die Erhebungswege, waagrecht die Dauer in Minuten bis 180. Wo eine Violine breit ist, liegen viele Fälle, wo sie schmal ist, wenige. Darüber liegen alle Fälle als sehr blasse Punkte (alpha = 0.05); wo viele übereinander liegen, wird es dunkler.',
};

/* ---------- Zusatzinfos (öffnen sich in der Leiste rechts) ---------- */
const BILD = {
  toLabel: '<code>to_label(hs01)</code> tauscht jeden Code gegen sein Wertelabel: Aus 2 wird GUT. Ein fehlender Wert bleibt leer; sein Wertelabel KEINE ANGABE fällt ab. <code>geom_bar()</code> stapelt gleiche Wörter zu Balken und gibt auch den fehlenden Werten einen eigenen Balken. <span>Im Bild ist jeder Wert ein Stein; das Beispiel hat sechs Befragte.</span>',
  dropNa: '<code>drop_na(hs01)</code> schaut nur in die Variable <code>hs01</code>: Wer dort einen fehlenden Wert hat, fällt mit der ganzen Zeile weg (grau). Wer nur bei einer anderen Variable nichts angegeben hat, hier beim Alter, bleibt. Von 5.246 Fällen bleiben 5.209. R schreibt Tausender mit Komma: 5,246 heißt 5.246. <span>Im Bild ist jeder Wert ein Stein; das Beispiel hat fünf Befragte, die Fallzahlen stammen aus dem ALLBUS 2023.</span>',
  kette: 'Bis <code>ggplot()</code> reicht die Pipe <code>%&gt;%</code> den Datensatz jeweils ins erste Feld der nächsten Funktion. <code>ggplot(aes(x = hs01))</code> legt eine leere Fläche mit Achsen an, im Bild eine Leinwand. <code>+ geom_bar()</code> legt die Balken als erste Schicht darauf. <code>labs()</code> ist eine weitere Schicht und kommt ebenfalls mit <code>+</code> dazu. <span>Balkenhöhen: ALLBUS 2023, ungewichtet, n = 5.209.</span>',
  filter180: '<code>filter()</code> prüft jeden Fall: <code>xt10 &lt;= 180</code> ergibt TRUE, FALSE oder bei fehlender Dauer NA. Nur Fälle mit TRUE bleiben. Darum fallen zwei Gruppen weg: 497 Fälle über 180 Minuten und die 220 ohne Dauer. <span>Im Bild ist jeder Wert ein Stein; das Beispiel hat sechs Befragte, die Zahlen daneben stammen aus dem ALLBUS 2023.</span>',
  binwidth: '<code>binwidth</code> legt fest, wie breit jede Klasse ist; lässt du es weg, bildet ggplot 30 Klassen. Dieselben sieben Fälle ergeben im Histogramm mit Klassen von 5 Minuten fünf niedrige Säulen, mit Klassen von 30 Minuten zwei hohe. <code>boundary = 0</code> lässt die Klassen bei 0, 5, 10 … beginnen. <span>Im Bild ist jede Klasse eine Kiste und jeder Wert ein Stein; das Beispiel hat sieben Befragte.</span>',
  zoomFilter: 'Die Linie in der Box ist der Median: der mittlere Wert, wenn man die Fälle nach Dauer sortiert. Beim Hineinzoomen rechnen alle Fälle mit, auch die, die über 180 aus dem Bild ragen. Beim Abschneiden fallen die Fälle über 180 Minuten weg, bevor gerechnet wird, und ein anderer Wert steht in der Mitte. <span>Im Bild ist jeder Wert ein Stein; das Beispiel hat sieben Papierbögen.</span>',
};

/* ---------- Aufgaben ---------- */
const TASKS = [
  { id: 'a1', n: 1, titel: 'Wie beurteilen die Befragten ihre Gesundheit?', pflicht: true, grund: 'g1',
    frage: 'Wie beurteilen die Befragten ihre Gesundheit?',
    ziel: 'du hast die ⟪Verteilung⟫ der Gesundheit in einem ⟪Balkendiagramm⟫ gelesen und selbst eine Grafik Schicht für Schicht gebaut. Du kannst sagen, welche Einschätzung am häufigsten ist, wer in der Grafik mitzählt und aus welchen Bausteinen eine Grafik besteht.',
    // Einstieg (29.11.2026, Wunsch des Dozenten, Wortlaut des Controllers): warum Grafiken, und die Grammar of Graphics.
    info: '<p><b>Warum zeichnen wir überhaupt?</b> Statistik verdichtet: Aus Tausenden einzelner Antworten werden wenige Zahlen, damit du auf ihrer Grundlage gut begründet entscheiden kannst. Eine Grafik geht noch einen Schritt weiter. Sie gießt diese Zahlen in eine Form, die du auf einen Blick erfasst. Für die meisten von uns ist das Sehen die breitbandigste Verbindung ins Gehirn: Höhen, Lagen und Muster nimmt das Auge gleichzeitig auf, eine Tabelle dagegen liest du Zeile für Zeile. Darum verschafft eine gute Grafik in Sekunden einen Überblick über die Datenlage, für den du in einer Tabelle Minuten brauchst.</p>'
      + '<p>Gebaut wird eine Grafik nicht als fertiges Bild, sondern nach einer Grammatik, der ⟪Grammar of Graphics⟫. Kurz gesagt: Jede Grafik ist ein Satz aus denselben Bausteinen. Dazu gehören die Daten, eine ⟪Zuordnung|aesthetic⟫, welche Variable wohin kommt, und eine ⟪Geometrie|geometrie⟫, die Form, in der gezeichnet wird. Wer einen Baustein austauscht, bekommt aus denselben Daten eine neue Grafik. Das R-Paket ggplot2 trägt die Idee im Namen („gg“).</p>',
    infoMehr: [warum('Ohne Bild, und wo Grafiken täuschen', 'Dieselbe Verdichtung leisten „Grafik als Tabelle“ unter jeder Grafik im Journal und die Textfassungen der Bilder. Und eine Grafik kann auch täuschen, ohne dass eine Zahl falsch ist, etwa wenn ihre y-Achse nicht bei 0 beginnt. Das schaust du dir in Übung 5 an.', 'k1-warum')],
    schritte: [
      { id: 'a1-p', art: 'festlegen', titel: 'Erst festlegen', pred: 'a1',
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k1-verteilung',
          kurz: 'Du sagst vorher, welche Antwort du am häufigsten erwartest. Es zählt nicht, ob du richtig liegst: Deine Festlegung ist der Vergleichspunkt, an dem du später merkst, ob dich das Ergebnis überrascht.',
          denken: [
            'Wer wurde gefragt? Im ALLBUS sind es Erwachsene aller Altersgruppen, nicht nur junge Menschen.',
            'Stell dir vor, wie die meisten dieser Menschen ihre Gesundheit beschreiben würden: eher in der Mitte der Skala oder eher an einem Ende?',
            'Wähl eine Antwort. Ob sie stimmt, siehst du in Schritt 5.',
          ],
          verwechslung: 'Der häufigste ⟪Wert⟫ heißt ⟪Modus⟫; in der Grafik ist er der höchste Balken.' })] },
      { id: 'a1-1', art: 'code', titel: 'Wie verteilen sich die Antworten?', wk: ['a1v'], neu: true,
        text: 'Die fertige Vorlage zeichnet die ⟪Verteilung⟫ der Gesundheit als ⟪Balkendiagramm⟫: ein Balken je Antwort, seine Länge zählt die Personen. Führ sie im Journal aus und schau dir die Form an: Wo steht der höchste Balken, wie hoch sind die übrigen? <code>to_label()</code> sorgt dafür, dass Wörter statt ⟪Codes⟫ unter den Balken stehen. Dieselben Zahlen stehen auch in der Tabelle von <code>frequency(hs01)</code> (Sitzung 3). Wo siehst du schneller, welche Antwort am häufigsten ist?',
        mehr: [denk('Was zeigt die Grafik?', { grund: 'k1-stapel',
          kurz: 'Ein Balkendiagramm zeigt, wie viele Personen jede Antwort gegeben haben: die ⟪absolute Häufigkeit⟫. Jede Zahl wird ein Balken. <code>geom_bar()</code> zählt, <code>to_label()</code> sorgt dafür, dass unter den Balken die ⟪Wertelabels⟫ stehen, also Wörter statt Codes.',
          denken: [
            'Schau zuerst auf die x-Achse: Welche ⟪Variable⟫ ist es, und in welcher Reihenfolge stehen die Antworten?',
            'Was zählt die y-Achse: Personen oder Prozent?',
            'Geh die Balken von links nach rechts durch: Wo ist die Verteilung hoch, wo niedrig?',
            'Schau unter jeden Balken: Steht dort eine Antwort auf die Frage?',
          ],
          verwechslung: 'Die y-Achse von <code>geom_bar()</code> zeigt Anzahlen (<code>count</code>), keine Prozent.' }),
          warum('Lieber in RStudio?', 'Dann führst du dort vorher den Startblock aus (Pakete laden, ALLBUS einlesen). Danach kopierst du die Vorlage mit <b>Kopieren</b> in dein ⟪Skript⟫.<pre>' + esc(T.start.code) + '</pre>', 'r1')] },
      { id: 'a1-2', art: 'code', titel: 'Wer zählt mit? Fehlende Werte und n', wk: ['a1n'],
        text: 'Die Frage lautet, wie die Befragten ihre Gesundheit beurteilen. Dafür zählt nur, wer eine ⟪gültige Antwort⟫ gegeben hat. Wer keine gültige Antwort hat, ist ein ⟪fehlender Wert|fehlende-werte⟫. Die zweite Vorlage lässt diese Personen mit <code>drop_na(hs01)</code> weg, bevor gezeichnet wird, und schreibt in die Bildunterschrift, wie viele übrig bleiben. Fülle die markierte Stelle: n.',
        mehr: [denk('Wer gehört in die Grafik?', { grund: 'k1-na',
          kurz: 'Personen ohne gültige Antwort sind fehlende Werte. Für die Frage zählen sie nicht mit. <code>drop_na(hs01)</code> lässt sie weg, bevor gezeichnet wird; was übrig bleibt, ist die ⟪Fallzahl⟫ <code>n</code>.',
          denken: [
            'Schau in deine erste Grafik auf den Balken ganz rechts: Wer steckt darin?',
            'Frag dich: Gehören diese Personen zur Frage „Wie beurteilen die Befragten ihre Gesundheit?“?',
            'Achte auf die Reihenfolge in der Vorlage: Erst aussortieren (<code>drop_na()</code>), dann zeichnen (<code>ggplot()</code>).',
            'Für die gelbe Stelle: Wie viele Personen bleiben nach <code>drop_na()</code> übrig? Die Zahl findest du mit <code>frequency(hs01)</code> in der Zeile „Total valid“. Den Titel gibt die Vorlage schon vor.',
            '„⟪ungewichtet|gewichte⟫“ steht schon in der Vorlage: Jede Person zählt gleich viel. Gewichte lernst du in Sitzung 6 kennen.',
          ],
          bild: 'TurmZumStapel', bildtext: 'Klick dich durch die fünf Schritte: von der Variable (im Bild ein Turm) über die Stapel bis zu n. Das Beispiel hat zwölf Befragte; deine Grafik macht dasselbe mit allen.',
          verwechslung: '<code>drop_na(hs01)</code> entfernt nicht alle ⟪Fälle|fall⟫, die irgendwo einen fehlenden Wert haben, sondern nur die, denen bei <code>hs01</code> die Antwort fehlt.',
          zusatz: 'Überlappen sich in RStudio die Beschriftungen, zieh das Plots-Fenster breiter.' }),
          bild('toLabel', 'Bild: Was to_label() tut'),
          warum('Werkzeug: Pipe und Plus', 'Dein fertiger Code hat zwei Teile. Bis <code>ggplot()</code> arbeitest du mit dem ⟪Datensatz⟫: Die ⟪Pipe⟫ <code>%&gt;%</code> reicht ihn weiter („und dann“), <code>to_label()</code> übersetzt, <code>drop_na()</code> sortiert aus. Ab <code>ggplot()</code> arbeitest du an einem Bild: <code>+</code> legt eine Schicht auf, einen ⟪Layer⟫, erst die Balken, dann die Beschriftung mit <code>labs()</code>. Häufige Verwechslung: <code>%&gt;%</code> statt <code>+</code> nach <code>ggplot()</code>. R meldet dann „`mapping` must be created by `aes()`“.', 'k1-kette'),
          probier('Wie viele fehlen?', 'Die Zeile „Total missing“ zählt, wer keine gültige Antwort hat, „Total valid“ ist dein n.', 'allbus %>%\n  frequency(hs01)', 'a1')] },
      { id: 'a1-z', art: 'bild', titel: 'Zum Anfassen: eine Grafik Schicht für Schicht', baustein: 'AnfassenSchichten', haken: 'Alle Teile erledigt',
        text: 'Deine zwei Grafiken hat R aus Bausteinen gebaut, Zeile für Zeile. Hier baust du selbst eine, an der Lebenszufriedenheit (0 bis 10): Mit jeder Zeile kommt eine Schicht auf die Leinwand. Zum Schluss legst du die Balken quer und siehst, aus welchen Bausteinen die Grafik besteht. Jeder Teil ist eine kleine Aufgabe mit <b>Prüfen</b>; danach geht es mit <b>Weiter</b> voran.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'r2',
          kurz: 'Eine Grafik entsteht in R Schicht für Schicht. Jede Code-Zeile ist ein Baustein, und jeder Baustein hat eine Aufgabe. In jedem Teil wählst du die Zeile, die genau das tut, was der Auftrag verlangt.',
          denken: [
            '<b>Die unterste Schicht:</b> Was braucht eine Grafik, bevor etwas gezeichnet werden kann? Und woher weiß R, welche Variable auf welche Achse kommt?',
            '<b>Die Form:</b> Ab welcher Zeile arbeitest du an einem Bild statt am Datensatz? Schau in deinen Code aus Schritt 3.',
            '<b>Quer legen:</b> Was soll sich ändern: die Daten, die Form der Balken, die Zahl der Felder oder nur die Lage der Achsen?',
          ],
          verwechslung: 'Eine neue Schicht macht keine neue Grafik. Jede Zeile mit <code>+</code> ändert dasselbe Bild, und wer einen Baustein tauscht, behält alle anderen.' })] },
      { id: 'a1-5', art: 'fragen', titel: 'Ergebnis festhalten', fragen: KERN_A1,
        mehr: [denk('Wo lese ich das ab?', { grund: 'k1-ergebnis',
          kurz: 'Jede der drei Fragen hat einen festen Ort, an dem du die Antwort ablesen kannst: deine Grafiken oder die Tabelle von <code>frequency(hs01)</code>.',
          denken: [
            '<b>Balken ganz rechts:</b> Lies in deiner ersten Grafik aus Schritt 2 das Wort unter dem letzten Balken. R schreibt die Wertelabels in Großbuchstaben.',
            '<b>n für die Bildunterschrift:</b> Führ <code>allbus %&gt;% frequency(hs01)</code> aus und such die Zeile „Total valid“.',
            '<b>Häufigste Antwort:</b> Such in der fertigen Grafik den höchsten Balken, den ⟪Modus⟫, und lies das Wort darunter. Vergleich es mit deiner Festlegung aus Schritt 1.',
          ],
          verwechslung: 'R schreibt Tausender mit Komma: 5,246 heißt 5.246.' })] },
    ],
    probier: { idee: 'Wie schätzen Menschen ab 65 ihre Gesundheit ein?', code: T.frei_a1.code },
    ohneGrafik: '<code>allbus %&gt;% frequency(hs01)</code> zeigt dieselben Zahlen als Tabelle. Der Schritt zum Anfassen beschreibt jede Schicht der Grafik als Text und hat „Werte als Tabelle“.' },

  { id: 'a4', n: 2, titel: 'Papier, online oder Interview?', pflicht: true, grund: 'g4',
    frage: 'Wie lange dauert das Ausfüllen bei den drei Erhebungswegen, und wie stark streut die Dauer?',
    ziel: 'du hast Median, ⟪Quartile|quartil⟫ und Box, den ⟪Mittelwert⟫ und das Band einer ⟪Standardabweichung⟫ selbst eingezeichnet. Du kannst je Erhebungsweg sagen, wo die Dauer in der Mitte liegt und wie stark sie streut, und welche Zahl die Streuung hier ehrlicher beschreibt.',
    info: 'Der ALLBUS 2023 nutzte drei ⟪Erhebungswege⟫ (<code>mode</code>): <b>CAPI</b> Interview mit Laptop, <b>CAWI</b> online, <b>MAIL</b> Papier per Post. Wie lange jemand für den Fragebogen gebraucht hat, steht in Minuten in <code>xt10</code>.',
    schritte: [
      { id: 'a4-p', art: 'festlegen', titel: 'Erst festlegen', pred: 'a4',
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k4-wege',
          kurz: 'Du legst fest, bei welchem der drei Erhebungswege das Ausfüllen wohl am längsten dauert: <b>CAPI</b> (Interview mit Laptop), <b>CAWI</b> (online) oder <b>MAIL</b> (Papier per Post). Es zählt nicht, ob du richtig liegst; deine Festlegung ist der Vergleichspunkt für später.',
          denken: [
            'Im Interview führt jemand durch den Fragebogen. Was bedeutet das für das Tempo?',
            'Online und auf Papier füllt man allein aus und kann unterbrechen. Was macht das mit der Dauer?',
            'Wähl einen Erhebungsweg. Ob er passt, siehst du in Schritt 3.',
          ],
          verwechslung: '„Am längsten“ meint hier die typische Dauer bei einem Erhebungsweg, den <b>Median</b>, nicht den einen Fragebogen, der am längsten herumlag.' })] },
      { id: 'a4-z', art: 'bild', titel: 'Zum Anfassen: Box und Band', baustein: 'AnfassenBoxplot', haken: 'Alle Teile erledigt',
        text: 'Bevor du die Dauer je Erhebungsweg liest, baust du am Alter der Befragten selbst auf, wie man Mitte und ⟪Streuung⟫ zeigt: Median und Quartile ergeben die Box, um den Mittelwert ziehst du ein Band. Zum Schluss prüfst du an einer schiefen Verteilung, wann Box und Band etwas anderes sagen. Jeder Teil ist eine kleine Aufgabe mit <b>Prüfen</b>; danach geht es mit <b>Weiter</b> voran.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k4-lineal',
          kurz: 'Mitte und Streuung kann man auf zwei Arten zeigen. Die <b>Box</b> hängt an der Reihenfolge: Median und Quartile teilen die Befragten in Hälften und Viertel. Das <b>Band</b> hängt am Mittelwert und daran, wie weit die Befragten von ihm entfernt liegen. Das Alter verrät nichts über die Erhebungswege.',
          denken: [
            '<b>Median und Quartile:</b> Zähl nicht die Säulen, sondern schätz die Fläche: Wo stehen links und rechts gleich viele?',
            '<b>Mittelwert:</b> Stell dir eine Wippe vor. Wo wären die Säulen im Gleichgewicht?',
            '<b>Band:</b> Der Auftrag nennt die Faustregel. Wie viel muss links und rechts außerhalb bleiben?',
            '<b>Box oder Band:</b> Woran hängt die Box, woran das Band?',
          ],
          verwechslung: 'Ein breiterer Abschnitt im Boxplot heißt nicht „mehr Leute“. In jedem Viertel stehen gleich viele, sie liegen nur weiter auseinander.' })] },
      { id: 'a4-s', art: 'code', titel: 'Mitte und Streuung je Erhebungsweg', wk: ['a4s', 'a4h_lp', 'a4v_lp'], neu: true, bekannt: 'describe() aus Sitzung 3',
        text: 'Jetzt die Dauer des Fragebogens. <code>group_by(mode)</code> teilt die Befragten nach Erhebungsweg, <code>describe()</code> rechnet dann für jede Gruppe eine kleine Tabelle. Führ die erste Vorlage im Journal aus. Neu ist die Spalte <b>SD</b>, die ⟪Standardabweichung⟫: die halbe Breite des Bands aus Schritt 2. <b>IQR</b> ist der ⟪Interquartilsabstand⟫, die Länge der Box. Vergleich je Erhebungsweg erst Median und Mean, dann IQR und SD: Was fällt dir auf? Mittelwert und SD brauchen eine ⟪metrische|metrisch⟫ Variable; die Dauer in Minuten ist eine.'
          + '<br>Die zwei fertigen Bilder darunter zeigen die Form der Dauer, beide nur für Fälle bis 180 Minuten (<code>filter()</code> kennst du aus Sitzung 3; <code>&lt;=</code> heißt höchstens). In Bild 1 zählt <code>geom_histogram()</code> die Fälle in Klassen, gleich breiten Abschnitten von 5 Minuten, und zeichnet je Klasse eine Säule. <code>facet_wrap(~ mode)</code> gibt jedem Erhebungsweg ein eigenes Feld, und <code>geom_vline()</code> zieht in jedes Feld dieselbe Linie bei einer Stunde. In Bild 2 zeichnet <code>geom_violin()</code> die Form als gespiegelte, geglättete Fläche, <code>geom_point()</code> setzt jeden Fragebogen als Punkt darauf, und <code>coord_flip()</code> legt das Bild quer, damit die Minuten wie in Bild 1 von links nach rechts laufen. Wie sieht die Form bei jedem Erhebungsweg aus: ein Gipfel oder mehrere, schmal oder breit? Welcher Weg am längsten dauert, liest du in der Tabelle (Median), nicht in diesen Ausschnitten.',
        mehr: [denk('Wie lese ich die Ausgabe?', { grund: 'k4-sd',
          kurz: 'Die Ausgabe hat drei kleine Tabellen, eine je Erhebungsweg. <b>Mean</b> und <b>SD</b> beschreiben Mitte und Streuung über den Mittelwert und das Band, <b>Median</b> und <b>IQR</b> über die Box. <b>N</b> zählt, wer mitrechnet, <b>Missing</b>, bei wem die Dauer fehlt.',
          denken: [
            'Such die drei Tabellen: Unter „Group:“ steht, welcher Erhebungsweg es ist.',
            'Lies in jeder Tabelle zuerst Median und Mean: Liegen sie nah beieinander oder weit auseinander?',
            'Dann IQR und SD: Welche Zahl ist größer, und um wie viel?',
            'Erinner dich an Teil 5 in Schritt 2: Was reagiert auf wenige sehr hohe Werte?',
            '<b>Bild 1 und 2:</b> Schau bei jedem Erhebungsweg auf die Form: ein Gipfel oder mehrere, schmal oder breit? In beiden Bildern läuft die Dauer von links nach rechts.',
          ],
          verwechslung: 'R schreibt Kommazahlen mit Punkt: 538.738 heißt 538,738 Minuten, nicht gut eine halbe Million.',
          zusatz: 'In den zwei Bildern ändert <code>filter()</code> nur, wer zu sehen ist; aus dem Ausschnitt wird keine Kennzahl gerechnet. Was passiert, wenn man nach dem Filter rechnet, zeigt Übung 3.' }),
          warum('Was macht group_by()?', '<code>group_by(mode)</code> merkt sich, wer zu welchem Erhebungsweg gehört. Die Funktion danach rechnet dann für jede Gruppe getrennt. Ohne <code>group_by()</code> rechnet <code>describe()</code> über alle Befragten zusammen.', 'k4-sd')] },
      { id: 'a4-q', art: 'fragen', titel: 'Ergebnis festhalten', fragen: D.QUESTIONS_LERNPFAD.a4,
        mehr: [denk('Wo lese ich das ab?', { grund: 'k4-ergebnis',
          kurz: 'Alle drei Fragen beziehen sich auf die Ausgabe von Schritt 3: eine auf die Mitte, zwei auf die Streuung.',
          denken: [
            '<b>Median:</b> die Spalte Median in allen drei Tabellen.',
            '<b>SD:</b> die Spalte SD; achte auf die Stellen vor dem Punkt.',
            '<b>IQR gegen SD:</b> Woran hängt die Box, woran das Band? Denk an Teil 5 in Schritt 2.',
          ],
          verwechslung: 'Die Linie in der Box ist der Median, nicht der Mittelwert. Und die SD ist keine Dauer, die jemand gebraucht hat, sondern ein typischer Abstand vom Mittelwert.' })] },
    ],
    plenum: 'IQR und SD nennen nicht denselben Erhebungsweg als den mit der stärksten Streuung. Welche Zahl würdet ihr in einem Bericht nennen, und warum? Bringt dazu euer Ergebnis aus Teil 5 mit.',
    probier: { idee: 'Streut das Alter bei den drei Erhebungswegen verschieden stark?', code: T.frei_a4.code },
    ohneGrafik: 'Die Vorlage in Schritt 3 gibt Mean, Median, SD und IQR für jeden Erhebungsweg als Tabelle. Der Schritt zum Anfassen hat eine Textfassung und „Werte als Tabelle“.' },

  { id: 'a2', n: 3, uebung: true, titel: 'Welche Frage steckt hinter welcher Form?', grund: 'g2',
    frage: 'Welche Frage steckt hinter welcher Form?',
    ziel: 'du hast an der Zahl der Ausprägungen, am Modus und an Häufungen erkannt, welche Frage hinter einer Verteilung steckt, und eine Zuordnung an den Daten geprüft.',
    schritte: [
      { id: 'a2-1', art: 'raetsel', titel: 'Formen den Fragen zuordnen',
        text: 'Vier ⟪Verteilungen⟫ ohne Beschriftung, fünf Fragen. Eine Frage bleibt übrig. Achte auf die Zahl der ⟪Ausprägungen⟫, auf den ⟪Modus⟫ und auf <b>Häufungen</b>.',
        mehr: [denk('Woran erkenne ich Formen?', { grund: 'k2-formen',
          kurz: 'Im Rätselkasten fehlen die Beschriftungen, es bleibt die <b>Form</b> der Verteilung. Drei Dinge verraten die Frage dahinter: wie viele <b>Ausprägungen</b> es gibt, wo der <b>Modus</b> liegt, also der höchste Balken, und ob einzelne Werte als <b>Häufungen</b> herausragen.',
          denken: [
            'Zähl bei jedem Bild die Balken und vergleich sie mit den Skalen in der Liste: Welche Fragen haben überhaupt so viele Ausprägungen?',
            'Bleiben zwei Fragen mit gleich vielen Ausprägungen übrig, schau auf den Modus: Wo würdest du bei dieser Frage die meisten Antworten erwarten, in der Mitte oder an einem Ende?',
            'Was heißt es, wenn eine Form sehr viele verschiedene ⟪Werte⟫ hat?',
            'Eine Frage bleibt übrig. Du musst nicht alle fünf unterbringen.',
          ],
          bild: 'Shapes', bildtext: 'Vier andere Fragen aus dem ALLBUS 2023, mit Beschriftung. Das Dreieck zeigt den ⟪Mittelwert⟫, der Strich den ⟪Median⟫. Keine davon steht im Rätselkasten.',
          verwechslung: 'Der Modus ist der höchste Balken, der Gipfel der Verteilung, nicht die Mitte der Skala. Gibt es mehrere Gipfel, ist die Verteilung ⟪mehrgipflig⟫: Oft sind die Befragten dann gespalten.' })] },
      { id: 'a2-2', art: 'code', titel: 'Stimmt deine Zuordnung?', wk: ['a2'],
        text: 'Nimm ein Bild, bei dem du unsicher bist, und zeichne die Verteilung der Frage, die du ihm zugeordnet hast. Passt die Form? Tausch dazu in der Vorlage <b>beide</b> markierten Stellen gegen die Variable, die du prüfen willst.',
        mehr: [denk('Woran sehe ich, dass es geklappt hat?', { grund: 'k2-pruefen',
          kurz: 'Die Vorlage zeichnet eine Verteilung als ⟪Balkendiagramm⟫. Die ⟪Variable⟫ steht zweimal im Code: In <code>drop_na()</code> sagt sie, bei welcher Frage fehlende Werte wegfallen, in <code>aes(x = …)</code>, welche Frage gezählt wird.',
          denken: [
            'Nimm ein Bild aus Schritt 1, bei dem du unsicher bist, und die Variable, die du ihm zugeordnet hast.',
            'Tausch im Journal beide gelben Stellen gegen diesen Namen und führ den Block aus.',
            'Vergleich deine Grafik mit dem Bild: Stimmt die Zahl der Balken, liegt der Modus an derselben Stelle?',
            'Lies die Beschriftung unter der x-Achse: Ist das die Frage, die du gemeint hast?',
          ],
          verwechslung: 'Dieselbe Form heißt nicht dieselbe Frage. Zwei Fragen mit gleich vielen Ausprägungen und ähnlichem Modus sehen sich ähnlich; erst die Beschriftung sagt, welche es ist.',
          zusatz: 'Unter der x-Achse steht die Beschriftung der Frage (bei älteren ggplot2-Versionen der Variablenname). Tauschst du nur eine Stelle, zeigt die Grafik die falsche Variable oder lässt bei der falschen Frage Personen weg.' })] },
    ],
    probier: { idee: 'Wie verteilt sich die Frage, die übrig geblieben ist?', code: T.frei_a2.code },
    ohneGrafik: 'Jedes Bild hat eine Textfassung mit der Zahl der Balken und ihren Höhen. Prüfen kannst du mit <code>allbus %&gt;% frequency(pa01)</code>.' },

  { id: 'a3', n: 4, uebung: true, titel: 'Wie lange dauert der Fragebogen?', grund: 'g3',
    frage: 'Wie lange brauchen die Befragten für den Fragebogen?',
    ziel: 'du hast die Bearbeitungsdauer als Histogramm gezeigt, mit begründetem Ausschnitt und passender Klassenbreite, und kannst sagen, was beides am Bild verändert.',
    schritte: [
      { id: 'a3-p', art: 'festlegen', titel: 'Erst festlegen', pred: 'a3',
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k3-kennzahlen',
          kurz: 'Du schätzt, wie viele Minuten die Hälfte der Befragten höchstens für den Fragebogen braucht. Das ist der <b>Median</b>: Die eine Hälfte braucht so lange oder kürzer, die andere länger. Es zählt nicht, ob du richtig liegst.',
          denken: [
            'Stell dir vor, du füllst den ganzen ALLBUS-Fragebogen aus: Wie lange würdest du selbst wohl brauchen?',
            'Frag dich, ob die meisten schneller oder langsamer wären als du.',
            'Denk an die Mitte, nicht an die Langsamsten: Ein paar Fragebögen, die lange herumliegen, verschieben den Median kaum.',
            'Gib eine Zahl in Minuten ein. Ob sie passt, siehst du in Schritt 3.',
          ],
          verwechslung: 'Gefragt ist nicht der Durchschnitt (der <b>Mittelwert</b>), sondern die Mitte der Reihe (der <b>Median</b>). Bei sehr langen ⟪Ausreißern⟫ liegen beide weit auseinander.' })] },
      { id: 'a3-z', art: 'bild', titel: 'Zum Anfassen: vom Alter zum Histogramm', baustein: 'AnfassenHistogramm', haken: 'Alle Teile erledigt',
        text: 'Bevor du die Bearbeitungsdauer zeichnest, baust du ein ⟪Histogramm⟫ an einer Variable, die du gut kennst: dem Alter der Befragten. Erst skizzierst du, wie es wohl aussieht. Dann entsteht es Teil für Teil, und jeder Teil ist eine kleine Aufgabe mit <b>Prüfen</b>. Am Ende legst du deine Skizze daneben und siehst das Histogramm so, wie es in Lehrbüchern steht.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k3-histogramm',
          kurz: 'Ein Histogramm zeigt eine Variable mit vielen Werten. Es fasst benachbarte Werte zu ⟪Klassen⟫ zusammen und zählt, wie viele Fälle in jede fallen. Hier baust du das am Alter auf: erst eine Säule je Jahr, dann Klassen von zehn Jahren, dann eine Klassenbreite nach Wahl. Das Alter verrät nichts über die Dauer des Fragebogens.',
          denken: [
            'Überleg vor dem Skizzieren: In welchen Jahrzehnten gibt es viele Erwachsene, in welchen wenige?',
            'Achte in jedem Teil darauf, was eine Säule zählt: die Befragten eines Alters oder die einer ganzen Klasse?',
            'Schieb den Regler für die Klassenbreite hin und her: Was bleibt von der Form gleich, was ändert sich?',
            'Vergleich am Ende deine Skizze mit den Daten: Wo lagst du nah dran, wo daneben?',
          ],
          verwechslung: 'Eine Säule im Histogramm steht für eine ganze Klasse von Werten, nicht für einen einzelnen Wert. Werden die Klassen breiter, werden die Säulen höher, aber es sind dieselben Menschen: Die Säule zählt nur mehr Werte zusammen.' })] },
      { id: 'a3-1', art: 'code', titel: 'Mitte und Spannweite der Dauer', wk: ['a3d'], bekannt: 'describe() aus Sitzung 3',
        text: 'Schau auf ⟪Median⟫ und ⟪Spannweite⟫ der Bearbeitungsdauer <code>xt10</code>.',
        mehr: [denk('Was ist Range?', { grund: 'k3-kennzahlen',
          kurz: '<code>describe(xt10)</code> gibt dir Kennzahlen der Bearbeitungsdauer in Minuten. Der <b>Median</b> ist die Mitte der Reihe. <b>Range</b> ist die Spannweite: größter minus kleinster Wert.',
          denken: [
            'Such in der Ausgabe die Spalten Median und Range.',
            'Lies Range und frag dich: Wie viele Tage oder Wochen wären das? Ein Tag hat 1.440 Minuten.',
            'Vergleich ⟪Mittelwert⟫ und Median: Liegen sie nah beieinander oder weit auseinander? Was sagt das über sehr lange Bearbeitungszeiten?',
            'Vergleich den Median mit deiner Festlegung aus Schritt 1.',
          ],
          verwechslung: 'R schreibt Kommazahlen mit Punkt: 12.500 heißt in der Ausgabe zwölfeinhalb, nicht zwölftausendfünfhundert.' })] },
      { id: 'a3-2', art: 'code', titel: 'Viele Werte: der erste Blick auf die Form', wk: ['a3o'], bekannt: 'geom_histogram() aus Aufgabe 2',
        text: 'Die Dauer hat Hunderte verschiedene Werte. Die Vorlage zeichnet sie als Histogramm, noch ohne weitere Angaben. Was siehst du, und warum?',
        mehr: [denk('Warum sieht das Bild so aus?', { grund: 'k3-erstes',
          kurz: 'Die Dauer ist ⟪stetig|diskret-stetig⟫: Zwischen zwei Minuten ist jeder Wert möglich. Für solche Variablen zeichnest du ein ⟪Histogramm⟫. Es teilt die Werte in ⟪Klassen⟫ ein, gleich breite Wertebereiche (im Bild: Kisten), und zählt die Fälle in jeder. Ohne weitere Angabe bildet R zwischen kleinstem und größtem Wert 30 Klassen.',
          denken: [
            'Schau auf die x-Achse: Bis zu welchem Wert reicht sie?',
            'Vergleich das mit Range aus Schritt 3.',
            'Rechne grob: Wird diese Strecke in 30 Klassen geteilt, wie breit ist dann eine Klasse?',
            'Frag dich: In welche Klasse fallen dann die meisten Fälle, und wie viele bleiben für die übrigen?',
          ],
          verwechslung: 'Eine Säule im Histogramm steht für eine ganze Klasse von Werten, nicht für einen einzelnen Wert wie ein Balken bei <code>geom_bar()</code>.',
          zusatz: 'Die zwei Meldungen von R sind Hinweise, keine Fehler: R hat selbst 30 Klassen gewählt, und 220 Zeilen ohne Dauer wurden weggelassen.' })] },
      { id: 'a3-3', art: 'code', titel: 'Einen Ausschnitt wählen: Wer bleibt?', wk: ['a3n'],
        text: 'Damit man im Bild etwas sieht, wählst du einen Ausschnitt: <code>filter(xt10 &lt;= 180)</code> behält nur ⟪Fälle⟫ bis 180 Minuten. Wie viele bleiben?',
        mehr: [denk('Wer bleibt im Ausschnitt?', { grund: 'k3-kisten',
          kurz: '<code>filter(xt10 &lt;= 180)</code> prüft jeden Fall und behält nur die bis 180 Minuten. <code>describe()</code> rechnet danach nur noch mit ihnen. So ein <b>Ausschnitt</b> ist eine Entscheidung, und sie gehört in die Bildunterschrift.',
          denken: [
            'Lies die Bedingung: Was ergibt sie für einen Fall mit 240 Minuten? Und für einen Fall ohne Dauer?',
            'Führ die Vorlage aus und such die Spalte N: So viele Fälle bleiben.',
            'Frag dich, welche zwei Gruppen weggefallen sind.',
            'Vergleich Median und Mittelwert mit Schritt 3: Was hat sich stark bewegt, was kaum?',
          ],
          verwechslung: 'Ohne Dauer heißt nicht „unter 180“. Für fehlende Werte ergibt die Prüfung <code>NA</code>, nicht <code>TRUE</code>, und <code>filter()</code> behält nur Fälle mit <code>TRUE</code>.' })] },
      { id: 'a3-4', art: 'code', titel: 'Wie breit sollen die Klassen sein?', wk: ['a3m'],
        text: 'Dieselben Fälle können ganz verschieden aussehen. Probier <code>binwidth = 5</code>, <code>30</code> und <code>1</code>. Jede Säule im Histogramm zählt die ⟪Fälle|fall⟫ in einer ⟪Klasse|klasse⟫. <code>binwidth</code> ist die Klassenbreite: wie viele Minuten eine Klasse umfasst.',
        mehr: [denk('Wie wirkt binwidth?', { grund: 'k3-breite',
          kurz: '<code>binwidth</code> legt die Klassenbreite fest; <code>boundary = 0</code> lässt die Klassen bei 0, 5, 10 … beginnen. Die Klassenbreite verändert, was du von der Form siehst; vergleiche selbst.',
          denken: [
            'Ändere im Journal nur die gelbe Zahl und führ den Block jedes Mal neu aus: erst 5, dann 30, dann 1.',
            'Bei 5: Wo liegt der ⟪Modus⟫? Ist die Form ⟪schief|schiefe⟫, läuft sie also zu einer Seite lang aus?',
            'Bei 1: Ragen einzelne Klassen heraus? Lies die Minutenzahl darunter: eine runde oder eine krumme Zahl?',
            'Zurück auf 30: Was siehst du jetzt an den Stellen, an denen bei 1 einzelne Klassen herausragten?',
          ],
          bild: 'binwidth',
          verwechslung: '<code>binwidth = 30</code> heißt Klassen von 30 Minuten Breite, nicht 30 Klassen wie in der Meldung aus Schritt 4.' })] },
      { id: 'a3-5', art: 'fragen', titel: 'Ergebnis festhalten', fragen: 'a3',
        mehr: [denk('Wo lese ich das ab?', { grund: 'k3-breite',
          kurz: 'Jede Frage hat einen festen Ort in deinen Ausgaben: die Kennzahlen aus Schritt 3 und 5 oder die Histogramme aus Schritt 4 und 6.',
          denken: [
            '<b>Median:</b> die Ausgabe von <code>describe(xt10)</code> in Schritt 3, Spalte Median.',
            '<b>Warum das Histogramm fast nur eine Säule zeigt:</b> Vergleich die x-Achse aus Schritt 4 mit Range aus Schritt 3.',
            '<b>Wie viele bleiben:</b> die Ausgabe von Schritt 5, Spalte N.',
            '<b>Spitzen:</b> das Histogramm aus Schritt 6, erst mit <code>binwidth = 1</code>, dann mit <code>30</code>.',
          ],
          verwechslung: 'In der Ausgabe von <code>describe()</code> ist der Punkt ein Komma. Lies die Zahl darum genau, bevor du sie einträgst.' })] },
    ],
    probier: { idee: 'Wie viele Fragebögen lagen länger als einen Tag herum, und über welchen Erhebungsweg kamen sie?', code: T.frei_a3.code },
    ohneGrafik: '<code>allbus %&gt;% filter(xt10 &lt;= 180) %&gt;% frequency(xt10)</code> zeigt, wie oft jede Minutenzahl vorkommt.' },

  { id: 'u3', n: 5, uebung: true, titel: 'Hineinzoomen oder abschneiden?', grund: 'gu3',
    frage: 'Welcher Erhebungsweg dauert am längsten, wenn die langen Fälle aus dem Bild ragen oder herausfallen, und was gehört dann in den Bericht?',
    ziel: 'du hast die Dauer je Erhebungsweg mit ⟪Boxplots|boxplot⟫ verglichen, Hineinzoomen und Abschneiden unterschieden und kannst in einem Bericht begründen, bei welchem Erhebungsweg das Ausfüllen am längsten dauert und wer dabei im Bild fehlt.',
    info: 'In Aufgabe 2 hast du die Dauer je Erhebungsweg als Zahlen gelesen und nur die Fälle bis 180 Minuten gezeichnet. Als Boxplot quetschen die wenigen sehr langen Fälle das Bild zusammen. Damit man etwas sieht, wählt man einen Ausschnitt, und dafür gibt es zwei Möglichkeiten mit verschiedenen Ergebnissen.',
    infoMehr: [warum('Ausreißer und gerundete Angaben', 'Einzelne Fragebögen lagen wochenlang herum (der längste über 61.000 Minuten). Solche ⟪Ausreißer⟫ quetschen das Bild zusammen. Außerdem sind 71,5 % der Papier-Angaben Vielfache von 5 (Interview 39,5 %, online 20 %): Auf Papier wurde oft geschätzt. Bei 220 Papierbögen fehlt die Dauer ganz.')],
    schritte: [
      { id: 'a4-1', art: 'code', titel: 'Hineinzoomen: alle Fälle, engerer Blick', wk: ['a4'], neu: true,
        text: 'Ein ⟪Boxplot⟫ je Erhebungsweg zeigt Median und Box der Dauer nebeneinander. Die Box kennst du aus Aufgabe 2, dort am Alter. Damit die langen Fälle das Bild nicht zusammenquetschen, wählt <code>coord_cartesian()</code> einen ⟪Achsenausschnitt⟫: Das Bild zeigt nur 0 bis 180 Minuten, gerechnet wird aber mit <b>allen</b> Fällen.',
        mehr: [denk('Wie lese ich den Boxplot?', { grund: 'k4-lineal',
          kurz: 'Ein ⟪Boxplot⟫ zeigt je Erhebungsweg den <b>Median</b> als Linie in einer Box. In der Box liegen die mittleren 50 % der Fälle. Die Box reicht vom unteren bis zum oberen ⟪Quartil⟫. Die Quartile trennen das unterste und das oberste Viertel ab. Der Achsenausschnitt wirkt wie eine Lupe: Er verändert nur den Blick, nicht die Rechnung.',
          denken: [
            'Lies unter den Boxen, welche zu welchem Erhebungsweg gehört. <code>to_label(mode)</code> schreibt die Namen hin.',
            'Such in jeder Box die Medianlinie und vergleich die Höhe der drei Linien.',
            'Denk an das, was du nicht siehst: Fälle über 180 Minuten ragen aus dem Bild, rechnen aber mit. Bei welchem Erhebungsweg könnten viele davon stecken?',
            'Vergleich mit deiner Festlegung aus Aufgabe 2.',
          ],
          bild: 'LinealZumBoxplot', bildtext: 'Klick dich durch die Schritte: Elf Befragte nennen ihre Wochenarbeitsstunden. Die letzten zwei zeigen, was Ausreißer und Weglassen mit der Mitte machen.',
          verwechslung: 'Ein breiterer Abschnitt im Boxplot heißt nicht „mehr Leute“. In jedem Viertel stehen gleich viele, sie liegen nur weiter auseinander: Die ⟪Streuung⟫ ist dort größer.',
          zusatz: '„Removed 220 rows“: Das sind die Papierbögen, bei denen die Dauer ganz fehlt. Sie können in keinem Bild auftauchen.' })] },
      { id: 'a4-2', art: 'code', titel: 'Abschneiden: nur Fälle bis 180 Minuten', wk: ['a4f'],
        text: 'Die zweite Möglichkeit für einen Ausschnitt: <code>filter()</code> wirft Fälle über 180 Minuten hinaus, <b>bevor</b> gerechnet wird. Wo liegt jetzt die Medianlinie in der Box?',
        mehr: [denk('Zoomen oder abschneiden?', { grund: 'k4-zoom',
          kurz: '<code>filter(xt10 &lt;= 180)</code> wirft die Fälle über 180 Minuten hinaus, <b>bevor</b> gerechnet wird. Der ⟪Achsenausschnitt⟫ aus Schritt 1 hat nur den Blick verändert. Darum können Boxen und Medianlinien jetzt an einer anderen Stelle liegen.',
          denken: [
            'Vergleich den Code mit Schritt 1: Was ist neu, was fehlt?',
            'Frag dich: Welche Fälle sind schon weg, wenn <code>ggplot()</code> die Box berechnet?',
            'Leg beide Bilder nebeneinander und vergleich je Erhebungsweg die Medianlinie: Wo bewegt sie sich viel, wo kaum?',
            'Frag dich, bei welchem Erhebungsweg besonders viele lange Fragebögen herausgefallen sein könnten.',
          ],
          bild: 'zoomFilter', bildtext: 'Die Linie in der Box ist der Median: der mittlere Wert, wenn man die Fälle nach Dauer sortiert. Beim Hineinzoomen rechnen alle Fälle mit, auch die, die über 180 aus dem Bild ragen. Beim Abschneiden fallen die Fälle über 180 Minuten weg, bevor gerechnet wird, und ein anderer Wert steht in der Mitte. <span>Im Bild ist jeder Wert ein Stein; das Beispiel hat sieben Papierbögen.</span>',
          verwechslung: 'Der Achsenausschnitt ändert nur, was du siehst. <code>filter()</code> ändert, wer mitgerechnet wird.' }),
          warum('Was zeigt ein Boxplot?', 'Die Linie ist der Median. Die Box reicht vom unteren zum oberen ⟪Quartil⟫ (Q1 bis Q3); in ihr liegt die mittlere Hälfte der Fälle. Ihre Länge ist der ⟪Interquartilsabstand⟫.', 'k4-lineal')] },
      { id: 'a4-3', art: 'code', titel: 'Mitte und Quartile je Erhebungsweg', wk: ['a4z', 'a4zf'], bekannt: 'describe() aus Sitzung 3',
        text: 'Die Grafik zeigt die Lage, die Zahlen machen sie genau. Tausch die markierte Zahl: 2 = CAPI, 3 = CAWI, 4 = MAIL. Einmal ohne, einmal mit Filter.',
        mehr: [denk('Was heißen show, Q25 und Q75?', { grund: 'k4-zahlen',
          kurz: '<code>describe()</code> rechnet für einen Erhebungsweg Median und ⟪Quartile⟫ aus, einmal mit allen Fällen, einmal nur bis 180 Minuten. <code>show =</code> wählt die Kennzahlen. <b>Q25</b> ist das untere Quartil (Q1), <b>Q75</b> das obere (Q3): die Ränder der Box.',
          denken: [
            'Tausch in der ersten Vorlage die gelbe Zahl nacheinander gegen 2, 3 und 4. Notier je Erhebungsweg Median und N; die Mediane kennst du schon aus Aufgabe 2.',
            'Mach dasselbe mit der zweiten Vorlage. Das Komma in <code>filter(mode == 4, xt10 &lt;= 180)</code> heißt „und“: Beides muss stimmen.',
            'Vergleich je Erhebungsweg ohne und mit Filter: Wie stark ändern sich N und Median?',
            'Schau auch auf Missing: Bei welchem Erhebungsweg fehlen Angaben ganz?',
          ],
          verwechslung: 'Im Filter steht <code>==</code>, nicht <code>=</code>. Das doppelte Gleichheitszeichen fragt „ist gleich?“.' })] },
      { id: 'a4-4', art: 'fragen', titel: 'Ergebnis festhalten', fragen: UEB_A4,
        mehr: [denk('Wo lese ich das ab?', { grund: 'k4-zahlen',
          kurz: 'Die Fragen vergleichen Hineinzoomen und Abschneiden. Du liest in den Grafiken aus Schritt 1 und 2 und in den Zahlen aus Schritt 3.',
          denken: [
            '<b>Höchster Median nach dem Abschneiden:</b> die Medianlinien in Schritt 2 oder die Ausgaben mit Filter aus Schritt 3.',
            '<b>Herausgefallene Papierbögen:</b> N bei <code>mode == 4</code> ohne Filter minus N mit Filter.',
            '<b>Reihenfolge und Bericht:</b> Vergleich, wie viele Fälle je Erhebungsweg herausfallen. Frag dich bei jeder Aussage: Gilt sie für alle Fälle oder nur für einen Ausschnitt?',
          ],
          verwechslung: 'Die Linie in der Box zeigt den Median, nicht den Mittelwert.' })] },
      { id: 'a4-5', art: 'journal', titel: 'Den Bericht schreiben',
        text: 'Schreib im Journal zwei bis drei Sätze, wie sie unter einer gedruckten Grafik oder in einem Bericht stehen könnten. Nenne darin vier Dinge. Erstens, welche der beiden Grafiken du zeigst und warum. Zweitens, welcher Erhebungsweg am längsten dauert, mit seinem Median. Drittens, wie viele Fälle zählen und wer im Bild fehlt. Viertens, dass ungewichtet gerechnet wurde. Schließ mit den Grenzen: Wie genau sind die Angaben zur Dauer bei den einzelnen Erhebungswegen?',
        mehr: [denk('Was gehört in den Bericht?', { grund: 'k4-bericht',
          kurz: 'Ein Bericht soll ohne die Grafik verständlich sein. Darum nennt er nicht nur das Ergebnis, sondern auch, wie es entstanden ist: welcher Ausschnitt, wie viele Fälle, wer fehlt. Dazu kommen die Grenzen der Messung.',
          denken: [
            '<b>Grafik:</b> Zeigt sie die Mitte aller Fälle oder nur eines Ausschnitts? Was muss die Bildunterschrift darum sagen?',
            '<b>Ergebnis:</b> Welcher Median gehört zu welchem Erhebungsweg, und gilt er für alle Fälle?',
            '<b>Wer fehlt:</b> Bei wem fehlt die Dauer ganz, und wer würde durch einen Filter herausfallen?',
            '<b>Grenzen:</b> Wie wurde die Dauer auf Papier vermutlich angegeben, und was heißt das für den Vergleich?',
          ],
          verwechslung: 'Eine Zahl, die nur für einen Ausschnitt gilt, ohne den Ausschnitt zu nennen: Wer den Bericht liest, hält sie dann für das Ergebnis aller Fälle.' })] },
    ],
    plenum: 'Bring deinen Bericht mit: Welche der beiden Grafiken würdet ihr drucken, und was muss in die Bildunterschrift?',
    probier: { idee: 'Was verschweigt die Box? Zeig die ganze Form der Dauer je Erhebungsweg.', code: '# Die ganze Form der Dauer je Erhebungsweg, nur Fälle bis 180 Minuten\n# (die Violine rechnet ihre Form aus den Fällen; mit allen Fällen und Hineinzoomen wird sie eckig)\nallbus %>%\n  filter(xt10 <= 180) %>%\n  to_label(mode) %>%\n  ggplot(aes(x = mode, y = xt10)) +\n  geom_violin()' },
    ohneGrafik: 'Die Vorlagen in Schritt 3 geben Median, Quartile, N und Missing für jeden Erhebungsweg.' },

  { id: 'u4', n: 6, uebung: true, titel: 'Zwei von drei, 95 von 100', grund: 'gu4',
    frage: 'Wie viele Befragte liegen im Band von einer und von zwei Standardabweichungen, wenn die Antworten fast einer Glockenkurve folgen?',
    ziel: 'du hast eine ⟪Normalverteilung⟫ über echte Antworten gelegt, ihr Band verdoppelt und kennst die zwei Faustregeln: etwa zwei von drei im einfachen Band, etwa 95 von 100 im doppelten.',
    info: 'In Aufgabe 2 hast du das Band von einer ⟪Standardabweichung⟫ gebaut. Hier legst du über eine fast symmetrische Verteilung ein glattes Modell: die politische Selbsteinstufung von links (1) bis rechts (10), <code>pa01</code>.',
    schritte: [
      { id: 'u4-z', art: 'bild', titel: 'Zum Anfassen: eine Glockenkurve anlegen', baustein: 'AnfassenNormal', haken: 'Alle Teile erledigt',
        text: 'Zwei Teile, beide mit <b>Prüfen</b>: Erst legst du eine glatte Kurve über die Antworten, indem du Mitte und Breite einstellst. Dann verdoppelst du das Band und schätzt, wie viele Befragte jetzt darin liegen.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'ku4-normal',
          kurz: 'Eine Glockenkurve ist durch zwei Zahlen festgelegt: ihre Mitte, den Mittelwert, und ihre Breite, die Standardabweichung. Du stellst beide mit Marken ein, wie das Band in Aufgabe 2.',
          denken: [
            '<b>Mitte:</b> Wo wären die Säulen im Gleichgewicht?',
            '<b>Breite:</b> Wie weit reicht ein Band, in dem etwa zwei von drei Befragten liegen?',
            '<b>Doppeltes Band:</b> Welche Säulen kommen links und rechts dazu?',
          ],
          verwechslung: 'Die Kurve ist ein Modell, keine Messung. Echte Antworten auf zehn Stufen folgen ihr nur ungefähr.' })] },
    ],
    probier: { idee: 'Mittelwert und Standardabweichung von pa01 in R', code: 'allbus %>%\n  describe(pa01)' },
    ohneGrafik: 'Der Schritt zum Anfassen hat eine Textfassung und „Werte als Tabelle“ mit den Prozent je Stufe.' },

  { id: 'u5', n: 7, uebung: true, titel: 'Wer steckt im Balken ganz rechts?', grund: 'gu5',
    frage: 'Wie viele Befragte stecken im Balken ganz rechts der ersten Grafik aus Aufgabe 1, und warum fehlt ihre Antwort?',
    ziel: 'du hast gezählt, wie viele ⟪fehlende Werte|fehlende-werte⟫ im Balken ganz rechts stecken, ihre Gründe gelesen und deiner Grafik selbst einen Titel und n gegeben. Du kannst begründen, warum Balken bei 0 beginnen.',
    info: 'In <a href="#a1">Aufgabe 1</a> stand in der ersten Grafik ganz rechts ein Balken für Befragte ohne ⟪gültige Antwort|gueltige-werte⟫. In der zweiten Grafik hat <code>drop_na(hs01)</code> sie weggelassen. Hier schaust du nach, wer in diesem Balken steckt.',
    schritte: [
      { id: 'u5-1', art: 'code', titel: 'Wer fehlt, und wie heißt die Grafik?', wk: ['u5f_lp', 'u5t_lp'], bekannt: 'frequency() aus Sitzung 3, die Vorlage aus Aufgabe 1',
        text: 'Führ die erste Vorlage im Journal aus. Unter der Zeile „Total valid“ stehen die fehlenden Werte, jeder Grund in einer eigenen Zeile mit einem negativen ⟪Code⟫ und seinem ⟪Wertelabel⟫. „Total missing“ zählt sie zusammen: genau die Personen aus dem Balken ganz rechts. Die zweite Vorlage ist die Grafik aus Aufgabe 1, Schritt 3, diesmal mit zwei Lücken: Gib ihr einen eigenen Titel, der sagt, was gefragt wurde, und trag bei n die Zahl ein, die nach <code>drop_na()</code> übrig bleibt.',
        mehr: [denk('Wie lese ich die fehlenden Werte?', { grund: 'ku5-na',
          kurz: 'Ein ⟪fehlender Wert|fehlende-werte⟫ hat im ALLBUS einen Grund, und jeder Grund hat einen negativen Code. <code>frequency()</code> listet sie unter „Total valid“ einzeln auf; „Total missing“ ist ihre Summe. In der Grafik mit Wörtern auf der Achse landen sie alle zusammen im Balken ganz rechts.',
          denken: [
            'Such in der Ausgabe die Zeile „Total valid“. Was steht darunter?',
            'Lies bei jeder Zeile mit negativem Code das Wertelabel: Hat die Person nichts angegeben, oder ist beim Ausfüllen etwas schiefgegangen?',
            'Lies dann „Total missing“: So viele Personen standen im Balken ganz rechts.',
            'Für den Titel: Was müsste jemand wissen, der nur die Grafik sieht? Welche Frage, und an wen?',
          ],
          verwechslung: '„Total missing“ zählt nur die fehlenden Werte dieser einen ⟪Variable⟫. Wer bei <code>hs01</code> geantwortet hat, bleibt in der Grafik, auch wenn ihm anderswo eine Antwort fehlt.',
          zusatz: 'Den Titel schreibst du in Anführungszeichen, so wie er in der Grafik stehen soll. Fehlt ein Anführungszeichen, meldet R einen Fehler.' })] },
      { id: 'a1-4', art: 'achse', titel: 'Deuten: Wo beginnt die Achse?', frage: D.A1_AXIS,
        // Bis 29.11.2026 Schritt 4 von Aufgabe 1; die Id bleibt, damit der Fortschritt erhalten bleibt.
        text: 'Eine Grafik kann täuschen, ohne dass eine Zahl falsch ist. Hier geht es um die y-Achse deiner Grafik der Gesundheit aus Aufgabe 1.',
        mehr: [denk('Ehrlich zeigen', { grund: 'k1-achse',
          kurz: 'Bei Balken liest das Auge die <b>Länge</b>. Wo eine Achse beginnt, bestimmt, welche Längen man sieht.',
          denken: [
            'Stell dir deine Grafik mit einer y-Achse vor, die erst bei 500 beginnt: Was bliebe von den kürzeren Balken übrig?',
            'Vergleich zwei Balken: Wie viel länger wirkt der eine dann im Vergleich zu vorher?',
            'Frag dich: Ändern sich die Zahlen, oder nur der Eindruck? Und welcher Eindruck passt zu den Zahlen?',
          ],
          bild: 'AchseVergleich', bildtext: 'Ein anderes Beispiel: die mittlere Lebenszufriedenheit in West und Ost, einmal mit Achse ab 0 und einmal abgeschnitten.' })] },
      { id: 'u5-f', art: 'fragen', titel: 'Ergebnis festhalten', fragen: UEB_A1,
        mehr: [denk('Wo lese ich das ab?', { grund: 'ku5-na',
          kurz: 'Die Antwort steht in der Ausgabe der ersten Vorlage aus Schritt 1.',
          denken: [
            'Geh in der Ausgabe von <code>frequency(hs01)</code> ganz nach unten.',
            'Die Zeile „Total missing“ zählt alle fehlenden Werte zusammen, egal aus welchem Grund.',
          ],
          verwechslung: '„Total“ ganz unten zählt alle Befragten, mit und ohne gültige Antwort. Gefragt sind nur die ohne.' })] },
    ],
    plenum: 'Gehören die Personen aus dem Balken ganz rechts in eine Grafik über die Gesundheit? Und was sagt die Bildunterschrift über sie, und über die Achse?',
    ohneGrafik: 'Die erste Vorlage gibt alle Zahlen als Tabelle.' },
];
const FREI = {
  a1: [
    { stufe: 'Abwandeln', text: 'Zeig eine andere Frage mit wenigen Ausprägungen als Balkendiagramm, zum Beispiel das politische Interesse (pa02a).', tipp: 'Kopier deinen Code aus Schritt 3 und tausch überall <code>hs01</code> aus. Tipp: Tipp im Journal ein paar Buchstaben, dann <kbd>Tab</kbd> – die Vorschläge zeigen Variablen mit ihrer Frage.' },
    { stufe: 'Erweitern', text: 'Mach die Grafik schöner: farbige Balken, und lange Beschriftungen gut lesbar.', tipp: '<code>geom_bar(fill = "steelblue")</code> färbt die Balken, <code>+ coord_flip()</code> legt sie quer.' },
    { stufe: 'Eigene Frage', text: 'Schätzen Menschen in Ost und West ihre Gesundheit anders ein?', tipp: '<code>+ facet_wrap(~ eastwest)</code> zeichnet für jede Gruppe ein eigenes Bild; mit <code>to_label(eastwest)</code> steht Ost und West dran. Achtung: Die Gruppen sind verschieden groß. Was heißt das für den Vergleich?' },
  ],
  a2: [
    { stufe: 'Abwandeln', text: 'Such dir eine Frage, schätze vorher ihre Form, und prüf dann.', tipp: 'Tipp im Journal ein Stichwort-Anfang wie <code>pt</code> und drück <kbd>Tab</kbd>: Die Vorschläge zeigen die Variablen mit ihrer Frage. Dann die Vorlage aus Schritt 2 nehmen.' },
    { stufe: 'Eigene Frage', text: 'Bau ein Rätsel für deine Sitznachbarn: eine Verteilung ohne Beschriftung.', tipp: '<code>+ labs(x = NULL, y = NULL)</code> entfernt die Achsentitel.' },
  ],
  a3: [
    { stufe: 'Abwandeln', text: 'Zeichne ein Histogramm des Alters (age). Bei welcher Klassenbreite erkennt man die Form am besten?', tipp: 'Probier <code>binwidth = 1</code>, <code>5</code> und <code>10</code>.' },
    { stufe: 'Erweitern', text: 'Zeichne den Median als senkrechte Linie ins Histogramm.', tipp: '<code>+ geom_vline(xintercept = …)</code> wie in Aufgabe 2, Bild 1; an die Stelle der drei Punkte kommt dein Median aus der ersten Frage. Nach dem Filter ist er ein anderer; du holst ihn dir mit <code>describe()</code>.' },
    { stufe: 'Eigene Frage', text: 'Brauchen ältere Befragte länger für den Fragebogen?', tipp: 'Zwei Variablen mit vielen Werten: Punkte mit <code>geom_point()</code> wie in Aufgabe 2, Bild 2. <code>ggplot(aes(x = age, y = xt10)) + geom_point(alpha = 0.2)</code>, vorher <code>filter(xt10 &lt;= 180)</code>.' },
  ],
  a4: [
    { stufe: 'Abwandeln', text: 'Streut das Alter bei den drei Erhebungswegen verschieden stark?', tipp: 'Tausch in der Vorlage aus Schritt 3 <code>xt10</code> gegen <code>age</code>. Ist die SD jetzt kleiner als der IQR, wie beim Alter aller Befragten? Denk an Teil 5 in Schritt 2.' },
    { stufe: 'Erweitern', text: 'Wie groß sind SD und IQR der Dauer, wenn du nur Fälle bis 180 Minuten nimmst?', tipp: 'Setz <code>filter(xt10 &lt;= 180) %&gt;%</code> vor <code>group_by(mode)</code>. Welche Zahl ändert sich stark, welche kaum? Was der Filter sonst noch verschiebt, zeigt Übung 3.' },
    { stufe: 'Eigene Frage', text: 'Stell deine eigene Frage an Mitte und Streuung einer Variable mit vielen Werten, etwa der Arbeitsstunden <code>dw15</code>.', tipp: 'Nimm die Vorlage aus Schritt 3 und tausch Gruppe und Variable. Variablen schlägt dir das Journal mit <kbd>Tab</kbd> vor.' },
  ],
  u3: [
    { stufe: 'Abwandeln', text: 'Sind die Befragten bei den drei Erhebungswegen unterschiedlich alt?', tipp: 'Nimm die Boxplot-Vorlage und tausch <code>xt10</code> gegen <code>age</code>. Brauchst du dann noch einen Ausschnitt?' },
    { stufe: 'Erweitern', text: 'Was verschweigt die Box? Zeig die ganze Form der Dauer je Erhebungsweg.', tipp: 'Nimm die Vorlage mit <code>filter()</code> aus Schritt 2 und tausch <code>geom_boxplot()</code> gegen <code>geom_violin()</code> aus Aufgabe 2. Was siehst du beim Papier?' },
    { stufe: 'Eigene Frage', text: 'Stell deine eigene Frage an die Bearbeitungsdauer oder den Erhebungsweg.', tipp: 'Variablen schlägt dir das Journal mit <kbd>Tab</kbd> vor. Halte im Journal fest, was du gefunden hast.' },
  ],
  u4: [
    { stufe: 'Abwandeln', text: 'Folgt auch das Vertrauen in den Bundestag (pt03, 1 bis 7) ungefähr einer Glockenkurve?', tipp: '<code>allbus %&gt;% describe(pt03)</code> gibt Mittelwert und SD, <code>allbus %&gt;% drop_na(pt03) %&gt;% ggplot(aes(x = pt03)) + geom_bar()</code> die Form. Liegen etwa zwei von drei im Band?' },
  ],
};

/* ---------- Eigene Schrittarten dieses Kapitels ---------- */
function achse(s, H) {
  const q = s.frage; const f = document.createElement('form'); f.noValidate = true; f.className = 'fragen';
  f.innerHTML = `<div class="frage"><fieldset><legend>${esc(q.label)}</legend><div class="radios">${q.options.map(o => `<label><input type="radio" name="achse" value="${o.value}"> ${esc(o.label)}</label>`).join('')}</div></fieldset><p class="r" aria-live="polite"></p></div><div><button type="submit" class="knopf hell">Begründung ansehen</button></div>`;
  f.onsubmit = ev => {
    ev.preventDefault(); const v = f.querySelector('input:checked')?.value; const box = $('.frage', f);
    if (!v) { $('.r', box).textContent = 'Leg dich zuerst fest.'; return; }
    box.className = 'frage ' + (v === q.target ? 'ok' : 'no');
    $('.r', box).textContent = (v === q.target ? 'Richtig. ' : 'Noch nicht. ') + q.right; H.fertig(s.id);
  };
  return f;
}

function saeulen(counts) {
  const max = Math.max(...counts), w = 220, h = 110, bw = w / counts.length;
  return `<svg viewBox="0 0 ${w} ${h + 4}" aria-hidden="true">${counts.map((c, i) => { const hh = Math.max(1, c / max * h); return `<rect x="${i * bw + bw * .1}" y="${h - hh}" width="${bw * .8}" height="${hh}" fill="#A79FE2" stroke="#6f63c9" stroke-width="${counts.length > 20 ? 0 : 1}"/>`; }).join('')}<line x1="0" x2="${w}" y1="${h}" y2="${h}" stroke="#857A6B"/></svg>`;
}
function raetsel(s, H) {
  const div = document.createElement('div');
  const vars = Object.keys(D.RIDDLE_NAMES);
  div.innerHTML = `    <ul class="raetsel-vars" aria-label="Fünf Fragen zur Auswahl"><li><code>dw15</code> Arbeitsstunden/Woche</li><li><code>pa01</code> Links-rechts (1–10)</li><li><code>pa02a</code> Polit. Interesse (1 sehr stark – 5 gar nicht)</li><li><code>vm20</code> Sterbehilfe (−3 bis +3)</li><li><code>pt03</code> Vertrauen Bundestag (1–7)</li></ul>
    <form class="raetsel" novalidate>${Object.keys(D.RIDDLE).map(k => {
      const c = D.RIDDLE[k].counts, max = Math.max(...c);
      const text = k === 'B' ? 'viele schmale Balken von 0 bis 90, bei 40 mit Abstand der höchste.' : `${c.length} Balken, relative Höhen: ${c.map(a => Math.round(a / max * 10)).join(', ')}.`;
      return `<figure><figcaption>${k}</figcaption>${saeulen(c)}<p class="sr-only" id="rt-${k}">Verteilung ${k}: ${text}</p>
        <select aria-label="Frage zu ${k}" aria-describedby="rt-${k}" data-k="${k}"><option value="">wählen</option>${vars.map(v => `<option value="${v}">${esc(D.RIDDLE_NAMES[v])}</option>`).join('')}</select><p class="r" aria-live="polite"></p></figure>`;
    }).join('')}</form><div style="margin-top:8px"><button type="button" class="knopf">Prüfen</button> <span class="rueck" aria-live="polite"></span></div>`;
  $('.knopf', div).onclick = () => {
    let ok = 0;
    div.querySelectorAll('select').forEach(sel => {
      const k = sel.dataset.k, r = $('.r', sel.parentNode);
      if (!sel.value) { r.textContent = ''; return; }
      const ja = sel.value === D.RIDDLE[k].answer; if (ja) ok++;
      r.className = 'r ' + (ja ? 'ok' : 'no'); r.textContent = (ja ? 'Passt: ' : 'Achte auf: ') + D.RIDDLE_FEATURES[k] + '.';
    });
    $('.rueck', div).textContent = ok === 4 ? D.RIDDLE_ALL_RIGHT : `${ok} von 4 richtig.`;
    if (ok === 4) H.fertig(s.id);
  };
  return div;
}


return { BILD, TASKS, FREI, typen: { achse, raetsel } };
};
