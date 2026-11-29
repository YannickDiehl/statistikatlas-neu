# Sitzung 4 „Daten sehen“: alle Zahlen des Lernpfad-Kapitels und jede Codevorlage einmal ausgeführt.
# Daten: ALLBUS 2023, ZA8831 v1.3.0, ungewichtet, nur Aggregate.
# Pakete: tidyverse, mariposa 0.7.4.
# Aufruf:  Rscript sitzung04-zahlen.R
#   oder:  ALLBUS_SAV=/pfad/ZA8831_v1-3-0.sav Rscript sitzung04-zahlen.R
# Bricht mit Fehler ab, sobald eine Zahl nicht zu src/chapter/s04/content.ts (und sitzung04.md) passt.
# Vorlagen stehen hier wörtlich wie in content.ts; ⟦…⟧ markiert anzupassende Stellen.
# Jede Vorlage läuft einmal so, wie sie dasteht (Platzhalter), und, wo nötig, einmal gelöst.
# Wie in der Code-Werkstatt läuft jede Vorlage in einer frischen Umgebung, in der nur der frisch
# geladene allbus existiert.
# Neu im Kursplan (26.11.2026, Plan §3.6): Mittelwert und Standardabweichung des Alters, Anteil im Band,
# dw19 mit und ohne die längsten (Teil 5 „Box oder Band?“), describe() je Erhebungsweg mit SD (Vorlage a4s),
# pa01 für die Übung „Zwei von drei, 95 von 100“, Anteile der Normalverteilung.

pdf(NULL)

suppressMessages({
  library(tidyverse)
  library(mariposa)
})
stopifnot(as.character(packageVersion("mariposa")) == "0.7.4")

pfad <- Sys.getenv(
  "ALLBUS_SAV",
  "/Users/yannickdiehl/Documents/Universität Marburg/Lehre/Methoden Ib B.A./Methoden1bSeminarMontag/ZA8831_v1-3-0.sav"
)
allbus <- read_spss(pfad)
stopifnot(nrow(allbus) == 5246, ncol(allbus) == 579)
FRISCH <- allbus

# ---------------------------------------------------------------------------------------------
# Hilfsfunktionen
# ---------------------------------------------------------------------------------------------
ok <- function(name, ist, soll, tol = 0) {
  if (length(ist) != 1 || is.na(ist) || abs(ist - soll) > tol + 1e-9) {
    stop(sprintf("%s: ist %s, soll %s", name, paste(ist, collapse = "/"), soll))
  }
  cat(sprintf("  ok  %-66s %s\n", name, format(soll, big.mark = ".", decimal.mark = ",")))
}
gleich <- function(name, ist, soll) {
  if (!identical(as.numeric(ist), as.numeric(soll))) stop(sprintf("%s: ist %s, soll %s", name, paste(ist, collapse = ","), paste(soll, collapse = ",")))
  cat(sprintf("  ok  %-66s %d Werte\n", name, length(soll)))
}
abschnitt <- function(t) cat("\n==== ", t, " ====\n", sep = "")
plain <- function(code) gsub("⟦|⟧", "", code)
loesen <- function(code, ersatz) {
  for (alt in names(ersatz)) code <- sub(paste0("⟦", alt, "⟧"), ersatz[[alt]], code, fixed = TRUE)
  stopifnot(!grepl("⟦", code))
  code
}
laufen <- function(name, code) {
  cat("\n---- Vorlage:", name, "----\n")
  umgebung <- new.env(parent = parent.env(globalenv()))
  umgebung$allbus <- FRISCH
  out <- capture.output({
    for (a in parse(text = code)) {
      wert <- withVisible(eval(a, envir = umgebung))
      if (wert$visible) print(wert$value)
    }
  })
  stopifnot(identical(FRISCH, allbus), ncol(FRISCH) == 579)
  invisible(out)
}
# Gedruckte Ausgabe von describe(): Zahlen der Zeile einer Variable, Spalten nach Kopfzeile
desc_lesen <- function(text, variable) {
  kopf <- NULL; erg <- list(); gruppe <- "alle"
  for (z in text) {
    if (grepl("^Group: ", z)) gruppe <- sub("^Group: [a-z0-9_]+ = ", "", z)
    teile <- strsplit(trimws(z), " +")[[1]]
    if (length(teile) > 1 && teile[1] == "Variable") kopf <- teile[-1]
    if (length(teile) > 1 && teile[1] == variable && !is.null(kopf)) {
      erg[[gruppe]] <- setNames(as.numeric(teile[-1]), kopf)
    }
  }
  erg
}
werte_von <- function(v) { x <- as.numeric(v); x[!is.na(x)] }
im_band <- function(x, m, h) mean(abs(x - m) <= h + 1e-9)

# =============================================================================================
abschnitt("Aufgabe 1: Gesundheit hs01 (HS01)")
# =============================================================================================
hs <- werte_von(allbus$hs01)
gleich("hs01: Häufigkeiten 1 bis 5", sapply(1:5, function(k) sum(hs == k)), c(864, 2071, 1470, 616, 188))
ok("hs01: gültig (a1c)", length(hs), 5209)
ok("hs01: fehlend (a1b)", sum(is.na(as.numeric(allbus$hs01))), 37)
ok("hs01: häufigste Antwort „gut“ in Prozent (gerundet)", round(2071 / 5209 * 100), 40)
ok("Achse: „gut“ ist ab 0 2,4-mal so lang wie „sehr gut“", round(2071 / 864, 1), 2.4)
ok("Achse: ab 500 4,3-mal so lang", round((2071 - 500) / (864 - 500), 1), 4.3)
ls <- werte_von(allbus$ls01); ew <- as.numeric(allbus$eastwest)[!is.na(as.numeric(allbus$ls01))]
ok("Verstehen: Lebenszufriedenheit West", round(mean(ls[ew == 1]), 2), 7.44)
ok("Verstehen: Lebenszufriedenheit Ost", round(mean(ls[ew == 2]), 2), 7.18)
ok("Verstehen: Lebenszufriedenheit alle", round(mean(ls), 2), 7.36)

# =============================================================================================
abschnitt("Aufgabe 2, Teil 1 bis 4: Alter (AGE, AGE_BOX, AGE_KENNWERTE)")
# =============================================================================================
age <- werte_von(allbus$age)
gleich("age: Häufigkeit je Jahr 18 bis 99 (AGE)", sapply(18:99, function(k) sum(age == k)),
  c(41, 57, 54, 44, 61, 60, 56, 51, 57, 62, 60, 91, 70, 73, 67, 89, 74, 88, 90, 77, 84, 87, 77, 70, 90, 74, 80, 63, 69, 80, 45, 70, 70, 82, 95, 97, 111, 101, 98, 108, 99, 138, 117, 99, 107, 97, 102, 95, 98, 94, 82, 87, 88, 87, 81, 74, 65, 66, 59, 45, 44, 53, 36, 49, 39, 55, 51, 24, 24, 17, 22, 11, 15, 7, 12, 4, 4, 0, 0, 2, 0, 1))
ok("age: n", length(age), 5223)
ok("age: Q1 (type 7, wie geom_boxplot)", quantile(age, .25, type = 7), 37)
ok("age: Median", median(age), 54)
ok("age: Q3", quantile(age, .75, type = 7), 66)
ok("age: jüngster", min(age), 18)
ok("age: ältester (Whisker bis 1,5 Boxlängen reicht weiter)", max(age), 99)
ok("age: Mittelwert (Teil 3)", round(mean(age), 3), 52.511)
ok("age: Standardabweichung (Teil 4)", round(sd(age), 3), 18.251)
ok("age: Anteil im Band ± 1 SD in Prozent", round(im_band(age, mean(age), sd(age)) * 100, 1), 61.4)
ok("age: Band von", round(mean(age) - sd(age), 1), 34.3)
ok("age: Band bis", round(mean(age) + sd(age), 1), 70.8)
ok("age: zwei Drittel erst bei halber Breite 20 (19,5: darunter)", im_band(age, mean(age), 20) >= 2/3 && im_band(age, mean(age), 19.5) < 2/3, 1)
ok("age: mittlere absolute Abweichung (nicht die SD)", round(mean(abs(age - mean(age))), 1), 15.4)
ok("age: Prüfgrenze 58 % erreicht bei halber Breite 17", im_band(age, mean(age), 17) >= 0.58, 1)
ok("age: Prüfgrenze 75 % unterschritten bei halber Breite 22,5", im_band(age, mean(age), 22.5) <= 0.75, 1)
out <- laufen("describe(age) wie in Verstehen", 'allbus %>%\n  describe(age)')
d <- desc_lesen(out, "age")$alle
ok("describe(age): Mean", d[["Mean"]], 52.511); ok("describe(age): SD", d[["SD"]], 18.251); ok("describe(age): IQR", d[["IQR"]], 29)

# =============================================================================================
abschnitt("Aufgabe 2, Teil 5: Dauer der Arbeitslosigkeit dw19 (DW19_WERTE, DW19_BOX)")
# =============================================================================================
dw <- werte_von(allbus$dw19)
tab <- table(dw)
gleich("dw19: Werte", as.numeric(names(tab)),
  c(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 19, 21, 23, 26, 27, 28, 29, 30, 34, 39, 43, 44, 45, 47, 52, 53, 54, 55, 56, 58, 60, 62, 65, 69, 73, 78, 86, 89, 95, 104, 107, 112, 113, 125, 130, 133, 156, 157, 158, 169, 173, 182, 208, 210, 216, 226, 260, 273, 312, 346, 364, 416, 429, 520))
gleich("dw19: Anzahlen", as.numeric(tab),
  c(3, 7, 4, 33, 1, 8, 1, 50, 1, 3, 1, 53, 1, 3, 3, 23, 4, 12, 1, 48, 2, 4, 1, 9, 19, 9, 13, 1, 1, 3, 62, 2, 1, 1, 4, 2, 5, 2, 5, 2, 1, 14, 2, 1, 1, 27, 1, 1, 1, 1, 7, 1, 10, 1, 1, 1, 1, 2, 8, 2, 2, 1, 7, 1, 2, 2, 1, 2, 1, 3))
kenn <- function(x, wo) {
  ok(paste(wo, "n"), length(x), c(alle = 514, ohne = 490)[[wo]])
  s <- list(alle = c(54.708, 75.402, 13, 26, 53), ohne = c(41.731, 43.219, 13, 26, 52))[[wo]]
  ok(paste(wo, "Mittelwert"), round(mean(x), 3), s[1])
  ok(paste(wo, "Standardabweichung"), round(sd(x), 3), s[2])
  ok(paste(wo, "Q1 (type 7)"), quantile(x, .25, type = 7), s[3])
  ok(paste(wo, "Median"), median(x), s[4])
  ok(paste(wo, "Q3 (type 7)"), quantile(x, .75, type = 7), s[5])
}
kenn(dw, "alle")
ok("dw19: Anteil im Band ± 1 SD", round(im_band(dw, mean(dw), sd(dw)) * 100, 1), 90.5)
ok("dw19: länger als vier Jahre (über 208 Wochen)", sum(dw > 208), 24)
kenn(dw[dw <= 208], "ohne")
d2 <- dw[dw <= 208]; ok("dw19 ohne die 24: Anteil im Band ± 1 SD", round(im_band(d2, mean(d2), sd(d2)) * 100, 1), 86.3)
ok("dw19: Band schrumpft um (Wochen, gerundet)", round(sd(dw) - sd(dw[dw <= 208])), 32)
ok("dw19: Band reicht links unter 0", mean(dw) - sd(dw) < 0, 1)

# =============================================================================================
abschnitt("Aufgabe 2, Schritt 3: describe() je Erhebungsweg (Vorlage a4s, XT10_STREUUNG)")
# =============================================================================================
V <- list()
V$a4s <- '# Mittelwert, Median, Standardabweichung und Interquartilsabstand je Erhebungsweg
allbus %>%
  group_by(mode) %>%
  describe(xt10, show = c("mean", "median", "sd", "iqr"))'
out <- laufen("a4s", V$a4s)
d <- desc_lesen(out, "xt10")
soll <- list(CAPI = c(99.723, 70, 538.738, 25, 2003, 0), CAWI = c(926.434, 49, 4616.67, 39, 1587, 0), MAIL = c(1120.518, 75, 4279.441, 100.75, 1436, 220))
for (g in names(soll)) for (k in seq_along(soll[[g]])) ok(paste("a4s", g, c("Mean", "Median", "SD", "IQR", "N", "Missing")[k]), d[[g]][[c("Mean", "Median", "SD", "IQR", "N", "Missing")[k]]], soll[[g]][k])
ok("a4a: höchster Median ist MAIL", which.max(sapply(d, function(r) r[["Median"]])), 3)
ok("a4f: größte SD ist CAWI", which.max(sapply(d, function(r) r[["SD"]])), 2)
ok("a4g: größter IQR ist MAIL", which.max(sapply(d, function(r) r[["IQR"]])), 3)
ok("a4g: längster Online-Fragebogen über 61.000 Minuten", max(werte_von(allbus$xt10[as.numeric(allbus$mode) == 3])), 61895)

# =============================================================================================
abschnitt("Verstehen zu Aufgabe 2: elf Wochenarbeitsstunden (BASIS, BAND_BEISPIEL in figuren.tsx)")
# =============================================================================================
basis <- c(22, 28, 34, 34, 38, 40, 40, 43, 43, 44, 45)
ok("Beispiel: Mittelwert", round(mean(basis), 1), 37.4)
ok("Beispiel: Summe der quadrierten Abweichungen", round(sum((basis - mean(basis))^2), 1), 526.5)
ok("Beispiel: Varianz (n − 1)", round(var(basis), 1), 52.7)
ok("Beispiel: Standardabweichung", round(sd(basis), 1), 7.3)
ok("Beispiel: im Band ± 1 SD (Personen)", sum(abs(basis - mean(basis)) <= sd(basis)), 8)
ok("Beispiel: Band von", round(mean(basis) - sd(basis), 1), 30.1)
ok("Beispiel: Band bis", round(mean(basis) + sd(basis), 1), 44.6)
ok("Beispiel: Summe der Abweichungen ist 0", round(sum(basis - mean(basis)), 10), 0)

# =============================================================================================
abschnitt("Übungen 2 und 3: Bearbeitungsdauer xt10 (XT10)")
# =============================================================================================
xt <- as.numeric(allbus$xt10); md <- as.numeric(allbus$mode)
ok("xt10: n", sum(!is.na(xt)), 5026); ok("xt10: fehlend", sum(is.na(xt)), 220)
ok("xt10: Median (a3a)", median(xt, na.rm = TRUE), 65)
ok("xt10: Minimum", min(xt, na.rm = TRUE), 8); ok("xt10: Maximum", max(xt, na.rm = TRUE), 61895)
ok("xt10: Range", diff(range(xt, na.rm = TRUE)), 61887)
ok("xt10: über 180", sum(xt > 180, na.rm = TRUE), 497); ok("xt10: bis 180 (a3c)", sum(xt <= 180, na.rm = TRUE), 4529)
ok("xt10: genau 60", sum(xt == 60, na.rm = TRUE), 216); ok("xt10: genau 59", sum(xt == 59, na.rm = TRUE), 38)
weg <- list(MAIL = c(4, 1436, 75, 1130, 60, 220, 71.5), CAPI = c(2, 2003, 70, 1989, 70, 0, 39.5), CAWI = c(3, 1587, 49, 1410, 45, 0, 20.0))
for (g in names(weg)) {
  w <- weg[[g]]; y <- xt[md == w[1]]; yv <- y[!is.na(y)]
  ok(paste(g, "n"), length(yv), w[2]); ok(paste(g, "Median"), median(yv), w[3])
  ok(paste(g, "n bis 180"), sum(yv <= 180), w[4]); ok(paste(g, "Median bis 180"), median(yv[yv <= 180]), w[5])
  ok(paste(g, "fehlend"), sum(is.na(y)), w[6]); ok(paste(g, "Vielfache von 5 in Prozent"), round(mean(yv %% 5 == 0) * 100, 1), w[7])
}
ok("a4c: herausgefallene Papierbögen", 1436 - 1130, 306)
ok("a4d: herausgefallene Interviews", 2003 - 1989, 14)

# =============================================================================================
abschnitt("Übung 4: Links-rechts pa01 (PA01) und Normalverteilung (NORMAL_ANTEILE)")
# =============================================================================================
pa <- werte_von(allbus$pa01)
gleich("pa01: Häufigkeiten 1 bis 10 (= Rätselbild D)", sapply(1:10, function(k) sum(pa == k)), c(186, 250, 751, 672, 1381, 1001, 407, 227, 65, 57))
ok("pa01: n", length(pa), 4997)
ok("pa01: Mittelwert", round(mean(pa), 3), 4.875)
ok("pa01: Standardabweichung", round(sd(pa), 3), 1.787)
ok("pa01: im Band ± 1 SD in Prozent", round(im_band(pa, mean(pa), sd(pa)) * 100, 1), 61.1)
ok("pa01: im Band ± 2 SD in Prozent", round(im_band(pa, mean(pa), 2 * sd(pa)) * 100, 1), 93.8)
ok("Normalverteilung: ± 1 SD in Prozent", round((pnorm(1) - pnorm(-1)) * 100, 1), 68.3)
ok("Normalverteilung: ± 2 SD in Prozent", round((pnorm(2) - pnorm(-2)) * 100, 1), 95.4)

# =============================================================================================
abschnitt("Alle Vorlagen (wörtlich wie in content.ts), je in frischer Umgebung")
# =============================================================================================
V$a1v <- '# Verteilung der Gesundheit mit Wörtern auf der Achse
allbus %>%
  to_label(hs01) %>%
  ggplot(aes(x = hs01)) +
  geom_bar()'
V$a1n <- '# Fehlende Werte weglassen und beschriften
allbus %>%
  to_label(hs01) %>%
  drop_na(hs01) %>%
  ggplot(aes(x = hs01)) +
  geom_bar() +
  labs(
    title = "⟦Titel⟧",
    caption = "ALLBUS 2023, n = ⟦Zahl⟧, ungewichtet"
  )'
V$a2 <- '# Eine Verteilung als Balken zeigen
allbus %>%
  drop_na(⟦pa01⟧) %>%
  ggplot(aes(x = ⟦pa01⟧)) +
  geom_bar()'
V$a3d <- '# Kennzahlen der Bearbeitungsdauer in Minuten
allbus %>%
  describe(xt10)'
V$a3o <- '# Histogramm ohne weitere Angaben
allbus %>%
  ggplot(aes(x = xt10)) +
  geom_histogram()'
V$a3n <- '# Kennzahlen nur für Fälle bis 180 Minuten
allbus %>%
  filter(xt10 <= 180) %>%
  describe(xt10)'
V$a3m <- '# Nur Fälle bis 180 Minuten, Klassen von 5 Minuten
allbus %>%
  filter(xt10 <= 180) %>%
  ggplot(aes(x = xt10)) +
  geom_histogram(binwidth = ⟦5⟧, boundary = 0)'
V$a4 <- '# Dauer nach Erhebungsweg, Blick auf 0 bis 180 Minuten
allbus %>%
  to_label(mode) %>%
  ggplot(aes(x = mode, y = xt10)) +
  geom_boxplot() +
  coord_cartesian(ylim = c(0, ⟦180⟧))'
V$a4f <- '# Dauer nach Erhebungsweg, lange Fälle vorher entfernt
allbus %>%
  filter(xt10 <= 180) %>%
  to_label(mode) %>%
  ggplot(aes(x = mode, y = xt10)) +
  geom_boxplot()'
V$a4z <- '# Median, Quartile und N für einen Erhebungsweg
allbus %>%
  filter(mode == ⟦4⟧) %>%
  describe(xt10, show = c("median", "quantiles"))'
V$a4zf <- '# Dieselben Zahlen, aber nur für Fälle bis 180 Minuten
allbus %>%
  filter(mode == ⟦4⟧, xt10 <= 180) %>%
  describe(xt10, show = c("median", "quantiles"))'
for (k in names(V)) laufen(k, plain(V[[k]]))
laufen("a1n gelöst", loesen(V$a1n, list(Titel = "Gesundheitszustand", Zahl = "5.209")))
# Lernpfad (Nachbesserung): Titel vorgegeben, nur n ist eine Lücke
laufen("a1n im Lernpfad", loesen(sub("⟦Titel⟧", "Wie beurteilen die Befragten ihre Gesundheit?", V$a1n, fixed = TRUE), list(Zahl = "5.209")))
for (m in c(2, 3, 4)) {
  out <- laufen(paste("a4z mode ==", m), loesen(V$a4z, setNames(list(as.character(m)), "4")))
  stopifnot(desc_lesen(out, "xt10")$alle[["Median"]] == c(NA, 70, 49, 75)[m])
  out <- laufen(paste("a4zf mode ==", m), loesen(V$a4zf, setNames(list(as.character(m)), "4")))
  stopifnot(desc_lesen(out, "xt10")$alle[["Median"]] == c(NA, 70, 45, 60)[m])
}
cat("  ok  a4z/a4zf: Mediane je Erhebungsweg ohne und mit Filter\n")
out <- laufen("a3d", V$a3d); ok("a3d: Median", desc_lesen(out, "xt10")$alle[["Median"]], 65); ok("a3d: Range", desc_lesen(out, "xt10")$alle[["Range"]], 61887)
out <- laufen("a3n", V$a3n); ok("a3n: N", desc_lesen(out, "xt10")$alle[["N"]], 4529)

# Übung 5 (Aufgaben-Abgleich 28.11.2026): Vorlage u5f_lp (kapitel.js, nur Lernpfad) mit den Gründen der fehlenden Werte;
# Vorlage u5t_lp ist a1n mit beiden Lücken (oben als „a1n gelöst“ gelaufen).
freq_n <- function(text, wert) {
  z <- grep(paste0("^\\|\\s+", wert, " \\|"), text, value = TRUE)
  stopifnot(length(z) == 1)
  as.numeric(trimws(strsplit(z, "\\|")[[1]][4]))
}
freq_total <- function(text, was) {
  z <- grep(paste0("^\\| ", was, " "), text, value = TRUE)
  stopifnot(length(z) == 1)
  as.numeric(trimws(strsplit(z, "\\|")[[1]][3]))
}
out <- laufen("u5f_lp (Übung 5)", '# Häufigkeiten der Gesundheit, mit den Gründen für fehlende Werte\nallbus %>%\n  frequency(hs01)')
ok("Übung 5: −42 DATENFEHLER: MFN (a1b, Rückmeldung und Hilfe)", freq_n(out, "-42"), 5)
ok("Übung 5: −9 KEINE ANGABE (a1b, Rückmeldung und Hilfe)", freq_n(out, "-9"), 32)
ok("Übung 5: Total missing (a1b)", freq_total(out, "Total missing"), 37)
stopifnot(any(grepl("DATENFEHLER: MFN", out)), any(grepl("KEINE ANGABE", out)))

cat("\nAlle Zahlen und Vorlagen von Sitzung 4 geprüft; jede Vorlage lief in frischer Umgebung.\n")
