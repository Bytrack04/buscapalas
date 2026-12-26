# Buscapalas

Web de afiliados de pádel con buscador de palas y sección de ropa, material y accesorios.

- `index.html`: la web (preguntas con pala recomendada, buscador y comparador).
- `productos.html`: ropa, zapatillas, paleteros, pelotas y material de deporte, por categorías, con ficha de cada producto.
- `legal.html`: aviso legal, privacidad y cookies.
- `config.js`: tus correcciones a mano (CORRECCIONES, EXCLUIR, CATEGORIAS_TIENDA) y TIENDAS, la lista de tiendas de Awin en las que estás aprobado: las demás se ignoran. Es el único archivo que tocas.
- Dirección de la web: está solo en `URL_WEB`, en `config.js`. De ahí salen las direcciones para Google, el sitemap, `robots.txt`, la página 404 y los enlaces de WhatsApp. Para pasar a un dominio propio se cambia esa línea, cuando el dominio ya funcione en los ajustes de GitHub Pages.
- `palas.js`: las palas y precios. Lo genera el importador con los feeds de Awin. Las que llevan `"manual":true` son de marcas que no vienen en ningún feed: se añaden a mano y el importador las conserva.
- `opiniones.js`: resumen, escrito a mano, de opiniones publicadas de algunas palas, con lo bueno, lo malo y la fuente.
- `productos.js`: el resto de productos de pádel y deporte. También lo genera el importador.
- `herramientas/importar-feed.js`: lee los feeds de Awin y crea `palas.js` y `productos.js`. Si un feed no trae palas, las que hay se conservan; si una tienda no viene en los feeds, sus productos se conservan.
- `historial.json`: el precio de cada producto de pádel, apuntado cada día por el importador. No lo borres: de ahí sale el precio tachado. Las reglas están en `herramientas/historial.js`.
- `herramientas/pagina-ofertas.js`: crea `ofertas.html` y el bloque de ofertas de la portada. Una pala puesta a mano (`"manual":true`) con `"antes"` solo sale ahí durante 10 días desde `"leido":"AAAA-MM-DD"`, el día en que se miró su precio.
- `contenido/guias/`: un archivo por guía. Si la `fecha` es futura, sale sola ese día. Pueden enseñar palas de `palas.js` con su precio al día (las instrucciones están al principio de `crear-web.js`).
- `herramientas/crear-web.js`: prepara la web (guías, portada y `sitemap.xml`) en `_site`. Con `--todas` incluye las guías programadas.
- `googled9c988d03aa6d5a5.html`: demuestra a Google Search Console que la web es tuya. No lo borres.
- `contenido/categorias-palas.js`: textos y filtros de los listados de palas (principiantes, control, diamante...).
- `herramientas/paginas-palas.js`: crea la página de cada pala y esos listados. Lo usa `crear-web.js`.
- `js/comun.js`: tarjeta de pala, recomendación y palas parecidas; lo comparten la portada y las páginas creadas. `js/equipo.js`: lo mismo para ropa y material.
- `js/medir.js`: marca cada enlace de Awin con la página donde está y el producto, para ver en Awin (Informes > Referencias de clic) qué páginas venden. Las páginas nuevas se marcan solas.
- `css/base.css`: colores, letra, menú, pie, botones y tarjetas de toda la web. `css/guias.css`: guías y páginas de palas.
- `img/`: icono e imagen que sale al compartir la web.
- `.github/workflows/actualizar-palas.yml`: cada día a las 6:00 descarga los feeds y publica la web en GitHub Pages.

Las URLs de los feeds de Awin se guardan en el secreto `AWIN_FEEDS` del repositorio (una por línea). Para añadir una tienda sin volver a pegarlas todas está el secreto `AWIN_FEEDS_2`. Nunca las pongas en un archivo: llevan tu clave de Awin.

Probar en tu ordenador: `node herramientas/importar-feed.js herramientas/feed-ejemplo.csv`
Ver la web entera: `node herramientas/crear-web.js` y abre `_site/index.html` (en `index.html` faltan el menú, el pie y los accesos, que se añaden ahí).
