/* Kapitel 3 „Erste Auszählung“: Aufgaben und Zusatzinfos für die Lernpfad-Engine.
   Kursplan (26.11.2026, docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md §3.5; Regeln docs/entwicklung/arbeitsregeln/regeln.md):
   Kern im Reiter „Aufgaben“ (höchstens 45 Minuten, Zeiten in sitzung03.md, Abschnitt „Kursplan“):
     Aufgabe 1 (a1)  Wie geht es der Wirtschaft in einem Jahr? Zum Anfassen „Auszählen“ (einsortieren und Valid %, Modus und Median),
                     dann frequency(ep04): gültig, Modus, Median.
     Aufgabe 2 (a2)  Wahlabsicht (ohne Festlegung): Zum Anfassen „Wer zählt mit?“ (Prozentbasis), dann frequency(pv01): Gründe, Raw % und Valid %.
     Aufgabe 3 (a5)  Wo liegt die Mitte? Zum Anfassen „Die Wippe“ (Mittelwert als Schwerpunkt, Abweichung, Ausreißer), dann
                     describe(dw15): Mittelwert und Median der Arbeitsstunden (neu); in derselben Vorlage (27.11.2026, Funktionen im Kern)
                     codebook(allbus, dw15) davor und filter(eastwest == 2) mit describe(dw15) danach.
   Übungsaufgaben (uebung: true, freiwillig; kein Kern baut auf ihnen auf):
     Übung 1 (u1)  Zwei Kategorien zusammenfassen und der Deutungssatz (bisher Aufgabe 1, Schritte a1-4 und a1-5); im Fragenschritt
                   auch a1b, wie viele Antworten fehlen (Aufgaben-Abgleich 28.11.2026)
     Übung 2 (u2)  Die echte Wahlabsicht, eine eigene Basis und der Zeitungssatz (bisher Aufgabe 2, Schritte a2-3 und a2-4); im
                   Fragenschritt auch a2b, wie viele keine gültige Antwort haben (Aufgaben-Abgleich 28.11.2026)
     Übung 3 (a3)  Wie lange dauert Arbeitslosigkeit? (bisher Aufgabe 3)
     Übung 4 (a4)  Wie viele liegen über dem Mittelwert? (bisher Aufgabe 4, Zusatz)
     Übung 5 (u5)  Dieselbe Frage, 30 andere Befragte (neu, Plan §3.5)
   Schritt-, Fragen- und Festlegungs-Ids bleiben; neu sind a5-*, u2-z, u5-z, u1-q, u2-q und die Aufgaben-Ids a5, u1, u2, u5.
   Weggefallen sind die Lesen-Schritte a1-2, a1-3 und a2-2 (ihr Auftrag steht jetzt im Code-Schritt davor), a1-5 und a2-4 (in den Fragenschritten
   u1-q und u2-q) und, nach der Gegenlesung, die Festlegung von Aufgabe 2 (a2-p; PREDICTIONS.a2 bleibt für die Atlas-Seite). Ihr Inhalt,
   der Anteil „weiß nicht“, steht im Kern in a2a; nach dem Kern wäre sie keine Vorhersage mehr (Aufgaben-Abgleich 28.11.2026).
   Im Lernpfad zeigen die Fragenschritte nur die Fragen aus KERN_FRAGEN (content.ts).
   Wird nach daten.js geladen; die Engine ruft window.KAPITEL(hilfen) einmal auf.
   Die Antwortprüfung mit Hinweisen je typischer falscher Zahl (special) und je Option (wrongBy) kommt aus
   bausteine.tsx (PRUEFEN, nutzt hintFor aus src/chapter/s03/content.ts). */
'use strict';
window.KAPITEL = ({ D, T, esc, warum, probier, denk }) => {
/* Dieses Kapitel hat keine Aufgabenbilder (D.SVG). Die Engine fragt in den „?“-Fenstern zuerst D.SVG[bild] ab; ohne leeres Objekt bricht das Öffnen ab. */
if (!D.SVG) D.SVG = {};

/* ---------- Texte aus content.ts an den Aufbau dieser Seite anpassen ----------
   Die Seite zählt „Erst festlegen“ als Schritt 1, und die Aufgaben sind neu geschnitten. Verweise auf „Grundlage …“ zeigen jetzt
   auf den Reiter „Verstehen“, die Werkstatt heißt hier Journal. Nur Texte werden getauscht, keine IDs, keine Zielwerte, kein Code. */
const tausche = (ziel, paare) => {
  const neu = s => paare.reduce((t, [a, b]) => t.split(a).join(b), s);
  const geh = o => {
    if (!o || typeof o !== 'object') return;
    for (const k of Object.keys(o)) { if (typeof o[k] === 'string') o[k] = neu(o[k]); else geh(o[k]); }
  };
  geh(ziel);
};
const VERSTEHEN = n => `„Verstehen zu Aufgabe ${n}“`;
const UEBUNG = n => `„Verstehen zu Übung ${n}“`;
tausche(D.QUESTIONS.a1, [['Vorlage aus Schritt 4', 'Vorlage aus Schritt 1']]);
tausche(D.QUESTIONS.a2, [['Vorlage aus Schritt 3', 'Vorlage aus Schritt 2']]);
tausche([D.QUESTIONS.a3, D.HINTS.a3], [
  ['(Grundlage 2)', `(${VERSTEHEN(2)})`],
  ['(Grundlage 3b)', `(${UEBUNG(3)})`],
  ['steht in Grundlage 2a', `steht in ${VERSTEHEN(2)}`],
  ['Für Aufgabe 1 zurück: Grundlage 3b.', `Für den Blick zurück auf Aufgabe 1: ${UEBUNG(3)}, Karte „Welche Mitte passt zu welcher Variable?“.`],
  // codebook() zeigt im Journal seit 28.11.2026 eine Tabelle wie der Viewer (nicht mehr Text).
  ['(in der Werkstatt als Text mit Wertelabels, in RStudio im Viewer)', '(im Journal und in RStudio im Viewer als Tabelle; die Fragen stehen in der Spalte Label)'],
]);
tausche([D.QUESTIONS.a4, D.HINTS.a4], [['Vorlage aus Schritt 2', 'Vorlage aus Schritt 3'], ['das Beispiel aus Grundlage 4', `das Beispiel aus ${UEBUNG(4)}`]]);
// Fehlerhilfe: Journal statt Werkstatt; das Komma-Beispiel nicht mit den Zahlen aus Übung 1 (sonst steht die Lösung von a1e da).
tausche(D.ERROR_HELP, [
  ['Startblock in „R lesen“', 'Startblock (oben im Journal, erklärt in „Werkzeug: R lesen“)'],
  [' (in RStudio und Werkstatt gleich)', ' (in RStudio und im Journal gleich)'],
  [' (in der Werkstatt: ', ' (im Journal: '],
  ['39.84 + 8.44', '29.70 + 18.27'], ['39,84 + 8,44', '29,70 + 18,27'],
]);
/* Endprüfung (27.11.2026, fallstricke 11 und 14): Keine Frage, keine Rückmeldung und keine Hilfe nennt die Antwort einer anderen Frage.
   Nur der Wortlaut im Lernpfad; die Atlas-Seite behält ihre Texte. Geprüft in src/chapter/s03/content.test.ts. */
const eine = (k, id) => D.QUESTIONS[k].find(q => q.id === id);
tausche(eine('a1', 'a1f'), [
  // Option und Rückmeldung ohne „48 %“: Im Block von Übung 1 steht a1e (48,28) daneben (Gegenlesung Aufgaben-Abgleich, Befund 7).
  ['(48 %) ', ''],
  ['Genau. 48 % sind knapp die Hälfte, nicht „die meisten“.', 'Genau. Knapp die Hälfte ist nicht „die meisten“.'],
  ['Und die Mitte (Median) liegt bei „gleichbleibend“.', 'Und „im Mittel“ wäre eine Aussage über die Mitte, nicht über die häufigste Antwort.'],
  ['Schlechter erwarten 48,28 %, also knapp weniger als die Hälfte.', 'Vergleich das mit deinem Anteil aus der Frage davor.'],
  ['Die Person in der Mitte (Median) erwartet „gleichbleibend“; „etwas schlechter“ ist nur die häufigste Antwort.', 'Die häufigste Antwort ist nicht automatisch die Mitte. Schau, wo der Median aus Aufgabe 1 lag.'],
]);
tausche(eine('a2', 'a2f'), [
  ['Stimmt, Valid % ist 24,8.', 'Stimmt, das ist Valid %.'],
  ['Ungenau: 24,8 % gilt nur für die 3.984 mit gültiger Antwort, von allen Befragten sind es 18,8 %.', 'Ungenau: Ein Viertel gilt nur für die Befragten mit gültiger Antwort, von allen Befragten sind es weniger.'],
]);
tausche(eine('a3', 'a3e'), [
  ['„Wer arbeitslos war, war im Schnitt gut ein Jahr ohne Arbeit (55 Wochen).“', '„Wer arbeitslos war, war typischerweise so lange ohne Arbeit, wie der Mittelwert angibt.“'],
  ['„Die Hälfte war höchstens ein halbes Jahr arbeitslos (Median 26 Wochen); wenige sehr lange Zeiten ziehen den Mittelwert auf 55 Wochen.“', '„Die Hälfte war höchstens so lange arbeitslos, wie der Median angibt; wenige sehr lange Zeiten ziehen den Mittelwert weit darüber.“'],
  ['Die Hälfte war höchstens 26 Wochen arbeitslos.', 'Vergleich ihn mit dem Median.'],
  ['54,7 und 26 liegen weit auseinander.', 'Vergleich deine beiden Zahlen aus den ersten Fragen: Liegen sie nah beieinander?'],
]);
tausche(eine('a3', 'a3f'), [['„Median „gleichbleibend“, dazu die Anteile: 48 % erwarten schlechter, 16 % besser.“', '„Den Median, dazu die Anteile der Kategorien.“']]);
tausche(eine('a4', 'a4b'), [['100 − 75,29 = 24,71 %, das sind 127 der 514 Befragten.', '100 minus Cum. % ergibt 24,71 %, das sind 127 Befragte.']]);
tausche(D.HINTS.a3, [['den Median „gleichbleibend“ und die Häufigkeiten', 'den Median und die Häufigkeiten']]);
// Hilfe in drei Stufen: Kern und neue Übungen aus HINTS_LERNPFAD (Übung 3 und 4 behalten die Hilfe der Atlas-Seite).
Object.assign(D.HINTS, D.HINTS_LERNPFAD);
const nimm = (liste, ids) => liste.filter(q => ids.includes(q.id));
const F = {
  a1: nimm(D.QUESTIONS.a1, D.KERN_FRAGEN.a1), a2: nimm(D.QUESTIONS.a2, D.KERN_FRAGEN.a2),
  u1: nimm(D.QUESTIONS.a1, D.KERN_FRAGEN.u1), u2: nimm(D.QUESTIONS.a2, D.KERN_FRAGEN.u2),
};

/* ---------- Festlegen: dieselben Vorhersagen (IDs a1 … a4), mit Auflösung nach den Fragen ---------- */
const festlegen = (id, aufloesung, fenster) => ({ id: id + '-p', art: 'festlegen', titel: 'Erst festlegen', pred: id, vorhersage: { ...D.PREDICTIONS[id], aufloesung }, mehr: [fenster] });
/** Gemeinsamer Satz der Festlegen-Fenster. */
const VERGLEICH = 'Es zählt nicht, ob du richtig liegst: Deine Festlegung ist der Vergleichspunkt, an dem du später merkst, ob dich das Ergebnis überrascht.';
const RECHNER = 'R als Taschenrechner (Sitzung 1, Übung 1): + addiert, * multipliziert';
const studio = () => warum('Lieber in RStudio?', 'Dann führst du dort vorher den Startblock aus (Pakete laden, ALLBUS einlesen). Danach kopierst du die Vorlage mit <b>Kopieren</b> in dein ⟪Skript|skript⟫.<pre>' + esc(T.start.code) + '</pre>', 'r1');

/* ---------- Aufgaben ---------- */
const TASKS = [
  { id: 'a1', n: 1, titel: 'Wie geht es der Wirtschaft in einem Jahr?', pflicht: true, grund: 'g1',
    frage: 'Erwarten die Befragten, dass es der Wirtschaft in Deutschland in einem Jahr besser oder schlechter geht?',
    ziel: 'du kannst aus einer Häufigkeitstabelle ablesen, wie viele gültig geantwortet haben, welche Erwartung am häufigsten ist (⟪Modus⟫) und wo die Mitte liegt (⟪Median⟫).',
    info: 'Der ALLBUS 2023 fragt, wie die wirtschaftliche Lage in Deutschland in einem Jahr sein wird, verglichen mit heute. Antworten von 1 „wesentlich besser“ bis 5 „wesentlich schlechter“. Die Variable heißt <code>ep04</code>.',
    infoMehr: [warum('Ungewichtet', 'Alle Zahlen in diesem Kapitel sind ungewichtet, genau wie die Ausgabe deiner Vorlagen. Gewichtet ändern sie sich etwas; das ist Thema in Sitzung 6.')],
    schritte: [
      festlegen('a1', 'Mehr erwarten eine schlechtere Lage: Allein „etwas schlechter“ (39,84 % der gültigen Antworten) ist häufiger als beide „besser“-Zeilen zusammen (16,33 %).',
        denk('Wie lege ich mich fest?', { grund: 'k1-turm',
          kurz: 'Du sagst vorher, ob mehr Befragte erwarten, dass die Wirtschaftslage in Deutschland in einem Jahr besser wird, oder mehr, dass sie schlechter wird. ' + VERGLEICH,
          denken: [
            'Lies die Frage genau: Es geht um die Lage in ganz Deutschland in einem Jahr, verglichen mit heute, nicht um die eigene Lage.',
            'Die Antworten reichen von 1 „wesentlich besser“ über „gleichbleibend“ bis 5 „wesentlich schlechter“.',
            'Wähl eine Antwort. Prüfen kannst du sie in Schritt 3, wenn du die „schlechter“-Zeilen mit den „besser“-Zeilen vergleichst.',
          ] })),
      { id: 'a1-z', art: 'bild', titel: 'Zum Anfassen: Befragte auszählen, die Häufigkeitstabelle wächst', baustein: 'AnfassenAuszaehlen', haken: 'Alle Teile erledigt',
        text: 'Bevor du die echte Tabelle liest, zählst du ein Beispiel mit 20 Befragten selbst aus. Erst sortierst du jede Person in die Zeile ihres Codes und bestimmst einen Anteil, dann suchst du Modus und Median. Jeder Teil ist eine kleine Aufgabe mit <b>Prüfen</b>; danach geht es mit <b>Weiter</b> voran.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k1-turm',
          kurz: 'Du zählst ein kleines Beispiel selbst aus: 20 Befragte, wie oft sie Bücher lesen. Jede Person kommt in die Zeile ihres Codes; so entsteht die <b>⟪absolute Häufigkeit|absolute-haeufigkeit⟫</b> (N), daraus ⟪Raw % und Valid %|relative-haeufigkeit⟫ und Cum. %. Danach suchst du ⟪Modus⟫ und ⟪Median⟫. Das Beispiel verrät nichts über die Wirtschaftslage.',
          denken: [
            'Achte beim Einsortieren darauf, wohin die Personen ohne gültige Antwort kommen.',
            'Für den Anteil: Durch wie viele teilst du, wenn nur die gültigen Antworten zählen?',
            'Für den Median: Welche Person steht in der Mitte der sortierten Reihe, und in welcher Zeile liegt sie?',
          ],
          verwechslung: 'Raw % und Valid % zählen dieselben Personen in der Zeile. Verschieden ist nur, durch wie viele geteilt wird.' })] },
      { id: 'a1-1', art: 'code', titel: 'Die echte Tabelle: gültig, Modus, Median', wk: ['a1'], bekannt: 'frequency() aus Sitzung 1',
        text: 'Wie verteilen sich die Antworten aller Befragten auf die fünf Erwartungen? Die fertige Vorlage zählt es aus: Führ sie im Journal aus. Lies die Tabelle dann wie im Beispiel: erst von unten, wie viele gültig geantwortet haben (<b>Total valid</b>) und wie viele fehlen (<b>Total missing</b>); dann den Modus (die Zeile mit dem größten N) und den Median (die erste Zeile, in der Cum. % die 50 erreicht). Den Mittelwert in der Kopfzeile lässt du hier liegen: Bei Kategorien wie „etwas“ und „wesentlich“ sind die Abstände nicht gleich groß.',
        mehr: [denk('Wie lese ich die Tabelle?', { grund: 'k1-spalten',
          kurz: '<code>allbus %&gt;% frequency(ep04)</code> heißt: Nimm den ALLBUS, und dann zähl aus, wie oft jede Antwort vorkommt. Oben stehen die ⟪gültigen Antworten|gueltige-werte⟫ 1 bis 5 mit N, Raw %, Valid % und Cum. %, darunter <b>Total valid</b>. Unter der Linie folgen die ⟪fehlenden Antworten|fehlende-werte⟫, jede mit Code und Grund, und <b>Total missing</b>.',
          denken: [
            'Lies die Vorlage als Satz, die ⟪Pipe|pipe⟫ als „und dann“: Welche Variable wird ausgezählt?',
            'Fang unten an: Such die Zeilen „Total valid“ und „Total missing“ und lies die Spalte N.',
            'Für den Modus: Geh die Spalte N durch und such die größte Zahl.',
            'Für den Median: Geh in der Spalte Cum. % von oben nach unten. In welcher Zeile erreichst du zum ersten Mal 50 oder mehr?',
          ],
          bild: 'FrequencyTable', bildtext: 'Die echte Tabelle einer anderen Frage, wie oft die Befragten Bücher lesen. Wähl eine Spalte und lies, was sie zählt.',
          verwechslung: 'Die Spalte <b>Value</b> ist der ⟪Code⟫, nicht die Anzahl. Und der Modus ist nicht die mittlere Zeile der Tabelle, sondern die Zeile mit dem größten N.' }),
          studio()] },
      { id: 'a1-6', art: 'fragen', titel: 'Ergebnis festhalten', fragen: F.a1,
        mehr: [denk('Wo lese ich das ab?', { grund: 'k1-ergebnis',
          kurz: 'Alle drei Antworten stehen in der Ausgabe von <code>frequency(ep04)</code>. Jede Frage hat ihren festen Ort.',
          denken: [
            '<b>Gültige Antworten:</b> Zeile „Total valid“, Spalte N.',
            '<b>Modus:</b> die Zeile mit dem größten N.',
            '<b>Median:</b> die erste Zeile, in der Cum. % die 50 erreicht.',
          ],
          verwechslung: 'Cum. % ist nicht der Anteil einer einzelnen Antwort, sondern aller Antworten bis einschließlich dieser Zeile.' })] },
    ],
    plenum: 'Erwarten die Befragten für ihre eigene wirtschaftliche Lage etwas anderes als für Deutschland? Schau mit ep06 nach (unter „Weiter, wenn du magst“) und bring eine Vermutung mit, woran ein Unterschied liegen könnte.',
    probier: { idee: 'Sehen die Befragten ihre eigene wirtschaftliche Lage in einem Jahr ähnlich?', code: T.frei_a1.code },
    ohneGrafik: 'Das Element in Schritt 2 ist ein Beispiel mit eingebauter Tabelle und Textfassung. Alle Zahlen der Aufgabe stehen in der Ausgabe von <code>allbus %&gt;% frequency(ep04)</code>.' },

  { id: 'a2', n: 2, titel: 'Wahlabsicht: zwei Prozentzahlen für dieselbe Partei', pflicht: true, grund: 'g2',
    frage: 'Wie groß ist die Union, je nachdem, wen du mitzählst, und warum fehlen so viele Antworten?',
    ziel: 'du kannst für eine Partei Raw % und Valid % nennen, jede mit ihrer ⟪Prozentbasis⟫, und sagen, aus welchem Grund die meisten Antworten fehlen.',
    info: 'Der ALLBUS fragt, welche Partei man wählen würde, wenn am nächsten Sonntag Bundestagswahl wäre. Die Variable heißt <code>pv01</code>. Hier fehlt fast ein Viertel der Antworten, aus fünf verschiedenen Gründen.',
    schritte: [
      { id: 'a2-z', art: 'bild', titel: 'Zum Anfassen: Wer zählt mit? Die Prozentbasis umschalten', baustein: 'AnfassenBasis', haken: 'Alle Teile erledigt',
        text: 'Bevor du die Wahlabsicht ausliest, probierst du am Beispiel aus Aufgabe 1 aus, wen du mitzählst: Schalt um, wer zur ⟪Prozentbasis⟫ gehört, und sieh, wie sich der Anteil und die Balken ändern. Dann wählst du aus, welche Basis zu welcher Spalte der Tabelle gehört, und prüfst.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k2-basis',
          kurz: 'Jede Prozentzahl hat eine <b>⟪Prozentbasis⟫</b>: alle, durch die du teilst. Am Beispiel mit 20 Befragten schaltest du um, wer mitzählt, und siehst, wie derselbe Zähler zu verschiedenen Prozent wird.',
          denken: [
            'Überleg vor dem Umschalten: Was passiert mit einem Bruch, wenn der Nenner wächst und der Zähler gleich bleibt?',
            'Achte darauf, wer beim Umschalten dazukommt und wer bleibt.',
            'Frag dich bei jeder Basis: Wie heißt diese Zahl in der Tabelle, Raw %, Valid % oder keine der beiden?',
          ],
          verwechslung: 'Eine andere Basis ändert keine Antwort, nur die Zahl, durch die du teilst.' })] },
      { id: 'a2-1', art: 'code', titel: 'Warum fehlen Antworten? Raw % und Valid %', wk: ['a2'], bekannt: 'frequency() aus Sitzung 1',
        text: 'Die Vorlage zählt die Wahlabsicht aus, genauso wie die Wirtschaftslage in Aufgabe 1. Führ sie im Journal aus und schau zuerst nach unten: Welche Gründe für eine fehlende Antwort gibt es, und welcher ist am häufigsten? Lies dann in der Zeile CDU-CSU zwei Prozentzahlen ab: Raw % (von allen Befragten) und Valid % (von den gültigen Antworten).',
        mehr: [denk('Was heißen die Codes und Spalten?', { grund: 'k2-gruende',
          kurz: 'Unter der Linie stehen die <b>⟪fehlenden Werte|fehlende-werte⟫</b>, kurz gesagt: Antworten, die nicht in die Auswertung eingehen. Jeder trägt einen ⟪Missing-Code|missing-code⟫ mit Grund, etwa −9 KEINE ANGABE, −8 WEISS NICHT oder −7 VERWEIGERT. <b>Raw %</b> teilt durch alle Befragten, <b>Valid %</b> nur durch die gültigen Antworten.',
          denken: [
            'Schau zuerst nach unten, unter die Linie: Lies jede Zeile, Code, Wertelabel, Zahl in N. Die größte Zahl gehört zum häufigsten Grund.',
            'Frag dich bei jedem Grund: Wurde die Person gefragt? Hat sie geantwortet?',
            'Such dann die Zeile CDU-CSU und lies die Spalten Raw % und Valid %.',
            'Je mehr Antworten fehlen, desto weiter liegen Raw % und Valid % auseinander. Passt das zu dem, was du unter der Linie gesehen hast?',
          ],
          bild: 'RegaleErklaert', bildtext: 'Drei Regale für fehlende Werte: nie gefragt (Studiendesign), nicht beantwortet (Befragte) oder beim Erfassen verloren.',
          verwechslung: 'Valid % heißt nicht „Prozent aller Befragten“: Wer fehlt, zählt dort nicht mit. Und −50 heißt nicht bei jeder Variable dasselbe: Bei der Wahlabsicht ist es NICHT WAHLBERECHTIGT.' })] },
      { id: 'a2-5', art: 'fragen', titel: 'Ergebnis festhalten', fragen: F.a2,
        mehr: [denk('Wo lese ich das ab?', { grund: 'k2-ergebnis',
          kurz: 'Alle drei Antworten stehen in der Ausgabe von <code>frequency(pv01)</code> aus Schritt 2.',
          denken: [
            '<b>Häufigster Grund:</b> unter der Linie, die größte Zahl in N.',
            '<b>Raw % und Valid %:</b> die Zeile CDU-CSU, die beiden Spalten.',
          ],
          verwechslung: 'Raw % und Valid % stehen in derselben Zeile nebeneinander. Lies die Spaltenköpfe, bevor du eine Zahl abschreibst.' }),
          warum('Und gewichtet?', 'Alle Zahlen hier sind ungewichtet. Mit Gewichtung kommt die CDU/CSU auf 25,81 % der gültigen Antworten; warum, zeigt Sitzung 6.')] },
    ],
    plenum: 'Wer gehört in die Basis einer Wahlumfrage: alle Befragten, nur die mit gültiger Antwort oder noch andere? Bringt einen Satz mit, für wen eure Zahl gilt.',
    probier: { idee: 'Bei welcher Frage sagen besonders viele „weiß nicht“?', code: T.frei_a2.code },
    ohneGrafik: 'Das Element in Schritt 1 hat eine Textfassung und „Werte als Tabelle“. Alle Zahlen der Aufgabe stehen in <code>allbus %&gt;% frequency(pv01)</code>.' },

  { id: 'a5', n: 3, titel: 'Wo liegt die Mitte? Mittelwert und Median', pflicht: true, grund: 'ga5',
    frage: 'Wie viele Stunden arbeiten die Befragten pro Woche, und welche Zahl beschreibt die Mitte?',
    ziel: 'du hast den ⟪Mittelwert⟫ als Schwerpunkt selbst eingezeichnet, kannst sagen, was eine ⟪Abweichung⟫ ist und warum ein ⟪Ausreißer⟫ den Mittelwert zieht, den Median kaum, und hast Mittelwert und Median mit <code>describe()</code> abgelesen.',
    info: 'Wer berufstätig ist, gibt im ALLBUS an, wie viele Stunden er oder sie pro Woche arbeitet. Die Variable heißt <code>dw15</code>; die Antwort ist eine Zahl in Stunden.',
    schritte: [
      { id: 'a5-z', art: 'bild', titel: 'Zum Anfassen: die Wippe', baustein: 'AnfassenWippe', haken: 'Alle Teile erledigt',
        text: 'Bevor du die echten Arbeitsstunden ausliest, baust du an zehn Personen selbst auf, wo die Mitte liegt: Erst ziehst du den Drehpunkt einer Wippe auf den Mittelwert, dann prüfst du, was ein einzelner sehr hoher Wert bewirkt. Jeder Teil ist eine kleine Aufgabe mit <b>Prüfen</b>; danach geht es mit <b>Weiter</b> voran.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'km-wippe',
          kurz: 'Der <b>⟪Mittelwert⟫</b> ist der Schwerpunkt der Werte: Leg jede Person als Gewicht auf eine Wippe, dann ist sie am Mittelwert im Gleichgewicht. Der ⟪Median⟫ ist der Wert der Person in der Mitte der sortierten Reihe. Das Beispiel verrät nichts über die echten Arbeitsstunden.',
          denken: [
            'Schau, wo die meisten Punkte liegen, und wo einzelne weit draußen.',
            'Gewichte weit außen ziehen stärker als Gewichte nah am Drehpunkt.',
            'Nach einem falschen Versuch zeigen Pfeile, wie weit jede Person von deinem Drehpunkt weg ist: Sind links und rechts zusammen gleich lang?',
            'Beim Ausreißer: Was ändert sich an der Summe der Stunden, und was an der Person in der Mitte?',
          ],
          verwechslung: 'Der Mittelwert liegt nicht dort, wo gleich viele Personen links und rechts stehen; das ist der Median. Am Mittelwert sind die Abstände links und rechts zusammen gleich lang.' })] },
      { id: 'a5-1', art: 'code', titel: 'Mittelwert und Median der Arbeitsstunden', wk: ['a5'], neu: true,
        text: 'Jetzt die echten Arbeitsstunden. Führ die Vorlage im Journal aus; sie hat drei Teile. Der erste schlägt <code>dw15</code> mit <code>codebook()</code> im ⟪Codebuch⟫ nach: Kursiv unter dem Trennstrich steht, warum so vielen eine Angabe fehlt. Eine Häufigkeitstabelle hätte über hundert Zeilen, eine je Stundenzahl. Darum fasst der zweite Teil die Stunden mit einem neuen Werkzeug zusammen: <code>describe()</code> nennt wenige Kennwerte. Lies dort <b>Mean</b> (Mittelwert) und <b>Median</b> ab. Einen Mittelwert darfst du hier rechnen: Die Stunden sind ⟪metrisch⟫, eine Stunde ist überall gleich lang. Das ⟪Skalenniveau⟫ kennst du aus Sitzung 2. Der dritte Teil behält mit <code>filter()</code> nur die Befragten aus den neuen Bundesländern (<code>eastwest == 2</code>) und beschreibt ihre Stunden genauso: Liegt der Mittelwert auch dort unter dem Median? Die Fragen in Schritt 3 gelten für alle Befragten, also für die erste Ausgabe von <code>describe()</code>.',
        mehr: [denk('Wie lese ich die Ausgabe?', { grund: 'km-describe',
          kurz: '<code>describe()</code> fasst eine Variable mit Zahlen in einer Zeile zusammen. Für die Mitte schaust du auf <b>Mean</b> (Mittelwert) und <b>Median</b>, für die Basis auf <b>N</b> (die ⟪Fallzahl⟫: wie viele gültige Werte eingehen) und <b>Missing</b> (wie viele fehlen).',
          denken: [
            'Erster Teil, die Zeile im Codebuch: In der Spalte Label steht das ⟪Variablenlabel⟫, in Values nur ein Bereich (zu viele verschiedene Stundenzahlen für eine Liste). Unter dem Trennstrich steht jeder Grund für eine fehlende Angabe, seine Anzahl rechts in der Spalte Freq.',
            'Zweiter Teil: Such die Spaltenköpfe Mean und Median und lies die Zahl darunter.',
            'Lies Kommazahlen richtig: R schreibt drei Nachkommastellen mit Punkt; 2.342 heißt 2,342, 2.000 heißt 2.',
            'Dritter Teil: <code>filter()</code> behält nur die Fälle, bei denen in <code>eastwest</code> der Code 2 steht (NEUE BUNDESLAENDER), und legt sie unter <code>osten</code> ab. Vergleiche Mean und Median dieser zweiten Ausgabe mit der ersten.',
            'Die Spalte SD liest du in Sitzung 4, ebenso Range, IQR und Skewness.',
          ],
          bild: 'DescribeOutput', bildtext: 'Ein anderes Beispiel: <code>describe(dh04)</code>, die Zahl der Personen im Haushalt, für alle Befragten.',
          verwechslung: 'N in <code>describe()</code> ist nicht die Zahl aller Befragten, sondern die Zahl der gültigen Werte. Alle Befragten sind N plus Missing.',
          zusatz: 'TNZ: FILTER im Codebuch und <code>filter()</code> in R teilen nur das Wort. TNZ: FILTER heißt: Eine frühere Frage hat die Person ausgeschlossen, hier, weil sie nicht berufstätig ist. Mit <code>filter()</code> wählst du selbst Fälle aus (Sitzung 2).' }),
          studio()] },
      { id: 'a5-q', art: 'fragen', titel: 'Ergebnis festhalten', fragen: D.QUESTIONS_LERNPFAD.a5,
        mehr: [denk('Wo lese ich das ab, und warum?', { grund: 'km-ergebnis',
          kurz: 'Die erste Antwort steht in der Ausgabe von <code>describe(dw15)</code>. Die zweite begründest du mit der Wippe aus Schritt 1.',
          denken: [
            '<b>Mittelwert:</b> die Spalte Mean.',
            '<b>Warum unter dem Median:</b> Wo liegen bei den Arbeitsstunden die Werte, die weit von der Mitte entfernt sind? Wie hat der Ausreißer auf der Wippe den Mittelwert bewegt?',
          ],
          verwechslung: 'Der Median ist nicht die Mitte der Skala, sondern der Wert der Person in der Mitte der sortierten Reihe.' })] },
    ],
    plenum: 'Wann würdet ihr in einem Bericht den Median nennen, wann den Mittelwert? Bringt ein Beispiel mit, bei dem beide weit auseinanderliegen.',
    probier: { idee: 'Mit wie vielen Jahren haben die Befragten ihren Beruf aufgegeben?', code: T.frei_a5.code },
    ohneGrafik: 'Die Wippe in Schritt 1 hat eine Textfassung und „Werte als Tabelle“. Alle Zahlen der Aufgabe stehen in der Ausgabe von <code>allbus %&gt;% describe(dw15)</code>.' },

  { id: 'u1', n: 4, uebung: true, titel: 'Wie viele erwarten eine schlechtere Lage?', grund: 'gu1',
    frage: 'Wie viel Prozent der Befragten erwarten eine schlechtere Wirtschaftslage, wie viele Antworten fehlen dabei, und welcher Satz beschreibt das richtig?',
    ziel: 'du hast zwei Kategorien zu einem Anteil zusammengefasst, abgelesen, wie viele Antworten fehlen, und geprüft, welcher Satz zur Tabelle passt.',
    info: 'Du arbeitest mit der Tabelle von <code>allbus %&gt;% frequency(ep04)</code> aus Aufgabe 1 weiter.',
    schritte: [
      { id: 'a1-4', art: 'code', titel: 'Zwei Kategorien zusammenfassen', wk: ['a1r'], bekannt: RECHNER,
        text: 'Für „schlechter“ gibt es keine eigene Zeile. Du fasst zwei Kategorien zusammen, indem du ihre Anteile addierst; R dient dabei als Taschenrechner. Die Vorlage zeigt, wie das geht: Sie zählt die Valid % der beiden „besser“-Zeilen zusammen und kommt auf 16.33, genau die Zahl in Cum. % bei ETWAS BESSER. Tausch im Journal die beiden markierten Zahlen gegen die Valid % von ETWAS SCHLECHTER und WESENTL. SCHLECHTER aus deiner Tabelle in Aufgabe 1.',
        mehr: [denk('Warum Valid %?', { grund: 'k1-rechnen',
          kurz: '„Etwas schlechter“ und „wesentlich schlechter“ sind zwei Kategorien. Du zählst ihre Anteile zusammen, mit R als Taschenrechner. Gefragt ist der ⟪Anteil|relative-haeufigkeit⟫ der gültigen Antworten, darum nimmst du <b>Valid %</b>.',
          denken: [
            'Lies die Vorlage: Sie zählt die Valid % der beiden „besser“-Zeilen zusammen. Vergleiche ihr Ergebnis mit Cum. % bei ETWAS BESSER.',
            'Such in deiner Tabelle aus Aufgabe 1 die Zeilen ETWAS SCHLECHTER und WESENTL. SCHLECHTER, Spalte Valid %.',
            'Tausch die beiden markierten Zahlen gegen diese Werte und führ die Zeile aus.',
            'Zur Kontrolle geht es auch von oben, mit Cum. %: 100 minus Cum. % der Zeile direkt über ETWAS SCHLECHTER.',
          ],
          verwechslung: 'Raw % teilt durch alle 5.246 Befragten, auch durch die ohne gültige Antwort. Valid % teilt nur durch die, die geantwortet haben.' }),
          warum('Komma oder Punkt?', 'Kommazahlen schreibst du in R mit Punkt, etwa <code>15.67</code>. Mit Komma meldet R einen Fehler.', 'r2')] },
      { id: 'u1-q', art: 'fragen', titel: 'Deuten und festhalten: Wer fehlt, welcher Satz passt?', fragen: F.u1,
        text: 'Valid % rechnet nur mit den gültigen Antworten. Wie viele fehlen? Lies in deiner Tabelle aus Aufgabe 1 die Tabelle von unten: die Zeile Total missing und die Gründe darüber. Dann: Welcher Satz beschreibt die Tabelle richtig? Achte darauf, was „die meisten“ heißt und wo die Mitte liegt. Die Zahl für die schlechtere Lage ist das Ergebnis deiner Vorlage aus Schritt 1.',
        mehr: [denk('Worauf achten?', { grund: 'k1-satz',
          kurz: 'Ein Satz über eine Tabelle stimmt nur, wenn seine Wörter zu den Zahlen passen. Drei Dinge entscheiden: was „die meisten“ heißt, was „im Mittel“ meint und für wen ein Anteil gilt.',
          denken: [
            '<b>Fehlende Antworten:</b> in der Tabelle aus Aufgabe 1 unter der Linie, Zeile Total missing, Spalte N. Die Zeilen darüber nennen die Gründe.',
            '<b>Schlechtere Lage:</b> das Ergebnis deiner Vorlage aus Schritt 1, in Valid %.',
            'Was müsste gelten, damit „die meisten“ stimmt? Leg dein Ergebnis daneben.',
            'Was meint „im Mittel“? Denk an Modus und Median aus Aufgabe 1.',
            'Für wen gilt ein Anteil in Valid %, und von wem spricht der Satz?',
          ],
          verwechslung: 'Modus und Median können verschiedene Kategorien sein: Die häufigste Antwort ist nicht automatisch die Antwort in der Mitte.' })] },
    ],
    ohneGrafik: 'Diese Übung hat keine Grafik. Alle Zahlen stehen in <code>allbus %&gt;% frequency(ep04)</code> und in der Ausgabe der Vorlage.' },

  { id: 'u2', n: 5, uebung: true, titel: 'Wer soll mitzählen? Eine eigene Basis', grund: 'gu2',
    frage: 'Wie groß ist die Union, wenn alle Wahlberechtigten zählen, wie groß sind die Unentschlossenen, wenn sie mitzählen, und welcher Satz ist ehrlich?',
    ziel: 'du hast für die Wahlabsicht eine eigene ⟪Prozentbasis⟫ festgelegt und gerechnet, abgelesen, wie viele keine gültige Antwort haben, und kannst begründen, welche Zahl zu welchem Satz passt.',
    info: 'Du arbeitest mit der Tabelle von <code>allbus %&gt;% frequency(pv01)</code> aus Aufgabe 2 weiter.',
    schritte: [
      { id: 'u2-z', art: 'bild', titel: 'Zum Anfassen: Wer darf wählen?', baustein: 'AnfassenWahlabsicht', haken: 'Alle Teile erledigt',
        text: 'Die echte Wahlabsicht mit allen Gründen für fehlende Antworten: Du schaltest die Gründe so zu, dass die Basis zu einer Wahlumfrage passt, und prüfst. Das Element öffnet sich, sobald die Fragen von Aufgabe 2 richtig sind.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'ku2-wahl',
          kurz: 'Jeder Grund für eine fehlende Antwort ist ein Schalter. Zugeschaltet zählt er zur ⟪Prozentbasis⟫; der Zähler, die CDU/CSU, bleibt derselbe.',
          denken: [
            'Wer darf wählen? Geh die fünf Gründe einzeln durch.',
            'Was heißt „weiß nicht“ bei einer Wahlabsicht: Darf diese Person wählen?',
            'Schau, wie der Anteil wandert, wenn du einen Grund zuschaltest.',
          ],
          verwechslung: 'Fehlend heißt nicht „darf nicht wählen“. Nur ein Grund sagt das.' })] },
      { id: 'a2-3', art: 'code', titel: 'Die Unentschlossenen: eine eigene Basis in R', wk: ['a2r'], bekannt: RECHNER, baustein: 'DreiBasen',
        text: 'Eine eigene Basis rechnest du auch in R aus: Die Unentschlossenen („weiß nicht“) sollen mitzählen, weil auch sie eine Aussage machen. Die Basis ist dann 3.984 gültige plus 603 „weiß nicht“. Den Anteil rechnet R als Taschenrechner; die Vorlage rechnet so für CDU/CSU. Tausch im Journal die markierte Zahl gegen die Zahl der „weiß nicht“-Antworten: Wie groß sind die Unentschlossenen auf dieser Basis?',
        mehr: [denk('Wozu die Klammer?', { grund: 'k2-eigen',
          kurz: 'Passt keine Spalte der Tabelle, legst du die Basis selbst fest: eine <b>eigene Basis</b>. Vor dem Schrägstrich steht der <b>Zähler</b>: die ⟪absolute Häufigkeit|absolute-haeufigkeit⟫ der Kategorie, deren Anteil du willst. Dahinter steht in Klammern die Basis; die Klammer sorgt dafür, dass R erst die Basis zusammenzählt und dann teilt.',
          denken: [
            'Lies die Vorlage: Wer steht im Zähler, wer in der Basis?',
            'Tausch nur den Zähler gegen die Zahl der „weiß nicht“-Antworten aus deiner Tabelle.',
            'Lass die Basis, wie sie ist: Die Unentschlossenen gehören selbst zu der Basis, die du festgelegt hast.',
            'Führ die Zeile aus und lies das Ergebnis als Prozent.',
          ],
          bild: 'ThreeBases', bildtext: 'Ein anderes Beispiel, <code>st01</code>: dieselben 1.463 Antworten „kommt darauf an“, geteilt durch drei verschiedene Basen.',
          verwechslung: 'Ohne Klammer gilt Punkt vor Strich: R teilt dann nur durch die gültigen und zählt danach etwas dazu. Die Klammer um die Basis gehört immer dazu.' })] },
      { id: 'u2-q', art: 'fragen', titel: 'Deuten und festhalten: der Zeitungssatz', fragen: F.u2,
        text: 'Wie viele Befragte haben bei der Wahlabsicht keine gültige Antwort? Das steht in deiner Tabelle aus Aufgabe 2 in der Zeile Total missing. Wie groß sind die Unentschlossenen auf deiner eigenen Basis? Und eine Zeitung schreibt: „Ein Viertel der Befragten würde die Union wählen.“ Passt das?',
        mehr: [denk('Worauf achten?', { grund: 'k2-satz',
          kurz: 'Prozentzahlen mit verschiedenen Basen sagen Verschiedenes. Ob ein Satz passt, entscheiden seine Wörter: Für wen behauptet er die Zahl?',
          denken: [
            '<b>Keine gültige Antwort:</b> in der Tabelle aus Aufgabe 2 unter der Linie, Zeile Total missing, Spalte N.',
            '<b>Eigene Basis:</b> das Ergebnis deiner Vorlage aus Schritt 2, mit getauschtem Zähler.',
            'Lies den Zeitungssatz Wort für Wort: Wen meint „der Befragten“?',
            'Such unter deinen Prozentzahlen für CDU/CSU die, die zu „ein Viertel“ passen könnte. Mit welcher Basis wurde sie gerechnet?',
            'Frag dich: Passt die Basis der Zahl zu den Befragten, von denen der Satz spricht?',
          ] })] },
    ],
    plenum: 'Sollen die Unentschlossenen in einer Wahlumfrage mitzählen? Bringt einen Satz mit, für wen eure Zahl gilt.',
    ohneGrafik: 'Das Element in Schritt 1 hat eine Textfassung und „Werte als Tabelle“. Alle Zahlen stehen in <code>allbus %&gt;% frequency(pv01)</code> und in der Ausgabe der Vorlage.' },

  { id: 'a3', n: 6, uebung: true, titel: 'Wie lange dauert Arbeitslosigkeit?', grund: 'g3',
    frage: 'Wie lange waren Menschen ohne Arbeit, und welche Zahl beschreibt das ehrlich?',
    ziel: 'du kannst Mittelwert, Median und N einer Variable ablesen, sagen, wer in diesen Zahlen fehlt, und begründen, welche Zahl die typische Dauer besser beschreibt.',
    info: 'Der ALLBUS fragt alle, die in Voll- oder Teilzeit berufstätig sind, ob sie in den letzten zehn Jahren arbeitslos waren. Wer ja sagt, wird gefragt, wie lange. Die Antwort steht in Wochen in der Variable <code>dw19</code>.',
    schritte: [
      festlegen('a3', 'Der Mittelwert (54,7 Wochen) liegt deutlich über dem Median (26 Wochen), er ist gut doppelt so groß.',
        denk('Wie lege ich mich fest?', { grund: 'k3-reihe',
          kurz: 'Du legst fest, wo der Mittelwert der Arbeitslosigkeitsdauer im Vergleich zum Median liegt, bevor du rechnest. ' + VERGLEICH,
          denken: [
            'Erinnere dich an die Wippe aus Aufgabe 3: Der <b>⟪Mittelwert⟫</b> ist der Schwerpunkt aller Werte, der <b>⟪Median⟫</b> der Wert der Person in der Mitte der sortierten Werte.',
            'Wie könnte die ⟪Verteilung⟫ der Wochenzahlen aussehen: eher gleichmäßig um eine Mitte oder mit wenigen sehr langen Zeiten?',
            'Wähl eine Antwort. Ob sie stimmt, siehst du in Schritt 2.',
          ],
          verwechslung: '„Durchschnitt“ und „Mitte“ sind nicht dasselbe: Der Durchschnitt ist der Mittelwert, die Mitte der Median.' })),
      { id: 'a3-1', art: 'code', titel: 'Mittelwert, Median und Fallzahl', wk: ['a3'], bekannt: 'describe() aus Aufgabe 3',
        text: 'Wo liegt die Mitte der Dauer? In einer Häufigkeitstabelle bekäme jede Wochenzahl eine eigene Zeile. <code>describe()</code> aus Aufgabe 3 fasst die Dauer in wenigen Kennwerten zusammen. Führ die Vorlage im Journal aus und lies Mean, Median, N und Missing ab.',
        mehr: [denk('Wie schreibt R die Zahlen?', { grund: 'k3-describe',
          kurz: '<code>describe()</code> fasst eine Variable mit Zahlen in wenigen Kennwerten zusammen. Für die Mitte schaust du auf <b>Mean</b> (Mittelwert) und <b>Median</b>, für die Basis auf <b>N</b> (die ⟪Fallzahl⟫: wie viele gültige Werte eingehen) und <b>Missing</b> (wie viele fehlen).',
          denken: [
            'Lies die Vorlage als Satz: Welche Variable wird beschrieben?',
            'Such in der Ausgabe die Spaltenköpfe Mean, Median, N und Missing und lies die Zahl darunter.',
            'Lies Kommazahlen richtig: R schreibt drei Nachkommastellen mit Punkt; 2.342 heißt 2,342, 2.000 heißt 2. N und Missing sind ganze Zahlen.',
            'Die Spalte SD liest du in Sitzung 4, ebenso Range, IQR und Skewness.',
          ],
          bild: 'DescribeOutput', bildtext: 'Ein anderes Beispiel: <code>describe(dh04)</code>, die Zahl der Personen im Haushalt, für alle Befragten.',
          verwechslung: 'N in <code>describe()</code> ist nicht die Zahl aller Befragten, sondern die Zahl der gültigen Werte. Alle Befragten sind N plus Missing.' })] },
      { id: 'a3-2', art: 'code', titel: 'Wer fehlt?', wk: ['a3f'], bekannt: 'frequency() aus Sitzung 1',
        text: 'Bei 4.732 Befragten fehlt die Dauer. Warum? <code>describe()</code> sagt es nicht. Die Häufigkeitstabelle derselben Variable zeigt es ganz unten. Sie ist lang, weil jede Wochenzahl eine eigene Zeile hat.',
        mehr: [denk('Wo stehen die Gründe?', { grund: 'k3-wer',
          kurz: '<code>describe()</code> meldet unter Missing nur, wie viele fehlen, nicht warum. Die Gründe zeigt die Häufigkeitstabelle derselben Variable, ganz unten unter der Linie, jeder mit Code und Anzahl.',
          denken: [
            'Geh in der Ausgabe ganz nach unten, unter die gültigen Wochenzahlen.',
            'Lies jede Zeile unter der Linie: Code, Grund, Zahl in N. Welcher Code steht bei den meisten?',
            'Erinnere dich an den Weg durch den Fragebogen: Wer wurde überhaupt nach der Dauer gefragt?',
            'Was die Codes heißen, zeigen die drei Regale in „Verstehen zu Aufgabe 2“.',
          ],
          verwechslung: 'Missing in <code>describe()</code> ist kein Grund, sondern eine Summe. Welche Codes dahinterstecken, zeigt nur <code>frequency()</code>.' }),
          probier('Wie lauten die beiden Fragen?', '<code>codebook()</code> zeigt eine Tabelle mit zwei Zeilen: erst die Frage, ob jemand in den letzten zehn Jahren arbeitslos war (dw18), dann die Frage, wie lange (dw19). Die Fragen stehen in der Spalte Label.', 'codebook(allbus, dw18, dw19)', 'a3')] },
      { id: 'a3-3', art: 'lesen', titel: 'Mittelwert und Median vergleichen',
        text: 'Vergleiche Mittelwert und Median. Was zieht den Mittelwert so weit nach oben? Ein Blick ans Ende der gültigen Zeilen in der Tabelle aus Schritt 3 hilft: Die längsten Zeiten reichen bis 520 Wochen, das sind zehn Jahre.',
        mehr: [denk('Was zieht den Mittelwert?', { grund: 'k3-schief',
          kurz: 'Der Mittelwert zählt jeden Wert zusammen, auch die wenigen sehr großen, wie der Ausreißer auf der Wippe in Aufgabe 3. Der Median schaut nur auf die Person in der Mitte der sortierten Werte. Darum können beide weit auseinanderliegen.',
          denken: [
            'Leg Mittelwert und Median aus Schritt 2 nebeneinander: Wie weit liegen sie auseinander?',
            'Schau in der Tabelle aus Schritt 3 ans Ende der gültigen Zeilen: Wie lang sind die längsten Zeiten, und wie viele Befragte stehen dort?',
            'Frag dich: Was würde mit jeder der beiden Zahlen passieren, wenn diese längsten Zeiten fehlten?',
          ],
          bild: 'HaushaltsReihe', bildtext: 'Ein Beispiel mit neun Haushalten. Der letzte Schritt zeigt, was ein einzelner großer Wert mit Mittelwert und Median macht.',
          verwechslung: 'Ein großer Abstand zwischen Mittelwert und Median ist kein Rechenfehler: Beide sind richtig gerechnet, sie beschreiben nur Verschiedenes.' })] },
      { id: 'a3-4', art: 'lesen', titel: 'Deuten: ein Satz für den Bericht',
        text: 'Welcher Satz gehört in einen Bericht? Und zum Schluss ein Blick zurück auf Aufgabe 1: Was machst du mit dem Mittelwert in der Kopfzeile von <code>frequency(ep04)</code>? Die Antwortmöglichkeiten stehen im nächsten Schritt.',
        mehr: [denk('Welche Mitte passt?', { grund: 'k3-skala',
          kurz: 'Welche Mitte in einen Bericht gehört, hängt vom <b>⟪Skalenniveau⟫</b> ab, kurz gesagt: davon, was die Codes einer Variable bedeuten. Zwei Fragen entscheiden: Haben die Codes eine Reihenfolge? Und sind die Abstände zwischen ihnen gleich groß?',
          denken: [
            'Für den Satz zur Dauer: Prüf jeden Satz an deinen Zahlen aus Schritt 2 und an deinem Vergleich aus Schritt 4.',
            'Für <code>ep04</code> aus Aufgabe 1: Geh die beiden Fragen durch. Haben „wesentlich besser“ bis „wesentlich schlechter“ eine Reihenfolge? Sind die Abstände zwischen den Kategorien gleich groß?',
          ],
          bild: 'ScaleLevels', bildtext: 'Welche Mitte zu welchem Skalenniveau passt, an Beispielen, die nicht die Variablen der Aufgaben sind.',
          verwechslung: 'Eine Zahl im Datensatz macht eine Variable nicht metrisch. Auch Parteien sind im ALLBUS als Zahlen gespeichert.' })] },
      { id: 'a3-5', art: 'fragen', titel: 'Ergebnis festhalten', fragen: 'a3',
        mehr: [denk('Wo lese ich das ab?', { grund: 'k3-ergebnis',
          kurz: 'Die Kennwerte stehen in <code>describe(dw19)</code>, die Gründe ganz unten in <code>frequency(dw19)</code>. Die letzten beiden Fragen begründest du mit deinen Überlegungen aus Schritt 4 und 5.',
          denken: [
            '<b>Mittelwert und Median:</b> in <code>describe(dw19)</code> die Spalten Mean und Median.',
            '<b>N:</b> dieselbe Ausgabe, Spalte N, nicht Missing und nicht alle Befragten.',
            '<b>Warum die Dauer fehlt:</b> der Code, der ganz unten in <code>frequency(dw19)</code> bei den meisten steht.',
            '<b>Typische Dauer und Bericht zu <code>ep04</code>:</b> dein Vergleich aus Schritt 4 und die zwei Fragen zum Skalenniveau aus Schritt 5.',
          ],
          verwechslung: 'Mean und Median stehen in derselben Zeile nebeneinander. Lies die Spaltenköpfe, bevor du eine Zahl abschreibst.' })] },
    ],
    plenum: 'Eine Zeitung schreibt: „Arbeitslose bleiben im Schnitt über ein Jahr ohne Job.“ Was ist richtig daran, was fehlt? Denkt an den Median und daran, wer gefragt wurde: Wer gerade arbeitslos ist, steht nicht in dw19.',
    probier: { idee: 'Waren Frauen anders lange arbeitslos als Männer?', code: T.frei_a3.code },
    ohneGrafik: 'Diese Übung hat keine Grafik. Alle Zahlen stehen in der Ausgabe der beiden Vorlagen.' },

  { id: 'a4', n: 7, uebung: true, titel: 'Wie viele liegen über dem Mittelwert?', grund: 'g4',
    frage: 'Wie viele waren länger arbeitslos als im Mittel?',
    ziel: 'du kannst mit Cum. % bestimmen, wie viel Prozent über dem Mittelwert liegen, und sagen, was das über die Verteilung verrät.',
    info: 'In Übung 3 lag der Mittelwert der Arbeitslosigkeitsdauer bei 54,7 Wochen. Liegt die Hälfte darüber?',
    schritte: [
      festlegen('a4', 'Über dem Mittelwert liegen 24,71 %, das sind 127 der 514 Befragten: deutlich weniger als die Hälfte.',
        denk('Wie lege ich mich fest?', { grund: 'k4-cum',
          kurz: 'Du schätzt, wie viel Prozent der Befragten länger arbeitslos waren als der Durchschnitt, also über dem ⟪Mittelwert⟫ liegen. ' + VERGLEICH,
          denken: [
            'Schätz, wie viele Befragte wohl länger arbeitslos waren als der Mittelwert aus Übung 3.',
            'Wähl eine Antwort. Ob sie stimmt, siehst du in Schritt 3.',
          ] })),
      { id: 'a4-1', art: 'code', titel: 'Wer liegt unter dem Mittelwert?', wk: ['a4'],
        text: 'Die Vorlage zeigt die Häufigkeitstabelle der Wochen, dieselbe wie in Übung 3. Geh in der Spalte Value nach unten bis zur letzten Wochenzahl unter dem Mittelwert 54,7. Welche Zahl steht dort in Cum. %?',
        mehr: [denk('Welche Zeile genau?', { grund: 'k4-zeile',
          kurz: 'In der Spalte Value stehen die Wochenzahlen der Größe nach. Der Mittelwert ist selbst keine Wochenzahl, die jemand angegeben hat. Gesucht ist die größte Wochenzahl unter dem Mittelwert, die in der Tabelle steht, und in ihrer Zeile die Zahl in <b>⟪Cum. %|kumulierte-haeufigkeit⟫</b>.',
          denken: [
            'Geh in der Spalte Value nach unten, bis die Wochenzahlen den Mittelwert überschreiten.',
            'Nimm die Zeile direkt davor: die letzte Wochenzahl unter dem Mittelwert.',
            'Prüf: Steht zwischen dieser Zeile und dem Mittelwert noch eine Wochenzahl? Dann ist es noch nicht die letzte.',
            'Lies in dieser Zeile die Spalte Cum. %.',
          ],
          verwechslung: 'Die erste Zeile über dem Mittelwert ist eine zu weit: Dann zählst du schon Menschen über dem Mittelwert mit.' })] },
      { id: 'a4-2', art: 'code', titel: 'Wer liegt darüber?', wk: ['a4r'], bekannt: RECHNER,
        text: 'Wer über dem Mittelwert liegt, ist der Rest bis 100: 100 minus diese Zahl. R rechnet es als Taschenrechner. Die Vorlage rechnet das Beispiel aus „Verstehen zu Übung 4“ (Personen im Haushalt). Tausch im Journal die markierte Zahl gegen deinen Wert aus Schritt 2.',
        mehr: [denk('Warum 100 minus?', { grund: 'k4-cum',
          kurz: '<b>Cum. %</b> sagt, wie viel Prozent höchstens bis zu einem Wert kommen. Wer darüber liegt, ist der Rest bis 100. Die Vorlage rechnet das für das Beispiel mit den Personen im Haushalt.',
          denken: [
            'Lies die Vorlage: <code>100 - 67.42</code> rechnet das Haushaltsbeispiel.',
            'Tausch die markierte Zahl gegen deinen Cum.-%-Wert aus Schritt 2, mit Punkt statt Komma.',
            'Führ die Zeile aus und lies das Ergebnis: So viel Prozent liegen über dem Mittelwert.',
          ],
          bild: 'HaushaltsStreifen', bildtext: 'Das Beispiel aus der Vorlage, Personen im Haushalt: Die Klammern zeigen, wer höchstens beim Mittelwert liegt und wer darüber.',
          verwechslung: 'Das Ergebnis der unveränderten Vorlage gehört zum Haushaltsbeispiel, nicht zur Arbeitslosigkeit.' })] },
      { id: 'a4-3', art: 'fragen', titel: 'Ergebnis festhalten', fragen: 'a4',
        mehr: [denk('Was verrät das?', { grund: 'k4-zeile',
          kurz: 'Zwei Zahlen hast du schon. Die dritte Frage deutest du: Was sagt dein Ergebnis über die ⟪Verteilung⟫ der Dauer?',
          denken: [
            '<b>Cum. %:</b> dein Wert aus Schritt 2.',
            '<b>Über dem Mittelwert:</b> das Ergebnis deiner Rechnung aus Schritt 3.',
            '<b>Was das zeigt:</b> Vergleiche dein Ergebnis mit der Hälfte. Denk an Mittelwert und Median aus Übung 3 und an das Haushaltsbeispiel.',
          ],
          verwechslung: 'Cum. % zählt bis einschließlich der Zeile: Die Zeile selbst gehört zu „höchstens“, nicht zu „darüber“.' })] },
    ],
    probier: { idee: 'In welcher Kategorie liegt der Median, wenn die Wochen in sechs Kategorien zusammengefasst sind?', code: T.frei_a4.code },
    ohneGrafik: 'Diese Übung hat keine Grafik. Alle Zahlen stehen in <code>allbus %&gt;% frequency(dw19)</code>.' },

  { id: 'u5', n: 8, uebung: true, titel: 'Dieselbe Frage, 30 andere Befragte', grund: 'gu5',
    frage: 'Wie genau ist ein Anteil, wenn du nur wenige Menschen fragst?',
    ziel: 'du hast gesehen, wie stark ein Anteil von ⟪Stichprobe⟫ zu Stichprobe schwankt und wie viel weniger mit mehr Befragten.',
    info: 'Was käme bei der Frage aus Aufgabe 1 heraus, wenn du nur 30 Personen gefragt hättest statt über 5.000? Und was mit 1.000?',
    schritte: [
      { id: 'u5-z', art: 'bild', titel: 'Zum Anfassen: Stichproben ziehen', baustein: 'AnfassenStichproben', haken: 'Alle Teile erledigt',
        text: 'Du ziehst viele Stichproben aus der echten Verteilung von Aufgabe 1, erst mit 30, dann mit 1.000 Befragten. Jede Stichprobe wird ein Punkt. Du setzt Grenzen, zwischen denen fast alle Punkte liegen, und vergleichst. Das Element öffnet sich, sobald die Fragen von Aufgabe 1 richtig sind.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'ku5-stichproben',
          kurz: 'Eine ⟪Stichprobe⟫ ist ein Teil der Menschen, über die du etwas wissen willst. Hier spielen die Befragten mit gültiger Antwort aus Aufgabe 1 alle; gezogen wird zufällig aus ihrer Verteilung, nur aus den Häufigkeiten, nie aus einzelnen Befragten.',
          denken: [
            'Zieh erst einzeln und schau, wohin jeder neue Punkt fällt.',
            'Rück die Grenzen an die äußersten Punkte heran; ein paar dürfen draußen bleiben.',
            'Vergleich am Ende die Breite deiner beiden Grenzpaare.',
          ],
          verwechslung: 'Ein Punkt ist eine ganze Stichprobe, nicht eine Person.' })] },
    ],
    ohneGrafik: 'Das Element hat eine Textfassung, eine Ansage je Ziehung und „Werte als Tabelle“.' },
];

/* ---------- Weiter, wenn du magst (aus den Probier-Werkstätten des Atlas) ---------- */
const FREI = {
  a1: [
    { stufe: 'Abwandeln', text: 'Sehen die Befragten ihre eigene wirtschaftliche Lage in einem Jahr ähnlich wie die Lage in Deutschland?', tipp: '<code>allbus %&gt;% frequency(ep06)</code> zählt die Erwartung für die eigene Lage aus. Vergleiche Modus und Median mit <code>ep04</code>.' },
    { stufe: 'Erweitern', text: 'Schreib zu deiner Tabelle für die eigene Lage einen Satz, der die Basis nennt.', tipp: '„… % der Befragten mit gültiger Antwort …“ heißt: Valid %. Zwei Zeilen zählst du mit R als Taschenrechner zusammen, wie in Übung 1.' },
    { stufe: 'Eigene Frage', text: 'Such dir eine andere Frage mit geordneten Kategorien und bestimme Modus und Median.', tipp: 'Tipp im Journal ein paar Buchstaben, dann <kbd>Tab</kbd>: Die Vorschläge zeigen Variablen mit ihrer Frage. Der Median ist die erste Zeile mit Cum. % ab 50.' },
  ],
  a2: [
    { stufe: 'Abwandeln', text: 'Bei welcher Frage sagen besonders viele „weiß nicht“? Probier die Sterbehilfe bei psychischer Krankheit (vm21) oder eine eigene Variable.', tipp: '<code>allbus %&gt;% frequency(vm21)</code>. Vergleiche in einer Zeile Raw % und Valid %: Je mehr fehlen, desto weiter liegen sie auseinander.' },
    { stufe: 'Erweitern', text: 'Lies für eine andere Partei Raw % und Valid % ab, zum Beispiel für die Grünen (752 Stimmen).', tipp: 'Beide Zahlen stehen in der Zeile der Partei. Eine eigene Basis rechnest du in Übung 2.' },
  ],
  a5: [
    { stufe: 'Abwandeln', text: 'Mit wie vielen Jahren haben die Befragten ihren Beruf aufgegeben? Liegt der Mittelwert über oder unter dem Median?', tipp: '<code>allbus %&gt;% describe(dw12a)</code>. Denk an die Wippe: Auf welcher Seite liegen Werte weit weg von der Mitte?' },
    { stufe: 'Erweitern', text: 'Wie viele Personen leben im Haushalt der Befragten? Vergleiche Mittelwert und Median.', tipp: '<code>allbus %&gt;% describe(dh04)</code>, das Beispiel aus „Werkzeug: R lesen“.' },
  ],
  u2: [
    { stufe: 'Erweitern', text: 'Rechne für eine andere Partei alle drei Prozentzahlen, zum Beispiel für die Grünen (752 Stimmen).', tipp: 'Raw % und Valid % stehen in der Tabelle. Die eigene Basis: <code>752 / (3984 + 603) * 100</code>.' },
    { stufe: 'Eigene Frage', text: 'Was ändert sich, wenn auch die 186 Nicht-Wahlberechtigten zur Basis gehören?', tipp: 'Zähl sie in der Klammer dazu: <code>988 / (3984 + 603 + 186) * 100</code>. Für wen gilt deine Zahl dann?' },
  ],
  a3: [
    { stufe: 'Abwandeln', text: 'Waren Frauen anders lange arbeitslos als Männer?', tipp: 'Wähl wie in Sitzung 2 nur die Frauen aus:<pre>frauen &lt;- allbus %&gt;%\n  filter(sex == 2)\n\nfrauen %&gt;%\n  describe(dw19)</pre>Für Männer tauschst du die 2 gegen eine 1. Der Name <code>frauen</code> ist nur ein Name; wenn du magst, nennst du das ⟪Objekt|objekt⟫ <code>maenner</code>, dann aber an beiden Stellen.' },
    { stufe: 'Erweitern', text: 'Schau nach, wie die beiden Fragen zur Arbeitslosigkeit genau lauten.', tipp: '<code>codebook(allbus, dw18, dw19)</code> zeigt eine Tabelle mit zwei Zeilen: erst die Frage, ob jemand in den letzten zehn Jahren arbeitslos war (dw18), dann die Frage, wie lange (dw19). Die Fragen stehen in der Spalte Label.' },
  ],
  a4: [
    { stufe: 'Abwandeln', text: 'Der ALLBUS hat die Wochen auch in sechs Kategorien zusammengefasst (dw19c). In welcher Kategorie liegt dort der Median, und passt das zu 26 Wochen?', tipp: '<code>allbus %&gt;% frequency(dw19c)</code>. Der Median ist die erste Zeile, in der Cum. % die 50 erreicht.' },
    { stufe: 'Erweitern', text: 'Wie viel Prozent liegen über dem Median von 26 Wochen?', tipp: 'Such in der Tabelle aus Schritt 2 die Zeile 26 und rechne 100 minus ihre Cum. %. Liegt höchstens die Hälfte darüber?' },
  ],
};

return { BILD: {}, TASKS, FREI };
};
