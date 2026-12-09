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

2026-12-09, Bau (v240, iPhone-App 3.5; sein Wort „alles bauen, was geht“, Einzelheiten meine Entscheidung):
- **Dokumente**: `track-heute` (Pflichten, offene Notizen mit Deadline und Zuordnung, Termine der nächsten 7 Tage, Lernuhr mit Text, Gym mit nächster Einheit, Laufen, Körper der letzten 7 Tage mit Gewicht, VO2max), `track-gym` (je Einheit eine Zeile, Sätze „kg×Wdh“), `track-laeufe` (je Lauf eine Zeile), `track-koerper` (je Tag Gewicht, Schlaf h, HRV ms, Ruhepuls, VO2max; Gewicht und Körperwerte in einem Dokument, ein Abruf weniger). Verläufe ohne Uhrzeit, damit gleicher Inhalt gleicher Text ist; die Hülle lädt nur hoch, wenn sich die Prüfsumme geändert hat.
- **Hochladen**: Die Web-App schickt die Texte auf `TrackHuelle.hochladen()` (beim Verlassen), die Hülle legt sie ab und lädt hoch (`ios/App/Hochladen.swift`). Die Hintergrund-Aktualisierung trägt nur Schlaf, HRV und Ruhepuls in `track-heute` nach (ohne Web-App; der Rest bleibt vom letzten Verlassen) und lädt Offenes hoch.
- **Rückweg**: `track-plan` = `{ tag, aufgaben: [{ id, text, k, zeit }] }`, geholt bei jedem Öffnen wie `lernuhr-heute`. Notiz-Kennung `cl` + id, Merker `N.cl` mit Text (solange die Notiz steht, sonst 30 Tage) gegen Doppelte. Seine Hand geht vor: abgehakt oder gelöscht kommt dieselbe Aufgabe (id und Text) nicht wieder, eine neue unter alter id schon; geändert (Text, Deadline, Zuordnung) rührt kein Plan mehr an. Unberührte übernehmen Änderungen eines neuen Plans; fehlen sie darin, verschwinden sie (neuer Plan ersetzt den alten; Claude übernimmt Offenes mit derselben id). Plan für einen vergangenen Tag wird ignoriert. Zeichen: kleiner Funke vor Zuordnung und Deadline.
- **Schlaf und HRV**: je Tag ein Wert (Schlaf = Summe aller Schlafphasen ohne Wach und „im Bett“, Überlappendes einmal, endet nach 18 Uhr = nächster Tag; HRV = SDNN-Mittel des Tages), dazu Ruhepuls je Tag. Beim ersten Mal ein Jahr, danach 14 Tage. Keine Anzeige in Track. (nur für Claude; clean).

## Schritte
- [x] 1. Fundament gebaut (v240, iPhone-App 3.5, Tests `tests/server.js`). Offen nur am iPhone: 3.5 installieren, öffnen und schließen, dann zeigt `daten_lesen` „track-heute“ den Stand.
- [x] 2. Anleitung „Tag planen“ im Gedächtnis: `references/tag-planen.md` (Verweis in `me/profile.md`). Offen: Probe im Chat am iPhone, danach nach seinen Rückmeldungen verbessern.
- [x] 3. Rückweg gebaut (v240/3.5): Claude schreibt `track-plan`, Track. holt ihn beim Öffnen als Notizen. Offen am iPhone: steht der Plan auf Heute und im Widget, lässt er sich abhaken.
- [x] 4. Schlaf und HRV gebaut (3.5, iOS fragt einmal nach Schlaf und HRV). Offen am iPhone: trägt `track-heute` sie (`koerper.tage`).

## Für das Abschluss-Audit
- Hintergrund-Aktualisierung: ob und wann iOS sie bei ihm wirklich ausführt, ist unbelegt (kommt nur, wann iOS will; bei gesperrtem iPhone ist Health zu).
- `track-heute` vom Vortag: Claude erkennt es am Feld `tag`; die Pflichten darin sind dann veraltet.
- Größe der Verläufe nach einem Jahr messen (Gym rund 0,5 KB je Einheit).

## Nicht Teil der Aufgabe
- Finanzen auf dem Server.
- Automatischer Morgen-Plan und Mitteilungen.
- CalDAV.
- Volle Sicherung auf dem Server.
