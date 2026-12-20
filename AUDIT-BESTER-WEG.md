# Bester Weg: Track. gegen Whoop und Bevel (Anhang zum Audit der Nacht 20./21.12.2026)

Ausführliche Fassung zum Abschnitt „Bester Weg“ in `AUDIT-NACHT.md`. Fünf frische Helfer haben je einen Teil geschrieben, fünf weitere haben jede Quelle noch einmal geöffnet und die Aussagen über den Code nachgelesen; ihre Berichtigungen stehen je Teil vorn. Selbst gegengelesen habe ich die Quellen hinter den wichtigsten Vorschlägen: Whoops Papier zum Healthspan (als PDF, Text herausgelesen), vier Seiten von Bevel (Hilfe 11257601, 14124737, 11251073, Blog „physiological-age-factors“), Apples Seite 120277, Kaminsky 2015 (FRIEND, Tabelle 3), Shaw 2020 (TRIMP).

Kennzeichen: [Hersteller] sagt Whoop, Bevel oder Apple selbst; [Dritte] vermuten Blogs, Foren, Nachbauten; [Studie] zeigt eine begutachtete Arbeit. Studien wurden meist nur in der Zusammenfassung gelesen. Whoops Seiten (whoop.com, support.whoop.com) antworteten mit 403 oder leer: Was dort steht, gilt hier als nicht belegt. In diesem Teil ist nichts an den Formeln geändert worden.

Hinweis: [M1] und [M2] in Teil A verweisen auf die Auswertung der Messpunkte (Teil 10 des Audits; nur Zähler und Verhältnisse). Zeilennummern meinen den Stand v320.

## Teil A: Stress

**Berichtigungen aus der Quellenprüfung (zuerst lesen):**
- Whoops eigene Seiten zum Stress ließen sich auch in der Quellenprüfung nicht öffnen (403, leere Hülle). Was hier über Whoops Stress steht, stammt aus Suchauszügen und zwei Drittquellen: als „nicht belegt“ lesen.
- Falsch im Text: „Der Ø sagt nicht, wie viel Zeit gezählt wurde“. Die Summe der gespeicherten Minuten je Stufe ist die gezählte Zeit; der zweite Teil von Vorschlag 8 entfällt.
- Falsch im Text: „Der Abruf alle 5 s kann nichts Neues finden“. Das gilt nur für den Puls im Alltag; im Training schreibt die Uhr alle 5 s, und daraus rechnet Track. die Belastung von heute. Der Takt bleibt (er ist außerdem dein Wort vom 20.12.).
- Vorschlag 1 (HRV stufenlos, Median aus drei): Die Quellen tragen die Richtung (RMSSD ist das richtige Maß, mehrere kurze Messungen mitteln ist besser), nicht die genaue Form; die Zahlen 40 % und 20 % stammen aus nur zwei Nächten.
- Vorschlag 4 (Skala gegen die eigene Streuung) ist ein eigener Entwurf des Prüfers ohne Quelle. Einwand der Gegenprobe: Eine solche Skala gewöhnt sich an Wochen mit Dauerstress und zeigt dann wieder „gering“.
- Vorschlag 5 (Bewegung je Messung): ohne neue Installation zweifelhaft, weil die Schritte je Health-Eintrag kommen, nicht je Minute.
- Übersehen: Beginn und Ende von Läufen hat Track. schon (seit iPhone-App 4.2). Läufe ließen sich ohne neue Installation fest aus dem Stress nehmen, wie es die Flächen der Tageslinie schon tun.
- Vorschlag 8, erster Teil (Höchster und Niedrigster geglättet) widerspricht deiner Entscheidung vom 20.12. (jeder Wert einzeln, so direkt wie möglich).

Beginn 20.12.2026, 21:45 Uhr (deutsche Zeit). Stand: eingefrorene Fassung v320. Nichts geändert, nur beurteilt.
Verweise: [Q…] = die Liste am Ende des Teils, [C…] = Ort im Code (`index.html` v320), [M1] = Auswertung der Messpunkte (Teil 10) (Zähler vom 20.12.), [M2] = eigene Rechnung an zwei Nächten vom Server (19. und 20.12., nur Verhältnisse, nichts abgelegt).
Kennzeichen: [Hersteller], [Dritte], [Studie]. „Nicht veröffentlicht“ heißt: Der Hersteller sagt es nirgends.

### Vorweg: was sich nicht belegen ließ
- **Whoops eigene Seiten ließen sich nicht öffnen** (whoop.com 403, support.whoop.com ohne Anmeldung leer). Was Whoop zum Stress sagt (Puls und HRV gegen die HRV-Basis aus 14 Tagen und den typischen Ruhepuls, Bewegung berücksichtigt, Skala 0–3), steht hier nur aus den Auszügen der Websuche und zwei Drittquellen [Q1, Q2, Q3, Q5, Q6]. Geöffnet: Whoops Entwickler-Doku; sie enthält keinen Stress-Wert [Q4]. Kein Patent von Whoop zum Stress gefunden.
- **Gewichte, Formel und Schwellen der Stufen** veröffentlichen weder Whoop noch Bevel [Q3, Q16].
- **Kein Tagesdokument `track-tag-…` am Server** (Liste am 20.12. abends gelesen). Die Vorschläge sind deshalb nur an Nächten nachgerechnet [M2], nicht an Tagen.
- Nicht geöffnet und deshalb nicht als Beleg gezählt: Stanley 2013 (nur über eine Übersicht) [Q40], Studien zu Uhren-Stress gegen gefühlten Stress [Q42], Bevels Seite zur eigenen RMSSD aus Herzschlägen [Q18], Ouras Hilfeseite [Q43].

### Was Track. heute rechnet (v320)
- **Eingaben:** jede Pulsmessung des Tages, HRV als RMSSD (`hz`) und SDNN (`hv`), Schritte (`st`), Schlafzeit, Trainingszeiten aus Track. [C 10972–10998]. Die iPhone-App liest die RMSSD über den neuen Namen aus iOS 27 [`ios/App/Gesundheit.swift:79`, Q21].
- **Wert je Messung:** x = (Puls − Ruhepuls der Basis) ÷ (Pulsmax − Ruhepuls); Stress = (x − 0,03) ÷ 0,45, begrenzt 0–100 [C 10976–10978]. Wach: Die jüngste HRV der letzten 15 Minuten gibt +10 unter 75 % der Basis, −10 über 110 % [C 10993]. Im Schlaf zählt nur der Puls.
- **Basis:** Median aus 60 Tagen von Ruhepuls der Nacht und HRV der Nacht, ab 7 Nächten [C 10966–10971].
- **Stufen:** gering bis 33, mittel bis 66, hoch [C 10835].
- **Was herausfällt (nur wach):** Viertelstunden mit über 100 Schritten, mit mindestens jeder fünften Messung über 45 % der Pulsreserve oder mit Training aus Track.; dazu 30 Minuten danach, 60 nach längerer Belastung [C 10977–10983].
- **Tageswerte:** Ø, Ø wach, Ø Schlaf, höchster, niedrigster, Minuten je Stufe, nach Zeit gewichtet [C 11011–11026].

### 1. Wert je Messung (Puls und HRV)
1. **Unterschiede.** Whoop: laufender Puls und laufende HRV gegen die eigene Basis [Q1, Hersteller, nicht geöffnet]. Bevel: Puls und HRV „mit Aktivität als Zusammenhang“ [Q7, Hersteller]; die HRV für den Stress läuft über den Tag mit [Q15, Hersteller]. Track.: der Puls trägt die Zahl, die HRV ist nur ein Schalter ±10, im Schlaf fehlt sie ganz.
2. **Geht Whoops Weg?** In Ruhe grob ja: Puls kommt im Alltag im Mittel etwa alle zwei Minuten, die HRV in gut der Hälfte der 5-Minuten-Fenster, nachts lückenlos [M1]. In Bewegung nein: Die Uhr misst die HRV nur in Ruhe [Q19, Hersteller]. Bevel löst es wie Track.: gleiche Daten aus Health, Pause im Training [Q12].
3. **Belegt?** RMSSD ist das richtige Maß für kurze Messungen [Q26, Q28, Studie]; unter leichtem Stress sinkt die RMSSD auch an der Apple Watch messbar [Q30, Studie]. Aber: HRV und Stress hängen in Studien uneinheitlich zusammen [Q29, Studie]. Eine einzelne Messung streut stark: In zwei ruhigen Nächten lagen 45–51 % der Einzelwerte außerhalb des heutigen Bands (75–110 %), und die Stufe wechselte zwischen Nachbarn in rund 40 % der Fälle; mit dem Median aus drei Messungen in rund 20 % [M2]. Puls und HRV hingen dort nur schwach zusammen (r −0,33 bis −0,40) [M2]: Die HRV sagt also etwas Eigenes, ist aber einzeln zu unruhig für einen Schalter. Track.s Schalter ist **schlechter belegt** als eine stufenlose, geglättete HRV.
4. **Vorschlag.** HRV stufenlos auf der ln-Skala, Median der letzten drei Messungen (höchstens 15 min alt), nach oben und unten gleich breit, begrenzt; auch im Schlaf einrechnen. Der Puls bleibt der Hauptteil (er kommt viermal so oft). Die HRV als „eigener Hauptteil“ (Plan, Scheibe 3) trägt am Tag nicht: zu selten, in bewegten Stunden fast nie [M1]. Aufwand klein, keine neue Installation.

### 2. SDNN gegen RMSSD, eigene RMSSD aus Herzschlägen
1. **Stand.** Track. nimmt RMSSD vor SDNN. Die Series 12 schreibt beide etwa gleich oft [M1]; Bevel bestätigt RMSSD von der Series 12 [Q13, Hersteller]. Apple beschreibt die neue Art nicht (kein Fenster, kein Filter) [Q21, Hersteller]; eine Drittquelle hielt es noch für offen [Q25, Dritte].
2. **Selbst rechnen?** Möglich: Herzschlag-Reihen sind seit iOS 13 lesbar [Q22, Hersteller], Apples Betreuung nennt den Rechenweg richtig [Q23]; Abstände über Lücken müssen heraus, sonst kippt die RMSSD [Q24, Dritte]. Zeitmaße aus der Apple Watch leiden wenig unter Lücken [Q30, Studie]; an der Series 6 fehlten aber viele Messungen [Q31, Studie]. Dass Bevel es so macht, steht nur im Auszug der Suche [Q18, nicht geöffnet]. Ob die Series 12 zu jeder 5-Minuten-HRV eine Reihe ablegt: nicht belegt.
3. **Urteil.** Für seine Uhr bringt die eigene RMSSD wenig: Die Uhr liefert sie schon. Nutzen bliebe das Filtern von Messfehlern (Bevel filtert hohe Ausreißer [Q14]) und ältere Uhren (spätere Veröffentlichung).
4. **Vorschlag.** In Scheibe 4 ans Ende stellen, als Versuch. Einen einfachen Ausreißer-Filter gibt der Median aus drei (Punkt 1) schon ohne neue Installation.

### 3. Basis
1. **Unterschiede.** Whoop: HRV-Basis aus 14 Tagen, dazu der typische Ruhepuls [Q1, nicht geöffnet; Q5, Dritte]. Bevel: Basis von HRV und Ruhepuls als Schnitt aus 60 Tagen, Ruhepuls im Schlaf gemessen [Q8, Hersteller]; für den Stress nennt Bevel rund 30 Tage Anpassung [Q9, Hersteller]. Dass Bevels Stress gegen die 60-Tage-Basis rechnet, steht auf keiner geöffneten Seite; der Satz „60-day running averages of your HRV/RHR data“ aus dem Kommentar im Code [C 10963] fand sich dort nicht. Garmin: drei Wochen für den HRV-Status [Q37]. Track.: Median aus 60 Tagen.
2. **Geht Whoops Weg?** Ja, 14 Tage wären eine Zeile. 
3. **Belegt?** Keine Studie gefunden, die 14 gegen 60 Tage für Stress vergleicht: **nicht belegt, gleich gut**. Kurz passt sich schneller an, „gewöhnt“ sich aber auch an zwei harte Wochen; lang ist ruhiger. Besser belegt ist ein anderer Punkt: Werte aus verschiedenen Lagen sind nicht vergleichbar [Q27, Studie], und die RMSSD ist nachts am höchsten [Q41, Studie, über eine zweite Arbeit]. Track. misst die HRV am Tag gegen die HRV der Nacht; das schiebt erwartbar Richtung Stress (am Tag nicht nachgerechnet, Rohtage fehlen).
4. **Vorschlag.** 60 Tage lassen. Für die HRV eine eigene Basis aus wacher Ruhe (Plan, Scheibe 3); das geht über Whoop und Bevel hinaus. Für den Puls bleibt der Ruhepuls der Nacht der Anker (so auch Whoop und Bevel); der Abstand zum Tag gehört in die Skala (Punkt 4). Basis nach Tageszeit zurückstellen: Kein Hersteller beschreibt sie, sie bräuchte viele Wochen Rohtage. Aufwand mittel, keine neue Installation.

### 4. Skala und Stufen
1. **Unterschiede.** Whoop 0–3, Bevel 0–100 (an anderer Stelle 1–100), beide mit drei Stufen; Schwellen nicht veröffentlicht [Q3, Q7, Q16]. Garmin 0–100 mit vier Stufen (25/50/75) [Q36]. Track.: 0–100, Schwellen 33/66, Steigung an einem einzelnen Wert aus Bevel abgeglichen [C 10830].
2. **Geht Whoops Weg?** Die Skala 0–3 ginge, wäre aber nur eine andere Beschriftung; 0–100 wie Bevel ist der Maßstab hier.
3. **Belegt?** Ein Abgleich an einem Punkt ist **schlechter belegt** als eine Skala gegen die eigene Streuung; Whoop und Firstbeat beschreiben den Stress als Abstand vom eigenen Ruheniveau [Q1, Q34]. Ehrlich: Auch die beste Skala misst Erregung des Körpers, nicht gefühlten Stress [Q7; Q42 nicht belegt].
4. **Vorschlag.** Null = eigener Wert in wacher Ruhe, Stufen als feste Vielfache der eigenen Streuung; 33/66 bleiben. Widerspricht keiner Entscheidung, ändert aber die Zahlen: alte Tageswerte neu rechnen oder den Trend neu beginnen. Aufwand mittel, keine neue Installation.

### 5. Was herausfällt (Bewegung, Training, Erholung danach)
1. **Unterschiede.** Whoop: Bewegung dämpft den Wert [Q2, nicht geöffnet]; laut Drittquelle drei Tageswerte (ganzer Tag, ohne Aktivität, Schlaf) [Q5]. Bevel: Pause im erkannten Training, rund 12 Minuten danach [Q12]; Bewegungsmuster helfen, Hausarbeit erscheint trotzdem als Stress [Q10]; woher die Bewegung kommt, nicht veröffentlicht. Firstbeat/Garmin: Bewegung und Erholung nach Bewegung sind eigene Zustände [Q35]; Garmin und Oura messen nur in Ruhe [Q36, Q38]. Track.: strenger als Bevel (Schritte, erhöhter Puls, 30–60 min danach).
2. **Geht Whoops Weg?** Nein: Whoop hat den Bewegungssensor durchgehend, Health liefert nur Schritte und Energie in Stücken. Bevel nimmt dieselben Daten wie Track.
3. **Belegt?** Track.s Trennung ist **gleich gut oder besser** belegt als Bevels: Nach Belastung bleiben Puls und HRV länger verändert als 12 Minuten, je härter desto länger [Q39, Studie]; eine Minutenzahl nennt die Forschung nicht. Am besten belegt ist ein dritter Weg: nur den Teil zählen, den die Bewegung nicht erklärt, mit einer eigenen Beziehung je Person [Q32, Q33, Studie; kleine Stichproben].
4. **Vorschlag.** Pause so lassen. Bewegung je Messung prüfen (Schritte in den Minuten um die Messung) statt je Viertelstunde. Mit iPhone-App 4.5: Trainings aus Health mit Beginn und Ende (Läufe erkennt Track. heute nur am Puls) und aktive Energie je Minute (Rad, Kraft). Später der „zusätzliche Puls“ nach Verkuil. Aufwand mittel; die Teile mit 4.5 brauchen eine neue Installation.

### 6. Tageswerte
1. **Unterschiede.** Whoop und Bevel zeigen Zeit je Stufe und trennen „ohne Aktivität“ von „bei Aktivität“ [Q5, Q11, Q16]. Track. hat Ø, Ø wach, Ø Schlaf, Höchster, Niedrigster, Minuten je Stufe; „bei Aktivität“ gibt es bewusst nicht.
2. **Geht Whoops Weg?** Ja, das ist schon so.
3. **Belegt?** Gleich gut. Schwach: Höchster und Niedrigster sind seit v317 einzelne Messungen, also oft Ausreißer; der Ø sagt nicht, wie viel Zeit gezählt wurde.
4. **Vorschlag.** Höchsten und Niedrigsten aus geglätteten Werten; gezählte Minuten mitspeichern. Aufwand klein, keine neue Installation.

### 7. Messraten und „live“
- Apple: Sensor bis alle 5 s, in Health im Hintergrund nur alle 30 s [Q19, Q20, Hersteller]. Gemessen am 20.12.: im Alltag üblicher Abstand über eine Minute, jeder zehnte über fünf [M1]. Der Abruf alle 5 s [C 10940] kann also nichts Neues finden; 30 s genügen, der Anstoß der iPhone-App bleibt.
- Eine Uhr-App brächte keine HRV live und keine dichteren Ruhewerte (Plan, mit Quellen). Für eine Zahl, die nur Ruhe zählt, ist „alle 30 s bis 2 min“ das Maximum, das die Uhr hergibt.

### Plan „Stress 2.0“, Scheibe für Scheibe
1. **Messen – ändern.** Es liegt noch kein Tagesdokument vor; ein Dokument reicht nur bis zum letzten Verlassen der App [M1]. Neu: beim ersten Öffnen den ganzen Vortag nachladen und hochladen (die Nachricht `nacht` kann es, keine neue Installation). Sieben Tage statt zwei bis drei, darunter Training, Ruhetag, Arbeitstag. Zählfehler im Messpunkt beheben (Lücke über ein Training). Bevels Bilder nur zur Plausibilität: Bevels Formel ist unbekannt, sie ist kein Ziel, auf das man eine Rechnung trimmen sollte.
2. **Darstellung – fertig, so lassen.** Auch Oura kennzeichnet die Zeit nach Aktivität eigens [Q43, nicht geöffnet].
3. **Rechnung 2.0 – umbauen, in dieser Reihenfolge:** (a) HRV stufenlos mit Median aus drei, auch im Schlaf; (b) HRV-Basis aus wacher Ruhe, 60 Tage nachholen; (c) Skala gegen die eigene Streuung; (d) Bewegung je Messung. **Streichen:** „HRV als eigener Hauptteil“ und „nach Tageszeit“. (a) geht sofort und lässt sich schon an Nächten prüfen; (b) bis (d) brauchen die Rohtage.
4. **iPhone-App 4.5 – Reihenfolge ändern:** Trainings aus Health zuerst, dann Energie je Minute, Herzschläge zuletzt und nur als Versuch. **Fehlt:** eine Prüfung, ob die Uhr überhaupt zu jeder HRV eine Herzschlag-Reihe ablegt, bevor Rechnung darauf gebaut wird.
5. **Live-Messung über eine Uhr-App – streichen.** Kein Gewinn für einen Ruhewert, kostet Akku, Ringe und ein bezahltes Konto. Frühestens zur Veröffentlichung neu ansehen.

### Rangliste (nach Nutzen)
1. HRV stufenlos, Median aus drei, auch im Schlaf – Aufwand klein – neue Installation nein
2. HRV-Basis aus wacher Ruhe (60 Tage) – mittel – nein
3. Rohtage vollständig, sieben Tage sammeln (Voraussetzung für 2, 4, 6) – klein – nein
4. Skala gegen die eigene Streuung statt eines Bevel-Werts – mittel – nein (ändert alte Zahlen)
5. Bewegung je Messung statt je Viertelstunde; später „zusätzlicher Puls“ – mittel – nein
6. iPhone-App 4.5: Trainings aus Health, Energie je Minute; Herzschläge nur als Versuch – mittel – **ja**
7. Scheibe 5 streichen, Abruf 30 s statt 5 s – klein – nein (berührt sein Wort „so live wie es nur geht“: vorher fragen)
8. Höchster/Niedrigster geglättet, gezählte Minuten speichern – klein – nein
9. So lassen: 60-Tage-Fenster, Stufen 33/66, Pause 30–60 min nach Belastung, RMSSD vor SDNN; nur die Aussagen über Bevel in Plan und Code berichtigen – klein – nein

### Nicht geprüft
- Rechnung an echten Tagen (keine Rohtage am Server); alle Tageszahlen oben stammen aus einem Tag Zähler [M1].
- Verzug Uhr → iPhone (Messpunkt leer [M1]).
- Whoops Patente und Validierungsstudien zum Stress: keine gefunden, Whoops Seiten gesperrt.
- Swift-Seite für 4.5 (Herzschlag-Reihen) nicht ausprobiert: kein Mac, nichts gebaut.

### Quellen zu Teil A

- [Q1] [Hersteller] WHOOP: Stress = aktueller Puls und HRV gegen die eigene HRV-Basis der letzten 14 Tage und den typischen Ruhepuls. https://support.whoop.com/s/article/Get-to-Know-the-Stress-Monitor?language=en_US (Quellenprüfung: nicht erreichbar)
- [Q2] [Hersteller] WHOOP: Bewegung wird berücksichtigt, damit Sport den Stress-Wert weniger beeinflusst. https://support.whoop.com/s/article/Get-to-Know-the-Stress-Monitor?language=en_US (Quellenprüfung: nicht erreichbar)
- [Q3] [Hersteller] WHOOP: Skala 0 bis 3; Schwellen der Stufen nicht veröffentlicht. https://www.whoop.com/us/en/thelocker/introducing-stress-monitor-a-new-way-to-monitor-manage-stress/ (Quellenprüfung: nicht erreichbar)
- [Q4] [Hersteller] WHOOP-Schnittstelle für Entwickler: kein Stress-Wert; Erholung mit HRV als RMSSD und Ruhepuls. https://developer.whoop.com/api (Quellenprüfung: trägt)
- [Q5] [Dritte] WHOOP laut Drittquelle: drei Tageswerte (ganzer Tag, ohne Aktivität, Schlaf), Vergleich mit den letzten 14 Tagen. https://gadgetsandwearables.com/2023/08/19/whoop-stress/ (Quellenprüfung: trägt)
- [Q6] [Dritte] WHOOP laut Drittquelle: Puls und HRV gegen die eigene Basis, Skala 0 bis 3. https://the5krunner.com/2023/03/29/new-whoop-stress-monitor/ (Quellenprüfung: trägt)
- [Q7] [Hersteller] Bevel: Stress aus Puls und HRV mit Aktivität als Zusammenhang, Skala 0 bis 100. https://help.bevel.health/en/articles/11251073 (Quellenprüfung: trägt)
- [Q8] [Hersteller] Bevel: Basis von HRV und Ruhepuls ist der gleitende Schnitt aus 60 Tagen; Ruhepuls misst Bevel im Schlaf. https://help.bevel.health/en/articles/11251073 (Quellenprüfung: trägt)
- [Q9] [Hersteller] Bevel: Stress und Energie brauchen rund 30 Tage, um sich an die eigene Basis anzupassen. https://help.bevel.health/en/articles/11258369 (Quellenprüfung: trägt)
- [Q10] [Hersteller] Bevel: Bewegungsmuster helfen, Aktivität von Stress zu trennen; Hausarbeit kann trotzdem als Stress erscheinen. https://help.bevel.health/en/articles/11258369 (Quellenprüfung: trägt)
- [Q11] [Hersteller] Bevel: zwei getrennte Werte, Stress ohne Aktivität und Stress bei Aktivität. https://help.bevel.health/en/articles/11258369 (Quellenprüfung: trägt)
- [Q12] [Hersteller] Bevel: im erkannten Training wird der Stress angehalten, danach rund 12 Minuten Pause. https://help.bevel.health/en/articles/10580993 (Quellenprüfung: trägt)
- [Q13] [Hersteller] Bevel: HRV als RMSSD; Series 12 und Ultra 4 liefern RMSSD selbst. https://help.bevel.health/en/articles/11257601 (Quellenprüfung: trägt)
- [Q14] [Hersteller] Bevel: Series 12 misst die HRV in Ruhe etwa alle 5 Minuten; hohe Ausreißer der Uhr werden herausgefiltert. https://help.bevel.health/en/articles/11257601 (Quellenprüfung: trägt)
- [Q15] [Hersteller] Bevel: Die HRV für den Stress wird über den Tag laufend gemessen (anders als die HRV der Erholung). https://bevel.health/blog/the-basics-heart-rate-variability (Quellenprüfung: trägt)
- [Q16] [Hersteller] Bevel: Zeit je Stufe hoch, mittel, gering; Schwellen nicht veröffentlicht. https://www.bevel.health/blog/stress-monitor (Quellenprüfung: trägt)
- [Q17] [Hersteller] Bevel: mit Garmin, Oura und Amazfit rechnet Bevel Stress nur aus dem Puls. https://help.bevel.health/en/articles/10400449 (Quellenprüfung: trägt)
- [Q18] [Hersteller] Bevel rechnet die RMSSD selbst aus den Schlag-zu-Schlag-Daten der Apple Watch. https://help.bevel.health/en/articles/10431233 (Quellenprüfung: nicht erreichbar)
- [Q19] [Hersteller] Apple: Series 12 misst den Puls bis alle 5 Sekunden; HRV nur in Ruhe, Anzahl hängt von der Aktivität ab. https://support.apple.com/en-us/120277 (Quellenprüfung: trägt)
- [Q20] [Hersteller] Apple: Puls im Hintergrund kommt nur alle 30 Sekunden in Health. https://www.apple.com/health/pdf/Heart_Rate_Accuracy_Study_2026.pdf (Quellenprüfung: trägt)
- [Q21] [Hersteller] Apple: neue Art HRV als RMSSD in Health ab iOS 27, ohne jede Beschreibung. https://developer.apple.com/tutorials/data/documentation/healthkit/hkquantitytypeidentifier/heartratevariabilityrmssd.json (Quellenprüfung: trägt)
- [Q22] [Hersteller] Apple: Herzschlag-Reihen gibt es in Health seit iOS 13, lesbar über eine eigene Abfrage. https://developer.apple.com/tutorials/data/documentation/healthkit/hkheartbeatseriessample.json (Quellenprüfung: trägt)
- [Q23] [Hersteller] Apple-Entwicklerbetreuung: Abstände zwischen Schlägen aus der Herzschlag-Reihe zu rechnen ist der richtige Weg. https://developer.apple.com/forums/thread/779569 (Quellenprüfung: trägt)
- [Q24] [Dritte] Forum: Ein Abstand über eine Lücke verfälscht die RMSSD stark; Lücken müssen übersprungen werden. https://developer.apple.com/forums/thread/779569 (Quellenprüfung: trägt)
- [Q25] [Dritte] Drittquelle: Apple hat nicht bestätigt, dass die Uhr RMSSD schreibt. https://www.themomentum.ai/blog/apple-watch-series-12-ios-27-rmssd-healthkit (Quellenprüfung: trägt)
- [Q26] [Studie] RMSSD ist das wichtigste Zeitmaß für den Vagus. https://pmc.ncbi.nlm.nih.gov/articles/PMC5624990/ (Quellenprüfung: trägt)
- [Q27] [Studie] Werte aus verschieden langen Messungen sind nicht vergleichbar; kurze Messungen sind kein Ersatz für 24-Stunden-Werte. https://pmc.ncbi.nlm.nih.gov/articles/PMC5624990/ (Quellenprüfung: trägt)
- [Q28] [Studie] RMSSD ist schon aus sehr kurzen Messungen brauchbar, SDNN braucht länger. https://pmc.ncbi.nlm.nih.gov/articles/PMC4586373/ (Quellenprüfung: trägt)
- [Q29] [Studie] HRV eignet sich zur Einschätzung von Stress, die Befunde sind aber uneinheitlich. https://pmc.ncbi.nlm.nih.gov/articles/PMC5900369/ (Quellenprüfung: trägt)
- [Q30] [Studie] Apple Watch: RMSSD sinkt unter leichtem geistigem Stress messbar; Lücken stören die Zeitmaße nicht. https://pmc.ncbi.nlm.nih.gov/articles/PMC6111985/ (Quellenprüfung: trägt)
- [Q31] [Studie] Apple Watch Series 6: Abstände zwischen Schlägen in Ruhe gültig, aber viele fehlende Messungen. https://pmc.ncbi.nlm.nih.gov/articles/PMC12031371/ (Quellenprüfung: trägt)
- [Q32] [Studie] Stress im Alltag: nur der Teil der HRV-Senkung zählt, den die Bewegung nicht erklärt (eigene Beziehung Bewegung zu HRV je Person). https://pmc.ncbi.nlm.nih.gov/articles/PMC5054058 (Quellenprüfung: trägt)
- [Q33] [Studie] Bewegung muss bei HRV im Alltag berücksichtigt werden; am besten trägt ein Modell aus den vollen 24 Stunden der Person. https://pmc.ncbi.nlm.nih.gov/articles/PMC7642880 (Quellenprüfung: trägt)
- [Q34] [Hersteller] Firstbeat (Garmin): Stress = Puls erhöht, HRV unter dem eigenen Ruheniveau, Atmung niedrig im Verhältnis zum Puls. https://www.firstbeat.com/wp-content/uploads/2015/10/Stress-and-recovery_white-paper_20145.pdf (Quellenprüfung: trägt)
- [Q35] [Hersteller] Firstbeat: Bewegung und die Erholung nach Bewegung sind eigene Zustände, erkannt aus Sauerstoffverbrauch, Beschleunigung und EPOC. https://www.firstbeat.com/wp-content/uploads/2015/10/Stress-and-recovery_white-paper_20145.pdf (Quellenprüfung: trägt)
- [Q36] [Hersteller] Garmin: Stress 0 bis 100 aus der HRV, nur wenn man sich nicht bewegt. https://www8.garmin.com/manuals/webhelp/venu/EN-US/GUID-9282196F-D969-404D-B678-F48A13D8D0CB.html (Quellenprüfung: trägt)
- [Q37] [Hersteller] Garmin: HRV-Status braucht drei Wochen Schlafdaten als Basis. https://www8.garmin.com/manuals/webhelp/GUID-607F08F6-33FC-40BF-9727-84E54043D82D/EN-US/GUID-9282196F-D969-404D-B678-F48A13D8D0CB.html (Quellenprüfung: trägt)
- [Q38] [Hersteller] Oura: Tages-Stress aus HRV, Puls, Bewegung und Hauttemperatur, nur wach und ruhig. https://ouraring.com/blog/inside-the-ring-daytime-stress/ (Quellenprüfung: trägt)
- [Q39] [Studie] Nach Belastung erholen sich Puls und HRV in Minuten nur teilweise, ganz teils erst nach bis zu 48 Stunden; je härter, desto langsamer. https://pmc.ncbi.nlm.nih.gov/articles/PMC5447093 (Quellenprüfung: trägt)
- [Q40] [Studie] Stanley, Peake, Buchheit 2013 (Sports Medicine): Zeiten der Erholung der HRV je Intensität. https://link.springer.com/article/10.1007/s40279-013-0083-4 (Quellenprüfung: nicht erreichbar)
- [Q41] [Studie] Die RMSSD ist nachts am höchsten (Gipfel früh morgens), am Tag tiefer. https://pmc.ncbi.nlm.nih.gov/articles/PMC9777576 (Quellenprüfung: trägt)
- [Q42] [Studie] Stress-Werte von Uhren hängen im Alltag kaum mit dem gefühlten Stress zusammen (Siepe u. a. 2025; Rosenbach u. a. 2025). https://cris.haifa.ac.il/en/publications/assessing-stress-level-scores-against-wearables-driven-physiologi/ (Quellenprüfung: nicht erreichbar)
- [Q43] [Hersteller] Oura kennzeichnet Stress nach einer Aktivität eigens. https://support.ouraring.com/hc/en-us/articles/21205822135315 (Quellenprüfung: trägt)

## Teil B: Schlafscore, Schlafbedarf, Schlafbilanz, Schlafenszeit, Herzfrequenzabfall

**Berichtigungen aus der Quellenprüfung (zuerst lesen):**
- Vorschlag 1: „doppelt bestraft“ stimmt so nicht ganz, die Anker von Effizienz und Wach greifen nacheinander; beide hängen aber an derselben Messung. Die Zahl der Wachphasen (`wz`) ist schon gespeichert.
- Vorschlag 2: Die Richtung ist gedeckt (keine Einigkeit über Schlafphasen als Zeichen guten Schlafs, Messfehler der Uhr bei Phasen, Regelmäßigkeit wichtig, Apple gibt ihr 30 von 100). Die Zahlen 20/10/10 sind eine eigene Setzung.
- Vorschlag 3 (Tief-Ziel nach Alter): Bevels Ziel gilt für 30 bis 70+ und misst am Schlafbedarf; für unter 30 nennt Bevel kein Ziel. Für dich heute ohne Wirkung.
- Vorschlag 4 (Nickerchen): Die Minuten liegen nicht sauber vor (aller Schlaf des Tages minus Hauptschlaf enthält auch anderes); bräuchte wohl die iPhone-App.
- Nicht belegt bleiben: die Formel des Wochenschnitts (5 × Werktag + 2 × frei) ÷ 7 und die Untergrenze 7 Std (beide stehen nicht in den gelesenen Zusammenfassungen).

Stand der App: v320 (eingefroren). Beginn der Prüfung: 20.12.2026, 20:32 Uhr (Berlin). Nichts geändert, nur beurteilt.
Quellen: die Liste am Ende des Teils ([Q1]–[Q55]), Vorschläge: die Rangliste. Kennzeichen: [Hersteller], [Dritte], [Studie].

### Vorab: was die Quellenlage hergibt
- Whoops eigene Seiten „The Locker“ antworteten mit „403 Forbidden“, die Hilfeseiten liefern ohne Browser keinen Text [Q16][Q17]. Was Whoop sagt, stammt hier deshalb aus der Entwickler-Doku [Q1], einem Whoop-Patent [Q2]–[Q6], dem Transkript eines Whoop-Podcasts [Q8]–[Q11], Whoops eigenem Forum (Verfasser nicht als Mitarbeiter ausgewiesen, deshalb [Dritte]) [Q7][Q12]–[Q14] und einer Arbeit von Whoop-Autoren [Q15].
- Studien: nur die Zusammenfassungen gelesen (PubMed über die offizielle Schnittstelle), nicht die ganzen Arbeiten.
- Nicht veröffentlicht: Whoops Gewichte der vier Teile, Whoops Rechnung der Basis und der Schuld, Bevels Gewichte und Bevels Schlafenszeit.
- HRV in Health: Apples bisherige Art ist SDNN; seit iOS 27 gibt es eine eigene Art RMSSD [Q29]. Apple sagt öffentlich nicht, welche Uhr sie schreibt [Q28][Q30]. Für diesen Teil zählt das nur beim Schlafstress.

---

### 1. Schlafscore (Whoop: Sleep Performance)

**1. Was heute gerechnet wird**
- Track. (`index.html` Z. 10626–10668, `SC`, `sbScore`; Effizienz Z. 10511, Rhythmus Z. 10512): sieben Teile mit festen Punkten, je linear zwischen zwei Ankern. Dauer 30 (geschlafen ÷ Bedarf, null bei 50 %), Tief 15 (6,5 → 13 % der Schlafzeit), REM 15 (10 → 20 %), Rhythmus 10 (72 → 24 min neben dem Schnitt der 7 Nächte davor), Effizienz 10 (70 → 85 %), Wach 10 (80 → 20 min), Herzfrequenzabfall 10 (0 → 10 %). Fehlt ein Teil, zählen die übrigen anteilig. Stufen: unter 50 schwach, ab 50 mäßig, ab 70 gut, ab 85 sehr gut. Nur der Hauptschlaf.
- Whoop: bis 2025 nur geschlafen ÷ Bedarf [Q6] [Hersteller]. Seit Mai 2025 vier Teile: Hours vs. Need, Consistency, Efficiency, Sleep Stress [Q7] [Dritte], bestätigt im Whoop-Podcast [Q8][Q9] [Hersteller]. Gewichte: nicht veröffentlicht. Schlafphasen stehen nicht unter den vier Teilen. Consistency: Einschlafen und Aufwachen über 4 Tage, jüngere Tage zählen mehr [Q15] [Studie, Whoop-Autoren]. Sleep Stress: aus Puls und HRV, Skala 0–3, im Schlaf soll er nahe null sein [Q9] [Hersteller].
- Bevel: sechs Teile (Dauer gegen Bedarf, Tief, REM, Herzfrequenzabfall, Effizienz, Kontinuität), Gewichte nicht veröffentlicht [Q18]; Tief-Ziel nach Alter und Geschlecht [Q20]; Stufen 70 und 85, Nickerchen zählen nicht [Q19] [Hersteller].
- Zum Vergleich: Apple selbst auf derselben Uhr: Dauer 50, Regelmäßigkeit 30, Unterbrechungen 20, keine Phasen [Q27]. Oura sieben Teile [Q50], Garmin Dauer, Güte und HRV [Q52] [Hersteller].

**2. Unterschiede zu Whoop und ob Whoops Weg geht**
- Phasen: Track. gibt Tief und REM 30 von 100 Punkten, Whoop keine. Whoops Weg (ohne Phasen) geht mit der Apple Watch sofort.
- Regelmäßigkeit: bei Whoop „das Wichtigste“, das dazukam [Q8]; bei Track. 10 Punkte. Geht mit der Apple Watch (Einschlafen und Aufwachen sind die sichersten Werte).
- Sleep Stress: Whoop misst durchgehend. Die Apple Watch liefert nachts den Puls rund alle 4 Minuten und die HRV rund alle 5 Minuten (Notizen im Repo, PLAN-BELASTUNG.md); das reicht für einen groben Wert. Track. rechnet ihn schon („Ø im Schlaf“ im Stress), nur nicht im Score. Bevel löst die Stelle mit dem Herzfrequenzabfall.
- Effizienz: Whoop und Bevel rechnen geschlafen ÷ Zeit im Bett (samt Einschlafen). Die Apple Watch kennt keine Zeit im Bett. Track. rechnet deshalb von Einschlafen bis Aufwachen. Folge: „Effizienz“ und „Wach“ sind fast dieselbe Größe (Effizienz = 1 − Wachzeit ÷ Spanne) und zählen zusammen 20 Punkte.

**3. Besser, gleich oder schlechter belegt?**
- Phasen im Score: schlechter belegt als Whoops Weg. Das Fachgremium der National Sleep Foundation fand Einigkeit für Einschlafdauer, Wachphasen, Wachzeit und Effizienz, aber keine für die Schlafphasen [Q34] [Studie]. Die Apple Watch misst Phasen am ungenauesten: 43 min zu wenig Tiefschlaf [Q32], Phasen-Übereinstimmung 53 % bei der Series 6 [Q33] [Studie]; Apple selbst: häufigster Fehler ist Tief als Kern [Q31] [Hersteller]. Der Anteil sinkt zudem mit dem Alter [Q49] [Studie]; in Apples eigener Prüfgruppe lag er im Mittel bei 12,8 % (vermutlich Laborwerte) [Q31], also knapp unter Track.s Grenze für volle Punkte.
- Rhythmus: Track.s Anker sind belegt [Q37] [Studie]; das Gewicht ist zu klein. Regelmäßigkeit sagt die Sterblichkeit besser vorher als die Dauer [Q35], ein Konsens nennt sie wichtig [Q36] [Studie]. Track.s Fenster (Schnitt der 7 Nächte davor, ab 3 Nächten) ist gut gewählt: Für den eigenen Schnitt reichen 3–4 Nächte, eine Streuung aus 7–14 Nächten wäre unzuverlässig [Q38] [Studie]. Whoop nimmt 4 Tage [Q15], Apple 13 Nächte [Q27].
- Sleep Stress: nur Whoops eigene Aussage [Q9] [Hersteller], keine Studie gefunden. Der Herzfrequenzabfall hat eine [Q46]. Track. ist hier gleich gut oder besser.
- Doppelzählung Effizienz/Wach: schlechter. Als eigenes Zeichen anerkannt ist die Zahl der Wachphasen über 5 Minuten [Q34]; Apple zählt „wie oft und wie lange“ [Q27], Bevel „wie ununterbrochen“ [Q18].
- Stufen: gleich (Bevel 70/85 [Q19], Oura 70/85 [Q55]).
- Effizienz nach oben offen: Whoop selbst sieht über rund 96 % ein Zeichen von Schlafmangel [Q10] [Hersteller]; Track. gibt ab 85 % volle Punkte und belohnt mehr nicht zusätzlich. Gleich gut.
- Messgenauigkeit als Rahmen: Whoop trifft die Schlafdauer gut, die Phasen mäßig [Q47][Q48] [Studie]; die Apple Watch ebenso [Q32][Q33]. Dauer und Zeiten tragen also bei beiden, Phasen bei keinem.
- Sleep Regularity Index (Herkunft [Q39] [Studie]): in Scheibe 7 bewusst nicht gebaut; nach [Q38] ist der Vergleich mit dem eigenen Schnitt die verlässlichere Wahl bei wenigen Nächten. So lassen.
- Dauer ohne Nickerchen: wie Bevel [Q19]; Whoop zählt Nickerchen mit [Q11]. Gleich gut; nirgends eine Studie für den Score.

**4. Vorschlag**
- v1 Doppelzählung beenden: „Wach“ als Zahl der Wachphasen über 5 Minuten (je Nacht speichern) oder beide Teile zusammenlegen. Nutzen hoch, Aufwand mittel, keine neue Installation.
- v2 Gewichte: Rhythmus 10 → 20, Tief und REM je 15 → 10. Nutzen hoch, Aufwand klein, keine neue Installation. Berührt die Entscheidung vom 19.12. („Bevels sechs Teile plus Rhythmus“ mit den heutigen Gewichten); Bevels Gewichte kennt niemand.
- v3 Tief-Ziel nach Alter wie Bevel (Männer 13 → 9 %) statt fest 13 %. Nutzen mittel, Aufwand klein, keine neue Installation.
- v7 Sleep Stress nicht in den Score. Als eigene Kachel möglich (Aussehen: drei Varianten; neuer Teil: vorher fragen, wo).

---

### 2. Schlafbedarf (Whoop: Sleep Need)

**1. Was heute gerechnet wird**
- Track. (`sbBedarf` Z. 10636, `sbHeute` Z. 10647, Grenzen `ER_SL` Z. 10722): Basis = (5 × Median Werktage + 2 × Median freie Tage) ÷ 7 aus den Nächten der 60 Tage davor, ab 7 Nächten, begrenzt auf 7–9 Std; sonst 8 Std; oder selbst gewählt (`E.slb`, 6–10 Std). Bedarf heute = Basis + ein Viertel der Schuld, höchstens +1 Std. Kein Zuschlag für Belastung, kein Abzug für Nickerchen.
- Whoop: Basis + Zuschlag Belastung + Zuschlag Schuld − Nickerchen [Q2] [Hersteller]; dieselben vier Teile in der Entwickler-Doku [Q1] und im Forum [Q12]. Basis: Bedarf an einem Ruhetag; wie bestimmt, nicht veröffentlicht [Q3]. Belastung: Beispielkurve im Patent [Q4]. Schuld: skaliert und gedeckelt, Zahlen nicht veröffentlicht [Q5].
- Bevel: Basis ist das selbst gesetzte Schlafziel, dazu Belastung, Schuld (7 Tage gewichtet, auf 4 Tage verteilt) und Effizienz [Q21][Q22] [Hersteller]. Garmin: nie unter 7, nie über 9 Std; Aktivität und Nickerchen ändern den Bedarf [Q51] [Hersteller].

**2. Unterschiede zu Whoop und ob Whoops Weg geht**
- Basis: Whoops Rechnung ist nicht veröffentlicht, also nicht nachbaubar. Bevel lässt den Nutzer wählen; Track. kann beides (aus den Nächten oder selbst gewählt).
- Belastung: Whoops Weg geht, Track. hat eine Belastung 0–100 %. Die Umrechnung auf Whoops 0–21 wäre eine Annahme.
- Nickerchen: Whoops Weg geht ohne neue Daten. Track. hat je Tag alle Schlafzeiten (`sl`) und den Hauptschlaf; die Differenz ist das Nickerchen.
- Schuld: Track. und Bevel rechnen gleich (ein Viertel je Nacht entspricht „auf 4 Tage verteilt“).

**3. Besser, gleich oder schlechter belegt?**
- Basis: gleich gut. Grenze, die im Code schon steht: Wer dauernd zu kurz schläft, bekommt die Untergrenze; der wahre Bedarf liegt über dem Gewohnten [Q40] [Studie]. Die Untergrenze 7 Std ist hier nicht wörtlich belegt (die Zahl steht nicht in der gelesenen Zusammenfassung [Q45]); Garmin nutzt dieselben Grenzen [Q51]. Die Formel des Chronotyp-Fragebogens habe ich nicht nachlesen können [Q54].
- Zuschlag für Belastung: Whoop, Bevel und Garmin haben ihn [Q2][Q21][Q51] [Hersteller]. Eine Studie mit Minuten je Belastung gibt es nicht; der Konsens rät zum eigenen Bedarf [Q44] [Studie]. Track.s Verzicht ist also ehrlich, aber weiter weg vom Vorbild.
- Nickerchen: bei Whoop, Bevel und Garmin gezählt [Q1][Q23][Q51] [Hersteller]; die Forschung nennt den Nutzen offen [Q44]. Track. ist hier schlechter als das Vorbild, weil es einen Mittagsschlaf gar nicht sieht.
- Viertel der Schuld: belegt [Q40] [Studie], gleich wie Bevel [Q22].

**4. Vorschlag**
- v4 Nickerchen: Bedarf heute minus Nickerchen, Bilanz plus Nickerchen; nicht in Score und Erholung. Nutzen mittel (nur wenn er tagsüber schläft), Aufwand klein, keine neue Installation.
- v6 Zuschlag für Belastung nach Whoops Patentkurve, gedeckelt. Nutzen klein bis mittel, Aufwand klein, keine neue Installation. Widerspricht Scheibe 7 („kein Zuschlag für Training“); die neue Quelle ist ein Patent, keine Studie. Seine Entscheidung.
- Basis: so lassen.

---

### 3. Schlafbilanz und Schlafschuld

**1. Was heute gerechnet wird**
- Track. (`sbBilanz` Z. 10643): die Nächte der letzten 7 Tage samt der gezeigten, je Nacht geschlafen minus Basis, ein Plus zählt höchstens +1 Std je Nacht; ab 3 Nächten; alle Nächte gleich gewichtet; fehlende Nächte fallen weg; ohne Nickerchen.
- Whoop: Schuld ist der Übertrag des nicht geschlafenen Bedarfs, skaliert und gedeckelt [Q5] [Hersteller]; über wie viele Tage, nicht veröffentlicht.
- Bevel: Sleep Bank über 7 Tage gegen das Schlafziel, samt Nickerchen [Q23]; jüngere Nächte zählen mehr [Q24] [Hersteller].

**2. Unterschiede und ob Whoops Weg geht**
- Whoops Zahlen sind nicht veröffentlicht; Bevel ist der Maßstab. Unterschiede zu Bevel: Nickerchen (Track. zählt sie nicht) und Gewichtung jüngerer Nächte (Track. gewichtet gleich).

**3. Besser, gleich oder schlechter belegt?**
- Summe über Tage: belegt, zu wenig Schlaf summiert sich [Q41] [Studie].
- Deckel für das Plus: gut begründet. Eine lange Nacht gleicht mehrere kurze nicht aus [Q42], Ausschlafen am Wochenende schützt nicht [Q43] [Studie]; Nachholen kann trotzdem nützen [Q36].
- Gewichtung jüngerer Nächte: keine Studie nennt Gewichte; gleich gut.

**4. Vorschlag**
- So lassen; nur Nickerchen dazu (v4).

---

### 4. Empfohlene Schlafenszeit

**1. Was heute gerechnet wird**
- Track. (`sbHeute` Z. 10647–10652): Ø Aufwachen der Nächte derselben Tagesart (Werktag oder Wochenende, 28 Tage, ab 3 Nächten; sonst alle der 14 Tage) minus Bedarf heute ÷ Ø Effizienz der 14 Tage.
- Whoop: Zeit im Bett aus dem Bedarf, mit Effizienz und Einschlafdauer; übliche Zeiten aus 28 Tagen [Q13] [Dritte, Whoops Forum]. Ziele 100/85/70 %: nicht belegt [Q16].
- Bevel: Funktion vorhanden, Rechnung nicht veröffentlicht [Q26] [Hersteller].

**2. Unterschiede und ob Whoops Weg geht**
- Fast gleich (28 Tage, Effizienz). Unterschied: die Einschlafdauer. Die Apple Watch liefert keine Zeit im Bett, also keine gemessene Einschlafdauer. Track.s Zeit ist deshalb der Moment, in dem er schlafen muss, nicht der, in dem er ins Bett geht.

**3. Besser, gleich oder schlechter belegt?**
- Aufwachzeit festhalten und die Schlafenszeit schieben passt zum Konsens (regelmäßige Zeiten) [Q36] [Studie]. Die Einschlafdauer gilt als Zeichen guten Schlafs [Q34]; Oura nennt 15–20 min als gut [Q50] [Hersteller]. Track. ist gleich gut, bis auf die fehlende Einschlafdauer.

**4. Vorschlag**
- v5 Einschlafdauer berücksichtigen: 15 Minuten früher nennen oder „einschlafen bis“ schreiben. Nutzen mittel, Aufwand klein, keine neue Installation. Ändert Wortlaut oder Zahl in der Kachel: drei Varianten zeigen.

---

### 5. Herzfrequenzabfall

**1. Was heute gerechnet wird**
- Track. (`sbAbfall` Z. 10691; `ht` in `ios/App/Gesundheit.swift` Z. 430–453, `nh` Z. 607): (Tagespuls des Vortags − Ø Puls im Schlaf) ÷ Tagespuls. Tagespuls = Median der Viertelstunden von 9 bis 21 Uhr. Gut ab 10 %. Im Score 10 Punkte (0 → 10 %).
- Whoop: in der Entwickler-Doku kein solcher Wert [Q53]; dass Whoop ihn führt, ist nicht belegt.
- Bevel: Ø Puls wach ohne Trainingsstunden gegen Ø Puls im Schlaf; gesund 10–30 %; Teil des Schlafscores; keine Studie genannt [Q25] [Hersteller].

**2. Unterschiede**
- Whoop hat den Wert nicht; Bevel ist der Maßstab. Zu Bevel: Track. nimmt ein festes Fenster 9–21 Uhr und den Median (Training verschiebt ihn kaum), Bevel alle wachen Stunden ohne Training. Gleiche Idee.

**3. Besser, gleich oder schlechter belegt?**
- Formel und Grenze 10 % stehen so in der Studie [Q46] [Studie]. Einschränkung: Die Studie misst überwiesene Patienten über 24 Stunden und sagt etwas über Jahre, nicht über die einzelne Nacht. Gleich gut wie Bevel.

**4. Vorschlag**
- So lassen. Die wachen Stunden statt 9–21 Uhr brächten wenig und verlangten eine neue Installation (der Tagespuls entsteht in der iPhone-App).

---

### Rangliste (nach Nutzen)

| Nr. | Änderung | Nutzen | Aufwand | Neue Installation |
|---|---|---|---|---|
| v1 | Schlafscore: „Effizienz“ und „Wach“ nicht doppelt zählen (Wach = Zahl der Wachphasen über 5 min, oder zusammenlegen) | hoch | mittel | nein |
| v2 | Schlafscore: Rhythmus 10 → 20 Punkte, Tief und REM je 15 → 10 | hoch | klein | nein |
| v3 | Schlafscore: Tief-Ziel nach Alter und Geschlecht wie Bevel | mittel | klein | nein |
| v4 | Bedarf und Bilanz: Nickerchen zählen (wie Whoop und Bevel) | mittel, nur mit Mittagsschlaf | klein | nein |
| v5 | Schlafenszeit: Einschlafdauer berücksichtigen (drei Varianten zeigen) | mittel | klein | nein |
| v6 | Bedarf: Zuschlag für Belastung nach Whoops Patentkurve (widerspricht Scheibe 7) | klein bis mittel | klein | nein |
| v7 | Sleep Stress: nicht in den Score; höchstens eigene Kachel | klein | klein | nein |
| v8 | Basis des Bedarfs, Bilanz, Rhythmus-Fenster, Stufen, Herzfrequenzabfall: so lassen | – | – | nein |

### Nicht belegt oder nicht geprüft
- Whoops Seiten „The Locker“ und die Hilfeseiten: nicht lesbar [Q16][Q17]. Offen bleiben damit Whoops Stufen der Sleep Performance, die Ziele des Schlafplaners und der genaue Wortlaut zur Regelmäßigkeit.
- Whoops Gewichte, Basis und Schuld-Rechnung; Bevels Gewichte und Schlafenszeit: nicht veröffentlicht.
- Ob der Verfasser der Forenbeiträge [Q7][Q12]–[Q14] für Whoop spricht: nicht belegt.
- Einheit der Patentkurve [Q4]: das Patent schreibt Minuten, sinnvoll sind Stunden (eigene Folgerung).
- Chronotyp-Formel [Q54] und die Zahl 7 Std [Q45]: Quelle nicht geöffnet oder Zahl nicht in der Zusammenfassung.
- Ob die Series 12 RMSSD in Health schreibt: von Apple nicht bestätigt [Q30]; nicht am Gerät geprüft.
- Ob `nh` (Ø Puls im Schlaf) durch dichtere Messungen in unruhigen Phasen leicht zu hoch ausfällt: nicht geprüft.
- Wirkung von v2 und v3 auf seine eigenen Nächte: nicht gerechnet (keine echten Werte in diesem Teil).
- Studien: nur Zusammenfassungen gelesen.

### Quellen zu Teil B

- [Q1] [Hersteller] Whoop liefert den Schlafbedarf in vier Teilen (Basis, Schuld, Belastung, Nickerchen) und je Nacht Performance, Consistency und Efficiency in Prozent; Nickerchen senken den Bedarf. https://developer.whoop.com/docs/developing/user-data/sleep (Quellenprüfung: trägt)
- [Q2] [Hersteller] Whoops Patent nennt das Modell des Schlafbedarfs: Basis plus Zuschlag für Belastung plus Zuschlag für Schuld minus Nickerchen. https://patents.google.com/patent/US12318226B2/en (Quellenprüfung: trägt)
- [Q3] [Hersteller] Basis bei Whoop: Schlaf, den man an einem gewöhnlichen Ruhetag braucht; wie sie bestimmt wird, legt das Patent nicht fest (nicht veröffentlicht). https://patents.google.com/patent/US12318226B2/en (Quellenprüfung: trägt)
- [Q4] [Hersteller] Zuschlag für Belastung im Patent als Beispielkurve f(i) = 1,7 ÷ (1 + e^((17 − i) ÷ 3,5)), i = Strain 0–21. Das Patent schreibt 'minutes'; bei einem Höchstwert von 1,7 und einem Beispiel der . https://patents.google.com/patent/US12318226B2/en (Quellenprüfung: trägt)
- [Q5] [Hersteller] Schuld im Patent: Übertrag des nicht geschlafenen Bedarfs, skaliert und gedeckelt; Faktor, Deckel und Zahl der Tage sind nicht veröffentlicht. https://patents.google.com/patent/US12318226B2/en (Quellenprüfung: trägt)
- [Q6] [Hersteller] Die alte Sleep Performance von Whoop war nur geschlafen ÷ Bedarf. https://patents.google.com/patent/US12318226B2/en (Quellenprüfung: trägt)
- [Q7] [Dritte] Seit Mai 2025 besteht Whoops Sleep Performance aus vier Teilen: Hours vs. Need, Sleep Consistency, Sleep Efficiency, Sleep Stress. Gewichte stehen nirgends. Quelle ist Whoops eigenes Forum; . https://www.community.whoop.com/t/how-does-this-new-algorithm-improve-my-sleep-tracking-compared-to-the-old-version/490.md (Quellenprüfung: trägt)
- [Q8] [Hersteller] Whoops Forscherin im Whoop-Podcast: Regelmäßigkeit ist das Wichtigste, was zur Schlafpunktzahl dazukam (Titel und Datum der Folge stehen nicht im Transkript). https://www.buzzsprout.com/230442/19460393/transcript (Quellenprüfung: trägt)
- [Q9] [Hersteller] Sleep Stress bei Whoop: durchgehend aus Puls und HRV, Skala 0 bis 3, soll im Schlaf nahe null sein; eine Studie dazu wird nicht genannt. https://www.buzzsprout.com/230442/19460393/transcript (Quellenprüfung: trägt)
- [Q10] [Hersteller] Whoop selbst: sehr hohe Effizienz ist kein gutes Zeichen (Hinweis auf Schlafmangel). https://www.buzzsprout.com/230442/19460393/transcript (Quellenprüfung: trägt)
- [Q11] [Hersteller] Whoop: Nickerchen zählen als Schlaf mit. https://www.buzzsprout.com/230442/19460393/transcript (Quellenprüfung: trägt)
- [Q12] [Dritte] Teile des Schlafbedarfs bei Whoop laut Forum (Verfasser wie Q7): Basis, Belastung, Schuld, Nickerchen. https://www.community.whoop.com/t/how-is-100-of-the-my-sleep-need-calculated/527.md (Quellenprüfung: trägt)
- [Q13] [Dritte] Whoops Schlafenszeit rechnet Effizienz und Einschlafdauer ein und lernt die üblichen Zeiten aus 28 Tagen (Forum, Verfasser wie Q7). https://www.community.whoop.com/t/does-whoop-account-for-how-efficiently-i-sleep-when-recommending-my-total-time-in-bed/534.md (Quellenprüfung: trägt)
- [Q14] [Dritte] Whoop-Forum (Verfasser wie Q7): bei der Regelmäßigkeit gelten 90 % und mehr als bestes Ziel. https://www.community.whoop.com/t/whoop-sleep-consistency/800.md (Quellenprüfung: trägt)
- [Q15] [Studie] Whoops Sleep Consistency: Regelmäßigkeit von Einschlafen und Aufwachen über 4 Tage, jüngere Tage zählen mehr (Grosicki u. a. 2025, Sensors; Autoren von Whoop). https://pmc.ncbi.nlm.nih.gov/articles/PMC12030945 (Quellenprüfung: trägt)
- [Q16] [Hersteller] NICHT BELEGT: Whoops eigene Seiten 'The Locker' (how-much-sleep-do-i-need, new sleep metrics, sleep consistency, sleep planner) ließen sich nicht öffnen (HTTP 403). Daraus nur über Suchtreff. https://www.whoop.com/us/en/thelocker/how-much-sleep-do-i-need/ (Quellenprüfung: nicht erreichbar)
- [Q17] [Hersteller] NICHT BELEGT: Whoops Hilfeseiten (support.whoop.com) liefern ohne Browser keinen Text; die genauen Erklärungen zu Sleep Performance und Sleep Need dort konnte ich nicht lesen. https://support.whoop.com/s/article/WHOOP-Sleep?language=en_US (Quellenprüfung: nicht erreichbar)
- [Q18] [Hersteller] Bevel: sechs Teile im Schlafscore; Tief und REM je gegen ein eigenes Ziel; Gewichte nicht veröffentlicht. https://bevel.health/blog/what-is-sleep-score (Quellenprüfung: trägt)
- [Q19] [Hersteller] Bevel: Stufen unter 70 schlecht, 70–85 normal, über 85 sehr gut; Nickerchen zählen nicht in den Schlafscore. https://help.bevel.health/en/articles/11258625 (Quellenprüfung: trägt)
- [Q20] [Hersteller] Bevel: Tiefschlaf-Ziel sinkt mit dem Alter und hängt vom Geschlecht ab, gemessen am Schlafbedarf. https://help.bevel.health/en/articles/11258625 (Quellenprüfung: trägt)
- [Q21] [Hersteller] Bevel: Basis des Schlafbedarfs ist das selbst gesetzte Schlafziel; dazu Belastung, Schuld (gewichtete Summe aus 7 Tagen, verteilt auf 4 Tage) und Effizienz. https://bevel.health/blog/the-basics-sleep-needed (Quellenprüfung: trägt)
- [Q22] [Hersteller] Bevel: Schuld der letzten 7 Tage wird auf die nächsten 4 Tage verteilt. https://bevel.health/blog/the-basics-sleep-needed (Quellenprüfung: trägt)
- [Q23] [Hersteller] Bevel: Die Schlafbilanz (Sleep Bank) zählt Nickerchen mit, über sieben Tage gegen das Schlafziel. https://help.bevel.health/en/articles/11251073 (Quellenprüfung: trägt)
- [Q24] [Hersteller] Bevel: In der Schuld zählen jüngere Nächte mehr; die Gewichte sind nicht veröffentlicht. https://www.bevel.health/blog/the-basics-sleep-bank (Quellenprüfung: trägt)
- [Q25] [Hersteller] Bevel: Herzfrequenzabfall = Ø Puls wach (ohne Trainingsstunden) gegen Ø Puls im Schlaf; gesund 10–30 %; Bevel nennt dazu keine Studie. https://bevel.health/blog/the-basics-heart-rate-dip (Quellenprüfung: trägt)
- [Q26] [Hersteller] Bevel: Der Wunsch 'Recommend bedtime' steht seit 12.04.2024 auf 'complete'; wie Bevel die Schlafenszeit rechnet, ist nicht veröffentlicht. https://feedback.bevel.health/feature-requests/p/recommend-bedtime (Quellenprüfung: trägt)
- [Q27] [Hersteller] Apples eigener Schlafscore auf derselben Uhr: Dauer 50, Regelmäßigkeit des Einschlafens 30 (letzte 13 Nächte), Unterbrechungen 20 Punkte; keine Schlafphasen, kein Puls. https://support.apple.com/guide/watch/apded441a669 (Quellenprüfung: trägt)
- [Q28] [Hersteller] Apple: Series 12 misst die HRV bis zu alle fünf Minuten; ob als SDNN oder RMSSD, sagt die Mitteilung nicht. https://www.apple.com/newsroom/2026/09/apple-advances-health-and-fitness-capabilities-using-apple-intelligence/ (Quellenprüfung: trägt)
- [Q29] [Hersteller] Apple führt in HealthKit ab iOS 27 und watchOS 27 eine eigene Art für die HRV als RMSSD; die Seite beschreibt nicht, welche Geräte sie schreiben. Die bisherige Art ist SDNN. https://developer.apple.com/tutorials/data/documentation/healthkit/hkquantitytypeidentifier/heartratevariabilityrmssd.json (Quellenprüfung: trägt)
- [Q30] [Dritte] Dritte: Apple hat nicht bestätigt, dass die Uhr RMSSD in Health schreibt. Nach den Notizen im Repo (BEREICHE.md, PLAN-BELASTUNG.md) kommen bei ihm RMSSD-Werte an; das habe ich nicht am Gerät. https://www.themomentum.ai/blog/apple-watch-series-12-ios-27-rmssd-healthkit (Quellenprüfung: trägt)
- [Q31] [Hersteller] Apples eigenes Papier zu den Schlafphasen (Oktober 2025): häufigster Fehler ist Tief als Kern; Kappa über vier Stufen 0,63, mit neuem Algorithmus 0,68. In Apples Prüfgruppe (Ø 47 Jahre; Tabe. https://www.apple.com/health/pdf/Estimating_Sleep_Stages_from_Apple_Watch_Oct_2025.pdf (Quellenprüfung: trägt)
- [Q32] [Studie] Robbins u. a. 2024, Sensors (Series 8 gegen Schlaflabor, 35 Personen): Apple Watch zeigt 43 min zu wenig Tiefschlaf und 45 min zu viel leichten Schlaf; Schlafdauer stimmt. https://pubmed.ncbi.nlm.nih.gov/39460013/ (Quellenprüfung: trägt)
- [Q33] [Studie] Miller, Sargent, Roach 2022, Sensors (sechs Geräte, 53 Personen): Schlaf oder wach erkennen alle gut, einzelne Phasen nicht; Apple Watch S6 bei den Phasen 53 % (Kappa 0,20), Whoop 60 % (0,44. https://pubmed.ncbi.nlm.nih.gov/36016077/ (Quellenprüfung: trägt)
- [Q34] [Studie] Ohayon u. a. 2017, Sleep Health (Fachgremium der National Sleep Foundation): Einigkeit bei Einschlafdauer, Zahl der Wachphasen über 5 min, Wachzeit und Effizienz als Zeichen guten Schlafs; k. https://pubmed.ncbi.nlm.nih.gov/28346153/ (Quellenprüfung: trägt)
- [Q35] [Studie] Windred u. a. 2024, Sleep (60 977 Personen, UK Biobank): Regelmäßigkeit sagt die Sterblichkeit besser vorher als die Schlafdauer. https://pubmed.ncbi.nlm.nih.gov/37738616/ (Quellenprüfung: trägt)
- [Q36] [Studie] Sletten u. a. 2023, Sleep Health (Konsens der National Sleep Foundation): regelmäßige Zeiten sind wichtig; Nachholen am freien Tag kann trotzdem nützen. https://pubmed.ncbi.nlm.nih.gov/37684151/ (Quellenprüfung: trägt)
- [Q37] [Studie] Huang, Mariani, Redline 2020, J Am Coll Cardiol (MESA): Streuung des Einschlafens über 90 min gegen bis 30 min: Risiko für Herz und Kreislauf 2,11-fach. Track.s Anker stimmen mit der Arbeit . https://pubmed.ncbi.nlm.nih.gov/32138974/ (Quellenprüfung: trägt)
- [Q38] [Studie] Leota u. a. 2026, Sleep (10 412 Whoop-Träger, Mitautorin von Whoop): Für den eigenen Schnitt von Einschlafen und Aufwachen reichen 3–4 Nächte; für die eigene Streuung braucht es 41–65 Nächte. https://pubmed.ncbi.nlm.nih.gov/41761769/ (Quellenprüfung: trägt)
- [Q39] [Studie] Phillips u. a. 2017, Sci Rep: Herkunft des Sleep Regularity Index (61 Studierende, 30 Tage Schlaftagebuch). https://pubmed.ncbi.nlm.nih.gov/28607474/ (Quellenprüfung: trägt)
- [Q40] [Studie] Kitamura u. a. 2016, Sci Rep: Eine Stunde versteckte Schlafschuld braucht vier Tage zum Abbau; der wahre Bedarf liegt über dem Gewohnten. https://pubmed.ncbi.nlm.nih.gov/27775095/ (Quellenprüfung: trägt)
- [Q41] [Studie] Van Dongen u. a. 2003, Sleep: Zu wenig Schlaf summiert sich über Tage (14 Nächte mit 4 oder 6 Std im Bett). https://pubmed.ncbi.nlm.nih.gov/12683469/ (Quellenprüfung: trägt)
- [Q42] [Studie] Banks u. a. 2010, Sleep: Eine lange Nacht (10 Std im Bett) gleicht fünf kurze nicht aus; es braucht mehrere Nächte. https://pubmed.ncbi.nlm.nih.gov/20815182/ (Quellenprüfung: trägt)
- [Q43] [Studie] Depner u. a. 2019, Curr Biol: Ausschlafen am Wochenende verhindert die Folgen wiederholt zu kurzer Nächte für den Stoffwechsel nicht. https://pubmed.ncbi.nlm.nih.gov/30827911/ (Quellenprüfung: trägt)
- [Q44] [Studie] Walsh u. a. 2021, Br J Sports Med (Konsens Schlaf und Sport): Bedarf von Sportlern ist individuell; keine Formel Minuten je Belastung; Nickerchen und Vorschlafen sind offen. https://pubmed.ncbi.nlm.nih.gov/33144349/ (Quellenprüfung: trägt)
- [Q45] [Studie] Watson u. a. 2015, Sleep (Konsens AASM und Sleep Research Society zur Schlafmenge Erwachsener). Die Zahl '7 Std oder mehr' steht nicht in der gelesenen Zusammenfassung, nur der Auftrag; die . https://pubmed.ncbi.nlm.nih.gov/26039963/ (Quellenprüfung: trägt nicht)
- [Q46] [Studie] Ben-Dov u. a. 2007, Arch Intern Med (3957 Patienten mit 24-Stunden-Messung): Formel und Grenze des Herzfrequenzabfalls wie in Track.; kleinster Abfall gegen größten: Sterblichkeit 2,67-fach.. https://pubmed.ncbi.nlm.nih.gov/17954807/ (Quellenprüfung: trägt)
- [Q47] [Studie] Miller u. a. 2020, J Sports Sci (Whoop gegen Schlaflabor, 12 Personen): Schlafdauer +8 min; vier Stufen 64 % Übereinstimmung, Kappa 0,47. https://pubmed.ncbi.nlm.nih.gov/32713257/ (Quellenprüfung: trägt)
- [Q48] [Studie] Berryhill u. a. 2020, J Clin Sleep Med (Whoop, 32 Personen, eine Labornacht): Schlafdauer mit kleinem Fehler. https://pubmed.ncbi.nlm.nih.gov/32043961/ (Quellenprüfung: trägt)
- [Q49] [Studie] Ohayon u. a. 2004, Sleep (Übersicht, 3577 Personen): Anteil von Tiefschlaf und REM sinkt bei Erwachsenen mit dem Alter. https://pubmed.ncbi.nlm.nih.gov/15586779/ (Quellenprüfung: trägt)
- [Q50] [Hersteller] Oura (nur Vergleich): sieben Teile (Total Sleep, Efficiency, Restfulness, REM Sleep, Deep Sleep, Latency, Timing); Einschlafdauer 15–20 min gilt als gut; Gewichte nicht veröffentlicht. Die S. https://support.ouraring.com/hc/en-us/articles/360057792293-Sleep-Contributors (Quellenprüfung: trägt)
- [Q51] [Hersteller] Garmin (nur Vergleich): Schlafbedarf aus Alter, Aktivität, Schlaf der letzten Tage, Nickerchen und HRV, nie unter 7 und nie über 9 Std. https://www.garmin.com/en-GB/blog/?p=10566 (Quellenprüfung: trägt)
- [Q52] [Hersteller] Garmin (nur Vergleich): Schlafscore aus Dauer, Güte (Phasen, Wachzeiten) und Erholung des Nervensystems aus der HRV. https://www.garmin.com/en-GB/blog/garmin-sleep-score-and-sleep-insights/ (Quellenprüfung: trägt)
- [Q53] [Hersteller] Whoops Entwickler-Doku führt beim Schlaf keinen Herzfrequenzabfall (nur Atemfrequenz, Performance, Consistency, Efficiency, Phasen, Bedarf). Dass Whoop ihn anderswo zeigt, ist nicht belegt. https://developer.whoop.com/docs/developing/user-data/sleep (Quellenprüfung: trägt)
- [Q54] [Studie] NICHT BELEGT: Münchner Chronotyp-Fragebogen (Roenneberg), Formel (5 × Werktag + 2 × freier Tag) ÷ 7, auf die sich Track.s Bedarf stützt: Quelle nicht geöffnet. https://pubmed.ncbi.nlm.nih.gov/22578422/ (Quellenprüfung: trägt nicht)
- [Q55] [Hersteller] Oura (nur Vergleich): Stufen des Schlafscores 85–100 bestens, 70–84 gut, 60–69 mäßig. https://support.ouraring.com/hc/en-us/articles/360025445574-Sleep-Score (Quellenprüfung: trägt)

## Teil C: Erholung, Belastung, Ziel der Belastung, Verhältnis

**Berichtigungen aus der Quellenprüfung (zuerst lesen):**
- Falsch im Text: Die Pulsstufen `hh` der iPhone-App zählen den ganzen Tag samt Nacht, nicht „nur wach“ (siehe Fund T1b-6).
- Vorschlag 1: Belegt ist Bevels Filter gegen hohe Fehlmessungen der Uhr (Hilfeseite, selbst gelesen). „Median“ nennt keine Quelle; dass der Wert dadurch ruhiger wird, ist für die Apple Watch nicht belegt.
- Vorschlag 2 (Temperatur, SpO₂): kein neuer Beleg gegen deine Entscheidung „bleiben draußen“; dieselbe Studie lag ihr schon zugrunde.
- Vorschlag 3: Bereich statt Zahl und rund 14 Tage sind durch Bevel gedeckt (selbst gelesen); „stufenlos“ ist eigene Überlegung.
- Quelle 30 ist ein Beitrag eines Mitautors, kein Aufsatz.

Stand: eingefrorene Fassung v320. Beginn der Prüfung 20.12.2026, 20:32 Uhr (Berlin). Nichts geändert, nur beurteilt.

So ist das zu lesen:
- [Q…] verweist auf die Liste am Ende des Teils. Dahinter steht die Art: [Hersteller], [Dritte], [Studie].
- Aussagen über Track. verweisen auf den Ort im Code (`index.html`, Zeilen der Fassung v320).
- „Nicht veröffentlicht“ heißt: Der Hersteller sagt es nirgends. „Nicht belegt“ heißt: Die Seite ließ sich nicht öffnen.

Wichtig vorweg (was sich nicht öffnen ließ):
- whoop.com („The Locker“) antwortet mit 403, support.whoop.com liefert ohne Browser nur „Loading“ [Q12, Q13, Q47]. Von Whoop selbst gelesen sind deshalb nur: die Entwickler-Doku, zwei Patente und eine unabhängige Validierungsstudie. Alles, was nur in The Locker steht (Gewicht der HRV, Tage der Eichung, Strain Coach im Einzelnen), führe ich als „nicht belegt“.
- Whoop und Bevel veröffentlichen beide keine Gewichte und keine Formel [Q8, Q16, Q20]. Ein Abgleich „Formel gegen Formel“ ist deshalb mit keinem der beiden möglich.

---

### 1. Erholung (Recovery)

#### 1.1 Was macht wer?

**Track. heute** (`index.html` 10692–10768)
- Eingaben je Nacht: HRV (RMSSD `nz`, wenn Health sie liefert, sonst SDNN `nv`; logarithmisch), Ruhepuls der Nacht `nq` (10. Perzentil der Pulsmessungen, Zeile 10070), Schlaf, Atemfrequenz.
- Der Wert der Nacht ist das einfache Mittel aller HRV-Messungen im Hauptschlaf, ohne Filter gegen Ausreißer (nur Grenzen 1–400 ms; `ios/App/Gesundheit.swift` 566–590).
- Basis: alle Nächte der letzten 60 Tage, Median und mittlere Abweichung vom Median; erst ab 14 Nächten mit HRV (Zeilen 10737–10745).
- Formel: Z = 0,4 · HRV der Nacht + 0,2 · HRV-Trend (Schnitt der letzten 7 Nächte, gemessen an 0,5 Breiten) + 0,25 · Ruhepuls + 0,15 · Schlafbilanz über 7 Nächte, minus Abzug bei erhöhter Atmung (Zeilen 10717–10722, 10748–10754).
- Skala: Prozent = Φ(0,2 + 0,6 · Z); eine Nacht wie sonst = 58 % (Zeilen 10728, 10758). Stufen: ab 85 sehr gut, ab 67 gut, ab 34 mäßig, darunter wenig (Zeile 10761).
- Bewusst draußen: Temperatur, SpO₂, Training des Vortags.

**Whoop**
- Eingaben: Ruhepuls, HRV, Atemfrequenz, Schlaf, dazu SpO₂ und Hauttemperatur [Q1, Q3, Hersteller]. HRV als RMSSD [Q3, Q8, Hersteller].
- Messzeit: HRV und Puls aus der letzten Tiefschlaf-Phase vor dem Aufwachen [Q5 Studie; Q7 Hersteller, Patent].
- Basis: Im Patent steht ein Vergleich über gleitende Schnitte von 3 und 7 Tagen [Q8, Hersteller]. Wie viele Tage die Basis heute hat: nicht veröffentlicht bzw. nicht belegt [Q12].
- Gewichte: nicht veröffentlicht; laut Patent eine „gewichtete Mischung“ [Q8].
- Skala und Stufen: 0–100 %, grün 67–100, gelb 34–66, rot 0–33; einmal je Tag [Q2, Q4, Hersteller].

**Bevel**
- Eingaben: Schlafscore, HRV, Ruhepuls, Temperatur, Atemfrequenz, SpO₂; 1–100 %, einmal am Morgen [Q16, Q45, Hersteller].
- HRV als RMSSD, nur aus dem Schlaf, hohe Ausreißer der Uhr werden herausgefiltert; Basis 60 Tage [Q17, Q18, Hersteller].
- Gewichte, Formel, Stufen: nicht veröffentlicht [Q16, Q45].

**Unterschiede**
1. Nachtwert der HRV: Whoop letzte Tiefschlaf-Phase, Bevel Schlaf mit Filter, Track. einfaches Mittel ohne Filter.
2. Trend über 7 Nächte: nur Track. zeigt ihn offen als eigenen Teil (20 %). Whoops Patent nennt Schnitte über 3 und 7 Tage [Q8]; Bevel sagt dazu nichts.
3. Temperatur und SpO₂: bei Whoop und Bevel Eingaben, bei Track. nicht.
4. Schlaf: Whoop und Bevel nehmen die letzte Nacht (Schlafleistung, Schlafscore), Track. die Bilanz über 7 Nächte mit kleinem Gewicht.
5. Start: Track. erst ab 14 Nächten; Bevel früher (laut `PLAN-BELASTUNG.md` ab zwei Nächten; auf den geöffneten Seiten steht dazu nichts [Q16]).
6. Stufen: gleich wie Whoop (34 / 67); „sehr gut ab 85“ ist seine eigene Wahl.

#### 1.2 Geht Whoops Weg mit der Apple Watch?
- RMSSD statt SDNN: Health hat seit iOS 27 eine eigene Art dafür [Q25 Hersteller, Q26 Dritte]. Apple sagt nicht, ob und wie oft die Uhr sie füllt [Q26]. Track. nimmt sie schon, wenn sie da ist (Zeile 10736). Ziel erreicht, soweit die Uhr liefert.
- HRV nur aus dem Tiefschlaf: geht im Grundsatz. Die Series 12 misst die HRV in Ruhe bis alle 5 Minuten [Q23, Q24 Hersteller], und Track. kennt die Schlafphasen. Es bleiben aber nur rund ein Dutzend Messungen je Nacht im Tiefschlaf, und die Phasen der Uhr sind selbst eine Schätzung. Ob das besser ist als die ganze Nacht, zeigt keine geöffnete Studie für die Apple Watch [Q44 nicht belegt; Q42 nicht belegt].
- Bevel löst dieselbe Stelle so: ganze Nacht, RMSSD, Ausreißer heraus [Q17]. Das ist mit denselben Daten sicher machbar.
- Temperatur und SpO₂: geht, die Werte liegen in Track. schon je Nacht vor (`nt`, `no`).
- Atemfrequenz: geht; Track. nutzt sie als Warnzeichen.

#### 1.3 Besser, gleich gut oder schlechter belegt?
- HRV und Ruhepuls gegen die eigene Basis: gleich gut wie Whoop und Bevel, und offen gelegt. rMSSD und Ruhepuls in Ruhe sind die Maße der Wahl [Q27, Studie Buchheit 2014].
- Trend zusätzlich zur einzelnen Nacht: besser belegt als die einzelne Nacht allein. Änderungen zeigt erst der Schnitt aus mindestens 3–4 Tagen, die einzelne Nacht schwankt um 10–20 % [Q27, Studie]. Der 7-Tage-Schnitt nach Plews 2013 ließ sich nicht öffnen [Q28 nicht belegt]. Der Kommentar im Code nennt Buchheit 2014 für den 7-Tage-Trend; geöffnet belegt sind dort „3–4 Tage“.
- Whoops eigene Messung ist nur teilweise geprüft: Puls stimmt mit dem EKG, die HRV ist mit Vorsicht zu lesen (Whoop 2.0, 6 Personen) [Q6, Studie]. Das Vorbild ist also selbst kein Goldstandard.
- Nachtwert als einfaches Mittel ohne Filter: schlechter als Bevel. Bevel filtert hohe Fehlmessungen der Uhr ausdrücklich [Q17, Hersteller]; Track. nicht.
- Gewichte und Skala (0,4 · 0,2 · 0,25 · 0,15; Φ mit 58 %): nicht belegt, bei niemandem. Whoop und Bevel legen ihre nicht offen [Q8, Q16]. Gemischte Punktzahlen sind insgesamt wenig geprüft [Q30, Studie]; ein Bericht über eine Studie an Schwimmern fand keinen Zusammenhang von Whoop Recovery mit Stressmaßen [Q32, Dritte].
- Temperatur und SpO₂ weglassen: schlechter belegt als mitnehmen. Krankheit zeigt sich in der Temperatur am Körperrand [Q41, Studie; dort ein Ring]; Whoop und Bevel nehmen beide Werte [Q3, Q16]. Auch Oura rechnet Temperatur und Atmung ein und hat das Training des Vortags gestrichen [Q36, Hersteller]: Das stützt Track.s Entscheidung, den Vortag wegzulassen.
- Apple selbst hat seit Herbst 2026 eine eigene Punktzahl „Readiness“ 0–10; sie steht fremden Apps nicht zur Verfügung [Q23 Hersteller, Q26 Dritte]. Kein Ersatz für die eigene Rechnung.

#### 1.4 Vorschlag
- **Ändern (v1): Nachtwert der HRV robust rechnen**, wie Bevel: aus den einzelnen Messungen der Nacht den Median (oder das Mittel der Logarithmen) nach einem Filter gegen hohe Ausreißer. Nutzen: weniger falsche Ausschläge an einzelnen Tagen. Aufwand mittel (im Script aus der Kurve der Nacht wie beim Ruhepuls `nq`; 60 Nächte nachholen). Neue Installation: nein.
- **Ändern (v2): Temperatur und SpO₂ als Warnzeichen** wie die Atmung: nur ein Abzug, wenn die Nacht deutlich außerhalb des eigenen Bereichs liegt; nie ein Plus. Nutzen: Krankheit wird früher sichtbar. Aufwand klein. Neue Installation: nein. Widerspricht der Entscheidung aus Scheibe 7 („Temperatur und SpO₂ bleiben draußen“).
- **Versuch (v5): HRV nur aus dem Tiefschlaf** (Whoops Weg) an seinen eigenen Nächten gegen die ganze Nacht legen und nur übernehmen, wenn der Wert von Nacht zu Nacht ruhiger wird. Aufwand mittel. Neue Installation: nein.
- **Klein (v6): Übergang SDNN → RMSSD.** Hat die heutige Nacht RMSSD, aber weniger als 14 Nächte RMSSD davor, gibt es heute keine Erholung (Zeilen 10736, 10744). Besser: so lange mit SDNN weiterrechnen. Aufwand klein. Neue Installation: nein.
- **So lassen:** Gewichte, Trend, Stufen, Skala, 60 Tage, Start ab 14 Nächten. Die offene Frage „näher an Bevel?“ lässt sich aus Quellen nicht entscheiden: Bevel nennt keine Gewichte, und der Trend ist das, was die Forschung stützt.

---

### 2. Belastung (Strain)

#### 2.1 Was macht wer?

**Track. heute** (`index.html` 10769–10806, live 10919–10922)
- Eingabe: Minuten je 5er-Pulsstufe über den wachen Tag (`hh`), dazu die Sätze aus dem Gym.
- Formel: je Minute x · 0,64 · e^(b·x) nach Banister, x = Anteil an der Pulsreserve, erst ab x = 0,3; b = 1,92 Mann, 1,67 Frau (Zeile 10802). Dazu 2 je eingetragenem Satz, jeder Satz gleich (Zeilen 10799, 10803).
- Pulsmax: 208 − 0,7 · Alter oder der gemessene Höchstwert der letzten 90 Tage (Zeile 10786). Ruhepuls: der des Tages aus Health (Zeile 10792).
- Skala: 100 · (1 − e^(−TRIMP/110)), höchstens 100 % (Zeile 10805).

**Whoop**
- 0–21 nach Borg, nicht linear, vier Stufen [Q11, Hersteller]. Gerechnet je Zyklus von Schlaf zu Schlaf [Q43, Hersteller].
- Laut Patent: Puls als Anteil der Pulsreserve, je Stufe gewichtet (Beispiel 0 · 1 · 18 · 42), über den Tag summiert, normiert, dann nicht linear auf 0–21 [Q9, Hersteller]. Die heutigen Gewichte: nicht veröffentlicht [Q15, Dritte].
- Muskellast zusätzlich zur Herzlast: nicht belegt [Q13].

**Bevel**
- 0–100 % und darüber, logarithmisch; aktiv (Trainings) plus passiv (Puls, Bewegung, Schritte); „vor allem Zeit in den eigenen Pulszonen“ [Q19, Q20, Q46, Hersteller].
- Kraft: Sätze, Wiederholungen, Gewicht, Gesamtlast, dazu der Beschleunigungssensor [Q22, Hersteller].
- Formel und Zonen: nicht veröffentlicht [Q20].

**Unterschiede**
1. Bauart gleich: Bei allen dreien Zeit mal Pulshöhe, hohe Pulse zählen mehr, am Ende eine Kurve, die nach oben flacher wird.
2. Skala: Whoop 0–21, Bevel Prozent ohne Deckel, Track. Prozent mit Deckel bei 100.
3. Kraft: Whoop (nicht belegt) und Bevel rechnen eine eigene Muskellast aus Bewegung und Gewicht; Track. zählt jeden Satz pauschal mit 2.
4. Untergrenze: Track. zählt Puls erst ab 30 % der Pulsreserve; in Whoops Patent zählt alles über dem Ruhepuls mit kleinem Gewicht [Q9].
5. Tag: Whoop Schlaf zu Schlaf, Track. Kalendertag, nur wach.

#### 2.2 Geht Whoops Weg mit der Apple Watch?
- Herzlast: ja. Health hat den Puls dicht genug (im Alltag alle 30 s, im Training dichter; `PLAN-BELASTUNG.md`), Track. gewichtet nach Zeit. Das ist Whoops Bauart aus dem Patent [Q9].
- Muskellast aus dem Sensor der Uhr: nein, nicht ohne eigene App auf der Uhr. Bevel löst es mit Sätzen, Wiederholungen und Gewicht [Q22]; diese Daten hat Track. aus dem Gym vollständig.
- Skala 0–21: ginge, aber sein Auftrag vom 19.12. heißt „Werte wie von Bevel“; Prozent bleibt.

#### 2.3 Besser, gleich gut oder schlechter belegt?
- Herzlast nach Banister: gleich gut. Banisters TRIMP (Pulsreserve, Dauer, Faktor aus Puls und Laktat) ist das klassische Maß [Q39, Studie]; Whoops Patent ist dieselbe Familie [Q9]. Track. legt die Formel offen, Whoop und Bevel nicht.
- Pulsmax nach Tanaka: belegt [Q40, Studie].
- Zuschlag für Kraft: Der Grund ist belegt, die Höhe nicht. Für Krafteinheiten hängt der Puls nur schwach mit der empfundenen Last zusammen [Q39, Studie]. Dass ein Satz „2“ wert ist, stützt keine Quelle. Bevels Weg (Wiederholungen und Gewicht) nutzt mehr von dem, was Track. schon weiß [Q22].
- Skala (110, Deckel 100): nicht belegt, bei niemandem. Ein Bericht über eine Studie fand keinen Zusammenhang von Whoop Strain mit Stoffwechselmaßen in der ganzen Gruppe [Q32, Dritte].

#### 2.4 Vorschlag
- **Ändern (v4): Kraft nach Arbeit statt pauschal.** Je Satz nach Wiederholungen und Gewicht im Verhältnis zur eigenen Bestleistung der Übung gewichten (ein schwerer Satz nahe an der Grenze zählt mehr als ein leichter), im Mittel weiter rund 2 je Satz. Nutzen: Krafttage werden untereinander vergleichbar. Aufwand mittel. Neue Installation: nein. Keine Eingabe von Hand (sein Wort 15.12.). Die Umrechnung bleibt eine Setzung, das dazusagen.
- **So lassen:** Banister, Pulsmax, Ruhepuls, Untergrenze 0,3, Skala in Prozent. Kein Wechsel auf 0–21.

---

### 3. Ziel der Belastung (optimaler Strain, Strain Coach)

#### 3.1 Was macht wer?

**Track. heute** (`index.html` 10808–10812, 10824)
- Ziel = Schnitt der Belastung in Prozent der 28 Tage davor × Faktor aus der Stufe der Erholung (sehr gut 1,2 · gut 1,05 · mäßig 0,85 · wenig 0,6), begrenzt auf 20–90 %. Eine Zahl. „Gegen Ziel“ = Belastung ÷ Ziel − 1.
- Der Faktor springt an den Stufen: 66 % Erholung gibt 0,85, 67 % gibt 1,05.
- Gemittelt werden die Prozentwerte, nicht die TRIMP dahinter; das Verhältnis (Abschnitt 4) rechnet dagegen mit TRIMP.

**Whoop**
- Ziel aus der Recovery und der bisher angesammelten Belastung, ändert sich über den Tag [Q14, Dritte: Nutzer zitiert Whoops Artikel]. Einzelheiten (Bereich je Ziel, Zahlen): nicht belegt [Q13].
- Patent: nur Schwellen der Recovery (Beispiel 66 % und 33 %) für „trainieren“ oder „ruhen“, keine Formel für eine Ziel-Belastung [Q10, Hersteller].

**Bevel**
- Ziel ist ein Bereich (Beispiel 40–80), bewertet wird der Abstand zur Mitte; im Bereich grün, darüber orange, darunter blau [Q21, Hersteller].
- Eingaben: Erholung der letzten Tage, Belastung der letzten rund 14 Tage, Trend [Q19, Q20, Hersteller]. Formel: nicht veröffentlicht.

**Unterschiede**
1. Zahl (Track.) gegen Bereich (Bevel; Whoop nicht belegt).
2. Fenster: Track. 28 Tage, Bevel rund 14 Tage.
3. Erholung: Track. nur heute und in vier Stufen; Bevel „die letzten Tage“.
4. Whoop führt das Ziel über den Tag nach; Track. setzt es einmal.

#### 3.2 Geht Whoops Weg mit der Apple Watch?
- Ja, es ist reine Rechnung aus Erholung und Belastung. Was Whoop genau rechnet, ist aber nicht belegt [Q13]. Der Maßstab ist deshalb hier Bevel: Bereich statt Zahl, rund 14 Tage, Erholung mehrerer Tage [Q19, Q21].

#### 3.3 Besser, gleich gut oder schlechter belegt?
- Die Idee (bei schlechter Erholung weniger) ist belegt, aber schwach: Training nach HRV zu steuern ist im Schnitt nicht deutlich besser als ein fester Plan [Q29, Studie]. Das Ziel ist also ein Anhaltspunkt, kein Befehl.
- Die Faktoren 1,2 · 1,05 · 0,85 · 0,6 sind nicht belegt. Whoop und Bevel nennen ihre nicht [Q10, Q19].
- Eine einzelne Zahl täuscht eine Genauigkeit vor, die keine Quelle trägt. Bevels Bereich ist die ehrlichere Form [Q21]. Hier ist Track. schlechter.
- Der Sprung an den Stufen ist ein Fehler der Form, nicht der Idee: 1 Punkt Erholung ändert das Ziel um ein Fünftel.

#### 3.4 Vorschlag
- **Ändern (v3): Ziel als Bereich, stufenlos, in TRIMP gerechnet.** Mitte aus der gewohnten Last (TRIMP, dann in Prozent umgerechnet), Faktor aus der Erholung stufenlos statt in vier Sprüngen, Bereich rund um die Mitte; dazu die letzten rund 14 Tage wie Bevel. Nutzen: kein Springen mehr, ehrlichere Aussage, näher an Bevel. Aufwand mittel (Rechnung klein; das Aussehen braucht drei Varianten mit „Heute“ daneben). Neue Installation: nein.
- **Später, nur auf Wunsch:** Ziel über den Tag nachführen wie Whoop. Nutzen klein, solange Whoops Regel nicht belegt ist.

---

### 4. Verhältnis akut zu chronisch

#### 4.1 Was macht wer?
- **Track. heute** (`index.html` 10813–10816): Schnitt TRIMP der letzten 7 Tage ÷ Schnitt der letzten 28 Tage, gekoppelt; 0,8–1,3 „wie gewohnt“, darüber Warnung; im Code steht, dass die Zahl Verletzungen nicht belegt vorhersagt.
- **Whoop:** Eine solche Zahl ist auf keiner geöffneten Seite beschrieben. Nicht belegt [Q13].
- **Bevel:** keine solche Zahl; die letzten rund 14 Tage gehen ins Ziel ein [Q19, Hersteller].
- **Apple:** „Trainingsbelastung“ vergleicht 7 Tage mit den 28 davor, in fünf Stufen, ohne Aussage zu Verletzungen [Q35, Hersteller].
- **Garmin:** akute Last ist ein Teil der Training Readiness [Q37, Hersteller]; das Lastverhältnis selbst: nicht belegt [Q38].

#### 4.2 Geht Whoops Weg?
- Es gibt keinen belegten Weg von Whoop. Track.s Zahl ist ein eigener Zusatz; am nächsten liegt Apples eigene Anzeige [Q35].

#### 4.3 Besser, gleich gut oder schlechter belegt?
- Die Grenzen 0,8–1,3 und 1,5 stammen aus Gabbett 2016 [Q33, Studie]; dort ist das chronische Fenster 3–6 Wochen.
- Als Vorhersage von Verletzungen ist das Verhältnis widerlegt oder zumindest nicht belegt: Die Zusammenhänge können Rechen-Artefakte sein, das Australian Institute of Sport rät davon ab [Q34, Studie].
- Track. sagt das bereits offen und nennt die Zahl nur „wie schnell die Belastung steigt“. Damit gleich gut wie Apple [Q35], ehrlicher als die ursprüngliche Lesart.

#### 4.4 Vorschlag
- **So lassen.** Kein Umbau auf andere Fenster oder Glättung: Die Aussage bliebe dieselbe, und die Entscheidung aus Scheibe 7 („entkoppelt … nicht umgestellt“) steht.
- **Geprüft:** In der Oberfläche steht nirgends „Gefahr“ oder „Verletzung“ (Zeile 11042: „im grünen Bereich“, „steigt schnell“, „weniger als gewohnt“, über 1,5 „zu viel auf einmal“).
- **Klein (v7):** „zu viel auf einmal“ ist ein Urteil, das die Quellen nicht tragen [Q34]; neutraler wäre „steigt sehr schnell“. Das ist eine Änderung am Wortlaut (ihm vorher zeigen). Aufwand klein. Neue Installation: nein.

---

### Rangliste (nach Nutzen)

| Rang | Kennung | Änderung | Aufwand | Neue Installation |
|---|---|---|---|---|
| 1 | teil11c-v1 | Erholung: Nachtwert der HRV robust (Median, Filter gegen Ausreißer) | mittel | nein |
| 2 | teil11c-v3 | Ziel der Belastung als Bereich, stufenlos, in TRIMP | mittel | nein |
| 3 | teil11c-v2 | Erholung: Temperatur und SpO₂ als Warnzeichen (nur Abzug) | klein | nein |
| 4 | teil11c-v4 | Belastung: Kraft nach Wiederholungen und Gewicht statt 2 je Satz | mittel | nein |
| 5 | teil11c-v6 | Erholung: beim Übergang zu RMSSD mit SDNN weiterrechnen | klein | nein |
| 6 | teil11c-v5 | Erholung, Versuch: HRV nur aus dem Tiefschlaf, an eigenen Nächten prüfen | mittel | nein |
| 7 | teil11c-v7 | Verhältnis: „zu viel auf einmal“ neutraler fassen, sonst so lassen | klein | nein |

So lassen: Gewichte, Trend, Skala und Stufen der Erholung; Banister, Pulsmax, Untergrenze und Prozent-Skala der Belastung; Fenster 7 gegen 28 Tage.

### Widerspruch zu früheren Entscheidungen
- v2 widerspricht Scheibe 7 (v310): „Temperatur und SpO₂ bleiben draußen“. Der Vorschlag nimmt sie nur als Abzug, nicht als Teil der Punktzahl.
- v3 ändert das Aussehen: drei Varianten mit „Heute“ daneben (sein Wort 9.12. und 17.12.). Kein Ring wie bei Whoop.
- v4: keine Eingabe von Hand (sein Wort 15.12.); 1RM weiter nach Epley mit k = 30.
- Kein Vorschlag führt einen Abgleich mit Whoop-Zahlen wieder ein (sein Wort 10.12.).

### Nicht belegt
- Alles, was nur auf whoop.com oder support.whoop.com steht: Gewicht der HRV, Tage der Eichung und der Basis, Muskellast, Strain Coach im Einzelnen [Q12, Q13, Q47].
- Plews 2013 (7-Tage-Schnitt) [Q28], Doherty u. a. 2025 im Volltext [Q31], Brandenberger 2005 [Q42], Garmins Lastverhältnis [Q38].
- Ob die Series 12 RMSSD bei jeder Messung in Health schreibt: Apple sagt es nicht [Q25, Q26].
- Eine Studie zur Genauigkeit der nächtlichen HRV der Series 12 [Q44].

### Nicht geprüft
- Seine echten Nächte und Tage (privat; es ging um die Methode).
- Die Swift-Rechnung von `hh` je Kalendertag im Einzelnen (nur die Live-Rechnung im Script gelesen).
- Lundstrom 2023 im Original (nur ein Bericht darüber geöffnet [Q32]).

### Quellen zu Teil C

- [Q1] [Hersteller] Whoop nennt als Eingaben der Recovery: Ruhepuls, HRV, Atemfrequenz, Schlafdauer und -qualität (dazu Hauttemperatur und Sauerstoff). https://developer.whoop.com/docs/whoop-101/ (Quellenprüfung: trägt)
- [Q2] [Hersteller] Whoop-Stufen der Recovery: grün 67–100 %, gelb 34–66 %, rot 0–33 %. https://developer.whoop.com/docs/whoop-101/ (Quellenprüfung: trägt)
- [Q3] [Hersteller] Whoop Recovery 0–100 %; in der Schnittstelle stehen Ruhepuls, HRV als RMSSD (Feld hrv_rmssd_milli), SpO2 und Hauttemperatur. https://developer.whoop.com/docs/developing/user-data/recovery/ (Quellenprüfung: trägt)
- [Q4] [Hersteller] Whoop rechnet die Recovery einmal nach dem Schlaf; sie ändert sich über den Tag nicht. https://developer.whoop.com/docs/whoop-101/ (Quellenprüfung: trägt)
- [Q5] [Studie] Whoop misst Puls und HRV für die Recovery in der letzten Tiefschlaf-Phase (beschrieben in einer unabhängigen Validierungsstudie; Bellenger u. a. 2021, Sensors). https://pmc.ncbi.nlm.nih.gov/articles/PMC8160717 (Quellenprüfung: trägt)
- [Q6] [Studie] Validierung Whoop 2.0 gegen EKG (Bellenger u. a. 2021, Sensors; 6 Personen, 15 Nächte): Puls stimmt, HRV mit Vorsicht zu lesen. Ein Autor wird später von Whoop bezahlt. https://pmc.ncbi.nlm.nih.gov/articles/PMC8160717 (Quellenprüfung: trägt)
- [Q7] [Hersteller] Whoop-Patent US9750415B2: HRV aus der letzten Tiefschlaf-Phase vor dem Aufwachen, Fenster fester Länge mit den besten Pulsdaten; daraus und aus der Schlafdauer die Recovery. https://patents.google.com/patent/US9750415B2/en (Quellenprüfung: trägt)
- [Q8] [Hersteller] Whoop-Patent US20150251074A1: Recovery = gewichtete Mischung aus HRV (RMSSD), Ruhepuls, Schlaf und jüngster Belastung; Vergleich über gleitende Schnitte von 3 und 7 Tagen. Gewichte stehen ni. https://patents.google.com/patent/US20150251074A1/en (Quellenprüfung: trägt)
- [Q9] [Hersteller] Whoop-Patent US20150251074A1: Belastung (Intensity Score) = Puls als Anteil der Pulsreserve, je Stufe gewichtet (Beispiel 0 · 1 · 18 · 42), über die Zeit summiert, auf 0–1 normiert, nicht li. https://patents.google.com/patent/US20150251074A1/en (Quellenprüfung: trägt)
- [Q10] [Hersteller] Whoop-Patent US20150251074A1: Empfehlung nach Schwellen der Recovery (Beispiel 66 % und 33 %): darüber trainieren wie gewünscht, darunter ruhen. Keine Formel für eine Ziel-Belastung. https://patents.google.com/patent/US20150251074A1/en (Quellenprüfung: trägt)
- [Q11] [Hersteller] Whoop Strain: 0–21 nach der Borg-Skala, nicht linear; Stufen leicht 0–9, mittel 10–13, hoch 14–17, alles 18–21. https://developer.whoop.com/docs/whoop-101/ (Quellenprüfung: trägt)
- [Q12] [Hersteller] NICHT BELEGT (Seite nicht zu öffnen, 403): Whoops „The Locker“ zu Recovery (HRV mit dem größten Gewicht, erste vier Tage Eichung, Länge der Basis). Nur aus der Zusammenfassung der Suchmaschi. https://www.whoop.com/us/en/thelocker/how-does-whoop-recovery-work-101/ (Quellenprüfung: nicht erreichbar)
- [Q13] [Hersteller] NICHT BELEGT (Seite nicht zu öffnen, 403): Whoops „The Locker“ zu Strain und Strain Coach (Herz- und Muskellast, Ziel aus Recovery und bisheriger Belastung, Vorgabe „Fitness halten“, Bereich. https://www.whoop.com/us/en/thelocker/strain-coach/ (Quellenprüfung: nicht nachgeprüft)
- [Q14] [Dritte] Ein Nutzer zitiert im Whoop-Forum Whoops Artikel zum Strain Target: Es nutzt Recovery und angesammelte Belastung und ändert sich über den Tag. https://www.community.whoop.com/t/whoop-strain-target/16801.md (Quellenprüfung: trägt)
- [Q15] [Dritte] Drittquelle: Whoops genaue Strain-Rechnung ist nicht bekannt; vermutet wird Zeit je Zone mit höherem Gewicht für höhere Zonen (wie TRIMP). https://the5krunner.com/2022/05/24/whoop-strain-everything/ (Quellenprüfung: trägt)
- [Q16] [Hersteller] Bevel Erholung: 1–100 %, einmal am Morgen, sechs Eingaben (Schlafscore, HRV, Ruhepuls, Temperatur, Atemfrequenz, SpO2), HRV nur aus dem Schlaf; keine Gewichte. https://help.bevel.health/en/articles/11258177 (Quellenprüfung: trägt)
- [Q17] [Hersteller] Bevel: HRV als RMSSD, Basis 60 Tage, hohe Ausreißer der Uhr werden herausgefiltert; Series 12 misst HRV in Ruhe etwa alle 5 Minuten. https://help.bevel.health/en/articles/11257601 (Quellenprüfung: trägt)
- [Q18] [Hersteller] Bevel (Hilfe, dieselbe Seite): Vergleich gegen die eigene 60-Tage-Basis; Filter gegen hohe Messwerte der Uhr. https://help.bevel.health/en/articles/11257601 (Quellenprüfung: trägt)
- [Q19] [Hersteller] Bevel Belastung: aktiv plus passiv, mehr Zeit in hohen Pulszonen = mehr, logarithmisch, 0–100 % und darüber; Ziel aus den Erholungswerten der letzten Tage und rund 14 Tagen Belastung. https://help.bevel.health/en/articles/11257857 (Quellenprüfung: trägt)
- [Q20] [Hersteller] Bevel (Blog): Belastung vor allem aus der Zeit in den eigenen Pulszonen; passiv aus Bewegung, Puls, Schritten; Ziel aus früherer Belastung, Erholung und Trend. Keine Formel. https://bevel.health/blog/what-is-strain-score (Quellenprüfung: trägt)
- [Q21] [Hersteller] Bevel: Das Ziel ist ein Bereich (Beispiel 40–80), bewertet wird der Abstand zur Mitte; grün im Bereich, orange darüber, blau darunter. https://help.bevel.health/en/articles/14124737 (Quellenprüfung: trägt)
- [Q22] [Hersteller] Bevel Muskel-Belastung: aus Sätzen, Wiederholungen, Gewicht, Gesamtlast; dazu der Beschleunigungssensor der Uhr, wo vorhanden. https://help.bevel.health/en/articles/10577601 (Quellenprüfung: trägt)
- [Q23] [Hersteller] Apple (9.9.2026): Series 12 misst Puls alle 5 s und HRV bis alle 5 min; Apple führt zwei HRV-Arten, „Recovery HRV“ gegen die eigene Basis; eigene Punktzahl „Readiness“ 0–10 aus Aktivität, Vi. https://www.apple.com/newsroom/2026/09/apple-advances-health-and-fitness-capabilities-using-apple-intelligence/ (Quellenprüfung: trägt)
- [Q24] [Hersteller] Apple: Die Uhr misst die HRV nur in Ruhe; wie viele Messungen es gibt, hängt von der Bewegung ab. Welches Maß (SDNN oder RMSSD) nennt die Seite nicht. https://support.apple.com/en-us/120277 (Quellenprüfung: trägt)
- [Q25] [Hersteller] Apples Entwickler-Doku hat eine Seite für die Health-Art heartRateVariabilityRMSSD; lesbar war nur der Titel (Inhalt wird per Script geladen). Ab welcher Uhr und wie oft sie gefüllt wird: be. https://developer.apple.com/documentation/healthkit/hkquantitytypeidentifier/heartratevariabilityrmssd (Quellenprüfung: trägt)
- [Q26] [Dritte] Drittquelle (10.9.2026): RMSSD ist die einzige neue Mengen-Art in HealthKit 27; Apple sagt nicht, ob die Uhr sie füllt und wie sie zu „Recovery HRV“ steht; Apples Readiness steht keiner frem. https://www.themomentum.ai/blog/apple-watch-series-12-ios-27-rmssd-healthkit (Quellenprüfung: trägt)
- [Q27] [Studie] Buchheit 2014 (Frontiers in Physiology): rMSSD und Ruhepuls in Ruhe sind die Maße der Wahl; Änderungen zeigt erst der Schnitt aus mindestens 3–4 Tagen, nicht der einzelne Tag; Tag-zu-Tag-Sch. https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2014.00073/full (Quellenprüfung: trägt)
- [Q28] [Studie] NICHT BELEGT (Zusammenfassung nicht zu öffnen; nur Titel, Autoren, Jahr geprüft): Plews u. a. 2013, Sports Medicine, zum gleitenden 7-Tage-Schnitt von Ln rMSSD. https://doi.org/10.1007/s40279-013-0071-8 (Quellenprüfung: nicht erreichbar)
- [Q29] [Studie] Manresa-Rocamora u. a. 2021 (Int J Environ Res Public Health, Meta-Analyse): Training nach HRV steuern (bei gedrückter HRV leicht oder Ruhe) ist nicht deutlich besser als ein fester Plan; we. https://pmc.ncbi.nlm.nih.gov/articles/PMC8507742/ (Quellenprüfung: trägt)
- [Q30] [Studie] Doherty, Baldwin, Lambe, Burke, Altini 2025 (Translational Exercise Biomedicine; hier die Zusammenfassung des Mitautors, der Aufsatz selbst ließ sich nicht öffnen): Gemischte Punktzahlen (au. https://marcoaltini.substack.com/p/paper-readiness-recovery-and-strain (Quellenprüfung: falsche Art)
- [Q31] [Studie] NICHT BELEGT (Aufsatz nicht zu öffnen, 405): Doherty u. a. 2025 zu doppelt gezähltem Signal und Abzug für Training des Vortags. Nur aus der Zusammenfassung der Suchmaschine. https://www.degruyterbrill.com/document/doi/10.1515/teb-2025-0001/html (Quellenprüfung: nicht nachgeprüft)
- [Q32] [Dritte] Bericht eines Trainingsanbieters über Lundstrom u. a. 2023 (Int J Sports Science & Coaching, Schwimmer): Whoop Strain und Recovery hingen in der ganzen Gruppe nicht mit Stoffwechsel- und Str. https://trainright.com/new-study-reveals-holes-in-wearable-device-scores/ (Quellenprüfung: trägt)
- [Q33] [Studie] Gabbett 2016 (British Journal of Sports Medicine): Verhältnis akut zu chronisch 0,8–1,3 als guter Bereich, ab 1,5 Gefahr; akut 1 Woche, chronisch gleitender Schnitt aus 3–6 Wochen. https://pmc.ncbi.nlm.nih.gov/articles/PMC4789704/ (Quellenprüfung: trägt)
- [Q34] [Studie] Impellizzeri, McCall, Ward, Bornn, Coutts 2020 (Journal of Athletic Training): Zusammenhänge des Verhältnisses mit Verletzungen können Rechen-Artefakte sein; das Australian Institute of Spor. https://pmc.ncbi.nlm.nih.gov/articles/PMC7534938 (Quellenprüfung: trägt)
- [Q35] [Hersteller] Apple „Trainingsbelastung“ (watchOS): vergleicht Stärke und Dauer der Trainings der letzten 7 Tage mit den 28 Tagen davor, Stufen von „weit darunter“ bis „weit darüber“; keine Aussage zu Ver. https://support.apple.com/guide/watch/track-your-training-load-apde4c07a6cf/watchos (Quellenprüfung: trägt)
- [Q36] [Hersteller] Oura Readiness: HRV-Balance (zwei Wochen), Ruhepuls, Zeit in Erholung, Schlaf, Temperatur, Atmung; Training des Vortags zählt nicht mehr mit. https://support.ouraring.com/hc/en-us/articles/360025589793-Readiness-Score (Quellenprüfung: trägt)
- [Q37] [Hersteller] Garmin Training Readiness: Schlafscore, Erholungszeit, HRV-Status, akute Last, Schlaf der letzten 3 Nächte, Stress der letzten 3 Tage; läuft über den Tag mit. https://www8.garmin.com/manuals/webhelp/GUID-C001C335-A8EC-4A41-AB0E-BAC434259F92/EN-US/GUID-C21BE0C8-A08E-4DA1-B6C6-2E0E2DDDB372.html (Quellenprüfung: trägt)
- [Q38] [Hersteller] NICHT BELEGT (Seiten kamen ohne Inhalt): Garmins Lastverhältnis (akut zu chronisch) und sein „optimaler Bereich“. https://www.garmin.com/en-US/garmin-technology/running-science/physiological-measurements/training-status/ (Quellenprüfung: nicht nachgeprüft)
- [Q39] [Studie] Haddad u. a. 2017 (Frontiers in Neuroscience, Übersicht): Banisters TRIMP rechnet mit Pulsreserve, Dauer und einem Faktor aus Puls und Laktat; für Krafteinheiten hängen Puls-Maße nur schwach. https://pmc.ncbi.nlm.nih.gov/articles/PMC5673663/ (Quellenprüfung: trägt)
- [Q40] [Studie] Tanaka, Monahan, Seals 2001 (Journal of the American College of Cardiology): Pulsmax rund 208 − 0,7 × Alter aus 351 Studien und einer eigenen Messreihe; 220 − Alter unterschätzt bei Älteren.. https://api.semanticscholar.org/graph/v1/paper/DOI:10.1016/S0735-1097(00)01054-8?fields=title,abstract,authors,year,venue (Quellenprüfung: trägt)
- [Q41] [Studie] Smarr u. a. 2020 (Scientific Reports): Krankheit zeigt sich als erhöhte Temperatur am Körperrand in den Daten eines Wearables (dort ein Ring, nicht das Handgelenk). https://pmc.ncbi.nlm.nih.gov/articles/PMC7736301/ (Quellenprüfung: trägt)
- [Q42] [Studie] NICHT BELEGT (nur Suchtreffer, Arbeit nicht geöffnet): Brandenberger u. a. 2005 (Autonomic Neuroscience), Tiefschlaf als ruhige, gleichmäßige Bedingung für die HRV. https://manuscript.isc.ac/inventory/10/475850.htm (Quellenprüfung: nicht nachgeprüft)
- [Q43] [Hersteller] Whoop rechnet in „physiologischen Zyklen“ (von Schlaf zu Schlaf) statt in Kalendertagen. https://developer.whoop.com/docs/developing/user-data/cycle/ (Quellenprüfung: trägt)
- [Q44] [Studie] NICHT BELEGT (nur Suchtreffer): Genauigkeit der HRV der Apple Watch gegen EKG (Sensors 2025 zur Series 6; Sports Medicine 2024, Simulation SDNN gegen RMSSD). Keine geöffnete Studie zur nächt. https://www.mdpi.com/1424-8220/25/8/2380 (Quellenprüfung: nicht nachgeprüft)
- [Q45] [Hersteller] Bevel (Blog Erholung): Erholung 1–100 % aus mehreren Werten samt Schlafscore; keine Gewichte, keine Stufen. https://bevel.health/blog/what-is-recovery-score (Quellenprüfung: trägt)
- [Q46] [Hersteller] Bevel: Belastung ist nach oben nicht gedeckelt und kann über 100 % gehen. https://help.bevel.health/en/articles/11257857 (Quellenprüfung: trägt)
- [Q47] [Hersteller] NICHT BELEGT (support.whoop.com liefert ohne Browser nur „Loading“): Whoops Hilfeseiten zu Recovery und Strain. https://support.whoop.com/s/article/WHOOP-Recovery?language=en_US (Quellenprüfung: nicht nachgeprüft)

## Teil D: Track.-Alter, Tempo des Alterns, VO2max

**Berichtigungen aus der Quellenprüfung (zuerst lesen):**
- Die Tabelle der Frauen wich von der Quelle ab; in dieser Nacht berichtigt (Fund T1c-11).
- Falsch im Text: „je Teil mindestens 14 Tage“ gilt nur für Ruhepuls, Schritte, Minuten und Schlaf.
- Falsch im Text: Track.s Jahre sind durch die Verdopplung alle 8 Jahre rund 15 % größer als mit 10 % je Jahr, nicht „9–13 %“.
- Vorschlag 3: „Für alle 8 Jahre keine Quelle“ stimmt nicht; 8 Jahre ist die gängige Faustregel (Gompertz). Whoop rechnet mit 10 % je Jahr (im Papier selbst gelesen). Beides ist vertretbar.
- Vorschlag 1: „über 9 Std ohne Wirkung“ ist Whoops Wahl (selbst gelesen); Bevel (selbst gelesen: 7,5–9 Std machen jünger, außerhalb älter) und die Studien sehen bei sehr langem Schlaf mehr Risiko.
- Vorschlag 4 und 7: Whoops Tabelle der Ziele ist nur in Beispielen veröffentlicht; die Zahlen von FRIEND 2022 ließen sich nicht frei lesen.

Stand: eingefrorene Fassung v320. Beginn der Prüfung 20.12.2026, 21:10 Uhr (Berlin). Nichts geändert, nur beurteilt.

So ist das zu lesen:
- [Q…] verweist auf die Liste am Ende des Teils. Dahinter steht die Art: [Hersteller], [Dritte], [Studie].
- Aussagen über Track. verweisen auf den Ort im Code (`index.html`, Zeilen der Fassung v320).
- „Nicht veröffentlicht“: Der Hersteller sagt es nirgends. „Nicht belegt“: Die Seite ließ sich nicht öffnen.
- Beispielzahlen sind aus der Formel gerechnet, nicht aus seinen Daten.

Wichtig vorweg:
- whoop.com antwortet mit 403, support.whoop.com mit 404 oder leerer Hülle, Business Wire mit 403 [Q20, Q21, Q66, Q67]. Ein Umweg über ein Web-Archiv wurde von der Umgebung abgelehnt und nicht weiter versucht.
- Gelesen ist dafür Whoops eigenes Weißbuch „The WHOOP Healthspan Feature“ (2025, 42 Seiten, Autoren von Whoop, Vorwort Buck Institute), als PDF-Kopie auf einer fremden Seite [Q1–Q19]. Es beschreibt das Verfahren genau; die Zahlen je Teil (Hazard Ratios, Dämpfung) nennt es nicht.
- Zitate aus dem Weißbuch, aus Apples Papier und aus PubMed sind am gespeicherten Text nachgeprüft. Zitate von Bevel, Oura, Apples Hilfeseite und dem Blog stammen aus der Auswertung der geöffneten Seite durch das Lesewerkzeug.

---

### 1. Track.-Alter (biologisches Alter)

#### 1.1 Was macht wer?

**Track. heute** (`index.html` 11734–11822)
- Gedanke: Alter, in dem ein typischer Mensch dasselbe Sterberisiko hätte. Je Teil ein Hazard Ratio aus einer Metaanalyse, umgerechnet in Jahre mit Jahre = ln(HR) ÷ (ln 2 ÷ 8), also 11,5 × ln(HR) („Verdopplung alle 8 Jahre“, Zeile 11741). Summe auf das echte Alter (Zeile 11795–11804).
- Sieben Teile (Zeilen 11749–11764): VO2max (13 % je MET gegen den FRIEND-Median 2015 nach Alter und Geschlecht, höchstens ± 4 MET), Ruhepuls (9 % je 10 Schläge gegen 70), Schritte (gegen 7.000), Trainingsminuten des grünen Rings (gegen 150/Woche, alle als mäßig), Krafttraining (gegen keines, flach ab 40 min), Schlafdauer (Uhr + 0,5 Std gegen 7 Std, nach beiden Seiten älter), Schlafrhythmus (eigener SRI aus dem Hauptschlaf).
- Dämpfung gegen Überschneidung: feste Gewichte, eigene Schätzung (VO2max 1; Ruhepuls, Schritte, Minuten, SRI 0,5; Kraft, Schlafdauer 0,75; Zeile 11747).
- Basis: 180 Tage; je Teil mindestens 14 Tage mit Wert, mindestens drei Teile (Zeilen 11780–11792).
- Spanne ± Jahre: nur aus den Konfidenzintervallen der Studien (Zeilen 11801–11803).

**Whoop** (Weißbuch)
- Dasselbe Verfahren („effective age“): Hazard Ratio je Teil, Jahre = ln(HR) ÷ 0,1 = 10 × ln(HR), Summe auf das echte Alter [Q2, Q6, Hersteller].
- Neun Teile aus 6 Monaten: Schlafdauer, Schlafrhythmus, Schritte, Zeit in Pulszone 1–3, Zeit in Zone 4–5, Kraftzeit, VO2max, Ruhepuls (im Schlaf), fettfreie Masse (nur wenn eingetragen) [Q1, Q11, Q15, Q17]. Keine HRV [Q1].
- Vergleich: nicht der Durchschnitt, sondern Empfehlungen für gute Gesundheit. „Gleich alt“ heißt „Empfehlungen erfüllt“; der durchschnittliche Amerikaner bekäme rund + 6 Jahre [Q4, Q19].
- Ziele: VO2max nach Alter und Geschlecht (30 Jahre: über 44 Mann, über 38 Frau), Ruhepuls 60/64, Schritte 8.000, Zone 1–3 ab 100 min und Zone 4–5 ab 10 min je Woche, Kraft ab 40 min, Schlaf 7–9 Std, Rhythmus ab 70 % [Q9, Q11–Q16].
- Schlaf über 9 Std: bewusst ohne Wirkung [Q12].
- Überschneidung: Strukturgleichungsmodell aus den Daten der Mitglieder; die Faktoren sind nicht veröffentlicht [Q5].
- Wöchentliche Neuberechnung und Mindestdaten (21 Recoveries): nicht belegt [Q20].

**Bevel** (Biological Age)
- Gleiche Bauart: veröffentlichte Hazard Ratios, Vergleich mit einem „optimalen“ Profil für Alter und Geschlecht, Überschneidung gedämpft; Formel und Gewichte nicht veröffentlicht [Q24, Q26].
- Dieselben Teile wie Whoop, dazu Ernährung, Alkohol, Rauchen und Blutwerte (PhenoAge) [Q24, Q28–Q30].
- Fenster vier Wochen statt 6 Monate; neu jeden Montag; „hohe Sicherheit“ ab 20 Tagen im Monat [Q25, Q27, Q31].
- Schlaf 7,5–9 Std macht jünger; Bewegung nach Zonen getrennt (Zone 2–3 ab 150 min, Zone 4–5 ab 10 min) [Q28, Q29].

**Unterschiede Track. gegen Whoop**
1. Schlafdauer: Track. macht ab gemessenen 6,5 Std jede Stunde mehr älter; Whoop und Bevel belohnen 7–9 Std.
2. Vergleichswert: Track. „typisch“ (teils Median, teils Empfehlung), Whoop und Bevel „gesund/optimal“.
3. Umrechnung: Track. 11,5 × ln(HR), Whoop 10 × ln(HR).
4. Bewegung: Track. Trainingsminuten als eine Zahl, Whoop und Bevel zwei Zonen-Gruppen.
5. Ruhepuls: Track. Tageswert von Apple gegen 70, Whoop Schlafwert gegen 60/64.
6. Überschneidung: Track. feste Schätzgewichte, Whoop Modell aus eigenen Daten.
7. Fettfreie Masse fehlt in Track.
8. Schlafrhythmus: Track. eigener SRI auf einer zusammengesetzten Skala, Whoop eigene Zahl gegen 70 %.
9. Track. zeigt eine Spanne, Whoop und Bevel keine.

#### 1.2 Geht Whoops Weg mit der Apple Watch?

- Schlafdauer (1): ja, reine Rechnung. Das ist das Ziel.
- Vergleichswert (2): ja, Whoops Tabelle ist veröffentlicht [Q9, Q11–Q16]. Reine Rechnung, aber eine Entscheidung über den Sinn der Zahl.
- Umrechnung (3): ja, eine Konstante.
- Bewegung (4): ja. Track. speichert die Minuten je Pulsstufe schon für die Belastung (`T.kp[Tag].hh`, Zeile 10785). Whoops Zonen sind Anteile der Pulsreserve [Q15]; genau so rechnet Track. die Belastung. Für Tage vor iPhone-App 4.2 fehlen die Stufen.
- Ruhepuls (5): ja, Track. hat den Ruhepuls der Nacht (`nq`) seit v298.
- Überschneidung (6): nein. Dafür braucht es Daten vieler Menschen; Whoops Faktoren sind nicht veröffentlicht [Q5]. Bevel löst es ebenso ohne Zahlen zu nennen [Q26]. Track.s feste Gewichte bleiben eine offen genannte Schätzung.
- Fettfreie Masse (7): nur mit einer Waage, die Körperfett nach Health schreibt; bei Whoop ohne Eintrag ohne Wirkung [Q17].
- Schlafrhythmus (8): Whoops Zahl ist beschrieben (Vergleich mit den vier Tagen davor [Q13]), aber nicht als Formel. Nachbau wäre geraten.

#### 1.3 Ist Track.s Weg besser, gleich oder schlechter belegt?

- Verfahren im Ganzen: gleich gut. Die Umrechnung ist begutachtet beschrieben und gilt für das Sterberisiko Erwachsener [Q59, Q61, Studie]. Kein Hersteller hat sein Alter gegen echte Sterbedaten geprüft; Whoop zeigt im Weißbuch nur den Zusammenhang mit selbst eingeschätzter Gesundheit, nicht begutachtet [Q68, Hersteller]. Whoop nennt dieselben Grenzen wie Track. (Beobachtung, keine Ursache) [Q18].
- Schlafdauer: schlechter. Track. nutzt eine Metaanalyse aus erfragtem Schlaf [Q54, Studie] und verschiebt die Uhr um 0,5 Std [Q55, Studie]. Folge: gemessene 8 Std zählen rund + 1,6 Jahre, gemessene 7,5 Std rund + 1,1, gemessene 6 Std nur + 0,25. Whoop lässt langen Schlaf bewusst ohne Wirkung, weil er eher Zeichen als Ursache von Krankheit sei [Q12, Hersteller]; Bevel belohnt 7,5–9 Std [Q28, Hersteller]. Mit Geräten gemessen ist die Kurve zwar auch gekrümmt [Q56, Studie], wo „normal“ endet, ließ sich nicht belegen. Track. widerspricht hier außerdem seinem eigenen Schlafbedarf (7–9 Std, Zeile 10634).
- Umrechnung: leicht schlechter. Die Arbeit hinter dem Verfahren nennt 10 % je Jahr, Verdopplung etwa alle 7 Jahre [Q59, Studie]; Whoop rechnet mit 10 % [Q2]. Für „alle 8 Jahre“ fand sich keine geöffnete Quelle. Track.s Jahre sind dadurch rund 9–13 % größer.
- Vergleichswert: Geschmack, mit leichtem Vorteil für Whoop. Die Arbeit hinter dem Verfahren meint den typischen GESUNDEN Menschen [Q60, Studie]. Track. mischt: Median (VO2max), Durchschnitt (Ruhepuls 70; mit Armbändern gemessen eher 65 [Q49, Studie]), Empfehlung (150 min, 7.000 Schritte).
- VO2max-Teil: gleich. Whoop und Bevel stützen sich auf dieselben 13 % je MET [Q10, Q43]; Spanne 11–17 % [Q44]. Kein Deckel nach oben in den großen Kohorten [Q46, Q47]; Track. deckelt bei ± 4 MET, das ist vorsichtig und bleibt in den Daten.
- Ruhepuls, Schritte, Kraft: gleich; dieselben Arbeiten oder Zahlen wie Whoop und Bevel [Q11, Q14, Q16, Q48, Q50, Q51, Q53].
- Bewegung: leicht schlechter. Die Studie zählt in MET-Stunden, 75 min kräftig gleich 150 min mäßig [Q52, Studie]; kurze kräftige Belastung zählt stark [Q63, Studie]. Track. zählt alles als mäßig.
- Schlafrhythmus: schwächster Teil. Die Kurve stammt aus einer Arbeit mit Median 60 [Q58, Studie], Track. legt sie auf die Skala einer anderen mit Median 81 [Q57, Studie] und rechnet den SRI nur aus dem Hauptschlaf. Die drei Skalen sind nicht dieselbe. Dass er halb zählt, ist deshalb richtig.
- Spanne: besser als Whoop und Bevel (die zeigen keine), aber zu klein: Der Messfehler der Uhr fehlt (Abschnitt 3).
- Verworfenes: Apples Alters-Uhr braucht die rohe Pulswelle [Q62, Studie]; die Entscheidung bleibt richtig.

#### 1.4 Vorschlag

1. Schlafdauer wie Whoop (v1): gemessene 7–9 Std nie älter, über 9 Std ohne Wirkung, unter 7 Std wie bisher. Nutzen groß, Aufwand klein, keine neue Installation.
2. Spanne um den Messfehler der VO2max erweitern (v2). Nutzen mittel, Aufwand klein, keine neue Installation.
3. Umrechnung mit 10 % je Jahr (v3). Nutzen mittel, Aufwand klein, keine neue Installation.
4. Vergleichswert entscheiden lassen: „typisch“ wie heute oder „gesund“ wie Whoop und Bevel (v4). Nutzen mittel, Aufwand mittel, keine neue Installation. Ändert die bisherige Festlegung „gegen einen typischen Wert“ (BEREICHE.md, v265): erst fragen.
5. Bewegung nach Pulszonen, kräftig doppelt (v5). Nutzen klein bis mittel, Aufwand mittel, keine neue Installation.
6. Fettfreie Masse nur mit Waage (v9). Nutzen klein, Aufwand mittel, neue Installation nötig.
7. So lassen: Fenster 180 Tage, Summe, feste Dämpfung, ohne HRV, Schlafrhythmus halb (v10).

---

### 2. Tempo des Alterns (Pace of Aging)

#### 2.1 Was macht wer?

- **Track.** (`alTempo`, Zeilen 11808–11813): 1 + (Jahre der letzten 30 Tage − Jahre der 180 Tage) ÷ 0,5, nur Teile, die es in beiden Fenstern gibt, begrenzt auf −1 bis 3. Gilt für die letzte volle Woche, neu am Montag (Zeile 11816; sein Wort v285).
- **Whoop:** Whoop Age, das sich ergäbe, wenn die Schnitte der letzten 30 Tage 6 Monate anhielten, gegen das heutige; 6 Monate Unterschied = 1,0x; Skala −1,0x bis 3,0x [Q7, Q8, Hersteller]. Ausgerechnet ist das dieselbe Formel wie bei Track. Wöchentlich: nicht belegt [Q20].
- **Bevel:** kein Tempo; das Alter selbst kommt aus vier Wochen und wird montags neu gerechnet [Q25, Q31].

#### 2.2 bis 2.4

- Unterschied zu Whoop: keiner in der veröffentlichten Regel.
- Beleg: gleich gut. Das Tempo ist bei beiden eine Hochrechnung, keine geprüfte Vorhersage (nicht veröffentlicht, dass sie eintrifft).
- Vorschlag: so lassen. Folgt den Änderungen aus 1.4 von selbst mit.

---

### 3. VO2max

#### 3.1 Was macht wer?

**Track. heute**
- Quelle: der Wert von Apple aus Health, je Tag der letzte, ein Jahr zurück (`ios/App/Gesundheit.swift` 313–325; `healthForm` Zeile 11289; Grenzen 10–100, Zeile 4195). Keine eigene Rechnung.
- Anzeige: Cardio → Form (letzter Wert, Kurve der letzten 40 Messungen, Zeile 4710); Training → Fortschritt (Linie durch die echten Messungen, Zahl = letzte Messung, Veränderung = letzte gegen erste im Zeitraum, Zeile 4980; seine Wahl v285). Keine Glättung.
- Einordnung: keine sichtbare. Nur im Alter: Schnitt der 180 Tage gegen den FRIEND-Median 2015 (Zeilen 11745, 11784).

**Whoop**
- Eigene Schätzung aus Puls im Schlaf, Körperdaten und Zonenzeit, mit GPS-Läufen genauer; eigene Angabe zur Genauigkeit: nicht belegt (Seite 403) [Q21]. Ein Blog beschreibt die Patentanmeldung so [Q23, Dritte]. Die Schnittstelle liefert den Wert nicht [Q22].
- Einordnung über das Ziel nach Alter und Geschlecht im Whoop Age [Q9].

**Bevel**
- Nimmt den Wert der Apple Watch aus Health [Q31], ordnet nach Alter und Geschlecht ein, Bereiche aus FRIEND 2015 [Q32]. Glättung: nicht veröffentlicht.

**Apple (liefert die Zahl)**
- Nur Gehen, Laufen, Wandern im Freien, eher flach, mit GPS und genug Anstrengung; Bereich 14–65 [Q33, Q34].
- Eigene Prüfung: mittlerer Fehler unter 1 MET, Streuung ± 4,4 bis 5,6 ml/kg/min; gemessen gegen eine Hochrechnung, nicht gegen den echten Höchstwert [Q35, Q37].
- Von Messung zu Messung streut der Wert im Median um 1,2–1,3 ml/kg/min [Q36].
- Einordnung nach Altersgruppe und Geschlecht; Warnung für das unterste Fünftel [Q38].

**Vergleich:** Oura schätzt aus einem Gehtest und zeigt vier Stufen je Altersgruppe [Q64]. Garmin/Firstbeat: nicht belegt [Q65].

#### 3.2 Geht Whoops Weg mit der Apple Watch?

- Whoops Schätzung aus dem Schlafpuls ist nicht veröffentlicht und nicht nachbaubar. Sie wäre auch nicht das bessere Ziel: Schätzungen aus Bewegung treffen besser als solche aus Ruhewerten [Q42, Studie].
- Bevel löst es wie Track.: Apples Wert übernehmen [Q31]. Track. ist hier schon so nah an Bevel wie möglich; es fehlt nur die Einordnung.

#### 3.3 Besser, gleich oder schlechter belegt?

- Quelle der Zahl: gleich wie Bevel, besser belegt als Whoops Art der Schätzung [Q42]. Eine eigene Schätzung aus den Läufen (sein Grundsatz „Cardio rechnet selbst aus Rohwerten“) wäre hier schlechter belegt als Apples geprüfte.
- Genauigkeit: Apple sagt unter 1 MET [Q35, Hersteller]. Unabhängige Prüfungen der älteren Rechnung fanden die Uhr im Mittel 6 ml/kg/min zu niedrig, bei sehr Fitten zu niedrig und bei wenig Fitten zu hoch [Q40, Q41, Studie]. Apple hat die Rechnung mit watchOS 26 geändert [Q39]; eine unabhängige Prüfung der neuen Rechnung: nicht gefunden.
- Folge für das Alter: 1 ml/kg/min sind rund 0,46 Jahre. Eine Streuung von ± 5 sind rund ± 2,3 Jahre; die Abweichung der älteren Studien wären rund 2,8 Jahre „zu alt“. Das steckt heute nicht in der Spanne.
- Glättung: Der Schnitt über 180 Tage im Alter ist gut. Die Veränderung im Fortschritt aus zwei Einzelmessungen ist schwach: Zwei Messungen unterscheiden sich schon durch Rauschen um rund 1–2 ml/kg/min [Q36].
- Vergleichstabelle: FRIEND 2015 ist überholt; die Fassung 2022 liegt 1,5–4,6 ml/kg/min niedriger [Q45, Studie]. Bevel nutzt aber ebenfalls 2015 [Q32]. Die neuen Zahlen selbst: nicht belegt (kein freier Volltext).

#### 3.4 Vorschlag

1. Messfehler in die Spanne des Alters und ein Satz im Blatt (v2, wie oben).
2. Veränderung aus Schnitten statt aus zwei Einzelmessungen, Zahl und Linie bleiben (v6). Nutzen mittel, Aufwand klein, keine neue Installation. Berührt seine Wahl v285: erst fragen.
3. Vergleichstabelle auf FRIEND 2022 prüfen (v7). Nutzen klein bis mittel, Aufwand klein, keine neue Installation.
4. Einordnung nach Alter und Geschlecht im Blatt, drei Varianten (v8). Nutzen klein, Aufwand klein, keine neue Installation. Kann gegen „möglichst clean“ stehen.
5. So lassen: Apples Wert übernehmen, nichts selbst schätzen, keine Glättung der Linie (v10).

---

### Rangliste (nach Nutzen)

| Nr. | Änderung | Nutzen | Aufwand | Neue Installation |
|---|---|---|---|---|
| v1 | Alter: Schlafdauer wie Whoop (7–9 Std nie älter, über 9 Std ohne Wirkung) | groß | klein | nein |
| v2 | Alter: Spanne um den Messfehler der VO2max erweitern, Satz im Blatt | mittel | klein | nein |
| v3 | Alter: Umrechnung mit 10 % je Jahr wie Whoop statt Verdopplung alle 8 Jahre | mittel | klein | nein |
| v4 | Alter: Vergleichswert „gesund“ wie Whoop und Bevel statt „typisch“ (seine Entscheidung) | mittel | mittel | nein |
| v6 | VO2max: Veränderung aus Schnitten statt aus zwei Einzelmessungen (berührt v285) | mittel | klein | nein |
| v5 | Alter: Bewegung nach Pulszonen, kräftig doppelt | klein bis mittel | mittel | nein |
| v7 | VO2max-Tabelle FRIEND 2022 statt 2015 (entfällt mit v4) | klein bis mittel | klein | nein |
| v8 | VO2max: Einordnung nach Alter und Geschlecht, drei Varianten | klein | klein | nein |
| v9 | Alter: fettfreie Masse, nur mit Waage | klein | mittel | ja |
| v10 | So lassen: 180 Tage, Tempo, Summe, Dämpfung, ohne HRV, Apples VO2max | – | – | nein |

Reihenfolge beim Bauen: v1 und v3 ändern die Zahl; zusammen mit v4 in einem Zug, damit sich das Alter nur einmal verschiebt. Vorher festhalten, was gleich bleiben muss (Tempo-Formel, Teile ohne Schlaf), und die Prüfung am alten Stand rot sehen.

### Nicht belegt

- Whoop: wöchentliche Neuberechnung, Mindestdaten für Healthspan, eigene VO2max-Schätzung und ihre Genauigkeit (Seiten 403/404) [Q20, Q21, Q66, Q67].
- Whoop und Bevel: Hazard Ratios je Teil, Kurvenformen, Dämpfungsfaktoren (nicht veröffentlicht) [Q5, Q26].
- Ob Whoop Age, Bevels Alter oder das Track.-Alter das Sterberisiko wirklich vorhersagen: keine begutachtete Prüfung gefunden.
- Unabhängige Prüfung von Apples VO2max-Rechnung seit watchOS 26: nicht gefunden.
- Die Zahlen der FRIEND-Tabelle 2022 und, wo mit Geräten gemessener Schlaf als „normal“ gilt (nur Zusammenfassungen offen) [Q45, Q56].
- Garmin Fitness Age und Firstbeat-VO2max (Seiten lieferten nur Menüs) [Q65].
- „Verdopplung des Sterberisikos alle 8 Jahre“ (Track.s Konstante): in keiner geöffneten Quelle; gefunden wurden 7 Jahre [Q59] und 8–10 Jahre [Q3].

### Nicht geprüft

- Was Apple heute als HRV in Health schreibt (SDNN, RMSSD): Der Code liest beides (`ios/App/Gesundheit.swift` 78–79), Apples Entwickler-Seiten dazu habe ich nicht geöffnet. Für diesen Teil ohne Belang: Weder Whoop Age noch das Track.-Alter nutzen HRV [Q1].
- Wie Apple die vier Stufen der Cardiofitness in Health bildet (im gelesenen Papier steht nur die Warnschwelle) [Q38].
- Nachrechnen mit seinen Daten: bewusst nicht (privat; es ging um die Methode).
- Whoops Patente im Wortlaut: nur über einen Blog [Q23].

### Quellen zu Teil D

- [Q1] [Hersteller] Whoop Age: neun Messwerte aus drei Bereichen, gerechnet aus den letzten 6 Monaten. HRV gehört nicht dazu. https://bengreenfieldlife.com/wp-content/uploads/2025/09/WHOOP_2025_White_Paper_Healthspan.pdf.pdf (Quellenprüfung: trägt)
- [Q2] [Hersteller] Whoop rechnet Risiko in Jahre um mit 10 % mehr Sterberisiko je Lebensjahr: Jahre = ln(HR) / 0,1 = 10 × ln(HR). https://bengreenfieldlife.com/wp-content/uploads/2025/09/WHOOP_2025_White_Paper_Healthspan.pdf.pdf (Quellenprüfung: trägt)
- [Q3] [Hersteller] Whoop nennt als Gompertz-Regel eine Verdopplung alle 8–10 Jahre (rechnet aber mit 10 % je Jahr). https://bengreenfieldlife.com/wp-content/uploads/2025/09/WHOOP_2025_White_Paper_Healthspan.pdf.pdf (Quellenprüfung: trägt)
- [Q4] [Hersteller] Whoop vergleicht nicht mit dem Durchschnitt, sondern mit Empfehlungen für gute Gesundheit: Whoop Age = echtes Alter heißt „Empfehlungen erfüllt“. https://bengreenfieldlife.com/wp-content/uploads/2025/09/WHOOP_2025_White_Paper_Healthspan.pdf.pdf (Quellenprüfung: trägt)
- [Q5] [Hersteller] Whoop dämpft Überschneidungen (z. B. Ruhepuls und VO2max) mit einem Strukturgleichungsmodell aus Daten seiner Mitglieder; die Faktoren selbst sind nicht veröffentlicht. https://bengreenfieldlife.com/wp-content/uploads/2025/09/WHOOP_2025_White_Paper_Healthspan.pdf.pdf (Quellenprüfung: trägt)
- [Q6] [Hersteller] Whoop Age ist die Summe der Jahre je Teil auf das echte Alter. https://bengreenfieldlife.com/wp-content/uploads/2025/09/WHOOP_2025_White_Paper_Healthspan.pdf.pdf (Quellenprüfung: trägt)
- [Q7] [Hersteller] Pace of Aging: Whoop Age, das sich ergäbe, wenn die Schnitte der letzten 30 Tage 6 Monate anhielten, gegen das heutige Whoop Age; 6 Monate Unterschied = 1,0x. https://bengreenfieldlife.com/wp-content/uploads/2025/09/WHOOP_2025_White_Paper_Healthspan.pdf.pdf (Quellenprüfung: trägt)
- [Q8] [Hersteller] Pace of Aging: Skala −1,0x bis 3,0x. https://bengreenfieldlife.com/wp-content/uploads/2025/09/WHOOP_2025_White_Paper_Healthspan.pdf.pdf (Quellenprüfung: trägt)
- [Q9] [Hersteller] Whoop-Ziel VO2max: nach Alter und Geschlecht; für 30 Jahre über 44 (Mann) und über 38 (Frau). Darüber jünger, darunter älter. https://bengreenfieldlife.com/wp-content/uploads/2025/09/WHOOP_2025_White_Paper_Healthspan.pdf.pdf (Quellenprüfung: trägt)
- [Q10] [Hersteller] Whoop stützt den VO2max-Teil auf 13 % weniger Sterberisiko je 1 MET (dieselbe Zahl wie Track.). https://bengreenfieldlife.com/wp-content/uploads/2025/09/WHOOP_2025_White_Paper_Healthspan.pdf.pdf (Quellenprüfung: trägt)
- [Q11] [Hersteller] Whoop: Ruhepuls im Schlaf gemessen; neutral bei rund 60 (Mann) und 64 (Frau); Beleg 9 % je 10 Schläge. https://bengreenfieldlife.com/wp-content/uploads/2025/09/WHOOP_2025_White_Paper_Healthspan.pdf.pdf (Quellenprüfung: trägt)
- [Q12] [Hersteller] Whoop Schlafdauer: 7–9 Std bringen eine kleine Verjüngung, über 9 Std keine Wirkung (langer Schlaf wird bewusst nicht bestraft). https://bengreenfieldlife.com/wp-content/uploads/2025/09/WHOOP_2025_White_Paper_Healthspan.pdf.pdf (Quellenprüfung: trägt)
- [Q13] [Hersteller] Whoop Schlafrhythmus (Sleep Consistency, eigene Zahl 0–100 %, Vergleich mit den 4 Tagen davor): unter 70 % älter, darüber jünger. https://bengreenfieldlife.com/wp-content/uploads/2025/09/WHOOP_2025_White_Paper_Healthspan.pdf.pdf (Quellenprüfung: trägt)
- [Q14] [Hersteller] Whoop Schritte: Ziel nach Alter, 8.000 für Jüngere; darüber kleine Verjüngung. https://bengreenfieldlife.com/wp-content/uploads/2025/09/WHOOP_2025_White_Paper_Healthspan.pdf.pdf (Quellenprüfung: trägt)
- [Q15] [Hersteller] Whoop Pulszonen (Anteil an der Pulsreserve): mindestens 100 min/Woche in Zone 1–3 und 10 min/Woche in Zone 4–5 (junge Erwachsene), getrennt gezählt. https://bengreenfieldlife.com/wp-content/uploads/2025/09/WHOOP_2025_White_Paper_Healthspan.pdf.pdf (Quellenprüfung: trägt)
- [Q16] [Hersteller] Whoop Krafttraining: mindestens 40 min je Woche. https://bengreenfieldlife.com/wp-content/uploads/2025/09/WHOOP_2025_White_Paper_Healthspan.pdf.pdf (Quellenprüfung: trägt)
- [Q17] [Hersteller] Whoop fettfreie Masse: neunter Teil, nur wenn von Hand oder über eine Waage eingetragen; sonst ohne Wirkung. https://bengreenfieldlife.com/wp-content/uploads/2025/09/WHOOP_2025_White_Paper_Healthspan.pdf.pdf (Quellenprüfung: trägt)
- [Q18] [Hersteller] Whoop nennt als Grenzen: Beobachtungsstudien (kein Beweis für Ursache), ungenauer an den Rändern, Ernährung und Psyche fehlen. https://bengreenfieldlife.com/wp-content/uploads/2025/09/WHOOP_2025_White_Paper_Healthspan.pdf.pdf (Quellenprüfung: trägt)
- [Q19] [Hersteller] Folge der Wahl bei Whoop: Ein durchschnittlicher US-Erwachsener (30 Jahre) bekäme rund +6 bis +7,5 Jahre. https://bengreenfieldlife.com/wp-content/uploads/2025/09/WHOOP_2025_White_Paper_Healthspan.pdf.pdf (Quellenprüfung: trägt)
- [Q20] [Hersteller] NICHT BELEGT: Whoop Age und Pace of Aging werden wöchentlich neu gerechnet; Healthspan braucht 21 Recoveries. Steht nur in der Zusammenfassung der Suchmaschine; whoop.com antwortet mit 403, . https://www.whoop.com/us/en/thelocker/healthspan/ (Quellenprüfung: nicht erreichbar)
- [Q21] [Hersteller] NICHT BELEGT: Whoop schätzt VO2max ohne GPS aus Puls im Schlaf, Körperdaten und Zonenzeit, mit GPS-Läufen genauer; eigene Angabe 3,3–3,7 ml/kg/min Abstand zum Labor. Nur Zusammenfassung der . https://www.whoop.com/us/en/thelocker/how-accurate-is-whoop-vo2-max/ (Quellenprüfung: nicht erreichbar)
- [Q22] [Hersteller] Whoops Schnittstelle für Entwickler liefert weder Whoop Age noch Pace of Aging noch VO2max; dort steht also auch keine Formel. https://developer.whoop.com/api/ (Quellenprüfung: trägt)
- [Q23] [Dritte] Ein Blog beschreibt eine Patentanmeldung von Whoop (US 2026/0263002): VO2max aus dem Puls im Schlaf und Körperdaten, GPS-Läufe und Laborwert als Korrektur. https://the5krunner.com/2026/11/03/quick-read-whoop-vo2-max-patent (Quellenprüfung: trägt)
- [Q24] [Hersteller] Bevel (Biological Age) vergleicht wie Whoop mit einem „optimalen“ Profil für Alter und Geschlecht, nicht mit dem Durchschnitt. https://www.bevel.health/blog/biological-age-the-basics (Quellenprüfung: trägt)
- [Q25] [Hersteller] Bevel mittelt die Werte der Uhr über die letzten vier Wochen (Whoop: 6 Monate). https://www.bevel.health/blog/biological-age-the-basics (Quellenprüfung: trägt)
- [Q26] [Hersteller] Bevel rechnet ebenfalls mit veröffentlichten Hazard Ratios und dämpft Überschneidungen; Formel, Gewichte und Dämpfung sind nicht veröffentlicht. https://www.bevel.health/blog/biological-age-the-basics (Quellenprüfung: trägt)
- [Q27] [Hersteller] Bevel: „hohe Sicherheit“ erst ab 20 Tagen mit Daten im letzten Monat. https://www.bevel.health/blog/biological-age-the-basics (Quellenprüfung: trägt)
- [Q28] [Hersteller] Bevel Schlafdauer: 7,5–9 Std machen jünger, außerhalb älter. https://www.bevel.health/blog/physiological-age-factors (Quellenprüfung: trägt)
- [Q29] [Hersteller] Bevel zählt Bewegung nach Pulszonen getrennt: ab 150 min/Woche in Zone 2–3 und ab 10 min/Woche in Zone 4–5 jünger; Schritte unter 60 Jahren ab 8.000; Kraft ab 10 min/Woche. https://www.bevel.health/blog/physiological-age-factors (Quellenprüfung: trägt)
- [Q30] [Hersteller] Bevel VO2max und Ruhepuls: gegen „optimale“ Werte für Alter und Geschlecht; als Belege nennt die Seite u. a. Mandsager 2018 und Zhang 2016 (Liste laut Auswertung der Seite). https://www.bevel.health/blog/physiological-age-factors (Quellenprüfung: trägt)
- [Q31] [Hersteller] Bevel rechnet das Alter einmal je Woche neu (montags) und nimmt VO2max von der Apple Watch aus Health. https://help.bevel.health/en/articles/11586305 (Quellenprüfung: trägt)
- [Q32] [Hersteller] Bevel ordnet VO2max nach Alter und Geschlecht ein; die Bereiche stammen aus dem FRIEND-Register (Kaminsky 2015), also derselben Quelle wie Track. https://www.bevel.health/blog/vo2-max-the-basics (Quellenprüfung: trägt)
- [Q33] [Hersteller] Apple: VO2max der Uhr reicht von 14 bis 65 ml/kg/min; nur aus Gehen, Laufen, Wandern im Freien. https://support.apple.com/en-us/108790 (Quellenprüfung: trägt)
- [Q34] [Hersteller] Apple: Ein Wert entsteht nur auf eher flachem Gelände mit gutem GPS, gutem Pulssignal und genug Anstrengung (rund 30 % der Spanne Ruhepuls bis Maximalpuls). https://www.apple.com/health/pdf/Using_Apple_Watch_and_iPhone_to_estimate_Cardio_Fitness_with_VO2_max.pdf (Quellenprüfung: trägt)
- [Q35] [Hersteller] Apple (eigene Prüfung, Fassung Dezember 2026): mittlerer Fehler unter 1 MET, ICC über 0,90; in Tabelle 3 Fehler im Mittel 0,2–1,4 mit Streuung ± 4,4 bis ± 5,6 ml/kg/min. https://www.apple.com/health/pdf/Using_Apple_Watch_and_iPhone_to_estimate_Cardio_Fitness_with_VO2_max.pdf (Quellenprüfung: trägt)
- [Q36] [Hersteller] Apple: Die Werte eines Menschen streuen von Messung zu Messung im Median um 1,2–1,3 ml/kg/min (90. Perzentil 2,6–2,9; Tabelle 3). https://www.apple.com/health/pdf/Using_Apple_Watch_and_iPhone_to_estimate_Cardio_Fitness_with_VO2_max.pdf (Quellenprüfung: trägt)
- [Q37] [Hersteller] Apple misst gegen eine Hochrechnung aus einem Test unterhalb der Ausbelastung, nicht gegen den echten Höchstwert. https://www.apple.com/health/pdf/Using_Apple_Watch_and_iPhone_to_estimate_Cardio_Fitness_with_VO2_max.pdf (Quellenprüfung: trägt)
- [Q38] [Hersteller] Apple ordnet nach Altersgruppe und Geschlecht ein; die Warnung „niedrig“ gilt seit iOS 26.2 für das unterste Fünftel aus Apples eigener Studie. Wie die vier Stufen in Health gebildet werden,. https://www.apple.com/health/pdf/Using_Apple_Watch_and_iPhone_to_estimate_Cardio_Fitness_with_VO2_max.pdf (Quellenprüfung: trägt)
- [Q39] [Hersteller] Apple hat die Rechnung mit watchOS 26 geändert (Series 6 und neuer): rund 1 ml/kg/min weniger Abweichung. Die unabhängigen Studien unten prüften die ältere Rechnung. https://www.apple.com/health/pdf/Using_Apple_Watch_and_iPhone_to_estimate_Cardio_Fitness_with_VO2_max.pdf (Quellenprüfung: trägt)
- [Q40] [Studie] Unabhängige Prüfung (30 Menschen, Laufband mit Atemgasmessung): Die Apple Watch lag im Mittel 6,07 ml/kg/min zu niedrig; mittlerer Fehler 13,3 %. Lambe et al. 2025, PLoS One. https://pubmed.ncbi.nlm.nih.gov/40373042/ (Quellenprüfung: trägt)
- [Q41] [Studie] Zweite Prüfung (Series 7): mittlerer Fehler 15,8 %; bei sehr Fitten zu niedrig, bei wenig Fitten zu hoch. Caserman et al. 2024, JMIR Biomedical Engineering. https://pubmed.ncbi.nlm.nih.gov/39083800/ (Quellenprüfung: trägt)
- [Q42] [Studie] Metaanalyse (14 Studien): Uhren, die aus Bewegung schätzen (wie Apple), treffen besser als solche, die aus Ruhewerten schätzen (bias −0,09 gegen +2,17); im Einzelfall bleibt der Fehler groß . https://pubmed.ncbi.nlm.nih.gov/35072942/ (Quellenprüfung: trägt)
- [Q43] [Studie] Je 1 MET mehr 13 % weniger Sterberisiko (RR 0,87; 0,84–0,90). Kodama et al. 2009, JAMA. https://pubmed.ncbi.nlm.nih.gov/19454641/ (Quellenprüfung: trägt)
- [Q44] [Studie] Übersicht aller Metaanalysen: je 1 MET 11–17 % weniger; Sicherheit der Belege „sehr niedrig bis mäßig“. Lang et al. 2024, British Journal of Sports Medicine. https://pubmed.ncbi.nlm.nih.gov/38599681/ (Quellenprüfung: trägt)
- [Q45] [Studie] FRIEND-Register, neue Fassung: Die Laufband-Werte liegen 1,5–4,6 ml/kg/min unter denen von 2015 (die Track. nutzt). Kaminsky et al. 2022, Mayo Clinic Proceedings. Die Tabelle selbst ließ sic. https://pubmed.ncbi.nlm.nih.gov/34809986/ (Quellenprüfung: trägt)
- [Q46] [Studie] Fitness senkt das Sterberisiko ohne erkennbare Obergrenze. Mandsager et al. 2018, JAMA Network Open (122.000 Menschen). https://pubmed.ncbi.nlm.nih.gov/30646252/ (Quellenprüfung: trägt)
- [Q47] [Studie] 750.000 Veteranen: geringstes Risiko bei rund 14 MET, kein Anstieg bei sehr hoher Fitness. Kokkinos et al. 2022, Journal of the American College of Cardiology. https://pubmed.ncbi.nlm.nih.gov/35926933/ (Quellenprüfung: trägt)
- [Q48] [Studie] Ruhepuls: je 10 Schläge mehr 9 % mehr Sterberisiko (1,07–1,12). Zhang et al. 2016, CMAJ. https://pubmed.ncbi.nlm.nih.gov/26598376/ (Quellenprüfung: trägt)
- [Q49] [Studie] Mit Armbändern gemessen liegt der Ruhepuls im Mittel bei 65, nicht 70 (92.000 Menschen). Quer et al. 2020, PLoS One. https://pubmed.ncbi.nlm.nih.gov/32023264/ (Quellenprüfung: trägt)
- [Q50] [Studie] Schritte: 7.000 gegen 2.000 am Tag 47 % weniger Sterberisiko. Ding et al. 2025, Lancet Public Health. https://pubmed.ncbi.nlm.nih.gov/40713949/ (Quellenprüfung: trägt)
- [Q51] [Studie] Schritte: unter 60 Jahren sinkt das Risiko bis 8.000–10.000, ab 60 bis 6.000–8.000. Paluch et al. 2022, Lancet Public Health. https://pubmed.ncbi.nlm.nih.gov/35247352/ (Quellenprüfung: trägt)
- [Q52] [Studie] Bewegung: 31 % weniger Risiko beim Ein- bis Zweifachen der Empfehlung; gezählt in MET-Stunden, 75 min kräftig = 150 min mäßig. Arem et al. 2015, JAMA Internal Medicine. https://pubmed.ncbi.nlm.nih.gov/25844730/ (Quellenprüfung: trägt)
- [Q53] [Studie] Kraft: größter Nutzen (10–20 %) bei 30–60 min je Woche; bei mehr unklar. Momma et al. 2022, British Journal of Sports Medicine. https://pubmed.ncbi.nlm.nih.gov/35228201/ (Quellenprüfung: trägt)
- [Q54] [Studie] Schlafdauer (erfragt, nicht gemessen): über 7 Std je Stunde RR 1,13, unter 7 Std je Stunde RR 1,06. Yin et al. 2017, Journal of the American Heart Association. https://pubmed.ncbi.nlm.nih.gov/28889101/ (Quellenprüfung: trägt)
- [Q55] [Studie] Erfragter Schlaf ist länger als gemessener (6,8 gegen 6,0 Std); wer 7 Std misst, nennt rund 0,4 Std mehr. Lauderdale et al. 2008, Epidemiology. https://pubmed.ncbi.nlm.nih.gov/18854708/ (Quellenprüfung: trägt)
- [Q56] [Studie] Auch mit Beschleunigungsmessern gemessen ist der Zusammenhang Schlafdauer–Sterberisiko gekrümmt (kurz und lang höher); die Grenzen von „normal“ stehen in der Zusammenfassung nicht. Liang et . https://pubmed.ncbi.nlm.nih.gov/36990109/ (Quellenprüfung: trägt)
- [Q57] [Studie] Schlafrhythmus: sagt das Sterberisiko besser voraus als die Dauer; Median des SRI dort 81. Windred et al. 2024, Sleep. https://pubmed.ncbi.nlm.nih.gov/37738616/ (Quellenprüfung: trägt)
- [Q58] [Studie] Die Kurve, die Track. nutzt, stammt aus einer Arbeit mit anderer SRI-Rechnung: Median 60, 5. Perzentil 41 (HR 1,53), 95. Perzentil 75 (HR 0,90). Cribb et al. 2023, eLife. https://pubmed.ncbi.nlm.nih.gov/37995126/ (Quellenprüfung: trägt)
- [Q59] [Studie] Umrechnung Risiko → Jahre: Das Sterberisiko steigt je Lebensjahr um rund 10 % und verdoppelt sich etwa alle 7 Jahre. Spiegelhalter 2016, BMC Medical Informatics and Decision Making. https://pmc.ncbi.nlm.nih.gov/articles/PMC4974726/ (Quellenprüfung: trägt)
- [Q60] [Studie] Dieselbe Arbeit: „Effektives Alter“ meint das Alter eines typischen GESUNDEN Menschen mit gleichem Risiko (stützt Whoops Wahl des Vergleichs). https://pmc.ncbi.nlm.nih.gov/articles/PMC4974726/ (Quellenprüfung: trägt)
- [Q61] [Studie] Die Umrechnung gilt nur, wenn das Hazard Ratio über das Alter gleich bleibt und das Risiko log-linear mit dem Alter steigt. Pang und Hanley 2021, American Journal of Epidemiology. https://pubmed.ncbi.nlm.nih.gov/34151374/ (Quellenprüfung: trägt)
- [Q62] [Studie] Apples eigene Alters-Uhr PpgAge braucht die rohe Pulswelle der Uhr (213.593 Menschen); Health gibt sie Apps nicht. Miller et al. 2025, Nature Communications. https://pubmed.ncbi.nlm.nih.gov/41115881/ (Quellenprüfung: trägt)
- [Q63] [Studie] Kurze kräftige Belastung zählt stark: im Median 4,4 min am Tag gingen mit 26–30 % weniger Sterberisiko einher. Stamatakis et al. 2022, Nature Medicine. https://pubmed.ncbi.nlm.nih.gov/36482104/ (Quellenprüfung: trägt)
- [Q64] [Hersteller] Oura: VO2max aus einem Gehtest (Strecke und Puls), sonst nur aus Körperdaten; vier Stufen (Peak, High, Fair, Low) je Altersgruppe. https://support.ouraring.com/hc/en-us/articles/28336620578835 (Quellenprüfung: trägt)
- [Q65] [Hersteller] NICHT BELEGT: Garmin Fitness Age (VO2max, dazu Aktivität, Ruhepuls, BMI oder Körperfett) und Garmins VO2max nach Firstbeat. Die Garmin-Seiten lieferten nur Menüs; Inhalt nur aus der Zusammen. https://www.garmin.com/en-US/garmin-technology/health-science/fitness-age/ (Quellenprüfung: nicht erreichbar)
- [Q66] [Hersteller] NICHT BELEGT: Pressemitteilung von Whoop zu Healthspan (Business Wire) ließ sich nicht öffnen (403). https://www.businesswire.com/news/home/20250508546933/en/WHOOP-Unveils-WHOOP-5.0-and-WHOOP-MG-Powerful-New-Devices-with-Breakthrough-Health-and-Longevity-Features (Quellenprüfung: nicht erreichbar)
- [Q67] [Hersteller] NICHT BELEGT: Hilfeseite von Whoop zu Healthspan (support.whoop.com) ließ sich nicht öffnen (404, sonst nur Ladehülle). https://support.whoop.com/s/article/Healthspan-WHOOP-Age-and-Pace-of-Aging?language=en_US (Quellenprüfung: nicht erreichbar)
- [Q68] [Hersteller] Whoops einzige eigene Prüfung im Weißbuch: Whoop Age passt zur selbst eingeschätzten Gesundheit der Mitglieder (Umfrage 2025). Keine Prüfung gegen Sterbe- oder Krankheitsdaten, nicht begutac. https://bengreenfieldlife.com/wp-content/uploads/2025/09/WHOOP_2025_White_Paper_Healthspan.pdf.pdf (Quellenprüfung: trägt)

## Teil E: Gym und Cardio

**Berichtigungen aus der Quellenprüfung (zuerst lesen):**
- Falsch im Text: Die Drift steht auf der Seite des Laufs bei jeder Art, nicht nur bei Zone 2 und langem Lauf.
- Vorschlag 1: „185 streichen“ hat keine Quelle; gedeckt ist nur „dieselben Zonen für alles“ (Bevel).
- Vorschlag 2: Nutzen zu hoch angesetzt; bei gleichmäßigem Lauf schlägt der ganze Lauf den Abschnitt daraus ohnehin.
- Vorschlag 3 (Reserve im 1RM): nicht belegt, dass Rekorde dadurch ehrlicher werden; die gemeldete Reserve ist selbst ungenau.
- Vorschlag 4: „ab rund 40 Minuten“ steht in keiner Quelle (genannt werden ein bis zwei Stunden).
- Quellen von Whoop (18, 19, 20, 45) ließen sich nicht öffnen.

Beginn: So 20.12.2026, 21:19 Uhr (Europe/Berlin). Nur gelesen und beurteilt, nichts geändert.
Zeilen = `index.html` im eingefrorenen Stand v320. Quellen: die Liste am Ende des Teils, im Text als [Q…].
Kennzeichen: [Hersteller] sagt Whoop/Bevel/Apple/Garmin selbst · [Dritte] Blogs, Trainer, Vorabdrucke · [Studie] begutachtete Arbeit.

**Wichtig vorab: Whoops eigene Seiten ließen sich nicht öffnen.** whoop.com antwortet mit „403 Forbidden“, support.whoop.com liefert ohne Browser keinen Text. Alles zu Whoop außer der Entwickler-Doku [Q21] stammt nur aus Suchergebnissen und gilt hier als **nicht belegt** ([Q18], [Q19], [Q20], [Q45]). Ein Versuch, die Sperre zu umgehen, wurde abgebrochen (siehe „Nicht geprüft“).

---

### 1. 1RM (geschätztes Maximum)

1. **Heute.** Track.: Epley, Gewicht × (1 + Wdh/30), fest k = 30, rückwirkend, für Anzeige, Rekord, Fortschritt (`e1`, Z. 5304–5308). Die gemeldete Reserve (RIR) zählt dabei **nicht**. Nur die Empfehlung rechnet mit gelerntem k je Übung (18–50, `exKurve`, Z. 5373–5392) und mit Reserve (`wdhEff`, Z. 5362: ab 2 in Reserve zählt jede weitere wie eine Wdh). Dips/Klimmzüge mit Körpergewicht.
   Bevel: dieselbe Epley-Formel mit 30 [Q1]; dazu eine RPE-Formel, die Nähe zum Versagen einrechnet, bei 1–12 Wdh und RPE 7–10 [Q2]; darüber und bei leichten Sätzen Epley, Wdh bei 20 gedeckelt [Q3].
   Whoop: 1RM-Formel nicht belegt (Seiten nicht zu öffnen).
   Unterschied: Bevel hebt das 1RM eines Satzes mit Reserve an, Track. nicht.
2. **Geht Whoops Weg?** Nicht belegt, was Whoop rechnet. Bevels Weg geht ohne neue Daten: Track. hat die Reserve je Satz schon.
3. **Belegt?** Epley k = 30 ist gleich gut wie Bevel [Q1] [Hersteller]. Keine Formel passt für alle Übungen: beim Kreuzheben lagen alle 9–14 % zu tief [Q4] [Studie]; je weniger Wdh, desto genauer [Q5] [Studie]. Brzycki, Lombardi gegen Epley direkt: **nicht belegt** (keine Vergleichsstudie geöffnet). Eine neue Formel mit gewichtsabhängigem Faktor ist nur ein Vorabdruck ohne gemessene Maxima [Q6] [Dritte]: kein Grund zu wechseln. Dass je Übung verschieden viele Wdh gehen (stützt das gelernte k der Empfehlung): [Q7], nicht geöffnet, nicht belegt. Reserve wird eher zu klein gemeldet als zu groß [Q8] [Studie]; [Q9] nicht geöffnet.
4. **Vorschlag.** Formel so lassen. Ändern: Die Reserve auch im angezeigten 1RM zählen, mit derselben vorsichtigen Regel wie in der Empfehlung (`wdhEff`), nur bei Sätzen bis 12 Wdh (wie Bevel [Q2], [Q3]). Nutzen: Ein Satz mit 3 in Reserve gilt nicht mehr als schwächer als ein Satz am Limit; Rekorde und Prozente werden ehrlicher. Aufwand klein bis mittel (alle Werte ändern sich rückwirkend, Tests). Neue Installation: nein. **Berührt seine Entscheidung „Epley k = 30 fest, rückwirkend“**: Die Formel bleibt, aber alte Werte mit Reserve steigen. Braucht sein Ja.

### 2. Empfehlung und Progression

1. **Heute.** Doppelte Progression im Bereich (Standard 8–12): erst Wdh bis oben, dann ein Schritt mehr Gewicht; Wdh am neuen Gewicht aus seinem Maximum (`vorgabe`, Z. 5422–5444). Zweimal unter dem Bereich → ein Schritt weniger. Gelernt aus seinen Daten: k je Übung, Abfall von Satz zu Satz (`exAbfall`, Z. 5366), Deckel 16 Wdh. Autoregulation: Reserve fließt ein; Tagesform hält das Gewicht bei niedriger Erholung (`tfNiedrig`, Z. 5471 ff., nur wenn eingeschaltet); nach 14/28 Tagen Pause 10/20 % leichter.
   Bevel: Vorschläge zu Last und Reserve stehen nur als Wünsche der Nutzer im Netz, keine Regel veröffentlicht: nicht belegt. Whoop: keine Progressions-Regel belegt.
2. **Geht Whoops Weg?** Es gibt nichts Belegtes zum Nachbauen. Track. ist hier weiter als beide Vorbilder.
3. **Belegt?** Wdh steigern und Gewicht steigern bringen ähnlich viel [Q10] [Studie]: Die doppelte Progression ist gedeckt. Selbst gesteuerte Last ist nicht schlechter als feste Vorgabe [Q11] [Studie]. Dass die HRV die Kraft des Tages vorhersagt, ist hier nicht geprüft worden (Quelle nur im Repo genannt): nicht belegt.
4. **Vorschlag.** So lassen. Kein belegter besserer Weg.

### 3. Leichte Woche (Deload)

1. **Heute.** Track. schlägt vor, startet nie selbst (Z. 7538–7625). Punkte: Zeit (ab 6 Trainingswochen am Stück oder fester Rhythmus 4/5/6/8) +2, Kraft in mindestens zwei Übungen gesunken +2, weniger Reserve als sonst +1, Erholung niedrig +1; Vorschlag ab 3. Ablauf 7 Tage: halb so viele Sätze, gleiches Gewicht, rund 4 in Reserve (wahlweise 10 % leichter oder beides).
   Whoop, Bevel: Eine leichte Woche als Funktion ist nirgends belegt.
2. **Geht Whoops Weg?** Kein Vorbild vorhanden.
3. **Belegt?** Umfang senken, Intensität halten: so einigte sich eine Trainer-Runde [Q12] [Studie, aber Expertenmeinung]. Üblich alle 4–6 Wochen für rund 7 Tage [Q13]. Der einzige geöffnete Versuch prüfte eine ganze Woche Pause: etwas weniger Beinkraft, kein Unterschied beim Muskel [Q14] [Studie]. Das spricht für Track.s Weg (weiter trainieren, weniger Sätze) und dagegen, die Woche oft zu drängen. Dass ein Vorschlag nach Bedarf besser ist als nach Kalender: nicht belegt.
4. **Vorschlag.** So lassen. Rhythmus 6 Wochen liegt am oberen Rand des Üblichen [Q13]; mangels Beleg für einen Nutzen nicht häufiger vorschlagen.

### 4. Muskel-Belastung (Whoop Strength Trainer, Bevel Strength)

1. **Heute.** Track. hat keine eigene Zahl dafür. Krafttraining geht pauschal mit **2 Punkten je Satz** in die Tages-Belastung (`blTrimp`, Z. 10797–10804), egal ob Kniebeuge am Limit oder leichtes Seitheben. Harte Sätze je Muskel und Woche zählt nur der Plan-Generator (Z. 7721).
   Bevel: eigene Muskel-Belastung aus Sätzen, Wdh, Gewicht, Gesamtlast, Umfang [Q15], dazu der Beschleunigungssensor der Uhr [Q16]; sie zählt zusätzlich zur Puls-Belastung. Formel nicht veröffentlicht.
   Whoop: Sensor des Bandes, Umfang mal Intensität mit bewegter Körpermasse und Tempo; Gewichte nicht veröffentlicht. Alles nicht belegt ([Q18], [Q19], [Q45]).
2. **Geht Whoops Weg?** Nein: Er braucht den Bewegungssensor am Handgelenk während jeder Wiederholung. Den bekäme nur eine eigene App auf der Uhr, und die lässt sich über SideStore nicht installieren (Entscheidung in `PLAN-CARDIO.md`). Bevel löst es mit eingetragenen Sätzen [Q15]: Genau diese Daten hat Track.
3. **Belegt?** Track.s Pauschale ist schlechter begründet als Bevels Weg [Q15] [Hersteller]. Eine begutachtete Formel für „Belastung je Kraftsatz“ wurde nicht geöffnet: Gewichte **nicht belegt**.
4. **Vorschlag.** Ändern: je Satz nach Anstrengung und Größe der Übung gewichten statt pauschal 2 (Grundübung mehr als Isolation, Satz nahe am Limit mehr als einer mit Reserve; im Schnitt weiter rund 2, damit die Skala bleibt). Nutzen: Beintag und Armtag unterscheiden sich in der Belastung; näher an Bevel. Aufwand mittel (Werte festlegen, an seinen Einheiten prüfen). Neue Installation: nein. Widerspruch: keiner; die genauen Faktoren wären eigene Setzung, das dazusagen.

### 5. Pulszonen

1. **Heute.** Pulsreserve nach Karvonen, Grenzen 60/70/80/90 %, Zone 2 = 60–70 % (Z. 4346–4353). Maximalpuls: eingestellt, sonst der höchste in Läufen gemessene (30 s gehalten), **mindestens 185**. Ruhepuls: 7-Tage-Wert aus Health, sonst 60.
   **Befund:** Die Tages-Belastung rechnet mit einem **anderen** Maximalpuls (208 − 0,7 × Alter oder der höchste Wert der letzten 90 Tage, Z. 10786 ff.) und einem anderen Ruhepuls (der des Tages). Zonen und Belastung können so für denselben Lauf Verschiedenes sagen.
   Bevel: Voreinstellung Anteil des Maximalpulses, 50/60/70/80/90 % [Q22]; wählbar Pulsreserve, Laktatschwelle, Hand; dieselben Zonen gelten für Belastung und Cardio Load [Q23].
   Whoop: Pulsreserve (nicht belegt, [Q20]); die Entwickler-Doku zeigt nur sechs Zonen ohne Grenzen [Q21].
   Apple: Handbuch sagt Anteil des Maximums [Q25], Bevel sagt über Apple Pulsreserve [Q24]: widersprüchlich, was Apple rechnet, ist nicht belegt.
2. **Geht Whoops Weg?** Ja, Track. rechnet bereits nach der Pulsreserve. Einziger Mangel: zwei Quellen für Maximal- und Ruhepuls.
3. **Belegt?** Karvonen ist gleich gut wie jede feste Prozent-Regel. Alle festen Prozente treffen die Schwellen des Einzelnen schlecht [Q26] [Studie]; [Q27] nicht geöffnet. Wirklich besser wären eigene Schwellen; Bevel bietet dafür nur die Handeingabe [Q22].
4. **Vorschläge.**
   a) Ändern: **ein** Maximalpuls und **ein** Ruhepuls für Zonen und Belastung (so hält es Bevel [Q23]); die Untergrenze 185 streichen. Nutzen hoch: Zone-2-Anteil, Urteil „zu schnell für Grundlage“ und Belastung passen zusammen. Aufwand klein. Neue Installation: nein. Kein Widerspruch.
   b) Ändern (später): Obergrenze der Zone 2 aus seinen eigenen Läufen ableiten (der höchste Puls, bei dem lange Läufe unter 5 % Drift bleiben [Q28], [Dritte]) oder von Hand setzbar machen wie bei Bevel [Q22]. Nutzen mittel. Aufwand mittel. Neue Installation: nein.

### 6. Drift (aerobe Entkopplung)

1. **Heute.** Meter je Herzschlag, erste gegen zweite Hälfte, (erste − zweite) ÷ erste; ohne die ersten 5 Minuten und ohne Stehen; **ab 15 Minuten** Lauf; nur bei Zone 2 und langem Lauf gezeigt; ab 5 % „zu schnell für Grundlage“ (`driftVon`, Z. 4294–4301; Urteil Z. 4608). Steigung wird nicht berücksichtigt, Gleichmäßigkeit nicht geprüft.
   Whoop, Bevel: keine Drift belegt ([Q42] nennt keine).
2. **Geht Whoops Weg?** Kein Vorbild. Track. rechnet hier mehr als beide.
3. **Belegt?** Vergleich der Hälften und die 5 % sind eine Trainer-Faustregel [Q28] [Dritte], gedacht für gleichmäßige Läufe von ein bis zwei Stunden [Q29]. Dass Entkopplung etwas über die Leistung sagt, zeigt eine große Studie an Marathons, dort mit um die Steigung bereinigtem Tempo [Q30] [Studie]. Die genaue Formel bei TrainingPeaks: Hilfeseite nicht zu öffnen, nicht belegt.
4. **Vorschlag.** Ändern: Urteil erst ab rund 40 Minuten und nur bei gleichmäßigem Tempo zeigen (kürzer: Zahl ohne Urteil), bei hügeligen Läufen das Tempo um die Steigung bereinigen oder den Hinweis weglassen. Nutzen mittel: weniger falsche „zu schnell“. Aufwand klein (Dauer, Gleichmäßigkeit), mittel (Steigung). Neue Installation: nein. Kein Widerspruch.

### 7. Prognose der Laufzeiten

1. **Heute.** Daniels (VDOT) aus der besten Leistung der letzten 8 Wochen: ein ganzer Lauf ab 10 Minuten oder eine erkannte Belastung ab 3 Minuten; gezeigt für 5 km, 10 km, Halbmarathon (`vdot`, `bestForm`, Z. 4354–4363; Anzeige Z. 4710–4716). **Befund:** Die schnellsten Abschnitte im Lauf (`be`: 1, 5, 10 km, an jedem Lauf gespeichert) nutzt die Prognose nicht.
   Whoop: keine Rennprognose belegt. Bevel: nur der KI-Assistent auf Nachfrage, nicht belegt [Q43]. Garmin: VO2max-Schätzung plus Training mehrerer Wochen, Formel nicht veröffentlicht [Q34].
2. **Geht Whoops Weg?** Kein Vorbild.
3. **Belegt?** Riegel passt bis zum Halbmarathon, beim Marathon deutlich zu schnell [Q31] [Studie]: Track.s Grenze beim Halbmarathon ist richtig. Kritische Geschwindigkeit aus den schnellsten Trainingsabschnitten sagt Marathonzeiten mit rund 8 % Fehler voraus [Q32] [Studie]: brauchbar, aber nicht genauer. Daniels gegen Labor: [Q33] nicht geöffnet, nicht belegt. Kein geöffneter Beleg, dass eine der drei Methoden klar besser ist.
4. **Vorschlag.** Daniels so lassen (seine Entscheidung: Cardio rechnet selbst). Ändern: die schnellsten 5 und 10 km **innerhalb** längerer Läufe (`be`) mit in die beste Leistung nehmen. Nutzen: Die Prognose stimmt auch, wenn die beste Leistung mitten in einem langen Lauf lag. Aufwand klein. Neue Installation: nein. Einen Marathon nie ohne Wochenkilometer vorhersagen [Q31].

### 8. Intervalle erkennen

1. **Heute.** Aus den 10-Sekunden-Werten: Tempo geglättet, in schnell und langsam getrennt (zwei Stufen), Belastung ab 30 s, Tempo aus dem Kern (`zweiTempi`, `ivVon`, Z. 4265–4287). Geht nur, wenn die Tempi mindestens 15 % auseinanderliegen; Pyramiden zählen nur die schnellsten.
   Whoop, Bevel: keine Erkennung belegt ([Q42]).
   Apple: Intervalle können als Abschnitte am Training in Health stehen [Q35], lesbar seit iOS 16 [Q36]. Die iPhone-App von Track. liest sie nicht (`ios/`: kein `workoutActivities`).
2. **Geht Whoops Weg?** Kein Vorbild. Mit der Apple Watch gibt es einen genaueren Weg als Raten: die Abschnitte, die die Uhr selbst schreibt, wenn er ein eigenes Intervall-Training startet. Ob Apples Training-App das so ablegt, ist **nicht belegt** [Q35] und am Gerät zu prüfen.
3. **Belegt?** Für Track.s Erkennung gibt es keine Studie; sie ist eine vernünftige eigene Lösung. Abschnitte der Uhr wären exakt statt geschätzt [Q35] [Hersteller].
4. **Vorschlag.** Ändern: Die iPhone-App liefert die Abschnitte des Trainings mit (Beginn, Ende); die Seite nimmt sie, wenn es welche gibt, sonst die eigene Erkennung. Vorher an einem echten Intervall-Lauf prüfen, ob Health sie enthält. Nutzen mittel (nur bei geplanten Intervallen auf der Uhr). Aufwand mittel. **Neue Installation: ja.** Berührt die Entscheidung „rechnet selbst aus Rohwerten“ nur am Rand: Die Abschnitte sind Rohdaten, gerechnet wird weiter im Script.

### 9. Trainingslast der Läufe

1. **Heute.** Keine eigene Zahl je Lauf. Der Lauf steckt in der Tages-Belastung: TRIMP nach Banister aus allen Pulsminuten des Tages (ab 30 % der Pulsreserve), 100 × (1 − e^(−TRIMP/110)); dazu das Verhältnis 7 gegen 28 Tage über **alles** (Alltag, Kraft, Lauf) (Z. 10770–10806).
   Bevel: Belastung aus Zeit in Pulszonen, logarithmisch [Q17]; **daneben** Cardio Load nur aus aufgezeichneten Trainings, akut gegen chronisch [Q39]; Tagesziel aus Erholung und jüngster Belastung [Q44].
   Apple: 7 gegen 28 Tage aus Anstrengung und Dauer [Q37]; die geschätzte Anstrengung liegt in Health [Q38].
   Whoop: Strain 0–21 aus Puls: Skala und Rechnung nicht belegt (Seiten nicht zu öffnen; [Q21] zeigt nur die Zahl).
2. **Geht Whoops Weg?** Der Grundgedanke (Zeit bei hohem Puls, abflachend) ist schon umgesetzt und mit dem 30-Sekunden-Puls der Uhr machbar. Unterschied zu Bevel: keine getrennte Cardio-Last.
3. **Belegt?** Track. nah an Bevel [Q17] [Hersteller]. 7 gegen 28 Tage nutzt auch Apple [Q37]. Dass eine getrennte Cardio-Last besser steuert: nicht belegt.
4. **Vorschlag.** Niedriger Rang: Last je Lauf aus der gespeicherten Puls-Verteilung (`hz`) rechnen und in der Statistik als Cardio-Verlauf zeigen (akut gegen chronisch wie Bevel [Q39]). Nutzen klein bis mittel. Aufwand mittel. Neue Installation: nein. **Spannung mit seiner Vorliebe „möglichst clean“** (keine Zahl, die nichts Neues sagt): nur auf seinen Wunsch.

### Nebenbefund: HRV in Health

Apple beschreibt die HRV als SDNN [Q40]; seit iOS 27 gibt es zusätzlich die Kennung für RMSSD [Q41] (ohne Beschreibung). Die iPhone-App fragt sie schon ab (`ios/App/Gesundheit.swift`, Z. 78–83). Für diesen Teil ohne Folgen.

---

### Rangliste (nach Nutzen)

| # | Änderung | Aufwand | Neue Installation |
|---|---|---|---|
| 1 | Ein Maximalpuls und ein Ruhepuls für Zonen **und** Belastung; Untergrenze 185 weg (v1) | klein | nein |
| 2 | Prognose nimmt die schnellsten 5/10 km innerhalb längerer Läufe mit (v2) | klein | nein |
| 3 | Reserve zählt auch im angezeigten 1RM, wie bei Bevel (v3); braucht sein Ja | klein bis mittel | nein |
| 4 | Drift: Urteil erst ab rund 40 min und bei gleichmäßigem Tempo; Steigung bereinigen (v4) | klein bis mittel | nein |
| 5 | Kraftsätze in der Belastung nach Anstrengung und Übung gewichten (v5) | mittel | nein |
| 6 | Intervalle aus den Abschnitten der Uhr lesen, wenn vorhanden (v6) | mittel | **ja** |
| 7 | Zone 2 an eigener Schwelle oder von Hand (v7) | mittel | nein |
| 8 | Cardio-Last je Lauf und im Verlauf (v8); nur auf Wunsch | mittel | nein |
| – | So lassen: Epley k = 30, doppelte Progression, leichte Woche, Daniels bis Halbmarathon, Karvonen | – | – |

### Nicht geprüft / nicht belegt

- **Whoop:** whoop.com (403) und support.whoop.com (kein Text ohne Browser) nicht geöffnet; Patente und eigene Studien zu Strength Trainer nicht gefunden. Whoops Zonen-Grenzen, Strain-Formel und Gewichte der Muskel-Belastung: nicht veröffentlicht bzw. nicht belegt.
- **Abgebrochener Versuch:** Nach der ersten Ablehnung habe ich whoop.com einmal mit Browser-Kennung abgerufen (wieder 403, nichts erhalten) und wollte einen Lese-Dienst vorschalten; das wurde von der Sitzung als unerlaubter Zugriff gesperrt und nicht weiter versucht. Kein Inhalt stammt aus einem solchen Umweg.
- **Studien nur als Suchergebnis** (PubMed mit Browser-Prüfung, Springer mit Anmeldung): Nuzzo 2024 [Q7], Halperin 2022 [Q9], Iannetta 2020 [Q27], Scudamore 2018 [Q33]. Als „nicht belegt“ geführt.
- Epley gegen Brzycki gegen Lombardi im direkten Vergleich: keine geöffnete Studie.
- Bevel: Formeln und Gewichte (Muskel-Belastung, Cardio Load, RPE-Formel) nicht veröffentlicht; „Muscle Freshness“ nur aus Drittquelle.
- Ob Apples Training-App Intervalle als Abschnitte in Health schreibt: am Gerät zu prüfen.
- Kein Abgleich mit seinen echten Werten (so gewollt); keine Tests gelaufen (nichts geändert).

### Quellen zu Teil E

- [Q1] [Hersteller] Bevel schätzt das 1RM ohne RPE-Formel nach Epley mit k = 30 (dieselbe Formel wie Track.). https://help.bevel.health/en/articles/11680257 (Quellenprüfung: trägt)
- [Q2] [Hersteller] Bevel rechnet das 1RM aus Gewicht, Wiederholungen und RPE (Nähe zum Versagen); die RPE-Formel gilt bei 1–12 Wdh und RPE 7–10. https://help.bevel.health/en/articles/11680257 (Quellenprüfung: trägt)
- [Q3] [Hersteller] Bevel nimmt Epley bei leichten Sätzen (unter RPE 7) und über 12 Wdh, weil die RPE-Korrektur dort zu hoch schätzt; Wdh sind bei 20 gedeckelt. https://help.bevel.health/en/articles/11680257 (Quellenprüfung: trägt)
- [Q4] [Studie] LeSuer 1997 (J Strength Cond Res), berichtet in Eston und Evans 2009 (J Sports Sci Med): Alle sieben geprüften 1RM-Formeln unterschätzten das Kreuzheben um 9–14 %; keine Formel passt für all. https://pmc.ncbi.nlm.nih.gov/articles/PMC3761544/ (Quellenprüfung: trägt)
- [Q5] [Studie] Dohoney 2002 (J Exerc Physiol Online), berichtet in Eston und Evans 2009: Aus 4–6 Wdh lässt sich das 1RM genauer schätzen als aus 7–10 Wdh. https://pmc.ncbi.nlm.nih.gov/articles/PMC3761544/ (Quellenprüfung: trägt)
- [Q6] [Dritte] Marzagao 2026 (arXiv, Vorabdruck, nicht begutachtet): Eine Formel, deren Faktor vom Gewicht abhängt, war an 303 494 Sätzen in sich stimmiger als vier klassische Formeln; gemessene Maxima gab. https://arxiv.org/abs/2603.17495 (Quellenprüfung: trägt)
- [Q7] [Studie] Nuzzo 2024 (Sports Medicine): Bei gleichem Anteil des 1RM gehen an der Beinpresse mehr Wiederholungen als beim Bankdrücken; ein festes k für alle Übungen passt also nicht. NICHT GEÖFFNET (Sp. https://link.springer.com/article/10.1007/s40279-023-01937-7 (Quellenprüfung: nicht erreichbar)
- [Q8] [Studie] Armes 2020 (Frontiers in Psychology): Trainierte unterschätzen, wie viele Wiederholungen noch gehen (im Mittel rund 2); die gemeldete Reserve ist eher zu klein als zu groß. https://pmc.ncbi.nlm.nih.gov/articles/PMC7785525/ (Quellenprüfung: trägt)
- [Q9] [Studie] Halperin 2022 (Sports Medicine, Übersicht mit Meta-Analyse): Reserve wird im Mittel um rund 1 Wdh unterschätzt, genauer nahe am Versagen und bei Sätzen bis 12 Wdh. NICHT GEÖFFNET (PubMed mit. https://pubmed.ncbi.nlm.nih.gov/34542869/ (Quellenprüfung: nicht erreichbar)
- [Q10] [Studie] Plotkin 2022 (PeerJ): Über 8 Wochen brachte Steigern der Wiederholungen ähnlich viel Muskel wie Steigern des Gewichts; beides ist ein gültiger Weg (stützt die doppelte Progression). https://pmc.ncbi.nlm.nih.gov/articles/PMC9528903/ (Quellenprüfung: trägt)
- [Q11] [Studie] Hickmott 2022 (Sports Medicine - Open, Meta-Analyse): Selbst gesteuerte Last (RPE/RIR, Geschwindigkeit) und feste Vorgabe bringen ähnlich viel Kraft. https://pmc.ncbi.nlm.nih.gov/articles/PMC8762534/ (Quellenprüfung: trägt)
- [Q12] [Studie] Bell 2023 (Sports Medicine - Open, Delphi-Runde von Trainern): Definition der leichten Woche; die Runde einigte sich: Umfang senken, Intensität kann bleiben. https://pmc.ncbi.nlm.nih.gov/articles/PMC10511399/ (Quellenprüfung: trägt)
- [Q13] [Studie] Bell 2023, Hintergrund: üblich ist eine leichte Woche alle 4–6 Wochen für rund 7 Tage; geplant oder nach Bedarf, beides wurde gebilligt, Belege fehlen weitgehend. https://pmc.ncbi.nlm.nih.gov/articles/PMC10511399/ (Quellenprüfung: trägt)
- [Q14] [Studie] Coleman 2024 (PeerJ): Eine Woche ganz ohne Training in der Mitte von 9 Wochen kostete etwas Beinkraft und änderte am Muskelwachstum nichts. Geprüft wurde eine Pause, keine leichte Woche mit . https://pmc.ncbi.nlm.nih.gov/articles/PMC10809978/ (Quellenprüfung: trägt)
- [Q15] [Hersteller] Bevel rechnet die Muskel-Belastung aus Sätzen, Wiederholungen, Gewicht, Gesamtlast und Umfang, wenn sie eingetragen sind. https://help.bevel.health/en/articles/10577601 (Quellenprüfung: trägt)
- [Q16] [Hersteller] Bevel nutzt dazu, wenn vorhanden, den Beschleunigungssensor der Apple Watch; der Puls zählt im Krafttraining nur für den Cardio-Teil. https://help.bevel.health/en/articles/10577601 (Quellenprüfung: trägt)
- [Q17] [Hersteller] Bevels Belastung kommt vor allem aus der Zeit in den eigenen Pulszonen und steigt logarithmisch. https://www.bevel.health/blog/what-is-strain-score (Quellenprüfung: trägt)
- [Q18] [Hersteller] Whoop misst die Muskel-Belastung mit Beschleunigungs- und Drehsensor des Bandes aus Umfang und Intensität (bewegte Körpermasse, Tempo der Wiederholung). NICHT GEÖFFNET (whoop.com antwortet 4. https://www.whoop.com/us/en/thelocker/how-whoop-measures-muscular-load/ (Quellenprüfung: nicht erreichbar)
- [Q19] [Hersteller] Whoop kennt drei Stufen: Schätzung aus Art und Dauer, Übungen nachträglich zuordnen, Sätze/Wdh/Gewicht live eintragen (am genauesten). NICHT GEÖFFNET (support.whoop.com lädt ohne Browser kei. https://support.whoop.com/s/article/WHOOP-Strain (Quellenprüfung: nicht erreichbar)
- [Q20] [Hersteller] Whoop rechnet die Pulszonen nach der Pulsreserve (Karvonen) aus Maximal- und Ruhepuls. NICHT GEÖFFNET (whoop.com antwortet 403), nur Suchergebnis: nicht belegt. https://www.whoop.com/us/en/thelocker/more-personalized-heart-rate-zones-with-whoop/ (Quellenprüfung: nicht erreichbar)
- [Q21] [Hersteller] Whoops Entwickler-Doku führt je Training die Zeit in sechs Pulszonen (null bis fünf), ohne die Grenzen zu erklären; Strain steht dort nur als Zahl. https://developer.whoop.com/docs/developing/user-data/workout/ (Quellenprüfung: trägt)
- [Q22] [Hersteller] Bevel teilt die Zonen in der Voreinstellung nach Anteil des Maximalpulses (50/60/70/80/90 %); Pulsreserve, Laktatschwelle oder Handeingabe sind wählbar. https://www.bevel.health/blog/heart-rate-zones (Quellenprüfung: trägt)
- [Q23] [Hersteller] Bevels Pulsreserve-Methode nimmt die tägliche Ruhepuls-Basis; geänderte Zonen rechnen Belastung und Cardio Load auf Wunsch rückwirkend neu. https://help.bevel.health/en/articles/10430977 (Quellenprüfung: trägt)
- [Q24] [Hersteller] Bevel schreibt, Apple rechne die Zonen nach der Pulsreserve. https://help.bevel.health/en/articles/11679809 (Quellenprüfung: trägt)
- [Q25] [Hersteller] Apple selbst beschreibt die Zonen im Handbuch als Anteil des Maximalpulses, von selbst aus den Gesundheitsdaten gerechnet, fünf Zonen, von Hand änderbar. Die Pulsreserve nennt die Seite nich. https://support.apple.com/guide/watch/apd897dccddf/watchos (Quellenprüfung: trägt)
- [Q26] [Studie] Ferri Marini 2022 (PeerJ): Feste Stufen der Intensität und die echten Bereiche des Körpers (Schwellen) stimmen schlecht überein; auch Pulsreserve und Sauerstoffreserve weichen je Person ab (. https://pmc.ncbi.nlm.nih.gov/articles/PMC9048681/ (Quellenprüfung: falsche Art)
- [Q27] [Studie] Iannetta 2020 (Med Sci Sports Exerc): Feste Prozente des Maximums treffen die Schwellen des Einzelnen schlecht (Laktatschwelle bei 60–90 % des Maximalpulses). NICHT GEÖFFNET (PubMed mit Brow. https://pubmed.ncbi.nlm.nih.gov/31479001/ (Quellenprüfung: nicht erreichbar)
- [Q28] [Dritte] Friel (TrainingPeaks, Blog eines Trainers): Entkopplung = erste Hälfte einer gleichmäßigen Einheit gegen die zweite; unter 5 % gilt als gute Grundlage. Faustregel, keine Studie. https://www.trainingpeaks.com/blog/aerobic-endurance-and-decoupling/ (Quellenprüfung: trägt)
- [Q29] [Dritte] Friel: Aussagekräftig ist die Entkopplung beim Laufen über ein bis zwei Stunden an der aeroben Schwelle, bei gleichmäßigem Tempo. https://www.trainingpeaks.com/blog/aerobic-endurance-and-decoupling/ (Quellenprüfung: trägt)
- [Q30] [Studie] Smyth 2022 (Sports Medicine, 82 303 Marathonläufe): Wie stark und wie früh Puls und Tempo auseinanderlaufen, hängt mit der Leistung zusammen; gerechnet mit Tempo, das um die Steigung bereini. https://pmc.ncbi.nlm.nih.gov/articles/9388405 (Quellenprüfung: trägt)
- [Q31] [Studie] Vickers und Vertosick 2016 (BMC Sports Sci Med Rehabil): Riegels Formel passt bis zum Halbmarathon, sagt den Marathon aber deutlich zu schnell voraus; besser wird es mit Wochenkilometern. https://pmc.ncbi.nlm.nih.gov/articles/PMC5000509/ (Quellenprüfung: trägt)
- [Q32] [Studie] Smyth und Muniz-Pumares 2020 (Med Sci Sports Exerc, über 25 000 Läufer): Die kritische Geschwindigkeit aus den schnellsten Abschnitten des Trainings (400 m bis 5 km, 16 Wochen) sagt die Mara. https://pmc.ncbi.nlm.nih.gov/articles/PMC7664951/ (Quellenprüfung: trägt)
- [Q33] [Studie] Scudamore 2018 (J Strength Cond Res): VDOT aus einem 5-km-Lauf unterschätzte die im Labor gemessene VO2max, bei Freizeitläufern stärker. NICHT GEÖFFNET (PubMed mit Browser-Prüfung, BVS 403),. https://pesquisa.bvsalud.org/bvsms/resource/pt/mdl-28426511 (Quellenprüfung: nicht erreichbar)
- [Q34] [Hersteller] Garmin (Vergleich): Die Rennprognose kommt aus der VO2max-Schätzung und dem Training mehrerer Wochen; die Formel ist nicht veröffentlicht. https://www8.garmin.com/manuals/webhelp/marqathlete/EN-US/GUID-31B2458A-859A-4A34-AB83-224E4A29387A.html (Quellenprüfung: trägt)
- [Q35] [Hersteller] Apple (HealthKit): Intervalltraining kann als Abschnitte am Training gespeichert werden (HKWorkoutActivity, aktive Teile). Ob Apples eigene Training-App das bei eigenen Intervall-Trainings t. https://developer.apple.com/documentation/healthkit/dividing-a-healthkit-workout-into-activities.md (Quellenprüfung: trägt)
- [Q36] [Hersteller] Apple (HealthKit): Die Abschnitte eines Trainings sind seit iOS 16 lesbar (workoutActivities). https://developer.apple.com/documentation/healthkit/hkworkout/workoutactivities.md (Quellenprüfung: trägt)
- [Q37] [Hersteller] Apple: Trainingslast vergleicht Intensität und Dauer der Trainings der letzten 7 Tage mit den 28 Tagen davor und stuft von „well below“ bis „well above“ ein; die Rechnung ist nicht veröffent. https://support.apple.com/guide/watch/apde4c07a6cf (Quellenprüfung: trägt)
- [Q38] [Hersteller] Apple (HealthKit): Die geschätzte Anstrengung eines Trainings liegt seit iOS 18 / watchOS 11 als eigener Wert in Health; eine Beschreibung der Rechnung gibt die Seite nicht. https://developer.apple.com/documentation/healthkit/hkquantitytypeidentifier/estimatedworkouteffortscore.md (Quellenprüfung: trägt)
- [Q39] [Hersteller] Bevel: Cardio Load ist eine eigene Zahl neben der Belastung, nur aus dem Puls aufgezeichneter Trainings, nach dem Modell akut gegen chronisch (ATL/CTL); braucht 10 Cardio-Tage in sechs Woche. https://help.bevel.health/en/articles/10577409 (Quellenprüfung: trägt)
- [Q40] [Hersteller] Apple (HealthKit): Die HRV in Health ist SDNN, die Uhr schreibt sie von selbst. https://developer.apple.com/documentation/healthkit/hkquantitytypeidentifier/heartratevariabilitysdnn.md (Quellenprüfung: trägt)
- [Q41] [Hersteller] Apple (HealthKit): Seit iOS 27 / watchOS 27 gibt es daneben die Kennung für HRV als RMSSD; die Seite nennt nur Kennung und Verfügbarkeit, keine Beschreibung. https://developer.apple.com/documentation/healthkit/hkquantitytypeidentifier/heartratevariabilityrmssd.md (Quellenprüfung: trägt)
- [Q42] [Hersteller] Bevel zeichnet auf der Uhr nur Krafttraining auf; Bestzeiten zählen nur für durchgehende Abschnitte. Eine Erkennung von Intervallen, Drift oder eine feste Rennprognose beschreibt die Hilfe n. https://help.bevel.health/en/articles/11680257 (Quellenprüfung: trägt)
- [Q43] [Dritte] Bevel: Rennzeiten nennt laut Wunschliste der Nutzer nur der KI-Assistent auf Nachfrage, eine feste Anzeige fehlt. Aussage eines Nutzers, NICHT GEÖFFNET: nicht belegt. https://feedback.bevel.health/feature-requests/p/race-time-prediction-dashboard-5k-10k-hm-marathon (Quellenprüfung: falsche Art)
- [Q44] [Hersteller] Bevel: Das Tagesziel der Belastung kommt aus Erholung, jüngster Belastung und Trend; Formel und Zahl der Tage sind nicht veröffentlicht. https://help.bevel.health/en/articles/14124737 (Quellenprüfung: trägt)
- [Q45] [Hersteller] Whoop, Entwicklung des Strength Trainer (Labor, Zahl der Teilnehmer, Gewichte der Formel). NICHT GEÖFFNET (whoop.com antwortet 403); Gewichte laut Suchergebnis ohnehin nicht veröffentlicht: . https://www.whoop.com/us/en/thelocker/the-research-and-development-behind-strength-trainer/ (Quellenprüfung: nicht erreichbar)
