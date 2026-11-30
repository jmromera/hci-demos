# 0004. Canales sin la API de datos, con tres canales por defecto

- **Estado:** Aceptado
- **Fecha:** 2026-11-30
- **Sustituye a:** [0003](0003-canales-sin-api-de-datos.md)
- **Origen:** D7 del roadmap

## Contexto

- [0003](0003-canales-sin-api-de-datos.md) obliga a que los datos de un canal salgan solo del CSV de Takeout o de lo que escribe el usuario.
- Con esa regla la primera visita muestra la lista vacía: quien abre la demo no puede cambiar de canal sin importar nada.
- El usuario quiere dos o tres canales de tecnología de serie.
- El ID y el nombre de un canal son públicos y estables, y caben en el código.

## Decisión

Mantenemos lo decidido en 0003: no usamos la API de datos ni claves, y pulsar un canal carga su lista de subidas (`UU…`) con la API de iframes. Además, el código incluye tres canales por defecto (Fireship, midudev y Nate Gentile), que se muestran mientras el usuario no haya guardado su propia lista. Ninguno se sintoniza solo.

## Alternativas

- **Lista vacía al empezar** (0003): la demo no enseña su función principal sin un paso previo.
- **Volver a poner los canales por defecto si la lista se vacía**: impide al usuario quitarlos.

## Consecuencias

- **Positivas:** la demo se entiende al abrirla, sin configuración.
- **Negativas / costes:** si uno de esos canales desaparece o cambia de nombre hay que actualizar el código. Se mantienen los límites de 0003: sin avatares, sin miniaturas y sin alta por `@nombre`.
- **Obligaciones:** la página no hace peticiones a la API de datos (`www.googleapis.com/youtube/`). Los datos de un canal salen del CSV, de lo que escribe el usuario o de la lista por defecto. Si el usuario quita un canal por defecto, no vuelve a aparecer.
