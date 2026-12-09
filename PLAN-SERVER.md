# Plan Track. → Server

Für Aufgaben, die nicht in eine Sitzung passen. Jede Sitzung, die daran arbeitet, liest diesen Plan zuerst und hält ihn aktuell.

## Ziel
Auf „plan meinen Tag“ liest Claude in einem Chat am iPhone mit einem Abruf alles Nötige aus Track. und macht einen Plan mit Priorität. Der Plan landet als Notizen in Track. (Linie, Widget, Abhaken).

## Entscheidungen
2026-12-09, Befragung mit seinen Antworten:
- **Form**: kleine Dokumente auf dem Server statt einer großen Sicherung (Audit Server A8).
  - `track-heute`: alles für den Tag in einem Dokument, damit es ein einziger kurzer Abruf ist: Pflichten, fällige Notizen, Termine, Lernplan der Lernuhr, letzte Trainings, Körperwerte.
  - Je Bereich ein Verlaufs-Dokument mit allem von Anfang an: Gym (je Einheit eine Zeile), Läufe, Gewicht, Körperwerte pro Tag. Er will Anfang und heute vergleichen können.
  - Die Verläufe werden nur hochgeladen, wenn sie sich geändert haben. Sie bremsen `track-heute` nicht; werden sie zu groß oder zu langsam, eine Lösung suchen (sein Wort).
  - Die volle Sicherung ist ein eigener, späterer Schritt (Server A3, A10).
- **Wann**: beim Schließen der App und beim Wechsel in eine andere App, dazu die Hintergrund-Aktualisierung von iOS. Die kommt nur, wann iOS will.
- **Kalender**: über Track., weil die App ihn schon liest und kein Apple-Passwort auf den Server muss. Das ersetzt die Entscheidung vom 6.12. für CalDAV. CalDAV kommt erst, wenn Claude selbst Termine eintragen soll.
- **Health**: dazu kommen Schlaf und HRV, je Tag ein Wert. Neue Installation, iOS fragt einmal.
- **Finanzen**: bleiben draußen. Das Gewicht kommt mit.
- **Server**: Track. darf hochladen, bevor die tägliche Sicherung der Datenbank steht. Die Dokumente sind Abbilder, Track. schreibt sie neu.
- **Planen**: von Hand auf Zuruf im Chat. Vorerst kein automatischer Morgen-Plan (sein Wort: „erstmal generell manuell“).
- **Kein neues Server-Werkzeug**: Claude liest mit `daten_lesen`. Im Gedächtnis steht eine Anleitung „Tag planen“. Ihm geht es dabei um die Schnelligkeit von Server und Antworten, nicht um den Bauaufwand.
- **Rückweg**: Aufgaben aus Claudes Plan kommen als Notizen mit Deadline heute in Track., Lernaufgaben gleich Uni oder Promotion zugeordnet, mit kleinem Zeichen „von Claude“. So früh wie möglich ohne Fehler, aber erst nach dem Fundament.
- **Laufend**: anpassen und verbessern, vor allem die Anleitung „Tag planen“, nach seinen Rückmeldungen (sein Wort).

## Offen
- [ ] Rückweg im Einzelnen (wartet auf Schritt 2):
  - Name des Dokuments, wohl `track-plan`;
  - Kennungen gegen Doppelte beim erneuten Holen;
  - was passiert, wenn er eine Notiz von Claude ändert oder löscht.

## Schritte
- [ ] 1. Fundament: Web-App und iPhone-App 3.5 legen `track-heute` und die Verläufe ab (`PUT /daten/<name>` mit dem Schlüssel aus dem Schlüsselbund). Fertig, wenn `daten_lesen` „track-heute“ den heutigen Stand vom iPhone zeigt und die Tests stimmen.
- [ ] 2. Anleitung „Tag planen“ im Gedächtnis (`references/`, welche Dokumente, seine Prioritäten aus `me/profile.md`), Probe im Chat am iPhone. Fertig, wenn er einen brauchbaren Plan bekommt.
- [ ] 3. Rückweg: Claude schreibt den Plan auf den Server, Track. holt ihn beim Öffnen als Notizen. Fertig, wenn ein Plan aus dem Chat auf Heute und im Widget steht und sich abhaken lässt.
- [ ] 4. Schlaf und HRV in der iPhone-App (neue Installation). Fertig, wenn `track-heute` sie trägt.

## Nicht Teil der Aufgabe
- Finanzen auf dem Server.
- Automatischer Morgen-Plan und Mitteilungen.
- CalDAV.
- Volle Sicherung auf dem Server.
