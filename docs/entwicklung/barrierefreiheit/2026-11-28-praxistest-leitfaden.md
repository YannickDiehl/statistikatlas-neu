# Lernpfad mit Screenreader und auf dem iPad: Stand und Leitfaden für den Praxistest

Stand: 28.11.2026. Maßstab ist WCAG 2.2 AA / BITV 2.0. Gemeint ist ein **gleichwertiger Weg ohne Sehen**: dieselbe Aufgabe, dieselbe Überlegung, nicht nur „technisch bedienbar“.

Arbeitsberichte mit allen Einzelheiten liegen in `.superpowers/sdd/barrierefrei/` (`stufe1-bericht.md`, `stufe2a-bericht.md`, `stufe2b-k01-k04-bericht.md`, `stufe2b-k05-k08-bericht.md`, `stufe2b-k09-k11-bericht.md`, `stufe3-webkit-bericht.md`, `stufe4-bericht.md`).

**Umfang:** Optimiert sind die Lernpfade mit allen Funktionen und das Lernjournal. Die freie Karte ist nicht angepasst; Links dorthin sagen das dem Screenreader an.

---

## 1. Was umgesetzt ist

**Grundlagen (alle Kapitel)**

- **Automatischer Test:** Der WCAG-Test (axe-core) lief über alle 11 Kapitel, am Desktop (1280 px) und auf dem iPad (1024 px mit Touch), jeweils mit allen Reitern, offenem Lernjournal und offenen „?“-Fenstern. Vorher fand er 399 Verstöße, jetzt keinen. Der Test läuft dauerhaft mit: `node scripts/lernpfad-barrierefrei.mjs`.
- **Zoom:** Auf dem iPad lässt sich wieder mit zwei Fingern zoomen. Eingabefelder haben auf Touch-Geräten 16 px Schrift, damit Safari beim Tippen nicht von selbst hineinzoomt.
- **Ansagen:** Wenn R fertig ist, sagt der Screenreader kurz an „Ausgabe fertig: … Zeilen Text, … Grafik“ oder den Fehler. **Alt+Umschalt+O** springt zur letzten Ausgabe.
- **Lernjournal auf dem iPad:** Unter 1280 px Breite öffnet es sich als Dialog. Der Fokus geht hinein, und der Inhalt dahinter ist für den Screenreader stumm. „← Zur Aufgabe“ oder **Escape** schließt das Journal; danach steht der Fokus wieder dort, wo man herkam.
- **Code-Editor:** Tab ist keine Falle mehr. **Escape, dann Tab** führt aus dem Feld. Die gelben Anpassstellen stehen zusätzlich als Text unter dem Editor.
- **Weiteres:**
  - Alle breiten Code-Blöcke und Ausgaben lassen sich mit der Tastatur erreichen und scrollen.
  - Kontraste sind ausreichend.
  - Knopfnamen enthalten den sichtbaren Text.
  - Tippflächen sind auf Touch-Geräten mindestens 44 px groß.
  - Die Überschriften-Ebenen sind geordnet.

**R-Ausgaben**

- `codebook()` erscheint als echte Tabelle mit Spaltenköpfen, wie im RStudio-Viewer.
- **Jede R-Grafik** hat darunter den aufklappbaren Bereich **„Grafik als Tabelle“**. Die Engine baut ihn automatisch aus der Grafik selbst, auch bei selbst verändertem Code. Er enthält beim Histogramm die Klassen mit ihrer Anzahl, beim Boxplot Minimum, Quartile, Median und Maximum je Gruppe, bei Streudiagrammen die Zahl der Punkte, die Bereiche und eine grobe 3×3-Verteilung, und bei Linien deren Lage.
- Zu jeder Vorlage mit Grafik gibt es eine kurze **Bildbeschreibung**, was wo steht (Achsen, Felder, Farben). Sie nennt keine Ergebnisse; die liest man selbst aus der Tabelle.

**Safari und iPad**

- **Safari-Engine (WebKit):** Der Lernpfad ist mit der Safari-Engine (WebKit) in iPad-Profilen geprüft, hochkant und quer, mit Touch und mit Tastatur. Der WCAG-Test meldet dort keine Verstöße. Dabei sind vier Fehler behoben, die nur in Safari auftraten.
  - **Speicher:** R brauchte in Safari beim Laden des ALLBUS und bei einer Grafik bis zu 3,5 GB Arbeitsspeicher, auf einem iPad sehr wahrscheinlich zu viel. Jetzt sind es etwa 0,9 GB.
  - **Fokus:** Nach dem Schließen des Lernjournals landet der Fokus wieder am richtigen Knopf.
  - **Auswahllisten:** Sie sind auf Touch-Geräten jetzt 44 px hoch.
- **iOS-Simulator:** Zusätzlich lief der Lernpfad in echtem iOS-Safari auf einem iPad Air (iOS 27.2) im iOS-Simulator.
  - **Datei und R:** Die ALLBUS-Datei ließ sich aus der Dateien-App wählen; R war nach etwa 40 Sekunden bereit.
  - **Ausgaben:** `codebook()` erschien als Tabelle, die Violinen-Grafik mit „Grafik als Tabelle“.
  - **Touch:** Das Lernjournal ließ sich mit dem Finger scrollen. Die Median-Marke in Sitzung 4 ließ sich ziehen und prüfen.
- **Nebenbei behoben:** In den Ideen unter „Weiter, wenn du magst“ stand Code in allen Kapiteln als roher Text („&lt;code&gt;…“).

**Alle übrigen Funktionen (Stufe 4)**

- **Datei:** Eine falsche oder kaputte Datei meldet sich sichtbar beim Knopf und wird angesagt. Eine kaputte Datei wird nicht im Browser behalten. „R bereit“ wird auch bei geschlossenem Journal angesagt.
- **Navigation:** Nach „Weiter zu den Übungsaufgaben“, „Ausführlich in Verstehen“, „Nachlesen“ oder einem Sprung aus der Fortschrittsleiste steht der Fokus am Ziel, nicht mehr am Seitenanfang. Das Kapitel-Menü schließt sich, wenn man es mit Tab verlässt. Der Fortschritt ist in Worten lesbar („2 von 4 Schritten erledigt“).
- **Lernjournal:**
  - Jeder Block hat eine Überschrift. Damit springt man mit dem Überschriften-Rotor von Block zu Block.
  - „Ausführen“ und „✕“ nennen ihren Block. Ein Block mit Inhalt wird erst nach Rückfrage entfernt; danach steht der Fokus auf dem nächsten Block.
  - Die Einfüge-Leiste ist eine Werkzeugleiste: ein Tabstopp, Pfeiltasten wählen. Die Knöpfe haben sprechende Namen („Pipe %>%“).
  - Speichern-Menü und Tastenkürzel schließen mit Escape, ohne das Journal zu schließen.
  - Der .qmd-Export trägt einen Alternativtext je Grafik.
- **Unterer Bereich:**
  - Die Konsole sagt frühere Befehle beim Blättern mit Pfeil hoch und runter an.
  - Plots sagt an, welche Grafik gerade gezeigt wird.
  - Help: Der Fokus folgt dem Klick zur neuen Seite. Die Hilfeseiten sind als englisch ausgezeichnet und werden darum englisch vorgelesen.
  - Die Datenansicht ist ein Dialog. Sie sagt den Umfang und beim Blättern die gezeigten Zeilen an.
- **Vorschläge im Editor:** Beim Öffnen sagt der Screenreader kurz an, wie viele Vorschläge es gibt; die Pfeiltasten sagen den gewählten an. Nach dem Übernehmen einer Funktion werden ihre Argumente angesagt. F1 zeigt die Hilfe, der Fokus bleibt im Editor.
- **Wiederholte Rückmeldung:** Eine Rückmeldung nach „Prüfen“ wird auch dann angesagt, wenn sie gleich lautet wie beim letzten Versuch.

**Teile zum Anfassen (alle Kapitel einzeln durchgesehen)**

- **Regler und Marken** sagen ihren Wert an und, wo ein Sehender das abzählen würde, auch die Lage. Beispiel: „54 Jahre; links davon etwa 50 von 100 Befragten“.
- **Aufgaben, die man nur mit Blick aufs Bild lösen konnte,** haben jetzt einen Weg über Zahlen: eine Wertetabelle, Kästchen statt Punkten im Bild oder eine Live-Zeile mit der Quadratsumme.
- **Verschiebbare Punkte und Säulen** sind echte Schieber. Auf dem iPad lassen sie sich mit VoiceOver durch Wischen nach oben oder unten verstellen.
- **Rückmeldungen** („Richtig“, Tipp, „Zeig es mir“) werden angesagt. Die gezeigte Lösung steht auch als Text da.
- **Lösungsschutz:** Textfassungen verraten vor „Prüfen“ nicht mehr, als ein Sehender im Bild sieht.

---

## 2. Kurzanleitung für Studierende mit Screenreader

1. **Datei laden:** Oben „ALLBUS-Datei wählen“ (die eigene `ZA8831_v1-3-0.sav`; auf dem iPad aus der Dateien-App). Die Datei verlässt das Gerät nicht. Die Statuszeile meldet „R bereit, ALLBUS geladen“.
2. **Orientierung:** Mit dem Überschriften-Rotor (VoiceOver) oder der Taste H (NVDA) springt man von Aufgabe zu Aufgabe und von Schritt zu Schritt. Die Reiter heißen Aufgaben, Übungsaufgaben, Verstehen und Mitnehmen.
3. **Vorlage ausführen:** „→ Journal“ holt den Code ins Lernjournal. Dort „Ausführen“ (oder Cmd/Strg+Enter). Auf „Ausgabe fertig“ warten, dann **Alt+Umschalt+O** zur Ausgabe.
4. **Grafiken:** Unter jeder Grafik „Grafik als Tabelle“ aufklappen. Dort stehen dieselben Zahlen, die man im Bild sieht.
5. **Teile zum Anfassen:** Der Auftrag steht oben („Deine Aufgabe …“). Werte mit den Pfeiltasten (Mac/Windows) oder durch Wischen nach oben oder unten (iPad) verstellen, dann „Prüfen“. Nach zwei Fehlversuchen gibt es „Zeig es mir“.
6. **Code-Editor verlassen:** Escape, dann Tab.
7. **Lernjournal durchgehen:** Mit dem Überschriften-Rotor springt man von Block zu Block. Die Einfüge-Leiste erreicht man mit einem Tab; dort wählen Pfeil links und rechts den Knopf.
8. **Vorschläge:** Tab nach einem Wortanfang zeigt Vorschläge. Pfeil hoch und runter wählen, Enter übernimmt, Escape schließt.
9. **Tastatur mit Safari (Mac oder iPad mit Tastatur):** Tab springt dort nur zwischen Eingabefeldern; mit Option+Tab erreicht man auch Knöpfe und Links. Dauerhaft einstellen: am Mac in Safari unter Einstellungen → Erweitert „Mit Tabulatortaste alle Objekte einer Webseite hervorheben“, am iPad in den Bedienungshilfen unter Tastaturen → „Tastaturnavigation“.

---

## 3. Testaufgaben für den Praxistest (je 10–15 Minuten)

Bitte jede Aufgabe ohne Hilfe lösen lassen und beobachten, wo es hakt. Am besten laut denken lassen und nicht eingreifen.

| Nr. | Aufgabe | Worauf achten |
|---|---|---|
| 1 | Sitzung 1: Datei laden, in Aufgabe 1 im Environment die Größe des ALLBUS ablesen | Datei-Auswahl (iPad: Dateien-App); Statusmeldung; Reiter Environment finden |
| 2 | Sitzung 2, Aufgabe 1: Vorlage mit `codebook()` ins Journal holen, ausführen, den Code für eine Antwort nachschlagen | Ansage „Ausgabe fertig“; Weg zur Tabelle; werden die Spaltenköpfe angesagt? |
| 3 | Sitzung 4: Histogramm-Vorlage ausführen und mit „Grafik als Tabelle“ die Form beschreiben | Findet man die Tabelle? Ist sie zu lang (30 bis 175 Zeilen)? |
| 4 | Sitzung 3 oder 5: einen Teil zum Anfassen ganz lösen (falscher Versuch, Tipp, richtig, Weiter) | Ansagen beim Verstellen: hilfreich oder zu lang? Wird der neue Auftrag nach „Weiter“ gefunden? |
| 5 | Sitzung 6 oder 9: verschiebbare Punkte oder Gerade auf dem **iPad mit VoiceOver** einstellen | Findet man beide Schieber je Punkt? Verstellt Wischen nach oben oder unten den Wert? Wird die Live-Zeile (r, Quadratsumme) danach angesagt? |
| 6 | Beliebige Aufgabe: Fragen in „Ergebnis festhalten“ beantworten | Auswahl und Zahlfelder, Rückmeldung nach „Prüfen“ |
| 7 | iPad, am besten das älteste verfügbare Modell: Datei aus der Dateien-App laden, in Sitzung 4 nacheinander alle Grafik-Vorlagen von Aufgabe 2 ausführen | Wie lange bis „R bereit“? Lädt die Seite zwischendurch neu? Das wäre ein Zeichen für zu wenig Arbeitsspeicher. |
| 8 | Sitzung 4: im Journal einen eigenen Code-Block anlegen, mit Vorschlägen `allbus %>% frequency(…)` schreiben, ausführen, den Block wieder entfernen | Werden Vorschläge und Argumente verständlich angesagt, oder stören sie beim Tippen? Findet man den Block per Überschrift? Ist die Rückfrage beim Entfernen klar? |
| 9 | In der Konsole `View(allbus)` und `?frequency` eingeben; danach die Hilfeseite lesen und zurück zur Konsole | Ist die Datenansicht als Tabelle mit Spaltenköpfen bedienbar? Wird die englische Hilfeseite englisch vorgelesen? Findet man zurück (Escape bzw. Reiter Konsole)? |

---

## 4. Gezielte Fragen an die Studierenden

- **Ansagen:** Kommen „Ausgabe fertig …“ und die Rückmeldungen zuverlässig, oder verschluckt VoiceOver etwas, wenn zwei Dinge gleichzeitig passieren? Sind die Ansagen beim Verstellen (z. B. „links davon etwa 50 von 100“) hilfreich oder beim schnellen Wischen zu lang?
- **Gleichwertigkeit:** Ist der Weg über Zahlen wirklich dieselbe Überlegung wie das Bild?
  - Histogramm-Tabelle statt Bildform.
  - 3×3-Verteilung statt Punktwolke.
  - Breite der Violine an zehn Stellen.
  - In Sitzung 10 die Quadratsumme statt Augenmaß.
- **Länge:** Sind lange Tabellen zumutbar? Oder wäre eine Zusammenfassung besser? Eine Zusammenfassung würde aber teils das Ergebnis vorwegnehmen.
- **Zusätzliche Tabstopps:** Jeder breite Code-Block ist ein eigener Tabstopp („Region, Code …“). Hilfreich oder lästig?
- **Lernjournal auf dem iPad:** Bleibt man im Journal, findet man wieder heraus? Ist der Wechsel zwischen Aufgabe und Journal verständlich?
- **Code-Editor:** Reicht der Text „Anpassen: …“ unter dem Editor, um die gelben Stellen zu finden? Wird Escape, dann Tab gefunden?
- **iPad ohne Bildschirmleser:** Lassen sich Punkte und Griffe mit dem Finger ziehen, ohne dass die Seite mitscrollt? Im Simulator rutschte die Seite beim Ziehen leicht mit. Sind die Tippziele groß genug?
- **Vorschläge im Editor:** Sind die Ansagen beim Tippen hilfreich oder zu viel? Stört es, dass Pfeil runter bei offenen Vorschlägen nicht in die nächste Zeile springt?
- **Fokus nach Sprüngen:** Ist es angenehm, dass der Fokus nach „Weiter …“ oder „Nachlesen“ auf die Überschrift des Ziels springt?
- **Was fehlt am meisten?**

---

## 5. Bekannte Grenzen und offene Punkte

- **Nicht mit echtem VoiceOver geprüft.** Alles ist automatisch und headless geprüft: Tastatur-Durchgänge, Touch-Durchgänge, Barrierebaum, über 340 Durchläufe ohne Fehler. Wie es mit echter Sprachausgabe wirkt, zeigt erst der Praxistest.
- **iPad und Safari:** Geprüft mit der Safari-Engine (WebKit) in iPad-Profilen und in echtem iOS-Safari im iOS-Simulator (iPad Air, iOS 27.2). Offen bleiben:
  - die Speichergrenze echter, besonders älterer iPads. Unter macOS sind während der R-Arbeit etwa 0,9 GB gemessen;
  - VoiceOver-Gesten, denn den Simulator gibt es ohne VoiceOver;
  - die nativen Schieber innerhalb von Grafiken (`foreignObject`) mit VoiceOver.
- **Lernjournal als Dialog ohne `aria-modal`:** Die Kopfzeile (Kapitelmenü, „?“-Fenster) muss erreichbar bleiben. Ob die gewählte Lösung als gleichwertig empfunden wird, ist offen.
- **Grafik-Tabellen:** Sie gehören nur zur zuletzt gezeichneten Grafik eines Blocks. Basisgrafiken (ohne ggplot) bekommen nur einen Hinweis. Der .qmd-Export enthält die Tabellen nicht, der HTML-Export schon.
- **Freie Karte:** nicht für Screenreader angepasst; Links dorthin sagen das an.
- **Breite des Journals:** Ab 1280 px verstellt man sie mit der Maus oder mit den Pfeiltasten am Griff; einen Knopf dafür gibt es nicht.
- **Andere Datei laden:** Nach einer gültigen Datei gibt es keinen Knopf „Andere Datei“. Er kommt nur nach einem Fehler zurück, weil die Dateistatus-Zeile bewusst gestrichen ist.
- **Blöcke verschieben** geht im Journal nicht, für niemanden.
- **Für alle sichtbar:** Einige Anpassungen sieht auch, wer nicht auf den Screenreader angewiesen ist. Das betrifft die Wertetabelle im Histogramm von Sitzung 4 vor dem Prüfen und die Kästchen unter dem Bild in Sitzung 7, Übung 5.
