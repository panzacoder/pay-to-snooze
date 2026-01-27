import ExpoModulesCore
import AlarmKit

public class AlarmKitModule: Module {
    public func definition() -> ModuleDefinition {
        Name("AlarmKit")

        AsyncFunction("requestAuthorization") { () async throws -> Bool in
            let manager = AlarmManager.shared
            switch manager.authorizationState {
            case .notDetermined:
                let state = try await manager.requestAuthorization()
                return state == .authorized
            case .authorized:
                return true
            case .denied:
                return false
            @unknown default:
                return false
            }
        }

        AsyncFunction("getAuthorizationState") { () -> String in
            let manager = AlarmManager.shared
            switch manager.authorizationState {
            case .notDetermined:
                return "notDetermined"
            case .authorized:
                return "authorized"
            case .denied:
                return "denied"
            @unknown default:
                return "unknown"
            }
        }

        AsyncFunction("scheduleAlarm") { (id: String, hour: Int, minute: Int, label: String, weekdays: [Int]?) async throws -> Void in
            let manager = AlarmManager.shared

            let time = Alarm.Schedule.Relative.Time(hour: hour, minute: minute)

            let schedule: Alarm.Schedule
            if let weekdays = weekdays, !weekdays.isEmpty {
                let days = weekdays.compactMap { Alarm.Schedule.Relative.Recurrence.Weekday(rawValue: $0) }
                schedule = .relative(Alarm.Schedule.Relative(time: time, repeats: .weekly(Set(days))))
            } else {
                schedule = .relative(Alarm.Schedule.Relative(time: time, repeats: nil))
            }

            let alert = AlarmPresentation.Alert(
                title: label.isEmpty ? "Wake Up!" : label,
                stopButton: AlarmButton(text: "Stop", systemImageName: "checkmark")
            )

            let attributes = AlarmAttributes<EmptyMetadata>(
                presentation: AlarmPresentation(alert: alert),
                tintColor: .orange
            )

            let config = AlarmConfiguration.alarm(schedule: schedule, attributes: attributes)

            try await manager.schedule(id: UUID(uuidString: id) ?? UUID(), configuration: config)
        }

        AsyncFunction("scheduleSnooze") { (id: String, durationMinutes: Int, label: String) async throws -> Void in
            let manager = AlarmManager.shared

            let alert = AlarmPresentation.Alert(
                title: "Snooze Over!",
                stopButton: AlarmButton(text: "I'm Up!", systemImageName: "checkmark")
            )

            let attributes = AlarmAttributes<EmptyMetadata>(
                presentation: AlarmPresentation(alert: alert),
                tintColor: .orange
            )

            let config = AlarmConfiguration.timer(
                duration: TimeInterval(durationMinutes * 60),
                attributes: attributes
            )

            try await manager.schedule(id: UUID(uuidString: id) ?? UUID(), configuration: config)
        }

        AsyncFunction("cancelAlarm") { (id: String) async throws -> Void in
            let manager = AlarmManager.shared
            if let uuid = UUID(uuidString: id) {
                try await manager.cancel(id: uuid)
            }
        }

        AsyncFunction("cancelAllAlarms") { () async throws -> Void in
            let manager = AlarmManager.shared
            try await manager.cancelAll()
        }
    }
}

struct EmptyMetadata: AlarmMetadata {}
