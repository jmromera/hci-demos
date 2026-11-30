# 0003. Canales sin la API de datos: se reproducen como lista de subidas

- **Estado:** Sustituido por [0004](0004-canales-por-defecto.md)
- **Fecha:** 2026-11-26
- **Sustituye a:** [0002](0002-api-youtube-clave-restringida.md)
- **Origen:** D6 del roadmap

## Contexto

- [0002](0002-api-youtube-clave-restringida.md) preveía usar la API de datos de YouTube v3 con una clave restringida para obtener avatares, nombres y últimos vídeos de cada canal.
- Crear esa clave exige un proyecto en Google Cloud. El usuario decide no hacerlo: es una actividad de clase y se hace lo que se pueda sin esa configuración.
- El reproductor de la API de iframes, que ya usamos y no necesita clave, acepta listas de reproducción (`loadPlaylist` con `listType: "playlist"`).
- La lista de subidas de un canal tiene un ID predecible: el ID del canal con `UU` en lugar de `UC`.
- Sin la API de datos no se puede convertir un `@nombre` en un ID de canal, ni obtener el nombre o el avatar de un canal a partir de su ID.

## Decisión

No usamos la API de datos de YouTube ni ninguna clave. Al pulsar un canal, la tele carga con la API de iframes la lista de subidas del canal (`UU…`), empezando por el vídeo más reciente. Los canales se añaden importando el `subscriptions.csv` de Google Takeout, que ya trae ID y nombre, o a mano con su ID (o su enlace `/channel/UC…`) y un nombre que escribe el usuario.

## Alternativas

- **API de datos v3 con clave restringida** ([0002](0002-api-youtube-clave-restringida.md)): da avatares, la lista de vídeos y la búsqueda por `@nombre`, pero exige la configuración en Google Cloud que el usuario descarta.
- **RSS de cada canal**: bloqueado por CORS sin un proxy de terceros.

## Consecuencias

- **Positivas:** cero configuración, cero cuota y cero claves. Cambiar de canal se parece más a una tele de verdad.
- **Negativas / costes:** no hay lista de vídeos con miniaturas ni avatares (se muestra la inicial). No se puede añadir un canal por `@nombre`, hay que pegar su ID. Si un canal no tiene vídeos públicos o su lista de subidas no se puede insertar, el error llega del reproductor.
- **Obligaciones:** la página no hace peticiones a `googleapis.com`. Toda la información de un canal sale del CSV o de lo que escribe el usuario.
