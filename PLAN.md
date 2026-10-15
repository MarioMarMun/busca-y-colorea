# Plan de producto

Sin historia y sin personajes. El juego es buscar una palabra, pintarla y colorear el dibujo. La estructura copia lo que ya funciona en los juegos tranquilos de colorear y de palabras.

## Qué se copia, y de dónde

- **Happy Color y Lake.** El inicio tiene una acción grande, Jugar, que abre el siguiente nivel. Las colecciones son paquetes con nombre y tema (Animales, Mar, Otoño, Navidad). Cada paquete se ve en el inicio; los de pago llevan el candado. Al terminar, el dibujo queda en un álbum, como la galería de Happy Color.
- **Color by Number.** El nivel trae el dibujo, la dificultad y el tamaño ya elegidos. La persona no configura la cuadrícula. Se pinta por regiones cerradas, con un color plano, y la línea queda encima.
- **Wordscapes y Zen Word.** Los niveles van en orden dentro de la colección. El siguiente se abre al terminar el anterior. Hay un camino con el nivel actual marcado. La pista es una ayuda que se pide, no un anuncio que interrumpe.
- **Word Calm y Wordscapes.** El reto de hoy es aparte del camino: la misma palabra para todo el mundo ese día, con racha y cuenta atrás hasta el siguiente. Sigue gratis.
- **Lake y Happy Color, en el cobro.** Gratis es la primera colección y el reto de hoy. El resto se abre con una suscripción mensual o anual. No hay anuncios de paso ni banners. El único anuncio es el que la persona pide para una pista, y Premium lo quita.

## Inicio y recorrido

1. **Inicio.** Arriba, ajustes y álbum. En el centro, la colección en curso, el dibujo del nivel que toca y cuánto lleva. Debajo, las cuatro colecciones. El botón grande es Jugar: entra en el siguiente nivel libre. Si ese nivel es de pago, Jugar abre la suscripción. El reto de hoy está en su propia tarjeta, con la racha y la cuenta atrás.
2. **Colección.** Un camino con los niveles en orden. El actual se puede jugar. Los siguientes están cerrados hasta terminar el de antes. Una colección de pago se puede mirar, y al pulsar un nivel se abre la suscripción.
3. **Nivel.** La palabra, cuántas veces aparece y el dibujo. El tamaño de la sopa y el número de apariciones vienen fijados en el nivel. En Ajustes no hay selector de tamaño. Para probar, `?prueba=1` (o el ajuste `debugGrid`) lo vuelve a mostrar.
4. **Al terminar.** Estrellas, y el dibujo pasa al álbum. Se vuelve a la colección.
5. **Álbum.** Los dibujos terminados, para verlos, compartirlos o descargarlos.
6. **Reto de hoy.** Igual que ahora: una palabra al día, racha, semana y cuenta atrás. No gasta el camino de las colecciones.

## Progresión

Cada colección ordena sus niveles de menos a más: 8×8 con 6 apariciones, luego 8×10 con 7, 10×10 con 8, 10×12 con 9 y 12×12 con 10. No se puede saltar un nivel. Las estrellas siguen igual: una por terminar, otra si no se usó la pista, y otra si cada letra queda casi llena.

Animales es la colección gratis. Mar, Otoño y Navidad piden Premium. El reto de hoy no se cierra.

## Monetización

Solo dos cosas, y ninguna interrumpe la partida.

- **Pista con anuncio, si se pide.** En una partida gratis, Pista abre una hoja: ver un anuncio de ejemplo, o hacerse Premium. El anuncio es una simulación; todavía no hay un SDK. Al acabar, la pista señala la primera letra, con el halo de siempre. Si se cierra el anuncio, no hay pista. Premium pide la pista directo, sin anuncio.
- **Suscripción mensual o anual.** La pantalla de Premium se queda como está: plan anual con 7 días de prueba, plan mensual, restaurar compras, y lo que desbloquea: todas las colecciones, todas las paletas y pistas sin anuncios. Hoy el cobro es de ejemplo y no sale de este dispositivo.

No hay intersticiales al acabar un nivel, ni banners, ni anuncios en el inicio, ni en el álbum, ni en el reto de hoy.
