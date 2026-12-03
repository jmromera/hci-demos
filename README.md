# HCI demos

Demos web de la asignatura de HCI. Cada carpeta es una página estática independiente, sin build.

Portada: https://jmromera.github.io/hci-demos/

| Demo | Qué es | Ver |
|---|---|---|
| [academia](academia/) | Reserva accesible de talleres tecnológicos | https://jmromera.github.io/hci-demos/academia/ |
| [mitv](mitv/) | Televisión con vídeo de YouTube y controles propios | https://jmromera.github.io/hci-demos/mitv/ |
| [puzzle](puzzle/) | Puzzle de arrastrar y soltar con temporizador | https://jmromera.github.io/hci-demos/puzzle/ |
| [css3](css3/) | Seis ejemplos de CSS3 con su código y mandos para cambiarlos | https://jmromera.github.io/hci-demos/css3/ |
| [web-responsiva](web-responsiva/) | Página responsiva con etiquetas que explican cada concepto en directo | https://jmromera.github.io/hci-demos/web-responsiva/ |

## Añadir una demo

1. Crea una carpeta con su `index.html`, usando rutas relativas.
2. Si guarda datos en el navegador, pon el nombre de la demo como prefijo en las claves (`academia.tema`): todas comparten dominio y `localStorage`.
3. Añádela a la portada ([index.html](index.html)) y a la tabla de arriba.

## Verla en local

```
npx http-server . -p 8080
```
