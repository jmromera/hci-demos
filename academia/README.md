# TechLab Workshops · Web de reservas accesible

Web responsive (Mobile First) para reservar plaza en talleres tecnológicos: HTML semántico, validación de campos, navegación por teclado y mensajes de feedback.

Demo: https://jmromera.github.io/hci-demos/academia/

## Diseño responsive (Mobile First)

| Ancho | Diseño |
|---|---|
| < 640 px (móvil) | Una columna, menú hamburguesa, tarjetas de taller compactas en lista |
| ≥ 640 px (tablet) | Talleres en 3 columnas con descripción |
| ≥ 960 px (escritorio) | Navegación horizontal y formulario fijo a la derecha |

## Heurísticas de Nielsen aplicadas

| # | Heurística | Cómo se aplica |
|---|---|---|
| 1 | Visibilidad del estado del sistema | Indicador de pasos (Elige → Datos → Confirmación), plazas disponibles, botón "Enviando…" |
| 2 | Relación con el mundo real | Lenguaje cercano, fechas y horarios en formato habitual |
| 3 | Control y libertad del usuario | Botón "Deshacer reserva" y "Hacer otra reserva" tras confirmar |
| 4 | Consistencia y estándares | Mismos colores, botones y patrones en toda la página |
| 5 | Prevención de errores | Validación al salir de cada campo, tipos de campo adecuados, aviso de últimas plazas |
| 6 | Reconocer antes que recordar | El taller elegido en la tarjeta se refleja en el formulario y viceversa |
| 7 | Flexibilidad y eficiencia | Autocompletado del navegador, navegación por teclado, enlace "Saltar al contenido" |
| 8 | Diseño estético y minimalista | Solo la información necesaria para reservar |
| 9 | Reconocer y recuperarse de errores | Mensajes concretos bajo cada campo y resumen de errores con enlaces |
| 10 | Ayuda y documentación | Sección de preguntas frecuentes y textos de ayuda en el formulario |

## Capturas

| Escritorio | Móvil |
|---|---|
| ![Escritorio](capturas/escritorio.png) | ![Móvil](capturas/movil.png) |

| Validación de errores (móvil) | Confirmación (móvil) |
|---|---|
| ![Errores](capturas/movil-errores.png) | ![Confirmación](capturas/movil-confirmacion.png) |

## Minijuego "¿Cuánto sabes de HTML?"

8 preguntas con feedback inmediato y explicación, barra de progreso, contador de aciertos y racha. Al final muestra el nivel (explorador, constructor o experto) y un botón que selecciona automáticamente el taller recomendado en el formulario.

![Juego](capturas/juego.png)

Foto de cabecera: [Unsplash](https://unsplash.com/photos/CXxH2EiX760) (Unsplash License).

## Oferta Black Friday

Franja superior con cuenta atrás hasta el 30/11/2026, etiqueta −40% en cada taller y precio tachado (49 € → 29 €) en tarjetas y resumen de reserva.

## Modo noche

Botón en la cabecera (🌙/☀️). Respeta la preferencia del sistema la primera vez y recuerda la elección del usuario.

![Modo noche](capturas/escritorio-noche.png)
