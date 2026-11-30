# 0001. Sin login: los canales y datos del usuario viven en su navegador

- **Estado:** Aceptado
- **Fecha:** 2026-11-26
- **Sustituye a:** –
- **Origen:** D3 del roadmap

## Contexto

- Mi TV es una página estática publicada en GitHub Pages, sin servidor.
- Queremos mostrar al lado de la tele los canales que sigue el usuario y, más adelante, funciones como "Ver más tarde" o notas.
- Leer las suscripciones de la cuenta de YouTube (`subscriptions.list` con `mine=true`) exige OAuth con Google. Eso implica crear y configurar un proyecto de OAuth y que, mientras la app no esté verificada, solo puedan entrar usuarios de prueba.
- El usuario no quiere que haya que iniciar sesión.
- Google Takeout exporta las suscripciones de YouTube como `subscriptions.csv`.

## Decisión

No usamos login. El usuario mete sus canales importando el `subscriptions.csv` de Google Takeout o añadiéndolos a mano (enlace o `@nombre`). Los canales y el resto de datos del usuario se guardan en `localStorage` de su navegador y nunca salen de él.

## Alternativas

- **OAuth con Google y `subscriptions.list`**: sincroniza solo, pero obliga a iniciar sesión, a configurar OAuth y a gestionar la verificación de la app. El usuario lo descartó.
- **Backend propio con base de datos**: permitiría sincronizar entre dispositivos, pero rompe el modelo de página estática y añade coste y mantenimiento.

## Consecuencias

- **Positivas:** sin login, sin servidor y sin datos personales fuera del navegador. Sigue funcionando en GitHub Pages.
- **Negativas / costes:** la lista no se sincroniza con YouTube; un canal nuevo hay que añadirlo a mano o reimportar. Los datos no pasan de un dispositivo a otro y se pierden si se borran los datos del sitio.
- **Obligaciones:** ninguna función puede depender de que el usuario esté identificado. Toda lectura de `localStorage` debe tolerar que esté vacío o bloqueado.
