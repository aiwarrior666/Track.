import Foundation
import HealthKit
import UIKit
import UserNotifications

/// Apple Health (ab 2.0 ausgebaut). Geht nur, wenn die Installation die Freigabe für Health trägt (steht im Profil): mit Xcode auf dem Mac
/// (ios/mac.sh) oder mit dem Entwickler-Konto. AltStore lässt sie beim Signieren weg; dann bleibt hier alles ohne Wirkung, und die Kurzbefehle tragen weiter ein.
///
/// Was von selbst kommt, ohne Kurzbefehle:
/// - Läufe (Strecke, Dauer, Puls) beim Öffnen und, mit der Freigabe für den Hintergrund, gleich nach dem Lauf, dazu eine Mitteilung mit der Frage nach der Art
///   („Zone 2“ oder „Intervall/Schwelle“ direkt in der Mitteilung).
/// - Gym-Einheiten von der Uhr (Krafttraining): Dauer und Puls im Blatt der Einheit dieses Tages.
/// - Gewicht aus anderen Apps (z. B. einer Waage); seine eigenen Einträge aus Track. gehen nach Health (abschaltbar in der App, dann schickt sie keine).
final class Gesundheit {
    static let shared = Gesundheit()
    private let lager = HKHealthStore()
    private let merker = "health.verbunden"
    /// Welche Arten zuletzt erfragt wurden (2 = ab 2.0 mit Gewicht). Kommen neue dazu, fragt iOS einmal nach genau diesen.
    private let gefragt = "health.gefragt"
    private let artenStand = 2
    /// Kennungen der Trainings, die schon über den Hintergrund vorgemerkt wurden (die letzten 100)
    private let gemeldet = "health.gemeldet"
    /// Gewichte, die Track. selbst nach Health geschrieben hat: Tag → kg
    private let geschrieben = "health.gewichte"
    private var beobachtet = false
    private let reihe = DispatchQueue(label: "track.health")

    /// „fehlt“: in dieser Installation nicht freigegeben · „kann“: freigegeben, noch nicht verbunden · „an“: verbunden
    var zustand: String {
        guard HKHealthStore.isHealthDataAvailable(), Profil.darf("com.apple.developer.healthkit") else { return "fehlt" }
        return UserDefaults.standard.bool(forKey: merker) ? "an" : "kann"
    }

    /// Darf iOS die App wecken, sobald die Uhr ein Training liefert? Nur mit dieser Freigabe im Profil.
    var hintergrund: Bool { zustand == "an" && Profil.darf("com.apple.developer.healthkit.background-delivery") }

    private let puls = HKQuantityType(.heartRate)
    private let strecke = HKQuantityType(.distanceWalkingRunning)
    private let gewicht = HKQuantityType(.bodyMass)
    private var leseArten: Set<HKObjectType> { [HKObjectType.workoutType(), puls, strecke, gewicht] }

    /// Zeigt die Abfrage von Apple („Track. möchte auf Health zugreifen“). iOS zeigt sie nur für Arten, nach denen noch nie gefragt wurde.
    func verbinden(_ fertig: @escaping () -> Void) {
        guard zustand != "fehlt" else { return fertig() }
        lager.requestAuthorization(toShare: [gewicht], read: leseArten) { ok, _ in
            if ok {
                UserDefaults.standard.set(true, forKey: self.merker)
                UserDefaults.standard.set(self.artenStand, forKey: self.gefragt)
            }
            DispatchQueue.main.async {
                self.beobachten()
                fertig()
            }
        }
    }

    /// Beim Start der App: Kann die Installation Health und wurde nach den Arten dieser Fassung noch nicht gefragt, fragt sie jetzt einmal von selbst.
    /// Er will nichts einrichten müssen; die Abfrage von Apple kommt damit genau einmal nach der neuen Installation.
    func vonSelbst(_ fertig: @escaping () -> Void) {
        guard zustand != "fehlt", UserDefaults.standard.integer(forKey: gefragt) < artenStand else { return }
        verbinden(fertig)
    }

    // MARK: Läufe

    /// Ein Lauf so aufbereitet, wie die Web-App ihn erwartet (healthRuns): id, t (Beginn in ms), m (Meter), s (Sekunden), hr (Ø Puls)
    private func lauf(_ training: HKWorkout) -> [String: Any]? {
        let meter = training.statistics(for: strecke)?.sumQuantity()?.doubleValue(for: .meter()) ?? 0
        guard meter.isFinite, meter >= 50, training.duration.isFinite, training.duration > 0 else { return nil }
        var l: [String: Any] = ["id": training.uuid.uuidString, "t": training.startDate.timeIntervalSince1970 * 1000, "m": meter, "s": training.duration,
                                "k": (training.metadata?[HKMetadataKeyIndoorWorkout] as? Bool) == true ? "in" : "out"]
        if let p = mittelPuls(training) { l["hr"] = p }
        return l
    }

    private func mittelPuls(_ training: HKWorkout) -> Double? {
        guard let p = training.statistics(for: puls)?.averageQuantity()?.doubleValue(for: HKUnit.count().unitDivided(by: .minute())), p.isFinite, p >= 30, p <= 250 else { return nil }
        return p
    }

    /// Eine Gym-Einheit von der Uhr, wie gymUhr() der Web-App sie erwartet: id, t (Beginn in ms), s (Sekunden), pu (Puls als Liste)
    private func einheit(_ training: HKWorkout) -> [String: Any]? {
        guard training.duration.isFinite, training.duration >= 300 else { return nil }   // kürzer als fünf Minuten ist kein Training (wie Gymbuch)
        var g: [String: Any] = ["id": "h" + training.uuid.uuidString, "t": training.startDate.timeIntervalSince1970 * 1000, "s": training.duration]
        if let p = mittelPuls(training) { g["pu"] = [p] }
        return g
    }

    private static let krafttraining: [HKWorkoutActivityType] = [.traditionalStrengthTraining, .functionalStrengthTraining]

    /// Trainings (Laufen und Krafttraining) ab einem Zeitpunkt, der älteste zuerst; nil, wenn Health die Abfrage ablehnt (z. B. bei gesperrtem iPhone)
    private func trainings(seit: Date, _ fertig: @escaping ([HKWorkout]?) -> Void) {
        let arten = [HKQuery.predicateForWorkouts(with: .running)] + Gesundheit.krafttraining.map { HKQuery.predicateForWorkouts(with: $0) }
        let filter = NSCompoundPredicate(andPredicateWithSubpredicates: [NSCompoundPredicate(orPredicateWithSubpredicates: arten), HKQuery.predicateForSamples(withStart: seit, end: nil, options: [])])
        let abfrage = HKSampleQuery(sampleType: HKObjectType.workoutType(), predicate: filter, limit: 300, sortDescriptors: [NSSortDescriptor(key: HKSampleSortIdentifierStartDate, ascending: true)]) { _, proben, fehler in
            fertig(fehler != nil && proben == nil ? nil : (proben ?? []).compactMap { $0 as? HKWorkout })
        }
        lager.execute(abfrage)
    }

    /// Läufe und Gym-Einheiten der letzten 30 Tage, für die Web-App beim Start und beim Zurückkommen. Doppeltes sortiert sie aus (jede Kennung nur einmal).
    func trainingsHolen(_ fertig: @escaping (_ laeufe: [[String: Any]], _ gym: [[String: Any]]) -> Void) {
        guard zustand == "an", let seit = Calendar.current.date(byAdding: .day, value: -30, to: Date()) else { return fertig([], []) }
        trainings(seit: seit) { ergebnis in
            let liste = ergebnis ?? []
            let laeufe = liste.filter { $0.workoutActivityType == .running }.compactMap(self.lauf)
            let gym = liste.filter { Gesundheit.krafttraining.contains($0.workoutActivityType) }.compactMap(self.einheit)
            DispatchQueue.main.async { fertig(laeufe, gym) }
        }
    }

    // MARK: Hintergrund

    /// Meldet sich, sobald Health ein neues Training hat (auch von der Uhr, während die App zu ist). Muss bei jedem Start der App neu gesetzt werden,
    /// so verlangt es Apple, deshalb aus application(_:didFinishLaunchingWithOptions:).
    func beobachten() {
        guard zustand == "an", !beobachtet else { return }
        beobachtet = true
        let art = HKObjectType.workoutType()
        lager.execute(HKObserverQuery(sampleType: art, predicate: nil) { [weak self] _, fertig, fehler in
            guard let self = self, fehler == nil else { return fertig() }
            self.neueTrainings(fertig)
        })
        if hintergrund { lager.enableBackgroundDelivery(for: art, frequency: .immediate) { _, _ in } }
    }

    /// Neue Trainings der letzten 12 Stunden vormerken (die Web-App übernimmt sie beim nächsten Öffnen) und nach einem Lauf eine Mitteilung schicken.
    /// Jede Kennung nur einmal; die Mitteilung nur für einen Lauf, der vor höchstens zwei Stunden endete, und nicht, solange die App offen ist (dort fragt die Web-App selbst).
    private func neueTrainings(_ fertig: @escaping () -> Void) {
        guard let seit = Calendar.current.date(byAdding: .hour, value: -12, to: Date()) else { return fertig() }
        trainings(seit: seit) { ergebnis in
            /* Gesperrt oder abgelehnt: trotzdem fertig() melden. Bleibt die Antwort dreimal aus, stellt Health die Meldungen im Hintergrund ganz ein (Prüfung 5.12.); der Lauf kommt beim Öffnen über die 30 Tage */
            guard let liste = ergebnis else { return fertig() }
            self.reihe.async {
                var schon = UserDefaults.standard.stringArray(forKey: self.gemeldet) ?? []
                var neu = false
                for training in liste where !schon.contains(training.uuid.uuidString) {
                    schon.append(training.uuid.uuidString)
                    if training.workoutActivityType == .running {
                        /* Ein Lauf ohne Strecke bleibt weg (Audit 5.12.): Bis 2.6 rutschte er in den Zweig für Gym und ersetzte dort die Werte der Uhr */
                        guard let l = self.lauf(training) else { continue }
                        Ablage.vormerken(["art": "lauf", "lauf": l])
                        neu = true
                        if Date().timeIntervalSince(training.endDate) < 7200 { self.laufMitteilung(l) }
                    } else if let g = self.einheit(training) {
                        Ablage.vormerken(["art": "gym", "gym": g])
                        neu = true
                    }
                }
                UserDefaults.standard.set(Array(schon.suffix(100)), forKey: self.gemeldet)
                if neu { DispatchQueue.main.async { NotificationCenter.default.post(name: Halter.eingangDa, object: nil) } }
                fertig()
            }
        }
    }

    /// „Lauf eingetragen · 8,24 km · 5:12 /km · Puls 148“ mit den Knöpfen „Zone 2“ und „Intervall/Schwelle“ (Mitteilungen.kategorien)
    private func laufMitteilung(_ l: [String: Any]) {
        guard let m = l["m"] as? Double, let s = l["s"] as? Double, let id = l["id"] as? String, m > 0 else { return }
        DispatchQueue.main.async {
            guard UIApplication.shared.applicationState != .active else { return }
            let km = String(format: "%.2f", m / 1000).replacingOccurrences(of: ".", with: ",")
            let tempo = Int((s / (m / 1000)).rounded())
            var teile = [km + " km", String(format: "%d:%02d /km", tempo / 60, tempo % 60)]
            if let p = l["hr"] as? Double { teile.append("Puls \(Int(p.rounded()))") }
            let inhalt = UNMutableNotificationContent()
            inhalt.title = "Lauf eingetragen"
            inhalt.body = teile.joined(separator: " · ") + "\nWelcher Lauf war das?"
            inhalt.categoryIdentifier = Mitteilungen.laufArt
            inhalt.userInfo = ["h": id]
            UNUserNotificationCenter.current().add(UNNotificationRequest(identifier: "lauf-" + id, content: inhalt, trigger: nil))
        }
    }

    // MARK: Gewicht

    /// Gewichte der letzten 90 Tage aus anderen Quellen (nicht aus Track.), je Tag das letzte: [{ id, d, kg }]
    func gewichte(_ fertig: @escaping ([[String: Any]]) -> Void) {
        guard zustand == "an", let seit = Calendar.current.date(byAdding: .day, value: -90, to: Date()) else { return fertig([]) }
        let filter = NSCompoundPredicate(andPredicateWithSubpredicates: [HKQuery.predicateForSamples(withStart: seit, end: nil, options: []),
                                                                         NSCompoundPredicate(notPredicateWithSubpredicate: HKQuery.predicateForObjects(from: HKSource.default()))])
        let abfrage = HKSampleQuery(sampleType: gewicht, predicate: filter, limit: 2000, sortDescriptors: [NSSortDescriptor(key: HKSampleSortIdentifierStartDate, ascending: true)]) { _, proben, _ in
            var jeTag: [String: [String: Any]] = [:]
            for probe in (proben ?? []).compactMap({ $0 as? HKQuantitySample }) {
                let kg = probe.quantity.doubleValue(for: .gramUnit(with: .kilo))
                guard kg.isFinite, kg >= 20, kg <= 400 else { continue }
                let tag = Ablage.tag(probe.startDate)
                jeTag[tag] = ["id": probe.uuid.uuidString, "d": tag, "kg": (kg * 100).rounded() / 100]
            }
            let liste = jeTag.keys.sorted().compactMap { jeTag[$0] }
            DispatchQueue.main.async { fertig(liste) }
        }
        lager.execute(abfrage)
    }

    /// Seine Gewichte aus Track. nach Health (gw im Stand: Tag → kg, die letzten 90 Tage). Geschrieben wird nur, was sich geändert hat;
    /// je Tag ein Eintrag mit fester Kennung (HKMetadataKeySyncIdentifier), so ersetzt eine Änderung den alten, statt einen zweiten anzulegen.
    /// Fehlt ein Tag, den Track. geschrieben hatte und der noch im Zeitraum liegt, wurde er in der App gelöscht: dann auch in Health.
    func gewichteSchreiben(_ gw: [String: Double]) {
        guard zustand == "an", lager.authorizationStatus(for: gewicht) == .sharingAuthorized else { return }
        reihe.async {
            let alt = (UserDefaults.standard.dictionary(forKey: self.geschrieben) as? [String: Double]) ?? [:]
            let grenze = Ablage.tag(Calendar.current.date(byAdding: .day, value: -85, to: Date()) ?? Date())
            let neu = gw.filter { alt[$0.key] != $0.value }
            let weg = alt.keys.filter { gw[$0] == nil && $0 >= grenze }
            guard !neu.isEmpty || !weg.isEmpty else { return }
            let version = Int(Date().timeIntervalSince1970)
            let proben: [HKQuantitySample] = neu.compactMap { tag, kg in
                guard let datum = Ablage.datum(tag), let wann = Calendar.current.date(bySettingHour: 7, minute: 0, second: 0, of: datum) else { return nil }
                return HKQuantitySample(type: self.gewicht, quantity: HKQuantity(unit: .gramUnit(with: .kilo), doubleValue: kg), start: wann, end: wann,
                                        metadata: [HKMetadataKeySyncIdentifier: "track-gewicht-" + tag, HKMetadataKeySyncVersion: version])
            }
            var stand = alt
            let gruppe = DispatchGroup(), sperre = NSLock()   // save und deleteObjects melden sich auf beliebigen Reihen: stand nur unter der Sperre ändern (Audit 5.12.)
            if !proben.isEmpty {
                gruppe.enter()
                self.lager.save(proben) { ok, _ in
                    if ok { sperre.lock(); for (tag, kg) in neu { stand[tag] = kg }; sperre.unlock() }
                    gruppe.leave()
                }
            }
            if !weg.isEmpty {
                gruppe.enter()
                let filter = HKQuery.predicateForObjects(withMetadataKey: HKMetadataKeySyncIdentifier, allowedValues: weg.map { "track-gewicht-" + $0 })
                self.lager.deleteObjects(of: self.gewicht, predicate: filter) { ok, _, _ in
                    if ok { sperre.lock(); for tag in weg { stand[tag] = nil }; sperre.unlock() }
                    gruppe.leave()
                }
            }
            gruppe.wait()
            UserDefaults.standard.set(stand, forKey: self.geschrieben)
        }
    }
}
