import ActivityKit
import AppIntents
import SwiftUI
import WidgetKit

struct Eintrag: TimelineEntry {
    let date: Date
    let stand: Stand?
}

/// Ein Eintrag genügt: Notizen hängen nicht am Tag (die Zahlen im „Überblick“ zeigen den Stand vom letzten Speichern, „heute dran“ also bis zum nächsten Öffnen). Neu gezeichnet wird, sobald die App einen neuen Stand speichert, ein Kurzbefehl eine Notiz vormerkt oder im Widget abgehakt wird.
struct Quelle: TimelineProvider {
    func placeholder(in context: Context) -> Eintrag { Eintrag(date: Date(), stand: .beispiel) }

    func getSnapshot(in context: Context, completion: @escaping (Eintrag) -> Void) {
        completion(Eintrag(date: Date(), stand: context.isPreview ? .beispiel : Ablage.lesen()))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<Eintrag>) -> Void) {
        // Um Mitternacht einmal neu: Dann fällt im „Überblick“ das Gym von gestern weg (siehe UeberblickWidgetAnsicht)
        let morgen = Calendar.current.startOfDay(for: Date().addingTimeInterval(86400))
        completion(Timeline(entries: [Eintrag(date: Date(), stand: Ablage.lesen())], policy: .after(morgen)))
    }
}

struct UeberblickWidgetAnsicht: View {
    @Environment(\.widgetFamily) private var groesse
    let eintrag: Eintrag

    var body: some View {
        let f = widgetFarben(eintrag.stand)   // ab 3.6 immer dunkel, ab 4.0 Grund nach seiner Wahl (Schwarz oder Graphit)
        // „heute dran“ oder „heute erledigt“ gilt nur am Tag des Stands: Ist er von gestern, fehlt die Zeile Gym, bis die App wieder offen war
        let heute = eintrag.stand?.tage.first?.d == Ablage.tag(eintrag.date)
        let zahlen = (eintrag.stand?.zahlen ?? []).filter { heute || $0.b != "training" }
        Group {
            if groesse == .accessoryRectangular { UeberblickSperr(zahlen: zahlen) } else { UeberblickAnsicht(zahlen: zahlen, klein: groesse == .systemSmall, f: f).environment(\.colorScheme, .dark) }
        }
        .containerBackground(for: .widget) { WidgetGrund(f: f) }
    }
}

/// Ab 1.2: Zahlen statt Notizen. Gezeichnet wird mit demselben Stand; die Web-App schickt ihn nach jedem Speichern (Gym heute dran oder erledigt, Gewicht, Laufen, Vermögen).
struct UeberblickWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "ueberblick", provider: Quelle()) { UeberblickWidgetAnsicht(eintrag: $0) }
            .configurationDisplayName("Überblick")
            .description("Gym, Gewicht, Laufen und mehr auf einen Blick.")
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular])
    }
}

/// Laufendes Training (ab 2.0): Sperrbildschirm und, auf iPhones mit Dynamic Island, oben in der Insel. Ein Tipp öffnet das Training.
struct TrainingAktivitaet: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: TrainingAttribute.self) { context in
            TrainingAnsicht(z: context.state, f: Farben(dunkel: true))
                .activityBackgroundTint(Color.black.opacity(0.78))
                .activitySystemActionForegroundColor(Color.white)
                .widgetURL(URL(string: "trackpunkt://neu/training"))
        } dynamicIsland: { context in
            let z = context.state, f = Farben(dunkel: true)
            return DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text(z.ue).font(.system(size: 16, weight: .semibold)).lineLimit(1)
                        Text(TrainingAnsicht.zeile(z)).font(.system(size: 13)).foregroundColor(f.blass).lineLimit(1)
                    }
                }
                DynamicIslandExpandedRegion(.trailing) {
                    if let p = z.pause {
                        Text(timerInterval: p...Date.distantFuture, countsDown: false).font(.system(size: 22, weight: .semibold)).monospacedDigit()
                            .multilineTextAlignment(.trailing).frame(width: 76, alignment: .trailing)
                    }
                }
                DynamicIslandExpandedRegion(.bottom) {
                    Text(z.titel + " · " + z.nr).font(.system(size: 12)).foregroundColor(f.blass).lineLimit(1)
                }
            } compactLeading: {
                Image(systemName: "dumbbell.fill").foregroundColor(Color(0x3E9BFF))
            } compactTrailing: {
                Text(timerInterval: (z.pause ?? z.start)...Date.distantFuture, countsDown: false).monospacedDigit().frame(width: 44)
            } minimal: {
                Image(systemName: "dumbbell.fill").foregroundColor(Color(0x3E9BFF))
            }
            .widgetURL(URL(string: "trackpunkt://neu/training"))
        }
    }
}

/// Ab 4.4 (sein Wort 20.12.2026: „Planer-Widgets aus der Track.-App nehmen“): Notizen, Notizen & Kalender, Pflichten, Nächster Termin und die Knöpfe Notiz, Ausgabe, Termin
/// im Kontrollzentrum gehören zur App Planer. und sind hier entfernt. Es bleiben Überblick (Gym, Gewicht, Laufen) und das laufende Training.
@main
struct TrackWidgets: WidgetBundle {
    var body: some Widget {
        UeberblickWidget()
        TrainingAktivitaet()
    }
}
