# Spec: css3

- **Estado:** Implementada
- **Fecha:** 2026-11-30

## Objetivo

Ejercicio de HCI: una página web interactiva que enseña, con ejemplos visuales, qué se puede hacer con CSS3. Cada ejemplo muestra el efecto y, justo al lado, el código CSS que lo produce. Se ve bien en ordenador y en móvil, y la interfaz aplica las 10 heurísticas de Nielsen.

## Fuera de alcance

- Escribir CSS a mano en la página ni copiarlo con un botón.
- Más de seis ejemplos o ejemplos de JavaScript.
- Guardar los valores de las barras.

## Comportamiento

- Al cargar se ve el título "CSS3 en seis ejemplos", una frase de presentación, un índice con los seis ejemplos y el primero.
- **Los seis ejemplos** (D5), en este orden:
  1. **Colores, degradados y sombras**: `hsl()`, `linear-gradient`, `box-shadow` en capas y `text-shadow`.
  2. **Bordes redondeados**: `border-radius` en píldora, círculo, hoja y forma orgánica con radios elípticos, más una con el radio que marca su barra.
  3. **Transformaciones**: `rotate`, `scale`, `skew` y `translate` en cuatro fichas con su nombre.
  4. **Transiciones y hover**: una tarjeta y un botón que cambian con `transition` al pasar el ratón, al enfocarlos con teclado y al pulsarlos con el dedo.
  5. **Animaciones**: `@keyframes` para una pelota que bota, un anillo que late y un cargador que gira. Un botón pausa y reanuda todas, y otro las empieza de nuevo.
  6. **Diseño responsive**: una rejilla con `grid` y `repeat(auto-fit, minmax())` y una fila con `flex` dentro de una caja cuyo ancho se cambia con un control deslizante, y una `@media` en la propia página.
- **Cada ejemplo** tiene un título, una línea que dice qué enseña, el efecto en un escenario y el código CSS en un bloque. En pantallas anchas van uno al lado del otro y en estrechas, uno encima del otro.
- **El código mostrado es el que se usa** (D4): cada línea del bloque está literalmente en `style.css`.
- **Mandos**: los ejemplos 1 a 5 tienen barras que cambian una variable CSS del código mostrado, con su valor a la vista, y un botón "Restablecer" que se desactiva cuando no hay cambios. El 4 tiene además "Probar el efecto", que lo enseña sin pasar el ratón.
- **Inspector** (estilo DevTools): bajo cada efecto, una línea dice la pieza, su tamaño y un valor calculado. Cambia al señalar otra pieza con el ratón y sigue a las barras y a las animaciones. Sin JavaScript no sale.
- **Origen**: cada bloque de código enlaza a `style.css` con el número de línea.
- **Modo noche**: un botón cambia entre claro y oscuro. Parte del tema del sistema y recuerda la elección (`css3.tema`).
- **Índice**: enlaces a cada ejemplo. Marca el ejemplo que se está viendo.
- **Pausar animaciones**: el botón alterna "Pausar animaciones" y "Reanudar animaciones" y anuncia el cambio. Con `prefers-reduced-motion: reduce` la página arranca con las animaciones pausadas y el botón lo explica.
- **Código largo**: el bloque tiene scroll horizontal y se puede recorrer con el teclado. No se parte la línea.
- **Sin JavaScript** se ven los seis ejemplos y su código; solo fallan el índice marcado y los mandos. El tema es el del sistema.
- Al terminar hay una sección "Cómo se usa" con los controles y un enlace a la portada de las demos.

## Criterios de aceptación

- [x] **CA1**: Dada la página recién cargada, entonces hay exactamente 6 ejemplos, cada uno con un escenario y un bloque de código no vacío.
- [x] **CA2**: Entre los seis hay al menos una declaración de cada tipo: `linear-gradient`, `box-shadow`, `border-radius`, `transform`, `transition`, `:hover`, `@keyframes` y `grid` o `flex`, y una `@media`.
- [x] **CA3**: Cada línea de cada bloque de código aparece, sin espacios sobrantes, en `style.css` (test automático).
- [x] **CA4**: A 320 px, 768 px y 1280 px no hay scroll horizontal en la página (solo dentro de los bloques de código).
- [x] **CA5**: A 1280 px el efecto y su código están en columnas; a 320 px, en una sola.
- [x] **CA6**: Cuando se pasa el ratón o se enfoca con el teclado la tarjeta del ejemplo 4, entonces cambia su `transform` y su `box-shadow`.
- [x] **CA7**: Cuando se pulsa "Pausar animaciones", entonces las animaciones del ejemplo 5 tienen `animation-play-state: paused` y el botón pasa a "Reanudar animaciones".
- [x] **CA8**: Con `prefers-reduced-motion: reduce`, entonces ninguna animación corre al cargar.
- [x] **CA9**: Cuando se mueve el control deslizante del ejemplo 6, entonces cambia el número de columnas de la rejilla.
- [x] **CA10**: Todo se maneja con el teclado, con el foco siempre visible, y los bloques de código son alcanzables con Tab.
- [x] **CA11**: Texto y código con contraste de al menos 4,5:1 sobre su fondo (comprobado con un cálculo en el test).
- [x] **CA12**: Los ejemplos decorativos están ocultos a los lectores de pantalla y cada uno tiene una descripción en texto; la página tiene un único `h1` y los ejemplos son `h2`.
- [x] **CA13**: Se abre desde la portada de hci-demos.
- [x] **CA14**: Cuando se pulsa "Modo noche" y se recarga, entonces la página sigue en oscuro. La clave guardada es `css3.tema`.
- [x] **CA15**: Cuando se mueve una barra, entonces cambia el efecto y su valor; "Restablecer" lo devuelve al inicial. Cada variable sale en el código mostrado con el mismo valor inicial (test automático).
- [x] **CA16**: El número de línea de cada bloque es el de su primera línea en `style.css` (test automático).
- [x] **CA17**: Cuando se señala una pieza del ejemplo 2 o se mueve una barra del 3, entonces la línea del inspector muestra su valor calculado.

## ADRs aplicables

- [0001. Un solo repo público para las demos de HCI](../../docs/adr/0001-un-repo-para-las-demos.md): carpeta propia, rutas relativas y sin build.

## Preguntas abiertas

- ¿Cómo se garantiza que el código mostrado es el que se usa? → D4 del [roadmap](../../docs/roadmap.md). Implementado con la propuesta: escrito a mano en el HTML y comprobado por un test.
- ¿Son los seis del enunciado los únicos ejemplos? → D5 del roadmap. Implementado con la propuesta: sí, exactamente seis.

## Cambios

- 2026-11-30: versión inicial.
- 2026-11-30: a petición del usuario, modo noche (CA14) y mandos para cambiar los efectos sin tocar el código (CA15).
- 2026-11-30: a petición del usuario, rediseño con aspecto de DevTools: inspector (CA17) y origen del código (CA16).
