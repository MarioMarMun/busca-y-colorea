# Busca y colorea

**ES:** Un cuaderno de sopas de letras para pintar, en el móvil y en la tablet. Cada nivel esconde una palabra en una cuadrícula; no se tacha, se pinta por dentro, como un libro de colorear. Al completar las apariciones, también se colorea el dibujo. El mapa tiene 31 mundos y 242 niveles (Animales, Mar, Otoño, Navidad, Espacio, Dinosaurios y el resto), un reto diario, una galería de lo pintado y rotuladores que se van abriendo al jugar. El progreso se queda en el dispositivo: no hay cuenta. La interfaz está en español.

**EN:** A word-search coloring book for phone and tablet. Each level hides a word in a grid; you color inside the letters instead of crossing them out. When every copy of the word is found, you color the drawing too. The map has 31 worlds and 242 levels (Animals, Sea, Autumn, Christmas, Space, Dinosaurs, and the rest), a daily challenge, a gallery of finished boards, and markers that unlock as you play. Progress stays on the device: there is no account. The interface is in Spanish.

Animales está abierto desde el principio. Los otros mundos aparecen como Premium: ese interruptor se guarda en el dispositivo y, en esta versión, no cobra nada.

Se juega en el navegador: [busca-y-colorea.vercel.app](https://busca-y-colorea.vercel.app). En el iPhone, añádelo a la pantalla de inicio desde Safari para abrirlo a pantalla completa.

![CANGREJO in “drawing inside” mode, half colored](docs/captura-movil.png)

## Cómo se juega / How to play

1. En el mapa, abre un mundo y el primer nivel. El siguiente se desbloquea al terminar el anterior. Desde 700 px de ancho el camino del mundo usa cuatro columnas; en el teléfono, tres. El mapa de mundos empieza en vertical y se puede poner en horizontal.
2. Pinta **dentro** de las letras. Al 60 % esa letra cuenta. Si completas una aparición, una raya une las letras y el contador sube.
3. **Pista** ilumina un momento la primera letra de una palabra que aún no has encontrado.
4. Al completarlas todas, el dibujo se puede colorear (o ya estaba en un recuadro de la cuadrícula, en el modo *Dibujo dentro*). La partida pasa al álbum.
5. El **reto diario** usa la fecha de Europa/Madrid, para que todo el mundo tenga el mismo tablero ese día.

Open a world on the map and play its levels in order. From 700 px wide, that world's path uses four columns; on a phone it uses three. The world map starts vertical and can be switched to horizontal. Color inside the letters; a letter counts at 60% fill. A hint briefly highlights a starting letter. A daily challenge uses the Europe/Madrid date so everyone gets the same board.

Los tamaños esconden la palabra 6, 7, 8, 9 y 10 veces: **8×8**, **8×10**, **10×10**, **10×12** y **12×12**. El primer número son columnas.

## Probarlo en el ordenador / Run it locally

Hace falta [Node.js](https://nodejs.org/) 20 o más reciente.

```bash
npm install
npm run dev
```

Abre la dirección que muestra la terminal (<http://127.0.0.1:4731>). Para verlo como en el teléfono, usa el modo responsive (390×844); a partir de 700 px de ancho se ve la disposición de tablet.

```bash
npm test          # node --test tests/*.test.js
npm run build     # deja el sitio listo en dist/
npm run preview   # sirve dist/ en el puerto 4731
```

## Publicarlo / Deploy

Sirve cualquier alojamiento de páginas estáticas. Se sube **el contenido de `dist`**, no el proyecto entero. Las rutas son relativas (`base: "./"`).

En Vercel (el repo ya incluye `vercel.json`, con caché larga para `/assets` y sin caché para `index.html` y `version.json`):

- Build command: `npm run build`
- Output directory: `dist`

La URL de producción es [busca-y-colorea.vercel.app](https://busca-y-colorea.vercel.app). Sigue la rama `main`.

## Añadir palabras o dibujos / Adding words or drawings

Los mundos están en `src/books.js` (`BOOKS`). Cada nivel es `{ word, grid }` y `grid` vale `8`, `8x10`, `10`, `10x12` o `12`. Un mundo tiene entre 5 y 8 niveles.

La lista del juego libre está en `src/levels.js` (`words`). Se abre con `?palabra`, `?semilla`, `?tamano` o `?modo` en la URL; no hay un botón en el mapa. El selector de palabra y de tamaño aparece con `?prueba=1`. Mayúsculas y sin acento: `LEON`, no `LEÓN`. Las palabras de los libros van de 3 a 12 letras, tienen que estar también en `words` y caber en la cuadrícula (al menos 2 letras, y no más largas que el lado mayor). Los acentos de pantalla, si hacen falta, van en `DISPLAY` del mismo archivo.

Los originales de los dibujos van en `dibujos/` como `PALABRA.jpg` (línea negra sobre fondo blanco). Después:

```bash
python3 scripts/procesar-dibujos.py
```

Hace falta Python, Pillow y numpy. El script escribe `public/dibujos/PALABRA.png`, `public/dibujos/PALABRA.zonas.png` y `src/drawings-manifest.js`.
