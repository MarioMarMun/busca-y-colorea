import WidgetKit
import SwiftUI

/// Widget del reto diario y la racha.
/// Lee el App Group que escribe DailyWidgetPlugin.
/// Hay que añadir un target Widget Extension en Xcode y este archivo.

struct StreakEntry: TimelineEntry {
    let date: Date
    let title: String
    let subtitle: String
    let streak: Int
    let todayDone: Bool
}

struct StreakProvider: TimelineProvider {
    func placeholder(in context: Context) -> StreakEntry {
        StreakEntry(date: Date(), title: "Reto de hoy", subtitle: "Hoy empieza la racha", streak: 0, todayDone: false)
    }

    func getSnapshot(in context: Context, completion: @escaping (StreakEntry) -> Void) {
        completion(load())
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<StreakEntry>) -> Void) {
        let entry = load()
        let next = Calendar.current.date(byAdding: .hour, value: 1, to: Date()) ?? Date().addingTimeInterval(3600)
        completion(Timeline(entries: [entry], policy: .after(next)))
    }

    private func load() -> StreakEntry {
        let store = UserDefaults(suiteName: "group.app.buscaycolorea.cuaderno")
        let title = store?.string(forKey: "widget.title") ?? "Reto de hoy"
        let subtitle = store?.string(forKey: "widget.subtitle") ?? "Hoy empieza la racha"
        let streak = store?.integer(forKey: "widget.streak") ?? 0
        let todayDone = store?.bool(forKey: "widget.todayDone") ?? false
        return StreakEntry(date: Date(), title: title, subtitle: subtitle, streak: streak, todayDone: todayDone)
    }
}

struct DailyStreakWidgetView: View {
    var entry: StreakEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(entry.title)
                .font(.headline)
            Text(entry.subtitle)
                .font(.subheadline)
            Text(entry.streak == 1 ? "1 día" : "\(entry.streak) días")
                .font(.title2.bold())
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .padding()
        .containerBackground(Color(red: 0.96, green: 0.93, blue: 0.87), for: .widget)
    }
}

struct DailyStreakWidget: Widget {
    let kind = "DailyStreakWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: StreakProvider()) { entry in
            DailyStreakWidgetView(entry: entry)
        }
        .configurationDisplayName("Reto diario")
        .description("La racha y si el reto de hoy sigue pendiente.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}
