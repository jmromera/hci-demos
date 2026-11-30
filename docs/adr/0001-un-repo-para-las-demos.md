# 0001. Un solo repo público para las demos de HCI

- **Estado:** Aceptado
- **Fecha:** 2026-11-30
- **Sustituye a:** –
- **Origen:** –

## Contexto

- En la asignatura de HCI se hacen varias páginas para presentar.
- academia y mitv son sitios estáticos sin build, con rutas relativas y un repo cada uno.
- GitHub Pages se activa repo a repo. El repo de academia es privado y su demo da 404.
- Todas las páginas de `jmromera.github.io` comparten origen y, por tanto, `localStorage`.

## Decisión

Reunimos las demos en el repo público `hci-demos`, con una carpeta por demo y una portada, publicado con GitHub Pages desde `main`. academia y mitv se importan con `git subtree` y conservan su historial.

## Alternativas

- **Un repo por demo**: hay que configurar Pages en cada uno y no hay un enlace único.
- **Copiar los ficheros sin historial**: más simple, pero pierde los commits.

## Consecuencias

- **Positivas:** un enlace para todo y una demo nueva es solo una carpeta.
- **Negativas / costes:** el historial de academia pasa a ser público. Hay copias en los repos antiguos, que pueden divergir.
- **Obligaciones:** rutas relativas y claves de `localStorage` con el nombre de la demo como prefijo. Los ADR de cada demo se quedan en su carpeta con su propia numeración; los de `docs/adr/` son los del repo. Los cambios se hacen aquí, no en los repos antiguos. Los proyectos con build o despliegue propio se quedan fuera.
