# Roadmap: HCI demos

## Objetivo

Reunir en un solo sitio las demos web de la asignatura de HCI para presentarlas con un único enlace. Cada demo puede tener su propio roadmap (por ejemplo, [mitv](../mitv/docs/roadmap.md)).

## Orden del plan

1. Importar academia y mitv y publicar el sitio.
2. Añadir las demos nuevas.
3. Archivar los repos antiguos (academia, mitv y web-responsiva) cuando estén calificadas.

## Tus decisiones

### D1. ¿Qué hacemos con el enlace antiguo de academia (`jmromera.github.io/academia/`, 404)?

- **A. Si no se ha entregado, usar solo el nuevo** (mi propuesta): `jmromera.github.io/hci-demos/academia/`.
- B. Si ya se ha entregado, hacer público el repo antiguo y activar también Pages en él.

**Bloquea:** P3
**Estado:** Abierta
**ADR:** –

### D2. ¿Cuándo empieza a contar el temporizador del puzzle?

- **A. Al coger la primera pieza** (mi propuesta): mide lo que se tarda en resolverlo, no en leer la página.
- B. Al cargar la página.
- C. Con un botón "Empezar".

**Bloquea:** nada (implementado con A).
**Estado:** Abierta
**ADR:** –

### D3. ¿Las piezas del puzzle salen mezcladas?

- **A. Sí** (mi propuesta): si salen en orden no hay nada que resolver.
- B. No: 1, 2, 3, como en la imagen del enunciado.

**Bloquea:** nada (implementado con A).
**Estado:** Abierta
**ADR:** –

### D4. ¿Cómo garantizamos que el código CSS que se muestra es el que se usa?

- **A. Escrito en el HTML y comprobado por un test** (mi propuesta): cada línea del bloque debe estar en `style.css`. Funciona sin JavaScript y sin build.
- B. Generado en la página leyendo la hoja de estilos con JavaScript: nunca difiere, pero pierde el formato y no se ve sin JS.
- C. Copiado a mano sin comprobar: se desincroniza al tocar el CSS.

**Bloquea:** nada (implementado con A).
**Estado:** Abierta
**ADR:** –

### D5. ¿Los seis ejemplos son exactamente los seis tipos del enunciado?

- **A. Sí, uno por tipo** (mi propuesta): colores/degradados/sombras, bordes, transformaciones, transiciones y hover, `@keyframes` y responsive. Cumple el mínimo y cada uno se ve bien.
- B. Añadir más (filtros, `clip-path`, variables CSS…): más completo, pero más largo de leer y de presentar.

**Bloquea:** nada (implementado con A).
**Estado:** Abierta
**ADR:** –

### D6. ¿De dónde salen las imágenes responsivas de la v2?

- **A. Ilustraciones propias** (mi propuesta): las dibujo en SVG y las exporto a JPG/WebP en tres anchos. No hay licencias que revisar y combinan entre sí.
- B. Fotos generadas con IA: más realistas, pero gastan créditos y hay que revisar cada una.
- C. Fotos de bancos libres (Unsplash, Pexels): reales, pero hay que citar la fuente y el estilo no combina.

**Bloquea:** CA9 y CA10 de la [spec de la v2](../web-responsiva/specs/v2.md).
**Estado:** Abierta
**ADR:** –

### D7. ¿Las etiquetas de colores de la v2 explican las heurísticas?

- **A. Sí** (mi propuesta): cada etiqueta dice qué heurística se aplica en ese sitio, con el mismo botón para ocultarlas que en la v1.
- B. No: la v2 se ve limpia y las heurísticas solo se explican en la sección final y en el README.

**Bloquea:** CA11 de la spec de la v2.
**Estado:** Abierta
**ADR:** –

## Tus manos

- [ ] Avisar cuando academia, mitv y web-responsiva estén calificadas (desbloquea P3).

## Pasos

| #  | Paso | Estado | Depende de | Comprobación |
|----|------|--------|------------|--------------|
| P1 | Importar academia y mitv, portada y publicación | Hecho y comprobado | – | Playwright en local, 14 tests de mitv en verde, URLs publicadas en 200 |
| P2 | Añadir el puzzle ([spec](../puzzle/specs/puzzle.md)) | Hecho y comprobado | P1 | 9 tests; CA1–CA12 con Playwright en Chromium (ratón, teclado y táctil); se abre desde la portada |
| P3 | Archivar los repos antiguos | Esperando D1 y tus manos | D1 | Repos archivados |
| P4 | Añadir CSS3 en seis ejemplos ([spec](../css3/specs/css3.md)) | Hecho y comprobado | P1 | 13 tests; CA1–CA15 con tests y Playwright en Chromium (ratón, teclado, táctil emulado, 320/768/1280 px); se abre desde la portada publicada |
| P5 | Importar web-responsiva con su historial y enlazarla desde la portada | Hecho y comprobado | P1 | Playwright en Chromium: carga sin errores (salvo el favicon) y se abre desde la portada; publicada en 200 con etiquetas en vivo |
| P6 | Web responsiva v2 con heurísticas de Nielsen, modo noche e imágenes responsivas ([spec](../web-responsiva/specs/v2.md)) | Spec en borrador | P5, D6, D7 | CA1–CA15 |

## Definición de terminado

- [x] Todas las demos se abren desde la portada publicada.

## Después

- Enlazar Plan Cerca desde la portada (se queda en su repo).

## Log

### 2026-11-30

- Hecho: repo creado, academia y mitv importadas con historial, portada, clave `tema` renombrada a `academia.tema`. [ADR 0001](adr/0001-un-repo-para-las-demos.md).
- Comprobado: portada, tema de academia tras recargar y reproductor de mitv en local con Playwright; 14 tests de mitv; URLs publicadas en 200.
- Decisiones nuevas: D1.
- Siguiente: P2.

### 2026-11-30 (2)

- Hecho: portada rediseñada como un muelle con un contenedor por demo. Canales por defecto y carta de ajuste en mitv.
- Comprobado: Playwright de 320 a 1280 px, modo noche, teclado, táctil y movimiento reducido.
- Decisiones nuevas: ninguna
- Siguiente: P2.

### 2026-11-30 (3)

- Hecho: puzzle con temporizador, piezas que encajan (3, 6 y 12) y heurísticas de Nielsen en su README. Contenedor nuevo en la portada.
- Comprobado: 9 tests; CA1–CA12 con Playwright en Chromium. Sin probar en Firefox, en Safari ni en un móvil real.
- Decisiones nuevas: D2, D3 (abiertas, implementadas con la propuesta)
- Siguiente: la próxima demo.

### 2026-11-30 (4)

- Hecho: CSS3 en seis ejemplos, con modo noche, barras y botones para cambiar los efectos, y heurísticas de Nielsen en su README. Contenedor nuevo en la portada. Publicado.
- Comprobado: 13 tests; CA1–CA15 con tests y Playwright en Chromium, en local y en la URL publicada. Sin probar en Firefox, en Safari ni en un móvil real.
- Decisiones nuevas: D4, D5 (abiertas, implementadas con la propuesta)
- Siguiente: la próxima demo.

### 2026-11-30 (5)

- Hecho: CSS3 rediseñado con aspecto de DevTools (modelo de caja en el título, inspector en vivo, origen del código con número de línea). Publicado.
- Comprobado: 14 tests; Playwright en Chromium en local (320/768/1280 px, dos temas, teclado, movimiento reducido y sin JavaScript).
- Decisiones nuevas: ninguna
- Siguiente: la próxima demo.

### 2026-12-03

- Hecho: web-responsiva importada con `git subtree` (conserva su historial), contenedor nuevo en la portada y fila en el README. El enlace de su README apunta ya a `hci-demos`.
- Comprobado: Playwright en Chromium en local y en la URL publicada. El enlace antiguo (`jmromera.github.io/web-responsiva/`) sigue en 200. Sin probar en Firefox, en Safari ni en un móvil real.
- Decisiones nuevas: ninguna
- Siguiente: la próxima demo.
