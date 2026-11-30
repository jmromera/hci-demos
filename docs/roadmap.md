# Roadmap: HCI demos

## Objetivo

Reunir en un solo sitio las demos web de la asignatura de HCI para presentarlas con un único enlace. Cada demo puede tener su propio roadmap (por ejemplo, [mitv](../mitv/docs/roadmap.md)).

## Orden del plan

1. Importar academia y mitv y publicar el sitio.
2. Añadir las demos nuevas.
3. Archivar los repos antiguos cuando estén calificadas.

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

### D4. ¿La práctica de CSS es en parejas?

- **A. Esperar al enunciado** (mi propuesta): el README del laboratorio habla de parejas, pero no está confirmado.
- B. Añadir ya los nombres a la demo.

**Bloquea:** la entrega de P4.
**Estado:** Abierta
**ADR:** –

## Tus manos

- [ ] Pasar el enunciado de la práctica de CSS (confirma P4).
- [ ] Avisar cuando academia y mitv estén calificadas (desbloquea P3).

## Pasos

| #  | Paso | Estado | Depende de | Comprobación |
|----|------|--------|------------|--------------|
| P1 | Importar academia y mitv, portada y publicación | Hecho y comprobado | – | Playwright en local, 14 tests de mitv en verde, URLs publicadas en 200 |
| P2 | Añadir el puzzle ([spec](../puzzle/specs/puzzle.md)) | Hecho y comprobado | P1 | 9 tests; CA1–CA12 con Playwright en Chromium (ratón, teclado y táctil); se abre desde la portada |
| P4 | La postal ([spec](../css/specs/postal.md)) | Hecho y comprobado | – | 9 tests; CA1–CA9 con Playwright en Chromium. Falta confirmar el enunciado |
| P3 | Archivar los repos antiguos | Esperando D1 y tus manos | D1 | Repos archivados |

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

- Hecho: "La postal" con los experimentos 2, 9 y 16 elegidos por el usuario. Contenedor en la portada.
- Comprobado: 9 tests; CA1–CA9 en Chromium; medidor contrastado con píxeles reales (desvío máximo 9,7 %). Sin probar en Firefox, en Safari ni en un móvil real.
- Decisiones nuevas: D4 (abierta)
- Siguiente: confirmar el enunciado.
