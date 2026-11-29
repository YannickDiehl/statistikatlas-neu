# Wiederkehrende Fehler aus den Gegenlesungen (K05, K04) — vorab vermeiden

1. **Antwort-Lecks.**
   - Tipps der Stufe 1, „?“-Fenster (`verwechslung`, `denken`), Plenumstexte, Schritttexte vor den Fragen und Fragestämme nennen die Antwort einer späteren Frage oder schließen Distraktoren aus.
   - Auch die sr-only-Texte „Im Bild“ dürfen vor „Prüfen“ keine Lösungswerte nennen.
   - Live-Zeilen und Beschriftungen unter Reglern sollen nicht die Antwort des nächsten Teils zeigen.
2. **„Zeig es mir“ immer über den Baukasten** (`Aufgabe.gezeigt`). Der Teil endet dann als „gezeigt“, nicht als „✓ Richtig“. Der eigene Versuch bleibt sichtbar.
3. **Faustregeln** („zwei von drei“, „95 von 100“) stehen mit ihrer Bedingung da, nie als Gesetz. Wo es passt, gehört ein Gegenbeispiel dazu.
4. **Statistische Formulierungen.**
   - p ist nie „Wahrscheinlichkeit, dass es Zufall ist“. Richtig: „In einer Welt ohne Zusammenhang wäre ein mindestens so großer Unterschied selten.“
   - Nicht der p-Wert liegt außerhalb der Grenzen, sondern der Unterschied.
   - Standardabweichung = typischer Abstand vom Mittelwert; das halbe Band ist ihr Bild, kein Bereich, in dem alle liegen.
   - SD ist ein halbes Band, IQR eine ganze Box. Die beiden nicht gleichsetzen.
5. **Ein Wort, ein Begriff.** Kein Fachwort (z. B. „erwartet“) in zwei Bedeutungen.
6. **Zeit.**
   - Rechne ehrlich für schwache Studierende.
   - Aufgabe 1 dauert fast immer länger als geplant.
   - Billige Kürzungen:
     - Fragen zusammenlegen
     - Vorlagen vorausfüllen
     - Nebensätze streichen
     - Festlegungen einsparen
     - Lehrbuch-Teile in den Folgeteil falten
   - Tabelle je Teil in `sitzungNN.md`.
7. **Keine Weiter-only-Teile**, auch in Übungen nicht: Jeder Teil verlangt eine geprüfte Handlung. Eine Auswahl mit immer gleicher Antwort ist keine echte Wahl.
8. **Beschriftungen in SVGs:** nicht am oberen Rand abschneiden (y ≥ Schrifthöhe), sich nicht überlappen lassen, bei 390 px prüfen.
9. **Verweise nach Umbau.**
   - THEMEN brauchen `zu: ['#id', 'Aufgabe n' | 'Übung n']`, wo Task-Id und Anzeige-Nummer auseinanderfallen. `aufgabe: n` verlinkt `#an`.
   - Automatische Umbenennungen (Aufgabe x → Übung y) erzeugen Grammatikfehler: Jede Stelle lesen.
10. **Doku nachziehen:** veraltete Tabellen in `sitzungNN.md` als überholt markieren.
11. **Fragen eines Blocks verraten sich gegenseitig** (K08, Critical): Alle Fragen eines Schritts sind gleichzeitig sichtbar. Kein Fragestamm, keine Antwortoption und kein Hinweis darf die Antwort einer anderen Frage nennen. Im Lernpfad umschreiben (`frage()`/TEXT-Überschreibung), nicht in content.ts für die Atlas-Seite.
12. **Verstehen verrät Anfassen-Lösungen** (K08): Verstehen ist jederzeit offen. Keine Lösungswerte von Teilen oder Fragen nennen, sonst die Zahlen hinter `useAufdecken` legen.
13. **„Zeig es mir“-Text muss stimmen:** „Dein Versuch bleibt im Bild“ nur, wenn er wirklich sichtbar bleibt.
14. **Rückmeldungen verraten andere Antworten** (K08): Die Richtig-/Falsch-Texte einer Frage dürfen keine Antwort einer anderen Frage nennen. Wer die eine falsch und die andere richtig hat, liest sonst die Lösung. Ein Test je Kapitel prüft Stämme, Optionen, Hinweise und Rückmeldungen auf fremde Antwortwerte, im Kern und in den Übungen.
15. **Kursweite Regel (Controller, K01):** Antworten auf *Fragen* in offenen Texten (Verstehen, Mitnehmen, auch gerenderte Tabellen) nur hinter `useAufdecken`. Lösungen von *Anfassen-Teilen* dürfen zugeklappt „Zum Nachlesen nach Teil x“ stehen, weil der Teilstand nicht gespeichert wird.
