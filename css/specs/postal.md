# Spec: postal

- **Estado:** Implementada
- **Fecha:** 2026-11-30

## Objetivo

Práctica de CSS de HCI: rediseñar un componente con tres técnicas de bloques distintos y justificar cada una con un criterio HCI. El componente es una postal que empieza mal hecha y se arregla en tres pasos: imagen (`aspect-ratio`, `object-fit`), degradado y cristal (`backdrop-filter`).

## Fuera de alcance

- Subir fotos propias.
- Guardar el progreso.
- Medir con lectores de pantalla o simular daltonismo.

## Comportamiento

- Se ve una postal con una ilustración de un puerto, un título con subtítulo en blanco arriba y un panel con texto oscuro abajo. Al empezar está mal: imagen deformada, sin degradado y panel casi transparente.
- **Paso 1, la foto**: proporción (4/5, 1/1, 16/9), ajuste (`fill`, `contain`, `cover`) y punto de enfoque horizontal y vertical. Está resuelto si la imagen no está deformada y el faro se ve entero.
- **Paso 2, el degradado**: ángulo, dos colores, intensidad y alcance. Está resuelto si el título y el subtítulo tienen al menos 4,5:1 de contraste en su peor punto, en los tres fondos.
- **Paso 3, el cristal**: desenfoque, opacidad y saturación. Está resuelto si el texto del panel tiene al menos 4,5:1 en su peor punto, en los tres fondos.
- **Fondos**: amanecer, atardecer y noche. Cambian la ilustración; el contraste se muestra para los tres.
- **Comparar**: un deslizador descubre la versión del principio sobre la actual.
- Cada paso muestra qué propiedad usa, para qué sirve, la decisión HCI y el CSS resultante con botón para copiarlo.
- **Ver una solución** y **Restablecer** actúan solo sobre el paso visible. **Deshacer** (botón o Ctrl+Z) recupera el estado anterior y no está disponible si no hay cambios.
- Si copiar falla, se avisa y el código queda seleccionado.

## Criterios de aceptación

- [x] **CA1**: Dada la página recién cargada, entonces hay 0 de 3 pasos resueltos.
- [x] **CA2**: Cuando se elige `cover` centrado en 4/5, entonces el paso 1 avisa de que el faro no se ve entero; con enfoque horizontal al 10 %, queda resuelto.
- [x] **CA3**: Cuando se aplica la solución de cada paso, entonces hay 3 de 3 resueltos en las tres proporciones.
- [x] **CA4**: El contraste calculado difiere menos de un 15 % del medido en píxeles de la página real.
- [x] **CA5**: Cuando se pulsa Deshacer o Ctrl+Z tras un cambio, entonces el control recupera su valor anterior.
- [x] **CA6**: Cuando se copia el CSS, entonces el portapapeles contiene los valores de los controles.
- [x] **CA7**: Cuando se mueve el comparador, entonces se ve la versión del principio en esa parte.
- [x] **CA8**: Se pueden resolver los tres pasos solo con el teclado.
- [x] **CA9**: A 320 px no hay scroll horizontal y los textos de la postal no se solapan en ninguna proporción.

## ADRs aplicables

- [0001. Un solo repo público para las demos de HCI](../../docs/adr/0001-un-repo-para-las-demos.md): carpeta propia y rutas relativas.

## Preguntas abiertas

- ¿Es en parejas y hay que poner nombres? → D4 del [roadmap](../../docs/roadmap.md). No bloquea.

## Cambios

- 2026-11-30: versión inicial. El enunciado no está confirmado; se sigue el README del laboratorio de clase.
