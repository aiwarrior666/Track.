# Track. – Prüfliste für jeden Review

Gilt für jeden Review: den eigenen nach dem Bauen, `/code-review` und den frischen Prüf-Agenten. Punkt für Punkt gegen den Diff und die Funktionen, die er berührt, abhaken. Entstanden aus den Funden vom 4.12. (v214 bis v216), die ein Review direkt nach dem Bauen übersehen hatte.

## Datum und Zeiträume
- Monatsgrenzen: 1. und letzter Tag, Monate mit 28, 29, 30 und 31 Tagen. Zählt eine Eintragung am 1. oder am 31. in genau dem Zeitraum, in den sie gehört?
- Fenster über Tage (30 Tage, Woche): Wo liegt der erste Tag? Fällt am Monatsende ein Tag zwischen zwei Fenster?
- Laufender Monat und laufendes Jahr: Zählen Daten des Vormonats mit, obwohl im Zeitraum nichts eingetragen ist? Steht ein Prozent oder Wert an einem Zeitraum ohne eigene Eintragung?
- Jahreswechsel und Januar (Vorjahr, Vormonat im anderen Jahr), Februar im Schaltjahr.
- Datum nur als `YYYY-MM-DD` in Ortszeit über `keyOf`, `parseKey`, `addDays`; kein `toISOString` (UTC verschiebt den Tag).

## Zahlen und Text
- Passt die Beschriftung zur Zahl (Schnitt mit „Ø“, bester Satz ohne)? Gleiche Größe überall gleich benannt?
- Gesamtwerte: Vergleichen alle Teile denselben Zeitraum? Gehen nur Teile ein, die im Zeitraum Daten haben?
- Leere Fälle: keine Eintragung, eine einzige, nur Dropsatz, nur ohne Gewicht. Kein „0,0“, kein „NaN“, kein „–“ dort, wo ein Wert sein müsste.
- Geld in Cent, Prozent aus Cent; Rundung erst in der Anzeige.

## Daten
- Neues Feld: in der passenden `norm…`-Funktion, sonst geht es beim Laden verloren. Alte Sicherungen laden weiter.
- Geändert nur über die `…doc.patch()`-Wege; Gelöschtes bleibt als `null`.

## Nach einer Änderung an einer Rechnung
- Alle Aufrufer der geänderten Funktion gesucht und geprüft? Kommentare und Erklärtexte („i“) nachgezogen?
- Test für den Grenzfall, den die Änderung betrifft; bei Rechnungen mit Datum `node tests/grenzen.js [reihe]`.
- Doppelte Rechnung (dieselbe Größe an zwei Stellen verschieden gerechnet)?

## Vorgaben aus CLAUDE.md
- `esc()` für Nutzertexte und Kennungen, auch in `data-…`.
- Blätter über `openDlg()`/`closeDlg()`, Fokus mit `fokus()`; Farben nur über Variablen; hell, dunkel, 320 px.
- Version: `sw.js`, `<span class="ver">`, Überschrift von `CLAUDE.md`, und die Nummer auf `main` vorher angesehen.
