# Plan: Gesundheit neu (Erholung, Schlaf) und Heute als schnelle Übersicht

Stand 18.12.2026 abends. Sein Auftrag mit Bildschirmvideo aus Bevel: „Das ist stark: eigener Bereich Schlaf und passende Werte, eigener Bereich Erholung und passende Werte usw. Mach das so, aber in unserem Design und Stil. Aus der Übersicht Kalender weg und Finanzen usw., sondern Erholung, Schlaf, Gewicht und Training für schnelle Übersicht, und ein Klick führt zur jeweiligen Karte. Bevel ist Inspo, wir machen es besser.“

## Was von Bevel übernommen wird (und was nicht)
- Übernommen: je Thema eine eigene Seite; oben die Zahl und ein Satz, was sie heißt; darunter jeder Wert als Karte (Wert, über/unter/wie sonst, kleine Kurve mit dem eigenen Normalband); Tipp auf eine Karte öffnet das Blatt des Werts (große Kurve, Normalband, Zeitraum).
- Nicht übernommen: Ringe (sein Geschmack: keine Ringe wie Whoop), Bevels Erholungs-Skala (Track. rechnet seine eigene, v301), Texte von einer KI, Bezahlschranke.
- Besser als Bevel: Der Satz sagt, warum (welche Teile die Erholung tragen) und was daraus folgt (Training heute); alles geht in den Fortschritt und auf den Server; Erholung und Schlaf verweisen aufeinander; alles bleibt auf dem Gerät.

## Aufbau
- **Heute**: Wochenleiste (Kalender) und die Karten Finanzen, Arbeit, Uni, Laufen fallen weg; stattdessen vier Kacheln Erholung, Schlaf, Gewicht, Training. Ein Tipp öffnet die Seite des Bereichs. Bleiben: Leisten des Wochenplans, Hinweise (Sicherung, Rückblick), laufendes Training.
  - Training: Gym-Einheiten und Lauf-Kilometer der Woche. Bis jetzt stand auf Heute nur Laufen (sein Wort 8.12.: „Gym nicht auf Heute“); mit seinem neuen Wort „Training“ beides, auf Wunsch wieder nur Laufen.
- **Gesundheit**: Unterseiten Erholung · Schlaf · Gewicht · Alter (bisher Alter · Schlaf · Gewicht; die Erholung stand oben auf Schlaf).
  - Erholung: Zahl und Stufe, Satz „warum“; Karten: Erholung (Verlauf), HRV, Ruhepuls der Nacht, Atemfrequenz, Sauerstoff, Temperatur.
  - Schlaf: Dauer, Zeitspanne, Schlafbilanz; Schlafphasen; Karten: Schlafdauer, Schlafbilanz, Tiefschlaf, REM, Einschlafen, Aufwachen, Wachphasen, Rhythmus.
- **Blatt eines Werts**: die bestehenden Blätter (Nacht-Werte `ngsheet`, Schlaf im Einzelnen) bekommen das Normalband und den Zeitraum 30 T · 3 M · 6 M · 1 J.

## Scheiben
1. Heute: vier Kacheln, Tipp führt zur Seite. Drei Varianten zur Wahl. Fertig, wenn: Test zeigt die vier Kacheln mit Werten aus Beispieldaten, Tipp öffnet die richtige Seite, ohne Daten fehlt die Kachel.
2. Gesundheit → Erholung als eigene Seite mit Werte-Karten. Drei Varianten der Karte zur Wahl.
3. Gesundheit → Schlaf neu mit Werte-Karten.
4. Blätter der Werte mit Normalband und Zeitraum.
5. Server und Fortschritt nachziehen, Einstellungen → Heute (Reihenfolge der Kacheln).

## Offen
- Seine Wahl der Varianten. Cardio (`PLAN-CARDIO.md`, Scheiben 3 und 5) wartet so lange.
