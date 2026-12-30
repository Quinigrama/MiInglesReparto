# Mi Inglés de Reparto

Inglés para repartidores: palabras, oído y pronunciación. Web instalable que funciona sin internet: https://quinigrama.github.io/MiInglesReparto/

- `index.html`, `portada.js`, `estilo.css`: portada, medallas y ajustes
- `jardin.html`, `oido.html`, `curso.html` + `tema.css`: Jardín, Oído y Tu voz
- `leccion.html`, `leccion.js`: la lección del día (estilo Assimil) y la segunda ola
- `curso-datos.js`, `curso-mems.js`: las lecciones (se revisan con `node herramientas/revisar-curso.mjs`)
- `curso-retos.js`: el reto de cada día · `ia.js`: Gemini, Claude o DeepSeek (la clave, solo en el navegador)
- `voces.js`: tus grabaciones (primera y última de cada frase) y el ZIP
- `radio.html`, `radio.js`, `radio-datos.js`: Radio Reparto, un programa cada 2 lecciones (`vendor/lame.js`: lamejs, LGPL-3.0)
- `tiempo.js`: cuenta el tiempo de estudio (se ve en Logros)
- `datos.js`: junta el progreso de todas las secciones · `drive.js`: Google Drive · `users.js`: usuarios

El progreso se guarda con los mismos nombres que en Mi Voz (repo GrabadoraVoz), así que en el mismo navegador es el mismo.
Al publicar cambios, subir la versión de `CACHE` en `sw.js`.

© 2026 Roberto · Quinigrama. Todos los derechos reservados (ver LICENSE).
