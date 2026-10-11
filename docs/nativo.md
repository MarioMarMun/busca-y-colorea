# Compilar la app en el Mac

La web ya se puede instalar desde Safari. Esta carpeta deja preparada la app de iOS con Capacitor, sin compilarla aquí: en la nube no hay Xcode.

Hace falta un Mac con Xcode 15 o más nuevo, CocoaPods y Node.js 20.

## 1. Preparar el proyecto

En la carpeta del repositorio, en la rama `rediseno`:

```bash
npm install
npm run build
npx cap add ios
npx cap sync ios
```

`capacitor.config.json` ya tiene el identificador `app.buscaycolorea.cuaderno`, el nombre y `webDir` en `dist`.

Abre el proyecto:

```bash
npx cap open ios
```

En Xcode, elige tu equipo de firma (Signing & Capabilities).

## 2. Hápticos

El paquete `@capacitor/haptics` ya está instalado. En la web, `src/native/haptics.js` usa `navigator.vibrate`. En el iPhone, el mismo módulo llama al plugin y el sistema usa el motor háptico.

No hace falta código extra. Pruébalo en un iPhone de verdad: el simulador no vibra. Safari del iPhone, fuera de la app, sigue sin vibrar, y el juego continúa igual.

## 3. Apple Pencil

La presión y la inclinación llegan por Pointer Events (`pressure`, `tiltX`, `tiltY`) dentro del WKWebView. No hace falta un plugin. Conviene probarlo en un iPad con lápiz: un toque fuerte ensancha el rotulador y uno suave lo afina. Si el dispositivo no informa presión, se usa 0,5, como un dedo.

## 4. Game Center y logros

1. En el identificador de la app, en Apple Developer, activa Game Center.
2. En App Store Connect crea estos logros, con el mismo identificador:

| Identificador | Nombre |
| --- | --- |
| `primera_palabra` | Primera palabra |
| `tutorial` | Bienvenida |
| `libro` | Un libro en la estantería |
| `racha_3` | Tres días |
| `racha_7` | Una semana |
| `temporada` | De temporada |

3. Copia `native/ios/GameCenterPlugin.swift` al target de la app (arrástralo a Xcode y marca el target App).
4. Registra el plugin para que `Capacitor.Plugins.GameCenter.report` exista. En Capacitor 8, añade el archivo al target y, si el registro automático no lo ve, inclúyelo en el `capacitor.config` de plugins locales o en el `CAPBridgeViewController` como indica la documentación de plugins locales de esa versión.
5. En Signing & Capabilities, añade Game Center.

La web guarda los logros en el teléfono (`busca-logros`). Cuando el plugin está, cada logro nuevo se reporta al 100 %.

## 5. Widget del reto y la racha

1. En Xcode: File → New → Target → Widget Extension. Nombre: `DailyStreakWidget`. Incluye el target en el mismo equipo.
2. Sustituye el código de ejemplo por `native/ios/DailyStreakWidget.swift`.
3. Copia `native/ios/DailyWidgetPlugin.swift` al target de la app, igual que el de Game Center.
4. Crea un App Group con el identificador `group.app.buscaycolorea.cuaderno` y actívalo en la app y en el widget.
5. El juego llama a `DailyWidget.setPayload` con `title`, `subtitle`, `streak` y `todayDone`. El plugin los escribe en ese App Group. El widget los lee.

En la web, el mismo contenido se guarda en `busca-widget` para poder comprobarlo sin el widget.

## 6. Probar

En un iPhone o un iPad:

- La primera página es el tutorial de SOL, con Lila.
- Pintar vibra un poco. Cerrar una palabra vibra más.
- El modo oscuro sigue al sistema, o se fuerza en Ajustes.
- Sin red, después de abrirla una vez, la partida sigue (el service worker).
- El widget muestra la racha al cabo de un momento.

Para volver a copiar la web después de un cambio: `npm run build && npx cap sync ios`.
