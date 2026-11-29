# Bilanz. (Nebenprojekt, gehört nicht zu Track.)

Finanzübersicht für den Bruder des Nutzers: Zahnarzt mit eigener Praxis, Immobilien nebenbei, mehrere Konten und Depots. Er mag es einfach, übersichtlich und unkompliziert; alles wird von Hand eingetragen. Nur in diesem Repository gebaut, damit Design und Vorlieben von Track. bekannt sind. Nicht ins Obsidian-Gedächtnis übernehmen (Wunsch des Nutzers, 29.11.2026).

## Aufbau
- Eine Datei `index.html` (HTML, CSS, JS ohne Build), dazu `sw.js` (Cache `bilanz-vN`, offline), `manifest.webmanifest`, `icon-*.png` (erzeugt mit `node bilanz/symbol.js`).
- Eigener Speicher: `localStorage` unter `bilanz.v1` (nie `takt.*` anfassen; gleiche Adresse wie Track., anderer Schlüssel). Sicherung als JSON mit `app: 'bilanz'`.
- Design wie Track. (CLAUDE.md, „Design-Regeln“): schwarz, neutrales Grau, Glas-Leiste, Blätter aus Glas, ein Hauptknopf, Licht in der Farbe des Bereichs.
- Vier Bereiche: Übersicht (Nettovermögen mit Verlauf, Vermögen/Schulden, Übrig im Monat, Sparquote Schnitt 6 Monate, Rücklage in Monaten, schuldenfrei), Cashflow (Monat mit Einnahmen nach Quelle, Fixkosten und Raten eingeklappt, variable Ausgaben nach Kategorie, Buchungen, Jahr als Balken; künftige Monate „geplant“), Vermögen (Positionen je Art mit Ständen; Immobilie zeigt Eigenkapital, wenn ein Kredit zugeordnet ist), Kredite (Restschuld heute geschätzt aus letztem Stand, Zinsen/Tilgung im Monat, getilgt in %, schuldenfrei und Zinsen bis dahin).

## Datenmodell (`bilanz.v1`)
- `posten`: wiederkehrend `{ art 'ein'|'aus', kat, name, rh (1, 3, 6, 12 Monate), ab, bis, hist [{ ab, b }] }`. Neuer Betrag gilt ab dem gezeigten Monat, frühere Monate bleiben (Gehaltserhöhung ändert nicht die Vergangenheit).
- `buch`: einmalig `{ art, kat, name, b, d }`. Geld in Cent, Tage `JJJJ-MM-TT`.
- `werte`: `{ name, typ (Konto, Depot, Immobilie, Praxis, Krypto, Sonstiges), st [{ d, v }] }`. Rücklage zählt nur `Konto`.
- `kredite`: `{ name, rate, zins (% im Jahr), summe?, obj? (Kennung einer Immobilie), st [{ d, v }] }`. Restschuld an einem Tag: letzter Stand davor, je voller Monat Zinsen dazu und Rate ab (`kAm`). Rate zählt im Cashflow ab dem Monat des ersten Stands.
- Verlauf und Vergleich „seit Ende Vormonat“ beginnen erst, wenn alle Positionen (des Bereichs) einen Stand haben (`ersterStand`), sonst gäbe es falsche Knicke.

## Testen und Veröffentlichen
- `node bilanz/test.js`: Ablauf mit fester Uhr (15.11.2026) und nachgerechneten Werten, 320 px, Sicherung, Rückgängig.
- Bei jeder Änderung an `index.html`: `VERSION` im Script und den Cache-Namen in `sw.js` gemeinsam hochzählen.
- Liegt mit auf `main` und damit unter der Pages-Adresse des Repositorys im Unterordner `/bilanz/`. Auf dem iPhone: Adresse in Safari öffnen → Teilen → „Zum Home-Bildschirm“.

## Stand
- Version 1 (29.11.2026). Offen: Rückmeldung des Bruders; Ideen nur auf Zuruf: Cashflow je Immobilie (Miete − Rate − Hausgeld), Erinnerung am Monatsende „Stände eintragen“, Steuerrücklage als Anteil der Praxis-Entnahme.
