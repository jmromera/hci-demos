# Spec: puzzle

- **Estado:** Implementada
- **Fecha:** 2026-11-30

## Objetivo

Ejercicio 3 de HCI: un puzzle de arrastrar y soltar con un temporizador visible que cuenta el tiempo que se tarda en completarlo. Las piezas encajan entre sí y forman una ilustración, y la interfaz aplica las 10 heurísticas de Nielsen.

## Fuera de alcance

- Subir imágenes propias.
- Guardar tiempos o récords.
- Girar piezas.

## Comportamiento

- Al cargar se ven el título "Puzzle Drag & Drop 🧩", "Arrastra cada pieza a su posición correcta.", el temporizador en 00:00,0, el tablero con los huecos numerados y la bandeja con las piezas numeradas y mezcladas (D3).
- **Tamaños**: 3 piezas (como el enunciado, es el inicial), 6 y 12.
- **Arrastrar** una pieza a su hueco la encaja allí y ya no se puede mover, salvo con Deshacer.
- **Hueco equivocado**: la pieza vuelve a la bandeja, suma un fallo y se avisa: "La pieza 2 no encaja en el hueco 1. Prueba en otro o pide una pista."
- **Sin arrastrar**: se puede pulsar una pieza (ratón, dedo o teclado) y luego un hueco. Pulsar otra vez la pieza, o Escape, la suelta. Al cogerla con el teclado, el foco pasa al primer hueco libre; con Escape vuelve a la pieza.
- **Temporizador**: muestra minutos, segundos y décimas. Empieza al coger la primera pieza (D2), no se para con los fallos y se detiene al encajar la última.
- **Progreso**: "2 de 6 piezas" con barra, y el número de fallos.
- **Deshacer** (botón o Ctrl+Z) devuelve a la bandeja la última pieza encajada. No está disponible sin piezas encajadas ni con el puzzle completo.
- **Pista** señala durante 2 segundos una pieza y su hueco: los de la pieza cogida o, si no hay, la primera de la bandeja.
- **Ver imagen** muestra u oculta la ilustración tenue en el tablero. **Números** muestra u oculta los números.
- **Al completarlo** las juntas y los números desaparecen, la escena se anima y se anuncia "¡Puzzle completado en 00:07,3!" con los fallos.
- **Empezar de nuevo** o cambiar de tamaño pone todo a cero. Si hay piezas encajadas y el puzzle no está completo, antes pide confirmación.
- Soltar una pieza fuera de los huecos la devuelve a la bandeja sin aviso ni fallo.

## Criterios de aceptación

- [x] **CA1**: Dada la página recién cargada, entonces hay 3 piezas, 3 huecos vacíos y el temporizador marca 00:00,0 y no avanza.
- [x] **CA2**: Cuando se arrastra la primera pieza, entonces el temporizador avanza.
- [x] **CA3**: Cuando se arrastra la pieza 1 al hueco 1, entonces queda en el tablero y el progreso dice "1 de 3 piezas".
- [x] **CA4**: Cuando se arrastra la pieza 2 al hueco 1, entonces sigue en la bandeja, hay 1 fallo y se muestra el aviso.
- [x] **CA5**: Cuando todas las piezas están encajadas, entonces el temporizador deja de avanzar y el mensaje incluye ese mismo tiempo.
- [x] **CA6**: Cuando se completa el puzzle solo con el teclado, entonces se cumple CA5.
- [x] **CA7**: En pantalla táctil, cuando se toca cada pieza y después su hueco, entonces se cumple CA5.
- [x] **CA8**: Cuando se pulsa Deshacer o Ctrl+Z con una pieza encajada, entonces vuelve a la bandeja.
- [x] **CA9**: Con piezas encajadas, cuando se pulsa "Empezar de nuevo", entonces pide confirmación; cancelar no cambia nada y aceptar cumple CA1.
- [x] **CA10**: Cuando se eligen 6 y 12 piezas, entonces hay 6 y 12 piezas y huecos, y se pueden completar.
- [x] **CA11**: A 320 px no hay scroll horizontal.
- [x] **CA12**: Dos piezas vecinas comparten exactamente el mismo borde.

## ADRs aplicables

- [0001. Un solo repo público para las demos de HCI](../../docs/adr/0001-un-repo-para-las-demos.md): carpeta propia y rutas relativas.

## Preguntas abiertas

- ¿Cuándo empieza a contar? → D2 del [roadmap](../../docs/roadmap.md). Implementado con la propuesta: al coger la primera pieza.
- ¿Las piezas salen ordenadas o mezcladas? → D3 del roadmap. Implementado con la propuesta: mezcladas.

## Cambios

- 2026-11-30: versión inicial.
- 2026-11-30: puzzle con imagen y piezas que encajan, tamaños, deshacer, pista y confirmación, a petición del usuario.
