# Busca y colorea

Un cuaderno para pintar letras en el móvil. Al abrir, si es la primera vez, Lila (un gatito con boina) te pone una palabra corta y pintas enseguida. Después sale la estantería: Animales, Mar, Otoño, Navidad y, de temporada, Halloween y Primavera. También están el reto del día y la galería. Cada nivel es una palabra, su dibujo si ya existe, y una cuadrícula que va creciendo. La palabra está escondida varias veces y el resto de casillas solo usa sus letras. No se tacha: se pinta por dentro, como un libro de colorear.

Se juega en el navegador. Tras la primera visita se puede seguir sin internet. En el iPhone, con Safari, se puede añadir a la pantalla de inicio. En una tablet la cuadrícula crece. Todo el progreso se queda en el teléfono: no hay cuenta. La rama `rediseno` es esta versión; `main` se deja como estaba para compararlas.

![CANGREJO en modo dibujo dentro, con el cangrejo a medio pintar](docs/captura-movil.png)

## Cómo jugar

1. La primera vez, Lila abre el tutorial: la palabra SOL, una sola vez, en una cuadrícula pequeña. Pintas dentro de las letras que brillan. Si sales, no vuelve a salir solo; en Ajustes está **Ver el tutorial**.
2. En la estantería, abre un libro y el primer nivel. El siguiente se abre al terminar el anterior. **Juego libre** sigue dejando elegir palabra y tamaño.
3. El dibujo, en los niveles, empieza **dentro** de la cuadrícula. En el engranaje se puede pasar a **Al final**.
4. En juego libre, **Nueva** abre palabra y tamaño. **Empezar** arma el tablero. En un nivel, **Otra vez** repite ese tablero.
5. Elige la palabra y el tamaño en esa hoja, si estás en juego libre. Las palabras van sin acento y en mayúsculas: LEON, no LEÓN. Otoño usa BELLOTA, sin eñe. Tamaños: **8×8**, **8×10**, **10×10**, **10×12** o **12×12**.
6. El botón de la paleta abre Pastel, Tropical, Otoño y Clásica. Neón y Purpurina se abren pintando. Los colores van en una sola fila grande. La goma es el primer botón.
7. Pinta con el dedo **dentro** de las letras. El trazo es de rotulador: borde suave, un poco de textura, y si repasas se nota más. No se sale de la letra ni de la zona del dibujo.
8. Cuando una letra está pintada al 60 %, cuenta. Si todavía no cierra una palabra, se ve un puntito muy pequeño.
9. Si pintas todas las letras de una aparición, el contador sube (`LEON 3/12` en la cuadrícula grande). Una raya del color que más usaste cruza por el centro de las letras, de la primera a la última, también en diagonal. Arriba sale un mensaje grande, con chispas, y suena un tintineo. Si el teléfono lo permite, vibra un poco más fuerte.
10. **Pista** hace brillar unos segundos la primera letra de una palabra que aún no has encontrado. Lila señala.
11. Pintar otras letras no resta ni suma: pintar es libre.
12. Al completarlas todas, la cuadrícula se encoge y el dibujo crece en el centro, con Lila celebrando. **Colorear el dibujo** deja solo los colores y **Hecho**. La página pasa al álbum con lo que pintaste.
13. El número «Tablero 42» está dentro de Nueva partida: es la semilla. También puedes abrir `?semilla=42&palabra=CANGREJO&tamano=10&modo=dentro`, y caes en el juego libre.

Cuántas veces aparece la palabra depende del tamaño: 6 en 8×8, 8 en 8×10, 10 en 10×10, 10 en 10×12 y 12 en 12×12. Siempre son exactamente esas, ni una más.

En el móvil vertical, lo que Mario llamó 10×8 se juega como **8 columnas y 10 filas** (y 12×10 como 10 columnas y 12 filas). Así la cuadrícula es más alta que ancha, igual que el teléfono, y las letras no se quedan minúsculas. En 12×12, dentro de un iPhone de 390 px, cada casilla ocupa casi todo el ancho: es el tamaño más justo, pero se puede pintar porque el color no se sale de la letra.

## Libros, reto y álbum

Cada libro tiene entre 5 y 8 niveles. La cuadrícula pasa de 8×8 a 12×12. Al terminar un libro, sale de la lista y se queda en la estantería, con una portada hecha de lo que pintaste.

- **Animales:** GATO, RANA, PATO, LEON, CONEJO, PERRO, ZORRO, CABALLO.
- **Mar:** PEZ, CONCHA, PULPO, CANGREJO, FOCA, BALLENA.
- **Otoño:** HOJA, SETA, BELLOTA, ARDILLA, MANZANA, CALABAZA.
- **Navidad:** VELA, CAMPANA, REGALO, ESTRELLA, COPO, ARBOL.
- **Halloween:** GATO, VELA, LUNA, BRUJA, CALABAZA, FANTASMA.
- **Primavera:** SOL, FLOR, PATO, CONEJO, ABEJA, MARIPOSA.

Halloween y Primavera reutilizan dibujos que ya encajaban (el gato, la vela, la calabaza, el sol, la flor, el pato, el conejo). Los niveles sin dibujo se juegan igual, solo con las letras. Cuando exista el JPG, el dibujo entra solo.

### Ilustraciones que faltan

Línea negra sobre fondo blanco, estilo kawaii, con zonas cerradas. El nombre del archivo es la palabra, en mayúsculas y sin acento. Después: `python3 scripts/procesar-dibujos.py`.

| Archivo | Libro | Qué dibujar |
| --- | --- | --- |
| `dibujos/LUNA.jpg` | Halloween | Luna kawaii de frente, con cara, mejillas y dos estrellitas. |
| `dibujos/BRUJA.jpg` | Halloween | Sombrero de bruja con cara kawaii, hebilla y una luna pequeña. |
| `dibujos/FANTASMA.jpg` | Halloween | Fantasma redondo kawaii flotando, con ojos, sonrisa y un borde ondulado abajo. |
| `dibujos/ABEJA.jpg` | Primavera | Abeja kawaii con rayas, dos alitas y mejillas. |
| `dibujos/MARIPOSA.jpg` | Primavera | Mariposa kawaii con alas grandes y cara en el cuerpo. |

**Reto diario** usa la fecha de Europa/Madrid, así todo el mundo tiene el mismo tablero ese día. Una llama marca la racha de días seguidos, y un calendario pequeño enseña los días hechos. Si hoy todavía no está, la racha de ayer sigue en pie hasta que acabe el día.

**Galería** guarda una miniatura al terminar la partida: la cuadrícula y el dibujo tal como quedaron. Se abre en grande. **Compartir** usa la hoja de compartir del teléfono si existe; si no, **Descargar** guarda la imagen.

Algunos rotuladores y paletas se abren sin anuncios:

- 3 niveles: rotulador acuarela.
- 6 niveles: paleta Neón.
- Racha de 3 días: rotulador purpurina.
- 1 libro terminado: paleta Purpurina.
- 2 libros terminados: rotulador neón.

Al desbloquear sale un aviso, y debajo qué falta para el siguiente. Lo cerrado se puede tocar: dice lo que falta. El rotulador de siempre, la acuarela, la purpurina y el neón siguen recortados dentro de la letra, y el 60 % cuenta igual.

## Los dos modos

El modo vive en el engranaje, para no ocupar la partida.

- **Dibujo dentro.** Si la palabra tiene dibujo, un recuadro apaisado en la esquina de abajo a la derecha se queda sin letras y ahí está el dibujo (el cangrejo, el león, el gato…). Entra entero, con su proporción. Se pinta con los mismos rotuladores. Cada zona cerrada se colorea aparte: el color no salta de la pinza al cuerpo. Las palabras se colocan alrededor, las mismas de siempre (6, 8, 10, 10 o 12).
- **Dibujo al final.** La cuadrícula va completa. Cuando pintas todas las apariciones, el tablero se encoge arriba, el dibujo crece en el centro y Lila celebra. **Colorear el dibujo** deja solo la paleta y **Hecho**.

![El cangrejo grande, a medio pintar, cuando ya están las diez](docs/captura-final.png)

En 8×8 el recuadro es de 3×3 casillas. En 8×10 también es de 3×3. En 10×10 y 10×12 es de 4×4. En 12×12 es de 5×5. En el teléfono se ve un poco justo, pero se puede pintar.

Los libros traen su dibujo cuando existe (el cangrejo, la bellota, el árbol…). También siguen **FLOR**, **SOL** y **CASA**, para el juego libre. El resto de palabras se juega igual y el texto de abajo avisa de que todavía no tienen dibujo. Halloween y Primavera tienen cinco palabras en ese caso: están listadas arriba.

## Sonido y tacto

El engranaje abre los ajustes: música, sonidos, vibración, el volumen, el modo de dibujo y el tipo de rotulador. Se recuerdan en el teléfono, igual que los niveles, la racha y el álbum.

- Al pintar se oye un rotulador suave. Cambia un poco con la velocidad y no es un clic repetido.
- Una letra al 60 % hace un tono corto. Una palabra, dos notas. La partida, una escala pequeña.
- La música es un fondo tranquilo, hecho en el propio juego, sin canciones de otros. Empieza en el primer toque, porque el iPhone no deja sonar antes.
- La vibración, si el teléfono la tiene, es leve mientras pintas y más clara al cerrar una palabra. En Safari del iPhone no vibra, y el juego sigue igual.

Una palabra ya completada se queda contada. Sus letras se pueden seguir rellenando **solo con el mismo color** con el que se pintaron, para terminar la letra. Otro color o la goma no hacen nada ahí.

Si otra aparición todavía sin terminar comparte una letra, esa letra **ya cuenta** para la otra y se queda con el color de la primera palabra que se completó. Se puede seguir rellenando con ese color, no con uno nuevo. No hay que volver a pintarla para que la segunda palabra cuente: solo faltan las letras que aún no están.

## Añadirlo a la pantalla de inicio (iPhone)

1. Ábrelo en Safari.
2. Pulsa el botón Compartir.
3. Elige **Añadir a pantalla de inicio**.

La segunda vez ya no hace falta red: un service worker guarda la página, las letras y los dibujos que hayas abierto.

## Accesibilidad

El modo oscuro sigue al teléfono. En Ajustes se puede dejar en Auto, Claro u Oscuro, y el texto en Pequeño, Normal o Grande. La página se puede ampliar con el gesto del sistema. Los botones miden al menos 44 píxeles, el contraste del texto cumple AA y los controles tienen nombre para el lector de pantalla. Si el sistema pide menos movimiento, se apagan las animaciones y el confeti.

## Lila

La mascota es un SVG propio, un gatito con boina. Saluda en la estantería, guía el tutorial, piensa cuando una letra ya cuenta, señala la pista y celebra al cerrar una palabra y cuando el dibujo cobra vida.

## Pintar

El rotulador acumula tinta si se repasa. El borde sale más oscuro, húmedo, y un brillo se apaga al soltar, como si secara. En un iPad, la presión y la inclinación del Apple Pencil cambian el grosor (Pointer Events). Al terminar, el dibujo brilla, se mueve un poco y cae confeti del color que usaste.

## App nativa y App Store

Los pasos para compilar en el Mac están en [docs/nativo.md](docs/nativo.md): Capacitor, hápticos, Game Center y el widget de la racha. Los textos de la ficha y el guion del vídeo están en [docs/app-store](docs/app-store/).

## Probarlo en el ordenador

Hace falta [Node.js](https://nodejs.org/) 20 o más nuevo. Las letras de la interfaz son Baloo 2 y Nunito. Las burbujas del tablero siguen en Lilita One. Las tres están en `src/fonts/`, con licencia OFL, sin depender de un CDN.

```bash
npm install
npm run dev
```

Abre la dirección que muestra la terminal, por ejemplo <http://127.0.0.1:4731>. Para verlo como en el teléfono, estrecha la ventana o usa el modo responsive del navegador (390×844).

Para comprobar que cada cuadrícula tiene exactamente las apariciones prometidas:

```bash
npm test
```

Para generar la carpeta que se sube a internet:

```bash
npm run build
```

El sitio listo queda en `dist`.

## Publicarlo

Sirve cualquier alojamiento de páginas estáticas. Se sube **el contenido de `dist`**, no el proyecto entero. Las rutas son relativas, así que también funciona dentro de una carpeta (por ejemplo `usuario.github.io/busca-y-colorea/`).

### Netlify

Arrastra la carpeta `dist` en [Netlify Drop](https://app.netlify.com/drop), o conecta el repositorio con:

- Build command: `npm run build`
- Publish directory: `dist`

### Vercel

Importa el repositorio. Si no lo detecta solo:

- Build command: `npm run build`
- Output directory: `dist`

### GitHub Pages

En el repositorio: Settings → Pages. Puedes publicar la rama que contenga `dist`, o usar una acción que ejecute `npm run build` y publique esa carpeta.

## Añadir otra palabra

Las palabras y los tamaños están en `src/levels.js`. Una palabra nueva se escribe en mayúsculas y sin acento, de 3 a 7 letras, y se añade a la lista `words`. Tiene que caber en la cuadrícula (en la más pequeña, 8×8, caben hasta 7 letras).

```js
export const words = ["SOL", "GATO", "LEON", "PERRO"];

export const grids = [
  { id: "10", label: "10×10", cols: 10, rows: 10, count: 10 },
];
```

El generador admite una sola palabra por cuadrícula: la coloca en las 8 direcciones, rellena el resto solo con sus letras y comprueba que no haya aparecido ninguna de más. Así el contador no miente.

## Añadir un dibujo

Los originales están en `dibujos/`, un JPG por palabra (`GATO.jpg`): línea negra sobre fondo blanco. Para dejar uno nuevo basta con eso y volver a procesarlos:

1. Guarda el JPG en `dibujos/` con el nombre de la palabra, en mayúsculas y sin acento.
2. Comprueba que esa palabra está en `words` de `src/levels.js`.
3. Ejecuta `python3 scripts/procesar-dibujos.py`. Hace falta Python, Pillow y numpy.

El script recorta el margen blanco, limpia el ruido del JPEG, cierra los huecos de pocos píxeles del contorno y separa las zonas blancas. Guarda la línea en `public/dibujos/GATO.png`, las zonas en `public/dibujos/GATO.zonas.png` y la ficha en `src/drawings-manifest.js`. Las pupilas negras y los detalles rellenos de negro no se pintan. Si no hay dibujo con ese nombre, los dos modos juegan solo con las letras.
