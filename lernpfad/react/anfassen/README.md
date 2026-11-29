# Baukasten „Zum Anfassen“

Gemeinsame Teile für die Elemente „Verfahren zum Anfassen“ in den Aufgaben aller Lerneinheiten. Design: `docs/entwicklung/spezifikationen/2026-11-25-lernpfad-anfassen-design.md`. Vorbild: Kapitel 7, `lernpfad/kapitel/k07/bausteine.tsx` (A1 Beispiel, A2 echte Aggregate mit Sperre).

## So baut ein Kapitel ein Element

1. In `lernpfad/kapitel/kNN/bausteine.tsx` eine Komponente schreiben und unter `BAUSTEINE` eintragen:
   ```tsx
   import { Stufen, Marke, Regler, Legende, useAufdecken, useBreite, type Stufe } from '@lernpfad/anfassen';
   export const BAUSTEINE = { AnfassenBeispiel: () => <Beispiel /> };
   ```
2. In `kapitel.js` einen Schritt direkt nach „Erst festlegen“ anlegen:
   `{ id: 'a1-z', art: 'bild', titel: 'Zum Anfassen: <Inhalt, nicht R>', baustein: 'AnfassenBeispiel', haken: 'Alle Teile erledigt', text, mehr: [denk(…)] }`.
   Der Haken setzt sich selbst, sobald der letzte Teil erreicht und jeder Teil mit Aufgabe gelöst oder gezeigt ist (`TeileFertigAnbieter` in `Stufen.tsx`, bereitgestellt von `entry.tsx`); von Hand bleibt er setzbar.
   Danach alle Schrittnummern der Aufgabe nachziehen (Texte, `denk`, Verstehen-„Weg“, „zu Schritt n“, Fragetexte).
3. Kapitelzeichen (eigene SVG-Klassen) in einer eigenen CSS-Datei im Kapitel, die `bausteine.tsx` importiert. Rahmen, Knöpfe, Regler, Marke, Achsen, Mittelwert-Strich und die zwei Gruppenfarben (`a`, `b`) kommen aus `anfassen.css` hier. Der Mittelwert-Strich (`af-mittel`) hat `pointer-events:none`: Er fängt keine Klicks auf Punkte ab, die unter ihm liegen (Kursplan 26.11.2026).
4. Zahlen nur aus `src/chapter/sNN/content.ts`; jede neue Zahl im R-Prüfskript `sitzungNN-zahlen.R` und in einem Test prüfen.

## Bausteine

| Teil | Wofür |
|---|---|
| `Stufen` | Gerüst: „Teil x von y: Titel“, Punkte, Satz + Zahlen + Textfassung in `aria-live`, Zurück/Weiter („Weiter: <nächster Titel>“, zuletzt „Von vorn“). `gesperrt` ersetzt den Text einer noch gesperrten Stufe. |
| `Stufe` | `{ titel, satz, zahlen?, bild, aufgabe? }` – `bild` ist die Textfassung des Bilds (ohne Werte, die sich beim Ziehen ändern). |
| `Aufgabe`, `useStatus` | `aufgabe: { auftrag, pruefen: () => ({ ok, hinweis? }), hilfe? }` macht einen Teil zur Aufgabe: Auftrag statt Erklärung, Knopf „Prüfen“, Rückmeldung, Tipp nach dem ersten und „Zeig es mir“ nach dem zweiten falschen Versuch; Weiter erst nach Lösen oder Zeigen. Das Kapitel hält `const [status, setStatus] = useStatus()` und gibt beides an `Stufen` (dazu `onVonVorn`), zeichnet eigene Versuche und nach `status[i]` die richtige Lösung daneben. Muster: K07. |
| `Marke` | Ziehbare Schätzung im SVG (Dreieck, gestrichelte Linie): unsichtbares natives `input type=range` (VoiceOver: Wischen hoch/runter in `grossSchritt`), Pfeile/Bild-Tasten/Pos1/Ende, Fokusring, Ziehen und Tippen über `ziel`. `bearbeitbar={false}` lässt sie nur stehen. Das `<svg>` bekommt `af-svg`, beim Ziehen `zieht` und `role="group"`. |
| `NativSchieber` | Unsichtbares natives `input type=range` über einem gezeichneten Griff im SVG (`foreignObject`), damit VoiceOver auf iOS ihn verstellen kann. Für eigene Schieber im Kapitel; die Marke nutzt es schon. |
| `Regler` | Natives `input type=range` über feste Stellen, mit Label, angezeigtem Wert und `aria-valuetext` (ids per `useId`). `gesperrt` nach dem Prüfen: bleibt stehen, lässt sich nicht mehr verstellen. |
| `Legende`, `Zeichen` | Legende unter einem Bild aus `[SVG-Formen, Text]`; leere Einträge fallen weg. |
| `useAufdecken(fragen, richtig?)` | `true`, sobald alle Fragen richtig sind (liest `kNN-fokus-v1[-speicher]`, neu nach `submit`/`lernpfad:antworten`). Eigene Prüfung des Kapitels als zweites Argument. |
| `useAntworten()` | Die gespeicherten Antworten selbst, etwa für einen Hinweis „Am besten erst Aufgabe 1“. |
| `useBreite()` | `[ref, breite]`: SVG in echter Pixelbreite zeichnen, damit die Schrift überall gleich groß bleibt. |
| `normalDichte(x, m, s)` | Für Modellkurven der klassischen Darstellung. |
| `klemmen`, `deZahl`, `stapeln`, `kopfBeschriftung` | Wert begrenzen; deutsche Zahl mit echtem Minus (wie `de` der Kapitel); Stapelhöhe je Punkt auf einer Punkte-Achse; Seite und Zeile der Beschriftung eines beobachteten Werts neben der Bezugslinie. |
| `Band`, `BandMarke` | Das wiederkehrende Band (siehe unten). |
| `PunkteAchse`, `PunkteAchseBild`, `ZiehKnoepfe`, `PunkteLegende`, `ZugTabelle`, `useZiehen` | Die wiederkehrende Punkte-Achse mit Stichprobenziehen (siehe unten). |
| `pruefBaender`, `pruefAnteilDrin`, `pruefZweiVonDrei`, `pruefFastAlle` | Prüfungen für Bänder und Punkte (siehe unten). |
| `FormelEinsetzen`, `useFormel`, `FormelQuelle`, `FormelQuellen`, `FormelRechenweg` | Formel zum Einsetzen (siehe unten): farbige Plätze, Quellen als Knöpfe, Rechenweg. Rechenteil `plaetzeIn`, `naechsterFreier`, `falschePlaetze` in `formel.ts`. |
| `ziehenEineGruppe`, `ziehenZweiGruppen`, `gepoolt`, `mitteDer`, `zaehleImBand`, `zaehleZwischen`, `anteilImBand`, `kennwertAus`, `kumuliert`, `ziehen` | Stichproben aus Anteilen ziehen und abzählen; reiner Rechenteil in `src/tasks/kit/stichproben.ts` (getestet in `stichproben.test.ts`), hier mit exportiert. |

## Drei Bilder kehren wieder

Plan `docs/entwicklung/plaene/2026-11-26-begriffsaufbau-kurs.md`, §3.1 Nr. 4: Damit Auffrischen schnell geht, sehen diese Bilder in jedem Kapitel gleich aus und verhalten sich gleich. Darum kommen sie aus dem Baukasten, nicht aus dem Kapitel.

| Bild | Kapitel | Teile |
|---|---|---|
| **Das Band** | K04 um den Mittelwert (Standardabweichung), K07 um den Unterschied (Standardfehler), K09 um die Gerade (typischer Fehler) | `Band`, `BandMarke`, `pruefBaender`, `pruefZweiVonDrei`, `anteilImBand` |
| **Die Punkte-Achse** | K03 ein Anteil je Stichprobe, K05 Übung 5 die Kurve eines Unterschieds in Prozentpunkten (Welt ohne Zusammenhang, 95 von 100), K07 ein Unterschied zweier Mittelwerte | `PunkteAchse` (mit `useZiehen`), `ziehenEineGruppe`, `ziehenZweiGruppen`, `pruefZweiVonDrei`, `pruefFastAlle` |
| **Die Skalenniveau-Tafel** | K02 entsteht sie, K03, K04, K06 je eine Zeile mehr | noch kein Baukasten-Teil; gebaut in K02 (`lernpfad/kapitel/k02/anfassen.tsx`, Teil 2 und 3: Spalten nominal, ordinal, metrisch; Zeilen „Was die Codes sind“, „Was geht“; Daten `SKALEN_FELDER`, `WAS_GEHT_LOESUNG` in `src/chapter/s02/content.ts`) |

Muster für beide Teile: K07, `lernpfad/kapitel/k07/bausteine.tsx` (A1 Teil 3 „Die Streuung“: `Band`/`BandMarke`; A2 Teil 2 „Stichproben ziehen“: `PunkteAchse`).

### Stichproben ziehen (nur Aggregate, fester Startwert)

```ts
import { ziehenEineGruppe, ziehenZweiGruppen } from '@atlas/tasks/kit/stichproben'; // in content.ts; im TSX auch aus '@lernpfad/anfassen'
// K03: Anteil der Kategorie 0 in Prozent je Stichprobe von 30
ziehenEineGruppe({ anteile: [31, 45, 24], n: 30, anzahl: 40, seed: 3, kennwert: { art: 'anteil', kategorien: [0] } }); // number[]
// K07: Unterschied zweier Mittelwerte (Skala 1 bis 7); Werte der Kategorien sonst über kennwert.werte, etwa 0 bis 10
ziehenZweiGruppen({ anteile: [ohne, mit], n: 25, anzahl: 50, seed: 1864, kennwert: { art: 'mittelwert' } }); // { a, b, diff = b − a }[]
// K05: Unterschied zweier Anteile in Prozentpunkten, Welt ohne Zusammenhang (beide Gruppen aus der gepoolten Verteilung)
ziehenZweiGruppen({ anteile: [[127, 1829], [19, 810]], n: 100, anzahl: 100, seed: 5, kennwert: { art: 'anteil', kategorien: [0] }, ohneZusammenhang: [1956, 829] });
```

- `anteile`: Prozent oder Häufigkeiten je Kategorie (müssen nicht auf 100 summieren). `n` je Gruppe oder `[n_a, n_b]`. Anteile kommen in Prozent (0 bis 100) heraus, Unterschiede von Anteilen also in Prozentpunkten.
- Reihenfolge der Zufallszahlen: Stichprobe für Stichprobe, darin erst Gruppe a, dann b (mulberry32 aus `stats.ts`). `stichprobenZiehen` in K07 läuft seit 26.11.2026 über `ziehenZweiGruppen` und gibt dieselbe Folge wie vorher (Test in `stichproben.test.ts`).
- Startwert, Gruppengröße und Anzahl als Konstante in `src/chapter/sNN/content.ts`; im Test festhalten, was der Text behauptet (etwa „34 von 50 im Band“, „3 unter 0“) und dass alle Werte auf die Achse passen.

### Die Punkte-Achse

```tsx
const ZUEGE = ziehenZweiGruppen({ … });                 // einmal, außerhalb der Komponente: feste Folge
const DIFF = ZUEGE.map(z => z.diff);
const zug = useZiehen(ANZAHL, i => `Unterschied ${de(DIFF[i], 2)}`); // im Kapitel: bleibt beim Blättern; „Von vorn“: zug.zuruecksetzen()
<PunkteAchse zug={zug} W={Math.min(W, 680)} werte={DIFF} von={-1} bis={2} striche={[-1, -0.5, 0, 0.5, 1, 1.5, 2]}
  titel={`Unterschiede der gezogenen Stichproben: ${zug.gezogen} von ${ANZAHL}`}
  referenz={{ wert: 0, text: 'kein Unterschied' }}
  band={{ halb, bearbeitbar: !fertig(i), setze: setHalb, minHalb: 0.05, maxHalb: 1.5, schritt: 0.01, grossSchritt: 0.1, vSchritt: 0.05,
    wertText: (h, mitte) => `Band ± ${de(h, 2)} Punkte um die Mitte ${de(mitte, 2)}` }}
  loesungBand={fertig(i) ? SE : undefined}
  achse="Unterschied der Mittelwerte in Punkten …"
  texte={{ punkt: 'eine Stichprobe: Unterschied der Mittelwerte', mitte: 'Mitte der Unterschiede', loesung: 'Mitte ± 1 Standardfehler', referenz: 'die 0: kein Unterschied' }}
  tabelle={{ titel: 'Gezogene Stichproben …', spalten: ['Unterschied'], zeile: i => [de(DIFF[i], 2)] }}>
  {zug.gezogen ? <p className="af-hilfe-zeile">{`Dein Band: Mitte …`}</p> : null}
</PunkteAchse>
```

- **Was es zeigt:** je gezogene Stichprobe einen Punkt bei ihrem Wert, gestapelt (alle Werte werden vorab gestapelt, kein Punkt rutscht); der neueste dunkel mit Ring. Optional: gestrichelte Bezugslinie mit Beschriftung (`referenz`, etwa „kein Unterschied“, „kein Zusammenhang“), Linie bei der Mitte der Punkte (`mitte`, Standard: mit Band), eigenes Band um die Mitte (`band`, Marke am rechten Rand), zwei eigene Grenzen (`grenzen`, K05 „95 von 100“), die Lösung gefüllt (`loesungBand` als halbe Breite um die Mitte, `loesungGrenzen` als [von, bis]) und eine durchgezogene Linie für einen beobachteten Wert (`beobachtet`, etwa die echte Tabelle in K05). Liegt sie nah an der Bezugslinie, rückt ihre Beschriftung eine Zeile höher; am Bildrand wechselt sie die Seite (`kopfBeschriftung`, seit K05).
- **Glatte Kurve (`kurve`, seit K05):** `{ sd, mitte?, raender?: [l, r], spitze? }` zeichnet über den Punkten eine Normalverteilung, das Lehrbuch-Bild eines Tests; außerhalb von `raender` ist die Fläche gefüllt (die seltensten 5 von 100), an den Rändern steht ein Strich. Der Gipfel ist so hoch wie der höchste Stapel aller `werte`; ohne Punkte (`werte={[]}`, `leer=""`) setzt `spitze` die Höhe in Pixeln (K05 Übung 5: Kurve je Gruppengröße am Regler). Legende: `texte.kurve`, `texte.raender`. Mit `kurve` werden die Punkte blass (`af-zug-blass`), damit Kurve und Ränder sichtbar bleiben. Rückt die Beschriftung des beobachteten Werts eine Zeile höher und läge dann über der Bezugslinie, steht sie am Bildrand (bei Bedarf mit kurzer Führungslinie).
- **Knöpfe:** „Neue Stichprobe ziehen“, ab `einzeln` (Standard 10) gezogenen „`viele` (Standard 40) auf einmal“; bei `anzahl` ist Schluss („Alle … sind gezogen“). Jede Ziehung wird in einer `aria-live`-Zeile angesagt (`useZiehen(anzahl, beschreibe)`).
- **Ohne Bild:** Das SVG ist `aria-hidden`, solange nichts zu ziehen ist; sonst `role="group"` mit `ariaLabel`. Die Marken sind native Schieber (VoiceOver). „Werte als Tabelle“ über `tabelle` (eigenes `details`) oder `ZugTabelle` in einer gemeinsamen Tabelle des Kapitels (so K07). Seit Stufe 2b (28.11.2026) sagen die Marken in `aria-valuetext` zusätzlich, was ein Sehender beim Ziehen sieht: „…; im Band 34 von 50 Punkten“ bzw. „…; links davon 2 von 100 Punkten“ (rechte Grenze: „rechts davon“). `zaehlen={false}` schaltet das ab, falls die Zahl eine Frage beantworten würde, die das Bild nicht beantwortet.
- **Textfassung im Teil (`bild` der `Stufe`):** beschreibt Achse, Bezugslinie und Band, aber keine Werte, die sich beim Ziehen oder Schieben ändern (sonst liest der Bildschirmleser bei jedem Schritt den Teil neu vor). Zahlen stehen in `aria-valuetext` der Marke, in der Ansage und in der Tabelle.
- **Einzelteile:** `PunkteAchseBild` (nur das SVG), `ZiehKnoepfe`, `PunkteLegende`, `ZugTabelle`, wenn ein Kapitel sie anders anordnen muss.
- **Muster K05** (`lernpfad/kapitel/k05/bausteine.tsx`): Aufgabe 3 zieht seit dem Umbau vom 29.11.2026 eigene Zufallstabellen mit festen Rändern (Chi-Quadrat je Tabelle, rot ab dem beobachteten Wert, geprüft erst ab 200 Ziehungen, Knopf „Gezogene löschen“) und zeichnet sie in einem eigenen Bild. `PunkteAchseBild` mit `kurve` nutzt K05 nur noch in Übung 5 (Kurve je Gruppengröße am Regler, `werte={[]}`, `spitze`).
- **Prüfen:** Anteil im Band mit `pruefZweiVonDrei({ drin: zaehleImBand(DIFF.slice(0, k), mitteDer(DIFF, k), halb), gesamt: k, noetig: ANZAHL, was: 'Unterschieden' })` (55 bis 80 %; vor `noetig` Ziehungen „unvollständig“, zählt nicht als Versuch). Grenzen mit `pruefFastAlle({ drin: zaehleZwischen(…), gesamt, was })` (90 bis 98 %). Eigene Spannen mit `pruefAnteilDrin({ min, max, wo, zuEng, zuWeit, … })`. Der Hinweis zählt mit, verrät aber keine Lösung.
- **Toleranz und `vSchritt`:** Prüft die Aufgabe den Anteil der Punkte, muss mit Schritten von `vSchritt` ein Anteil im erlaubten Bereich erreichbar sein (K07: 0,05 Punkte bei Punkten im Abstand von 0,04).

### Das Band

```tsx
// Lösung: gefüllt in Gruppenfarbe; eigenes Band gestrichelt mit Marke am rechten Rand (Skala 1 bis 7, Achse bis 7,5)
<Band x={x} mitte={g.mean} halb={g.sd} oben={top} unten={basis} klasse="af-band a af-erscheint" />
<BandMarke x={x} wertAusX={wertAusX} mitte={g.mean} halb={halb} oben={top} unten={basis} bis={7.5} vSchritt={0.1}
  bearbeitbar={!fertig(i)} label={`Rechter Rand deines Bands, ${g.name}`} wertText={h => `${g.name}: Band bis ${de(h, 1)} Punkte vom Mittelwert`}
  onHalb={h => setHalb(h)} />
// Prüfen: halbe Breite gegen die Sollbreite (z. B. Standardabweichung) …
pruefBaender(gruppen.map((g, i) => ({ name: g.name, halb: halb[i], soll: g.sd })), 0.3);
// … oder gegen den Anteil darin (K04 „zwei von drei Befragten“; Verteilung in Prozent je Stufe)
pruefZweiVonDrei({ drin: Math.round(anteilImBand(prozent, mitte, halb)), gesamt: 100, was: 'Befragten' });
```

- Skala beliebig: `x`/`wertAusX` bringt das Bild mit (1 bis 7, 0 bis 10 mit `anteilImBand(…, werte)`, Punkte, Prozentpunkte). `bis` ist das Ende der Achse (Marke höchstens `min(bis, mitte + maxHalb)`), `klemme` schneidet das Rechteck an den Achsenenden ab.
- Die Marke sitzt 5 px unter `unten` (Dreieck 17 px), Trefferfläche bis 26 px darunter; Platz dafür im Bild einplanen. `rechteck={false}`, wenn das gestrichelte Rechteck an anderer Stelle (unter den Punkten) gezeichnet wird; dann `<Band klasse="af-dein-band" …/>` selbst setzen (so K07 A1).
- Klassen aus `anfassen.css`: `af-dein-band` (eigenes Band), `af-band a|b` (Lösung in Gruppenfarbe), `af-zug-band` (Lösung auf der Punkte-Achse), `af-zug`, `af-zug-ring`, `af-zug-mitte`, `af-beobachtet`, `af-ansage`; alle mit `forced-colors`.
- **Band um eine schräge Linie (K09):** `Band` zeichnet ein waagerechtes Intervall auf der x-Achse. Ein Band um eine Gerade im Streudiagramm (± typischer Fehler, senkrecht gemessen) zeichnet das Kapitel als Parallelogramm (`<polygon>`) mit der Klasse `af-band` und eigener Farbe (`k9-band mittel|gerade`), damit es wie das Band aus K04 aussieht. Muster: `lernpfad/kapitel/k09/anfassen.tsx`, Aufgabe 2, Teil 3.

## Formel zum Einsetzen (seit 29.11.2026)

Zuerst in K06, Aufgabe 2, Teil 6 und 7 (Cramér-V, Prototyp `docs/entwicklung/spezifikationen/2026-11-23-lernpfad-kapitel/prototyp/k06-cramer-v.html`). Die Formel steht vollständig da, jeder Platz hat Farbe und Namen, und die Studierenden füllen sie selbst aus der Tabelle. Gedacht für jede Formel, die im Lernpfad gerechnet wird (Kandidaten laut Prototyp: erwartete Häufigkeit und Beitrag einer Zelle in K05, Gewicht, Pearson-r, Gamma in K06, Mittelwert und Standardabweichung, Standardfehler, Cronbachs α, ŷ = a + b · x).

```tsx
import { FormelEinsetzen, FormelQuelle, FormelQuellen, FormelRechenweg, useFormel, type FormelPlatz, type FormelTeil } from '@lernpfad/anfassen';
// Aufbau: Text und Rechenzeichen als string, { platz }, { bruch: [oben, unten] }, { wurzel }, { klammer }, { hoch, exponent }
const TEILE: FormelTeil[] = [{ wurzel: [{ bruch: [[{ platz: 'chi' }], [{ platz: 'n' }, '×', { klammer: [{ platz: 'k' }, '−', '1'] }]] }] }];
const PLAETZE: Record<string, FormelPlatz> = {
  chi: { name: 'Chi-Quadrat', zeichen: 'χ²', farbe: 'lila', richtig: 18.95, toleranz: 0.001, text: '18,95', bedeutung: 'Chi-Quadrat der Tabelle …' },
  n: { name: 'n, die Befragten', zeichen: 'n', farbe: 'blau', richtig: 100, text: '100' },
  k: { name: 'k', farbe: 'gelb', richtig: 2, text: '2' },
};
const f = useFormel(PLAETZE, TEILE);                       // im Kapitel, wie useStatus; „Von vorn“: f.zuruecksetzen()
// Stufe: aufgabe: { pruefen: f.pruefen, hilfe: f.zuletztFalsch.length ? TIPP[f.zuletztFalsch[0]] : undefined, … }; stand an Stufen: f.stand
<FormelEinsetzen formel={f} links="V" worte="V ist die Wurzel aus …" fertig={!!status[i]} gezeigt={status[i] === 'gezeigt'} />
<FormelQuelle formel={f} wert={80} text="80" label="West, alle: 80" fertig={!!status[i]} />   // etwa in jeder Zelle einer Tabelle
<FormelQuellen formel={f} fertig={!!status[i]} quellen={[{ wert: 2, text: '2', beschriftung: 'Zeilen: 2' }]} />
<FormelRechenweg zeilen={[{ farbe: 'blau', rechnung: 'n × (k − 1) = 100 × 1 = 100', warum: 'Das größtmögliche Chi-Quadrat …' }]} />
```

- **Bedienung:** Platz antippen, dann eine Zahl; ohne gewählten Platz kommt die Zahl in den nächsten freien (im Kreis). Danach springt die Auswahl zum nächsten freien Platz. „Formel leeren“ leert alle Plätze. Ein Platz, der mehrfach in der Formel steht (`erwartet` im Beitrag einer Zelle), ist ein Wert und füllt alle Stellen; sein Name sagt „steht 2-mal in der Formel“.
- **Prüfen über das Gerüst:** `f.pruefen()` meldet fehlende Plätze als „unvollständig“ (kein Fehlversuch), markiert falsche Plätze (Rahmen rot, ✗, im Namen „stimmt noch nicht“) und nennt sie in der Rückmeldung, ohne die richtige Zahl. Den Tipp je Platz gibt das Kapitel über `hilfe` mit `f.zuletztFalsch`. Nach „Zeig es mir“ (`gezeigt`) stehen die richtigen Werte in den Plätzen und darunter „Dein Versuch: …“.
- **Ohne Sehen:** Plätze und Quellen sind native Knöpfe. Ein Platz heißt „Platz Chi-Quadrat: leer“ bzw. „…: 18,95“ (Name aus Text, kein `aria-label`; das sichtbare Zeichen und „?“ sind `aria-hidden`). Eine Quelle in einer Tabelle braucht `label` mit dem sichtbaren Text (WCAG 2.5.3), etwa „West, alle: 80“. Was eingesetzt wurde, sagt eine eigene Live-Region an („Chi-Quadrat: 18,95 eingesetzt. Weiter mit n, die Befragten.“). Unter der Formel steht ihre Textfassung „In Worten: …“ (`worte`). Die Formel selbst ist eine Gruppe, Rechenzeichen und Wurzel sind `aria-hidden`.
- **Breite:** Bei 390 px passt die Cramér-V-Formel ohne waagrechtes Scrollen (Schrift 16 px, Plätze 46 px breit, Media-Regel ≤ 520 px wie im Prototyp). Längere Formeln vorher bei 390 px prüfen.
- **Farben:** `lila`, `blau`, `gelb`, `gruen`; dieselbe Farbe trägt die Zeile im Rechenweg. Der Zustand hängt nicht nur an der Farbe (gestrichelt leer, durchgezogen voll, ✗ falsch, Rahmen ausgewählt); `forced-colors` ist bedacht.

## Regeln

- **Prüfbare Marken:** `vSchritt` (VoiceOver-Schritt) höchstens doppelt so groß wie die Toleranz der Prüfung, sonst ist mit VoiceOver kein richtiger Wert erreichbar. Fehlende Eingaben mit `unvollstaendig: true` melden (zählt nicht als Fehlversuch); `stand` an `Stufen` geben, damit alte Rückmeldungen bei neuer Eingabe verschwinden. Einfachwahlen (Kurve, Antwort) als native Radios unter dem Bild, Antippen im Bild darf zusätzlich wählen.
- **Aufgaben statt Diashow:** Jeder Teil verlangt eine Handlung, die geprüft wird (einzeichnen, zuordnen, einstellen und benennen). Kein Teil, in dem man nur auf Weiter klickt, außer einer reinen Festlegung oder einem gesperrten Teil.
- **Dreischritt:** erst schätzen oder einzeichnen (Marke, Regler), dann Stufe für Stufe aufbauen (je Stufe ein Satz in du-Form, ≤ 25 Wörter, höchstens ein neuer Fachbegriff als `<Begriff id>`), dann die eigene Schätzung neben das Ergebnis legen.
- **Klassische Darstellung als Anker:** Das Element mündet in die Lehrbuch-Darstellung des Verfahrens (K07: zwei Glockenkurven, grau beide Gruppen zusammen; das Bild wächst aus den Balken und bleibt Arbeitsfläche; K05 Mosaik, K09 Punktwolke mit Gerade und Residuen, K11 S-Kurve …). Ist es ein Modell, sagt ein Satz, wo es von den echten Daten abweicht.
- **Lösungsschutz und Mischform:** Nichts zeigt eine Zahl oder Deutung, die eine Frage derselben oder einer späteren Aufgabe beantwortet, bevor sie beantwortet ist. Zum Einstieg ein kleines konstruiertes Beispiel; echte Daten später, und Stufen mit Antworten hinter `useAufdecken` (Sperrtext mit Link auf den Fragenschritt). Auch Tabellen („Werte als Tabelle“) zeigen nur, was schon aufgedeckt ist.
- **Ohne Sehen (Stufe 2b, 28.11.2026):** Wer nicht sieht, braucht für dieselbe Überlegung dieselben Informationen wie ein Sehender, nicht mehr. Antippbare Elemente nennen ihren Wert; Säulen, Punkte und Flächen stehen als Tabelle da, auch vor dem Prüfen (ohne die richtige Antwort zu markieren); eine Marke, die eine Fläche teilt, sagt in `aria-valuetext`, wie viele etwa links von ihr bzw. im Band liegen (auf 5 gerundet, wie man eine Fläche abschätzt). `Stufen` sagt eine gleich lautende Rückmeldung erneut an (neuer Knoten). Auf Touch (`pointer:coarse`) sind Knöpfe, Wahlen, Regler und „Werte als Tabelle“ mindestens 44 px hoch; eigene Ziele des Kapitels ebenso.
- **Barrierefreiheit:** Jede Zeichen-Handlung geht mit Tastatur (Marke, Regler) und Touch; das Bild ist `aria-hidden` und hat eine gleichwertige Textfassung (`bild`, Tabelle); Formen tragen die Bedeutung mit (nicht nur Farbe); `forced-colors` in der CSS; Animationen ≤ 300 ms und aus bei `prefers-reduced-motion` (`af-erscheint`). Prüfen bei 390, 1024 (Journal-Vollbild) und 1440 px.
- **Eigene Schieber im Kapitel** (z. B. ziehbare Punkte): ebenfalls ein natives `input type=range` je Richtung, nicht nur `role="slider"` an einem SVG-Element – sonst lässt VoiceOver auf iOS sie nicht verstellen.
- **CSS-Klassen im Kapitel mit Präfix** (`k3-…`, `af3-…`): kurze Namen wie `.weg`, `.kopf`, `.leer`, `.unten` kollidieren mit globalen Regeln aus `stil.css`. Das Präfix allein reicht nicht: Element-Regeln wie `.chapter p`, `.chapter fieldset` oder `.chapter :is(button,…){font:inherit}` aus `src/chapter/chapter.css` haben die Spezifität (0,1,1) und schlagen eine einzelne Klasse. Regeln für `p`, `fieldset`, `button` und Felder darum mit `.af ` davor schreiben und im Browser nachmessen.
- **Keine Mikrodaten:** nur Aggregate (Häufigkeiten je Wert und Gruppe, Mittelwerte, SD, n) oder konstruierte Beispiele. Keine Speicherung der Zeichnung über ein Neuladen hinaus.
- **Kein R-Thema:** Das Element erklärt das Verfahren; R kommt in den Schritten danach.

## Prüfen

- `node scripts/begriffe-pruefen.mjs --streng kNN`, `node scripts/build-lernpfad.mjs kNN`, `node scripts/lernpfad-pruefen.mjs kNN`.
- `node --import tsx --test lernpfad/react/anfassen/*.test.ts src/tasks/kit/stichproben.test.ts`.
- `npx tsc --noEmit` prüft nur `src/`. Für den Baukasten und `bausteine.tsx` eine eigene tsconfig mit den Aliassen `@atlas/*` → `src/*` und `@lernpfad/*` → `lernpfad/react/*` verwenden (siehe Bericht K07).
- Im Browser: alle Stufen bei 390/1024/1440 px, einmal nur mit Tastatur, gesperrte Stufe vor und nach richtigen Antworten.
- Antwort-Lecks zwischen Fragen (Fallstricke 11 und 14): `antwortLecks()` aus `src/tasks/kit/antwortLecks.ts` im `content.test.ts` des Kapitels aufrufen, mit allen Fragen (Kern und Übungen) im Wortlaut des Lernpfads und den Hilfen der Stufe 1. Muster: K08 und K09.
