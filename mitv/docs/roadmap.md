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

### D3. ¿Cómo se obtienen los canales que sigue el usuario?

- **A. Sin login: importar `subscriptions.csv` de Google Takeout o añadir a mano, guardado en el navegador** (mi propuesta): sin servidor ni OAuth.
- B. Login con Google y `subscriptions.list`: sincroniza solo, pero obliga a iniciar sesión.

**Bloquea:** P5–P8.
**Estado:** Decidida: A
**ADR:** [0001](adr/0001-sin-login-datos-en-navegador.md)

### D4. ¿Cómo se leen los datos públicos de YouTube?

- **A. API de datos v3 con clave restringida por dominio, solo llamadas de 1 unidad y caché** (mi propuesta).
- B. RSS de cada canal: sin clave, pero bloqueado por CORS sin proxy.

**Bloquea:** P6–P8.
**Estado:** Decidida: A
**ADR:** [0002](adr/0002-api-youtube-clave-restringida.md)

### D5. ¿Dónde va el panel "Mis canales"?

- **A. Columna junto a la tele en escritorio; dentro de la app del móvil, debajo de los botones, en pantallas estrechas** (mi propuesta): se ve siempre y en móvil encaja con la idea de app.
- B. Cajón desplegable con un botón "Canales" en el panel de la tele: la tele sigue sola en pantalla, pero los canales quedan escondidos.

**Bloquea:** P7 (maquetación del panel).
**Estado:** Decidida: A
**ADR:** –

### D6. ¿Creamos la clave de la API de datos de YouTube?

- A. Sí: avatares, lista de vídeos y búsqueda por `@nombre`, a cambio de configurar Google Cloud.
- **B. No: lo que se pueda sin clave; pulsar un canal reproduce su lista de subidas** (decisión del usuario: es una actividad de clase).

**Bloquea:** P6–P8.
**Estado:** Decidida: B
**ADR:** [0003](adr/0003-canales-sin-api-de-datos.md) (sustituye a 0002)

### D7. ¿Qué se ve al abrir la tele por primera vez?

- **A. Tres canales de tecnología en la lista, ninguno sintonizado, y la carta de ajuste en pantalla** (decisión del usuario).
- B. Lista vacía y el primer fotograma del vídeo, como hasta ahora.

**Bloquea:** P9.
**Estado:** Decidida: A (2026-11-30)
**ADR:** [0004](adr/0004-canales-por-defecto.md) (sustituye a 0003)

## Tus manos

Lo que solo puedes hacer tú:

- [ ] Revisar la página en tu navegador y con tu sesión (desbloquea la entrega): abre <https://jmromera.github.io/mitv/>. Para probar la importación, descarga tu `subscriptions.csv` desde <https://takeout.google.com> (solo "YouTube y YouTube Music" → "suscripciones").

## Pasos

| #  | Paso | Estado | Depende de | Comprobación |
|----|------|--------|------------|--------------|
| P1 | Spec y roadmap | Hecho y comprobado | – | Ficheros creados |
| P2 | HTML + CSS de la tele (tele retro; móvil en pantallas estrechas) | Hecho y comprobado | P1 | Captura en escritorio y 360 px |
| P3 | JS: API de iframes y controles | Hecho y comprobado | P2 | CA2–CA7 en navegador |
| P4 | Verificación de CA1–CA8 | Hecho y comprobado | P3 | Ejecución en navegador |
| P5 | Spec de canales y ADRs 0001–0002 | Hecho y comprobado | D3, D4 | Ficheros creados |
| P6 | Lógica de canales sin API (`canales.js`): CSV de Takeout, ID a mano, lista y almacenamiento | Hecho y comprobado | P5, D6 | `node --test "tests/*.test.js"`: 14/14 en verde |
| P7 | Panel "Mis canales" (`canales-ui.js`, estilos) y cambio de canal en la tele | Hecho y comprobado | P6 | Capturas en 360, 1000 y 1280 px revisadas |
| P8 | Verificación de CA1–CA11 de canales | Hecho y comprobado | P7 | Playwright en la URL publicada, con CSV de prueba |
| P9 | Canales por defecto y carta de ajuste | Hecho y comprobado | D7 | 18 tests en verde; Playwright en local: CA1, CA7, CA8, CA10, CA12 y CA13 de canales, CA7 y CA9 de mi-tv |

Estados: `No empezado` · `Esperando <Dn / tus manos>` · `En curso` · `Hecho y comprobado`

## Definición de terminado

- [x] CA1–CA8 de la spec comprobados uno a uno.
- [x] D1 y D2 respondidas o aceptadas.

## Después

- Barra de volumen o de progreso.
- Encendido y apagado de la tele con efecto de tubo.
- "Ver más tarde" que recuerda el segundo donde lo dejaste.
- Notas con marca de tiempo.
- Canales "en directo" con horario (todos ven lo mismo a la vez).
- Saltar patrocinios con SponsorBlock.
- Descartado: descargar vídeos (lo prohíben las condiciones de YouTube).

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

### 2026-11-26 (4)

- Hecho: D3 y D4 decididas (sin login; API v3 con clave restringida) con ADRs 0001 y 0002. Spec [canales](../specs/canales.md) en borrador. Ideas nuevas en "Después".
- Comprobado: –
- Decisiones nuevas: D3, D4 (decididas), D5 (abierta)
- Siguiente: P6 (no depende de D5 ni de la clave para la parte local).

### 2026-11-26 (5)

- Hecho: P6, `canales.js` sin DOM (CSV de Takeout, campo "Añadir canal", lista, almacenamiento con respaldo en memoria, caché y cliente de la API sin `search`). Todavía no está enganchado a la página.
- Comprobado: 20 tests con `node --test "tests/*.test.js"`; vistos en rojo sin el módulo y en verde con él.
- Decisiones nuevas: –
- Siguiente: P7 en cuanto se responda D5; P8 cuando esté la clave de API.

### 2026-11-26 (6)

- Hecho: D6 decidida por el usuario (sin clave de API). ADR 0003 sustituye a 0002. `canales.js` simplificado (sin cliente de API ni caché). Panel "Mis canales" con importación de Takeout, alta por ID y cambio de canal con la lista de subidas.
- Comprobado: 14 tests en verde. CA1–CA11 de canales en https://jmromera.github.io/mitv/ con Playwright (CSV con 4 filas y una repetida, canal real "Google for Developers": lista de 200 vídeos, estado 1, Pausa → 2). Diseño en 360, 1000 y 1280 px.
- Decisiones nuevas: D6 (decidida: B)
- Siguiente: – (ideas en "Después")

### 2026-11-30

- Hecho: la demo vive ahora en el repo `hci-demos`. Tres canales por defecto y carta de ajuste al abrir (D7, ADR 0004).
- Comprobado: 18 tests; los tres canales cargan su lista y se reproducen; Play arranca `nLCablil1Cc`; 360 y 1280 px.
- Decisiones nuevas: D7 (decidida: A)
- Siguiente: revisar si la entrega usa la URL antigua, que no tiene estos cambios.
