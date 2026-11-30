# CSS3 en seis ejemplos

Ejercicio de HCI: una página interactiva con seis ejemplos visuales de CSS3. Cada uno muestra el efecto, el código que lo produce y barras para cambiarlo.

Demo: https://jmromera.github.io/hci-demos/css3/

## Heurísticas de Nielsen aplicadas

| # | Heurística | Cómo se aplica |
|---|---|---|
| 1 | Visibilidad del estado del sistema | El inspector da el valor calculado en vivo; el índice marca el ejemplo actual, cada barra enseña su valor y el botón dice si las animaciones están en pausa |
| 2 | Relación con el mundo real | Aspecto de las DevTools del navegador; nombres claros ("Velocidad", "Altura del bote"), con la variable CSS al lado; iconos de sol, luna y pausa |
| 3 | Control y libertad del usuario | Pausar, empezar de nuevo y restablecer; modo día o noche |
| 4 | Consistencia y estándares | Los seis ejemplos tienen la misma estructura: efecto y código |
| 5 | Prevención de errores | Las barras limitan los valores a los que se ven bien y "Restablecer" se desactiva si no hay nada que deshacer |
| 6 | Reconocer antes que recordar | El efecto, sus mandos y su código se ven juntos; el índice está siempre a la vista |
| 7 | Flexibilidad y eficiencia | Ratón, teclado o dedo; índice y enlace para saltar a los ejemplos |
| 8 | Diseño estético y minimalista | Interfaz gris y un solo acento; el color fuerte son los cuatro del modelo de caja |
| 9 | Reconocer y recuperarse de errores | Cualquier cambio se deshace con "Restablecer"; si el sistema pide menos movimiento, se explica por qué todo está en pausa |
| 10 | Ayuda y documentación | Una línea en cada ejemplo y la sección "Cómo se usa esta página" |

## Código

- `style.css`: los efectos. El código que se muestra está literalmente aquí.
- `app.js`: índice, modo noche, pausa y mandos. Las barras solo cambian variables CSS.
- Tests: `node --test "tests/*.test.js"`
- Spec: [specs/css3.md](specs/css3.md)
