/* Kapitel 6 „Gewichtung und Zusammenhang“: Aufgaben, Zusatzinfos und eigene Schrittarten für die Lernpfad-Engine.
   Kursplan (26.11.2026, docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md §3.8; Regeln docs/entwicklung/arbeitsregeln/regeln.md):
   Kern im Reiter „Aufgaben“ (etwa 45 Minuten, neu gebaut: Gewichtung, Chi-Quadrat als Zahl, Cramér-V als Effektstärke, Streudiagramm
   und Pearson-r; aufgefrischt: erwartete Häufigkeit, p-Wert, Standardabweichung, Skalenniveau):
     Aufgabe 1 (a1)  Die Stichprobe zurechtrücken: Zum Anfassen „Gewicht einstellen“, ps03 ohne und mit Gewicht in R.
     Aufgabe 2 (a2)  Wie weit weg von „kein Zusammenhang“? Zum Anfassen „Abstand“, chi_square() mit Chi-Quadrat, p und V in R.
     Aufgabe 3 (a4)  Je mehr, desto mehr? Zum Anfassen „Streudiagramm“, Pearson-r in R (bisher Zusatzaufgabe 4, darum die Id a4).
   Übungsaufgaben (uebung: true, freiwillig; kein Kern baut auf ihnen auf):
     Übung 1 (a3)  Gamma und Tau-b (bisher Aufgabe 3), Zum Anfassen „Paare zählen“ als Aufgaben.
     Übung 2 (u2)  Spearman und die Drittvariable (Rest der bisherigen Aufgabe 4).   Übung 3 (u3) Welches Maß passt? (bisher a3-5).
     Übung 4 (u4)  In die Landesteile schauen (bisher a1-2).   Übung 5 (u5) Die Parteien vergleichen (bisher a2-1, a2-2).
   Schritt-, Fragen- und Festlegungs-Ids bleiben, wo es geht; neu sind a1-z, a2-z, u2-1, u2-f, u4-f, u5-f, die Aufgaben u2 bis u5 und die Frage a2-sig.
   Weggefallen: die Festlegungen a1-p, a2-p, a4-p und die Lesen-Schritte a1-3, a3-3 (ihr Auftrag steht im Schritt davor oder danach).
   Aufgaben-Abgleich (28.11.2026): Übung 2 und 5 beginnen wieder mit „Erst festlegen“ (Schritt-Ids u2-p und u5-p, an der Stelle der alten
   Schritte a4-p und a2-p der Aufgaben 4 und 2; neue Festlegungen u2-tipp und u5-tipp aus FESTLEGUNG_LERNPFAD, weil Stärke von r und V heute
   im Kern stehen); ihre übrigen Schritte rücken um eins. Eigene Schritt-Ids (Nachbesserung 28.11.): Ein alter Haken bei a4-p/a2-p gehört zur
   alten Festlegung und hätte die neue als erledigt gezeigt, ohne Wahl.
   Wiederholung (28.11.2026, .superpowers/sdd/klausurnah/auftrag.md): Übung 6 (u6) „Sitzung 1 bis 6 verknüpfen“ steht am Ende, damit sich die
   Nummern der Übungen 1 bis 5 nicht verschieben. Drei Fragenschritte (u6-1 bis u6-3) ohne Lernjournal und ohne ALLBUS-Datei; die Fragen
   stehen in FRAGEN_WIEDERHOLUNG (content.ts), die Querverbindungen in Verstehen zu Übung 6 (gu6).
   Im Kern zeigt der Lernpfad nur die Fragen aus KERN_FRAGEN (content.ts); Vorlagen nur für den Lernpfad stehen in TEMPLATES_KURSPLAN.
   Funktionen im Kern (27.11.2026, .superpowers/sdd/funktionen/auftrag.md): a2-3 rechnet V auch mit cramers_v(); a4-2 zeichnet das echte
   Streudiagramm (drop_na, ggplot, aes, geom_jitter) und rechnet in derselben Vorlage a4d nach pearson_cor() Spearman-ρ, Tau-b und Gamma
   zum Vergleich (Gegenlesung Nr. 4: die zweite Vorlage a4o ist in a4d gefaltet).
   Von Chi-Quadrat zu Cramér-V (29.11.2026, .superpowers/sdd/k06-cramer-v/auftrag.md): a2-z hat acht Teile nach dem gebilligten Prototyp
   (statt „Antworten tauschen“: Tabelle B, größtmögliches Chi-Quadrat mit zwei und drei Gruppen, Formel zum Einsetzen für A und B,
   Einordnen). Ids bleiben.
   Zeitrahmen (29.11.2026, Entscheidung des Dozenten): Teil 7 und 8 (Tabelle B einsetzen und einordnen) stehen jetzt in Übung 7 (u7,
   Baustein AnfassenTabelleB); a2-z hat sechs Teile, das Lineal der Faustregel mit Tabelle A steht nach Teil 6. Übung 7 steht nach
   der Wiederholung (u6), damit sich keine Übungsnummer verschiebt.
   Wie Pearson-r rechnet (29.11.2026, .superpowers/sdd/k06-pearson-r/auftrag.md): a4-z hat sechs Teile nach dem gebilligten Prototyp
   (Teil 3 = Variante A): Kreuz der Mittelwerte, Abstände von F als Pfeile, dieselben Abstände in Standardabweichungen (z-Wert),
   Rechteck von F, r = Summe ÷ (n − 1), was r nicht sieht. Alle sechs im Kern (Entscheidung des Dozenten). Ids bleiben.
   Neue Fassung (29.11.2026, .superpowers/sdd/s6-s7-bau/auftrag-k06.md, Prototyp nach Variante A): Pfeile heißen „Abweichung“ und
   werden nur mit Reglern eingestellt; Teil 3 ist ein eigener Teil zu den Standardabweichungen (Bänder, Klammer, Regler in SD);
   Teil 4 hat vier Plätze (Abweichung ÷ SD) × (Abweichung ÷ SD); Teil 5 steht neben der ganzen Formel und erklärt n − 1 ohne
   Freiheitsgrade. Ids bleiben.
   Folienweg (4.12.2026, Seminarfolien „Pearson-r in sechs Schritten“): a4-z Teil 3 Rechteck = Abweichung × Abweichung, Teil 4
   Rahmen aus den Quadratsummen, Teil 5 r = erreicht ÷ höchstens möglich (keine z-Werte mehr im Kern). Gamma und Tau-b mit den
   Wörtern der Folien: Gleichlauf-Paar (konkordant), Gegenlauf-Paar (diskordant), Gleichstand (Bindung). Ids bleiben.
   Wird nach daten.js geladen; die Engine ruft window.KAPITEL(hilfen) einmal auf. */
'use strict';
window.KAPITEL = ({ D, T, esc, warum, denk }) => {
// Dieses Kapitel hat keine bilder/; die Engine fragt in denk-Fenstern trotzdem D.SVG[bild] ab. Leeres Objekt, damit React-Bilder aus BILDER greifen.
if (!D.SVG) D.SVG = {};
const $ = (s, el = document) => el.querySelector(s);
// Vorlagen nur im Lernpfad (chi_square für Aufgabe 2, Pearson-r allein für Aufgabe 3); T ist D.TEMPLATES.
Object.assign(T, D.TEMPLATES_KURSPLAN);
// Barrierefreiheit Stufe 2a (28.11.2026): neutrale Bildbeschreibung je Vorlage mit Grafik, „Was steht wo“ (Achsen, Felder, Farben, Linien).
// Die Engine zeigt sie unter der Grafik im Journal in „Grafik als Tabelle“, über den Vorlagen-Schlüssel des Blocks. Lösungsschutz:
// kein Befund, nach dem eine Frage oder ein Arbeitsauftrag fragt; die Zahlen dazu stehen in der Tabelle, die R zur Laufzeit bildet.
D.BILDTEXTE = {
  a4a: 'Streudiagramm: Waagrecht steht die Lebenszufriedenheit (0 bis 10), senkrecht die Zufriedenheit mit der Demokratie nach dem Umpolen (1 bis 6, höher heißt zufriedener). Jeder Punkt ist eine Person. Beide Fragen haben nur ganze Zahlen; geom_jitter() streut die Punkte darum ein wenig um ihre Stelle, und alpha = 0.2 macht sie blass, sodass dunkle Stellen viele Personen zeigen.',
  a4d: 'Streudiagramm: Waagrecht steht die Lebenszufriedenheit (0 bis 10), senkrecht die Zufriedenheit mit der Demokratie nach dem Umpolen (1 bis 6, höher heißt zufriedener). Jeder Punkt ist eine Person. Beide Fragen haben nur ganze Zahlen; geom_jitter() streut die Punkte darum ein wenig um ihre Stelle, und alpha = 0.2 macht sie blass, sodass dunkle Stellen viele Personen zeigen. Die Maße stehen nach der Grafik als Text.',
};

/* ---------- Fragen: Nummern und Rückbezüge dieser Seite ----------
   Die Texte aus content.ts zählen die Schritte der Atlas-Seite. Hier hat jede Aufgabe ihre eigene Folge; SCHRITT übersetzt
   „Schritt n (Atlas) → Schritt auf dieser Seite“ je Abschnitt, NEU ersetzt Texte, die auf Schritte oder Zahlen zeigen,
   die es im Kern nicht mehr gibt (Ost und West stehen jetzt in Übung 4). */
const SCHRITT = { a1: { 1: 2 }, a3: { 1: 2, 2: 3, 3: 5 }, u4: { 2: 1 }, u2: { 1: 2, 2: 3, 3: 4 }, u5: { 1: 2, 2: 3 } };
const nummern = (s, k) => (typeof s !== 'string' ? s : s.replace(/Schritt (\d)/g, (m, n) => `Schritt ${SCHRITT[k]?.[n] ?? n}`));
const NEU = {
  'a1-gewichtet': {
    label: 'Wie viel Prozent sind mit Gewicht mindestens etwas zufrieden (Codes 1 bis 3)?',
    right: 'Stimmt: Mit Gewicht sind es 73,58 %. Ohne Gewicht wären es 70,73 %, fast drei ⟪Prozentpunkte⟫ weniger.' },
  'a4-r': {
    right: 'Stimmt: r = 0,265, nach der ⟪Faustregel nach Cohen⟫ schwach (ab 0,1 schwach, ab 0,3 mittel).',
    hint: 'Lies in der Ausgabe von Schritt 2 die Zahl hinter `r =`, nicht die hinter `rho =` oder `tau =` darunter. Bei 0,260 fehlt das Gewicht.' },
  'a1-warum': {
    label: 'Mit Gewicht steigt der Anteil der Zufriedenen. Was folgt daraus für den Osten?',
    options: [
      { value: 'a', label: 'Im Osten sind weniger Menschen mindestens etwas zufrieden als im Westen.' },
      { value: 'b', label: 'Im Osten sind mehr zufrieden als im Westen.' },
      { value: 'c', label: 'Nichts: Das Gewicht macht die Antworten im Osten zufriedener.' },
    ],
    right: 'Genau. Der ALLBUS befragt den Osten absichtlich stärker, eine ⟪disproportionale Stichprobe⟫. Ohne ⟪Gewicht|gewichte⟫ stammt darum knapp ein Drittel der Antworten aus dem Osten, mit Gewicht nur ein Sechstel. Weil im Osten weniger Menschen zufrieden sind (wie viele, zeigt Übung 4), steigt der Anteil für ganz Deutschland.',
    hint: 'Denk an Teil 2 von Schritt 1: Zählt ein Landesteil weniger, rückt der Anteil für ganz Deutschland von ihm weg. Mit Gewicht zählt der Osten weniger. Das Gewicht ändert keine Antwort und keine Personenzahl.' },
  'a2-v': { hint: 'Lies in der Ausgabe von Schritt 2 die Zahl hinter `V =` oder, genauer, die hinter `[1]`. Hast du `weights = wghtpew` drin? Ohne Gewicht kommt 0,484 heraus.' },
  'a2-staerke': {
    // Endprüfung (27.11.2026, fallstricke 14): ohne die Antwort von a2-v, die im selben Block steht.
    right: 'Ja: V liegt zwischen 0,3 und 0,5, also mittel, knapp unter stark. R schreibt dafür „medium“.',
    hint: 'Leg V auf das Lineal der ⟪Faustregel nach Cohen⟫ aus Schritt 1, Teil 6: Mittel beginnt bei 0,3, stark bei 0,5.' },
  // Endprüfung (27.11.2026, fallstricke 11 und 14): Rückmeldungen und Hinweise nennen keine Antwort einer anderen Frage desselben Blocks
  // (a3-tau, a4-west, a4-ost) und keine aus dem Kern (a4-r). Nur im Lernpfad.
  'a3-staerke': {
    right: 'Ja: Der Betrag von Tau-b liegt zwischen 0,3 und 0,5, also mittel.',
    hint: 'Für die Stärke zählt der Betrag von Tau-b, ohne Vorzeichen. Leg ihn auf die Faustregel: ab 0,1 schwach, ab 0,3 mittel, ab 0,5 stark.' },
  'a4-west': { hint: 'Führe Schritt 3 mit `eastwest == 1` aus. Der Wert für alle aus Schritt 2 ist hier nicht gefragt.' },
  'a4-dritt': { right: 'Genau: Im Westen und im Osten ist r etwa so groß wie insgesamt. Der Zusammenhang hält in beiden Landesteilen; die ⟪Drittvariable⟫ erklärt ihn nicht.' },
  'a3-warum': { hint: 'Denk an Teil 3 in Schritt 4: Was steht bei Gamma im Nenner, was bei Tau-b? Beide hast du hier gewichtet gerechnet.' },
  'a2-niveau': { right: 'Genau: Parteien haben keine Reihenfolge, die Wahlabsicht ist ⟪nominal⟫. Darum passt ⟪Cramér-V⟫, wie in Aufgabe 2.' },
};
// FRAGEN_KURSPLAN.u2 ersetzt a4-rho (Übung 2) durch eine Deutungsfrage mit derselben Id (Gegenlesung Nr. 5); sie steht darum zuletzt.
const ALLE = Object.fromEntries([...Object.values(D.QUESTIONS).flat(), ...D.FRAGEN_KURSPLAN.a2, ...D.FRAGEN_KURSPLAN.u2].map(q => [q.id, q]));
const frage = (id, k) => {
  const q = ALLE[id], n = NEU[id] || {}, u = s => nummern(s, k);
  const neu = { ...q, label: u(n.label ?? q.label), help: u(n.help ?? q.help), right: u(n.right ?? q.right), hint: u(n.hint ?? q.hint), ...(n.options ? { options: n.options } : {}) };
  if (q.wrongByOption) neu.wrongByOption = Object.fromEntries(Object.entries(q.wrongByOption).map(([o, t]) => [o, u(t)]));
  return neu;
};
const fragen = (ids, k) => ids.map(id => frage(id, k));

/* ---------- Hilfe in drei Stufen (Engine: D.HINTS[Aufgaben-Id]); Nummern dieser Seite ---------- */
const HINTS_ALT = { a3: D.HINTS.a3.map(h => nummern(h, 'a3')), u2: D.HINTS.a4.map(h => nummern(h, 'u2')) };
// Endprüfung: Stufe 3 von Übung 2 ohne r = 0,265 aus Aufgabe 3 (Kern).
HINTS_ALT.u2[2] = HINTS_ALT.u2[2].replace('r = 0,265 (gewichtet), ρ = 0,268: ein schwacher positiver Zusammenhang.', 'ρ = 0,268, fast genauso groß wie r aus Aufgabe 3: Ausreißer und ungleiche Abstände verzerren r hier kaum. Ein schwacher positiver Zusammenhang.');
D.HINTS = {
  a1: [
    'Cum. % zählt von oben nach unten zusammen. In Zeile 3 stehen alle, die 1, 2 oder 3 angegeben haben. Für die zweite Tabelle denk an Schritt 1: Jede Person zählt so stark, wie ihr Gewicht sagt.',
    'Schritt 2 gibt zwei Tabellen untereinander: erst ohne Gewicht, dann mit der Überschrift „Weighted Frequency Analysis Results“. Für das Warum denk an Teil 2 von Schritt 1: Wohin rückt eine Mischung, wenn ein Teil weniger zählt?',
    'Ohne Gewicht sind 70,73 % mindestens etwas zufrieden, mit Gewicht 73,58 %. Der Anteil steigt, weil der Osten mit Gewicht nur so viel zählt, wie es seinem Anteil an Deutschland entspricht, und dort weniger Menschen zufrieden sind. Für einen Bericht über Deutschland gilt: 73,6 % sind mindestens etwas zufrieden (ALLBUS 2023, gewichtet).',
  ],
  a2: [
    'V ordnest du mit der Faustregel nach Cohen ein. Für p denk an das Zählen der Zufallsstichproben in Sitzung 5.',
    'In der Ausgabe von Schritt 2 steht `chi2(7) = …`, das ist Chi-Quadrat; dahinter `p`, dann `V` mit der Einordnung von mariposa in Klammern und zuletzt `N`. Darunter steht V noch einmal allein hinter `[1]`, aus `cramers_v()`.',
    'Chi-Quadrat = 634,9 bei 7 Freiheitsgraden, p < 0,001, Cramér-V = 0,478 (gewichtet; ohne Gewicht 0,484). Nach der Faustregel ein mittlerer Zusammenhang, knapp unter stark. p < 0,001 heißt: In einer Welt ohne Zusammenhang wäre ein so großer Abstand von den erwarteten Häufigkeiten sehr selten. Wie stark der Zusammenhang ist, sagt V, nicht p.',
  ],
  a4: [
    'r steht hinter `r =`. Für die Stärke zählt der Betrag, gelegt auf die Faustregel nach Cohen.',
    'Die Vorlage von Schritt 2 zeichnet das Bild und gibt dann als erste Zeile aus: `r = …, p …, N = …`. Prüf, ob `weights = wghtpew` in der Klammer steht.',
    'r = 0,265 (gewichtet; ohne Gewicht 0,260): ein schwacher positiver Zusammenhang. Wer mit dem eigenen Leben zufriedener ist, ist im Schnitt etwas zufriedener mit der Demokratie. Eine Ursache zeigt r nicht.',
  ],
  a3: HINTS_ALT.a3,
  u2: HINTS_ALT.u2,
  u4: [
    'Mit `filter(eastwest == 2)` bleibt nur der Osten. Vergleich in jedem Landesteil die Tabelle ohne und die mit Gewicht.',
    'Führ Schritt 1 einmal so aus, wie die Vorlage ist (Osten), dann mit 1 an beiden markierten Stellen (Westen). Lies jeweils Cum. % in Zeile 3.',
    'Im Osten sind 58,45 % ohne und 58,56 % mit Gewicht mindestens etwas zufrieden, im Westen 76,64 % und 76,63 %. Innerhalb eines Landesteils haben alle fast dasselbe Gewicht, darum ändert es dort kaum etwas. Für ganz Deutschland zählt der weniger zufriedene Osten mit Gewicht weniger, darum steigt der Anteil mit Gewicht.',
  ],
  u5: [
    'Lies die Antworten der Wahlabsicht: Lassen sie sich in eine sinnvolle Reihenfolge bringen? Wo die Unterschiede zwischen den Parteien liegen, zeigt die Kreuztabelle.',
    'Die Prozente stehen in Schritt 3, jeweils in der Zeile „row %“ unter dem Parteinamen, in der Spalte zufrieden.',
    'Die Wahlabsicht ist nominal, also Cramér-V wie in Aufgabe 2. Mindestens etwas zufrieden sind (gewichtet): Grüne 92,9 %, SPD 87,2 %, FDP 80,7 %, CDU-CSU 79,5 %, Linke 61,6 %, andere Partei 51,6 %, würde nicht wählen 50,7 %, AfD 22,8 %. V hat keine Richtung; wo die Zufriedenheit hoch oder niedrig ist, zeigen die Zeilenprozente.',
  ],
};

/** „Erst festlegen“ mit der Auflösung aus content.ts (dort `resolution`; sie erscheint, wenn alle Fragen der Aufgabe richtig sind). */
const vor = k => { const p = D.PREDICTIONS[k]; return { id: p.id, prompt: p.prompt, options: p.options, aufloesung: p.resolution }; };
/** Dasselbe für die Festlegungen, die es nur im Lernpfad gibt (Übung 2 und 5, Aufgaben-Abgleich 28.11.2026). */
const vorL = k => { const p = D.FESTLEGUNG_LERNPFAD[k]; return { id: p.id, prompt: p.prompt, options: p.options, aufloesung: p.resolution }; };

const RSTUDIO = warum('Lieber in RStudio?', 'Dann führst du dort vorher den Startblock aus (Pakete laden, ALLBUS einlesen). Danach kopierst du die Vorlage mit <b>Kopieren</b> in dein ⟪Skript⟫.<pre>' + esc(T.start.code) + '</pre>', 'r1');

/* ---------- Zusatzinfos mit Bild: Kapitel 6 hat keine bilder/ ---------- */
const BILD = {};

/* ---------- Aufgaben ---------- */
const TASKS = [
  { id: 'a1', n: 1, titel: 'Wie zufrieden ist Deutschland mit der Demokratie?', pflicht: true, grund: 'g1',
    frage: 'Wie viele Menschen in Deutschland sind mit der Demokratie zufrieden, und was ändert die Gewichtung daran?',
    ziel: 'du hast selbst eingestellt, wie stark eine Person aus dem Osten zählt (das ⟪Gewicht|gewichte⟫), und kannst sagen, wie viel Prozent mindestens etwas zufrieden sind, ohne und mit Gewicht, und warum die Zahl mit Gewicht anders ausfällt.',
    info: 'Der ALLBUS fragt nach der Zufriedenheit mit der Demokratie in Deutschland (<code>ps03</code>). Es gibt sechs ⟪Ausprägungen|auspraegung⟫: 1 sehr zufrieden, 2 ziemlich zufrieden, 3 etwas zufrieden, 4 etwas unzufrieden, 5 ziemlich unzufrieden, 6 sehr unzufrieden. Als „zufrieden“ zählen hier alle mit 1, 2 oder 3.',
    infoMehr: [warum('Warum fehlt fast ein Drittel?', 'Gut zwei Drittel der Befragten haben diese Frage bekommen. Die übrigen hatten eine andere Fragebogen-Variante und stehen bei den ⟪fehlenden Werten|fehlende-werte⟫ unter „⟪TNZ: SPLIT|tnz⟫“ (kennst du aus Sitzung 1).', 'k1-cum')],
    schritte: [
      { id: 'a1-z', art: 'bild', titel: 'Zum Anfassen: die Stichprobe zurechtrücken', baustein: 'AnfassenGewicht', haken: 'Alle Teile erledigt',
        text: 'In Sitzung 5 wich eine ⟪Stichprobe⟫ durch Zufall von der ⟪Grundgesamtheit⟫ ab. Der ALLBUS weicht auch nach Plan ab: Er befragt den Osten absichtlich stärker. Du stellst zuerst ein, wie stark eine Person aus dem Osten zählen muss, damit die Befragten so verteilt sind wie Deutschland. Dann legst du an einem Beispiel fest, was das mit einem Ergebnis macht. Jede Aufgabe prüfst du mit <b>Prüfen</b>.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k1-gewicht',
          kurz: 'Ein ⟪Gewicht|gewichte⟫ sagt, wie stark eine Person zählt. Du stellst es für eine Person aus dem Osten selbst ein: so, dass der Anteil des Ostens unter den Befragten zum Anteil in Deutschland passt. Der Westen gleicht automatisch aus, sodass alle zusammen 100 bleiben.',
          denken: [
            'Vergleich den oberen und den unteren Balken: Ist der Osten unter den Befragten zu breit oder zu schmal?',
            'Muss eine Person aus dem Osten dann mehr oder weniger als 1 zählen?',
            'Schieb den Regler, bis der mittlere Balken aussieht wie der untere.',
            'Im zweiten Teil: Wohin rückt eine Mischung aus Ost und West, wenn der Osten weniger zählt?',
          ],
          verwechslung: 'Dass der Osten stärker vertreten ist, ist kein Fehler der Stichprobe, sondern geplant. Das Gewicht repariert keinen Fehler, es gleicht einen bekannten Plan aus.' })] },
      { id: 'a1-1', art: 'code', titel: 'Wie viele sind zufrieden, ohne und mit Gewicht?', wk: ['a1a'], neu: true, bekannt: 'Cum. % aus Sitzung 3',
        text: 'Jetzt rechnet R dasselbe für die echten Befragten. Die Vorlage zählt <code>ps03</code> zweimal aus: erst ohne, dann mit dem Gewicht <code>weights = wghtpew</code>. Hol sie mit <b>→ Journal</b> in dein Lernjournal und führe sie aus. Lies jeweils in der Spalte <b>Cum. %</b> die Zeile <b>3 ETWAS ZUFRIEDEN</b>. Cum. % sind die ⟪kumulierten Prozent|kumulierte-haeufigkeit⟫: Sie zählen die Prozente von oben zusammen. In Zeile 3 steht also, wie viele 1, 2 oder 3 angegeben haben.',
        baustein: 'CumTabelle',
        mehr: [denk('Was macht das Gewicht in der Vorlage?', { grund: 'k1-cum',
          kurz: 'Mit <code>weights = wghtpew</code> zählt jede Person so viel, wie ihr ⟪Gewicht|gewichte⟫ sagt, also so, wie du es in Schritt 1 eingestellt hast: im Osten weniger als 1, im Westen etwas mehr als 1. So zählen die Befragten so, wie Deutschland verteilt ist.',
          denken: [
            'Such die beiden Tabellen: Welche trägt die Überschrift „Weighted Frequency Analysis Results“?',
            'Geh in jeder Tabelle zur Zeile 3 ETWAS ZUFRIEDEN und dann in die Spalte <b>Cum. %</b>.',
            'Frag dich, was dort steht: der Anteil von Code 3 allein oder der Anteil aller, die 1, 2 oder 3 angegeben haben?',
            'Vergleich die beiden Zahlen: Ändert das Gewicht etwas, und in welche Richtung?',
          ],
          verwechslung: 'Cum. % in Zeile 3 ist nicht der Anteil von Code 3 allein. Den zeigt Valid %.',
          zusatz: 'In der gewichteten Tabelle sind die ⟪Häufigkeiten|absolute-haeufigkeit⟫ unter N keine Personenzahlen mehr, sondern Summen der Gewichte.' }),
          RSTUDIO] },
      { id: 'a1-4', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.a1, 'a1'),
        text: 'Leg die beiden Tabellen aus Schritt 2 nebeneinander und denk an Teil 2 aus Schritt 1: Wohin rückt eine Mischung, wenn der Osten weniger zählt?',
        mehr: [denk('Wo lese ich das ab?', { grund: 'k1-ergebnis',
          kurz: 'Die erste Frage beantwortest du mit der Spalte Cum. %, Zeile 3, in der zweiten Tabelle aus Schritt 2. Für die zweite brauchst du Schritt 1.',
          denken: [
            '<b>Mit Gewicht:</b> die zweite Tabelle aus Schritt 2, mit „Weighted“ in der Überschrift. Vergleich sie mit der ersten, ohne Gewicht.',
            '<b>Warum:</b> Welcher Landesteil zählt mit Gewicht weniger? Und was muss für ihn gelten, wenn der Anteil dadurch steigt?',
          ],
          verwechslung: 'R schreibt Kommazahlen mit Punkt: 33.7 heißt 33,7.' })] },
    ],
    probier: { idee: 'Ändert die Gewichtung auch Mittelwert und Median?', code: T.frei_a1.code },
    ohneGrafik: 'Das Element „Zum Anfassen“ hat eine Textfassung und eine Tabelle. Alle Antworten stehen in den Tabellen von <code>frequency()</code>; die Beispieltabelle in Schritt 2 hat eine Textfassung.' },

  { id: 'a2', n: 2, titel: 'Wie weit weg von „kein Zusammenhang“?', pflicht: true, grund: 'g2',
    frage: 'Hängt die Zufriedenheit mit der Demokratie damit zusammen, welche Partei jemand wählen würde, und wie stark?',
    ziel: 'du hast selbst gesehen, wie Chi-Quadrat die Abstände einer Tabelle von „kein Zusammenhang“ zusammenzählt und Cramér-V daraus eine ⟪Effektstärke|effektgroesse⟫ macht, und kannst für Wahlabsicht und Zufriedenheit V ablesen, mit der ⟪Faustregel nach Cohen⟫ einordnen und p deuten.',
    info: 'Die Wahlabsicht (<code>pv01</code>) fragt, welche Partei jemand bei einer Bundestagswahl wählen würde: CDU-CSU, SPD, FDP, DIE GRUENEN, DIE LINKE, AFD, ANDERE PARTEI, WUERDE NICHT WAEHLEN. Die Zufriedenheit (<code>ps03</code>) fasst die Vorlage wie in Aufgabe 1 zu zwei Gruppen zusammen: zufrieden (1 bis 3) und unzufrieden (4 bis 6). Die Wahlabsicht hat keine Reihenfolge, sie ist ⟪nominal⟫; dafür passt Cramér-V.',
    schritte: [
      { id: 'a2-z', art: 'bild', titel: 'Zum Anfassen: der Abstand einer Tabelle von „kein Zusammenhang“', baustein: 'AnfassenAbstand', haken: 'Alle Teile erledigt',
        text: 'Bevor R rechnet, baust du die Zahlen an einer kleinen Tabelle mit 100 Befragten selbst. Erst stellst du ein, wie die Tabelle ohne Zusammenhang aussähe, wie in Sitzung 5. Dann suchst du die Zelle, die am weitesten davon abweicht, und siehst, wie daraus eine Zahl für die ganze Tabelle wird, Chi-Quadrat. Danach vergleichst du mit einer zweiten, größeren Umfrage, baust selbst das größtmögliche Chi-Quadrat, setzt Cramér-V Teil für Teil in seine Formel ein und legst es auf das Lineal der ⟪Faustregel nach Cohen⟫. Jede Aufgabe prüfst du mit <b>Prüfen</b>. Dieselbe Formel für die größere Umfrage übst du in <a href="#u7">Übung 7</a>.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k2-chi',
          kurz: 'Du vergleichst die beobachtete Tabelle mit der Tabelle ohne Zusammenhang, den ⟪erwarteten Häufigkeiten|erwartete-haeufigkeit⟫ aus Sitzung 5. Der Abstand über alle Zellen heißt ⟪Chi-Quadrat|chi-quadrat⟫. ⟪Cramér-V|cramers-v⟫ teilt ihn durch das größtmögliche Chi-Quadrat und zieht die Wurzel: eine Zahl von 0 bis 1.',
          denken: [
            'Teil 1: Welchen Anteil ohne Konfession hätten West und Ost, wenn die Region keine Rolle spielte? Schau in die Zeile „alle“.',
            'Teil 2: Rechne in jeder Zelle beobachtet minus erwartet, ohne Vorzeichen. Wo ist der Abstand am größten?',
            'Teil 3: Stärke heißt: Wie verschieden antworten die Gruppen? Vergleich die Zeilenprozente, nicht nur Chi-Quadrat.',
            'Teil 4 und 5: Wann erkennt man an der Antwort sofort die Gruppe?',
            'Teil 6: Chi-Quadrat steht nicht in der Tabelle; n sind alle Befragten der Tabelle; k ist die kleinere Zahl von Zeilen und Spalten, ohne „alle“.',
          ],
          verwechslung: '„V = 0,3 heißt: 30 % hängen zusammen.“ V ist kein Prozentwert, sondern eine Zahl auf einer Skala von 0 bis 1.' })] },
      { id: 'a2-3', art: 'code', titel: 'Chi-Quadrat, p und V für die echten Befragten', wk: ['a2d'], neu: true, bekannt: 'chi_square() und rec() aus Sitzung 5',
        text: 'Den Chi-Quadrat-Test kennst du aus Sitzung 5; jetzt liest du auch die Zahlen in seiner Zeile. Die Vorlage bildet die zwei Gruppen der Zufriedenheit mit <code>mutate()</code> und <code>rec()</code> und rechnet dann <code>chi_square()</code> für Wahlabsicht und Zufriedenheit, ⟪gewichtet|gewichte⟫. Hol sie ins Journal und führe sie aus. R antwortet zuerst mit einer Zeile: <code>chi2(7) = …</code> ist Chi-Quadrat, dann folgen <code>p</code>, <code>V</code> und <code>N</code>. Der letzte Block geht einen zweiten Weg zu V: <code>cramers_v()</code> rechnet nur Cramér-V und druckt es hinter <code>[1]</code> mit mehr Nachkommastellen. Gerundet ist es dasselbe V wie in der Zeile darüber.',
        mehr: [denk('Wie lese ich die Zeile?', { grund: 'k2-ausgabe',
          kurz: 'Die Zeile hat vier Teile: Chi-Quadrat mit den Freiheitsgraden in Klammern, den ⟪p-Wert⟫ mit Sternen, ⟪Cramér-V|cramers-v⟫ mit der Einordnung von mariposa in Klammern und die gewichtete ⟪Fallzahl⟫ N.',
          denken: [
            'Such im Kopf „[Weighted]“: Ist gewichtet gerechnet?',
            'Lies <code>chi2(7)</code>: Wie weit ist die echte Tabelle von „kein Zusammenhang“ entfernt? Die 7 sind die Freiheitsgrade: (8 Parteien − 1) × (2 Gruppen − 1).',
            'Such <code>p</code> mit den Sternen. Was p heißt, frischt die Frage in Schritt 3 auf.',
            'Lies <code>V</code> mit drei Nachkommastellen und leg es auf das Lineal der ⟪Faustregel nach Cohen⟫ aus Schritt 1.',
          ],
          verwechslung: 'Chi-Quadrat ist keine Stärke: Es wächst mit der Zahl der Befragten. Für die Stärke steht V daneben.' }),
          RSTUDIO] },
      { id: 'a2-4', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.a2, 'a2'),
        mehr: [denk('Wo lese ich das ab?', { grund: 'k2-staerke',
          kurz: 'Alle drei Fragen beantwortest du mit der Zeile aus Schritt 2 und dem Lineal der ⟪Faustregel nach Cohen⟫ aus Schritt 1, Teil 6.',
          denken: [
            '<b>V:</b> die Zahl hinter <code>V =</code>.',
            '<b>Stärke:</b> V auf das Lineal der ⟪Faustregel nach Cohen⟫ legen.',
            '<b>p:</b> Denk an Sitzung 5: Woher kamen dort die Zufallsstichproben, und was hast du gezählt?',
          ],
          verwechslung: 'R schreibt Kommazahlen mit Punkt: 0.33 heißt 0,33.' })] },
    ],
    plenum: 'Heißt ein Zusammenhang zwischen Wahlabsicht und Zufriedenheit, dass die Wahlabsicht zufrieden oder unzufrieden macht, oder könnte es auch umgekehrt sein? Bringt einen Satz mit. Bei welchen Parteien die Zufriedenheit hoch oder niedrig ist, zeigt Übung 5.',
    probier: { idee: 'Wie unterscheiden sich West und Ost, und was sagt Phi dazu?', code: T.frei_a2.code },
    ohneGrafik: 'Das Element „Zum Anfassen“ ist eine Tabelle mit Knöpfen und Reglern und hat eine Textfassung. Chi-Quadrat, p und V stehen in der Textausgabe von <code>chi_square()</code> in Schritt 2, V auch in der von <code>cramers_v()</code>.' },

  { id: 'a4', n: 3, titel: 'Je mehr, desto mehr?', pflicht: true, grund: 'g4',
    frage: 'Sind Menschen, die mit ihrem Leben zufriedener sind, auch zufriedener mit der Demokratie?',
    ziel: 'du hast an einem ⟪Streudiagramm⟫ selbst gebaut, was ⟪Pearson-r|pearson⟫ zählt, und weißt, was r nicht sieht, und kannst r für Lebenszufriedenheit und Zufriedenheit mit der Demokratie ablesen und einordnen.',
    info: 'Die Lebenszufriedenheit (<code>ls01</code>) reicht von 0 (ganz unzufrieden) bis 10 (ganz zufrieden): elf Ausprägungen, die man oft wie Zahlen mit gleichen Abständen behandelt. Die Zufriedenheit mit der Demokratie (<code>ps03</code>) hat sechs; umgepolt (höher = zufriedener) behandelst du sie hier ebenso. Streng genommen sind beide ordinal (Skalenniveautafel aus Sitzung 2); Pearson-r setzt voraus, dass man sie wie ⟪metrisch⟫ behandelt. Das ist eine Annahme (Sitzung 4); bei sechs Stufen ist sie gewagter als bei elf.',
    schritte: [
      { id: 'a4-z', art: 'bild', titel: 'Zum Anfassen: Streudiagramm und Pearson-r', baustein: 'AnfassenWolke', haken: 'Alle Teile erledigt',
        text: 'Bevor R rechnet, baust du r an acht Personen in einem ⟪Streudiagramm⟫ selbst, in sechs Teilen. Erst tippst du die Personen an, die bei beiden Merkmalen auf derselben Seite des ⟪Mittelwerts|mittelwert⟫ liegen. Dann stellst du für Person F die ⟪Abweichungen|abweichung⟫ von den Mittelwerten als Pfeile ein und setzt daraus ihr Rechteck in eine Formel ein. Aus allen Rechtecken und ihrem Rahmen wird r: erreicht geteilt durch höchstens möglich. Zum Schluss verschiebst du eine Person und findest heraus, was r nicht sieht. Jede Aufgabe prüfst du mit <b>Prüfen</b>.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k4-pearson',
          kurz: '<b>Pearson-r</b> misst, wie eng Punkte an einer steigenden oder fallenden Geraden liegen, von −1 bis +1. Das Kreuz der ⟪Mittelwerte|mittelwert⟫ teilt das Bild in vier Felder. Jede Person spannt ein Rechteck zum Kreuz auf: Abweichung mal Abweichung. r vergleicht die Summe der Rechtecke mit dem, was höchstens möglich wäre. Das Beispiel verrät nichts über die echten Befragten.',
          denken: [
            'Teil 1: Geh beim Kreuz Person für Person durch: Liegt sie bei beidem rechts und oben, bei beidem links und unten, oder gemischt?',
            'Teil 2: Eine Abweichung ist Wert minus Mittelwert. Wo liegt F auf den Achsen, und wo steht das Kreuz? Die Regler stellen die Pfeile ein, mit − und + in kleinen Schritten.',
            'Teil 3: Welche Zahlen sind die Seiten des Rechtecks: der Wert von F, der Mittelwert oder der Abstand dazwischen? Blau ist das Alter, gelb sind die Minuten.',
            'Teil 4: Welche Spalten der Tabelle zeigen Abweichung mal dieselbe Abweichung? Ihre Summen stehen in der letzten Zeile.',
            'Teil 5: Was ist erreicht, was höchstens möglich? Zählen die roten Rechtecke mit?',
            'Teil 6: Zieh eine Person weit nach draußen, in ein Minus-Feld: Was macht das mit r?',
          ],
          verwechslung: '„Je steiler die Gerade, desto größer r.“ r sagt, wie eng die Punkte an einer Geraden liegen, nicht wie steil sie ist.' })] },
      { id: 'a4-2', art: 'code', titel: 'Streudiagramm und Pearson-r für die echten Befragten', wk: ['a4d'], neu: true, bekannt: 'mutate() mit rec() aus Sitzung 5, ggplot() aus Sitzung 4',
        text: 'Die Vorlage polt oben die Zufriedenheit mit der Demokratie um: <code>rec(ps03, rules = "rev")</code> dreht die Codes (aus 1 wird 6, aus 6 wird 1), danach heißt ein höherer Code „zufriedener“. Dann zeichnet <code>ggplot()</code> das ⟪Streudiagramm⟫ aller Befragten ohne Gewicht: <code>drop_na()</code> lässt weg, wem eine Angabe fehlt, <code>aes()</code> legt die Lebenszufriedenheit nach rechts und die Zufriedenheit nach oben, <code>geom_jitter()</code> streut die Punkte leicht. Danach rechnet <code>pearson_cor()</code> r, gewichtet. Hol die Vorlage ins Journal, führe sie aus, schau ins Bild und lies die Zahl hinter <code>r =</code>.'
          + '<br>Streng genommen sind beide Variablen ⟪ordinal⟫ (siehe Einleitung). Am Ende rechnet die Vorlage darum zum Vergleich drei Maße für geordnete Kategorien: <code>spearman_rho()</code> (hinter <code>rho =</code>), <code>kendall_tau()</code> (Tau-b, hinter <code>tau =</code>) und <code>goodman_gamma()</code> (Gamma, hinter <code>[1]</code>). Wie r zeigen sie mit dem Vorzeichen die Richtung und mit dem Betrag die Stärke, nutzen aber nur die Reihenfolge der Antworten, nicht ihre Abstände. Wie sie rechnen, zeigen Übung 1 und 2; für die Frage in Schritt 3 zählt r. Die rote Warnung zu ‚expected count &lt; 5‘ und Chi-Quadrat betrifft Gamma hier nicht; sie ist ein Hinweis, kein Fehler.',
        mehr: [denk('Wie lese ich die Ausgabe?', { grund: 'k4-ausgabe',
          kurz: 'R zeichnet zuerst das Bild und antwortet dann als Erstes mit einer Zeile: <code>r = …</code> ist ⟪Pearson-r|pearson⟫, dahinter stehen der ⟪p-Wert⟫ mit Sternen und N, die gewichtete ⟪Fallzahl⟫.',
          denken: [
            'Lies die Vorlage: Welche Variable wird umgepolt, und wie heißt die neue?',
            'Schau ins Bild: Wo liegen die Punkte dicht? Steigt die Wolke nach rechts an, fällt sie ab oder liegt sie flach? Die Punkte liegen nicht wirklich nebeneinander, <code>geom_jitter()</code> streut sie nur leicht.',
            'Prüf, ob <code>weights = wghtpew</code> in der Klammer von <code>pearson_cor()</code> steht.',
            'Lies r mit drei Nachkommastellen und achte auf das Vorzeichen.',
            'Leg den Betrag auf die ⟪Faustregel nach Cohen⟫: ab 0,1 schwach, ab 0,3 mittel, ab 0,5 stark.',
          ],
          verwechslung: '„r = 0,3 heißt: 30 % der Zufriedenheit kommen von der Lebenszufriedenheit.“ r ist kein Prozentanteil.',
          zusatz: 'Meldet R „Column `zufriedenheit` doesn\'t exist“, führ den ganzen Block noch einmal aus, auch die Zeilen mit <code>mutate()</code>.' }),
          warum('Textfassung des Streudiagramms', esc(D.ALT.punktwolke)),
          RSTUDIO] },
      { id: 'a4-4', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.a4, 'a4'),
        mehr: [denk('Wo lese ich das ab?', { grund: 'k4-ausgabe',
          kurz: 'Die Frage beantwortest du mit der Zeile von <code>pearson_cor()</code> aus Schritt 2.',
          denken: [
            '<b>r:</b> die Zahl hinter <code>r =</code>, mit drei Nachkommastellen.',
            'Leg den Betrag danach auf die ⟪Faustregel nach Cohen⟫: Wie stark ist der Zusammenhang?',
          ],
          verwechslung: 'R schreibt Kommazahlen mit Punkt: 0.123 heißt 0,123.' })] },
    ],
    plenum: 'Heißt euer r, dass Lebenszufriedenheit zufrieden mit der Demokratie macht? Was könnte beide zugleich beeinflussen? (Ausprobieren kannst du das in Übung 2.)',
    probier: { idee: 'Hängt die Links-rechts-Einstufung mit der Zufriedenheit zusammen?', code: T.frei_a4.code },
    ohneGrafik: 'Das Element „Zum Anfassen“ hat eine Textfassung und Tabellen; die Personen lassen sich auch mit der Tastatur antippen und verschieben, die Pfeile mit Reglern einstellen und die Formeln mit Knöpfen füllen. Das Streudiagramm in Schritt 2 hat eine Textfassung im Fenster „Wie lese ich die Ausgabe?“. r steht in der Textausgabe von <code>pearson_cor()</code> in Schritt 2.' },

  { id: 'a3', n: 4, uebung: true, titel: 'Gamma und Tau-b: Wirtschaftslage und Demokratie', grund: 'g3',
    frage: 'Sind Menschen, die die Wirtschaftslage in Deutschland schlechter einschätzen, unzufriedener mit der Demokratie?',
    ziel: 'du kannst zu zwei ⟪ordinalen|ordinal⟫ Variablen Gamma und Tau-b rechnen, Stärke und Richtung in einem Satz sagen und erklären, warum Gamma größer ausfällt als Tau-b.',
    info: 'Die Wirtschaftslage in Deutschland (<code>ep01</code>, kennst du aus Sitzung 5) hat fünf ⟪Ausprägungen|auspraegung⟫: 1 sehr gut, 2 gut, 3 teils/teils, 4 schlecht, 5 sehr schlecht. Ein höherer Code heißt also: schlechter eingeschätzt. Diesmal bleibt <code>ep01</code>, wie es ist. Die Zufriedenheit mit der Demokratie (<code>ps03</code>) polst du zuerst um, damit ein höherer Code „zufriedener“ heißt.',
    schritte: [
      { id: 'a3-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: vor('a3'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k3-richtung',
          kurz: 'Du sagst vorher, welches <b>Vorzeichen</b> du erwartest. Das Vorzeichen sagt, in welche Richtung zwei Merkmale zusammenhängen: Positiv heißt, höhere Codes gehen mit höheren Codes einher; negativ heißt, höhere mit niedrigeren. Es zählt nicht, ob du richtig liegst.',
          denken: [
            'Lies die Codes: Was heißt bei <code>zufriedenheit</code> (umgepolt) ein höherer Code, was bei <code>ep01</code>?',
            'Überleg in Worten: Ist jemand, der die Wirtschaftslage schlechter einschätzt, wohl eher zufriedener oder unzufriedener mit der Demokratie?',
            'Übersetz deine Vermutung: Gehen dann die höheren Codes beider Variablen zusammen oder gegeneinander?',
            'Wähl eine Antwort. Ob sie stimmt, siehst du, wenn in Schritt 6 alle Fragen richtig sind.',
          ],
          verwechslung: 'Das Vorzeichen hängt an der Kodierung: Polt man eine Variable um, dreht sich das Vorzeichen, der Zusammenhang bleibt derselbe.' })] },
      { id: 'a3-1', art: 'code', titel: 'Höher soll „zufriedener“ heißen', wk: ['a3a'], bekannt: 'rules = "rev" aus Sitzung 5',
        text: 'Damit du die Richtung des Zusammenhangs später in Worte fassen kannst, soll ein höherer Code bei der Zufriedenheit „zufriedener“ heißen. Bei <code>ps03</code> heißt er bisher „unzufriedener“. Darum drehst du die Codes um, du polst um. Die Vorlage macht das und prüft es: In der Kontrolle muss bei Code 6 jetzt SEHR ZUFRIEDEN stehen.',
        mehr: [denk('Warum umpolen?', { grund: 'k3-umpolen',
          kurz: 'Eine Richtung lässt sich nur in einen Satz übersetzen, wenn klar ist, was ein höherer Code heißt. Im ⟪Datensatz⟫ heißt bei <code>ps03</code> die 1 „sehr zufrieden“ und die 6 „sehr unzufrieden“. <code>rec(ps03, rules = "rev")</code> dreht das um (<b>⟪umpolen⟫</b>): Danach heißt ein höherer Code „zufriedener“. Mit <code>allbus &lt;-</code> davor bleibt die neue Variable <code>zufriedenheit</code> im Datensatz.',
          denken: [
            'Lies die Vorlage: Welche Variable wird umgepolt, und wie heißt die neue?',
            'Schau nach dem Ausführen in die Kontrolle: Welches Wort steht jetzt bei ⟪Code⟫ 6?',
            'Frag dich: Warum bleibt <code>ep01</code>, wie es ist? Was heißt dort ein höherer Code?',
          ],
          verwechslung: 'Umpolen ändert nicht, was jemand geantwortet hat. Wer „sehr zufrieden“ gesagt hat, steht danach bei Code 6 statt bei Code 1.',
          zusatz: 'Meldet R später „Column `zufriedenheit` doesn\'t exist“, führ zuerst den Block mit <code>mutate()</code> aus.' })] },
      { id: 'a3-m', art: 'frage', titel: 'Welches Maß passt?', frage: frage('a3-mass', 'a3'),
        text: 'Bevor du rechnest, wählst du das Maß. Es hängt am ⟪Skalenniveau⟫ beider Variablen. Die Antworten von <code>ep01</code> stehen in der Einleitung, die der Zufriedenheit in der Kontrolle aus Schritt 2.',
        mehr: [denk('Wie wähle ich das Maß?', { grund: 'k5-baum',
          kurz: 'Jedes Zusammenhangsmaß passt zu einem Skalenniveau. Kurz gesagt fragst du bei jeder Variable zweierlei: Haben die Antworten eine Reihenfolge? Und bedeuten die Abstände zwischen ihnen überall gleich viel?',
          denken: [
            'Lies die fünf Antworten von <code>ep01</code>: Lassen sie sich sinnvoll ordnen?',
            'Frag danach nach den Abständen: Kannst du sicher sagen, dass zwischen allen Nachbarantworten gleich viel liegt?',
            'Stell dieselben zwei Fragen an die sechs Antworten der Zufriedenheit.',
            'Bei zwei Variablen zählt das niedrigere Niveau. Welche Maße zu welchem Niveau passen, zeigt Verstehen zu Übung 3.',
          ],
          verwechslung: 'Ein Maß für ein höheres Skalenniveau darfst du nicht nehmen; eins für ein niedrigeres geht, verschenkt aber Information.' })] },
      { id: 'a3-z', art: 'bild', titel: 'Zum Anfassen: Paare zählen, Gamma und Tau-b', baustein: 'AnfassenPaare', haken: 'Alle Teile erledigt',
        text: 'Bevor R rechnet, zählst du die Paare an einem Beispiel mit sechs Personen selbst: erst drei Paare einordnen, dann Gamma einzeichnen, Tau-b damit vergleichen und zum Schluss Personen so verschieben, dass Gamma negativ wird. Danach siehst du die ⟪Kreuztabelle⟫, mit der Lehrbücher die Paare zählen. Jede Aufgabe prüfst du mit <b>Prüfen</b>.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k3-paare',
          kurz: 'Gamma und Tau-b vergleichen Paare von Befragten: Gleichlauf-Paar (<b>⟪konkordant|konkordanz⟫</b>), Gegenlauf-Paar (diskordant) oder Gleichstand (<b>⟪Bindung⟫</b>). Aus diesen Zahlen entstehen beide Maße. Das Beispiel verrät nichts über die echten Befragten.',
          denken: [
            'Geh bei jedem Paar gleich vor: Wer hat den höheren Abschluss? Hat diese Person auch das stärkere Interesse?',
            'Achte beim Gamma darauf, welche Paare im Bruch vorkommen und welche nicht.',
            'Zum Verschieben: Ein Gegenlauf-Paar heißt höherer Abschluss, aber weniger Interesse.',
          ],
          verwechslung: 'Ein Gleichstand (eine Bindung) zeigt keine Richtung: Es lässt sich nicht sagen, wer höher liegt.' })] },
      { id: 'a3-2', art: 'code', titel: 'Gamma und Tau-b für die echten Befragten', wk: ['a3b'], bekannt: 'goodman_gamma() und kendall_tau() aus Aufgabe 3',
        text: 'Rechne ⟪Gamma⟫ und ⟪Tau-b⟫, gewichtet. Die Vorlage polt oben noch einmal um wie in Schritt 2; ihr Kommentar zählt „Erst festlegen“ nicht mit und sagt darum „Schritt 1“. In der Ausgabe kommt zuerst Gamma hinter <code>[1]</code>, darunter der Block „Kendall\'s Tau“ mit <code>tau = …</code>. Die rote Meldung „2 cells (6.7%) …“ ist ein Hinweis, kein Fehler. Das Bild zeigt die Codes beider Variablen als Pfeile; damit übersetzt du das Vorzeichen in Worte.',
        baustein: 'Vorzeichen',
        mehr: [denk('Was vergleichen Gamma und Tau-b?', { grund: 'k3-formel',
          kurz: 'Gamma und Tau-b vergleichen Paare von Befragten wie in Schritt 4: Gamma = (Gleichlauf − Gegenlauf) ÷ (Gleichlauf + Gegenlauf), Tau-b teilt denselben Überschuss durch eine Wurzel, gebaut wie r. Beide reichen von −1 bis +1. Der <b>Betrag</b> sagt, wie stark ein Zusammenhang ist; das <b>Vorzeichen</b> sagt, in welche Richtung.',
          denken: [
            'Lies die Vorlage: <code>goodman_gamma()</code> rechnet Gamma, <code>kendall_tau()</code> Tau-b, beide mit denselben zwei Variablen und gewichtet.',
            'In der Ausgabe kommt zuerst Gamma als einzelne Zahl hinter <code>[1]</code>, darunter der Block „Kendall\'s Tau“ mit der Zeile <code>tau = …</code>.',
            'Schau ins Bild: Gehen bei diesem Vorzeichen beide Pfeile zusammen nach oben, oder geht der eine hoch und der andere runter?',
            'Übersetz in Worte: Was heißt ein höherer Code bei <code>ep01</code>, was bei <code>zufriedenheit</code>? Sag es als „Je …, desto …“.',
          ],
          bild: 'GammaTau', bildtext: 'Am Beispiel von fünf Befragten: 6 Gleichlauf-Paare (konkordant) und 2 Gegenlauf-Paare (diskordant), dazu je ein Gleichstand (Bindung) bei der Schicht und bei der Gesundheit.',
          verwechslung: '„Negativ heißt schwach.“ Nein: −0,42 ist ein stärkerer Zusammenhang als +0,30. Für die Stärke zählt der Betrag.' }),
          warum('Die Ausgabe lesen', 'R schreibt Kommazahlen mit Punkt: <code>-0.241</code> heißt −0,241. Den ⟪p-Wert⟫ und die Sterne für ⟪Signifikanz|signifikanzniveau⟫ liest du wie in Sitzung 5.', 'r2')] },
      { id: 'a3-4', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.QUESTIONS.a3.slice(1).map(q => q.id), 'a3'),
        text: 'Sag in einem Satz, was das Vorzeichen bedeutet, und ordne die Stärke mit Tau-b ein. Sind hier und in Schritt 3 alle Fragen richtig, öffnet sich in <a href="#u3">Übung 3</a> der zweite Teil.',
        mehr: [denk('Wo lese ich das ab?', { grund: 'k3-richtung',
          kurz: 'Die Fragen gehen nach zwei Zahlen, nach der Richtung, nach der Stärke und danach, warum Gamma dem Betrag nach größer ist. Die Zahlen stehen in der Ausgabe von Schritt 5.',
          denken: [
            '<b>Gamma:</b> die erste Zahl der Ausgabe, hinter <code>[1]</code>, mit Vorzeichen und drei Nachkommastellen.',
            '<b>Tau-b:</b> im Block „Kendall\'s Tau“ die Zahl hinter <code>tau =</code>.',
            '<b>Richtung und Stärke:</b> Das Vorzeichen übersetzt du mit dem Bild aus Schritt 5 in Worte, die Stärke liest du am Betrag von Tau-b ab.',
            '<b>Warum Gamma größer:</b> Vergleich, was Gamma und Tau-b im Nenner zählen.',
          ],
          bild: 'Richtung', bildtext: 'Ein Beispiel außerhalb der Aufgabe: Schicht und Gesundheit. Schalte die Kodierung der Gesundheit um. Der Zusammenhang bleibt, nur das Vorzeichen dreht sich.',
          verwechslung: 'Ohne <code>weights = wghtpew</code> kommen leicht andere Zahlen heraus. Prüf, ob das Gewicht in der Klammer steht.' })] },
    ],
    plenum: 'Für dieselben Daten gibt es zwei Zahlen, Gamma und Tau-b. Welche schreibt ihr in einen Bericht, und was muss dazu?',
    probier: { idee: 'Hängt die Zufriedenheit genauso stark mit der eigenen wirtschaftlichen Lage zusammen (ep03)?', code: T.frei_a3.code },
    ohneGrafik: 'Das Bild in Schritt 5 und das Element „Zum Anfassen“ in Schritt 4 haben eine Textfassung. Die beiden Zahlen stehen in der Ausgabe von Schritt 5: die erste hinter <code>[1]</code>, die zweite in der Zeile <code>tau = …</code>.' },

  { id: 'u2', n: 5, uebung: true, titel: 'Spearman und die Drittvariable', grund: 'gu2',
    frage: 'Wie sieht der Zusammenhang aus Aufgabe 3 im Streudiagramm aus, was sagt Spearman-ρ dazu, und gilt er in West und Ost gleichermaßen?',
    ziel: 'du hast das echte ⟪Streudiagramm⟫ angesehen, Spearman-ρ neben Pearson-r gelegt und mit dem Landesteil als ⟪Drittvariable⟫ geprüft, ob der Zusammenhang von etwas Drittem herrührt.',
    info: 'Dieselben Variablen wie in <a href="#a4">Aufgabe 3</a>: Lebenszufriedenheit (<code>ls01</code>) und die umgepolte Zufriedenheit mit der Demokratie. Jede Vorlage polt selbst um.',
    schritte: [
      { id: 'u2-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: vorL('u2'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k4-dritt',
          kurz: 'Du sagst vorher, was aus dem Zusammenhang aus Aufgabe 3 wird, wenn du ihn getrennt für West und Ost rechnest. Es zählt nicht, ob du richtig liegst: Deine Festlegung ist der Vergleichspunkt für Schritt 4.',
          denken: [
            'Überleg, ob der Landesteil beide Merkmale beeinflussen könnte, die Lebenszufriedenheit und die Zufriedenheit mit der Demokratie.',
            'Wenn ja: Was bliebe dann vom Zusammenhang übrig, wenn du nur innerhalb eines Landesteils rechnest? Und wenn nein?',
            'Wähl eine Antwort. Ob sie stimmt, siehst du, wenn in Schritt 5 alle Fragen richtig sind.',
          ],
          verwechslung: 'Ob sich West und Ost im Anteil der Zufriedenen unterscheiden, ist eine andere Frage als die, ob der Zusammenhang dort gleich stark ist. Hier geht es um r.' })] },
      { id: 'a4-1', art: 'code', titel: 'Erst das Bild: das Streudiagramm genauer', wk: ['a4a'], bekannt: 'ggplot() und geom_jitter() aus Aufgabe 3',
        text: 'Das ⟪Streudiagramm⟫ der echten Befragten kennst du aus Aufgabe 3, Schritt 2; die Vorlage zeichnet es noch einmal. Schau diesmal genauer hin: Folgen die Punkte grob einer Geraden, einer Kurve, oder liegen einzelne weit draußen? Davon hängt ab, ob r und ρ in Schritt 3 ähnlich ausfallen. Tausch danach im Journal <code>geom_jitter(alpha = 0.2)</code> gegen <code>geom_point()</code> und führ den Block noch einmal aus: Was zeigt das Bild ohne das Streuen?',
        mehr: [denk('Was suche ich im Bild?', { grund: 'ku2-bild',
          kurz: 'Pearson-r misst nur ⟪lineare|linear⟫ Zusammenhänge. Ob die Punkte grob einer Geraden folgen, einer Kurve (⟪nichtlinear⟫) oder ob einzelne ⟪Ausreißer⟫ weit draußen liegen, siehst du nur im Bild.',
          denken: [
            'Schau, wo die Punkte dicht liegen: Folgen sie grob einer Geraden, oder biegt die Wolke ab?',
            'Such Punkte weit außerhalb der Wolke: Gibt es ⟪Ausreißer⟫, und wie viele?',
            'Mit <code>geom_point()</code>: Wie viele verschiedene Punkte bleiben übrig, und warum sieht man nicht mehr, wo viele Befragte liegen?',
          ],
          verwechslung: 'Die Punkte liegen nicht wirklich nebeneinander: <code>geom_jitter()</code> streut sie nur leicht. Mit <code>geom_point()</code> liegen alle mit denselben zwei Antworten auf einem einzigen Punkt.' }),
          warum('Textfassung des Streudiagramms', esc(D.ALT.punktwolke))] },
      { id: 'u2-1', art: 'code', titel: 'Pearson-r und Spearman-ρ', wk: ['a4b'], bekannt: 'pearson_cor() und spearman_rho() aus Aufgabe 3',
        text: '⟪Spearman-ρ|spearman⟫ macht dasselbe wie Pearson-r, nur mit Rängen statt mit den Werten selbst. In Aufgabe 3 stand ρ schon in der Vorlage, nach r; hier legst du r und ρ nebeneinander und fragst, was ihr Abstand verrät. Die Vorlage rechnet r gewichtet und ρ ohne Gewicht. Lies die Zahlen hinter <code>r =</code> und <code>rho =</code>.',
        mehr: [denk('Was misst ρ?', { grund: 'ku2-rho',
          kurz: '<b>Spearman-ρ</b> ersetzt jede Antwort durch ihren Rang und rechnet dann wie Pearson-r. Darum stört es ρ nicht, wie weit ein ⟪Ausreißer⟫ draußen liegt. <code>spearman_rho()</code> rechnet immer ohne Gewicht.',
          denken: [
            'Such in der Ausgabe die Zahlen hinter <code>r =</code> und <code>rho =</code>.',
            'Vergleich beide: Liegen sie nah beieinander oder weit auseinander? Was sagt das über Ausreißer?',
          ],
          bild: 'PunkteLabor', bildtext: 'Ein Beispiel mit acht Befragten: Alter und Minuten für einen Fragebogen. Verschieb Person B und sieh, was mit r und ρ passiert.',
          verwechslung: '„r = 0 heißt: kein Zusammenhang.“ r = 0 heißt nur: kein ⟪linearer|linear⟫. Mit Ausreißern oder bei einem ⟪nichtlinearen⟫ Verlauf kann trotzdem einer da sein.' })] },
      { id: 'a4-3', art: 'code', titel: 'Drittvariable Landesteil prüfen', wk: ['a4c'],
        text: 'Prüf den Landesteil als ⟪Drittvariable⟫: Rechne r einmal nur im Westen und einmal nur im Osten. Hol die Vorlage ins Journal und führ sie aus: Sie rechnet den Westen (1). Dann tausch <b>im Journal</b> die markierte 1 gegen 2 und führ den Block noch einmal aus: der Osten.',
        mehr: [denk('Wie prüft man eine Drittvariable?', { grund: 'k4-dritt',
          kurz: 'Eine <b>Drittvariable</b> kann zwei Merkmale zugleich beeinflussen, als gemeinsame Ursache (⟪Confounding⟫). Prüfen kannst du das, indem du denselben Zusammenhang innerhalb jeder ⟪Kategorie|auspraegung⟫ der Drittvariable rechnest und mit dem Wert für alle vergleichst.',
          denken: [
            'Führ die Vorlage aus: <code>filter(eastwest == 1)</code> behält den Westen. Lies r.',
            'Tausch im Journal die markierte 1 gegen 2 und führ den Block noch einmal aus: der Osten.',
            'Leg die beiden Werte neben den Wert für alle aus Schritt 3.',
            'Frag dich: Bleibt der Zusammenhang etwa gleich, schrumpft er, verschwindet er oder kehrt er sich um?',
          ],
          bild: 'Drittvariable', bildtext: 'Ein anderes Beispiel: Internetnutzung und Gesundheit, getrennt nach Alter.',
          verwechslung: '„Wenn der Zusammenhang schrumpft, war er falsch.“ Er war richtig gemessen; er sagt nur etwas anderes, als man zuerst dachte.' })] },
      { id: 'u2-f', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(['a4-rho', 'a4-west', 'a4-ost', 'a4-dritt', 'a4-satz'], 'u2'),
        mehr: [denk('Wo lese ich das ab?', { grund: 'k4-dritt',
          kurz: 'Die Fragen gehen nach dem Vergleich von r und ρ, nach r in West und Ost, nach der Rolle des Landesteils und nach einem Satz für einen Bericht.',
          denken: [
            '<b>r und ρ:</b> Leg in Schritt 3 die beiden Zahlen nebeneinander und frag dich, was ρ anders macht als r.',
            '<b>West und Ost:</b> Schritt 4, einmal mit 1 und einmal mit 2; dann mit dem Wert für alle vergleichen.',
            '<b>Der Satz:</b> Prüf jede Option: Stimmen Richtung und Stärke, steht „gewichtet“ dabei, und behauptet sie eine Ursache?',
          ],
          verwechslung: 'Den Wert für alle als Wert für den Westen eintragen. West und Ost kommen aus Schritt 4.' })] },
    ],
    ohneGrafik: 'Das Streudiagramm hat eine Textfassung (Schritt 2). Alle Antworten kommen aus Schritt 3 und 4: <code>r = …</code> und <code>rho = …</code> aus <code>pearson_cor()</code> und <code>spearman_rho()</code>.' },

  { id: 'u3', n: 6, uebung: true, titel: 'Welches Maß passt?', grund: 'gu3',
    frage: 'Welches Zusammenhangsmaß passt zu welchem Paar von Variablen, und warum liefern die Maße für dieselben Daten verschiedene Zahlen?',
    ziel: 'du hast die Skalenniveautafel um die Zeile „welches Zusammenhangsmaß“ ergänzt und weißt, warum man Zusammenhänge nur mit demselben Maß vergleicht.',
    schritte: [
      { id: 'a3-5', art: 'bild', titel: 'Zum Anfassen: Maß wählen, Maße vergleichen', baustein: 'AnfassenMasse', haken: 'Alle Teile erledigt',
        text: 'Du wählst zu fünf Paaren von Variablen das passende Maß. Dann findest du unter fünf Zahlen für dieselben Daten Cramér-V. Weil die Zahlen Gamma und Tau-b aus <a href="#a3">Übung 1</a> enthalten, öffnet sich der zweite Teil, sobald dort alle Fragen richtig sind.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k5-baum',
          kurz: 'Für jedes ⟪Skalenniveau⟫ gibt es eigene Zusammenhangsmaße. Bei zwei Variablen entscheidet das niedrigere Skalenniveau.',
          denken: [
            'Frag bei jeder Variable zuerst nach der Reihenfolge, dann nach den Abständen.',
            'Zähl bei Variablen ohne Reihenfolge die Kategorien: Je zwei? Dann gibt es ein eigenes Maß.',
            'Im zweiten Teil: Welches Maß hat kein Vorzeichen?',
          ],
          verwechslung: '„Der eine Zusammenhang hat ein größeres Gamma als der andere ein V, also ist er stärker.“ Gamma und V sind verschiedene Maßstäbe.' })] },
    ] },

  { id: 'u4', n: 7, uebung: true, titel: 'In die Landesteile schauen', grund: 'gu4',
    frage: 'Wie zufrieden sind die Menschen in West und Ost, und warum ändert das Gewicht innerhalb eines Landesteils fast nichts?',
    ziel: 'du kannst den Anteil der Zufriedenen für jeden Landesteil ablesen und erklären, warum das Gewicht erst wirkt, wenn West und Ost zusammengezählt werden.',
    info: 'Dieselbe Frage wie in <a href="#a1">Aufgabe 1</a> (<code>ps03</code>, zufrieden = 1 bis 3), jetzt getrennt nach Landesteil (<code>eastwest</code>: 1 West, 2 Ost).',
    schritte: [
      { id: 'a1-2', art: 'code', titel: 'In die Landesteile schauen', wk: ['a1b'], bekannt: 'filter() aus Sitzung 2',
        text: 'Die Vorlage zeigt den Osten (<code>eastwest == 2</code>), ohne und mit Gewicht. Hol sie ins Journal und führ sie aus. Dann tausch <b>im Journal</b> beide markierten Stellen gegen 1 (Westen) und führ den Block noch einmal aus. Beide Stellen müssen gleich sein. Vergleiche dann: Wie stark ändert das Gewicht die Zahl in einem Landesteil, wie stark in Aufgabe 1 für ganz Deutschland?',
        mehr: [denk('Warum zwei markierte Stellen?', { grund: 'k1-landesteil',
          kurz: '<code>filter(eastwest == 2)</code> behält nur die Befragten im Osten; 1 heißt Westen. Die Kette steht zweimal da, ohne und mit Gewicht, und jede hat ihr eigenes <code>filter()</code>. Darum gibt es zwei markierte Stellen, und beide müssen gleich sein.',
          denken: [
            'Führ die Vorlage zuerst so aus, wie sie ist: Das ist der Osten. Lies in beiden Tabellen Cum. % in Zeile 3.',
            'Tausch im Journal beide markierten Stellen gegen 1 und führ den Block noch einmal aus: der Westen.',
            'Vergleich innerhalb jedes Landesteils: Wie stark unterscheiden sich die Tabellen ohne und mit Gewicht?',
            'Vergleich dann Ost und West miteinander: Wo sind mehr Menschen mindestens etwas zufrieden?',
          ],
          bild: 'Mischung', bildtext: 'Ein anderes Beispiel: der Anteil ohne Konfession in West und Ost. Schieb den Regler für den Ost-Anteil und sieh, wie der Gesamtanteil ohne und mit Gewicht wandert.',
          verwechslung: 'Tauschst du nur eine Stelle, vergleichst du einen Landesteil ohne Gewicht mit dem anderen mit Gewicht.',
          zusatz: 'Das doppelte Gleichheitszeichen <code>==</code> fragt „ist gleich?“.' })] },
      { id: 'u4-f', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(['a1-ost', 'a1-west'], 'u4'),
        mehr: [denk('Wo lese ich das ab?', { grund: 'k1-landesteil',
          kurz: 'Beide Zahlen stehen in der Spalte Cum. %, Zeile 3, in den Tabellen aus Schritt 1.',
          denken: [
            '<b>Osten:</b> Schritt 1, so wie die Vorlage ist. Ob mit oder ohne Gewicht, macht kaum einen Unterschied.',
            '<b>Westen:</b> Schritt 1 mit 1 an beiden markierten Stellen.',
          ],
          verwechslung: 'R schreibt Kommazahlen mit Punkt: 12.3 heißt 12,3.' })] },
    ] },

  { id: 'u5', n: 8, uebung: true, titel: 'Die Parteien vergleichen', grund: 'gu5',
    frage: 'Bei welchen Parteien ist die Zufriedenheit mit der Demokratie hoch, bei welchen niedrig?',
    ziel: 'du kannst mit Zeilenprozenten zeigen, wo der Zusammenhang aus Aufgabe 2 liegt, und weißt, was V über die Richtung sagt.',
    info: 'Dieselben Variablen wie in <a href="#a2">Aufgabe 2</a>: Wahlabsicht (<code>pv01</code>) und Zufriedenheit in zwei Gruppen.',
    schritte: [
      { id: 'u5-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: vorL('u5'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k2-tabelle',
          kurz: 'Du schätzt, unter den Wählenden welcher Partei am wenigsten Menschen mindestens etwas zufrieden mit der Demokratie sind. Es zählt nicht, ob du richtig liegst: Deine Festlegung ist der Vergleichspunkt für die Tabelle in Schritt 3.',
          denken: [
            'In Aufgabe 2 hast du gemessen, wie stark Wahlabsicht und Zufriedenheit zusammenhängen. Wie sich die Zufriedenheit auf die Parteien verteilt, zeigt erst die Tabelle in Schritt 3.',
            'Stell dir die Menschen vor, die die einzelnen Parteien wählen würden: Wer ist mit der Demokratie in Deutschland eher zufrieden, wer eher nicht?',
            'Wähl eine Partei. Ob sie stimmt, siehst du, wenn in Schritt 4 alle Fragen richtig sind.',
          ],
          verwechslung: 'Die Zufriedenheit mit der Demokratie ist nicht dasselbe wie die Zufriedenheit mit der Regierung. Gefragt wurde nach der Demokratie in Deutschland.' })] },
      { id: 'a2-1', art: 'frage', titel: 'Skalenniveau bestimmen', frage: frage('a2-niveau', 'u5'),
        text: 'Welches Skalenniveau hat die Wahlabsicht? Davon hängt ab, welches Maß passt.',
        mehr: [denk('nominal, ordinal, metrisch', { grund: 'k2-niveau',
          kurz: 'Für jedes <b>Skalenniveau</b> gibt es eigene Zusammenhangsmaße. Kurz gesagt sagt das Skalenniveau, ob die Werte eine Reihenfolge haben und ob ihre Abstände gleich viel bedeuten.',
          denken: [
            'Lies die acht Antworten von <code>pv01</code> in der Einleitung von Aufgabe 2.',
            'Frag zuerst nach der Reihenfolge: Lässt sich eine Antwort sinnvoll über oder unter einer anderen einordnen?',
            'Frag nur dann, wenn es eine Reihenfolge gibt, nach den Abständen: Bedeuten sie überall gleich viel?',
          ],
          verwechslung: 'Bei zwei Variablen entscheidet das niedrigere Skalenniveau, welches Maß passt.' })] },
      { id: 'a2-2', art: 'code', titel: 'Die Parteien vergleichen', wk: ['a2b'], bekannt: 'mutate() mit rec() und crosstab() aus Sitzung 5',
        text: 'Wie viel Prozent sind je Wahlabsicht mindestens etwas zufrieden? Die Kette fasst die Zufriedenheit zuerst zu zwei Kategorien zusammen (⟪rekodieren⟫ mit <code>mutate()</code> und <code>rec()</code>), dann zeigt <code>crosstab()</code> eine ⟪Kreuztabelle⟫ mit ⟪Zeilenprozenten⟫, gewichtet.',
        mehr: [denk('Wie lese ich die Tabelle?', { grund: 'k2-tabelle',
          kurz: 'Die Kette bildet die Variable <code>zufrieden</code>: Codes 1 bis 3 werden 1, Codes 4 bis 6 werden 0, alles andere wird leer. <code>crosstab()</code> zeigt dann je Wahlabsicht, wie sie sich auf zufrieden und unzufrieden aufteilt (<b>Zeilenprozente</b>), gewichtet.',
          denken: [
            'Jede Wahlabsicht hat zwei Zeilen: oben die Anzahl (Summe der Gewichte), darunter „row %“.',
            'Geh für eine Partei in die Zeile „row %“ und dann in die Spalte „zufrieden“.',
            'Lass den Blick die Spalte „zufrieden“ hinablaufen: Wo ist der Anteil hoch, wo niedrig?',
          ],
          verwechslung: 'Die obere Zeile jeder Partei ist gewichtet keine Personenzahl, sondern eine Summe der Gewichte.' })] },
      { id: 'u5-f', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(['a2-gruene', 'a2-afd', 'a2-richtung'], 'u5'),
        mehr: [denk('Wo lese ich das ab?', { grund: 'k2-tabelle',
          kurz: 'Die Prozente stehen in der Kreuztabelle aus Schritt 3. Für die Richtung überlegst du, was V überhaupt messen kann.',
          denken: [
            '<b>Prozente je Partei:</b> Zeile „row %“ unter dem Parteinamen, Spalte zufrieden.',
            '<b>Richtung:</b> Hat die Wahlabsicht eine Reihenfolge? Und hat V ein Vorzeichen?',
          ],
          verwechslung: 'R schreibt Kommazahlen mit Punkt: 12.3 heißt 12,3.' })] },
    ] },

  { id: 'u6', n: 9, uebung: true, titel: 'Wiederholung: Sitzung 1 bis 6 verknüpfen', grund: 'gu6',
    frage: 'Welche Mitte, welche Prozentzahl, welches Verfahren passt wann, und was ist vor jeder Zahl schon entschieden?',
    ziel: 'du hast Begriffe und Verfahren aus Sitzung 1 bis 6 auseinandergehalten und weißt, in welcher Sitzung du jedes noch einmal nachlesen kannst.',
    info: 'Diese Übung braucht weder das Lernjournal noch die ALLBUS-Datei. Sie fragt zwischen den Sitzungen: Was gehört zusammen, was unterscheidet sich? Antworte aus dem Kopf; jede Rückmeldung sagt dir, wo das gebaut wurde. Du brauchst etwa eine Viertelstunde.',
    schritte: [
      { id: 'u6-1', art: 'fragen', titel: 'Eine Variable beschreiben', fragen: D.FRAGEN_WIEDERHOLUNG['u6-1'],
        text: 'Vier Fragen zu Sitzung 2 bis 5: welche Mitte zu welchen Antworten passt, welche Streuung dazugehört und wer bei einer Prozentzahl die 100 % sind.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'kw-beschreiben',
          kurz: 'Jede Frage verbindet zwei Sitzungen. Antworte aus dem Kopf und prüf dann; die Rückmeldung nennt die Sitzung zum Nachlesen. Verstehen zu Übung 6 sammelt die Querverbindungen.',
          denken: [
            'Bei der Mitte: Was verlangt jede Mitte von den Antworten, nur eine Reihenfolge oder auch gleiche Abstände?',
            'Bei sehr langen Zeiten: Welche Kennwerte rechnen jeden Abstand ganz ein?',
            'Bei den Prozentzahlen: Was steht im Nenner, und was im Zähler?',
          ],
          verwechslung: 'Prozent und Prozentpunkte sind zweierlei. Wie du zwei Gruppen in Prozentpunkten vergleichst, kennst du aus Sitzung 5.' })] },
      { id: 'u6-2', art: 'fragen', titel: 'Wer zählt mit, wie viel, in welche Richtung?', fragen: D.FRAGEN_WIEDERHOLUNG['u6-2'],
        text: 'Drei Fragen dazu, was vor jeder Zahl entschieden ist: wer überhaupt mitzählt, wie viel jede Person zählt und was ein höherer Code heißt.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'kw-wer',
          kurz: 'Hier treffen Sitzung 1 (fehlende Werte), Sitzung 2 (Polung), Sitzung 4 (wer zählt mit?) und dieses Kapitel (Gewicht, Umpolen) zusammen.',
          denken: [
            'Wer fehlt bei einer einzelnen Variable? Und wer fehlt, sobald zwei gebraucht werden?',
            'Was ändert ein Gewicht an einer Person, und was lässt es, wie es ist?',
            'Lies bei jeder Variable: Wofür steht dort der höchste Code?',
          ],
          verwechslung: 'Ein höherer Code heißt nicht immer „mehr“. Lies zuerst die ⟪Wertelabels|wertelabel⟫.' })] },
      { id: 'u6-3', art: 'fragen', titel: 'Zwei Variablen: Verfahren wählen und deuten', fragen: D.FRAGEN_WIEDERHOLUNG['u6-3'],
        text: 'Zum Schluss die Zusammenhänge aus Sitzung 5 und 6: welches Verfahren zu welchem Paar passt, was die beiden Maße dieses Kapitels gemeinsam haben und was p sagt. Für die erste Frage brauchst du diese zwei Paare:',
        html: '<table class="daten voll"><caption class="sr-only">Zwei Paare von Variablen</caption><thead><tr><th scope="col">Paar</th><th scope="col" style="text-align:left">erste Variable</th><th scope="col" style="text-align:left">zweite Variable</th></tr></thead><tbody>'
          + '<tr><th scope="row">A</th><td style="text-align:left">Erhebungsweg <code>mode</code>: Papier, online oder Interview</td><td style="text-align:left">Zufriedenheit mit der Demokratie in zwei Gruppen: zufrieden oder unzufrieden</td></tr>'
          + '<tr><th scope="row">B</th><td style="text-align:left">Alter in Jahren <code>age</code></td><td style="text-align:left">Arbeitsstunden pro Woche <code>dw15</code></td></tr></tbody></table>',
        mehr: [denk('Wie gehe ich vor?', { grund: 'kw-zusammenhang',
          kurz: 'Hier verbindest du das ⟪Skalenniveau⟫ aus Sitzung 2, die Kreuztabelle mit dem Chi-Quadrat-Test aus Sitzung 5 und die beiden Maße aus diesem Kapitel.',
          denken: [
            'Frag bei jeder Variable der Tabelle: Gibt es eine Reihenfolge? Gleiche Abstände?',
            'Leg die beiden Maße nebeneinander: Wertebereich, Skalenniveau, Vorzeichen.',
            'Beim p: Aus welcher Welt kamen in Sitzung 5 die gezogenen Stichproben?',
          ] })] },
    ] },
  { id: 'u7', n: 10, uebung: true, titel: 'Cramér-V für die große Umfrage', grund: 'gu7',
    frage: 'Wie stark hängen Region und Konfession in Tabelle B mit 2.000 Befragten zusammen?',
    ziel: 'du hast Cramér-V ohne Vorbild in seine Formel eingesetzt und weißt, warum die Tabelle mit dem größeren Chi-Quadrat nicht die mit dem stärkeren Zusammenhang sein muss.',
    info: 'Tabelle B kennst du aus <a href="#a2">Aufgabe 2</a>, Schritt 1, Teil 3: dieselben Zeilen und Spalten wie Tabelle A, aber 2.000 Befragte. Diese Übung braucht weder das Lernjournal noch die ALLBUS-Datei.',
    schritte: [
      { id: 'u7-z', art: 'bild', titel: 'Zum Anfassen: Cramér-V für Tabelle B', baustein: 'AnfassenTabelleB', haken: 'Alle Teile erledigt',
        text: 'Du setzt Cramér-V für Tabelle B Teil für Teil in die Formel ein, wie in Aufgabe 2 für Tabelle A, diesmal ohne Vorbild. Dann legst du beide Tabellen auf das Lineal der ⟪Faustregel nach Cohen⟫. Jede Aufgabe prüfst du mit <b>Prüfen</b>.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'ku7-formel',
          kurz: 'Die Formel ist dieselbe wie in Aufgabe 2: ⟪Cramér-V|cramers-v⟫ teilt ⟪Chi-Quadrat|chi-quadrat⟫ durch das größtmögliche Chi-Quadrat n × (k − 1) und zieht die Wurzel.',
          denken: [
            'Teil 1: Welches Chi-Quadrat gehört zu Tabelle B? Wo steht die Zahl aller Befragten? Hat sich an k etwas geändert?',
            'Teil 2: In welchem grauen Band des Lineals der ⟪Faustregel nach Cohen⟫ liegt der Punkt für B?',
          ],
          verwechslung: '„Mehr Chi-Quadrat heißt stärker.“ Chi-Quadrat wächst mit der Zahl der Befragten; die Stärke sagt erst V.' })] },
    ] },
];

/* ---------- Weiter, wenn du magst ---------- */
const FREI = {
  a1: [
    { stufe: 'Abwandeln', text: 'Ändert die Gewichtung auch ⟪Mittelwert⟫ und ⟪Median⟫ der Zufriedenheit?', tipp: '<code>allbus %&gt;% describe(ps03)</code>, einmal ohne und einmal mit <code>weights = wghtpew</code>. Vergleiche Mean und Median.' },
    { stufe: 'Erweitern', text: 'Wie viele gehören keiner Religionsgemeinschaft an, ohne und mit Gewicht?', tipp: 'Die Konfession steht in <code>rd01</code>; Code 6 heißt „keine“. Zähl sie wie in Schritt 2 einmal ohne, einmal mit Gewicht aus. Im Mischpult in „Verstehen“ siehst du, warum sich die Zahl hier stark ändert.' },
  ],
  a2: [
    { stufe: 'Abwandeln', text: 'Wie unterscheiden sich West und Ost in der Zufriedenheit, und was sagt Phi dazu?', tipp: 'Die Probier-Vorlage bildet <code>zufrieden</code>, zeigt <code>crosstab(eastwest, zufrieden, percentages = "row", weights = wghtpew)</code> und rechnet <code>phi(eastwest, zufrieden, weights = wghtpew)</code>. Bei einer Vierfeldertafel zeigt <code>phi()</code> ein Vorzeichen; für die Stärke zählt der Betrag.' },
    { stufe: 'Erweitern', text: 'Was ändert sich an V, wenn du die Zufriedenheit mit allen sechs Ausprägungen nimmst statt in zwei Gruppen?', tipp: '<code>chi_square(pv01, ps03, weights = wghtpew)</code>, ganz ohne <code>mutate()</code>. Vergleiche V mit Schritt 2.' },
  ],
  a4: [
    { stufe: 'Abwandeln', text: 'Hängt die Links-rechts-Einstufung (pa01: 1 = links, 10 = rechts) mit der Zufriedenheit zusammen?', tipp: 'Bilde <code>zufriedenheit</code> wie in Schritt 2 (umgepolt) und rechne dann <code>pearson_cor(zufriedenheit, pa01, weights = wghtpew)</code>; die Probier-Vorlage macht beides schon. Achte aufs Vorzeichen: Was heißt ein höherer Code bei <code>pa01</code>?' },
    { stufe: 'Erweitern', text: 'Folgen die Punkte im ⟪Streudiagramm⟫ eher einer Geraden oder einer Kurve, und gibt es Ausreißer?', tipp: 'Das schaust du dir in Übung 2, Schritt 2 genauer an, auch einmal ohne das Streuen von <code>geom_jitter()</code>.' },
  ],
  a3: [
    { stufe: 'Abwandeln', text: 'Hängt die Zufriedenheit genauso stark mit der eigenen wirtschaftlichen Lage zusammen?', tipp: '<code>ep03</code> hat dieselben Codes wie <code>ep01</code>. Tausch in <code>kendall_tau()</code> die Variable aus.' },
    { stufe: 'Erweitern', text: 'Zeig den Zusammenhang als Tabelle: Wie viele sind je Einschätzung der Wirtschaftslage zufrieden?', tipp: 'Bilde <code>zufrieden</code> wie in Aufgabe 2 und nimm <code>crosstab(ep01, zufrieden, percentages = "row", weights = wghtpew)</code>.' },
  ],
  u2: [
    { stufe: 'Erweitern', text: 'Brauchen ältere Befragte länger für den Fragebogen? Vergleiche r und ρ mit allen ⟪Fällen|fall⟫ und nur bis 180 Minuten.', tipp: '<code>pearson_cor(age, xt10, weights = wghtpew)</code> und <code>spearman_rho(age, xt10)</code>, dann dasselbe mit <code>filter(xt10 &lt;= 180)</code> davor. Was machen die Ausreißer mit r?' },
    { stufe: 'Eigene Frage', text: 'Prüf den Zusammenhang aus Aufgabe 3 mit einer anderen Drittvariable.', tipp: 'Rechne r innerhalb jeder Kategorie der Drittvariable, wie in Schritt 4 mit <code>filter()</code>, und vergleiche mit dem Wert für alle. Halte im Journal fest, was du gefunden hast.' },
  ],
  u5: [
    { stufe: 'Eigene Frage', text: 'Hängt die Zufriedenheit mit der Konfession zusammen?', tipp: 'Die Konfession steht in <code>rd01</code> und hat keine Reihenfolge. Die zwei Gruppen der Zufriedenheit bildest du wie in Schritt 3; dann <code>chi_square(rd01, zufrieden, weights = wghtpew)</code>.' },
  ],
};

/* ---------- Eigene Schrittarten dieses Kapitels ---------- */

/** Eine einzelne Auswahlfrage mitten in der Aufgabe (Skalenniveau, Maß). Die Antwort wird unter ihrer ID gespeichert. */
function frage1(s, H) {
  const q = s.frage; const f = document.createElement('form'); f.noValidate = true; f.className = 'fragen';
  const a = H.S.antwort[q.id] ?? '';
  f.innerHTML = `<div class="frage" data-q="${q.id}"><fieldset><legend>${H.codeHtml(q.label)}</legend><div class="radios">${q.options.map(o => `<label><input type="radio" name="${q.id}" value="${esc(o.value)}" ${a === o.value ? 'checked' : ''}> ${esc(o.label)}</label>`).join('')}</div></fieldset><p class="r" aria-live="polite"></p></div><div><button type="submit" class="knopf">Prüfen</button></div>`;
  const zeigen = () => {
    const v = H.S.antwort[q.id]; const box = $('.frage', f); if (!v) return;
    const J = window.LernpfadPruefen; let ok, text;
    if (J) { const j = J(q, v); ok = j.result === 'right'; text = j.text; } else { ok = v === q.target; text = ok ? q.right : q.hint; }
    box.className = 'frage ' + (ok ? 'ok' : 'no');
    $('.r', box).innerHTML = (ok ? 'Richtig: ' : 'Noch nicht. ') + H.codeHtml(text || '');
    if (ok) H.fertig(s.id);
  };
  f.onsubmit = ev => {
    ev.preventDefault(); const v = $('input:checked', f)?.value;
    if (!v) { $('.r', f).textContent = 'Wähl zuerst eine Antwort.'; return; }
    H.S.antwort[q.id] = v; H.sichern(); zeigen();
    document.dispatchEvent(new CustomEvent('lernpfad:antworten', { detail: { schritt: s.id, antworten: { ...H.S.antwort } } }));
  };
  if (a) { if (document.readyState === 'complete') setTimeout(zeigen); else addEventListener('load', zeigen); }
  return f;
}

return { BILD, TASKS, FREI, typen: { frage: frage1 } };
};
