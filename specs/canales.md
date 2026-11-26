# Spec: canales

- **Estado:** Borrador (pendiente de D5)
- **Fecha:** 2026-11-26

## Objetivo

Que el usuario tenga junto a la tele la lista de los canales de YouTube que sigue, vea sus últimos vídeos y los ponga en la tele con un clic, sin iniciar sesión.

## Fuera de alcance

- Iniciar sesión con Google o sincronizar automáticamente con las suscripciones de la cuenta ([ADR 0001](../docs/adr/0001-sin-login-datos-en-navegador.md)).
- Descargar vídeos o verlos sin conexión: lo prohíben las condiciones de YouTube.
- Buscar canales por nombre (`search.list` está prohibido por cuota, [ADR 0002](../docs/adr/0002-api-youtube-clave-restringida.md)).
- Sincronizar la lista entre dispositivos.
- "Ver más tarde", notas, canales "en directo" y SponsorBlock: van en specs propias.

## Comportamiento

- Al cargar, la tele sigue mostrando el vídeo por defecto (`nLCablil1Cc`), como en [mi-tv.md](mi-tv.md). Los controles no cambian.
- Junto a la tele hay un panel "Mis canales" (dónde se coloca, según D5).
- **Lista vacía**: el panel explica cómo llenarla y ofrece dos acciones:
  - **Importar desde Google Takeout**: el usuario elige su `subscriptions.csv`. Se leen el ID, la URL y el título de cada fila por posición de columna, porque la cabecera cambia según el idioma de la cuenta. Las filas sin un ID de canal válido (`UC` + 22 caracteres) se ignoran.
  - **Añadir canal**: un campo que acepta `@nombre`, `https://www.youtube.com/@nombre` o `https://www.youtube.com/channel/UC…`.
- Tras importar se muestra "N canales importados" y, si los hay, "M ya estaban". No se duplican canales.
- Si el fichero no es un CSV de suscripciones (ninguna fila válida), se muestra "Este fichero no tiene canales de YouTube" y la lista no cambia.
- Si un canal añadido a mano no existe, se muestra "No encuentro ese canal" y la lista no cambia.
- Cada canal aparece con su avatar y su nombre, en orden alfabético, con un botón para quitarlo.
- **Al pulsar un canal** se muestran sus 10 últimos vídeos (miniatura, título y fecha), del más nuevo al más antiguo.
- **Al pulsar un vídeo** se carga en la tele y empieza a reproducirse. Los botones Play, Pausa, Mute y Stop lo controlan igual que al de por defecto.
- La lista se guarda en el navegador y sigue ahí al recargar.
- **Caché**: los datos de cada canal (nombre y avatar) se reutilizan durante 7 días y sus últimos vídeos durante 30 minutos, sin volver a llamar a la API.
- **Errores de la API** (sin clave, cuota agotada, sin red): el panel muestra "No se pueden cargar los canales ahora mismo" y la tele sigue funcionando con el vídeo actual.
- **Almacenamiento bloqueado** (modo privado estricto): la lista funciona mientras la página está abierta y se avisa de que no se guardará.

## Criterios de aceptación

- [ ] **CA1**: Dado un navegador sin datos guardados, cuando se abre la página, entonces el panel muestra el estado vacío con "Importar desde Google Takeout" y "Añadir canal", y la tele tiene el iframe de `nLCablil1Cc`.
- [ ] **CA2**: Dado un `subscriptions.csv` con 4 filas, una de ellas repetida, cuando se importa, entonces la lista tiene 3 canales y se muestra "3 canales importados" y "1 ya estaba".
- [ ] **CA3**: Dado un fichero `.csv` sin IDs de canal válidos, cuando se importa, entonces se muestra "Este fichero no tiene canales de YouTube" y la lista no cambia.
- [ ] **CA4**: Dado el campo "Añadir canal", cuando se escribe `@midudev` y se confirma, entonces aparece el canal con su nombre y avatar.
- [ ] **CA5**: Dado el campo "Añadir canal", cuando se escribe un `@nombre` que no existe, entonces se muestra "No encuentro ese canal" y la lista no cambia.
- [ ] **CA6**: Dada una lista con canales, cuando se recarga la página, entonces los mismos canales siguen en la lista.
- [ ] **CA7**: Dado un canal de la lista, cuando se pulsa, entonces se muestran como máximo 10 vídeos ordenados por fecha descendente.
- [ ] **CA8**: Dada la lista de vídeos de un canal, cuando se pulsa uno, entonces `player.getVideoData().video_id` es el de ese vídeo y `getPlayerState()` llega a 1.
- [ ] **CA9**: Dado un canal, cuando se pulsa "Quitar" y se recarga, entonces el canal ya no está.
- [ ] **CA10**: Dado un canal cuyos vídeos se cargaron hace menos de 30 minutos, cuando se vuelve a pulsar, entonces no se hace ninguna petición a `googleapis.com`.
- [ ] **CA11**: Dado que las peticiones a `googleapis.com` fallan, cuando se pulsa un canal, entonces el panel muestra "No se pueden cargar los canales ahora mismo" y Play, Pausa, Mute y Stop siguen funcionando.
- [ ] **CA12**: Dado un viewport de 360 px, entonces no hay scroll horizontal y el panel se ve según D5.
- [ ] **CA13**: Ninguna petición de la página llama a `search` de la API de YouTube.

## ADRs aplicables

- [0001. Sin login: los canales y datos del usuario viven en su navegador](../docs/adr/0001-sin-login-datos-en-navegador.md)
- [0002. Datos públicos de YouTube con una clave de API restringida por dominio](../docs/adr/0002-api-youtube-clave-restringida.md)

## Preguntas abiertas

- ¿Dónde va el panel de canales? → D5 en el roadmap. Propuesta: columna junto a la tele en escritorio; dentro de la "app" del móvil, debajo de los botones, en pantallas estrechas.

## Cambios

- 2026-11-26: versión inicial.
