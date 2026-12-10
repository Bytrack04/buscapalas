# Buscapalas

Web de afiliados de pádel con buscador de palas.

- `index.html`: la web (buscador, asistente, comparador, guía).
- `legal.html`: aviso legal, privacidad y cookies.
- `config.js`: tus correcciones a mano (CORRECCIONES y EXCLUIR). Es el único archivo que tocas.
- `palas.js`: las palas y precios. Lo genera solo el importador cada día: no lo edites.
- `herramientas/importar-feed.js`: lee los feeds de Awin y crea `palas.js`.
- `.github/workflows/actualizar-palas.yml`: cada día a las 6:00 descarga los feeds y publica la web en GitHub Pages.

Las URLs de los feeds de Awin se guardan en el secreto `AWIN_FEEDS` del repositorio (una por línea). Nunca las pongas en un archivo: llevan tu clave de Awin.

Probar en tu ordenador: `node herramientas/importar-feed.js herramientas/feed-ejemplo.csv`
