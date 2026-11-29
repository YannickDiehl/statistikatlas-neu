# Grafik als Tabelle (Lernpfad, Barrierefreiheit Stufe 2a, 28.11.2026)
#
# .lp_grafik() beschreibt die zuletzt gezeichnete ggplot-Grafik (ggplot2::last_plot()) aus ggplot_build(): je Ebene eine knappe,
# zugängliche HTML-Tabelle mit denselben Zahlen, die ein sehender Mensch aus dem Bild abliest (Klassen und Anzahl, Kennwerte der
# Box, Breite der Violine, Punkte als grobe Kreuztabelle, Lage von Linien …). Keine Deutung, keine Befunde: nur das Bild als Zahlen.
#
# Ergebnis: character(2) = c(art, html). art ist ein kurzer Name der Grafik („Histogramm mit senkrechter Linie, in 3 Feldern“) für
# den alt-Text; html steht unter „Grafik als Tabelle“. Gibt es keine ggplot-Grafik, kommt c("", ""); geht etwas schief, steht in html
# ein ehrlicher Hinweis. Die Engine (engine.js) setzt vor jedem Lauf last_plot auf NULL und ruft dies nur nach einem Lauf mit Grafik.
#
# Dieselbe Datei läuft in Rscript (lokale Prüfung) und in webR: scripts/build-lernpfad.mjs bettet sie als window.GRAFIK_R ein.
.lp_grafik <- local({
  esc <- function(s) {
    s <- as.character(s)
    s <- gsub("&", "&amp;", s, fixed = TRUE); s <- gsub("<", "&lt;", s, fixed = TRUE)
    s <- gsub(">", "&gt;", s, fixed = TRUE); gsub("\"", "&quot;", s, fixed = TRUE)
  }
  # Zahl im deutschen Format: Tausenderpunkt, Dezimalkomma, höchstens d Nachkommastellen (ohne Nullen am Ende).
  zahl <- function(x, d = 2) {
    vapply(x, function(v) {
      if (is.null(v) || length(v) == 0 || is.na(v)) return("–")
      if (!is.finite(v)) return(if (v > 0) "unendlich" else "minus unendlich")
      s <- formatC(round(v, d), format = "f", digits = d, big.mark = ".", decimal.mark = ",")
      if (d > 0) s <- sub(",$", "", sub("0+$", "", s))
      if (s == "-0") s <- "0"
      s
    }, "")
  }
  prozent <- function(x) paste0(zahl(100 * x, 1), " %")
  # Genauigkeit nach Spannweite: bei Minuten (0 bis 180) ganze Zahlen, bei Skalen 1 bis 7 zwei Stellen.
  stellenDig <- function(v) {
    v <- v[is.finite(v)]; if (!length(v)) return(2)
    r <- diff(range(v)); if (r > 50) 0 else if (r > 5) 1 else if (r > 1) 2 else if (r > 0.1) 3 else 4
  }
  farbe <- function(f) {
    f <- tolower(as.character(f))
    de <- c(red = "rot", blue = "blau", steelblue = "stahlblau", darkblue = "dunkelblau", black = "schwarz", grey = "grau",
      gray = "grau", grey50 = "grau", darkgrey = "dunkelgrau", green = "grün", darkgreen = "dunkelgrün", orange = "orange",
      purple = "lila", white = "weiß", yellow = "gelb", firebrick = "dunkelrot", darkred = "dunkelrot", navy = "dunkelblau")
    ifelse(f %in% names(de), de[f], f)
  }
  tabelle <- function(caption, kopf, zeilen, kopfzeile = TRUE) {
    # zeilen: Liste von Zeichenvektoren; die erste Spalte ist Zeilenkopf (th scope=row), wenn kopfzeile.
    th <- paste0("<th scope=\"col\">", esc(kopf), "</th>", collapse = "")
    body <- vapply(zeilen, function(z) {
      erste <- if (kopfzeile) paste0("<th scope=\"row\">", esc(z[1]), "</th>") else paste0("<td>", esc(z[1]), "</td>")
      paste0("<tr>", erste, paste0("<td>", esc(z[-1]), "</td>", collapse = ""), "</tr>")
    }, "")
    paste0("<table class=\"lp-g-tab\"><caption>", esc(caption), "</caption><thead><tr>", th, "</tr></thead><tbody>",
      paste(body, collapse = ""), "</tbody></table>")
  }
  absatz <- function(...) paste0("<p>", esc(paste0(...)), "</p>")
  liste <- function(x) if (length(x)) paste0("<ul>", paste0("<li>", esc(x), "</li>", collapse = ""), "</ul>") else ""

  # Achsentitel und Legenden aus den Beschriftungen (ggplot2 4: get_labs(); ältere Versionen: p$labels).
  beschriftung <- function(p) {
    l <- tryCatch(ggplot2::get_labs(p), error = function(e) NULL)
    if (is.null(l)) l <- tryCatch(p$labels, error = function(e) list())
    lapply(l, function(v) if (is.null(v) || is.function(v) || is.call(v)) NULL else paste(as.character(v), collapse = " "))
  }
  achsname <- function(t) {
    if (is.null(t) || !nzchar(t)) return("ohne Titel")
    if (identical(t, "count")) return("count (Anzahl)")
    t
  }

  # Kategorien einer diskreten Achse: Position 1, 2, … → Beschriftung; NA am Ende heißt „NA (fehlend)“.
  kategorien <- function(b, panel, aes) {
    lay <- b$layout$layout[b$layout$layout$PANEL == panel, , drop = FALSE]
    sc <- if (aes == "x") b$layout$panel_scales_x[[lay$SCALE_X[1]]] else b$layout$panel_scales_y[[lay$SCALE_Y[1]]]
    if (is.null(sc) || !sc$is_discrete()) return(NULL)
    lim <- sc$get_limits()
    lab <- tryCatch(sc$get_labels(lim), error = function(e) as.character(lim))
    if (length(lab) != length(lim)) lab <- as.character(lim)
    lab <- as.character(lab); lab[is.na(lim) | is.na(lab)] <- "NA (fehlend)"
    lab
  }
  katName <- function(b, panel, aes, pos) {
    k <- kategorien(b, panel, aes)
    if (is.null(k)) return(zahl(pos))
    i <- round(pos)
    ifelse(abs(pos - i) < 1e-6 & i >= 1 & i <= length(k), k[pmax(1, pmin(length(k), i))], zahl(pos))
  }
  diskret <- function(b, aes) {
    sc <- if (aes == "x") b$layout$panel_scales_x[[1]] else b$layout$panel_scales_y[[1]]
    !is.null(sc) && sc$is_discrete()
  }

  # Felder (Facetten): Name je PANEL aus den Facetten-Variablen des Layouts.
  felder <- function(b) {
    lay <- b$layout$layout
    fest <- c("PANEL", "ROW", "COL", "SCALE_X", "SCALE_Y", "COORD", "AXIS_X", "AXIS_Y")
    vars <- setdiff(names(lay), fest)
    namen <- if (!length(vars)) rep("", nrow(lay)) else apply(lay[, vars, drop = FALSE], 1, function(z) {
      z <- as.character(z); z[is.na(z)] <- "NA (fehlend)"
      if (length(vars) == 1) z else paste(paste0(vars, ": ", z), collapse = ", ")
    })
    stats::setNames(as.character(namen), as.character(lay$PANEL))
  }

  # Gruppen innerhalb einer Ebene über Füllfarbe oder Linienfarbe (diskrete Legende): Farbe → Legendeneintrag.
  gruppenName <- function(b, d, labs) {
    for (a in c("fill", "colour")) {
      if (!a %in% names(d)) next
      sc <- b$plot$scales$get_scales(a)
      if (is.null(sc) || !sc$is_discrete()) next
      lim <- sc$get_limits(); werte <- tryCatch(sc$map(lim), error = function(e) NULL)
      if (is.null(werte)) next
      lab <- as.character(lim); lab[is.na(lab)] <- "NA (fehlend)"
      g <- lab[match(as.character(d[[a]]), as.character(werte))]
      g[is.na(g)] <- "NA (fehlend)"
      titel <- labs[[a]]; if (is.null(titel)) titel <- a
      return(list(werte = g, titel = titel))
    }
    NULL
  }

  # Daten einer liegenden Ebene (flipped_aes, etwa Boxplots quer) in die stehende Form bringen: x ↔ y.
  aufrichten <- function(d) {
    if (!isTRUE(d$flipped_aes[1])) return(list(d = d, flip = FALSE))
    tausch <- c(x = "y", y = "x", xmin = "ymin", ymin = "xmin", xmax = "ymax", ymax = "xmax", xend = "yend", yend = "xend",
      xlower = "lower", lower = "xlower", xmiddle = "middle", middle = "xmiddle", xupper = "upper", upper = "xupper",
      xmin_final = "ymin_final", ymin_final = "xmin_final", xmax_final = "ymax_final", ymax_final = "xmax_final")
    n <- names(d); i <- n %in% names(tausch); n[i] <- tausch[n[i]]; names(d) <- n
    list(d = d, flip = TRUE)
  }

  ebeneName <- function(layer, d, b) {
    g <- class(layer$geom)[1]; s <- class(layer$stat)[1]; pos <- class(layer$position)[1]
    if (s == "StatBin" || s == "StatBin2") return(c("Histogramm", "Histogramm", "Säulen (geom_histogram)"))
    if (s == "StatCount") return(c("Balkendiagramm", "Balken", "Balken (geom_bar)"))
    if (s == "StatSummary") return(if (g == "GeomPoint") c("Punkte je Gruppe", "Punkten je Gruppe", "Punkt je Gruppe (stat_summary)")
      else c("Kennwerte je Gruppe", "Kennwerten je Gruppe", "Kennwert je Gruppe (stat_summary)"))
    if (g == "GeomCol" || (g %in% c("GeomBar", "GeomRect") && s == "StatIdentity")) return(c("Balkendiagramm", "Balken", "Balken (geom_col)"))
    if (g == "GeomBoxplot") return(c("Boxplot", "Boxplots", "Boxplot (geom_boxplot)"))
    if (g == "GeomViolin") return(c("Violinen", "Violinen", "Violinen (geom_violin)"))
    if (g == "GeomPoint") {
      zwei <- !diskret(b, "x") && !diskret(b, "y")
      j <- if (pos == "PositionJitter") ", leicht gestreut (geom_jitter)" else " (geom_point)"
      return(c(if (zwei) "Streudiagramm" else "Punkte", "Punkten", paste0("Punkte", j)))
    }
    if (g == "GeomSmooth") return(c("Glättungslinie", "Glättungslinie", "Glättungslinie (geom_smooth)"))
    if (g == "GeomVline") return(c("senkrechte Linie", "senkrechter Linie", "senkrechte Linie (geom_vline)"))
    if (g == "GeomHline") return(c("waagrechte Linie", "waagrechter Linie", "waagrechte Linie (geom_hline)"))
    if (g == "GeomAbline") return(c("schräge Linie", "schräger Linie", "Gerade (geom_abline)"))
    if (g %in% c("GeomLine", "GeomPath", "GeomStep")) return(c("Linie", "Linie", "Linie (geom_line)"))
    if (g == "GeomBlank") return(c("leere Grafik", "leerer Fläche", "leere Ebene (ohne geom)"))
    if (g == "GeomDensity" || g == "GeomArea") return(c("Dichtekurve", "Dichtekurve", "Fläche (geom_density/geom_area)"))
    roh <- sub("^Geom", "", g)
    c(paste0("Grafik (", roh, ")"), paste0("Ebene ", roh), paste0("Ebene ", roh))
  }

  # ---- Ebenen ----
  # Säulen und Balken: Zeilen = Klassen bzw. Kategorien, Spalten = Felder (und Gruppen der Füllfarbe).
  balken <- function(layer, d, b, labs, fn, titel) {
    r <- aufrichten(d); d <- r$d; katAes <- if (r$flip) "y" else "x"
    s <- class(layer$stat)[1]; posName <- class(layer$position)[1]
    hist <- s %in% c("StatBin", "StatBin2")
    gr <- gruppenName(b, d, labs)
    werte <- if (!is.null(d$count)) d$count else d$ymax - d$ymin
    if (hist) {
      closed <- layer$computed_stat_params$closed; if (is.null(closed)) closed <- layer$stat_params$closed
      if (is.null(closed)) closed <- "right"
      # ggplot2 4 legt für fehlende Werte eine eigene Klasse ohne Grenzen an: nur zeigen, wenn sie Fälle hat.
      leer <- is.na(d$xmin) & (is.na(werte) | werte == 0); d <- d[!leer, , drop = FALSE]; werte <- werte[!leer]
      unten <- min(d$xmin, na.rm = TRUE); oben <- max(d$xmax, na.rm = TRUE)
      zeile <- if (identical(closed, "left"))
        ifelse(abs(d$xmax - oben) < 1e-9, paste0(zahl(d$xmin), " bis ", zahl(d$xmax)), paste0(zahl(d$xmin), " bis unter ", zahl(d$xmax)))
      else ifelse(abs(d$xmin - unten) < 1e-9, paste0(zahl(d$xmin), " bis ", zahl(d$xmax)), paste0("über ", zahl(d$xmin), " bis ", zahl(d$xmax)))
      zeile[is.na(d$xmin)] <- "NA (fehlend)"
      ord <- order(d$xmin, na.last = TRUE)
    } else {
      # position = "dodge" schiebt die Balken einer Kategorie auseinander: Kategorie über die gerundete Lage.
      kx <- if (diskret(b, katAes)) round(d$x) else d$x
      zeile <- vapply(seq_len(nrow(d)), function(i) katName(b, d$PANEL[i], katAes, kx[i]), "")
      ord <- order(kx)
    }
    spalte <- fn[as.character(d$PANEL)]
    if (!is.null(gr)) spalte <- ifelse(nzchar(spalte), paste0(spalte, ", ", gr$werte), gr$werte)
    anteil <- posName == "PositionFill"
    zelle <- if (anteil) paste0(prozent(d$ymax - d$ymin), " (", zahl(werte, 0), ")") else zahl(werte, if (hist || s == "StatCount") 0 else 2)
    zeilen <- unique(zeile[ord])
    # Spalten: ohne Füllfarbe alle Felder in ihrer Reihenfolge (auch leere), mit Füllfarbe die vorkommenden Paare.
    spalten <- if (is.null(gr)) unname(fn) else unique(spalte[order(as.integer(as.character(d$PANEL)), seq_along(spalte))])
    if (!length(spalten) || all(!nzchar(spalten))) spalten <- ""
    m <- lapply(zeilen, function(z) c(z, vapply(spalten, function(sp) {
      i <- which(zeile == z & (spalte == sp | !nzchar(sp))); if (length(i)) paste(zelle[i], collapse = " + ") else "0"
    }, "")))
    wert <- if (anteil) "Anteil (Anzahl)" else if (hist || s == "StatCount") "Anzahl" else achsname(if (r$flip) labs$x else labs$y)
    kopf <- c(paste0(if (hist) "Klasse: " else "", achsname(if (r$flip) labs$y else labs$x)),
      if (length(spalten) == 1 && !nzchar(spalten)) wert else spalten)
    cap <- paste0(titel, ": ", wert, if (hist) " je Klasse" else " je Kategorie",
      if (length(spalten) > 1 || nzchar(spalten[1])) paste0(", Spalten: ", if (!is.null(gr)) paste0(gr$titel, if (any(nzchar(fn))) " und Feld" else "") else "Felder") else "",
      if (anteil) ". Die Balken sind auf 100 % gestreckt (position = \"fill\")" else if (!is.null(gr) && posName == "PositionStack") ". Die Teile sind übereinander gestapelt" else if (!is.null(gr) && posName == "PositionDodge") ". Die Teile stehen nebeneinander" else "")
    tabelle(cap, kopf, m)
  }

  boxplot <- function(layer, d, b, labs, fn, titel) {
    r <- aufrichten(d); d <- r$d; katAes <- if (r$flip) "y" else "x"
    gr <- gruppenName(b, d, labs)
    nAus <- if (!is.null(d$outliers)) lengths(d$outliers) else rep(NA_integer_, nrow(d))
    ausB <- if (!is.null(d$outliers)) vapply(d$outliers, function(o) if (length(o)) paste0(zahl(min(o)), " bis ", zahl(max(o))) else "–", "") else rep("–", nrow(d))
    mehrFelder <- length(unique(d$PANEL)) > 1
    zeilen <- lapply(order(as.integer(as.character(d$PANEL)), d$x), function(i) {
      g <- katName(b, d$PANEL[i], katAes, d$x[i]); if (diskret(b, katAes) == FALSE && length(unique(d$x)) == 1) g <- "alle"
      if (!is.null(gr)) g <- paste0(g, ", ", gr$werte[i])
      c(if (mehrFelder) paste0(fn[as.character(d$PANEL[i])], ": ", g) else g,
        zahl(d$ymin[i]), zahl(d$lower[i]), zahl(d$middle[i]), zahl(d$upper[i]), zahl(d$ymax[i]), zahl(nAus[i], 0), ausB[i])
    })
    katTitel <- if (r$flip) labs$y else labs$x
    tabelle(paste0(titel, ": Kennwerte der Box je Gruppe (", achsname(if (r$flip) labs$x else labs$y), ")"),
      c(if (is.null(katTitel) || !nzchar(katTitel)) "Gruppe" else katTitel, "unteres Whisker-Ende", "unteres Quartil (Q1, untere Boxkante)", "Median (Strich)",
        "oberes Quartil (Q3, obere Boxkante)", "oberes Whisker-Ende", "Ausreißer (Anzahl)", "Ausreißer (Bereich)"), zeilen)
  }

  violine <- function(layer, d, b, labs, fn, titel) {
    r <- aufrichten(d); d <- r$d; katAes <- if (r$flip) "y" else "x"
    d$schluessel <- paste(d$PANEL, d$group)
    gruppen <- unique(d[order(as.integer(as.character(d$PANEL)), d$x), c("schluessel", "PANEL", "x")])
    mehrFelder <- length(unique(d$PANEL)) > 1
    gname <- vapply(seq_len(nrow(gruppen)), function(i) {
      g <- katName(b, gruppen$PANEL[i], katAes, gruppen$x[i]); if (mehrFelder) paste0(fn[as.character(gruppen$PANEL[i])], ": ", g) else g
    }, "")
    q <- if ("quantile" %in% names(d)) d[!is.na(d$quantile), , drop = FALSE] else d[0, ]
    kenn <- lapply(seq_len(nrow(gruppen)), function(i) {
      dd <- d[d$schluessel == gruppen$schluessel[i] & (if ("quantile" %in% names(d)) is.na(d$quantile) else TRUE), , drop = FALSE]
      qq <- q[q$schluessel == gruppen$schluessel[i], , drop = FALSE]
      qw <- function(p) { w <- qq$y[abs(qq$quantile - p) < 1e-9]; if (length(w)) zahl(w[1]) else "–" }
      breit <- dd$y[which.max(dd$violinwidth)]
      c(gname[i], zahl(min(dd$y)), qw(0.25), qw(0.5), qw(0.75), zahl(max(dd$y)), zahl(breit, stellenDig(d$y)))
    })
    t1 <- tabelle(paste0(titel, ": Lage je Gruppe (", achsname(if (r$flip) labs$x else labs$y), ")"),
      c(achsname(if (r$flip) labs$y else labs$x), "unteres Ende", "unteres Quartil (Q1)", "Median", "oberes Quartil (Q3)", "oberes Ende", "breiteste Stelle bei"), kenn)
    # Form: Breite an zehn gleich verteilten Stellen, in Prozent der breitesten Stelle aller Violinen (so wie das Bild sie vergleicht).
    dd <- if ("quantile" %in% names(d)) d[is.na(d$quantile), , drop = FALSE] else d
    stellen <- seq(min(dd$y), max(dd$y), length.out = 10)
    stellen <- round(stellen, stellenDig(stellen))
    maxw <- max(dd$violinwidth, na.rm = TRUE)
    form <- lapply(rev(seq_along(stellen)), function(k) c(zahl(stellen[k]), vapply(seq_len(nrow(gruppen)), function(i) {
      g <- dd[dd$schluessel == gruppen$schluessel[i], , drop = FALSE]
      if (stellen[k] < min(g$y) - 1e-9 || stellen[k] > max(g$y) + 1e-9) return("–")
      w <- stats::approx(g$y, g$violinwidth, xout = stellen[k], ties = mean)$y
      paste0(zahl(100 * w / maxw, 0), " %")
    }, "")))
    t2 <- tabelle(paste0(titel, ": Breite an zehn Stellen, in Prozent der breitesten Stelle (– heißt: hier keine Violine)"),
      c(achsname(if (r$flip) labs$x else labs$y), gname), form)
    paste0(t1, t2)
  }

  # Punkte: Zahl, Bereich; bei zwei Zahlenachsen eine Kreuztabelle in Dritteln (aus den Werten vor dem Streuen von geom_jitter).
  punkte <- function(layer, d, b, labs, fn, titel, p, i) {
    jitter <- class(layer$position)[1] == "PositionJitter"
    if (jitter) {
      d0 <- tryCatch({
        l2 <- ggplot2::ggproto(NULL, layer); l2$position <- ggplot2::PositionIdentity
        p2 <- p; p2$layers[[i]] <- l2
        ggplot2::ggplot_build(p2)$data[[i]]
      }, error = function(e) NULL)
      if (!is.null(d0) && nrow(d0) == nrow(d)) d <- d0 else jitter <- NA
    }
    dx <- diskret(b, "x"); dy <- diskret(b, "y")
    weg <- !(is.finite(d$x) & is.finite(d$y)); d <- d[!weg, , drop = FALSE]
    teile <- c(paste0("Zahl der Punkte: ", zahl(nrow(d), 0), if (length(unique(d$PANEL)) > 1) paste0(" in ", length(unique(d$PANEL)), " Feldern") else ""),
      if (isTRUE(jitter)) "geom_jitter streut die Punkte nur leicht; die Zahlen unten gehören zu den Werten vor dem Streuen.",
      if (is.na(jitter)) "geom_jitter streut die Punkte leicht; die Zahlen unten gehören zu den gestreuten Lagen.",
      if (any(weg)) paste0(zahl(sum(weg), 0), " Fälle ohne Lage (fehlender Wert) fehlen im Bild und hier."))
    if (!dx && !dy && nrow(d)) {
      teile <- c(teile, paste0("x (", achsname(labs$x), ") von ", zahl(min(d$x)), " bis ", zahl(max(d$x)),
        ", y (", achsname(labs$y), ") von ", zahl(min(d$y)), " bis ", zahl(max(d$y)), "."))
      drittel <- function(v) {
        g <- seq(min(v), max(v), length.out = 4)
        k <- findInterval(v, g[2:3], rightmost.closed = FALSE) + 1
        list(k = k, name = vapply(1:3, function(j) { w <- v[k == j]; if (length(w)) paste0(zahl(min(w)), " bis ", zahl(max(w))) else "keine" }, ""))
      }
      ax <- drittel(d$x); ay <- drittel(d$y)
      zeilen <- lapply(3:1, function(yj) c(paste0("y ", c("unteres", "mittleres", "oberes")[yj], " Drittel (", ay$name[yj], ")"),
        vapply(1:3, function(xj) zahl(sum(ax$k == xj & ay$k == yj), 0), "")))
      t <- tabelle(paste0(titel, ": Zahl der Punkte je Drittel von x und y (oben steht das obere Drittel von y, wie im Bild)"),
        c("y \\ x", paste0("x ", c("unteres", "mittleres", "oberes"), " Drittel (", ax$name, ")")), zeilen)
      return(paste0(liste(teile), t))
    }
    # Eine Achse mit Kategorien: je Kategorie Zahl und Bereich.
    katAes <- if (dx) "x" else "y"; wertAes <- if (dx) "y" else "x"
    # Je Feld einmal (nicht je Punkt): Bei tausenden Punkten kostete katName() je Punkt in Safari/WebKit rund 9 s und viel Speicher.
    kat <- character(nrow(d)); pos <- round(d[[katAes]])
    for (pn in unique(as.character(d$PANEL))) { w <- as.character(d$PANEL) == pn; kat[w] <- katName(b, d$PANEL[w][1], katAes, pos[w]) }
    if (length(unique(d$PANEL)) > 1) kat <- paste0(fn[as.character(d$PANEL)], ": ", kat)
    zeilen <- lapply(unique(kat[order(as.integer(as.character(d$PANEL)), d[[katAes]])]), function(k) {
      v <- d[[wertAes]][kat == k]; c(k, zahl(length(v), 0), if (!dx || !dy) zahl(min(v)) else "–", if (!dx || !dy) zahl(max(v)) else "–")
    })
    paste0(liste(teile), tabelle(paste0(titel, ": Punkte je Kategorie"), c(achsname(labs[[katAes]]), "Zahl der Punkte",
      paste0("kleinster Wert (", achsname(labs[[wertAes]]), ")"), "größter Wert"), zeilen))
  }

  glatt <- function(layer, d, b, labs, fn, titel) {
    m <- layer$stat_params$method; m <- if (is.character(m)) m else if (is.null(m)) "automatisch" else "eigene Funktion"
    band <- all(c("ymin", "ymax") %in% names(d)) && any(!is.na(d$ymin))
    teile <- character()
    for (k in unique(paste(d$PANEL, d$group))) {
      g <- d[paste(d$PANEL, d$group) == k, , drop = FALSE]; g <- g[order(g$x), ]
      # Stellen: bei einer kurzen Skala aus ganzen Zahlen (1 bis 7) jede ganze Zahl, sonst runde Werte im Bereich.
      # Höhe auf eine Nachkommastelle, etwa so genau, wie man sie im Bild abliest (keine genaueren Werte als das Bild).
      r <- range(g$x)
      xs <- if (all(abs(r - round(r)) < 1e-9) && diff(r) <= 12) seq(r[1], r[2]) else { pr <- pretty(r, 5); c(r[1], pr[pr > r[1] & pr < r[2]], r[2]) }
      an <- function(sp) stats::approx(g$x, g[[sp]], xout = xs, ties = mean)$y
      yd <- max(1, stellenDig(g$y) - 1)
      zeilen <- lapply(seq_along(xs), function(j) c(zahl(xs[j]), zahl(an("y")[j], yd), if (band) paste0(zahl(an("ymin")[j], yd), " bis ", zahl(an("ymax")[j], yd))))
      f <- fn[as.character(g$PANEL[1])]
      teile <- c(teile, tabelle(paste0(titel, if (nzchar(f)) paste0(", Feld ", f) else "", ": Höhe der Linie an ", length(xs), " Stellen (method = \"", m, "\")"),
        c(paste0("x (", achsname(labs$x), ")"), paste0("Linie bei y (", achsname(labs$y), ")"), if (band) "graues Band von bis"), zeilen))
    }
    paste(teile, collapse = "")
  }

  linien <- function(layer, d, b, labs, fn, titel) {
    g <- class(layer$geom)[1]
    w <- if (g == "GeomVline") paste0("x = ", zahl(unique(d$xintercept)))
      else if (g == "GeomHline") paste0("y = ", zahl(unique(d$yintercept)))
      else paste0("Achsenabschnitt ", zahl(unique(d$intercept)), ", Steigung ", zahl(unique(d$slope)))
    alle <- length(unique(d$PANEL)) == length(fn) && length(fn) > 1
    absatz(titel, ": bei ", paste(w, collapse = "; "), if (alle) ", in allen Feldern" else "", ".")
  }

  zusammen <- function(layer, d, b, labs, fn, titel) {
    fun <- layer$stat_params$fun
    fname <- if (is.null(fun)) "mean_se" else if (identical(fun, mean) || identical(fun, base::mean)) "mean (Mittelwert)" else if (identical(fun, stats::median)) "median (Median)" else if (is.character(fun)) fun else "eigene Funktion"
    band <- all(c("ymin", "ymax") %in% names(d)) && any(!is.na(d$ymin))
    mehrFelder <- length(unique(d$PANEL)) > 1
    zeilen <- lapply(order(as.integer(as.character(d$PANEL)), d$x), function(i) {
      k <- katName(b, d$PANEL[i], "x", d$x[i]); if (mehrFelder) k <- paste0(fn[as.character(d$PANEL[i])], ": ", k)
      c(k, zahl(d$y[i]), if (band) paste0(zahl(d$ymin[i]), " bis ", zahl(d$ymax[i])))
    })
    col <- layer$aes_params$colour
    tabelle(paste0(titel, ", fun = ", fname, if (!is.null(col)) paste0(", Farbe ", farbe(col)) else ""),
      c(achsname(labs$x), paste0("Wert (", achsname(labs$y), ")"), if (band) "Strich von bis"), zeilen)
  }

  linie <- function(layer, d, b, labs, fn, titel) {
    teile <- character()
    for (k in unique(paste(d$PANEL, d$group))) {
      g <- d[paste(d$PANEL, d$group) == k, , drop = FALSE]; g <- g[order(g$x), ]
      if (nrow(g) > 25) g <- g[unique(round(seq(1, nrow(g), length.out = 25))), ]
      zeilen <- lapply(seq_len(nrow(g)), function(j) c(katName(b, g$PANEL[j], "x", g$x[j]), zahl(g$y[j])))
      teile <- c(teile, tabelle(paste0(titel, ": Punkte der Linie"), c(achsname(labs$x), achsname(labs$y)), zeilen))
    }
    paste(teile, collapse = "")
  }

  sonst <- function(layer, d, b, labs, fn, titel) {
    teile <- paste0("Zahl der Elemente: ", zahl(nrow(d), 0))
    for (a in intersect(c("x", "y", "xmin", "xmax", "ymin", "ymax", "xend", "yend"), names(d))) {
      v <- suppressWarnings(as.numeric(d[[a]])); if (all(is.na(v))) next
      teile <- c(teile, paste0(a, " von ", zahl(min(v, na.rm = TRUE), stellenDig(v)), " bis ", zahl(max(v, na.rm = TRUE), stellenDig(v))))
    }
    paste0(absatz(titel, ": Für diese Art von Ebene gibt es keine eigene Tabelle. Wertebereiche:"), liste(teile))
  }

  function(p = ggplot2::last_plot()) {
    if (is.null(p) || !inherits(p, "ggplot")) return(c("", ""))
    tryCatch({
      b <- suppressMessages(suppressWarnings(ggplot2::ggplot_build(p)))
      labs <- beschriftung(p)
      fn <- felder(b); nF <- length(fn)
      coord <- class(p$coordinates)[1]; flip <- coord == "CoordFlip"
      lay <- b$layout$layout
      namen <- lapply(seq_along(p$layers), function(i) ebeneName(p$layers[[i]], b$data[[i]], b))
      # Kopf: Art, Titel, Achsen, Felder, Ausschnitt.
      nom <- unique(vapply(namen, `[`, "", 1)); dat <- unique(vapply(namen, `[`, "", 2))
      art <- if (length(nom) <= 1) nom else paste0(nom[1], " mit ", paste(setdiff(dat, dat[1]), collapse = " und "))
      if (!length(art)) art <- "Grafik ohne Ebenen"
      if (nF > 1) art <- paste0(art, ", in ", nF, " Feldern")
      kopf <- c(
        if (!is.null(labs$title)) paste0("Titel: ", labs$title),
        if (!is.null(labs$subtitle)) paste0("Untertitel: ", labs$subtitle),
        paste0("Waagrechte Achse: ", achsname(if (flip) labs$y else labs$x), if (flip) " (y, mit coord_flip quer gelegt)" else ""),
        paste0("Senkrechte Achse: ", achsname(if (flip) labs$x else labs$y), if (flip) " (x, mit coord_flip quer gelegt)" else ""),
        if (!is.null(labs$fill) && "fill" %in% unlist(lapply(b$data, names)) && !is.null(gruppenName(b, b$data[[1]], labs))) paste0("Füllfarbe: ", labs$fill),
        if (!is.null(labs$caption)) paste0("Bildunterschrift: ", labs$caption)
      )
      if (nF > 1) {
        anordnung <- if (all(lay$COL == 1)) "untereinander" else if (all(lay$ROW == 1)) "nebeneinander" else paste0("in ", max(lay$ROW), " Zeilen und ", max(lay$COL), " Spalten, zeilenweise gelesen")
        kopf <- c(kopf, paste0(nF, " Felder ", anordnung, ": ", paste(fn[order(lay$ROW, lay$COL)], collapse = ", ")))
      }
      lim <- tryCatch(p$coordinates$limits, error = function(e) NULL)
      for (a in c("x", "y")) if (!is.null(lim[[a]])) kopf <- c(kopf, paste0("Ausschnitt (coord_cartesian): ", a, " von ", zahl(lim[[a]][1]), " bis ", zahl(lim[[a]][2]),
        ". Die Kennwerte unten sind aus allen Fällen berechnet, auch aus denen außerhalb des Ausschnitts."))
      if (!length(p$layers)) return(c(art, paste0(liste(kopf), absatz("Die Grafik hat keine Ebene (kein geom_…).")) ))
      ebenen <- vapply(seq_along(p$layers), function(i) {
        layer <- p$layers[[i]]; d <- b$data[[i]]
        titel <- paste0("Ebene ", i, ", ", namen[[i]][3])
        if (is.null(d) || !nrow(d)) return(absatz(titel, ": keine Daten."))
        g <- class(layer$geom)[1]; s <- class(layer$stat)[1]
        tryCatch({
          if (s == "StatSummary") zusammen(layer, d, b, labs, fn, titel)
          else if (s %in% c("StatBin", "StatCount") || g == "GeomCol" || (g %in% c("GeomBar", "GeomRect") && all(c("xmin", "xmax", "ymin", "ymax") %in% names(d)) && s == "StatIdentity")) balken(layer, d, b, labs, fn, titel)
          else if (g == "GeomBoxplot") boxplot(layer, d, b, labs, fn, titel)
          else if (g == "GeomViolin") violine(layer, d, b, labs, fn, titel)
          else if (g == "GeomPoint") punkte(layer, d, b, labs, fn, titel, p, i)
          else if (g == "GeomSmooth") glatt(layer, d, b, labs, fn, titel)
          else if (g %in% c("GeomVline", "GeomHline", "GeomAbline")) linien(layer, d, b, labs, fn, titel)
          else if (g %in% c("GeomLine", "GeomPath", "GeomStep")) linie(layer, d, b, labs, fn, titel)
          else sonst(layer, d, b, labs, fn, titel)
        }, error = function(e) paste0(absatz(titel, ": Die Tabelle ließ sich nicht bilden (", conditionMessage(e), ")."), sonst(layer, d, b, labs, fn, titel)))
      }, "")
      c(art, paste0("<div class=\"lp-grafik\">", liste(kopf), paste(ebenen, collapse = ""), "</div>"))
    }, error = function(e) c("ggplot-Grafik", absatz("Zu dieser Grafik ließ sich keine Tabelle bilden (", conditionMessage(e), ").")))
  }
})
