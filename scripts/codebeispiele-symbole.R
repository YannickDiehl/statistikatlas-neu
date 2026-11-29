# Symbole eines Code-Bruchstücks (eine oder mehrere vollständige R-Aufrufe ohne Datensatz), die als Variablennamen
# gemeint sind. Wird von codebeispiele-pruefen.R eingebunden und in src/lib/codebeispiele.test.ts direkt getestet.
# fragment_symbole(code) liefert list(ok, grund, symbole, erzeugt):
#   symbole = bloße Namen (kein Funktionsname, kein Argumentname, kein $-Feld, kein pkg::name), die weder Funktion
#             noch bekannte Konstante sind; erzeugt = im Bruchstück selbst angelegte Namen (x <- …, mutate(x = …), function(x)).
# Nichts davon liest Daten; nur Namen.

.frag_konstanten <- c("T", "F", "pi", "letters", "LETTERS", "month.name", "month.abb", ".", ".x", ".y", ".data", ".env", "n", "everything")
.frag_erzeuger <- c("mutate", "transmute", "summarise", "summarize", "reframe", "rename", "count", "tally", "add_count",
                    "group_by", "tibble", "data.frame", "across", "list", "c", "case_when", "if_else", "pivot_longer", "pivot_wider",
                    "arrange", "distinct", "bind_rows", "setNames", "transmute", "rowwise", "ungroup", "nest_by", "compute_index")
.frag_ignoriert <- c("library", "require", "requireNamespace", "install.packages", "set.seed", "setwd", "options")

fragment_symbole <- function(code) {
  if (grepl("…", code, fixed = TRUE) || grepl("...", code, fixed = TRUE)) return(list(ok = FALSE, grund = "Platzhalter", symbole = character(), erzeugt = character()))
  ex <- tryCatch(parse(text = code, keep.source = FALSE), error = function(e) NULL)
  if (is.null(ex)) return(list(ok = FALSE, grund = "parse", symbole = character(), erzeugt = character()))
  if (!length(ex) || !any(vapply(ex, is.call, logical(1)))) return(list(ok = FALSE, grund = "kein Aufruf", symbole = character(), erzeugt = character()))
  syms <- character(); erz <- character()
  leer <- function(a) identical(a, quote(expr = ))
  walk <- function(e) {
    if (is.symbol(e)) { s <- as.character(e); if (nzchar(s)) syms <<- c(syms, s); return(invisible()) }
    if (!is.call(e)) return(invisible())
    f <- e[[1]]
    fname <- if (is.symbol(f)) as.character(f) else NULL
    if (!is.null(fname)) {
      if (fname %in% .frag_ignoriert) return(invisible())
      if (fname %in% c("::", ":::")) return(invisible())
      if (fname %in% c("$", "@")) { walk(e[[2]]); return(invisible()) }
      if (fname %in% c("<-", "<<-", "=") && length(e) == 3) {
        if (is.symbol(e[[2]])) erz <<- c(erz, as.character(e[[2]])) else walk(e[[2]])
        walk(e[[3]]); return(invisible())
      }
      if (fname == "function") {
        erz <<- c(erz, names(e[[2]])); walk(e[[3]]); return(invisible())
      }
    } else if (is.call(f) && is.symbol(f[[1]]) && as.character(f[[1]]) %in% c("::", ":::")) {
      fname <- as.character(f[[3]])
    } else walk(f)
    nms <- names(e)
    for (i in seq_along(e)[-1]) {
      a <- e[[i]]
      if (leer(a)) next
      if (!is.null(nms) && nzchar(nms[i]) && !is.null(fname) && fname %in% .frag_erzeuger) erz <<- c(erz, nms[i])
      walk(a)
    }
    invisible()
  }
  for (e in ex) walk(e)
  # bekannt = Funktion in einem geladenen Paket oder Konstante (ohne globalenv, dort liegen Hilfsobjekte des Läufers)
  basis <- parent.env(globalenv())
  bekannt <- function(s) s %in% .frag_konstanten || exists(s, envir = basis, mode = "function")
  syms <- unique(syms); syms <- syms[!vapply(syms, bekannt, logical(1))]
  list(ok = TRUE, grund = "", symbole = syms, erzeugt = unique(erz))
}
