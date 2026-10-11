import Capacitor
import GameKit

/// Puente a Game Center. Se copia al target de la app iOS
/// después de `npx cap add ios`. Los identificadores son los de
/// `src/native/game-center.js` y hay que crearlos en App Store Connect.
@objc(GameCenterPlugin)
public class GameCenterPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "GameCenterPlugin"
    public let jsName = "GameCenter"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "report", returnType: CAPPluginReturnPromise)
    ]

    @objc func report(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? ""
        guard !id.isEmpty else {
            call.reject("Falta el identificador del logro")
            return
        }
        GKAchievement.report([GKAchievement(identifier: id, percentComplete: 100)]) { error in
            if let error {
                call.reject(error.localizedDescription)
            } else {
                call.resolve()
            }
        }
    }
}
