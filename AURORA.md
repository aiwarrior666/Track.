# Entwurf „Aurora“: Werte und Regeln

Gilt für Track. und Bilanz., solange der Entwurf nur auf dem Zweig `claude/nice-thompson-cqtng9` liegt. Die Design-Regeln in `CLAUDE.md` und `BEREICHE.md` beschreiben noch das alte Aussehen.

## Grundzüge
- Tiefer nachtblauer Grund, durchscheinende Flächen mit feiner Kante, Licht in Farbe hinter der Seite.
- Schiefergrau für Nebentext, Blau für Aktionen, Grün für besser, Rot für schlechter.
- Titel und Zahlen in Outfit, eingebettet als Datei in `index.html`; nichts wird nachgeladen.
- Tippflächen ab 44 px, 8 px Abstand, Text ab 4,5:1, höchstens ein bis zwei bewegte Dinge je Ansicht.
- Diagramme: Linie für Verläufe, Balken für Monate, Fläche unter der Linie mit 20 bis 30 % Deckkraft, Wert als Text neben der Grafik.

## Bewusst nicht
- Schriften per Link von fremden Servern, GSAP oder andere Abhängigkeiten: Die Bewegung läuft mit CSS und der Web Animations API.
- Dauerschleife im Hintergrund: kostet Akku in einer App, die täglich offen ist. Das Licht bewegt sich nur beim Wechsel des Bereichs.
- Hover-Zustände und breite Layouts: Die Apps laufen am iPhone.
- Blauer Rahmen am Eingabefeld: früher ausdrücklich abgewählt, die Einfügemarke zeigt den Ort.
- Verlauf Blau nach Violett an Knöpfen: zu verbreitet; jetzt Blau nach Indigo, die zweite Farbe steckt im Licht.
- Tacho oder Ring für Ziele: Der Fortschritt bleibt eine Linie, mehr Grafik sagt nicht mehr.
- Aufsteigen der Teile beim Scrollen (Bilanz): nachgemessen kaum sichtbar, wieder entfernt.

## Werte
- Grund dunkel `#04060C`, hell `#EEF1F8`. Fläche dunkel `rgba(150,165,255,.08)`, hell `#FFFFFF`.
- Text `#F4F6FB` / `#0B1220`, Nebentext `#94A3B8` / `#566079`, schwach `#7E89A3` / `#5E6881` (alle ab 4,5:1).
- Akzent `#3B82F6` (Schrift `#7AA7FF`) / `#2563EB` (Schrift `#1D4ED8`); Verlauf der Hauptaktion von `--accent-deep` nach `--accent2` (`#4F46E5`, Blau nach Indigo), weiße Schrift ab 4,5:1.
- Je Bereich zwei Lichter hinter der Seite: Blau mit warmem Orange (`--glut`, Heute, Planer, Übersicht), Lila mit Pink, Orange mit Gelb (hell: Rot), Grün mit Türkis. Linse, „heute“ und das Symbol der leeren Seite tragen nur die erste Farbe.
- Rundungen: Karten 24 px, Kacheln 16 px, Knöpfe, Felder und Chips als Kapsel.
- Bewegung: ankommen `cubic-bezier(.16,1,.3,1)`, Feder `cubic-bezier(.3,1.35,.45,1)`; Auftritt eines Bereichs 0,44 s je Teil mit 36 ms Abstand, Zahl 0,6 s, Linie 0,95 s, Blatt 0,46 s.

## Regeln, falls der Entwurf übernommen wird
Vorlage für die Abschnitte zum Design in `CLAUDE.md` und `BEREICHE.md` (dort erst nach Aarons Ja eintragen; diese Datei danach löschen).
- Nachtblau trägt, bläuliches Glas gliedert; Blau nur für Aktionen, Grün besser, Rot schlechter. Verläufe tragen nur drei Dinge: die Lichter hinter der Seite, die Hauptaktion, Linien und Balken der Daten.
- Was gewählt ist, leuchtet in der Farbe des Bereichs (Linse der Leiste, „heute“, Strich unter dem gewählten Teil). Steht die große Zahl im Minus, wird das zweite Licht rot.
- Titel, Abschnittstitel und Zahlen in Outfit, Text in der Systemschrift. Zwischen Zahl und Einheit etwas Luft (`word-spacing`).
- Tippflächen mindestens 44 × 44 px, wo nötig über `::after`. Text mindestens 4,5:1, auch das schwache Grau (`--mid`).
- Bewegung nur mit Bedeutung und nie bei „Bewegung reduzieren“: Auftritt eines Bereichs über `auftritt()` (Web Animations API, damit beim Neuzeichnen nichts ein zweites Mal einblendet), die große Zahl über `zaehl()` und den Beobachter je Bereich, Dauern und Kurven aus `--aus` und `--feder`.
- Gesten öffnen nur einen zweiten Weg zu etwas, das es auch als Knopf gibt (Monat wechseln, Blatt schließen, Bereich wählen).
- Die Blöcke „Entwurf Aurora“ am Ende des Style-Blocks beim Übernehmen mit den älteren Regeln zusammenführen.
