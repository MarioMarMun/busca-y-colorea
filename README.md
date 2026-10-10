# Busca y colorea

Un cuaderno para pintar letras en el móvil. Eliges una palabra sencilla (GATO, PERRO, LEON, CASA…) y un tamaño de cuadrícula. Esa palabra está escondida varias veces, y el resto de casillas solo usa sus letras. No se tacha: se pinta por dentro, como un libro de colorear.

Se juega en el navegador. En el iPhone, con Safari, se puede añadir a la pantalla de inicio y se abre a pantalla completa. En una tablet la cuadrícula crece y ocupa la pantalla.

![CANGREJO en modo dibujo dentro, con el cangrejo a medio pintar](docs/captura-movil.png)

## Cómo jugar

1. Elige el modo: **Dibujo dentro** o **Dibujo al final**.
2. Elige el tamaño: **8×8**, **8×10**, **10×10**, **10×12** o **12×12**. El primer número son columnas y el segundo, filas.
3. Elige la palabra en la lista. Van sin acento y en mayúsculas: LEON, no LEÓN.
4. Elige una paleta (Pastel, Tropical, Otoño o Clásica) y un color, o la goma, el último botón.
5. Pinta con el dedo **dentro** de las letras. El trazo es de rotulador: borde suave, un poco de textura, y si repasas se nota más. No se sale de la letra ni de la zona del dibujo.
6. Cuando una letra está pintada al 60 %, cuenta. Si todavía no cierra una palabra, se ve un puntito muy pequeño.
7. Si pintas todas las letras de una aparición, el contador sube (`LEON 3/12` en la cuadrícula grande). Una raya del color que más usaste cruza por el centro de las letras, de la primera a la última, también en diagonal. Arriba sale un mensaje grande, con chispas, y suena un tintineo. Si el teléfono lo permite, vibra un poco más fuerte.
8. **Pista** hace brillar unos segundos la primera letra de una palabra que aún no has encontrado.
9. Pintar otras letras no resta ni suma: pintar es libre.
10. Al completarlas todas, el mensaje de arriba es el de victoria.
11. **Nueva** arma otro tablero de la misma palabra, el mismo tamaño y el mismo modo. El número de abajo («Tablero 42») es la semilla. También puedes abrir `?semilla=42&palabra=CANGREJO&tamano=10&modo=dentro`.

Cuántas veces aparece la palabra depende del tamaño: 6 en 8×8, 8 en 8×10, 10 en 10×10, 10 en 10×12 y 12 en 12×12. Siempre son exactamente esas, ni una más.

En el móvil vertical, lo que Mario llamó 10×8 se juega como **8 columnas y 10 filas** (y 12×10 como 10 columnas y 12 filas). Así la cuadrícula es más alta que ancha, igual que el teléfono, y las letras no se quedan minúsculas. En 12×12, dentro de un iPhone de 390 px, cada casilla ocupa casi todo el ancho: es el tamaño más justo, pero se puede pintar porque el color no se sale de la letra.

## Los dos modos

Arriba del tamaño hay dos botones, para comparar.

- **Dibujo dentro.** Si la palabra tiene dibujo, un recuadro de la esquina de abajo a la derecha se queda sin letras y ahí está el dibujo (el cangrejo, el león, el gato…). Se pinta con los mismos rotuladores. Cada zona cerrada se colorea aparte: el color no salta de la pinza al cuerpo. Las palabras se colocan alrededor, las mismas de siempre (6, 8, 10, 10 o 12).
- **Dibujo al final.** La cuadrícula va completa, como hasta ahora. Cuando pintas todas las apariciones, el dibujo sale grande, encima del tablero, y se colorea antes de pulsar **Nueva**. La paleta sigue abajo.

![El cangrejo grande, a medio pintar, cuando ya están las diez](docs/captura-final.png)

En 8×8 el recuadro es de 3×3 casillas. En 8×10 también es de 3×3. En 10×10 y 10×12 es de 4×4. En 12×12 es de 5×5. En el teléfono se ve un poco justo, pero se puede pintar.

Estos dibujos funcionan en los dos modos: **LEON**, **GATO**, **PEZ**, **CANGREJO**, **FLOR**, **SOL** y **CASA**. El resto de palabras se juega igual y el texto de abajo avisa de que todavía no tienen dibujo.

## Sonido y tacto

El engranaje, arriba a la derecha, abre los ajustes: música, sonidos, vibración y el volumen de la música. Se recuerdan en el teléfono.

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

## Probarlo en el ordenador

Hace falta [Node.js](https://nodejs.org/) 20 o más nuevo.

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

Los dibujos están en `src/drawings.js`. Cada uno lleva el nombre de la palabra (`CANGREJO`), un `label` («el cangrejo») y varias zonas cerradas (`regions`). Una zona es un trazado que empieza en `M` y acaba en `Z`, dentro de un recuadro de 0 a 100. Las zonas pequeñas van primero: así un ojo se pinta aparte del cuerpo. `lines` son rayas que no se rellenan, como las patas.

La palabra tiene que estar también en `words` de `src/levels.js`. Si no hay dibujo con ese nombre, los dos modos juegan solo con las letras.
