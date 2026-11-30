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

## Tus manos

- [ ] Avisar cuando academia y mitv estén calificadas (desbloquea P3).

## Pasos

| #  | Paso | Estado | Depende de | Comprobación |
|----|------|--------|------------|--------------|
| P1 | Importar academia y mitv, portada y publicación | Hecho y comprobado | – | Playwright en local, 14 tests de mitv en verde, URLs publicadas en 200 |
| P2 | Añadir la siguiente demo | No empezado | P1 | Se abre desde la portada |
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
