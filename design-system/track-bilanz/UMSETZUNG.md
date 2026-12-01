# Entwurf „Aurora“: was aus dem Design-System umgesetzt ist

`MASTER.md` ist die unveränderte Ausgabe von ui-ux-pro-max (Stand `8dcc92c`, Anfrage „personal dashboard tracker fitness finance“, Regler Variance 7, Motion 8, Density 7). Diese Datei nennt, was davon in Track. und Bilanz. gilt. Bei Widerspruch gilt diese Datei.

## Übernommen
- Stil Glassmorphism, verbunden mit „Dark Mode (OLED)“ und „Aurora UI“ aus den Einzelsuchen: tiefer Grund, durchscheinende Flächen mit feiner Kante, Licht in Farbe hinter der Seite.
- Palette „Personal Finance Tracker“ als Richtung: Nachtblau, Schiefergrau für Nebentext (`#94A3B8`), Kante `rgba(255,255,255,.08)`, Blau als Vertrauen, Grün als Gewinn. Dazu „Fitness/Gym App“ für Orange und Grün der Bereiche.
- Schrift: Paar „Geometric Modern“, davon nur Outfit für Titel und Zahlen. Eingebettet als Datei in `index.html`, nichts wird nachgeladen.
- UX: Tippflächen ab 44 px, 8 px Abstand, „Bewegung reduzieren“, 1 bis 2 bewegte Dinge je Ansicht, ankommen = ausrollen, Text ab 4,5:1, keine waagerechten Wischgesten über den ganzen Inhalt.
- Diagramme: Linie für Verläufe, Balken für Monate, Fläche unter der Linie mit 20 bis 30 % Deckkraft, Wert als Text neben der Grafik.
- Prüfliste `pro-rules.md` als Schlussprüfung.

## Verworfen
- Seitenmuster „Product Demo + Features“, Hero, CTA, Video: gilt nur für Landingpages.
- Schriftpaar Caveat / Quicksand (Handschrift): unlesbar für Zahlen und Listen.
- Google Fonts per Link: Die Apps laden nichts von fremden Servern.
- GSAP und Flip-Übergänge: keine Abhängigkeiten; die Bewegung läuft mit CSS und der Web Animations API.
- Dauerschleife im Hintergrund (8 bis 12 s): kostet Akku in einer App, die täglich offen ist. Das Licht bewegt sich nur beim Wechsel des Bereichs.
- Hover-Zustände, `cursor:pointer`, Breiten 768 bis 1440 px: Die Apps laufen am iPhone.
- Knöpfe mit 8 px Rundung, weiße Modals, Schatten der Karten aus `MASTER.md`: passen nicht zu Glas auf dunklem Grund.
- Blauer Rahmen am Eingabefeld: früher ausdrücklich abgewählt, die Einfügemarke zeigt den Ort.
- Verlauf Blau nach Violett an Knöpfen (erster Stand des Entwurfs): zu verbreitet; jetzt Blau nach Indigo, die zweite Farbe steckt im Licht.
- Tacho oder Ring für Ziele: Der Fortschritt bleibt eine Linie, mehr Grafik sagt nicht mehr.

## Werte
- Grund dunkel `#04060C`, hell `#EEF1F8`. Fläche dunkel `rgba(150,165,255,.08)`, hell `#FFFFFF`.
- Text `#F4F6FB` / `#0B1220`, Nebentext `#94A3B8` / `#566079`, schwach `#7E89A3` / `#5E6881` (alle ab 4,5:1).
- Akzent `#3B82F6` (Schrift `#7AA7FF`) / `#2563EB` (Schrift `#1D4ED8`); Verlauf der Hauptaktion von `--accent-deep` nach `--accent2` (`#4F46E5`, Blau nach Indigo), weiße Schrift ab 4,5:1.
- Je Bereich zwei Lichter hinter der Seite: Blau mit warmem Orange (`--glut`, Heute, Planer, Übersicht), Lila mit Pink, Orange mit Gelb (hell: Rot), Grün mit Türkis. Linse, „heute“ und das Symbol der leeren Seite tragen nur die erste Farbe.
- Rundungen: Karten 24 px, Kacheln 16 px, Knöpfe, Felder und Chips als Kapsel.
- Bewegung: ankommen `cubic-bezier(.16,1,.3,1)`, Feder `cubic-bezier(.3,1.35,.45,1)`; Auftritt eines Bereichs 0,44 s je Teil mit 36 ms Abstand, Zahl 0,6 s, Linie 0,95 s, Blatt 0,46 s.

## Regeln, falls der Entwurf übernommen wird
Vorlage für die Abschnitte zum Design in `CLAUDE.md` und `BEREICHE.md` (dort erst nach Aarons Ja eintragen).
- Nachtblau trägt, bläuliches Glas gliedert; Blau nur für Aktionen, Grün besser, Rot schlechter. Verläufe tragen nur drei Dinge: die Lichter hinter der Seite, die Hauptaktion, Linien und Balken der Daten.
- Was gewählt ist, leuchtet in der Farbe des Bereichs (Linse der Leiste, „heute“, Strich unter dem gewählten Teil). Steht die große Zahl im Minus, wird das zweite Licht rot.
- Titel, Abschnittstitel und Zahlen in Outfit, Text in der Systemschrift. Zwischen Zahl und Einheit etwas Luft (`word-spacing`).
- Rundungen: Karten 24 px, Kacheln 16 px, Knöpfe, Felder und Chips als Kapsel.
- Tippflächen mindestens 44 × 44 px, wo nötig über `::after`. Text mindestens 4,5:1, auch das schwache Grau (`--mid`).
- Bewegung nur mit Bedeutung und nie bei „Bewegung reduzieren“: Auftritt eines Bereichs über `auftritt()` (Web Animations API, damit beim Neuzeichnen nichts ein zweites Mal einblendet), die große Zahl über `zaehl()` und den Beobachter je Bereich, Dauern und Kurven aus `--aus` und `--feder`.
- Gesten öffnen nur einen zweiten Weg zu etwas, das es auch als Knopf gibt (Monat wechseln, Blatt schließen, Bereich wählen).
- Die Blöcke „Entwurf Aurora“ am Ende des Style-Blocks beim Übernehmen mit den älteren Regeln zusammenführen.

