# Stride. – Design-System

**Nur noch dunkel (sein Wort 21.12.: „KEINEN hellen Modus mehr, es gibt nur einen“; ausgebaut in v325, Nachtblau auch).** Was hier steht, gilt; Überholtes liegt in `ARCHIV.md` und `BEREICHE.md`.

**Eigenständig (sein Wort 29.12.: „check immer ab: es muss so aussehen dürfen“; gilt für jeden Entwurf, bevor er ihn sieht):**
- Erst gegen die Prüfliste im Gedächtnis halten (Liste der Merkmale, um die gestritten wird) und gegen die aktuellen Bilder ähnlicher Apps im App Store; das Ergebnis in einem Satz dazusagen. Es zählt der Gesamteindruck, nicht ein einzelnes Teil; eine Garantie gibt es nicht, vor dem App Store sieht ein Anwalt darüber.
- Es kommt auf die Mischung an: Ein einzelnes Merkmal in eigener Umgebung ist erlaubt (seine Wahl 29.12.: die Stress-Kurve in Farben nach Wert bleibt, dafür ohne Halbkreis, Mond, Fläche und Balken je Stufe).
- Sonst nie neu: gefüllte Ringe, Bögen oder Halbkreise mit der Zahl in der Mitte · Prozent an Erholung, Schlaf, Belastung · Tageslinie, die ihre Farbe mit dem Wert wechselt · Mondsichel, auch mit Linie und Fläche für den Schlaf · farbiges „gering, mittel, hoch“ · farbige Balkenzeilen je Stufe mit Farbpunkten · voll bunte Balken je Tag mit gestricheltem Schnitt oder schattiertem Bereich · Höchster, Tiefster, Ø nebeneinander · Kugel aus Lichtpunkten mit dem Alter in der Mitte · Karten zu Artikeln.
- Seit v357 ist nichts davon mehr in der App. Offen vor dem App Store: `WUENSCHE.md`, „Eigenes Aussehen“. Ein Bild muss etwas erklären: Zierde neben einer Zahl hat er verworfen („hat einfach irgendwie keinen sinn“).

**Glas (31.12., sein Wort „Bau 1“; löst die vier festen Grautöne der Ebenen vom 23.12. ab; geprüft von `tests/flaechen.js`; geht allem darunter vor):**
- **Eine Regel bleibt:** Was auf etwas liegt, ist genau eine Stufe heller. Jetzt nicht mehr über feste Farben, sondern über dieselbe Glasscheibe: So stimmt es überall von selbst.
- **Grund:** hinter jeder Seite dasselbe weiche graue Licht von oben (`--licht`: `#25252A` → `#1A1A1D` bei 40 % → `#0D0D0F` bei 76 % → `#0A0A0B`, Kreis 150 % breit, 640 hoch, Mitte 40 über dem Rand). Es steht beim Scrollen still; die Kopfzeile trägt dasselbe Licht an derselben Stelle. Nie in der Farbe eines Bereichs, nie je Seite anders. Blätter sind deckend und einfarbig (`--ebene-2` `#17171A`).
- **Kasten** `--surface`: Weiß 8,5 %. **Knopf, Feld, Chip, Schalter** `--fill`: Weiß 10 %, egal ob auf Seite, Kasten oder Blatt. **Gewählt** `--sel`: Weiß 16 bis 18 %. Kein Kasten im Kasten, kein Knopf auf einem Knopf; ein Kasten in einem Kasten verliert Fläche und Kante von selbst.
- **Kante der Kästen** `--rand-k`: oben ein feiner heller Strich (22 %), unten leiser (13 %), beide mit 4 px weichem Auslauf nach innen; an den Seiten fast nichts (4 %), außen haarfein dunkel. Bedienteile behalten `--rand-s`.
- Ein neuer Kasten kommt in die beiden Listen `:is(.card,.row,…){--rand:var(--rand-k)…}` unter „Kante der Kästen“.
- **Deckend** bleiben nur: Blätter, Kopfzeile, Schilder beim Ablesen (`--schild`), Ringe und dunkle Ränder an Schrift im Graphen (`--cut`), ein Kasten oder Wert, den er gerade verschiebt (`--zug`). `grundUnter()` rechnet die Farbe an einer Stelle aus dem Licht (`lichtBei()`).
- **Lesbar:** jede Schrift mindestens 4,5 : 1 gegen den Grund an ihrer Stelle, große ab 24 px 3 : 1. Dafür sind `--muted` (`#ABABB2`) und `--mid` (`#96969D`) heller als bis v358; kleine rote Schrift nimmt `--danger`, nie `--rot`.
- Verworfen auf dem Weg dahin (30./31.12.): farbiges Licht (Blau, Violett), einfarbig heller Grund, durchsichtig nur mit Kante, stärkeres Glas (11,5 %). Einfarbig `#161619` ist der Ersatz, falls der Verlauf am iPhone Streifen zeigt.
- **Jeder Graph im Kasten** (sein Wort 23.12., löst „randlos“ aus 6A ab): Innenabstand 16 · 16 · 12 · 0, letzter Wert am Kastenrand; Schalter weiter direkt darüber.
- **Kästen einer Seite stehen 12 auseinander**, nichts trägt dort einen eigenen Abstand. Einheit und „%“ in Kacheln immer klein in Textschrift (`figE`); ein Wort allein („Pause“) steht nie in der Zahlenschrift.

**Look B (v359, 30.12., seine Wahl; geht den Regeln darunter vor):**
- **Kästen:** Fläche und Kante stehen oben unter „Glas“ (die Fassung ohne Rand vom 30.12. war nie veröffentlicht).
- **Kreis des Tages** (v360, 31.12., seine Wahl B: „fand es vorher viel besser mit den kreisen, brauchen andere lösung“; `kreisHTML`, nur auf Heute): ein leerer Rand (Weiß 7 %, feine Linie) und darin, Mitte auf Mitte, ein geschlossener Kreis, dessen Durchmesser samt Strich genau die Zahl in Prozent des Rands ist; Fläche in der Farbe der Stufe zu 34 %, Strich rund 3 px mit dem Schein aller farbigen Teile. Die Zahl steht frei links daneben, nie darin, ohne Prozent. Er öffnet sich nie und füllt sich nicht im Kreis herum: Das wäre der Ring anderer Apps. Ohne Wert nur der Rand, bei 0 ein Punkt. Groß 112 (320 px: 96), klein 56 (48). Der Tag steht auf Heute als Kreis, die Woche auf den Seiten als Kappen. Verworfen: Wochenkreis aus sieben Stücken, Pegel, leuchtende Kante des Kastens, Rad aus Keilen, glänzende Kugel.
- **Eins führt:** Auf Heute steht die Erholung groß (72, `--t-held`) mit dem Kreis rechts daneben und dem Rat samt „Starten“ im selben Kasten; Schlafscore und Belastung als zwei kleine Kacheln darunter. Ohne Rat steht unter der Zahl das Wort.
- **Werte in einem Kasten** (`vkHTML`: Vitalwerte, Werte der Nacht, Werte des Tages): Überschrift links, rechts „alle normal“ oder „n auffällig“ in Rot; drei Spalten (320 px: zwei), je Wert Name 12, Zahl 20, darunter die Linie. Das Wort steht nur, wo es keine Linie gibt.
- **Linie eines Werts** (`nLeiste`): Bahn 1 px grau, eigener Bereich 1,5 px in der Farbe der Familie mit Schein 4 px bei 70 % (wie alle farbigen Leisten und Punkte), Punkt 7 weiß, ohne Rand. Auffällig: Zahl und Punkt rot, der Bereich auf 45 %.
- **Überschrift im Kasten** (`.vk-k`): Outfit 15/600, wenn der Kasten genau ein Thema hat (Stress, Vitalwerte, Werte); sonst wie bisher darüber.
- **Kein Leuchtpunkt mehr an Kacheln** (löst 6B ab). Verworfen bei den Vitalwerten, nicht wieder vorschlagen: weißer Strich, Welle, Hügel, Lichtflecken, Fäden, eine Linie für alle, dicke Schiene mit Knopf (sein Wort: „zu unsauber oder verpsielt“).

**Feste Regeln aus der Bausitzung 2 (v329, 21./22.12., seine Wahl je Tafel 1–10; gehen den älteren Regeln darunter vor):**
- **Familien** (5A, 8, 9, 10): je Familie eine Farbe an Punkt, Leiste, Linie und Fläche, Variablen `--pf-<familie>` (2 = kräftiger, 3 = heller): Herz `#FF375F` (Ruhepuls, Tagespuls, HRV, Herzfrequenzabfall, **VO2max**: „gehört zum herz“, 25.12.) · Atmung `#22D3EE` (SpO₂, Atemfrequenz) · Schlaf `#8B5CF6` (Dauer, Schlafscore, Bilanz, Bedarf, Rhythmus, Nacht im Stress-Graphen; Phasen seit v357 in den Farben von Apple Health, sein Wort 29.12.: Wach `#FF826B`, REM `#00C0E8`, Kern `#0088FF`, Tief `#3634A3`, `--ph0…3`; Punkte, Linien und Reiter des Schlafs bleiben violett) · Belastung `#0A84FF` (Trainingsdauer, Energie, Schritte) · Gewicht Silber `#C9D3E3` (1A 23.12.) · Körper `#F97316` (Temperatur) · Erholung `#30D158` · Training Blau `#3E9BFF` (Gym, Kraft, Cardio, Laufeffizienz, Trainingsplan; seine Wahl A 25.12., davor Grün) · Alter in der Farbe der heutigen Stufe (siehe „Alter“), Symbol Jahresringe (3A 23.12.). Strich des gewählten Reiters in der Farbe seiner Familie.
- **Alter** (25.12., „muss eigentlich immer so angezeigt werden, wie es gerade ist“): überall dieselbe Farbe, wo StrideAge steht (Satz, Verlauf, Fortschritt): rot ab 3 Jahren älter, gelb älter, grün jünger, Signatur als Verlauf ab 3 Jahren jünger (`alStufe`); je Teil `alTStufe`. Bild seit v357: der Verlauf (`alVerlaufHTML`), echtes Alter grau, StrideAge farbig mit Fläche darunter, ab „heute“ gestrichelt bis zu den nächsten drei runden Alter der Person, rechts angeschnitten; obere Linie oben beschriftet, untere unten. Darunter Alterungsrate (Leiste mit weißem Punkt, nur „normal“ beschriftet; seit v358 im ersten Jahr Zahl grau, darunter 26 Striche (je zwei Wochen, volle in `--mid`) und „n von 52 Wochen“, seine Wahl C 30.12.; Farbe erst ab ± 0,5), Sicherheit (20 Felder in Weiß), Teile mit Balken. Keine Kugel, nichts Gegenständliches mehr vorschlagen.
- **Titelpunkt** jeder Seite blau (`--sig-1`, sein Wort 22.12.: blau statt violett), nicht je Bereich (`.mark .dot`).
- **Belastung blau** (löst „immer Orange“ ab): seit v357 immer dasselbe Blau `#0A84FF`, egal ob unter oder über dem Ziel; das Ziel steht als Text darunter („Ziel 15–25“), nie als Band oder Strich im Bild; ohne Ziel ein Wort („Ruhetag“, „kein Training“, „trainiert“), keine Lücke (v358).
- **Kappen** (v357, seine Wahl 29.12.; lösen die Bögen ab; `kpHTML`): Zahl frei darüber ohne Prozent, darunter die letzten 7 Tage als graue Balken von 0 bis 100 mit schmaler Kappe in der Farbe ihrer Stufe, heute getönt mit kräftigerer Kappe, ein Tag ohne Wert als leiser Stummel. Im Kopf der Seiten Erholung und Belastung (auf Heute seit v360 der Kreis des Tages, siehe „Look B“; Karte: Kappen links, Wort und Satz rechts; bei der Belastung darunter drei Zeilen wie die Teile der Erholung: Herz und Muskeln als Leiste, 7 Tage im eigenen Bereich, seine Wahl A 24.12.). Nirgends Bögen oder Ringe.
- **Stress** (v357): Karte = Zahl, Wort in Grau, „live“, Kurve in voller Breite. Blatt = Zahl frei, Kurve mit Fläche, „sonst“ gestrichelt, Schlaf (Bett), Training (Hantel) und ohne Uhr als schmale Leisten unter der Kurve, drei Zeiten. Farbe hat nur die Kurve (türkis, gelb, rot nach dem Wert); die Worte ruhig, erhöht, angespannt sind grau.
- **Regel 7, Farbe nach Wert**: nur Vital- und Nachtwerte (HRV, Ruhepuls, SpO₂, Atemfrequenz, Temperatur, Puls der Nacht, Herzfrequenzabfall, Schlafwerte, Tagespuls): im eigenen Bereich die Familienfarbe, Ausreißer nach oben weich kräftiger (`--pf-…2`), nach unten heller (`--pf-…3`); ohne eigenen Bereich die mittleren 60 % (`gMitte`). Nicht bei Verläufen, deren Richtung Fortschritt ist (Gewicht, Kraft, VO2max, Laufeffizienz, Übung, Läufe, Alter).
- **Zeitraum** (2A): überall derselbe Schalter (`.seg2.mini.f-zr`) mit „4 W · 3 M · 6 M · 1 J · Alles“, links der gezeigte Zeitraum (bei 320 px ohne).
- **Ein Graph für alles** (6A, v332): überall dieselbe Hülle (`gHuelle()`, seit 23.12. im Kasten, siehe „Glas“), Werte auf ihren Linien, Datum unten mit Strichen (`gAchseX()`). Der Schalter (`zrZeile()`) steht direkt darüber, unter der großen Zahl. Ausgenommen: Seite eines Laufs, Phasen einer Nacht (`.ph-card`), Graphen in Klappzeilen, der Tag beim Stress, der Verlauf unter Alter (fest 26 Wochen) und die Balken im Jahr (ohne Schalter).
- **Graphen von Kante zu Kante** (B, 25.12., löst 3C ab): Kurve, Fläche und Linien laufen im Kasten bis an beide Ränder; die Werte stehen links über ihrer Linie (`gWerte`, 16 vom Rand, dunkler Rand, nach der Kurve gezeichnet). Balken behalten links ihre Spalte und laufen rechts bis zur Kante. Ein Datum, das seinen Nachbarn berühren würde, fällt weg (Anfang und Ende bleiben).
- **Ablesepunkt**: genau die Farbe der Linie an der Stelle (`linienFarbe`, sein Wort 25.12.: „immer farbe der linie exakt an der stelle“), auch auf Verläufen.
- **Reiter der Seite** (4B): Symbol 20 mit kleinem Wort darunter (`.subtabs.sym`, `RT_SY`), gleich breite Felder, in Gesundheit und Training.
- **Balken gegen einen Nullpunkt** (Alter, v347, seine Wahl B): gemeinsame Skala für alle Zeilen, feiner Strich in der Mitte, gut rechts im Signatur-Verlauf, schlecht links rot, weißer Punkt am Wert, leise Bahn bis zur Grenze (`.alq`, `.alb`).
- **Striche und Felder** (30.12.): Anteil an einem Ganzen steht als Reihe kurzer Felder (4 hoch, Abstand 4): Sicherheit 20, Alterungsrate 26, Wochenziel 15. Tage eines Jahres als ein Strich je Tag, je Monat eine Zeile, hoch und blau = trainiert (`jahrTageHTML`). Kein Punktraster, keine Balken von der Mitte.
- **Punkt an Kacheln** (6B): seit v359 weg, siehe „Look B“. Gewicht und Training stehen als zwei Kacheln unter den Vitalwerten.
- **Schrift der Zahlen** (v331): Sein Wort 30.12. („schreib maschinen zahlen bleiben“): Track Mono bleibt, keine andere Zahlenschrift vorschlagen. Track Mono gibt es nur in 400; nie fett auszeichnen, sonst zeichnet das iPhone sie künstlich fett. Einheiten kurz: „kg/Woche“, „/min“.
- **Namen** (sein Wort 22.12., „Stride…“ war ihm zu billig; Ausnahme seit 29.12., sein Wort: StrideAge statt „Biologisches Alter“, der Reiter heißt „Alter“): StrideAge, Erholung, Belastung, Schlafscore, Stress (`NAM`); nirgends der Name einer anderen App in der Oberfläche.
- **Einordnung** (sein Wort 22.12.): „normal“, „über normal“, „unter normal“, nie „wie sonst“. Gute Richtung: Wort und Punkt in der Signaturfarbe, nicht grün; schlechte Richtung rot.
- **Phasenleiste** ohne Schein; nur die Punkte vor Wach, REM, Kern, Tief leuchten (sein Wort 22.12.).
- **Jede Kachel öffnet ihre Ebene** (Blatt mit Statistik), auf Heute ohne Umweg über eine Seite.

**Feste Regeln aus dem großen Bau (v325, 21.12., seine Wahl je Tafel, „überall anwenden“):**
- **Bewertung** (Erholung, Schlaf): 0–29 rot `#FF453A`, 30–59 gelb `#FFD60A`, 60–89 grün `#30D158` (kein Türkis), je einfarbig; ab 90 „optimal“ im Signatur-Verlauf, auch das Wort (`.sig-t`). Stufen über `bewStufe`/`erStufe`/`sbStufe`.
- **Große Graphen**: Datum unten mit kurzen Strichen (`gAchseX`, `gDaten`); der Endpunkt sitzt wie bisher am Rand (`G_RAND`, `gEnd`). Achsen: „Graphen von Kante zu Kante“ oben.
- **Schein** (3A): nur an Linien von Graphen, 2 % der Diagrammhöhe, Deckkraft 70 %: groß `#g-schein` (2,8), klein `#g-schein-k` (0,5). Logo ohne Schein. Fläche unter Linien 18 % → 0.
- **Blätter mit Fuß** (1A): Knöpfe ganz unten, Abstand Home-Leiste + 8.
- **Schalter** (4D): Bahn ohne Innenabstand, so hoch wie das Glas des Gewählten, nur ein Rand. **Signatur-Verlauf (sein Wort 21.12.):** Blau `#3B82F6` → Indigo `#6366F1` → Violett `#8B5CF6`, nur für Logo, optimale Werte und Fortschritt, sparsam; kleiner Text und Punkte in `#6366F1` (Schrift `#818CF8`). Nicht für Knöpfe.

Sein Wort vom 17.12.2026: „Ich will feste Design-Regeln … für jede Art von Elementen … damit man ein durchgängiges System hat. Wie Profi-Entwicklerteam mit Designern.“ Und: „Maximal durchdachtes Regelwerk. Simpel, aber alles abgedeckt. Systeme aufbauen von Grund auf. Soll Sinn machen und geil aussehen, funktionieren.“ Das löst „kein festes Regelwerk“ vom 1.12. ab.

Das System baut von unten nach oben. Jede Stufe benutzt nur, was die Stufe darunter festlegt:

**Grundwerte → Bausteine → Bedienteile → Gruppen → Flächen → Seite**

- Ein Wert steht an genau einer Stelle (eine Variable). Wer ihn ändert, ändert ihn überall.
- Jedes Teil gehört zu genau einer Art. Ein neues Teil nimmt eine bestehende Art (Abschnitt 9 führt in fünf Fragen hin). Passt keine: erst ihn fragen, dann die Art hier ergänzen, dann bauen.
- Diese Datei ist das Soll. Was die App davon noch nicht erfüllt, steht in Abschnitt 11, sonst nirgends.
- Stand: Fassung 2 (17.12.), von ihm abgenommen und in der App angewendet (sein Wort 17.12. abends: „sieht gut aus. Alle Regeln festhalten und anwenden“). Gemessen am Bestand, nicht geschätzt (`tests/werkzeug/design-*.js`). Herleitung und Zitate: `BEREICHE.md`, „Design im Einzelnen“. Bilanz. trägt dasselbe System.

## 1. Leitsätze
1. **Ein System.** Gleiches sieht überall gleich aus. Eine Ausnahme braucht einen Grund, und der steht hier.
2. **Festes ist ruhig, Bewegliches ist Glas.** Was fest auf der Seite steht, ist eine einfarbige Fläche. Was gewählt ist oder schwebt, trägt den Glas-Ring.
3. **Eine Linie je Teil.** Kante oder Ring, nie beides, nie zwei dicht nebeneinander.
4. **Farbe heißt immer etwas.** Kein Schmuck ohne Bedeutung.
5. **Clean.** Ein Zeichen statt eines Worts, jede Angabe einmal je Ansicht, kein Knopf, wo ein Tipp auf das Teil selbst reicht.
6. **Groß vor dicht.** Erst die eine große Zahl, dann der Vergleich, dann die Einzelheiten.

## 2. Grundwerte
Sieben Leitern. Alles Weitere setzt sich nur aus ihnen zusammen.

### 2.1 Maß (eine Einheit: 4)
- Leiter: **4 · 8 · 12 · 16 · 24**. Sie gilt für alles zwischen Teilen: Abstand in einer Gruppe (`gap`), Luft zwischen Blöcken, Seitenrand, Innenabstand von Flächen.
- 4 zwischen Dingen, die zusammengehören (Zeichen und Wort, Zahl und Einheit) · 8 zwischen Teilen einer Gruppe (Chips, Kacheln, Zeichen und Text in einer Zeile) · 12 zwischen Blöcken einer Seite und innen in der Karte · 16 Seitenrand, zwischen Blöcken im Blatt und innen in der Heute-Karte · 24 vor einem neuen Abschnitt .
- Feinmaß 1 bis 3 nur innerhalb eines Teils (zwei Zeilen in einer Kachel, Striche einer Leiste). Innen in einem Bedienteil gibt es kein eigenes Maß: Es ergibt sich aus seiner Höhe. Innen in Karte und Kachel darf oben und unten 1 abweichen, wo die Schrift optisch ausgeglichen wird.
- Tippfläche mindestens **44 × 44**, gemessen. Sieht ein Teil kleiner aus, wächst die unsichtbare Fläche.
- Höhen: Zeile 44, mit zweiter Zeile 52 · Knopf 44 · Feld 44 · Chip und Schalter 32 · runder Knopf 32 · Leiste 58.

### 2.2 Rundung (innen = außen − Abstand)
- Leiter: **32 Blatt → 24 Karte → 16 Kachel → 10 Klein**. Jede Stufe liegt 8 in der äußeren; so laufen die Ecken gleich.
- **Kapsel** (halbe Höhe) für alles Einzeilige, das man antippt: Knopf, Chip, Schalter, Feld, Leiste, Hinweis. **Kreis** für runde Knöpfe, Punkte, Symbole der Bereiche.
- Dünne Balken und Striche sind immer Kapseln.

### 2.3 Schrift
- Drei Schriften, jede mit einer Aufgabe: **Titel** (Outfit 700) für Titel, Abschnitte, Reiter und die eine große Zahl · **Zahl** (Track Mono) für jede Zahl in Karten, Listen, Kacheln, Feldern · **Text** (System) für alles andere. Wörter als Einheit stehen in Text.
- Leiter zum Lesen: **10** nur wo Platz zwingt · **11** Etikett (Achse, Wochentag, Leiste) · **12** Nebentext · **13** kleines Bedienteil und kleine Zahl (Chip, Schalter, Aktion als Schrift) · **14** Text und Listen · **15** Wert in einer Zeile und Knopf · **16** Eingabe und Abschnittstitel · **17** Reiter und Zahl im Satz.
- Leiter zum Zeigen: **20** Titel im Blatt · **24** mittlere Zahl · **30** Titel der Seite und Zahl in der Karte · **46** die große Zahl der Seite · **72** nur die Erholung auf Heute (`--t-held`, seine Wahl B 30.12.).
- Im Code heißen die Stufen nach ihrer Aufgabe: `--t-mini` 10 · `--t-etikett` 11 · `--t-neben` 12 · `--t-klein` 13 · `--t-text` 14 · `--t-wert` 15 · `--t-feld` 16 · `--t-reiter` 17 · `--t-blatt` 20 · `--t-mittel` 24 · `--t-titel` 30 · `--t-gross` 46. Rundung: `--r-blatt` 32 · `--r-karte` 24 · `--r-teil` 16 · `--r-klein` 10.
- Gewicht: 400 Text und Zahl · 500 Bedienteil · 600 Gewähltes, Knopf, Wert mit Gewicht · 700 nur Titelschrift.
- Eingaben nie kleiner als 16 (sonst zoomt das iPhone).
- Fließend nur, wo eine Zahl an Breite oder Höhe ihres Rahmens hängt (große Zahl der Seite, Zahl in der Heute-Karte): Ihr größter Wert ist eine Stufe; kleiner wird sie nur, wenn der Platz fehlt.

### 2.4 Farbe
Nur über Variablen, jede an einer Stelle in `:root`.
- **Text**, drei Stufen: `--ink` Inhalt · `--muted` Nebentext · `--mid` das Leiseste. Alle ab 4,5 : 1.
- **Flächen**: Glas, siehe ganz oben. `--surface` hält Inhalt, `--fill` ist zum Antippen, `--sel` ist gewählt oder gedrückt. „Stufe 1, 2, 3“ weiter unten heißt: `--surface`, `--fill`, `--sel`; Bedienteile tragen seit dem Glas überall `--fill`.
- **Heller heißt weiter oben oder aktiver.** Darum trägt Gewähltes `--sel` mit Ring und heller Schrift, nicht Gewähltes daneben `--fill` und `--muted`.
- **Hausfarbe** `--accent` (Blau, in den Einstellungen wählbar) = Aktion. Voll gefüllt trägt sie nur der Hauptknopf. Sonst als Schrift (`--at`) und als Linie des Fortschritts. Heute und Planer tragen die Hausfarbe auch als Kennfarbe: Sie sind das Zuhause der App.
- **Bedeutung**: Grün `--good` besser, erledigt · Rot `--rot` schlechter, `--danger` löschen · Gold `--gold` Rekord.
- **Kennfarben** (seit v329 Familien, siehe oben): Farbe der Familie an Punkt, Leiste, Strich am gewählten Reiter und im Graphen; der Punkt im Titel ist überall der des Logos. Nie an Überschrift, Knopf oder Gewähltem.
- **Verläufe** nur an: Hauptknopf, Linie und Fläche der Graphen, Logo und „optimal“. In Listen trägt nur die Veränderung Farbe.

### 2.5 Linie
- **Kante** `--rand-k`: Glaskante der Kästen, siehe oben „Glas“ · `--rand-s`: eine Linie von 1 px um Bedienteile.
- **Haarlinie** `--line`: nur zwischen Zeilen einer Liste.
- **Glas-Ring**: ein Gerätepixel, oben und unten hell, an den Seiten schwach, weicher Auslauf nach innen. Ein Baustein, erzeugt von `tests/werkzeug/glas-bau.js`.

### 2.6 Tiefe (vier Ebenen)
- **Grund** → **Fläche** (Karte, Kachel; liegt auf, ohne Schatten) → **Blatt** (deckend, dahinter dunkel und unscharf) → **Schwebendes** (Glas, durchscheinend, Unschärfe 24, weicher Schatten nach unten).
- Tiefer gehen heißt immer Blatt. Nie eine zweite Seite in der Seite.

### 2.7 Bewegung
- Zwei Kurven: `--aus` (kommt an, rollt aus) und `--feder` (federt leicht nach). Drei Dauern: kurz 0,15 s (gehen, drücken) · mittel 0,3 s (wechseln, gleiten) · lang 0,45 s (Blatt kommt).
- Nur mit Bedeutung: Markierung gleitet zur neuen Wahl, Blatt kommt von unten, Zahl zählt, Linie zeichnet sich. Alles fragt `ruhig()`.
- Haptik sparsam: Auswahl, Abhaken, Löschen, Starten, Speichern, Fehler.

## 3. Bausteine (das Kleinste)
- **Text**: Größe und Farbe aus den Leitern, je nach Aufgabe. Nie fett in der Textschrift über 600.
- **Zahl**: Zahlenschrift, Ziffern gleich breit, deutsch geschrieben (`kg()`, `eur()`), Einheit mit 4 Abstand in Text.
- **Zeichen** (Symbol): Linie statt Fläche, Strich am Bildschirm **1,7 px** (1,5 bis 1,9 gilt als gleich; gemessen mit `tests/werkzeug/design-zeichen.js`), runde Enden, Farbe wie die Schrift daneben. Drei Größen nach Aufgabe: klein 11 bis 14 (Pfeil in der Zeile, Schließen) · mittel 15 bis 18 (im Knopf, Zahnrad, Griff) · groß 20 (Leiste). Nur das gewählte Zeichen der Leiste ist gefüllt oder kräftiger.
- **Punkt**: Kreis 6 bis 8 in Kennfarbe oder Bedeutungsfarbe. Sagt „gehört zu“ oder „Zustand“.
- **Etikett und Wert**: Etikett klein und leise (11 oder 12, `--muted`), Wert darunter oder rechts (15 Zahl, `--ink`).
- **Veränderung**: Vorzeichen und Zahl, grün oder rot. Das Einzige in einer Liste, das Farbe trägt.

## 4. Bedienteile
- **Hauptknopf** `.primary`: Kapsel 44, Hausfarbe voll als Verlauf, helle Kante innen, kein Schein nach außen, Schrift weiß 15/600. Einer je Ansicht oder Blatt; im Blatt unten im Fuß.
- **Nebenknopf** `.ghost`: Kapsel 44, Fläche Stufe 2, Kante, Schrift 14/500. Löschend: dieselbe Kapsel mit roter Schrift, unter dem Hauptknopf. Steht er direkt neben einem Hauptknopf, trägt er dessen Schrift (15/600).
- **Runder Knopf** `.x`, `.add`, `#gear`, `.lx-m`: Kreis 32, Glas-Ring ohne Fläche. Nur am Rand einer Seite oder im Kopf eines Blatts.
- **Aktion als Schrift** `.sec-a`: keine Fläche, Schrift `--at` 13/600; löschend rot. Für die eine Aktion neben einer Überschrift und in Menüs.
- **Chip** `.chip`: Kapsel 32, Kante, Schrift 13/500. Nicht gewählt: leise, überall Stufe 1 und Schrift `--muted`. Gewählt: Glas-Ring auf Stufe 3, Schrift `--ink` 600. Ohne Zustand (Aktion wie „+“): eine Stufe über dem Grund, Schrift `--ink`. Für eine Wahl aus wenigen, die nebeneinander passen.
- **Schalter** `.seg2`: Bahn als Kapsel 32 in Stufe 1 ohne Kante; die gewählte Seite ist ein gleitender Glas-Ring; Schrift 13/600, nicht gewählt `--muted`. Für zwei oder drei Ansichten desselben Inhalts und als der eine Zeitraum-Schalter mit fünf (4 W bis Alles).
- **Ein/Aus** `.tog`: Zeile in einer Liste, rechts der Schieber (Kapsel); an = grün.
- **Reiter der Seite** `.subtabs.sym` (seit v329, 4B): Symbol 20 und Wort 11 je Reiter, gleich breite Felder; gewählt `--ink` mit kurzem Strich in der Farbe der Familie, sonst `--mid`.
- **Reiter im Blatt** `.lx-tab`: Kapsel 44, Stufe 1, Schrift `--muted`; gewählt Glas-Ring auf Stufe 3.
- **Feld** `input`, `textarea`: Stufe 1, Kante, Kapsel (mehrzeilig Rundung 22), Schrift 16. Beim Tippen graue Kante, kein blauer Rahmen.
- **Kästchen** im Satz `.pv`, `.n`, `.chk`: 46 hoch, Stufe 2, Rundung 16, Zahl 17. **Plus und Minus**: Kreis, Stufe 2.

## 5. Gruppen
- **Zeile**: links Name (14), darunter Nebentext (12), rechts Wert (15 Zahl) oder Pfeil. Ein Tipp auf die Zeile öffnet. 44 oder 52 hoch.
- **Liste** `.entries`, `.rows`: eine Karte ohne Innenabstand, Zeilen mit Haarlinie dazwischen. Gruppentitel in der Liste 12/600, 32 hoch.
- **Klappzeile** (`foldHTML()`): Zeile mit Anzahl und Pfeil; aufgeklappt bleibt der Inhalt in derselben Karte.
- **Karte** `.card`: Kopf (Titel links, eine Auswahl oder Aktion rechts), dann Inhalt. Innen 12.
- **Kacheln** `.fig`: im Raster zu zweit oder zu dritt, 8 Abstand. Etikett 11 oben, Zahl 15 darunter.
- **Große Zahl** `.hero`: 46 Titelschrift, Einheit klein daneben, darunter eine Zeile Vergleich (12, Veränderung farbig).
- **Graph**: Linie 1,5 pt in der Farbe der Familie, endet im Punkt; Fläche läuft nach unten aus; Werte links auf ihren Linien, Datum unten (11 Zahl `--mid`); Ablesen mit Schild.
- **Wochenleiste**: sieben Tage je 44 breit, Wochentag 11, Tag 17 Zahl; heute Glas-Ring.
- **Kopf eines Blatts**: Titel 20 links, Schließen rechts, deckend. **Fuß eines Blatts**: Hauptknopf, Löschen darunter; letztes Kind.
- **Leer**: ein Satz in `--muted` und die eine Aktion, die füllt. Nie eine leere Karte.

## 6. Flächen
- **Seite**: das eine Licht (`--licht`), eine Spalte, Rand 16.
- **Blatt** `dialog`: deckend `--sheet-fest`, Rundung 32, Umriss, 8 vom Rand schwebend. Karten darin 8 vom Rand (darum 24). Vollbild (laufendes Training, Kalender) ohne Rand.
- **Menü** `.lx-pm`, `.pull-m`: Glas, Rundung 16, Zeilen 44 mit Rundung 10, löschend rot und zuletzt.
- **Hinweis** `.toast`: Glas-Kapsel über der Leiste, Text 14, höchstens eine Aktion.
- **Leiste unten** `.tabs-in`: Glas-Kapsel 58 mit Ring außen, die Fläche durchsichtig (Grund zu 22 %); der gewählte Bereich trägt kein Glas, er ist nur hell und fett (seine Wahl 18.12.: „Glas außen, mehr Transparenz und dafür nicht innen Glas, also nicht doppelt“).

Glas gibt es nur in drei Fällen: was **schwebt** (Leiste, Hinweis, Menü, Balken beim Anpassen), was **gewählt** ist (der Ring; die Fläche darunter ist eine gewöhnliche Stufe) und **runde Knöpfe am Rand**. Alles andere ist kein Glas.

## 7. Seite: der Aufbau
- Von oben nach unten: Titel mit runden Knöpfen → Reiter → große Zahl → Auswahl (Chips oder Schalter) → Graph → Karten → Listen → die eine Aktion.
- Höchstens ein Hauptknopf. Höchstens eine große Zahl. Was er selbst geordnet hat, ordnet die App nie um.
- 320 bis 430 px Breite. Nichts seitlich abgeschnitten.

## 8. Zustände (für jedes Teil gleich)
- **Gewählt**: Glas-Ring, Schrift `--ink` und 600, nie Farbe. Eine Kapsel unter anderen Kapseln (Chip, Reiter im Blatt, Wochentag, Dropsatz, Reserve) trägt dazu Stufe 3; die nicht gewählten daneben sind leise. Eine wandernde Markierung (Schalter, Leiste unten) und der heutige Tag sind nur der Ring: Dort zeigen Bahn und Lage die Wahl.
- **Gedrückt**: Zeile bekommt Stufe 2 · Teil mit Fläche gibt nach, je kleiner, desto mehr, damit es immer rund 3 px sind (Karte 98 % `--nach-gross`, Knopf und Chip 97 % `--nach`, runder Knopf 94 % `--nach-klein`, Zeichen 86 % `--nach-zeichen`) · Schrift, Zeichen ohne Fläche und Termin im Raster 50 % Deckkraft (`--gedrueckt`).
- **Gesperrt**: 40 % Deckkraft (`--gesperrt`). Ist das Gesperrte eingeschaltet (der letzte Bereich, das letzte Gerät): 60 % (`--gesperrt-an`), es muss als „an“ lesbar bleiben. Ein gesperrter, nicht gewählter Chip rechnet seine 40 % von der Tinte, nicht von der leisen Schrift (sonst ist das Wort nicht mehr zu lesen).
- **Fokus** (Tastatur): Umriss 2 px in `--at`.
- **Fehler**: ein Satz in Rot unter dem Feld; nichts wird still gestrichen.
- **Leer**: siehe Gruppen. **Lädt**: der alte Wert bleibt stehen, bis der neue da ist; keine Platzhalter, die springen.

## 9. Neues Teil: in fünf Fragen zur Regel
1. Liegt es über dem Inhalt und scrollt nicht mit? → Schwebendes (Glas).
2. Öffnet es sich über die Seite? → Blatt.
3. Hält es Inhalt? → Karte; mehrere gleiche nebeneinander → Kacheln; untereinander → Liste.
4. Löst ein Tipp etwas aus? → die wichtigste Aktion der Ansicht: Hauptknopf; sonst Nebenknopf; neben einer Überschrift: Aktion als Schrift; am Rand: runder Knopf.
5. Wählt man damit etwas aus? → wenige Werte: Chips; zwei oder drei Ansichten: Schalter; an oder aus: Ein/Aus; Bereiche der Seite: Reiter.

Danach: Maße, Rundung, Schrift und Farbe aus den Leitern nehmen, nie einen eigenen Wert.

## 10. Wie sich das System ändert
- Eine Regel ändert sich nur mit seinem Wort. Aussehen immer als Bild: links „Heute“ oder „Vorher“, daneben die Varianten.
- Reihenfolge: hier ändern → den Grundwert an seiner einen Stelle ändern → `tests/design.js` nachziehen → jede Seite vorher und nachher ansehen (`tests/werkzeug/vorher-nachher.js`).
- Jede Änderung bekommt eine Zeile im Protokoll unten: Datum, was, warum. Was abgelöst wurde, geht mit Herleitung nach `BEREICHE.md`.
- Protokoll: 17.12. Fassung 1 (Bestand als Regeln) · 17.12. Fassung 2 (Aufbau von Grund auf; Leitern für Maß, Rundung und Schrift in ganzen Zahlen; Chip-Regel „eine Stufe über dem Grund“; Hausfarbe; Zeichen) · 17.12. abends, sein Ja („alle Regeln festhalten und anwenden“): in der App angewendet; dabei genauer gefasst, wofür die Maß-Leiter gilt, Zeichen 1,7 px statt „rund 2“ (so ist der Bestand), gedrückt in vier Größen, gesperrt und eingeschaltet 60 %; Hauptknopf ohne Schein nach außen · 17.12. spät, sein Wort „man sieht nicht genug, was ausgewählt ist“ und seine Wahl B aus Tafel 22: Gewähltes trägt Stufe 3 unter dem Ring, nicht Gewähltes ist leise (Stufe 1, `--muted`), überall gleich; die eigenen Regeln für „Plan erstellen“ und Ausstattung sind weg. Vorher war Gewähltes durchsichtig und damit dunkler als die gefüllten Chips daneben. · 19.12., seine Wahl 4A (sein Wort: „eigenes Design, Wiedererkennungszeichen“): **Bogen mit Lichtpunkt** als Zeichen für eine Zahl von 0 bis 100 (Belastung, Erholung, Schlaf oben auf Heute, Stress): Bogen über drei Viertel, Strich 6, endet im leuchtenden Punkt wie jede Kurve; Ziel als Strich quer. Keine geschlossenen Ringe. Dazu seine Wahl 5A: Schein und Fläche an allen kleinen Linien (`--fl` .22, `gFlKlein`) und an der Phasenleiste (`--ph-schein`). · 22.12. Bausitzung 2 (v329, seine Wahl je Tafel 1–10): Familienfarben, Titelpunkt des Logos, Belastung blau, Dreiviertel-Bogen überall, Regel 7, ein Zeitraum-Schalter, Werte-Spalte der Graphen, Reiter mit Symbol, Punkt mit Schein, eigene Namen (Regeln oben). · 25.12. großer Umbau (seine Wahl je Tafel): Training blau, VO2max beim Herz, Schlafphasen neu, Graphen von Kante zu Kante, Ablesepunkt in Linienfarbe, Alter in Stufenfarben mit Kugel, Cardio B, Karte auf Heute (Woche als sieben Kreise).

## 11. Ausnahmen und Offenes (Stand 17.12. abends, gemessen)
Seit dem 17.12. erfüllt die App die Regeln; die Grundwerte stehen als Variablen in `:root` (`--t-…` Schrift, `--r-…` Rundung, `--gedrueckt`, `--gesperrt`, `--nach…`), jede Größe nur dort.

Ausnahmen mit Grund, bleiben:
- Unschärfe der Menüs mit `saturate(1.2)`, Leiste und Hinweis 1.8: Im Menü schlug sonst Grün durch.
- Aktion in der Überschrift ist nur nach oben 44 hoch: Darunter beginnt die Karte.
- „Training verwerfen“ ist rote Schrift ohne Fläche: soll leise sein. Nebenknopf neben dem Hauptknopf (`.duo`) trägt Gewicht 600: beide gleich laut.
- Reiter mit Symbol und Wort (seit v329): gleich breite Felder; die Tippfläche ragt nicht seitlich in den Nachbarn (`.subtabs.sym button::after`). Seit v341 auch im Training volle Breite; „Monat | Jahr“ steht rechts in der Zeile des Monats (seine Wahl A, 24.12.).
- Große Zahl 40 statt 46 bei 320 px Breite; die Zahl in den Karten auf Heute wächst mit der Höhe der Karte (größter Wert ist eine Stufe).
- Rundung 22 an Feld mit mehreren Zeilen und an der Leiste „Anpassen“; 13 und 14 sind die halbe Höhe der beiden Schieber (Kapsel).
- Die Reiter im laufenden Training haben 1 px mehr Kasten: Sonst schneidet die rollende Zeile das äußere Pixel des Rings ab.

Offen:
- Innenabstände und Ränder (`padding`, `margin`) innerhalb von Bedienteilen stehen noch als feste Zahlen im Code (häufig 6, 10, 14); geprüft sind `gap`, die Luft zwischen Blöcken und die Tippflächen.
- Die Zeichen haben verschiedene Zeichenflächen (`viewBox` 12 bis 24); einheitlich wäre eine Fläche je Größe.
- „Größerer Text“ von iOS wirkt nicht (Größen in px): vor einem App Store ansehen.
- Display-P3 für Kennfarben und Graphen: nur am iPhone zu beurteilen, als Tafel vorschlagen.

Behoben am 17.12.: Plus und Minus an der Pause im Menü der Übung waren 40 breit zu tippen, jetzt 44.

## 12. Prüfung
- `node tests/design.js` misst an 15 Seiten und Blättern (390 und 320 px): Schriftstufen, Rundungen, Milchglas nur an Schwebendem, Tippflächen, Luft zwischen Blöcken und je Art von Teil seine Regel. Dazu im Code: keine feste Schriftgröße und keine feste Rundung außerhalb von `:root`, `gap` nur von der Leiter, gedrückt und gesperrt nur über die Variablen. Alles Neue außerhalb der Regeln fällt auf.
- `node tests/blaetter.js` misst die Regeln aus v325 bis v329: Farben der Familien, Kappen (Höhe, Farbe, die Tage davor), Regel 7, Spalte der Zahlen, jede Kachel öffnet ihr Blatt. Ändert er eine Farbe, die Tabelle `FAM` dort mitziehen.
- Gegenprobe: Eine absichtlich verdorbene Kopie (`ALT=<ordner>`) muss rot werden.
- Den Ring und das Glas im Einzelnen messen `tests/glas.js` und `tests/auswahl.js`. Werkzeuge: `tests/werkzeug/LIESMICH.md`.
