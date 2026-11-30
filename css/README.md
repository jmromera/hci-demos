# La postal

Práctica de CSS de HCI: una postal mal hecha a propósito que se arregla en tres pasos, con tres técnicas de bloques distintos.

Demo: https://jmromera.github.io/hci-demos/css/

## Las tres técnicas

| Bloque | Propiedad | Para qué sirve | Decisión HCI |
|---|---|---|---|
| Layout | `aspect-ratio`, `object-fit`, `object-position` | Reservar el hueco de la imagen y elegir qué parte se ve | Recortar con `cover` eligiendo el enfoque, para no esconder el faro |
| Fundamentos | `linear-gradient()` semitransparente | Oscurecer solo la zona del título | Exigir 4,5:1 (WCAG AA) en el peor punto del texto, no a ojo |
| Interacción | `backdrop-filter: blur() saturate()` | Separar el texto de la foto sin taparla | Probarlo en tres fondos: la opacidad asegura la lectura, no el desenfoque |

## El medidor de contraste

Calcula el color que queda detrás del texto (foto, degradado, desenfoque, saturación y blanco) y se queda con el peor punto. Comparado con los píxeles de la página en Chromium, se desvía como mucho un 10 % en los 30 casos medidos.

## Heurísticas de Nielsen aplicadas

| # | Heurística | Cómo se aplica |
|---|---|---|
| 1 | Visibilidad del estado del sistema | La postal cambia al mover cada control; medidor, pasos resueltos y valores siempre visibles |
| 2 | Relación con el mundo real | Postal, sobre de correo aéreo y matasellos; "Se lee" o "No se lee" además del número |
| 3 | Control y libertad del usuario | Deshacer (botón y Ctrl+Z), restablecer un paso, pasos en cualquier orden |
| 4 | Consistencia y estándares | Los tres pasos tienen la misma estructura; controles nativos |
| 5 | Prevención de errores | Deslizadores y opciones con límites: no se puede escribir un valor no válido |
| 6 | Reconocer antes que recordar | Comparador con el principio; cada control lleva el nombre de lo que cambia |
| 7 | Flexibilidad y eficiencia | Ratón, dedo o teclado; copiar el CSS con un botón |
| 8 | Diseño estético y minimalista | Solo se ve el paso en el que estás |
| 9 | Reconocer y recuperarse de errores | El resultado dice qué falla y en cuánto se queda; si copiar falla, deja el código seleccionado |
| 10 | Ayuda y documentación | "Ver una solución", "Cómo funciona" y la explicación de cada propiedad |

## Código

- `postal.js`: color, contraste, imagen, desenfoque y CSS generado, sin DOM.
- `app.js`: página, controles y medidor.
- `fondos/`: ilustraciones propias.
- Tests: `node --test "tests/*.test.js"`
- Spec: [specs/postal.md](specs/postal.md)
