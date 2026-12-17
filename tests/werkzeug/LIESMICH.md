# Werkzeuge aus den Sitzungen (keine Tests)

Kopien aus dem Arbeitsordner der Sitzung vom 17.12.2026, damit sie eine neue Sitzung nicht verliert. Die festen Pfade darin zeigen noch auf den alten Arbeitsordner (`/tmp/claude-0/…/scratchpad/…`): vor dem ersten Lauf auf den neuen Arbeitsordner umstellen. Bilder entstehen nur im Arbeitsordner, nie hier.

- `glas-bau.js`: erzeugt den Block „Glas (v303)“ am Ende des `<style>` in `index.html` (Fassung B). Braucht den Stand vor dem Glas als Datei (`git show edbeb85:index.html`), daraus liest er den gemessenen Auslauf. Den Block nie von Hand ändern; danach `node tests/glas.js`.
- `figur-entwurf.js`, `figur-entwurf.json`: neue Muskel-Figur aus einem Guss (Tafel 19; Silhouette aus Punkten der linken Hälfte, gespiegelt und geglättet; Muskeln als Flächen). Noch nicht in der App; nach seiner Wahl in `FIG`, `figSVG` und `.mf` übernehmen. Im Entwurf heißt die Datei noch `fig3`.
- `varianten-bau.js`: baut Kopien der App mit je einer Variante (Schalter S-A/B/C, Verlauf der Übung V-A/B/C, Figur F-A/B/C); Muster für künftige Tafeln.
- `varianten-foto.js <ordner|jetzt> <name> [hell]`: fotografiert jede Kopie im selben Zustand (dreifache echte Schärfe).
- `tafel.py <nr> <kürzel> <titel> <modus> <foto:y0:y1> …`: setzt „Heute“ und A, B, C nebeneinander, Buchstaben groß darüber.
