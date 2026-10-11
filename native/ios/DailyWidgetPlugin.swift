import Capacitor

/// Copia el reto y la racha al App Group para el widget.
/// El JavaScript llama a DailyWidget.setPayload.
@objc(DailyWidgetPlugin)
public class DailyWidgetPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "DailyWidgetPlugin"
    public let jsName = "DailyWidget"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "setPayload", returnType: CAPPluginReturnPromise)
    ]

    @objc func setPayload(_ call: CAPPluginCall) {
        let store = UserDefaults(suiteName: "group.app.buscaycolorea.cuaderno")
        store?.set(call.getString("title") ?? "Reto de hoy", forKey: "widget.title")
        store?.set(call.getString("subtitle") ?? "", forKey: "widget.subtitle")
        store?.set(call.getInt("streak") ?? 0, forKey: "widget.streak")
        store?.set(call.getBool("todayDone") ?? false, forKey: "widget.todayDone")
        call.resolve()
    }
}
