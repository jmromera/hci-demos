# Puzzle Drag & Drop

Ejercicio 3 de HCI: puzzle de arrastrar y soltar con un temporizador visible. Las piezas encajan entre sí y forman un puerto al atardecer, dibujado en SVG para esta demo.

Demo: https://jmromera.github.io/hci-demos/puzzle/

## Heurísticas de Nielsen aplicadas

| # | Heurística | Cómo se aplica |
|---|---|---|
| 1 | Visibilidad del estado del sistema | Temporizador, barra "2 de 6 piezas", contador de fallos, pieza cogida y hueco resaltados |
| 2 | Relación con el mundo real | Piezas con pestañas que encajan, bandeja y tablero, como en un puzzle de mesa |
| 3 | Control y libertad del usuario | Deshacer (botón y Ctrl+Z), Escape para soltar la pieza, empezar de nuevo |
| 4 | Consistencia y estándares | Mismo estilo de botones; el amarillo marca lo activo; atajos habituales |
| 5 | Prevención de errores | Confirmación antes de perder el avance, hueco resaltado antes de soltar, botones desactivados cuando no aplican |
| 6 | Reconocer antes que recordar | Números y contornos en el tablero, opción de ver la imagen |
| 7 | Flexibilidad y eficiencia | Arrastrar, pulsar o teclado; tres tamaños; se pueden ocultar los números |
| 8 | Diseño estético y minimalista | Fondo oscuro y liso: lo único llamativo es el puzzle y el tiempo |
| 9 | Reconocer y recuperarse de errores | El aviso dice qué pieza no encaja, dónde y qué hacer; la pieza vuelve a la bandeja |
| 10 | Ayuda y documentación | Botón Pista y sección "Cómo se juega" |

## Código

- `puzzle.js`: partida, temporizador y forma de las piezas, sin DOM.
- `app.js`: página, arrastrar y soltar (API de HTML5), pulsación y teclado.
- Tests: `node --test "tests/*.test.js"`
- Spec: [specs/puzzle.md](specs/puzzle.md)
