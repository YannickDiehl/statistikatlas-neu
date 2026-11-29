/* Kapitel 2 „Vom Fragebogen zum Datensatz“: Aufgaben und Zusatzinfos für die Lernpfad-Engine.
   Kursplan (26.11.2026, docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md §3.4; Regeln docs/entwicklung/arbeitsregeln/regeln.md):
   Kern im Reiter „Aufgaben“ (etwa 45 Minuten; neu gebaut: Kodieren mit dem Codebuch, Polung, das Skalenniveau mit der Tafel der
   Skalenniveaus, fehlende Werte nach ihrem Grund; aufgefrischt: Datenmatrix, Fall, Variable, Wert, Code, Wertelabel, TNZ aus Sitzung 1):
     Aufgabe 1 (a1)  Ein Fragebogen wird zur Zeile. Zum Anfassen (a1-z): Codes eintragen, Variablen sortieren, was geht (Tafel);
                     der Fragebogen aus dem ALLBUS mit codebook() (a1-2), Fragen a1_age, a1_educ, a1_ep03, a1_rang (a1-5);
                     a1_id02 (die Schicht) steht in Übung 4.
     Aufgabe 2 (a3)  Was auf Papier fehlt. Codebuch der Papierbögen (a3-1), Fragen a3_st01, a3_pt03, a3_split (a3-4).
   Übungsaufgaben (uebung: true, freiwillig; kein Kern baut auf ihnen auf):
     Übung 1 (a2)  Wer hat online geantwortet? (bisher Aufgabe 2 mit den Papierbögen: Fälle auswählen mit filter(); Gegenlesung,
                   Befund 6: die Vorlage von Aufgabe 2 zeigt den Papier-Code. Neue Fragen a2_code_cawi, a2_online aus UEBUNG1_FRAGEN)
     Übung 2 (u2)  Wo gibt es zwei Kreuze? (der Vergleich mit allen Befragten, bisher a3-p und a3-2; Fragen a3_mfn_papier,
                   a3_mfn_alle, a3_wo)
     Übung 3 (a4)  Drei Datentypen in einem Datensatz (bisher Aufgabe 4)
     Übung 4 (u1)  Die vierte Frage: die Schicht (Aufgaben-Abgleich 28.11.2026: a1_id02 aus dem alten Fragenschritt von Aufgabe 1, dazu
                   u1_keine aus UEBUNG4_FRAGEN; Schritt a1-3 „Vom Wort zum Code“ mit alter Id, Fragenschritt u1-f)
   Schritt- und Fragen-Ids bleiben; neu sind die Aufgaben u2 und u1 und ihre Fragenschritte u2-f und u1-f. Weggefallen sind a1-p (die Festlegung zur
   Polung beantwortet jetzt Teil 1 des Elements), a1-1 (der Fragebogen steht jetzt in a1-2), a1-3 (das Nachschlagen steht im Text von
   a1-5), a1-4 (der Leseschritt „Menge oder Name?“ ist jetzt Teil 2 und 3 des Elements) und a3-3 (die −11 liest du in a3-1 ab).
   Fragen je Abschnitt aus KERN_FRAGEN (content.ts), Wortlaut aus TEXT_LERNPFAD und VERWEISE_LERNPFAD, Hilfen aus HINTS_LERNPFAD.
   Wird nach daten.js geladen; die Engine ruft window.KAPITEL(hilfen) einmal auf. */
'use strict';
window.KAPITEL = ({ D, T, esc, warum, denk }) => {
/* Dieses Kapitel hat keine Aufgabenbilder (D.SVG). Die Engine fragt in den „?“-Fenstern zuerst D.SVG[bild] ab; ohne leeres Objekt bricht das Öffnen ab. */
if (!D.SVG) D.SVG = {};

/* ---------- Fragen im Wortlaut dieser Seite ---------- */
/* Zwei Anpassungen an die Engine: Backticks in den Antwortmöglichkeiten fallen weg (die Engine zeigt Optionen als reinen Text), und der
   Anfang „Stimmt:“, „Genau.“ bzw. „Noch nicht.“ fällt weg, weil die Engine selbst „Richtig:“ bzw. „Noch nicht.“ davorsetzt. */
const ersetzen = (t, paare) => (paare || []).reduce((s, [a, b]) => s.split(a).join(b), t);
const lp = (id, t) => (typeof t !== 'string' ? t : ersetzen(ersetzen(t, D.TEXT_LERNPFAD[id]), D.VERWEISE_LERNPFAD));
const ohneRichtig = t => t.replace(/^(Stimmt|Genau)[.:]\s*/, '');
const ohneNoch = t => t.replace(/^Noch nicht\.\s*/, '');
const jeWert = (o, f) => o && Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v)]));
const ALLE = Object.fromEntries([...Object.values(D.QUESTIONS).flat(), ...D.UEBUNG1_FRAGEN, ...D.UEBUNG4_FRAGEN].map(q => [q.id, q]));
/** Eine Frage im Wortlaut dieser Seite. Ids und Zielwerte bleiben. */
const frage = id => {
  const q = ALLE[id], u = t => lp(id, t);
  return {
    ...q, label: u(q.label), right: ohneRichtig(u(q.right)), hint: ohneNoch(u(q.hint)), ...(q.help ? { help: u(q.help) } : {}),
    ...(q.specialInput ? { specialInput: jeWert(q.specialInput, t => ohneNoch(u(t))) } : {}),
    ...(q.wrongByOption ? { wrongByOption: jeWert(q.wrongByOption, t => ohneNoch(u(t))) } : {}),
    ...(q.options ? { options: q.options.map(o => ({ ...o, label: u(o.label).replace(/`/g, '') })) } : {}),
  };
};
const fragen = ids => ids.map(frage);

/* ---------- Hilfe in drei Stufen (Engine: D.HINTS[Aufgaben-Id]) und Festlegungen ---------- */
D.HINTS = D.HINTS_LERNPFAD;
/** Festlegen mit Auflösung (erscheint, sobald alle Fragen der Übung richtig sind), ohne Antworten anderer Abschnitte. */
const festlegen = k => ({ ...D.VORHERSAGE_LERNPFAD[k], aufloesung: D.AUFLOESUNG_LERNPFAD[k] });

/* Übung 1 fragt nach den Online-Befragten; die Atlas-Vorlage a2b fragt im Kommentar nach dem Papierbogen. Gleicher Code, eigener Kommentar. */
D.TEMPLATES.a2b_online = { ...D.TEMPLATES.a2b, code: D.TEMPLATES.a2b.code.replace('# Welcher Code steht für den Papierbogen?', '# Welcher Code steht für die Online-Befragten (CAWI)?') };

const RSTUDIO = warum('Lieber in RStudio?', 'Dann führst du dort vorher den Startblock aus (Pakete laden, ALLBUS einlesen). Danach kopierst du die Vorlagen mit <b>Kopieren</b> in dein ⟪Skript⟫.<pre>' + esc(T.start.code) + '</pre>', 'r1');

/* ---------- Aufgaben ---------- */
const TASKS = [
  { id: 'a1', n: 1, titel: 'Ein Fragebogen wird zur Zeile', pflicht: true, grund: 'g1',
    frage: 'Welche Zahlen stehen in der Zeile einer befragten Person, und was darfst du mit ihnen tun?',
    ziel: 'du hast Antworten mit dem Codebuch in Codes übersetzt, erst an einem Beispiel, dann an einem Fragebogen mit Fragen aus dem ALLBUS, und Variablen des ALLBUS nach ihrem ⟪Skalenniveau⟫ in eine Tafel sortiert.',
    info: 'Jede Zeile im ALLBUS war einmal ein ausgefüllter Fragebogen, eine befragte Person: ein ⟪Fall⟫ (kennst du aus Sitzung 1). Im Datensatz stehen aber keine Kreuze und Wörter, sondern Zahlen, ⟪Codes|code⟫. Welcher Code zu welcher Antwort gehört, steht im ⟪Codebuch⟫. Du übersetzt zuerst einen kurzen Beispiel-Fragebogen und fragst dich, was für Zahlen das eigentlich sind. Danach übersetzt du einen Fragebogen mit Fragen aus dem ALLBUS.',
    infoMehr: [RSTUDIO],
    schritte: [
      { id: 'a1-z', art: 'bild', titel: 'Zum Anfassen: Codes eintragen, Variablen sortieren', baustein: 'AnfassenZeile', haken: 'Alle Teile erledigt',
        text: 'Bevor du mit dem ALLBUS arbeitest, übersetzt du einen kurzen Beispiel-Fragebogen selbst in eine Zeile der ⟪Datenmatrix⟫. Danach sortierst du sechs Variablen des ALLBUS danach, was ihre Codes sind, und baust daraus eine Tafel. Jede Aufgabe prüfst du mit <b>Prüfen</b>.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k2-zuordnen',
          kurz: 'In Teil 1 trägst du die Codes einer Beispielperson in ihre Zeile ein; das Codebuch des Beispiels steht darunter. In Teil 2 und 3 entscheidest du für sechs Variablen des ALLBUS, was ihre Codes sind und was man mit ihnen tun darf. Den Beispiel-Fragebogen gibt es im ALLBUS nicht; er verrät nichts über den Fragebogen in Schritt 2.',
          denken: [
            'Teil 1: Such im Codebuch zu jeder Spalte die Zeile mit ihrem Namen, dann das Wort vom Fragebogen in der Spalte Value Labels, dann den Code links daneben in der Spalte Values.',
            'Achte darauf, wofür die 1 steht, und lies jede Zeile ganz, auch kursiv unter dem Trennstrich.',
            'Teil 2: Frag bei jeder Variable zuerst, ob die Codes eine Reihenfolge haben. Wenn ja: Bedeutet ein Schritt überall gleich viel?',
            'Teil 3: Überleg für jede Spalte, was eine Reihenfolge und was gleiche Abstände erlauben.',
          ],
          verwechslung: 'Platz auf dem Fragebogen und Code: Wer abzählt, an welcher Stelle das Kreuz steht, statt im Codebuch nachzusehen, kodiert falsch.' })] },
      { id: 'a1-2', art: 'code', titel: 'Der Fragebogen und das Codebuch', wk: ['a1'], bekannt: 'das Codebuch und codebook() für eine Variable aus Sitzung 1', neu: true, baustein: 'Fragebogen',
        text: 'Jetzt ein Fragebogen mit vier Fragen aus dem ALLBUS; er steht unter der Vorlage. Die Antworten sind ausgedacht, so einen Fragebogen gibt es im ALLBUS nicht. Unter jeder Frage steht der Name ihrer ⟪Variable⟫. Die Vorlage ist fertig: Führ sie im Journal aus. Sie zeigt das ⟪Codebuch⟫ der vier Variablen als Tabelle, mit einer Zeile je Variable.',
        mehr: [denk('Wo steht was in der Tabelle?', { grund: 'k2-eintrag',
          kurz: '<code>codebook()</code> schlägt hier vier Variablen auf einmal nach; mehrere trennst du mit Komma. Die Ausgabe ist eine Tabelle mit einer Zeile je Variable, aufgebaut wie das Codebuch im Beispiel aus Schritt 1.',
          denken: [
            'In der Spalte Label steht das ⟪Variablenlabel⟫: Passt es zur Frage auf dem Fragebogen?',
            'In der Spalte Values stehen die gültigen Codes untereinander. Steht dort nur ein Bereich „von - bis“ mit der Zahl verschiedener Werte (distinct), zeigt die Tabelle keine ⟪Wertelabels|wertelabel⟫: Die Zahl ist dann selbst der Wert.',
            'In der Spalte Value Labels steht neben jedem Code sein Wort. Hier suchst du in Schritt 3 die Antworten vom Fragebogen.',
            'Die Spalte Freq. zählt, wie oft jeder Code vorkommt. Unter dem Trennstrich stehen kursiv die ⟪fehlenden Werte|fehlende-werte⟫ mit Code, Grund und Anzahl; darum geht es in Aufgabe 2.',
          ],
          verwechslung: 'Die Zahl in der Spalte ID ist die Position der Variable im Datensatz, eine Zahl in Freq. eine Anzahl. Beides ist kein Code.',
          zusatz: 'In RStudio öffnet dieselbe Zeile die Tabelle im Viewer (unten rechts).' }),
          denk('Was steht auf dem Fragebogen?', { grund: 'k2-beschriftungen',
          kurz: 'Auf dem Fragebogen stehen die Fragen in Worten und die Antworten der Person, darunter die Namen der vier Variablen im ALLBUS. Jede Variable trägt drei Beschriftungen: den <b>Variablennamen</b> (kurz, für R), das ⟪Variablenlabel⟫ (was gefragt wurde) und die ⟪Wertelabels⟫ (was jeder Code bedeutet). Auf dem Fragebogen steht nur eine davon.',
          denken: [
            'Geh die vier Fragen durch: Wo hat die Person eine Zahl eingetragen, wo ein Kästchen angekreuzt?',
            'Merk dir zu jeder Frage den Variablennamen darunter. Mit ihm suchst du in der Ausgabe die Zeile der Variable, in der Spalte Name.',
          ],
          bild: 'DreiBeschriftungen', bildtext: 'Die drei Beschriftungen am Beispiel des politischen Interesses (<code>pa02a</code>): Variablenname, Variablenlabel und Wertelabels.',
          verwechslung: 'Variablenlabel und Wertelabel: Das Variablenlabel beschriftet die ganze Variable („Politisches Interesse“), ein Wertelabel einen einzelnen Code („SEHR STARK“).' }),
          RSTUDIO] },
      { id: 'a1-5', art: 'fragen', titel: 'Ergebnis festhalten: die Zeile dieser Person', fragen: fragen(D.KERN_FRAGEN.a1),
        text: 'Such zu jeder Antwort auf dem Fragebogen die Zeile ihrer Variable in deiner Ausgabe aus Schritt 2, wie in Teil 1 von Schritt 1. Achte auf die ⟪Polung|polung⟫. Die letzte Frage vergleicht zwei Codes von <code>educ</code>.',
        mehr: [denk('Wo lese ich das ab?', { grund: 'k2-ergebnis',
          kurz: 'Alles steht in der Ausgabe aus Schritt 2. Für die Codes liest du im Codebuch ab, für die letzte Frage vergleichst du zwei Wertelabels.',
          denken: [
            '<b>Bei <code>age</code>:</b> Schau, ob in der Spalte Value Labels Wörter für die Jahre stehen oder in der Spalte Values nur ein Bereich.',
            '<b>Bei <code>educ</code> und <code>ep03</code>:</b> in der Spalte Value Labels das passende Wort suchen und den Code links daneben nehmen, in der Spalte Values. Bei <code>ep03</code> lohnt der Blick darauf, wofür die 1 steht.',
            '<b>Rangfolge bei <code>educ</code>:</b> Lies, was die beiden Codes heißen. Ergibt das eine Reihenfolge von Abschlüssen?',
          ],
          verwechslung: 'Ins Antwortfeld kommt der Code, nicht das Wort und nicht die Anzahl aus Freq.: die Zahl in der Spalte Values.' })] },
    ],
    plenum: 'Optional: Hättet ihr bei der Schicht „keiner dieser Schichten“ angekreuzt, stünde dort −50, ein fehlender Wert, obwohl die Person geantwortet hat. Ist das richtig so? Bringt eine Begründung mit.',
    ohneGrafik: 'Das Element in Schritt 1 besteht aus Tabellen, Eingabefeldern und Auswahlfeldern; das Lehrbuch-Bild hat eine Textfassung. Auf dem Fragebogen in Schritt 2 steht: Frage 1 Alter (<code>age</code>): 19 Jahre. Frage 2 Schulabschluss (<code>educ</code>): angekreuzt „Ich gehe noch zur Schule“. Frage 3 eigene wirtschaftliche Lage (<code>ep03</code>): angekreuzt „schlecht“. Frage 4 Schicht (<code>id02</code>): angekreuzt „Arbeiterschicht“. Alle Codes stehen in der R-Ausgabe, einer Tabelle aus Text.' },

  { id: 'a3', n: 2, titel: 'Was auf Papier fehlt', pflicht: true, grund: 'g3',
    frage: 'Welche Gründe für fehlende Werte stehen im Codebuch der Papierbögen, und was steckt hinter dem Code −11?',
    ziel: 'du kannst im Codebuch die fehlenden Werte nach ihrem Grund lesen und mit Zahlen aus R erklären, was hinter dem Code −11 bei den Papierbögen steckt.',
    info: 'Der ALLBUS 2023 wurde auf drei ⟪Erhebungswegen|erhebungsweg⟫ erhoben: im persönlichen Interview mit Laptop (<b>CAPI</b>), online (<b>CAWI</b>) und mit einem Papierbogen, der per Post zurückkam (<b>MAIL</b>). Die Papierbögen musste jemand abtippen und dabei kodieren, wie du in Aufgabe 1. Online und auf Papier gab es außerdem zwei Fragebogenversionen, A und B. Beides hinterlässt Spuren in den ⟪fehlenden Werten|fehlende-werte⟫. Du schaust dir drei Fragen an: die Links-rechts-Einstufung <code>pa01</code> (1 = links, 10 = rechts), das Vertrauen zu Mitmenschen <code>st01</code> und das Vertrauen in den Bundestag <code>pt03</code>.',
    schritte: [
      { id: 'a3-1', art: 'code', titel: 'Fehlende Werte auf Papier', wk: ['a3'], bekannt: 'codebook() wie in Aufgabe 1',
        text: 'Die Vorlage behält zuerst nur die Papierbögen: Die ⟪Pipe⟫ <code>%&gt;%</code> gibt <code>allbus</code> an <code>filter()</code> weiter, und <code>filter()</code> behält nur die Fälle, bei denen in <code>mode</code> der Code des Papierbogens steht. Das Ergebnis liegt unter dem Namen <code>papier</code>. Dann schlägt die Vorlage drei Fragen im Codebuch nach, gezählt in <code>papier</code>. Führ sie im Journal so aus, wie sie ist; die gelbe Stelle brauchst du erst in Übung 2. Schau bei jeder Frage unter den Trennstrich: Dort stehen kursiv die fehlenden Werte.',
        mehr: [denk('Wo stehen die Anzahlen?', { grund: 'k3-gruende',
          kurz: 'Das erste ⟪Argument⟫ in <code>codebook()</code> sagt, welcher Datensatz gezählt wird, hier <code>papier</code>. Unter dem Trennstrich steht kursiv jeder ⟪Missing-Code⟫: in der Spalte Values der Code, in Value Labels der Grund, in Freq. die Anzahl. Der Grund sagt, warum ein Wert fehlt.',
          denken: [
            'Schau zuerst in die Zeile unter dem Titel: Die Zahl vor „observations“ sagt, wie viele Fälle das Codebuch gerade zählt.',
            'Geh zu den Zeilen <code>pa01</code>, <code>st01</code> und <code>pt03</code>, jeweils unter den Trennstrich.',
            'Lies dort quer: links der Code, daneben das Wertelabel mit dem Grund, rechts in der Spalte Freq. die Anzahl.',
            'Steht in Freq. eine 0, kommt der Code in dieser Auswahl nicht vor (wie −8 bei <code>st01</code>).',
          ],
          verwechslung: 'Leere Zelle und fehlender Wert mit Grund: Eine leer gelassene Zelle wird in R ein <code>NA</code> ohne Grund. Niemand weiß dann, ob die Person nicht geantwortet hat oder nicht gefragt wurde.',
          zusatz: 'Führ immer den ganzen Block aus. Läuft nur die Zeile mit <code>codebook()</code>, ohne dass <code>papier</code> vorher angelegt wurde, meldet R „object \'papier\' not found“.' }),
          warum('Was macht filter()?', '<code>filter()</code> fragt jeden Fall, ob er bleiben darf: Steht in <code>mode</code> dieser Code? Fälle mit Ja bleiben mit allen ihren Werten, die anderen fallen weg. <code>==</code> heißt „ist gleich?“. Selbst eine Auswahl bauen kannst du in Übung 1.', 'k1-filter')] },
      { id: 'a3-4', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.a3),
        text: 'Lies bei <code>st01</code> und bei <code>pt03</code> unter dem Trennstrich ab, wie oft −11 ⟪TNZ: SPLIT|tnz⟫ vorkommt, jeweils in der Spalte Freq. Zähl beide zusammen und leg die Summe neben die Zahl vor „observations“ in der Zeile unter dem Titel.',
        mehr: [denk('Wo lese ich das ab?', { grund: 'k3-ergebnis',
          kurz: 'Alle Zahlen stehen in der Ausgabe aus Schritt 1, gezählt in <code>papier</code>. Die letzte Frage liest du nicht ab, sondern überlegst sie dir an der Summe.',
          denken: [
            '<b>−11 bei <code>st01</code> und bei <code>pt03</code>:</b> in der Zeile der jeweiligen Variable unter dem Trennstrich bei −11, Spalte Freq.',
            '<b>Was die Summe heißt:</b> Denk an die zwei Fragebogenversionen und daran, was „nicht gefragt“ von „nicht geantwortet“ unterscheidet.',
            'Frag dich: Fehlen dieselben Personen bei beiden Fragen, oder fehlt jede nur bei einer?',
          ],
          verwechslung: '„Fehlt“ und „verweigert“: −9 KEINE ANGABE heißt gefragt, aber nicht geantwortet. Wer eine Frage nicht auf seinem Fragebogen hatte, wurde nicht gefragt.' })] },
    ],
    plenum: 'Bei pa01 steht in deiner Ausgabe auch −42 DATENFEHLER: MFN, kurz gesagt: mehrere Kreuze, und keines lässt sich nehmen. Wäre es besser gewesen, beim Abtippen eines der Kreuze zu nehmen? Bringt eine Begründung mit.',
    ohneGrafik: 'Diese Aufgabe hat keine Grafik. Alle Zahlen stehen in der R-Ausgabe, einer Tabelle aus Text.' },

  { id: 'a2', n: 3, uebung: true, titel: 'Wer hat online geantwortet?', grund: 'g2',
    frage: 'Wie viele Zeilen des ALLBUS stammen von Befragten, die online geantwortet haben?',
    ziel: 'du kannst sagen, wie viele Fälle und Variablen der ALLBUS hat und wie viele Befragte online geantwortet haben, was eine Auswahl von Fällen mit dem Datensatz macht und für wen ein Ergebnis dann gilt.',
    info: 'In Aufgabe 2 hat die Vorlage die Papierbögen schon für dich ausgewählt. Hier baust du selbst eine Auswahl, diesmal für die Befragten, die online geantwortet haben: erst der Blick auf alle Zeilen, dann ihr Code, dann die Auswahl mit <code>filter()</code>. Den Weg verrät die Variable <code>mode</code> mit den drei ⟪Erhebungswegen|erhebungsweg⟫ CAPI, CAWI und MAIL.',
    schritte: [
      { id: 'a2-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: festlegen('a2'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k1-wege',
          kurz: 'Du schätzt vorher, welcher Teil der Befragten online geantwortet hat. Es zählt nicht, ob du richtig liegst: Deine Festlegung ist der Vergleichspunkt, an dem du am Ende merkst, ob dein Bild vom ALLBUS gestimmt hat.',
          denken: [
            'Denk an die drei ⟪Erhebungswege⟫: Interview mit Laptop (CAPI), online (CAWI) und Papierbogen per Post (MAIL).',
            'Frag dich: Wer antwortet eher online, wer eher auf Papier oder im Interview? Wie groß könnte der Anteil der Online-Befragten unter allen Befragten sein?',
            'Wähl eine Antwort. Prüfen kannst du sie am Ende selbst: Zahl der Online-Befragten geteilt durch alle Fälle ergibt den Anteil.',
          ],
          verwechslung: 'Gezählt werden Zeilen, nicht Fragen: Eine Zeile ist eine befragte Person, ein ⟪Fall⟫.' })] },
      { id: 'a2-1', art: 'code', titel: 'Wie groß ist der Datensatz?', wk: ['a2a'],
        text: 'Zuerst der Blick auf alle Zeilen. Führst du nur den Namen eines ⟪Objekts|objekt⟫ aus, zeigt R es an. Die erste Zeile der Ausgabe verrät die Größe: erst die Zahl der Fälle (Zeilen), dann die der Variablen (Spalten).',
        baustein: 'Ausgabe',
        mehr: [denk('Was steht in der Ausgabe?', { grund: 'k1-ausgabe',
          kurz: 'Die Vorlage ist nur der Name <code>allbus</code>; R zeigt dann den Datensatz an. Ein Datensatz ist eine ⟪Datenmatrix⟫, kurz gesagt ein Rechteck: Jede Zeile ist ein ⟪Fall⟫ (eine befragte Person), jede Spalte eine ⟪Variable⟫.',
          denken: [
            'Lies die oberste Zeile der Ausgabe: <code>A tibble: … × …</code>. Welche Zahl steht vor dem ×, welche dahinter?',
            'Erinnere dich an die Reihenfolge: erst die Fälle (Zeilen), dann die Variablen (Spalten).',
            'Darunter stehen die Namen der ersten Variablen, in spitzen Klammern ihr Typ (mehr dazu in Übung 3), dann die ersten Zeilen. Die letzten Zeilen sagen, was R nicht zeigt („more rows“, „more variables“).',
            'Zur Kontrolle: Im ⟪Environment⟫ steht dieselbe Größe neben dem Namen <code>allbus</code>.',
          ],
          bild: 'SheetsToPlate', bildtext: 'Drei Fragebögen werden zu einer Datenmatrix mit drei Fällen (Zeilen) und drei Variablen (Spalten). Im Bild ist sie eine Bauplatte aus Reihen, Türmen und Steinen. Tipp auf einen Stein, also einen Wert. Die Fragebögen sind ein Beispiel mit drei Personen; der ALLBUS hat dieselbe Form, nur viel größer.',
          verwechslung: 'R schreibt Tausender mit Komma: 1,234 heißt 1.234, nicht eins Komma zwei. Ins Antwortfeld tippst du die Zahl ohne dieses Komma.' })] },
      { id: 'a2-2', art: 'code', titel: 'Welcher Code steht für online?', wk: ['a2b_online'],
        text: 'Wie in Aufgabe 1 hilft das Codebuch: Schlag nach, welcher Code in <code>mode</code> für die Online-Befragten steht. CAWI heißt: online.',
        mehr: [denk('Wie lese ich den Eintrag?', { grund: 'k1-nachschlagen',
          kurz: 'In <code>mode</code> steht kein Wort wie MAIL, sondern ein ⟪Code⟫, eine Zahl. Was ein Code bedeutet, sagt sein ⟪Wertelabel⟫ im ⟪Codebuch⟫. <code>codebook(allbus, mode)</code> zeigt die Zeile dieser einen Variable im Codebuch.',
          denken: [
            'Such in der Spalte Value Labels das Wort CAWI. Daneben, in der Spalte Values, steht sein Code.',
            'Nimm diesen Code. Den brauchst du in Schritt 4.',
            'Die Tabelle zeigt nur die Codes, die im Datensatz wirklich vorkommen. PAPI (Code 1, ein älterer Papier-Interviewweg) hat zwar ein Wertelabel, kommt 2023 aber nicht vor; darum fehlt die 1.',
          ],
          verwechslung: '<code>filter(mode == "CAWI")</code> geht nicht: In der Spalte stehen Zahlen, keine Wörter. Darum erst nachschlagen, dann auswählen.' })] },
      { id: 'a2-3', art: 'code', titel: 'Nur die Online-Befragten betrachten', wk: ['a2c'], neu: true,
        text: 'Damit du nur über die Online-Befragten sprichst, wählst du Fälle aus. Das Werkzeug dafür ist <code>filter()</code>. Die Vorlage behält im Moment nur die Interviews (Code 2). Tausch im Journal die markierte <mark>2</mark> gegen den Code für die Online-Befragten aus Schritt 3 und führ sie aus. Lies in der ersten Zeile der Ausgabe ab, wie groß der neue Datensatz ist.',
        mehr: [denk('Was heißt ==?', { grund: 'k1-filter',
          kurz: 'Die ⟪Pipe⟫ <code>%&gt;%</code> gibt <code>allbus</code> an die ⟪Funktion⟫ <code>filter()</code> weiter („und dann“). <code>filter(mode == …)</code> fragt bei jedem Fall: Steht in <code>mode</code> dieser Code? Mit <code>&lt;-</code> legst du das Ergebnis unter dem neuen Namen <code>auswahl</code> ab; <code>allbus</code> bleibt, wie es ist.',
          denken: [
            'Lies die Vorlage als Satz: „Nimm <code>allbus</code>, und dann behalte nur die Befragten, bei denen in <code>mode</code> der markierte Code steht.“',
            'Tausch nur die gelbe <mark>2</mark> (die Interviews) gegen den Code, den du in Schritt 3 nachgeschlagen hast.',
            'Lies oben in der Ausgabe ab, wie groß <code>auswahl</code> ist. Steht dort die Zahl der Interviews, ist die 2 noch drin.',
            'Leg die erste Zeile neben die aus Schritt 2: Welche der beiden Zahlen hat sich geändert, welche nicht?',
          ],
          verwechslung: 'Ein einzelnes <code>=</code> stellt ein ⟪Argument⟫ ein, <code>==</code> fragt „ist gleich?“. Bei <code>filter(mode = 2)</code> meldet R „Did you mean <code>mode == 2</code>?“.' })] },
      { id: 'a2-4', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.a2),
        mehr: [denk('Wo lese ich das ab?', { grund: 'k1-ergebnis',
          kurz: 'Jede Frage hat einen festen Ort: die Ausgabe aus Schritt 2, den Eintrag im Codebuch aus Schritt 3 oder die Ausgabe deiner Auswahl aus Schritt 4. Die letzte Frage liest du nicht ab, sondern überlegst sie dir an deiner Auswahl.',
          denken: [
            '<b>Fälle von <code>allbus</code>:</b> erste Zeile der Ausgabe aus Schritt 2, die Zahl vor dem ×.',
            '<b>Code für CAWI:</b> Schritt 3, in der Spalte Values neben dem Wort CAWI.',
            '<b>Fälle deiner Auswahl:</b> erste Zeile der Ausgabe aus Schritt 4, nach dem Tausch. Zur Kontrolle: Dieselbe Zahl steht in Schritt 3 in der Spalte Freq. neben CAWI.',
            '<b>Was <code>filter()</code> gemacht hat und für wen ein Ergebnis gilt:</b> Leg die ersten Zeilen aus Schritt 2 und 4 nebeneinander. Wer steht in <code>auswahl</code> noch drin?',
          ],
          verwechslung: 'R schreibt Tausender mit Komma. Ins Antwortfeld tippst du die Zahl ohne dieses Komma, also etwa 1234 oder 1.234.' })] },
    ],
    ohneGrafik: 'Alle Antworten stehen in der R-Ausgabe, als Text oder als Tabelle aus Text; das Bild zum Aufbau der Ausgabe hat eine Textfassung.' },

  { id: 'u2', n: 4, uebung: true, titel: 'Wo gibt es zwei Kreuze?', grund: 'gu2',
    frage: 'Kommt der Code für zwei Kreuze, −42, auch bei Befragten vor, die im Interview oder online geantwortet haben?',
    ziel: 'du kannst mit zwei Ausgaben des Codebuchs, erst für die Papierbögen, dann für alle Befragten, zeigen, wo ein fehlender Wert entsteht.',
    info: 'Du nimmst die Vorlage aus Aufgabe 2 noch einmal. Diesmal geht es um die Links-rechts-Einstufung <code>pa01</code> und den Code −42 DATENFEHLER: MFN. MFN heißt <b>Mehrfachnennung</b>, kurz gesagt: mehrere Kreuze, und keines lässt sich nehmen.',
    schritte: [
      { id: 'a3-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: festlegen('a3'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k3-boegen',
          kurz: 'Du legst fest, ob der Code −42 bei <code>pa01</code> auch im Interview oder bei den Online-Befragten vorkommt. Es zählt nicht, ob du richtig liegst; deine Festlegung ist dein Vergleichspunkt.',
          denken: [
            'Stell dir die drei ⟪Erhebungswege⟫ vor: mit Stift auf Papier, online am Bildschirm und im Interview, bei dem jemand die Antwort in einen Laptop tippt.',
            'Überleg, wie das Antworten auf jedem dieser Wege abläuft.',
            'Wähl eine Antwort. Ob sie stimmt, siehst du in Schritt 2, wenn du Papierbögen und alle Befragten vergleichst.',
          ],
          verwechslung: 'Mehrfachnennung und keine Angabe: −42 heißt, die Person hat mehrere Kreuze gesetzt; −9 KEINE ANGABE heißt, sie hat gar nicht geantwortet.' })] },
      { id: 'a3-2', art: 'code', titel: 'Papierbögen und alle Befragten', wk: ['a3'], bekannt: 'die Vorlage aus Aufgabe 2',
        text: 'Hol die Vorlage aus Aufgabe 2 noch einmal ins Journal und führ sie so aus, wie sie ist. Lies bei <code>pa01</code> unter dem Trennstrich ab, wie oft −42 vorkommt (Spalte Freq.). Dann tausch die markierte Stelle <code>papier</code> gegen <code>allbus</code> und führ den Block noch einmal aus. Wie oft steht −42 jetzt?',
        mehr: [denk('Woran sehe ich, dass es geklappt hat?', { grund: 'k3-vergleich',
          kurz: 'Du tauschst nur die markierte Stelle: <code>allbus</code> statt <code>papier</code>. Damit zählt das Codebuch alle Befragten. Die Papierbögen sind ein Teil davon: Jede Zelle, die bei <code>papier</code> gezählt wird, zählt bei <code>allbus</code> mit.',
          denken: [
            'Prüf die Zeile unter dem Titel: Steht dort „5246 observations“, zählt das Codebuch alle Befragten.',
            'Such bei <code>pa01</code> wieder −42 unter dem Trennstrich und lies die Zahl in der Spalte Freq.',
            'Leg sie neben die Zahl vor dem Tausch. Der Unterschied sind genau die Fälle aus Interview und online. Wie groß ist er?',
          ],
          verwechslung: 'Dieselbe Stelle heißt nicht dasselbe: Freq. zählt unter <code>papier</code> nur Papierbögen, unter <code>allbus</code> alle. Schau zuerst in die Zeile unter dem Titel („… observations“), bevor du eine Zahl abschreibst.' })] },
      { id: 'u2-f', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.u2),
        mehr: [denk('Wo lese ich das ab?', { grund: 'k3-vergleich',
          kurz: 'Du brauchst zwei Ausgaben aus Schritt 2: vor dem Tausch (<code>papier</code>) und nach dem Tausch (<code>allbus</code>). Bevor du eine Zahl abschreibst, schau in die Zeile unter dem Titel („… observations“).',
          denken: [
            '<b>−42 bei <code>pa01</code>, Papier und alle:</b> dieselbe Stelle in beiden Ausgaben, unter dem Trennstrich bei −42, Spalte Freq.',
            '<b>Wo Mehrfachnennungen vorkommen:</b> Vergleiche die beiden Zahlen. Wie viele bleiben für Interview und online übrig?',
          ],
          verwechslung: 'Die Fälle aus Interview und online stehen nicht in einer eigenen Ausgabe. Du bekommst sie als Unterschied: alle minus Papier.' })] },
    ],
    plenum: 'Wenn du später nur gültige Antworten auswertest, fallen alle Fälle mit −42 weg. Was heißt das, je nachdem, auf welchem Weg −42 vorkommt? Bringt eine Begründung mit.',
    ohneGrafik: 'Diese Übung hat keine Grafik. Alle Zahlen stehen in der R-Ausgabe, einer Tabelle aus Text.' },

  { id: 'a4', n: 5, uebung: true, titel: 'Drei Datentypen in einem Datensatz', grund: 'g4',
    frage: 'Welche Zahlen im ALLBUS sind Antworten, welche nur Namen?',
    ziel: 'du kannst in der Ausgabe von R den ⟪Datentyp⟫ einer Variable ablesen und begründen, warum man mit einer Kennnummer nicht rechnet, obwohl sie eine Zahl ist.',
    schritte: [
      { id: 'a4-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: festlegen('a4'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k4-bedeutung',
          kurz: 'Jede befragte Person hat im ALLBUS eine Kennnummer. Du legst fest, ob man mit ihr rechnen darf, etwa einen ⟪Mittelwert⟫ bilden. Es zählt nicht, ob du richtig liegst: Deine Festlegung ist dein Vergleichspunkt für Schritt 3.',
          denken: [
            'Überleg, wozu eine Kennnummer da ist.',
            'Frag dich: Woran würdest du erkennen, ob man mit einer Zahl rechnen darf? Die Tafel aus Aufgabe 1 hilft.',
            'Wähl eine Antwort. Ob sie trägt, siehst du in Schritt 3.',
          ] })] },
      { id: 'a4-1', art: 'code', titel: 'Zahl, Text oder Zahl mit Wertelabel?', wk: ['a4'],
        text: 'Führ die Vorlage im Journal aus und schau in die Zeile unter den Variablennamen: Dort steht unter jedem Namen in spitzen Klammern sein Typ.',
        mehr: [denk('Was sind respid, doi und mode?', { grund: 'k4-typen',
          kurz: 'In R hat jede Variable einen ⟪Datentyp⟫, kurz gesagt: welche Art von Werten darin steht. Drei begegnen dir im ALLBUS: Zahl (<code>&lt;dbl&gt;</code>), Text (<code>&lt;chr&gt;</code>) und Zahl mit Wertelabel (<code>&lt;dbl+lbl&gt;</code>). R zeigt den Typ in spitzen Klammern, direkt unter jedem Variablennamen.',
          denken: [
            'Such die Zeile unter den Variablennamen: Dort steht zu jeder Variable ihr Typ, Spalte für Spalte.',
            'Geh zu <code>respid</code> (Kennnummer der befragten Person), <code>doi</code> und <code>mode</code> (⟪Erhebungsweg⟫ aus Aufgabe 2). Was steht jeweils darunter?',
            'Achte auf den Zusatz <code>+lbl</code>: Er heißt „mit Wertelabel“.',
            'Schau in die Spalte <code>mode</code>: Was steht vor der eckigen Klammer, was darin?',
          ],
          bild: 'Typen', bildtext: 'Drei Datentypen, im Bild als Farben der Steine, also der Werte, an einem Beispiel-Datensatz mit drei Personen.',
          zusatz: 'Ist das Fenster schmal, kürzt R Typen und Wörter mit „…“: <code>&lt;dbl+l&gt;</code> heißt <code>&lt;dbl+lbl&gt;</code>.' })] },
      { id: 'a4-2', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.QUESTIONS.a4.map(q => q.id)),
        mehr: [denk('Wo lese ich das ab?', { grund: 'k4-ergebnis',
          kurz: 'Die ersten drei Fragen liest du in der Ausgabe aus Schritt 2 ab, die letzten zwei begründest du. Dafür brauchst du zwei Gedanken aus Verstehen: was ein Typ sagt und was beim Umwandeln passiert.',
          denken: [
            '<b>Typ von <code>respid</code> und <code>doi</code>:</b> die Zeile unter den Variablennamen, Spalte für Spalte.',
            '<b>Zelle in <code>mode</code>:</b> Was bedeutet die Zahl vor der eckigen Klammer, was das Wort darin? Den Code kennst du aus Aufgabe 2 und Übung 1.',
            '<b>Mittelwert von <code>respid</code>:</b> Frag dich, was ein Mittelwert aller Kennnummern über die Befragten aussagen würde.',
            '<b>Nach dem Umwandeln:</b> Schau in Verstehen auf den Zustand „Wertelabel wird zum Wert“ in der Karte „Umwandeln“.',
          ],
          verwechslung: 'Umwandeln und Umkodieren: Umwandeln ändert nur die Form, nicht die Antworten.' })] },
    ],
    ohneGrafik: 'Alle Typen stehen als Text in der Ausgabe von R, in spitzen Klammern unter den Variablennamen.' },

  { id: 'u1', n: 6, uebung: true, titel: 'Die vierte Frage: die Schicht', grund: 'gu1',
    frage: 'Welcher Code kommt bei der Schicht in die Zeile, und was wird aus „keiner dieser Schichten“?',
    ziel: 'du hast die vierte Antwort des Fragebogens aus Aufgabe 1 mit dem Codebuch kodiert und kannst zeigen, dass auch eine Antwort als fehlender Wert gespeichert sein kann.',
    info: 'Auf dem Fragebogen aus Aufgabe 1 steht noch eine vierte Frage: zu welcher Schicht sich die Person zählt (<code>id02</code>). Angekreuzt ist „Arbeiterschicht“. Du übersetzt diese Antwort wie die ersten drei in einen ⟪Code⟫ und schaust dir an, wo im ⟪Codebuch⟫ die Antwort „keiner dieser Schichten“ steht.',
    infoMehr: [RSTUDIO],
    schritte: [
      { id: 'a1-3', art: 'code', titel: 'Vom Wort zum Code: die Schicht', wk: ['a1'], bekannt: 'die Vorlage aus Aufgabe 1',
        text: 'Hol die Vorlage aus Aufgabe 1 noch einmal ins Journal, oder nimm deinen Block von dort, und führ sie aus. Such in der Tabelle die Zeile <code>id02</code>. In der Spalte Value Labels suchst du das Wort zur angekreuzten Antwort; der Code steht links daneben in der Spalte Values. Lies dann unter dem Trennstrich weiter: Dort steht kursiv auch die Antwort „keiner dieser Schichten“, mit Code, Wertelabel und Anzahl.',
        mehr: [denk('Wo steht was?', { grund: 'ku1-schicht',
          kurz: 'Du kodierst wie in Teil 1 von Aufgabe 1: Wort im Codebuch suchen, Code daneben nehmen. Neu ist der Blick unter den Trennstrich: Dort stehen die ⟪fehlenden Werte|fehlende-werte⟫ mit Code, Grund und Anzahl, und darunter ist auch eine Antwort, die jemand angekreuzt hat.',
          denken: [
            'Such in der Spalte Name die Zeile <code>id02</code>.',
            'Such über dem Trennstrich in der Spalte Value Labels das Wort, das zu „Arbeiterschicht“ passt, und nimm den Code links daneben.',
            'Lies unter dem Trennstrich jede Zeile: Code, Wertelabel, Anzahl in Freq. Welche gehört zu „keiner dieser Schichten“?',
            'Frag dich: Hat diese Person geantwortet? Und zählt ihre Antwort trotzdem zu den gültigen?',
          ],
          verwechslung: 'Code und Anzahl: Der Code steht in der Spalte Values, wie viele ihn haben, in der Spalte Freq.' })] },
      { id: 'u1-f', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.u1),
        mehr: [denk('Wo lese ich das ab?', { grund: 'ku1-schicht',
          kurz: 'Beide Antworten stehen in der Zeile <code>id02</code> der Tabelle aus Schritt 1, die eine über, die andere unter dem Trennstrich.',
          denken: [
            '<b>Code für „Arbeiterschicht“:</b> über dem Trennstrich, Spalte Value Labels, dann der Code links daneben.',
            '<b>„Keiner dieser Schichten“:</b> unter dem Trennstrich, die Anzahl in der Spalte Freq.',
          ],
          verwechslung: 'Ins erste Antwortfeld kommt der Code, ins zweite eine Anzahl.' })] },
    ],
    plenum: 'Wer „keiner dieser Schichten“ ankreuzt, hat geantwortet und fällt trotzdem weg, wenn du nur gültige Antworten auswertest. Würdet ihr diese Antwort als eigene Kategorie zählen? Bringt eine Begründung mit.',
    ohneGrafik: 'Diese Übung hat keine Grafik. Alle Codes und Anzahlen stehen in der R-Ausgabe, einer Tabelle aus Text.' },
];

/* ---------- Weiter, wenn du magst ---------- */
const FREI = {
  a1: [
    { stufe: 'Erweitern', text: 'Wohin gehört die Lebenszufriedenheit (0 bis 10) in der Tafel?', tipp: '<code>codebook(allbus, ls01)</code> zeigt in der Spalte Values nur den Bereich 0 - 10 (11 distinct), denn bei mehr als zehn verschiedenen Werten listet die Tabelle sie nicht einzeln auf. Wertelabels haben im Datensatz nur die Enden, 0 GANZ UNZUFRIEDEN und 10 GANZ ZUFRIEDEN. Solche Skalen mit vielen Stufen liegen zwischen ordinal und metrisch; wie man mit ihnen umgeht, kommt in Sitzung 4.' },
    { stufe: 'Eigene Frage', text: 'Füll den Fragebogen aus Schritt 2 für dich selbst aus: Welche vier Zahlen stünden in deiner Zeile?', tipp: 'Nimm die Ausgabe aus Schritt 2 und geh vor wie in Teil 1 von Schritt 1.' },
  ],
  a3: [
    { stufe: 'Abwandeln', text: 'Gab es die zwei Versionen auch im Interview?', tipp: 'Tausch in der Vorlage aus Schritt 1 den Code 4 gegen die 2 (CAPI, Interview) und schau bei <code>st01</code> und <code>pt03</code> nach −11.' },
    { stufe: 'Eigene Frage', text: 'Welche Frage wird nur einem Teil der Befragten gestellt, weil eine Frage davor sie ausschließt?', tipp: 'Such im Codebuch nach −10 TNZ: FILTER, etwa bei den Arbeitsstunden: <code>codebook(allbus, dw15)</code>.' },
  ],
  a2: [
    { stufe: 'Abwandeln', text: 'Ergeben die drei Erhebungswege zusammen wirklich alle Befragten, oder fehlt jemand?', tipp: 'Die Papierbögen haben den Code 4 (MAIL), die Interviews den Code 2 (CAPI). Tausch in deiner Vorlage aus Schritt 4 den Code, zähl die Fälle der drei Wege zusammen und vergleiche mit allen Fällen.' },
    { stufe: 'Eigene Frage', text: 'Wie viele Befragte leben in den neuen Bundesländern?', tipp: 'Schlag zuerst nach, welcher Code in <code>eastwest</code> dafür steht: <code>codebook(allbus, eastwest)</code>. Dann behältst du mit <code>filter()</code> nur diese Fälle.' },
  ],
  u2: [
    { stufe: 'Erweitern', text: 'Wie oft steht −42 bei der Lebenszufriedenheit?', tipp: '<code>codebook(allbus, ls01)</code>, unter dem Trennstrich bei −42, Spalte Freq. Vergleiche mit <code>pa01</code>.' },
  ],
  a4: [
    { stufe: 'Abwandeln', text: 'Wie viele verschiedene Werte hat die Kennnummer respid?', tipp: '<pre>' + esc(T.frei_a4.code.trim()) + '</pre>In der Spalte Values steht hinter dem Bereich, wie viele verschiedene Werte es gibt (distinct). Vergleiche mit der Zahl vor „observations“ in der Zeile unter dem Titel.' },
    { stufe: 'Eigene Frage', text: 'Such eine Variable, bei der eine Zahl wirklich eine Menge misst, und eine, bei der sie nur benennt.', tipp: 'Das Alter misst Jahre, die Wahlabsicht benennt Parteien: <code>codebook(allbus, age, pv01)</code>. Achte auf die Wertelabels.' },
  ],
};

return { TASKS, FREI };
};
