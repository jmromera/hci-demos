# 0002. Datos públicos de YouTube con una clave de API restringida por dominio

- **Estado:** Sustituido por [0003](0003-canales-sin-api-de-datos.md)
- **Fecha:** 2026-11-26
- **Sustituye a:** –
- **Origen:** D4 del roadmap

## Contexto

- Para cada canal hay que obtener sus datos (nombre, avatar) y sus últimos vídeos.
- La API de datos de YouTube v3 da esa información pública con una clave de API, sin OAuth (ver [0001](0001-sin-login-datos-en-navegador.md)).
- La cuota por defecto es de 10.000 unidades al día. `channels.list` y `playlistItems.list` cuestan 1 unidad; `search.list` cuesta 100.
- La página es estática: cualquier clave queda visible en el código del cliente.
- El RSS público de los canales (`/feeds/videos.xml`) no envía cabeceras CORS, así que no se puede leer desde GitHub Pages sin un proxy.

## Decisión

Usamos la API de datos de YouTube v3 desde el navegador con una clave de API restringida en Google Cloud por referente HTTP a `https://jmromera.github.io/*` (y `http://localhost:*` para desarrollo) y limitada a la API de YouTube Data v3. Solo usamos llamadas de 1 unidad (`channels.list`, `playlistItems.list`); `search.list` queda prohibido. Las respuestas se guardan en caché en el navegador.

## Alternativas

- **RSS de cada canal**: sin clave, pero bloqueado por CORS; necesitaría un proxy de terceros poco fiable.
- **Proxy o backend propio que guarde la clave**: oculta la clave, pero rompe el modelo de página estática.

## Consecuencias

- **Positivas:** sin servidor ni login, y la cuota da de sobra para un uso personal.
- **Negativas / costes:** la clave es visible; su protección depende de la restricción por dominio. Hay que crear la clave a mano en Google Cloud (tarea del usuario).
- **Obligaciones:** la clave nunca se usa sin restricción de dominio y de API. Nada de `search.list`. Toda respuesta de la API se cachea con caducidad para no gastar cuota en cada visita.
