# Buscapalas

Web de afiliados de pádel con buscador de palas y sección de ropa, material y accesorios.

- `index.html`: la web (buscador, asistente, comparador, guía y ficha de cada pala).
- `productos.html`: ropa, zapatillas, paleteros, pelotas y material de deporte, por categorías, con ficha de cada producto.
- `legal.html`: aviso legal, privacidad y cookies.
- `config.js`: tus correcciones a mano (CORRECCIONES, EXCLUIR, CATEGORIAS_TIENDA) y TIENDAS, la lista de tiendas de Awin en las que estás aprobado: las demás se ignoran. Es el único archivo que tocas.
- `palas.js`: las palas y precios. Lo genera el importador con los feeds de Awin. Las que llevan `"manual":true` son de marcas que la tienda vende pero no manda en el feed: se añaden a mano y el importador las conserva.
- `opiniones.js`: resumen, escrito a mano, de opiniones publicadas de algunas palas, con lo bueno, lo malo y la fuente.
- `productos.js`: el resto de productos de pádel y deporte. También lo genera el importador.
- `herramientas/importar-feed.js`: lee los feeds de Awin y crea `palas.js` y `productos.js`. Si un feed no trae palas, las que hay se conservan; si una tienda no viene en los feeds, sus productos se conservan.
- `contenido/guias/`: un archivo por guía. Si la `fecha` es futura, sale sola ese día. Pueden enseñar palas de `palas.js` con su precio al día (las instrucciones están al principio de `crear-web.js`).
- `herramientas/crear-web.js`: prepara la web (guías, portada y `sitemap.xml`) en `_site`. Con `--todas` incluye las guías programadas.
- `googled9c988d03aa6d5a5.html`: demuestra a Google Search Console que la web es tuya. No lo borres.
- `css/guias.css`: el estilo de las guías.
- `.github/workflows/actualizar-palas.yml`: cada día a las 6:00 descarga los feeds y publica la web en GitHub Pages.

Las URLs de los feeds de Awin se guardan en el secreto `AWIN_FEEDS` del repositorio (una por línea). Nunca las pongas en un archivo: llevan tu clave de Awin.

Probar en tu ordenador: `node herramientas/importar-feed.js herramientas/feed-ejemplo.csv`
