# Busca y colorea

Un cuaderno para pintar letras en el móvil. La cuadrícula está llena solo con las letras de una palabra (en este cuaderno, **LEÓN**) y esa palabra está escondida 10 veces. No se tacha: se pinta por dentro, como un libro de colorear.

Se juega en el navegador. En el iPhone, con Safari, se puede añadir a la pantalla de inicio y se abre a pantalla completa.

![Una LEÓN ya pintada, con su raya y el mensaje de ánimo](docs/captura-movil.png)

## Cómo jugar

1. Abre el juego.
2. Elige un color de la paleta (o la goma, el último botón).
3. Pinta con el dedo **dentro** de las letras. El trazo no se sale de la letra: queda recortado, como el rotulador en un cuaderno. El contorno es fino para que quepa más color.
4. Cuando una letra está pintada al 60 %, cuenta. Si todavía no cierra una palabra, se ve un puntito muy pequeño. La app no la rellena sola.
5. Si pintas las cuatro letras de una LEÓN (en horizontal, vertical, diagonal o al revés), el contador sube (`LEÓN 3/10`). Los puntitos de esas letras desaparecen y una raya del color que más usaste une la primera con la última. Sale un mensaje grande, con chispas de ese color. Si el teléfono lo permite, vibra un momento.
6. Pintar otras letras no resta ni suma: pintar es libre.
7. Al llegar a 10/10 el mensaje es más grande y el cuaderno se da por terminado.
8. **Nueva cuadrícula** arma otro tablero. El número de abajo («Tablero 42») es la semilla: el mismo número siempre da la misma cuadrícula. También puedes abrir `?semilla=42`.

Una palabra ya completada queda cerrada: esas letras no se repintan ni se borran. Si otra LEÓN todavía sin terminar comparte una de esas letras, la letra compartida se queda bloqueada y **ya cuenta** para la otra: no hay que volver a pintarla, solo el resto. Así un borrón no deshace lo que ya habías conseguido, y la letra en común no se queda a medias.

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

## Añadir otro nivel más adelante

Los niveles están en `src/levels.js`. Cada uno dice el tamaño de la cuadrícula, la palabra, cuántas veces aparece y deja un hueco (`drawing`) para un dibujo de la esquina que todavía no se pinta.

```js
{
  id: "leon",
  name: "León",
  gridSize: 10,
  words: [{ word: "LEÓN", count: 10 }],
  drawing: null,
}
```

El juego usa el primer nivel. El generador, por ahora, admite una sola palabra por cuadrícula: la coloca en las 8 direcciones, rellena el resto solo con sus letras y comprueba que no haya aparecido ninguna de más. Así el contador no miente.
