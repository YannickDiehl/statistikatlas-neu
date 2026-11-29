# Führt Code-Beispiele des Lernpfads gegen den echten ALLBUS aus (aufgerufen von scripts/codebeispiele-pruefen.mjs).
# Aufruf: Rscript codebeispiele-pruefen.R <eingabe.json> <ausgabe.json>
#   eingabe: [{ "id": "...", "code": "...", "modus": "einzeln" | "skript" }]
#   ausgabe: [{ "id", "status": "ok"|"fehler", "fehler": [{ "meldung", "ausdruck", "zeile" }], "warnungen": [...], "sekunden" }]
# Jedes Beispiel läuft in einer frischen Umgebung, in der nur allbus liegt (Kontext: library(tidyverse);
# library(mariposa); allbus <- read_spss(<ALLBUS>)). read_spss(...) im Beispiel liefert die frisch eingelesene Kopie.
# Ausgaben werden verworfen; nur Meldungen (keine Mikrodaten) gehen in die Ausgabedatei.

Sys.setenv(LANGUAGE = "en")
options(
  warn = 1, cli.num_colors = 1, crayon.enabled = FALSE, width = 120,
  browser = function(...) invisible(NULL), viewer = function(...) invisible(NULL),
  device = function(...) pdf(NULL)
)
pdf(NULL)

suppressMessages({
  library(tidyverse)
  library(mariposa)
  library(jsonlite)
})

argumente <- commandArgs(TRUE)
eingabe <- normalizePath(argumente[1], mustWork = TRUE)
ausgabe <- file.path(normalizePath(dirname(argumente[2]), mustWork = TRUE), basename(argumente[2]))
pfad <- Sys.getenv(
  "ALLBUS_SAV",
  "/Users/yannickdiehl/Documents/Universität Marburg/Lehre/Methoden Ib B.A./Methoden1bSeminarMontag/ZA8831_v1-3-0.sav"
)
if (!file.exists(pfad)) stop("ALLBUS-Datei nicht gefunden: ", pfad, " (ALLBUS_SAV setzen)")
.allbus_frisch <- read_spss(pfad)

# In RStudio öffnen diese ein Fenster bzw. installieren etwas; hier nichts davon.
View <- function(...) invisible(NULL)
install.packages <- function(...) invisible(NULL)

# Bruchstücke (modus "fragment"): nur Namen prüfen, nichts ausführen
# (Ordner kommt per SYMBOLE_R, weil --file= Leerzeichen im Pfad verschlüsselt)
source(Sys.getenv("SYMBOLE_R"), encoding = "UTF-8")
.allbus_namen <- names(.allbus_frisch)

beispiele <- fromJSON(eingabe, simplifyVector = FALSE)
arbeitsordner <- file.path(tempdir(), "codebeispiele")
dir.create(arbeitsordner, showWarnings = FALSE)
setwd(arbeitsordner)

einzeilig <- function(x) {
  x <- gsub("\033\\[[0-9;]*m", "", paste(x, collapse = " "))
  x <- gsub("[[:space:]]+", " ", x)
  trimws(substr(x, 1, 400))
}

ergebnisse <- vector("list", length(beispiele))
for (i in seq_along(beispiele)) {
  b <- beispiele[[i]]
  code <- b$code
  if (identical(b$modus, "fragment")) {
    fs <- fragment_symbole(code)
    unb <- setdiff(fs$symbole, c(.allbus_namen, fs$erzeugt))
    # Beinahe-Treffer: derselbe Name in anderer Groß-/Kleinschreibung oder höchstens 2 Zeichen von einem echten Namen entfernt
    # (Kursplan Schritt 12: absichtlich falsche Beispiele wie `Allbus` oder `Pi08` erkennen; der Läufer wertet das nur an Absichts-Stellen).
    echte <- c(.allbus_namen, "allbus")
    beinahe <- vapply(unb, function(n) any(tolower(n) == tolower(echte)) || any(adist(n, echte) <= 2), logical(1))
    ergebnisse[[i]] <- list(id = b$id, status = "ok", fragment = fs$ok, grund = fs$grund, symbole = as.list(fs$symbole), erzeugt = as.list(fs$erzeugt),
                            unbekannt = as.list(unb), beinahe = as.list(unname(beinahe)), fehler = list(), warnungen = list(), sekunden = 0)
    next
  }
  # read_spss(...) (auch mit file.choose()) liefert den frisch eingelesenen Datensatz
  code <- gsub("read_spss\\((?:[^()]|\\([^()]*\\))*\\)", ".allbus_frisch", code, perl = TRUE)
  assign("allbus", .allbus_frisch, envir = globalenv())
  umgebung <- new.env(parent = globalenv())
  fehler <- list()
  warnungen <- character(0)
  start <- Sys.time()
  ausdruecke <- tryCatch(parse(text = code, keep.source = TRUE), error = function(e) e)
  if (inherits(ausdruecke, "error")) {
    fehler[[1]] <- list(meldung = einzeilig(conditionMessage(ausdruecke)), ausdruck = "", zeile = NA)
  } else {
    quellen <- attr(ausdruecke, "srcref")
    for (j in seq_along(ausdruecke)) {
      e <- ausdruecke[[j]]
      zeile <- if (!is.null(quellen)) quellen[[j]][1] else NA
      text <- if (!is.null(quellen)) paste(as.character(quellen[[j]]), collapse = "\n") else deparse(e)[1]
      setTimeLimit(elapsed = 180, transient = TRUE)
      f <- tryCatch({
        withCallingHandlers({
          invisible(capture.output({
            w <- withVisible(eval(e, envir = umgebung))
            if (w$visible) print(w$value)
          }))
          NULL
        },
        warning = function(w) {
          warnungen <<- c(warnungen, einzeilig(conditionMessage(w)))
          invokeRestart("muffleWarning")
        },
        message = function(m) invokeRestart("muffleMessage"))
      }, error = function(err) err)
      setTimeLimit(elapsed = Inf)
      while (dev.cur() > 1) dev.off()
      pdf(NULL)
      if (!is.null(f)) {
        fehler[[length(fehler) + 1]] <- list(meldung = einzeilig(conditionMessage(f)), ausdruck = substr(text, 1, 300), zeile = zeile)
        if (!identical(b$modus, "skript")) break
      }
    }
  }
  ergebnisse[[i]] <- list(
    id = b$id,
    status = if (length(fehler)) "fehler" else "ok",
    fehler = fehler,
    warnungen = unique(warnungen),
    sekunden = round(as.numeric(difftime(Sys.time(), start, units = "secs")), 1)
  )
  cat(sprintf("  R %3d/%d %-6s %5.1fs  %s\n", i, length(beispiele), ergebnisse[[i]]$status, ergebnisse[[i]]$sekunden, b$id), file = stderr())
}

writeLines(toJSON(ergebnisse, auto_unbox = TRUE, null = "null", na = "null", pretty = TRUE), ausgabe, useBytes = TRUE)
