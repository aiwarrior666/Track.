# Werkzeuge aus den Sitzungen (keine Tests)

Kopien aus dem Arbeitsordner der Sitzung vom 17.12.2026, damit sie eine neue Sitzung nicht verliert. Die festen Pfade darin zeigen noch auf den alten Arbeitsordner (`/tmp/claude-0/…/scratchpad/…`): vor dem ersten Lauf auf den neuen Arbeitsordner umstellen. Bilder entstehen nur im Arbeitsordner, nie hier.

- `glas-bau.js`: erzeugt den Block „Glas (v303)“ am Ende des `<style>` in `index.html` (Fassung B). Braucht den Stand vor dem Glas als Datei (`git show edbeb85:index.html`), daraus liest er den gemessenen Auslauf. Den Block nie von Hand ändern; danach `node tests/glas.js`.
- `figur-entwurf.js`, `figur-entwurf.json`: Entwurf einer neuen Muskel-Figur aus einem Guss (Tafel 19). **Verworfen** (sein Wort 17.12.: „fand heute am besten“): Die Figur der App bleibt; nur zum Nachschlagen.
- `varianten-bau.js`: baut Kopien der App mit je einer Variante (Schalter S-A/B/C, Verlauf der Übung V-A/B/C, Figur F-A/B/C); Muster für künftige Tafeln. Entschieden und gebaut sind Schalter A und Verlauf C; die Ersetzungen darin passen deshalb nicht mehr auf den heutigen Stand der App.
- `varianten-foto.js <ordner|jetzt> <name> [hell]`: fotografiert jede Kopie im selben Zustand (dreifache echte Schärfe).
- `tafel.py <nr> <kürzel> <titel> <modus> <foto:y0:y1> …`: setzt „Heute“ und A, B, C nebeneinander, Buchstaben groß darüber.
- `schalter-foto.js <ordner|jetzt> <name> [hell]`, `schalter-tafel.py <modus>`: jeder Schalter (`.seg2`) in jedem Bereich und Blatt als Streifen, daraus Tafel 20.
- `design-bestand.js` (`[hell] > datei.json`): Bestand des Designs je Art von Teil (Rundung, Fläche, Kante, Milchglas, Schrift mit Häufigkeit, Knopfhöhe). `design-mass.js` (`[hell] [320]`): Tippflächen, Seitenrand, Luft zwischen Blöcken, Innenabstand, Zeilenhöhe. `design-muster.js <ordner> [hell]`: je Art von Teil ein Foto aus der App und `muster.json` mit den Werten. Grundlage für `DESIGN.md`; laufen vom Repo aus, ändern nichts.
