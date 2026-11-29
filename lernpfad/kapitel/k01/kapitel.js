/* Kapitel 1 „Einstieg“: Aufgaben, Zusatzinfos und eigene Schrittarten für die Lernpfad-Engine.
   Kursplan (26.11.2026, docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md §3.3; Regeln docs/entwicklung/arbeitsregeln/regeln.md):
   Kern im Reiter „Aufgaben“ (etwa 45 Minuten ohne die Einrichtung von R; neu gebaut: Datenmatrix mit Fall, Variable und Wert, Code und
   Wertelabel, gültige und fehlende Werte, nicht gefragt (TNZ); als Wort mit Schätzfrage: Stichprobe und Grundgesamtheit):
     Aufgabe 1 (a1)  Was steckt im ALLBUS? Zum Anfassen (a1-z): eine Antwort in der Tabelle finden, eine Spalte lesen; Datei (a1-1),
                     Größe im Environment ablesen (a1-2; dim() nur als „Geht das auch mit Code?“), Fragen a1-befragte, a1-variablen (a1-5); zum Anfassen (a1-g): Für wen stehen die Befragten?
     Aufgabe 2 (a2)  Schon gefragt? Idee 2 mit find_var() (a2-2), Fragen a2-fluecht, a2-angst (a2-5).
     Aufgabe 3 (a3)  Was misst die Variable genau? Zum Anfassen (a3-z): gültig oder fehlend, gefragt oder nicht; frequency(allbus, pt03)
                     (a3-3, fertige Vorlage) und codebook(allbus, pt03) als zweite Journal-Vorlage (a3-3; 27.11.2026), Fragen a3-split,
                     a3-gueltig-pt, a3-tnz (a3-4). Ohne Festlegung (a3-p gestrichen, Gegenlesung Nr. 6).
   Übungsaufgaben (uebung: true, freiwillig; kein Kern baut auf ihnen auf):
     Übung 1 (u1)  Mit R rechnen, in RStudio arbeiten: Zellen zählen (a1-3), Startblock in RStudio (a1-4), Fragen a1-tage, a1-env.
     Übung 2 (u2)  Zwei weitere Ideen: Idee 3 (a2-3), Idee 4 (a2-4), Fragen a2-regierung (neu, statt a2-bundestag), a2-einsam.
     Übung 3 (u3)  Die Horoskop-Frage: Erst festlegen, wem sie gestellt wurde (u3-p, Festlegung u3-fest; Aufgaben-Abgleich 28.11.2026;
                   eigene Schritt-Id, weil ein alter Haken bei a3-p zur Festlegung zu pt03 gehört),
                   Idee 1 (a2-1), das ganze Codebuch in RStudio (a3-1), frequency(allbus, rh08b) (a3-2), Fragen a2-horoskop (in der
                   Lernpfad-Fassung: was die Variable fragt), a3-code1, a3-kenne, a3-gueltig-rh; die Variable beschreiben (a3-5).
     Übung 4 (a4)  Reparieren (bisher Zusatz).
   Schritt- und Fragen-Ids bleiben; neu sind die Aufgaben u1 bis u3, die Schritte a1-g, u1-f, u2-f, u3-f und die Frage a2-regierung.
   Nur noch auf der Atlas-Seite: a2-bundestag (pt03 liest der Kern). a2-horoskop fragt im Lernpfad nach dem Label, nicht nach dem Namen
   (den zeigen die Vorlagen von Übung 3); Fassung in UEBUNG_FRAGEN (content.ts).
   Fragen je Abschnitt aus KERN_FRAGEN (content.ts), Wortlaut aus TEXT_LERNPFAD, Hilfen aus HINTS_LERNPFAD.
   Wird nach daten.js geladen; die Engine ruft window.KAPITEL(hilfen) einmal auf. */
'use strict';
window.KAPITEL = ({ D, T, esc, warum, probier, denk }) => {

/* Kapitel 1 hat keine Aufgabenbilder (kein src/chapter/s01/bilder/). Die Engine schaut für „Im Bild“ in den
   ?-Fenstern zuerst in D.SVG nach; ohne leere Tabellen bricht sie dort ab, bevor sie die React-Bilder (BILDER) zeigt. */
D.SVG = D.SVG || {}; D.ALT = D.ALT || {};
D.ERROR_HELP = D.ERROR_HELP.map(r => ({ ...r, helps: r.helps.map(p => p && p.href === '#g1c' ? { href: '#k1-projekt', text: 'Verstehen zu Übung 1, „Ein Projekt“' } : p) }));

/* ---------- Fragen im Wortlaut dieser Seite ---------- */
const ersetzen = (t, paare) => (paare || []).reduce((s, [a, b]) => s.split(a).join(b), t);
const lp = (id, t) => (typeof t !== 'string' ? t : ersetzen(t, D.TEXT_LERNPFAD[id]));
const ALLE = Object.fromEntries([...Object.values(D.QUESTIONS).flat(), ...D.UEBUNG_FRAGEN].map(q => [q.id, q]));
/** Eine Frage im Wortlaut dieser Seite. Ids und Zielwerte bleiben. */
const frage = id => {
  const q = ALLE[id], u = t => lp(id, t);
  return { ...q, label: u(q.label), right: u(q.right), hint: u(q.hint), ...(q.help ? { help: u(q.help) } : {}),
    ...(q.options ? { options: q.options.map(o => ({ ...o, label: u(o.label) })) } : {}) };
};
const fragen = ids => ids.map(frage);

/* ---------- Hilfe in drei Stufen (Engine: D.HINTS[Aufgaben-Id]) und Festlegungen ---------- */
D.HINTS = D.HINTS_LERNPFAD;
/** Festlegung mit Auflösung (erscheint, sobald alle Fragen des Abschnitts richtig sind). */
const fest = k => ({ ...D.VORHERSAGE_LERNPFAD[k], aufloesung: D.AUFLOESUNG_LERNPFAD[k] });

/* Aufgabe 3 zählt die Vertrauensfrage mit einer fertigen Vorlage aus: Im Kern gibt es nichts zu tauschen, und die Atlas-Vorlage
   (Marke ⟦rh08b⟧) würde den Namen der Horoskop-Frage aus Übung 3 zeigen. Gleicher Code wie a3_pt03 mit eingesetztem pt03. */
D.TEMPLATES.a3_pt03_lp = { title: 'Vorlage: die Vertrauensfrage auszählen', code: '# Codes, Wertelabels und Anzahlen der Vertrauensfrage\nfrequency(allbus, pt03)' };
/* Dieselbe Variable im Codebuch (27.11.2026, Auftrag „Funktionen in die Kern-Aufgaben“): zweite Journal-Vorlage. Seit 28.11.2026 zeigt
   das Journal codebook() als Tabelle wie der Viewer von RStudio (engine.js, print.codebook): Titel, Zeile „… observations | …“, Spalten
   ID, Name, Type, Label, Values, Value Labels, Freq., die fehlenden Werte kursiv unter einem Trennstrich. Die Texte beschreiben diese Tabelle. */
D.TEMPLATES.a3_pt03_cb_lp = { title: 'Vorlage: die Vertrauensfrage im Codebuch', code: '# Der Eintrag der Vertrauensfrage im Codebuch\ncodebook(allbus, pt03)' };

/** Code für RStudio (nur lesen und kopieren, nicht ins Journal). */
const rsCode = (key, notiz) => `<div class="cb"><div class="cb-kopf"><span class="cb-titel">${esc(T[key].title)}</span><span style="font-size:13px;color:var(--mute);margin-left:auto">${esc(notiz)}</span><button type="button" data-k1-kopie="${key}">Kopieren</button></div><pre aria-label="${esc(T[key].title)}">${esc(T[key].code)}</pre></div>`;
/* Aufgabe 1, Schritt 4: Knopf „Environment öffnen“ öffnet Lernjournal und Konsole und darin den Reiter Environment. */
document.addEventListener('click', e => {
  if (!e.target.closest('[data-k1-env]')) return;
  const ap = document.getElementById('arbeitsplatz');
  if (ap?.hidden) document.getElementById('ap-auf')?.click();
  const t = document.getElementById('kt-env'); t?.click(); t?.focus();
});
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-k1-kopie]'); if (!b) return;
  try { await navigator.clipboard.writeText(T[b.dataset.k1Kopie].code); b.textContent = 'Kopiert ✓'; setTimeout(() => { b.textContent = 'Kopieren'; }, 1500); } catch { /* egal */ }
});

const ohneText = 'Alle Ausgaben dieser Aufgabe sind Text.';
const holen = 'Hol die Vorlage mit <b>→ Journal</b> in dein Lernjournal';

/* ---------- Aufgaben ---------- */
const TASKS = [
  { id: 'a1', n: 1, titel: 'Was steckt im ALLBUS?', pflicht: true, grund: 'g1',
    frage: 'Wie sind die Daten des ALLBUS aufgebaut, wie groß ist er, und für wen stehen die Befragten?',
    ziel: 'du kannst eine Datenmatrix lesen (Zeile, Spalte, Zelle), hast deine ALLBUS-Datei geholt, kannst sagen, wie viele Befragte und Variablen sie hat, und weißt, für wen die Befragten stehen sollen.',
    info: 'Der ALLBUS ist eine große Befragung: Menschen in ganz Deutschland beantworten Fragen zu Politik, Freizeit, Religion und vielem mehr. Bevor du darin nach einer Frage suchst, schaust du dir an, wie solche Daten aufgebaut sind, erst an einer kleinen Befragung, dann am ALLBUS selbst: Wie viele Menschen und wie viele Fragen stecken darin, und für wen sprechen die Befragten? R ist dabei dein Werkzeug. Es zählt für dich, was von Hand nicht mehr geht.',
    schritte: [
      { id: 'a1-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: fest('a1'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k1-allbus',
          kurz: 'Du schätzt, wie viele Menschen der <b>ALLBUS</b> 2023 befragt hat. Es zählt nicht, ob du richtig liegst: Deine Festlegung ist der Vergleichspunkt, an dem du später merkst, ob dich die Größe überrascht.',
          denken: [
            'Stell dir vor, wie viel Arbeit jedes einzelne Interview macht: Wie viele schafft eine Befragung wohl?',
            'Und andersherum: Wie viele braucht man, damit die Befragten für ganz Deutschland etwas sagen können?',
            'Wähl eine Größenordnung. In Schritt 4 siehst du nach.',
          ],
          verwechslung: 'Befragte und Bevölkerung: Der ALLBUS befragt eine <b>⟪Stichprobe⟫</b>, also nur einen Teil der Menschen in Deutschland. Für wie viele sie stehen sollen, schätzt du in Schritt 6.' })] },
      { id: 'a1-z', art: 'bild', titel: 'Zum Anfassen: eine kleine Befragung als Tabelle', baustein: 'AnfassenTabelle', haken: 'Alle Teile erledigt',
        text: 'Bevor du in den großen ALLBUS schaust, liest du eine kleine Befragung mit acht Personen und fünf Fragen, als Tabelle. In Teil 1 suchst du eine einzelne Antwort, in Teil 2 liest du eine ganze Spalte. Jede Aufgabe prüfst du mit <b>Prüfen</b>.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k1-matrix',
          kurz: 'Unter der Tabelle steht ein Auszug aus dem ⟪Codebuch⟫: zu jeder Spalte die Frage und was ihre Zahlen bedeuten. Damit findest du die richtige Spalte und übersetzt die Zahl in einer Zelle. Die Befragung ist ausgedacht; sie verrät nichts über den ALLBUS.',
          denken: [
            'Teil 1: Such im Codebuch die Frage nach der Wohnung. Der Name davor ist der Name ihrer Spalte.',
            'Geh in dieser Spalte bis zur Zeile von Person 6, lies die Zahl und schlag sie im Codebuch nach.',
            'Teil 2: Such die Spalte der Frage nach der Gesundheit. Welcher Code steht dort für SEHR WICHTIG, und wie oft kommt er in der Spalte vor?',
          ],
          verwechslung: 'Code und Anzahl: Eine 2 in einer Zelle heißt nicht „zwei Personen“, sondern die Antwort mit dem Code 2.' })] },
      { id: 'a1-1', art: 'datei', titel: 'Die Daten: deine ALLBUS-Datei', neu: true,
        text: 'Das Lernjournal und die Konsole rechnen mit deiner eigenen ALLBUS-Datei <code>ZA8831_v1-3-0.sav</code>. Hol dir die Datei am besten schon vor der Sitzung bei GESIS. Registrieren und Herunterladen dauern ein paar Minuten. Du wählst sie hier <b>einmal</b>. Danach gilt sie für alle Sitzungen des Lernpfads, auch wenn du die Seite neu lädst oder den Browser schließt. Die Datei bleibt in deinem Browser auf deinem Rechner gespeichert. <b>Hochgeladen wird nichts</b>: Die Datei verlässt deinen Rechner nicht.',
        mehr: [denk('Woher bekomme ich die Datei?', { grund: 'k1-datei',
          kurz: 'Lernjournal und Konsole rechnen mit deiner eigenen ALLBUS-Datei. Du wählst sie einmal; sie bleibt in deinem Browser auf deinem Rechner. Hochgeladen wird nichts.',
          denken: [
            'Hast du die Datei schon? Sonst: bei GESIS kostenlos registrieren, nach ZA8831 suchen, die SPSS-Datei (.sav) herunterladen.',
            'Prüf den Namen: <code>ZA8831_v1-3-0.sav</code>.',
            'Klick auf „ALLBUS-Datei wählen“ und wähl sie aus.',
            'Warte, bis die Statuszeile „ALLBUS geladen“ meldet. Das dauert beim ersten Mal bis zu einer Minute.',
          ],
          verwechslung: 'Wählen ist nicht Hochladen. Die Datei verlässt deinen Rechner nicht; R liest sie direkt in deinem Browser.',
          zusatz: 'Die Nutzung ist an dich gebunden: Gib die Datei nicht weiter und lade sie nirgends hoch.' })] },
      { id: 'a1-2', art: 'bild', titel: 'Wie groß ist der ALLBUS?', neu: true, haken: 'Im Environment nachgesehen',
        text: `Der ALLBUS ist eine Tabelle wie die kleine Befragung aus Schritt 2, nur viel größer. Jede Zeile ist ein ⟪Fall⟫, hier eine befragte Person. Jede Spalte ist eine ⟪Variable⟫, meist eine Frage. Wie groß die Tabelle ist, musst du nicht zählen. Aus deiner Datei hat R ein ⟪Objekt⟫ gemacht: einen Namen, <code>allbus</code>, unter dem R die Daten ablegt. Das hat der Startblock ganz oben im Lernjournal erledigt, sobald deine Datei geladen war: <code>library(mariposa)</code> lädt ein ⟪Paket⟫, kurz gesagt einen Werkzeugkasten für R, und <code>read_spss()</code> liest deine Datei und legt sie unter <code>allbus</code> ab. Alle Objekte, die R gerade kennt, zeigt das ⟪Environment⟫, ein eigenes Fenster unter dem Lernjournal. Öffne es und such die Zeile mit <code>allbus</code>. Dahinter steht, wie viele Zeilen (<i>obs.</i>) und wie viele Spalten (<i>variables</i>) die Tabelle hat. Meldet die Statuszeile noch nicht ‚ALLBUS geladen‘, wartest du kurz.`,
        html: '<p><button type="button" class="knopf hell" data-k1-env>Environment öffnen</button></p>',
        mehr: [denk('Was heißt obs.?', { grund: 'k1-groesse',
          kurz: 'Ein Datensatz ist eine Tabelle, in der Fachsprache eine <b>⟪Datenmatrix⟫</b>. Jede Zeile ist ein <b>Fall</b>, hier eine befragte Person, jede Spalte eine <b>Variable</b>. Das Environment nennt für jede Tabelle, die R kennt, beides: erst die Zeilen, dann die Spalten.',
          denken: [
            'Öffne das Environment, sobald die Statuszeile „ALLBUS geladen“ meldet: mit dem Knopf oder über „Lernjournal und Konsole“, unten der Reiter Environment.',
            'Such die Zeile mit <code>allbus</code>. Dahinter steht „… obs. of … variables“. <i>obs.</i> ist kurz für <i>observations</i>, Beobachtungen.',
            'Frag dich: Welche der zwei Zahlen zählt die Zeilen, welche die Spalten?',
            'Vergleich die Zahl der Befragten mit deiner Festlegung aus Schritt 1.',
          ],
          verwechslung: 'Zeilen und Spalten: Die Zeilen sind die Fälle, hier die Befragten. Die Spalten sind die Variablen: zu jeder Frage eine, dazu Angaben über das Interview.',
          zusatz: 'Dasselbe Fenster hat RStudio, dort oben rechts (Übung 1).' }),
          probier('Geht das auch mit Code?', '<code>dim()</code>, kurz für <i>dimensions</i>, gibt dieselben zwei Zahlen als Text aus, erst die Zeilen, dann die Spalten. Das hilft zum Beispiel mit Screenreader.', T.a1_dim.code, 'a1'),
          probier('Wie heißen die Variablen?', '<code>names()</code> zeigt alle Variablennamen. Woran erkennst du Variablen, die zusammengehören?', T.frei_a1.code, 'a1')] },
      { id: 'a1-5', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.a1),
        mehr: [denk('Wo lese ich das ab?', { grund: 'k1-ergebnis',
          kurz: 'Beide Fragen haben denselben Ort: die Zeile von <code>allbus</code> im Environment (Schritt 4).',
          denken: [
            '<b>Befragte:</b> die Zahl vor „obs.“, die Zeilen.',
            '<b>Variablen:</b> die Zahl vor „variables“, die Spalten.',
          ],
          verwechslung: 'Das Environment schreibt große Zahlen ohne Tausenderpunkt. Ins Antwortfeld darfst du sie mit oder ohne Punkt tippen.' })] },
      { id: 'a1-g', art: 'bild', titel: 'Zum Anfassen: Für wen stehen die Befragten?', baustein: 'AnfassenStichprobe', haken: 'Geschätzt und geprüft',
        text: 'Die Befragten des ALLBUS sollen für viel mehr Menschen sprechen als für sich selbst. Für wie viele? Du schätzt es am Regler und prüfst deine Schätzung. Der Teil öffnet sich, sobald in Schritt 5 die Frage nach den Befragten richtig ist.',
        mehr: [denk('Wie schätze ich?', { grund: 'k1-stichprobe',
          kurz: 'Der ALLBUS ist eine Zufallsstichprobe: Aus den Erwachsenen, die in Deutschland in Privathaushalten leben, wurden einige zufällig ausgewählt und befragt. Du schätzt, wie viele Menschen das insgesamt sind, für die sie sprechen sollen.',
          denken: [
            'Wie viele Menschen leben ungefähr in Deutschland?',
            'Wer gehört nicht dazu? Denk an das Alter der Befragten.',
            'Stell den Regler auf deine Schätzung und prüf sie.',
          ],
          verwechslung: 'Befragte und Bevölkerung: Was im Datensatz steht, gilt zuerst für die Befragten. Wie man von ihnen auf alle schließt, kommt in Sitzung 5.' })] },
    ],
    ohneGrafik: `${ohneText} Das Element in Schritt 2 besteht aus Tabellen, Knöpfen und Auswahlfeldern; das Lehrbuch-Bild hat eine Textfassung. Das Environment in Schritt 4 ist eine Liste aus Text; dieselben Zahlen gibt auch <code>dim(allbus)</code> aus („Geht das auch mit Code?“). Der Regler in Schritt 6 ist ein natives Bedienelement mit Textfassung.` },

  { id: 'a2', n: 2, titel: 'Schon gefragt?', pflicht: true, grund: 'g2',
    frage: 'Hat der ALLBUS 2023 schon gefragt, was dich interessiert?',
    ziel: 'du hast für eine Idee geprüft, ob der ALLBUS sie schon fragt, und kannst erklären, warum ‚kein Treffer‘ noch nicht ‚gibt es nicht‘ heißt und ein Treffer nicht immer passt.',
    info: 'Bevor man Menschen selbst befragt, lohnt ein Blick in Daten, die andere schon erhoben haben. Vielleicht hat der ALLBUS die Frage schon gestellt. Hier sind vier Ideen, was man die Menschen in Deutschland fragen könnte:<ol style="margin:4px 0 6px;padding-left:22px"><li>Halten die Leute etwas von Horoskopen? <i>(Übung 3)</i></li><li><b>Wie viele haben Angst vor Geflüchteten?</b> <i>(diese Aufgabe)</i></li><li>Vertrauen die Menschen der Politik noch? <i>(Übung 2)</i></li><li>Wie einsam sind die Menschen? <i>(Übung 2)</i></li></ol>In dieser Aufgabe prüfst du Idee 2: Gibt es im ALLBUS eine Variable, die das misst? Wenn nicht, müsste man die Frage selbst neu stellen.',
    schritte: [
      { id: 'a2-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: fest('a2'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k2-label',
          kurz: '<code>find_var()</code> sucht ein Wort in den <b>Variablennamen</b> und <b>⟪Variablenlabels⟫</b> des ALLBUS. Bevor du suchst, legst du fest, was ein leeres Ergebnis für dich heißt. Es zählt nicht, ob du richtig liegst.',
          denken: [
            'Denk an Suchfelder, die du kennst: Was schließt du, wenn eine Suche leer bleibt?',
            'Geh die drei Antworten durch und frag dich bei jeder: Was müsste stimmen, damit sie zutrifft?',
            'Wähl die Antwort, die du für am wahrscheinlichsten hältst. In Schritt 2 siehst du, wie sich Suchen anfühlt.',
          ],
          verwechslung: 'Variablenname und Variablenlabel: <code>la01</code> ist der Name, mit dem du die Variable in R ansprichst; FREIZEIT: BUECHER LESEN ist das Label, eine kurze Beschreibung der Frage.' })] },
      { id: 'a2-2', art: 'code', titel: 'Idee 2: Angst vor Geflüchteten', wk: ['a2_idee2'], neu: true,
        text: `Alle Variablen von Hand durchzugehen, dauert zu lange. Darum sucht R für dich, mit der ⟪Funktion⟫ <code>find_var()</code>. Eine Funktion ist ein Befehl an R; du erkennst sie an den runden Klammern hinter dem Namen. <code>find_var()</code> sucht ein Wort in allen Variablennamen und ⟪Variablenlabels|variablenlabel⟫, den kurzen Beschreibungen der Fragen. ${holen}. Dann suchst du dreimal, jedes Mal im selben Block: Du änderst nur das gelbe Suchwort und führst den Block neu aus.<ol style="margin:4px 0 6px;padding-left:22px"><li>So, wie die Vorlage ist: ‚flüchtling‘.</li><li>Mit ausgeschriebenem Umlaut: ‚fluechtling‘. Die Labels im ALLBUS schreiben ü als UE, ä als AE, ö als OE.</li><li>Nur mit den ersten sieben Buchstaben von ‚fluechtling‘. Labels sind oft abgekürzt; ein kurzer Wortanfang findet auch sie.</li></ol>Vergleich die drei Ausgaben: Was findet die kurze Suche zusätzlich? Lies dann alle Treffer der dritten Suche: Misst einer davon Angst?`,
        mehr: [denk('Was zeigt die Ausgabe?', { grund: 'k2-suchen',
          kurz: '<code>find_var(allbus, "…")</code> sucht den Wortteil in Anführungszeichen in allen Variablennamen und Variablenlabels. Das erste ⟪Argument⟫ in den Klammern ist der Datensatz ohne Anführungszeichen, das zweite das Suchwort in Anführungszeichen.',
          denken: [
            'Führ die Vorlage im Journal aus.',
            'Lies die Ausgabe Spalte für Spalte: <code>col</code> ist die Stelle im Datensatz, <code>name</code> der Variablenname, <code>label</code> das Variablenlabel.',
            'Lies jedes Label Wort für Wort: Fragt es nach dem, was die Idee wissen will?',
          ],
          bild: 'FindVarPicture', bildtext: 'So sucht <code>find_var()</code>, am Beispiel ‚buecher‘: Das Suchwort wird in Namen und Labels aller Variablen gesucht.',
          verwechslung: 'Die Zahl in Spalte <code>col</code> ist nicht die Zahl der Treffer, sondern die Stelle der Variable im Datensatz.' }),
          denk('Kein Treffer: Was nun?', { grund: 'k2-anders',
          kurz: 'Die Variablenlabels stehen in GROSSBUCHSTABEN, ohne Umlaute (ü wird UE) und oft abgekürzt. Findet R nichts, liegt das oft an der Schreibweise. <b>Kein Treffer</b> heißt darum nicht „gibt es nicht“.',
          denken: [
            'Führ die Vorlage erst so aus, wie sie ist. Was meldet R?',
            'Wie sähe dein Suchwort ohne Umlaut aus? Was findet R jetzt?',
            'Labels sind oft abgekürzt: Kürz das Wort auf die ersten sieben Buchstaben. Welche Treffer kommen dazu?',
            'Lies dann jedes Label Wort für Wort: Was genau wird gefragt, und ist das dasselbe wie Angst?',
          ],
          bild: 'SearchLab', bildtext: 'Wähl ein Suchwort und lies, was R antwortet. Die Beispiele stammen aus dem ALLBUS 2023; die Suchwörter deiner Aufgabe sind nicht dabei.',
          verwechslung: '‚SPORT‘ in Großbuchstaben findet genauso wenig wie ‚sport‘: <code>find_var()</code> achtet nicht auf Groß- und Kleinschreibung.' })] },
      { id: 'a2-5', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.a2),
        mehr: [denk('Wo lese ich das ab?', { grund: 'k2-ergebnis',
          kurz: 'Die Fragen wollen zweierlei: etwas ablesen und etwas entscheiden. Abgelesen wird in der Ausgabe von Schritt 2, entschieden mit dem Blick auf die Idee.',
          denken: [
            '<b>Wie viele Treffer?</b> Nimm die Ausgabe der Suche, die die Frage nennt, und zähl ihre Zeilen. R nummeriert sie am linken Rand.',
            '<b>Misst sie, was die Idee meint?</b> Lies die Labels Wort für Wort: Steht dort, was die Idee wissen will, oder etwas Ähnliches?',
          ],
          verwechslung: 'Die Zahl in Spalte <code>col</code> ist nicht die Zahl der Treffer, sondern die Stelle der Variable im Datensatz.' })] },
    ],
    plenum: 'Würdet ihr für Idee 2 eine der gefundenen Variablen nehmen oder die Frage neu stellen? Bringt eure Entscheidung und einen Satz Begründung mit.',
    ohneGrafik: ohneText },

  { id: 'a3', n: 3, titel: 'Was misst die Variable genau?', pflicht: true, grund: 'g3',
    frage: 'Wem wurde eine Frage gestellt, und wie viele haben gültig geantwortet?',
    ziel: 'du kannst gültige Antworten von fehlenden Werten unterscheiden und bei den fehlenden sagen, ob die Person überhaupt gefragt wurde. Für die Vertrauensfrage <code>pt03</code> liest du ab, wem sie gestellt wurde und wie viele gültig geantwortet haben.',
    info: 'Bevor du mit einer Variable rechnest, schaust du genauer hin: Welche Antworten gab es, unter welchen Zahlen sind sie gespeichert, und wie viele Antworten kannst du verwenden? Das steht im ⟪Codebuch⟫. Du übst es zuerst an der kleinen Befragung aus Aufgabe 1, dann an einer Frage aus dem ALLBUS: dem Vertrauen in den Bundestag, <code>pt03</code>.',
    schritte: [
      { id: 'a3-z', art: 'bild', titel: 'Zum Anfassen: gültig, fehlend, nicht gefragt', baustein: 'AnfassenFehlend', haken: 'Alle Teile erledigt',
        text: 'Bevor du die Codes im ALLBUS liest, sortierst du an der kleinen Befragung aus Aufgabe 1 die Zellen einer Spalte. In Teil 1 suchst du die Antworten, mit denen du rechnen kannst. In Teil 2 fragst du bei den übrigen, ob die Person überhaupt gefragt wurde. Jede Aufgabe prüfst du mit <b>Prüfen</b>.',
        mehr: [denk('Wie gehe ich vor?', { grund: 'k3-fehlend',
          kurz: 'Du liest die Spalten <code>v01</code> und <code>v02</code> mit ihren Codes und daneben die Einträge im ⟪Codebuch⟫. Dort steht auch, wem <code>v02</code> gestellt wurde. Das Beispiel nennt keine Zahl aus dem ALLBUS.',
          denken: [
            'Teil 1: Lies im Codebuch alle Codes von <code>v02</code>: Welche gehören zu den Antworten, welche stehen darunter?',
            'Kreuz die Personen an, deren Code eine Antwort auf die Frage ist.',
            'Teil 2: Lies im Codebuch, an wen <code>v02</code> ging, und schau bei jeder übrigen Person in <code>v01</code>.',
          ],
          verwechslung: 'Eine Zeile heißt nicht „gefragt“: Jede Person hat in jeder Spalte eine Zelle, auch wenn ihr die Frage nie gestellt wurde.' })] },
      { id: 'a3-3', art: 'code', titel: 'Die Vertrauensfrage: Codes und fehlende Werte', wk: ['a3_pt03_lp', 'a3_pt03_cb_lp'], neu: true,
        text: `Jetzt dasselbe im ALLBUS, für das Vertrauen in den Bundestag. Dafür nimmst du <code>frequency()</code>: Die ⟪Funktion⟫ zählt aus, wie oft jeder Code in einer Spalte vorkommt. ${holen} und führ sie dort aus. Erstes ⟪Argument⟫: der Datensatz, zweites: die Variable, ohne Anführungszeichen. Lies in der Ausgabe: Value ist der ⟪Code⟫, also die Zahl, unter der eine Antwort gespeichert ist. Label ist das ⟪Wertelabel⟫, das Wort zu dieser Zahl, und N die Anzahl. Bei den Codes 2 bis 6 steht als Wertelabel nur ‚..‘: Diese Antworten liegen zwischen GAR KEIN VERTRAUEN (1) und GROSSES VERTRAUEN (7) und haben kein eigenes Wort. Unter ‚Total valid‘ stehen die ⟪gültigen Antworten|gueltige-werte⟫, darunter die ⟪fehlenden Werte⟫. Ausführlich kommt <code>frequency()</code> in Sitzung 3. Die zweite Vorlage schlägt dieselbe Variable im ⟪Codebuch⟫ nach. Hol auch sie ins Journal: <code>codebook(allbus, pt03)</code> zeigt ihre Zeile im Codebuch als Tabelle. In der Spalte Label steht die Frage, in Values die Codes, in Value Labels ihre Wertelabels und in Freq. die Anzahl; kursiv unter dem Trennstrich stehen die fehlenden Codes, auch mit Anzahl. In RStudio zeigt dieselbe Zeile die Tabelle im Viewer.`,
        mehr: [denk('Total oder Total valid?', { grund: 'k3-codes',
          kurz: '<code>frequency()</code> zählt aus, wie oft jeder <b>Code</b> vorkommt. Oben stehen die Antworten, dann die Zeile ‚Total valid‘, darunter die <b>fehlenden Werte</b> mit negativen Codes.',
          denken: [
            'Führ die Vorlage im Journal aus. Steht oben VERTRAUEN: BUNDESTAG?',
            'Lies die Ausgabe Spalte für Spalte: Value ist der Code, Label das Wertelabel, N die Anzahl.',
            'Such die Zeile ‚Total valid‘: Was steht darüber, was darunter?',
          ],
          bild: 'FrequencyTableGesperrt', bildtext: 'So liest du eine Ausgabe von <code>frequency()</code>, am Beispiel der Klimafrage <code>pi08</code>: Tipp auf einen Knopf, und der Teil der Tabelle leuchtet auf.',
          verwechslung: 'Total und Total valid: Die letzte Zeile ‚Total‘ sind alle Befragten, nicht alle Antworten. Wie viele gültig geantwortet haben, steht in ‚Total valid‘.' }),
          denk('Was heißt TNZ?', { grund: 'k3-fehlend',
          kurz: 'Unter ‚Total valid‘ stehen die ⟪fehlenden Werte⟫ mit negativen Codes. Einer davon beginnt mit ⟪TNZ⟫, kurz für ‚trifft nicht zu‘.',
          denken: [
            'Lies jede Zeile unter ‚Total valid‘ und frag dich: Wurde diese Person gefragt?',
            'Vergleich die Zeile mit TNZ mit KEINE ANGABE, so wie in Teil 2 von Schritt 1.',
            'Lies das Wort nach dem Doppelpunkt von TNZ: Es sagt, warum die Frage nicht gestellt wurde.',
          ],
          verwechslung: 'Code und Menge: Code 7 heißt nicht „sieben Personen“. Wie viele so geantwortet haben, steht in Spalte N.' }),
          probier('Parteien oder Bundestag?', 'Vertrauen die Befragten den politischen Parteien (<code>pt15</code>) weniger als dem Bundestag? Vergleiche, wie viele GAR KEIN VERTRAUEN und wie viele GROSSES VERTRAUEN haben.', T.frei_a3.code, 'a3')] },
      { id: 'a3-4', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.a3),
        mehr: [denk('Wo lese ich das ab?', { grund: 'k3-ergebnis',
          kurz: 'Alle drei Antworten stehen in der Ausgabe von Schritt 2. Jede Frage hat dort eine feste Zeile.',
          denken: [
            '<b>Nicht gestellt:</b> die Zeile mit TNZ unter ‚Total valid‘, Spalte N.',
            '<b>Gültige Antworten:</b> die Zeile ‚Total valid‘.',
            '<b>Was TNZ: SPLIT heißt:</b> Das Wort nach dem Doppelpunkt sagt, warum die Frage nicht gestellt wurde. Vergleich es mit TNZ: FILTER aus Schritt 1.',
          ],
          verwechslung: 'Total ist nicht Total valid. ‚Total‘ zählt alle Befragten, ‚Total valid‘ nur die gültigen Antworten.' })] },
    ],
    ohneGrafik: `${ohneText} Das Element in Schritt 1 besteht aus Tabellen, Kästchen und Auswahlfeldern; das Lehrbuch-Bild hat eine Textfassung.` },

  /* ---------- Übungsaufgaben ---------- */
  { id: 'u1', n: 4, uebung: true, titel: 'Mit R rechnen, in RStudio arbeiten', grund: 'gu1',
    frage: 'Wie viele Werte stecken im ALLBUS, und wo kommen die Daten in RStudio an?',
    ziel: 'du hast mit R gerechnet und ein Ergebnis unter einem Namen abgelegt, den Startblock in RStudio ausgeführt und weißt, wo <code>allbus</code> dort ankommt.',
    info: 'Zwei Werkzeuge für das ganze Semester: R als Taschenrechner, der sich Ergebnisse merkt, und RStudio auf deinem Rechner. Für eigene Auswertungen arbeitest du in RStudio.',
    schritte: [
      { id: 'a1-3', art: 'code', titel: 'Wie viele Werte stecken darin?', wk: ['a1_zellen'],
        text: `Jede Befragte hat für jede ⟪Variable⟫ eine Zelle. In der Zelle steht ihr ⟪Wert⟫, also ihre Antwort auf diese Frage. Wie viele Werte sind das, und wie lange bräuchtest du, um sie von Hand durchzugehen? R rechnet es dir aus. ${holen} und setz dort an den gelben Stellen die beiden Zahlen aus dem Environment ein (Aufgabe 1, Schritt 4), so wie sie dort stehen: ohne Tausenderpunkt. Für R ist der Punkt ein Komma: <code>1.234</code> wäre eins Komma zwei drei vier. Führ den Block dann im Journal aus. Die Vorlage hier in der Aufgabe bleibt, wie sie ist; geändert wird nur dein Block im Journal.`,
        mehr: [denk('Was gehört an die gelben Stellen?', { grund: 'k1-rechnen',
          kurz: 'Die Vorlage rechnet Befragte mal Variablen und legt das Ergebnis mit <code>&lt;-</code> unter dem Namen <code>zellen</code> ab, als <b>⟪Objekt⟫</b>. Die letzte Zeile rechnet die Zellen in Tage um, bei einer Zelle pro Sekunde.',
          denken: [
            'Hol die beiden Zahlen aus dem Environment: die Zeile von <code>allbus</code> (Aufgabe 1, Schritt 4).',
            'Setz sie im Journal an den gelben Stellen ein, ohne Tausenderpunkt: Für R ist der Punkt ein Komma.',
            'Führ den Block aus: Welche Zeile der Ausgabe zeigt die Zellen, welche die Tage?',
            'Lies die Tage genau: R schreibt Kommazahlen mit Punkt. Wie viele ganze Tage sind das?',
          ],
          verwechslung: 'Ablegen und anzeigen: <code>zellen &lt;- …</code> zeigt nichts an, R merkt sich das Ergebnis nur. Erst die Zeile <code>zellen</code> zeigt es.',
          zusatz: 'Unverändert ausgeführt meldet R „object \'Befragte\' not found“: Ohne Anführungszeichen liest R <code>Befragte</code> als Namen eines Objekts, und das gibt es nicht. Setz die Zahlen ein.' })] },
      { id: 'a1-4', art: 'rstudio', titel: 'Dieselben Daten in RStudio', haken: 'In RStudio erledigt',
        text: 'Für eigene Auswertungen arbeitest du in RStudio auf deinem Rechner. Dort holst du dir dieselben Daten selbst. Öffne RStudio über dein Projekt, kopiere den Startblock in dein ⟪Skript⟫, die Datei für deinen Code, und führ ihn Zeile für Zeile mit <kbd>Strg</kbd>/<kbd>Cmd</kbd> + <kbd>Enter</kbd> aus. Schau dann, in welchem Fenster <code>allbus</code> jetzt auftaucht.',
        html: rsCode('start', 'für dein Skript in RStudio'), baustein: 'Umgebung',
        mehr: [denk('Wie lege ich das Projekt an?', { grund: 'k1-projekt',
          kurz: 'R sucht Dateien nur im <b>Arbeitsordner</b>. Ein <b>RStudio-Projekt</b> macht deinen Projektordner zum Arbeitsordner, jedes Mal, wenn du es öffnest. Liegt die ALLBUS-Datei dort, findet der Startblock sie.',
          denken: [
            'Öffne RStudio über dein Projekt (Doppelklick auf die Datei <code>.Rproj</code>), nicht über das Skript.',
            'Schau unter Files: Liegt <code>ZA8831_v1-3-0.sav</code> im Projektordner?',
            'Kopier den Startblock ins Skript und führ ihn Zeile für Zeile aus: <kbd>Strg</kbd>/<kbd>Cmd</kbd> + <kbd>Enter</kbd>.',
            'Schau nach der letzten Zeile in alle vier Fenster: Wo ist etwas Neues dazugekommen?',
          ],
          bild: 'ProjectPicture', bildtext: 'Liegt die Datei im Projektordner, findet <code>read_spss()</code> sie. Liegt sie noch in Downloads, meldet R, dass sie nicht existiert.',
          verwechslung: 'Projekt und Skript: Das Projekt ist der Ordner mit der Datei <code>.Rproj</code>, das Skript eine einzelne <code>.R</code>-Datei darin. Wer nur das Skript öffnet, hat oft den falschen Arbeitsordner.',
          zusatz: 'Projekt anlegen: File → New Project … → New Directory → New Project. Namen (zum Beispiel „methoden-ib“) und Ort wählen, Create Project. Dann die Datei <code>ZA8831_v1-3-0.sav</code> in diesen Ordner verschieben und ein Skript im selben Ordner speichern.' }),
          warum('Farbige Zeilen beim Laden?', 'Beim Laden schreibt RStudio farbige Zeilen in die ⟪Konsole⟫, das Fenster, in dem R antwortet. Das sind etwa ‚Attaching core tidyverse packages‘ oder ‚Das folgende Objekt ist maskiert‘. Das sind Hinweise, keine Fehler.', 'r1'),
          warum('RStudio läuft noch nicht?', 'Dann beantwortest du die Fragen mit dem Lernjournal und mit Verstehen und holst die Installation mit dem Setup-Guide in ILIAS nach.')] },
      { id: 'u1-f', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.u1),
        mehr: [denk('Wo lese ich das ab?', { grund: 'ku1-ergebnis',
          kurz: 'Die Tage liest du in der Ausgabe von Schritt 1, das Fenster in RStudio aus Schritt 2.',
          denken: [
            '<b>Wie lange bei einer Zelle pro Sekunde:</b> die letzte Zeile der Ausgabe von Schritt 1. Denk daran, dass R Kommazahlen mit Punkt schreibt.',
            '<b>Wo <code>allbus</code> ankommt:</b> Frag dich, welches der vier Fenster die Objekte auflistet, die R gerade kennt.',
          ],
          verwechslung: 'Steht bei den Tagen eine Zahl unter 1, hast du in Schritt 1 eine Zahl mit Tausenderpunkt eingesetzt. Für R ist der Punkt ein Komma.' })] },
    ],
    ohneGrafik: `${ohneText} Das Bild aus RStudio in Schritt 2 hat eine Textfassung; dieselben Zahlen gibt <code>dim(allbus)</code> als Text aus.` },

  { id: 'u2', n: 5, uebung: true, titel: 'Zwei weitere Ideen', grund: 'gu2',
    frage: 'Fragt der ALLBUS nach dem Vertrauen in die Politik und nach Einsamkeit?',
    ziel: 'du hast für Idee 3 und 4 gesucht, die Treffer gelesen und entschieden, ob eine Variable passt oder man neu fragen müsste.',
    info: 'Zwei weitere Ideen aus Aufgabe 2:<ol start="3" style="margin:4px 0 6px;padding-left:22px"><li>Vertrauen die Menschen der Politik noch?</li><li>Wie einsam sind die Menschen?</li></ol>Du suchst wie bei Idee 2. Diesmal findet R etwas; die eigentliche Arbeit beginnt beim Lesen der Treffer.',
    schritte: [
      { id: 'a2-3', art: 'code', titel: 'Idee 3: Vertrauen in die Politik', wk: ['a2_idee3'],
        text: `${holen}, führ sie aus und lies die Treffer. Misst einer davon Vertrauen? Wenn nicht: Welches Wort aus der Idee würde im Label stehen? Ändere im Journal die gelbe Stelle und führ den Block noch einmal aus.`,
        mehr: [denk('Was heißt „die Politik“?', { grund: 'ku2-ideen',
          kurz: 'Diesmal findet R etwas. Ein Treffer ist aber erst ein Kandidat. Lies sein ⟪Variablenlabel⟫ und prüf, worum es in der Frage dahinter geht.',
          denken: [
            'Lies jedes Label der Treffer: Geht es darin um Vertrauen?',
            'Frag dich, was „die Politik“ meinen kann: den Bundestag, die Bundesregierung, die Parteien?',
            'Welches Wort aus der Idee würde im Label stehen? Setz es an die gelbe Stelle und führ den Block noch einmal aus.',
          ],
          verwechslung: 'Dass dein Suchwort im Label steht, heißt nur, dass die Buchstaben vorkommen. Worum es in der Frage geht, sagt erst das ganze Label.' })] },
      { id: 'a2-4', art: 'code', titel: 'Idee 4: Einsamkeit', wk: ['a2_idee4'],
        text: `${holen} und führ sie aus. Prüf jeden Treffer: Geht es wirklich um Einsamkeit? Probier danach im Journal weitere Wörter, etwa ‚allein‘ oder ‚freund‘.`,
        mehr: [denk('Was ist ein Scheintreffer?', { grund: 'ku2-ideen',
          kurz: '<code>find_var()</code> findet ein Suchwort auch mitten in einem anderen Wort. Dann passen die Buchstaben, aber nicht unbedingt das Thema.',
          denken: [
            'Führ die Vorlage aus und lies jedes Label Wort für Wort.',
            'Such im Label, wo dein Suchwort steckt: als eigenes Wort oder mitten in einem anderen?',
            'Probier weitere Wörter wie ‚allein‘ oder ‚freund‘ und prüf jeden Treffer genauso.',
            'Frag dich bei jedem Treffer: Misst er genau das, etwas Verwandtes oder etwas anderes?',
          ],
          verwechslung: '‚tier‘ steckt in RESPEKTIEREN. Mit Tieren hat diese Frage trotzdem nichts zu tun.' }),
          probier('Fragt der ALLBUS nach Tarot-Karten?', 'Wenn der ALLBUS nach Horoskopen fragt, fragt er vielleicht auch nach Tarot-Karten? Oder such nach einer Frage, die dich selbst interessiert.', T.frei_a2.code, 'u2')] },
      { id: 'u2-f', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.u2),
        mehr: [denk('Wo lese ich das ab?', { grund: 'ku2-ergebnis',
          kurz: 'Beide Fragen verlangen eine Entscheidung mit dem Blick auf die Idee. Abgelesen wird in den Ausgaben von Schritt 1 und 2.',
          denken: [
            '<b>Idee 3:</b> Lies die Labels der Treffer zu ‚vertrauen‘. Worauf bezieht sich jedes Vertrauen?',
            '<b>Idee 4:</b> Lies jedes Label Wort für Wort. Steht dort Einsamkeit, oder nur dieselben Buchstaben?',
          ],
          verwechslung: 'Nah dran ist nicht genau. Ob du sie trotzdem nimmst, begründest du mit dem Label.' })] },
    ],
    plenum: 'Würdet ihr für Idee 3 und für Idee 4 eine vorhandene Variable nehmen oder neu fragen? Bringt zu beiden einen Satz Begründung mit.',
    ohneGrafik: ohneText },

  { id: 'u3', n: 6, uebung: true, titel: 'Die Horoskop-Frage lesen und beschreiben', grund: 'gu3',
    frage: 'Was bedeuten die Codes der Horoskop-Frage, und wie beschreibst du eine Variable in einem Satz?',
    ziel: 'du hast vorher festgelegt, wem die Horoskop-Frage gestellt wurde, die Frage gefunden und an ihrem Variablenlabel geprüft, ihre Codes und fehlenden Werte gelesen und sie in einem Satz beschrieben, wie in einem Bericht.',
    info: 'Idee 1 aus Aufgabe 2: Halten die Leute etwas von Horoskopen? Du legst zuerst fest, wem diese Frage wohl gestellt wurde. Dann suchst du die passende Variable, prüfst, ob sie misst, was die Idee wissen will, und zählst sie mit <code>frequency()</code> aus, wie in Aufgabe 3. Zum Schluss beschreibst du sie so, dass andere wissen, womit du rechnest.',
    schritte: [
      { id: 'u3-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: fest('u3'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'ku3-horoskop',
          kurz: 'Du schätzt, wie vielen Befragten die Frage gestellt wurde, was sie von Horoskopen halten. Es zählt nicht, ob du richtig liegst: Deine Festlegung ist der Vergleichspunkt für Schritt 5.',
          denken: [
            'Erinnere dich an die Vertrauensfrage aus Aufgabe 3: Woran hast du dort gesehen, wem sie gestellt wurde?',
            'Geh die drei Antworten durch und frag dich bei jeder: Was müsste dafür gelten?',
            'Wähl die Antwort, die dir am plausibelsten scheint; eine Begründung brauchst du nicht. Nachsehen kannst du in Schritt 4.',
          ],
          verwechslung: 'Gefragt und gültig geantwortet sind zweierlei. Wer KEINE ANGABE hat, wurde gefragt, hat aber nicht gültig geantwortet.' })] },
      { id: 'a2-1', art: 'code', titel: 'Idee 1: Horoskope', wk: ['a2_idee1'],
        text: 'Die Suche ist fertig vorbereitet. Hol sie mit <b>→ Journal</b> in dein Lernjournal, führ sie dort aus und lies das ⟪Variablenlabel⟫ Wort für Wort: Fragt es nach dem, was Idee 1 wissen will? Die Frage dazu steht in Schritt 5.',
        mehr: [denk('Was zeigt die Ausgabe?', { grund: 'ku3-horoskop',
          kurz: '<code>find_var(allbus, "horoskop")</code> sucht den Wortteil ‚horoskop‘ in allen Variablennamen und Variablenlabels, wie in Aufgabe 2.',
          denken: [
            'Führ die Vorlage im Journal aus.',
            'Lies die Ausgabe: Wie heißt die Variable, und was sagt ihr Label?',
            'Lies das Label Wort für Wort: Was genau wird gefragt? Passt das zu Idee 1?',
          ],
          verwechslung: 'Dass das Suchwort im Label steht, heißt nur, dass die Buchstaben vorkommen. Ob die Variable misst, was die Idee meint, sagt erst das ganze Label (Aufgabe 2, Idee 2).' })] },
      { id: 'a3-1', art: 'rstudio', titel: 'Im Codebuch nachschlagen (in RStudio)', haken: 'Nachgeschlagen, oder ohne RStudio übersprungen',
        text: 'Öffne in RStudio das ganze ⟪Codebuch⟫, die Beschreibung aller Variablen, und such darin mit <kbd>Strg</kbd> + <kbd>F</kbd> (Mac: <kbd>Cmd</kbd> + <kbd>F</kbd>) nach der Variable aus Schritt 2. Dort siehst du Variablenlabel, Codes, Wertelabels und Häufigkeiten. Die letzte Zeile der Vorlage schlägt nur diese eine Variable nach, wie <code>codebook(allbus, pt03)</code> in Aufgabe 3. Ohne RStudio: weiter mit Schritt 4, dort steht dasselbe.',
        html: rsCode('a3_codebuch', 'für RStudio'),
        mehr: [denk('Wie schlage ich nach?', { grund: 'k3-codebuch',
          kurz: 'Das <b>Codebuch</b> listet für jede Variable Name, Variablenlabel, Codes mit Wertelabels und wie oft jeder Code vorkommt. <code>codebook(allbus)</code> öffnet es in RStudio im Viewer unten rechts.',
          denken: [
            'Führ in RStudio zuerst den Startblock aus, dann <code>codebook(allbus)</code>.',
            'Öffne das Codebuch mit „Show in new window“ im Browser und such mit <kbd>Strg</kbd>/<kbd>Cmd</kbd> + <kbd>F</kbd> nach dem Variablennamen.',
            'Lies dort nacheinander: Variablenlabel, Codes mit Wertelabels, Häufigkeiten.',
            'Ohne RStudio überspringst du den Schritt; Schritt 4 zeigt dasselbe.',
          ],
          verwechslung: 'Variablenlabel und Wertelabel: Das <b>⟪Variablenlabel⟫</b> beschreibt die ganze Variable, ein <b>⟪Wertelabel⟫</b> nur einen Code.',
          zusatz: 'Warum in RStudio? Das ganze Codebuch hat Hunderte Zeilen, eine je Variable; durchsuchen lässt es sich am besten im Viewer mit <kbd>Strg</kbd>/<kbd>Cmd</kbd> + <kbd>F</kbd>. Eine einzelne Variable kannst du auch im Journal nachschlagen, etwa mit der letzten Zeile der Vorlage: Es zeigt dieselbe Tabelle. Die gültigen Antworten als eigene Zeile zeigt <code>frequency()</code> in Schritt 4.' })] },
      { id: 'a3-2', art: 'code', titel: 'Was heißen die Codes der Horoskop-Frage?', wk: ['a3_rh08b'],
        text: `Jetzt zählst du die Variable aus Schritt 2 aus. ${holen} und führ sie dort aus. Lies die Ausgabe wie in Aufgabe 3: Value ist der ⟪Code⟫, Label das ⟪Wertelabel⟫, N die Anzahl. Unter ‚Total valid‘ stehen die ⟪fehlenden Werte⟫. Gibt es eine Zeile mit TNZ?`,
        mehr: [denk('Was ist neu bei dieser Frage?', { grund: 'ku3-horoskop',
          kurz: 'Dieselbe Art Ausgabe wie in Aufgabe 3, für eine zweite Variable. Unter ‚Total valid‘ stehen wieder die fehlenden Werte, diesmal mit anderen Codes.',
          denken: [
            'Führ die Vorlage im Journal aus und lies die Codes über ‚Total valid‘: Welches Wertelabel gehört zu welchem Code?',
            'Lies jede Zeile unter ‚Total valid‘: Was ist mit diesen Menschen passiert?',
            'Gibt es eine Zeile mit TNZ? Was heißt das für die Frage, wem sie gestellt wurde? Vergleich mit deiner Festlegung aus Schritt 1.',
          ],
          verwechslung: 'Eine Antwort, die nach Auskunft klingt, kann ein fehlender Wert sein: Was zählt, ist der Code. Negative Codes stehen unter ‚Total valid‘.' })] },
      { id: 'u3-f', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.u3),
        mehr: [denk('Wo lese ich das ab?', { grund: 'ku3-ergebnis',
          kurz: 'Was die Variable fragt, liest du im Label aus Schritt 2. Die übrigen drei Antworten stehen in der Ausgabe von Schritt 4; jede Frage hat dort eine feste Zeile.',
          denken: [
            '<b>Was die Variable fragt:</b> In der Ausgabe von Schritt 2 steht rechts das Variablenlabel. Lies es Wort für Wort und vergleich es mit den drei Möglichkeiten.',
            '<b>Was ein Code bedeutet:</b> In der Zeile mit diesem Value steht rechts das Wertelabel.',
            '<b>Wie viele Horoskope nicht kennen:</b> Such die Antwort unter ‚Total valid‘ und lies Spalte N.',
            '<b>Gültige Antworten:</b> die Zeile ‚Total valid‘.',
          ],
          verwechslung: 'Total ist nicht Total valid. ‚Total‘ zählt alle Befragten, ‚Total valid‘ nur die gültigen Antworten.' })] },
      { id: 'a3-5', art: 'journal', titel: 'Die Variable beschreiben',
        text: 'Wer mit einer Variable rechnet, sagt zuerst, was sie misst. Schreib für die Horoskop-Frage einen Satz in dein Journal, wie er in einem Bericht stehen könnte. Er nennt drei Dinge: was genau gefragt wurde, wem die Frage gestellt wurde und wie viele gültig geantwortet haben. Die Zahlen stehen in deinen Antworten aus Schritt 5.',
        mehr: [denk('Was gehört in den Satz?', { grund: 'k3-bericht',
          kurz: 'Bevor du mit einer Variable rechnest, beschreibst du sie: die Frage, wem sie gestellt wurde und wie viele gültige Antworten es gibt. So wissen andere, worauf sich deine Zahlen beziehen.',
          denken: [
            '<b>Was wurde gefragt?</b> Nimm das Variablenlabel und schreib es in normalen Worten. Die Wertelabels sagen dir, welche Antworten es gab.',
            '<b>Wem wurde die Frage gestellt?</b> Schau, ob es in der Ausgabe eine Zeile mit TNZ gibt. Vergleich mit der Vertrauensfrage aus Aufgabe 3.',
            '<b>Wie viele haben gültig geantwortet?</b> Nimm die Zeile ‚Total valid‘, nicht ‚Total‘.',
            'Lies deinen Satz noch einmal: Weiß jemand, der die Ausgabe nicht gesehen hat, womit du rechnest?',
          ],
          verwechslung: 'Variablenname und Frage: Der Variablenname sagt nur dir etwas. Im Bericht steht, was gefragt wurde.',
          zusatz: 'Den genauen Wortlaut einer Frage findest du im Fragebogen zum ALLBUS 2023 bei GESIS.' })] },
    ],
    ohneGrafik: ohneText },

  { id: 'a4', n: 7, uebung: true, titel: 'Reparieren', grund: 'g4',
    frage: 'Was will R dir mit einer Fehlermeldung sagen?',
    ziel: 'du hast vier kaputte Zeilen im Lernjournal mit Hilfe der Fehlermeldungen repariert und aus den reparierten Ausgaben je eine Zahl abgelesen.',
    info: 'In jeder Vorlage steckt genau ein Fehler. Hol sie mit <b>→ Journal</b> in dein Lernjournal, führ sie dort aus, lies die Meldung, repariere die Zeile im Journal und führ sie noch einmal aus. Die Vorlage hier in der Aufgabe bleibt kaputt, so siehst du jederzeit, wie sie anfangs aussah. Willst du von vorn anfangen, entfernst du den Block im Journal mit ✕ und holst die Vorlage neu.',
    schritte: [
      { id: 'a4-p', art: 'festlegen', titel: 'Erst festlegen', vorhersage: fest('a4'),
        mehr: [denk('Wie lege ich mich fest?', { grund: 'k4-lesen',
          kurz: 'Du legst fest, was du als Erstes tust, wenn R mit einer <b>Fehlermeldung</b> antwortet. Es zählt nicht, ob du richtig liegst: Beim Reparieren merkst du, ob dein Vorgehen trägt.',
          denken: [
            'Erinnere dich an das letzte Mal, als ein Programm einen Fehler gemeldet hat: Was hast du zuerst getan?',
            'Geh die drei Möglichkeiten durch: Welche kommt deinem gewohnten Vorgehen am nächsten?',
            'Leg dich fest. In Schritt 2 bis 5 probierst du dein Vorgehen an vier kaputten Zeilen aus.',
          ],
          verwechslung: 'Rot ist nicht immer ein Fehler. Auch die Meldungen beim Laden der ⟪Pakete⟫ sind farbig; Fehler beginnen mit ‚Fehler‘ oder ‚Error‘.' })] },
      // Titel: der inhaltliche Zweck der Zeile, aus der Kommentarzeile der Vorlage (etwa „Wie viele kennen Tarot-Karten nicht?“).
      ...[1, 2, 3, 4].map(i => ({ id: `a4-${i}`, art: 'code', titel: `Reparieren ${i}: ${T[`a4_${i}`].code.split('\n')[0].replace(/^#\s*/, '')}`, wk: [`a4_${i}`],
        text: i === 1
          ? 'Führ die Vorlage im Journal aus und lies die Meldung: Wo, was, und welcher Name steht darin? Repariere die Zeile im Journal und führ sie noch einmal aus. Erledigt ist der Schritt, sobald der Block ohne Fehler läuft.'
          : 'Wie bei Reparieren 1: im Journal ausführen, die Meldung lesen, die Zeile reparieren, noch einmal ausführen.',
        mehr: [denk('Wo steckt der Fehler?', { grund: 'k4-reparieren',
          kurz: 'In jeder Vorlage steckt genau ein Fehler. Die Meldung sagt dir, wo (in welcher ⟪Funktion⟫) und was schiefging. Der Name in Anführungszeichen oder Backticks zeigt meist die Stelle, die du ändern musst; fehlt eine Klammer, steht oft kein Name da.',
          denken: [
            'Führ die Vorlage im Journal aus und lies die Meldung von vorn: Wo? Was?',
            'Such den Namen in Anführungszeichen oder Backticks: Wo steht er in deiner Zeile?',
            'Lies die Kommentarzeile darüber: Was soll die Zeile tun? Vergleich sie mit den Vorlagen aus den Aufgaben, die schon liefen.',
            'Ändere nur diese eine Stelle und führ den Block noch einmal aus. Läuft er ohne Fehler, ist der Schritt erledigt.',
          ],
          verwechslung: 'Fehler und Hinweis: Nur ein Fehler (Error, Fehler) heißt, dass es kein Ergebnis gibt. ‚No variables found matching …‘ ist ein Hinweis, kein Fehler.',
          zusatz: 'Willst du von vorn anfangen, entfernst du den Block im Journal mit ✕ und holst die Vorlage neu.' }),
          ...(i === 4 ? [probier('Was ist erlaubt?', 'Manche Fehlermeldungen sagen dir sogar, was erlaubt ist. Die Vorlage sucht nur in den Variablennamen. Ändere <code>"name"</code> in <code>"titel"</code> und lies, welche Einstellungen R vorschlägt.', T.frei_a4.code, 'a4')] : [])] })),
      { id: 'a4-5', art: 'fragen', titel: 'Ergebnis festhalten', fragen: fragen(D.KERN_FRAGEN.a4),
        mehr: [denk('Wo lese ich das ab?', { grund: 'k4-ergebnis',
          kurz: 'Die Zahlen stehen erst in der Ausgabe, wenn die Zeile repariert ist. Vorher gibt es nur die Meldung.',
          denken: [
            'Prüf zuerst, ob alle vier Blöcke im Journal ohne Fehler laufen.',
            '<b>Bei <code>frequency()</code>:</b> Such die Zeile mit dem gefragten Code oder Wertelabel und lies Spalte N. Fehlende Werte stehen unter ‚Total valid‘.',
            '<b>Bei <code>find_var()</code>:</b> Zähl die Treffer, also die Zeilen der Ausgabe.',
            '<b>Die Frage zur RStudio-Konsole:</b> Was ein <code>+</code> am Zeilenanfang heißt, steht in Verstehen unter „Wenn die Konsole + zeigt“.',
          ],
          verwechslung: 'Code und Menge: Code 7 heißt nicht „sieben Personen“. Wie viele diesen Code haben, steht in Spalte N.' })] },
    ],
    ohneGrafik: ohneText },
];

/* ---------- Weiter, wenn du magst ---------- */
const FREI = {
  a1: [
    { stufe: 'Abwandeln', text: 'Wie heißen die Variablen? Woran erkennst du Variablen, die zusammengehören?', tipp: '<code>names(allbus)</code> zeigt alle Variablennamen. Variablen, die zusammengehören, haben oft ähnliche Namen: <code>lm27</code> bis <code>lm34</code> fragen alle, mit welchen Geräten jemand das Internet nutzt.' },
    { stufe: 'Eigene Frage', text: 'Der Osten ist im ALLBUS absichtlich stärker vertreten. Wie viele Befragte leben dort?', tipp: '<code>frequency(allbus, eastwest)</code> zählt aus; Code 2 heißt NEUE BUNDESLAENDER. <code>frequency()</code> lernst du in Aufgabe 3 kennen. Vergleiche mit dem Steckbrief in „Verstehen“.' },
  ],
  a2: [
    { stufe: 'Erweitern', text: 'Fragt der ALLBUS, wie Menschen fernsehen?', tipp: 'Ein kurzer Wortanfang wie <code>"fernseh"</code> findet FERNSEHER und FERNSEHEN. Lies jedes Label: Geht es ums Fernsehen?' },
    { stufe: 'Eigene Frage', text: 'Such nach einer Frage, die dich selbst interessiert.', tipp: 'Probier mehrere Suchwörter: ae, oe, ue statt Umlaut, einen kurzen Wortanfang, ein Wort mit gleicher Bedeutung. Halte im Journal fest, ob du die Variable nehmen würdest.' },
  ],
  a3: [
    { stufe: 'Abwandeln', text: 'Vertrauen die Befragten den politischen Parteien (pt15) weniger als dem Bundestag?', tipp: '<code>frequency(allbus, pt15)</code>. Vergleiche, wie viele GAR KEIN VERTRAUEN und wie viele GROSSES VERTRAUEN haben.' },
    { stufe: 'Erweitern', text: 'Wem wurde die Frage gestellt, ob jemand das Internet mit dem Smartphone nutzt (lm30)?', tipp: '<code>frequency(allbus, lm30)</code>. Achte auf TNZ: FILTER: Die Frage ging nur an Menschen, die das Internet nutzen, wie <code>v02</code> in der kleinen Befragung nur an Erwerbstätige.' },
  ],
  u2: [
    { stufe: 'Abwandeln', text: 'Wenn der ALLBUS nach Horoskopen fragt, fragt er vielleicht auch nach Tarot-Karten?', tipp: '<code>find_var(allbus, "tarot")</code>, dann das Variablenlabel lesen.' },
  ],
  u3: [
    { stufe: 'Eigene Frage', text: 'Nimm eine Variable aus deiner eigenen Suche: Was heißen ihre Codes, und wie viele haben gültig geantwortet?', tipp: 'Variablenname klein und ohne Anführungszeichen in <code>frequency()</code>. Wurde die Frage allen gestellt? Schau auf die Zeilen mit TNZ.' },
  ],
  a4: [
    { stufe: 'Abwandeln', text: 'Manche Fehlermeldungen sagen dir sogar, was erlaubt ist.', tipp: '<code>find_var(allbus, "pt", search = "name")</code> sucht nur in den Variablennamen. Ändere <code>"name"</code> in <code>"titel"</code> und lies, welche Einstellungen R vorschlägt.' },
    { stufe: 'Erweitern', text: 'Bau selbst einen Fehler ein: Lass zwischen zwei Argumenten das Komma weg.', tipp: 'Zum Beispiel <code>find_var(allbus "klima")</code>. R meldet ‚unerwartete Zeichenkettenkonstante‘ (englisch: unexpected string constant).' },
  ],
};

/* ---------- Eigene Schrittarten dieses Kapitels ---------- */

/** Schritt „Datei laden“: Knopf öffnet die Dateiwahl der Seite (#datei). Erledigt, sobald die Statuszeile „ALLBUS geladen“ meldet. */
function datei(s, H) {
  const div = document.createElement('div');
  div.innerHTML = `<p style="margin:8px 0 4px"><button type="button" class="knopf" data-datei>ALLBUS-Datei wählen</button></p>
    <p class="rueck" role="status" aria-live="polite"></p>
    <ul style="margin:6px 0 0;padding-left:22px">
      <li><b>Warum bleibt die Datei bei dir?</b> Die Nutzung ist an dich gebunden: Gib die Datei nicht weiter und lade sie nirgends hoch. Deshalb bringt der Lernpfad keine Daten mit; du wählst deine eigene Datei.</li>
      <li><b>Wann musst du sie neu wählen?</b> Auf einem anderen Gerät oder in einem anderen Browser, oder wenn die Website-Daten gelöscht wurden, von dir oder vom Browser selbst (manche Browser räumen sie nach einiger Zeit ohne Besuch weg). Dann erscheint oben auf der Seite der Knopf „ALLBUS-Datei wählen“.</li>
      <li>Ohne Datei kannst du alles lesen und deine Antworten prüfen. Nur <span aria-hidden="true">▶</span> Ausführen im Journal und in der Konsole braucht die Datei.</li>
    </ul>`;
  const rueck = H.$('.rueck', div), status = document.getElementById('r-status'), anfang = status ? status.textContent : '';
  const pruefen = () => {
    const t = status ? status.textContent : '';
    if (/ALLBUS geladen/.test(t)) { rueck.className = 'rueck ok'; rueck.textContent = '✓ Deine ALLBUS-Datei ist geladen. Du kannst mit Schritt 4 weitermachen.'; if (!H.S.fertig[s.id]) H.fertig(s.id); return; }
    if (t && t !== anfang) { rueck.className = 'rueck'; rueck.textContent = t; }
  };
  if (status) new MutationObserver(pruefen).observe(status, { childList: true, characterData: true, subtree: true });
  const feld = document.getElementById('datei');
  if (feld) feld.addEventListener('change', () => { if (feld.files && feld.files[0]) { rueck.className = 'rueck'; rueck.textContent = 'Datei gewählt. R startet und liest sie ein; das dauert beim ersten Mal bis zu einer Minute.'; } });
  pruefen();
  return div;
}

/** Schritt in RStudio: Code steht in s.html (zum Kopieren), dazu ein Haken zum Abhaken. */
function rstudio(s, H) {
  const lab = document.createElement('label'); lab.className = 'erledigt';
  lab.innerHTML = `<input type="checkbox" ${H.S.fertig[s.id] ? 'checked' : ''}> ${H.esc(s.haken)}`;
  H.$('input', lab).onchange = e => H.fertig(s.id, e.target.checked);
  return lab;
}

return { BILD: {}, TASKS, FREI, typen: { datei, rstudio } };
};
