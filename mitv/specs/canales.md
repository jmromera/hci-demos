# Spec: canales

- **Estado:** Aprobada
- **Fecha:** 2026-11-26

## Objetivo

Que el usuario tenga junto a la tele la lista de los canales de YouTube que sigue y pueda "cambiar de canal" con un clic, sin iniciar sesión y sin claves de API.

## Fuera de alcance

- Iniciar sesión con Google o sincronizar con las suscripciones de la cuenta ([ADR 0001](../docs/adr/0001-sin-login-datos-en-navegador.md)).
- La API de datos de YouTube: no hay lista de vídeos con miniaturas, ni avatares, ni búsqueda por `@nombre` ([ADR 0004](../docs/adr/0004-canales-por-defecto.md)).
- Descargar vídeos o verlos sin conexión: lo prohíben las condiciones de YouTube.
- Sincronizar la lista entre dispositivos.
- "Ver más tarde", notas, canales "en directo" y SponsorBlock: van en specs propias.

## Comportamiento

- Al cargar no hay ningún canal sintonizado y la tele muestra la carta de ajuste, con el vídeo por defecto (`nLCablil1Cc`) cargado debajo, como en [mi-tv.md](mi-tv.md). Los controles no cambian.
- **Canales por defecto**: si el usuario nunca ha guardado una lista, aparecen Fireship, midudev y Nate Gentile. Se pueden quitar, y no vuelven.
- Hay un panel "Mis canales" (D5): en pantallas de 1200 px o más, en una columna junto a la tele; entre 641 y 1199 px, debajo de la tele; hasta 640 px, dentro del móvil, debajo de los botones.
- **Lista vacía**: el panel explica cómo llenarla.
- **Añadir canales** (sección desplegable):
  - **Importar desde Google Takeout**: el usuario elige su `subscriptions.csv`. Se leen el ID y el título de cada fila por posición de columna, porque la cabecera cambia según el idioma de la cuenta. Las filas sin un ID de canal válido (`UC` + 22 caracteres) se ignoran.
  - **A mano**: un campo para el ID (`UC…`) o el enlace `youtube.com/channel/UC…`, y otro opcional para el nombre. Sin nombre, se usa "Canal" seguido de los 4 últimos caracteres del ID. Se explica dónde encontrar el ID en YouTube.
- Tras importar se muestra "N canales importados" y, si los hay, "M ya estaban". No se duplican canales.
- Si el fichero no tiene ninguna fila válida, se muestra "Este fichero no tiene canales de YouTube" y la lista no cambia.
- Si en "ID o enlace del canal" se escribe un `@nombre` o su enlace, se explica que hace falta el ID y la lista no cambia. Cualquier otro texto muestra "Eso no es un ID ni un enlace de canal".
- Cada canal aparece con su inicial y su nombre, en orden alfabético, con un botón "Quitar".
- **Al pulsar un canal**, la tele carga la lista de subidas de ese canal empezando por el vídeo más reciente y se reproduce. Play, Pausa, Mute y Stop la controlan igual que al vídeo por defecto. El canal sintonizado queda marcado en la lista.
- Si la tele aún no está lista, pulsar un canal muestra "La tele aún no está lista".
- La lista se guarda en el navegador y sigue ahí al recargar.
- **Almacenamiento bloqueado**: la lista funciona mientras la página está abierta y se avisa de que no se guardará.

## Criterios de aceptación

- [x] **CA1**: Dado un navegador sin datos guardados, cuando se abre la página, entonces la lista tiene los 3 canales por defecto, ninguno con `aria-current`, y la tele muestra la carta de ajuste sobre el iframe de `nLCablil1Cc`.
- [x] **CA2**: Dado un `subscriptions.csv` con 4 filas, una de ellas repetida, cuando se importa, entonces se añaden 3 canales a la lista y se muestra "3 canales importados. 1 ya estaba."
- [x] **CA3**: Dado un `.csv` sin IDs de canal válidos, cuando se importa, entonces se muestra "Este fichero no tiene canales de YouTube" y la lista no cambia.
- [x] **CA4**: Dado el formulario, cuando se añade un enlace `youtube.com/channel/UC…` con el nombre "Prueba", entonces "Prueba" aparece en la lista en orden alfabético.
- [x] **CA5**: Dado el formulario, cuando se escribe `@midudev`, entonces se explica que hace falta el ID y la lista no cambia.
- [x] **CA6**: Dada una lista con canales, cuando se recarga la página, entonces los mismos canales siguen en la lista.
- [x] **CA7**: Dado un canal con vídeos públicos, cuando se pulsa, entonces `player.getPlaylist()` no está vacía, `getPlayerState()` llega a 1 y el canal tiene `aria-current="true"`.
- [x] **CA8**: Dado un canal sintonizado, cuando se pulsa Pausa, entonces `getPlayerState()` es 2.
- [x] **CA9**: Dado un canal, cuando se pulsa "Quitar" y se recarga, entonces el canal ya no está.
- [x] **CA10**: Ninguna petición de la página va a la API de datos (`www.googleapis.com/youtube/`).
- [x] **CA11**: Dado un viewport de 360 px, entonces no hay scroll horizontal y el panel está dentro del móvil, debajo de los botones. A 1000 px está debajo de la tele y a 1280 px, a su lado.
- [x] **CA12**: Dados los canales por defecto, cuando se quitan todos y se recarga, entonces se muestra el texto de lista vacía.
- [x] **CA13**: Dada la carta de ajuste, cuando se pulsa un canal, entonces desaparece.

## ADRs aplicables

- [0001. Sin login: los canales y datos del usuario viven en su navegador](../docs/adr/0001-sin-login-datos-en-navegador.md)
- [0004. Canales sin la API de datos, con tres canales por defecto](../docs/adr/0004-canales-por-defecto.md)

## Preguntas abiertas

- Decidido (D5): columna junto a la tele en escritorio; dentro de la "app" del móvil, debajo de los botones, en pantallas estrechas.

## Cambios

- 2026-11-26: versión inicial.
- 2026-11-26: sin API de datos (D6, ADR 0003). Se quitan lista de vídeos, avatares, búsqueda por `@nombre` y caché; pulsar un canal reproduce su lista de subidas.
- 2026-11-26: CA10 decía "ninguna petición a `googleapis.com`", pero Google Fonts y el propio reproductor de YouTube usan subdominios de `googleapis.com`. Se precisa: ninguna llamada a la API de datos (`www.googleapis.com/youtube/`).
- 2026-11-30: canales por defecto y carta de ajuste al empezar (D7, ADR 0004). Cambia CA1; nuevos CA12 y CA13. CA2 cuenta solo los canales importados.
