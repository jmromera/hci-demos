# Spec: mi-tv

- **Estado:** Aprobada
- **Fecha:** 2026-11-26

## Objetivo

Práctica de multimedia en HTML5: una página que simula una televisión con HTML + CSS y reproduce un vídeo de YouTube mediante la API de iframes, controlado con botones personalizados en JavaScript. Es para la asignatura "Crea tu propia TV con un vídeo de YouTube" (Universidad Europea).

El vídeo es <https://www.youtube.com/watch?v=nLCablil1Cc> (ID `nLCablil1Cc`) y se reproduce desde el principio (segundo 0).

## Fuera de alcance

- Lista de reproducción, cambio de canal, barra de progreso o control de volumen.
- Frameworks, bundlers y dependencias: solo HTML, CSS y JS sin build.
- Autoplay al cargar (ver Preguntas abiertas, D1).
- Backend o persistencia.

## Comportamiento

- Al cargar, aparece el título "Mi TV", el televisor (marco, pantalla, patas/base) y tres botones: Play, Pausa y Mute. Un cuarto botón, Stop, está incluido por ser opcional en el enunciado (D2).
- La pantalla carga el reproductor de YouTube del vídeo `nLCablil1Cc`, sin los controles nativos de YouTube, y en el segundo 0.
- **Play**: reproduce el vídeo (desde donde esté).
- **Pausa**: pausa el vídeo.
- **Mute / Unmute**: silencia el vídeo; el mismo botón alterna y su texto cambia entre "Mute" y "Unmute".
- **Stop**: detiene el vídeo y lo deja en el principio; el siguiente Play empieza desde el segundo 0.
- Los botones están desactivados hasta que el reproductor está listo.
- Error: si la API de YouTube no carga (sin red) o el vídeo no se puede reproducir, la pantalla muestra un mensaje legible y los botones siguen desactivados.
- Caso límite: pulsar Play varias veces seguidas no reinicia el vídeo.
- La pantalla mantiene proporción 16:9 y la página es usable desde 360 px de ancho.

## Criterios de aceptación

- [ ] **CA1**: Dado que se abre la página, cuando termina de cargar, entonces existe un único iframe de `youtube.com/embed/nLCablil1Cc` y el televisor muestra marco, pantalla y patas.
- [ ] **CA2**: Dado el reproductor listo, cuando se pulsa Play, entonces `getPlayerState()` es 1 (reproduciendo) y `getCurrentTime()` avanza desde ≈0.
- [ ] **CA3**: Dado el vídeo reproduciéndose, cuando se pulsa Pausa, entonces `getPlayerState()` es 2 y el tiempo deja de avanzar.
- [ ] **CA4**: Dado el vídeo sin silenciar, cuando se pulsa Mute, entonces `isMuted()` es `true` y el botón dice "Unmute"; al pulsarlo de nuevo, `isMuted()` es `false` y dice "Mute".
- [ ] **CA5**: Dado el vídeo en reproducción pasados unos segundos, cuando se pulsa Stop y luego Play, entonces el vídeo vuelve a empezar en ≈0 s.
- [ ] **CA6**: Dado el reproductor aún no listo, entonces los botones tienen `disabled`.
- [ ] **CA7**: Dado que la API de YouTube no carga, entonces la pantalla muestra un mensaje de error y los botones siguen desactivados.
- [ ] **CA8**: Dado un viewport de 360 px de ancho, entonces no hay scroll horizontal y la pantalla mantiene 16:9.

## ADRs aplicables

Ninguno (no existe `docs/adr/`). El stack (HTML + CSS + JS, API de iframes) lo fija el enunciado de la práctica.

## Preguntas abiertas

- ¿Autoplay al cargar? → D1 en el roadmap. Propuesta: no; el usuario pulsa Play (los navegadores bloquean el autoplay con sonido).
- ¿Incluir el botón opcional Stop? → D2 en el roadmap. Propuesta: sí.

## Cambios

- 2026-11-26: versión inicial.
