# Roadmap: Mi TV

## Objetivo

Página HTML5 que simula una televisión con un vídeo de YouTube (`nLCablil1Cc`, desde el principio) y botones personalizados controlados con la API de iframes. Es una práctica de la Universidad Europea; la spec está en [specs/mi-tv.md](../specs/mi-tv.md).

## Orden del plan

1. Spec y roadmap: antes de escribir código.
2. Estructura y estilo de la tele: es lo que se ve y no depende de la API.
3. Integración con la API de iframes y controles: depende de la estructura.
4. Verificación en navegador contra los criterios de la spec.

## Tus decisiones

### D1. ¿El vídeo arranca solo al cargar la página?

- **A. No, espera a Play** (mi propuesta): los navegadores bloquean el autoplay con sonido, y así "desde el principio" siempre se cumple.
- B. Sí, pero silenciado: se ve movimiento al abrir, pero hay que pulsar Unmute y puede confundir.

**Bloquea:** nada (implementado con A).
**Estado:** Aceptada (A)
**ADR:** –

### D2. ¿Incluir el botón opcional Stop?

- **A. Sí** (mi propuesta): cuesta poco y cubre el apartado opcional del enunciado.
- B. No: interfaz más simple, con solo los tres botones de la maqueta.

**Bloquea:** nada (implementado con A).
**Estado:** Aceptada (A)
**ADR:** –

## Tus manos

Lo que solo puedes hacer tú:

- [ ] Revisar la página en tu navegador y con tu sesión (desbloquea la entrega): abre `index.html` desde un servidor local (`python -m http.server` y entra en `http://localhost:8000`). La API de YouTube puede fallar desde `file://`.

## Pasos

| #  | Paso | Estado | Depende de | Comprobación |
|----|------|--------|------------|--------------|
| P1 | Spec y roadmap | Hecho y comprobado | – | Ficheros creados |
| P2 | HTML + CSS de la tele (tele retro; móvil en pantallas estrechas) | Hecho y comprobado | P1 | Captura en escritorio y 360 px |
| P3 | JS: API de iframes y controles | Hecho y comprobado | P2 | CA2–CA7 en navegador |
| P4 | Verificación de CA1–CA8 | Hecho y comprobado | P3 | Ejecución en navegador |

Estados: `No empezado` · `Esperando <Dn / tus manos>` · `En curso` · `Hecho y comprobado`

## Definición de terminado

- [x] CA1–CA8 de la spec comprobados uno a uno.
- [x] D1 y D2 respondidas o aceptadas.

## Después

- Barra de volumen o de progreso.
- Selector de varios vídeos como "canales".

## Log

### 2026-11-26

- Hecho: spec y roadmap creados; D1 y D2 abiertas con propuesta.
- Comprobado: –
- Decisiones nuevas: D1, D2
- Siguiente: P2

### 2026-11-26 (2)

- Hecho: `style.css` y `app.js` escritos (P2 y P3).
- Comprobado: nada en navegador; no se pudo levantar servidor local ni abrir `file://` desde la sesión.
- Decisiones nuevas: –
- Siguiente: servir la página en local y verificar CA1–CA8 (P4).

### 2026-11-26 (3)

- Hecho: rediseño (tele de los 70 con mueble de madera; por debajo de 640 px se muestra como un móvil). Publicado en GitHub Pages: https://jmromera.github.io/mitv/
- Comprobado: CA1–CA8 en la URL publicada con Playwright (escritorio 1280 px y móvil 360 px; error simulado bloqueando youtube.com).
- Decisiones nuevas: –
- Siguiente: – (D1 y D2 aceptadas tal cual)
