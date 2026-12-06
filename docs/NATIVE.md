# App nativa (Capacitor)

Esto no envuelve la app. Es el plan para cuando Mario quiera el binario de iOS y Android. La web sigue siendo la partida: Capacitor solo abre este mismo build.

## Qué ya está preparado

- Vibración en `src/haptics.js`. En la web usa `navigator.vibrate` (Android). En iOS Safari no hace nada. El módulo es el único sitio que vibra, así que se cambia por el plugin de háptica sin tocar la partida.
- Recordatorio del reto en Ajustes (apagado por defecto, hora elegida). Hoy solo avisa si la página está abierta y el permiso ya está concedido. En nativo pasa a una notificación local a esa hora.
- Compras en `src/payments.js` y la suscripción de ejemplo en `src/premium.js`. El proveedor es de mentira: no cobra. `purchasePlan`, `startTrial` y `buyProduct` devuelven `{ ok, source: "mock" }`. StoreKit sustituye esas tres funciones.
- El guardado es `localStorage` (`busca-camino`, `busca-ajustes`, `busca-pagos`). No hay cuenta. iCloud puede copiar esas claves.

## Qué hace falta de Mario

1. Una cuenta de Apple Developer y el equipo en App Store Connect. El identificador de la app, por ejemplo `com.mario.buscaycolorea`.
2. Los productos de la tienda, con estos identificadores:
   - suscripción anual y mensual (los mismos precios de ejemplo, o los definitivos)
   - prueba de 7 días en la anual
   - compra única `quitar-anuncios`
   - el pack de bienvenida, si se cobra; hoy es un regalo de una vez
3. Un Mac con Xcode para firmar el binario de iOS. Android puede salir con el keystore que él cree.
4. Decidir si el guardado de iCloud es el de iCloud KVS (pocos datos) o un archivo. El progreso cabe en KVS.

## Pasos cuando se haga

1. `npm install @capacitor/core @capacitor/cli @capacitor/ios @capacitor/android @capacitor/haptics @capacitor/local-notifications`
2. `npx cap init` con el identificador de arriba, `webDir` en `dist`.
3. En `src/haptics.js`, si `Capacitor.isNativePlatform()`, llamar a `Haptics.impact` y no a `navigator.vibrate`.
4. Programar la notificación local con la hora de `settings.reminderHour` y cancelarla si el recordatorio se apaga.
5. Sustituir el proveedor de `src/payments.js` por StoreKit. No cobrar en la web.
6. Copiar el JSON de progreso a iCloud al salir de una partida, y leerlo al abrir si es más nuevo.
7. `npm run build && npx cap sync`, y abrir Xcode y Android Studio.

No hace falta reescribir la partida. El service worker de la PWA no se usa dentro de Capacitor: el `dist` va dentro del binario.
