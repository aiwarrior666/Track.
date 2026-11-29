# Bilanz. (Nebenprojekt, gehört nicht zu Track.)

Finanzübersicht für den Bruder des Nutzers: Zahnarzt mit eigener Praxis, Immobilien nebenbei, mehrere Konten und Depots. Er mag es einfach, übersichtlich und unkompliziert; alles wird von Hand eingetragen. Nur in diesem Repository gebaut, damit Design und Vorlieben von Track. bekannt sind. Im Obsidian-Gedächtnis nur als Zeile unter „Nebenprojekte“ in `projects/_index.md`, kein eigener Projektordner (sein Wunsch, 29.11.2026). Soll in ein eigenes, öffentliches Repo umziehen (er legt es an); danach `bilanz/` hier löschen.

## Aufbau
- Eine Datei `index.html` (HTML, CSS, JS ohne Build), dazu `sw.js` (Cache `bilanz-vN`, offline), `manifest.webmanifest`, `icon-*.png` (dasselbe Zeichen wie Track., erzeugt mit `node bilanz/symbol.js`).
- Eigener Speicher: `localStorage` unter `bilanz.v1` (nie `takt.*` anfassen; gleiche Adresse wie Track., anderer Schlüssel). Sicherung als JSON mit `app: 'bilanz'`.
- Design wie Track. (CLAUDE.md, „Design-Regeln“): schwarz, neutrales Grau, Glas-Leiste, Blätter aus Glas, ein Hauptknopf, Licht in der Farbe des Bereichs.
- Sein Wunsch (29.11., Sprachnachricht über den Nutzer): „große Gesamtübersicht Vermögen und Cashflow“; Vermögen aus Immobilien, Praxis, ETF/Depots, Konten, gegen die Kredite; Cashflow nur Einnahmen aus vermieteten Objekten und der Praxis gegen Zinsen und Tilgung. Keine Lebenshaltungskosten, keine kleinen Ausgaben (Handy, Lebensmittel): nicht wieder einbauen.
- Vier Bereiche: Übersicht (Nettovermögen mit Eigenkapitalquote und Verlauf, Vermögen und Kredite, je Art mit Kredite und Eigenkapital, Cashflow des Monats, schuldenfrei), Cashflow (Monat: Einnahmen, Zinsen, Tilgung; je Objekt Miete − Zinsen − Tilgung; Einnahmen; Kreditraten; Jahr als Balken mit Summen; künftige Monate „geplant“), Vermögen (Positionen je Art mit Ständen; Eigenkapital an Immobilie und Praxis), Kredite (Restschuld heute, aus letztem Stand geschätzt; Zinsen und Tilgung im Monat; getilgt in %; schuldenfrei und Zinsen bis dahin).
- Plus oben rechts legt in Cashflow, Vermögen und Kredite neu an; auf der Übersicht steht dort das Zahnrad.
- Einstellungen wie in iOS (Version 3, Wunsch 29.11.: „viele Einstellungsmöglichkeiten, dass er sich so bauen kann, wie er will“): erste Seite Sicherung, dann Darstellung (Erscheinungsbild Automatisch/Hell/Dunkel, Akzentfarbe, Licht, Cent, Beträge verbergen), Bereiche (Cashflow, Vermögen, Kredite an/aus, Start), Übersicht (Teile an/aus, Zeitraum des Verlaufs), Cashflow (Tilgung abziehen, je Objekt, Jahr), Kredite (Restschuld schätzen, Sortierung). Zustand in `D.e` (`E_STD`, `E_WAHL`, `normE`), angewandt von `anwenden()`; kommt mit der Sicherung auf ein neues Gerät.
- Sicherung (Wunsch: „am besten in Cloud … sobald was geändert wurde, damit er nie Daten verliert“): Eine Web-App vom Home-Bildschirm darf auf dem iPhone nicht von selbst in iCloud schreiben, nur über das Teilen-Menü mit einem Tipp. Deshalb: nach jeder Änderung der Hinweis „Gespeichert · In iCloud sichern“ und auf der Übersicht „nicht gesichert“, bis er sichert (Erinnern: nach jeder Änderung, täglich, wöchentlich, aus; `gAm`, `sAm`, `offen`); dazu bei jeder Änderung eine Kopie auf dem Gerät (`bilanz.versionen`, 30, innerhalb von 10 Minuten zusammengefasst, Wiederherstellen in Einstellungen → Sicherung; bleiben bei „Alle Daten löschen“) und `navigator.storage.persist()`. Ganz ohne Tipp ginge es nur mit einer eigenen iPhone-App (wie Track. über AltStore) oder einem Server: nicht gebaut.

## Datenmodell (`bilanz.v1`)
- `posten`: wiederkehrende Einnahme `{ kat (Mieten, Praxis, Sonstiges, eigene), name, rh (1, 3, 12 Monate), ab, bis, obj, hist [{ ab, b }] }`. Neuer Betrag gilt ab dem gezeigten Monat, frühere Monate bleiben.
- `buch`: einmalige Einnahme `{ kat, name, b, d, obj }`. Geld in Cent, Tage `JJJJ-MM-TT`.
- `werte`: `{ name, typ (Immobilie, Praxis, Depot, Konto, Sonstiges), st [{ d, v }] }`.
- `kredite`: `{ name, rate, zins (% im Jahr), summe?, obj?, st [{ d, v }] }`. Restschuld an einem Tag: letzter Stand davor, je voller Monat Zinsen dazu und Rate ab (`kAm`). Rate zählt im Cashflow ab dem Monat des ersten Stands.
- `obj`: Kennung einer Immobilie oder der Praxis (`OBJ_TYPEN`); wird die Position gelöscht oder zu einer anderen Art, fällt die Zuordnung weg. Ausgaben aus Version 1 (`art: 'aus'`) verwirft `norm()`.
- Verlauf und Vergleich „seit Ende Vormonat“ beginnen erst, wenn alle Positionen (des Bereichs) einen Stand haben (`ersterStand`), sonst gäbe es falsche Knicke.

## Testen und Veröffentlichen
- `node bilanz/test.js`: Ablauf mit fester Uhr (15.11.2026) und nachgerechneten Werten, 320 px, Sicherung, Rückgängig.
- Bei jeder Änderung an `index.html`: `VERSION` im Script (zeigt Einstellungen unten) und den Cache-Namen in `sw.js` gemeinsam hochzählen.
- Liegt mit auf `main` und damit unter der Pages-Adresse des Repositorys im Unterordner `/bilanz/`. Auf dem iPhone: Adresse in Safari öffnen → Teilen → „Zum Home-Bildschirm“.

## Stand
- Version 3 (29.11.2026): Einstellungen und Sicherung. Version 2: nach seiner Sprachnachricht umgebaut (Version 1 hatte Haushaltsbuch mit Ausgaben). Offen: seine Rückmeldung am Gerät; Pages-Adresse antwortet „Site not found“ (Einstellung bei GitHub prüfen). Ideen nur auf Zuruf: laufende Kosten je Objekt (Hausgeld, Instandhaltung), Erinnerung am Monatsende „Stände eintragen“.
