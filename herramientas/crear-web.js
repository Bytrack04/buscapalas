#!/usr/bin/env node
/* =====================================================================
   BUSCAPALAS · Prepara la web para publicarla
   ---------------------------------------------------------------------
   Copia las páginas a una carpeta (por defecto _site) y añade:
   - guias/: una página por cada archivo de contenido/guias, más el índice.
     Una guía con fecha futura no sale hasta que llega ese día.
   - palas/: una página por pala y los listados de contenido/categorias-palas.js.
   - equipo/: zapatillas, paleteros y ropa de pádel, con lo que haya en productos.js.
   - ofertas.html: lo que ha bajado de precio de verdad (pagina-ofertas.js).
   - El menú, el pie, los accesos y las últimas guías en la portada.
   - sitemap.xml y robots.txt, para que Google encuentre todas las páginas, y 404.html.
   La dirección de la web sale solo de URL_WEB (config.js); en index.html y
   productos.html se escribe {{URL_WEB}}.

   Uso: node herramientas/crear-web.js [carpeta] [--todas]
   Con --todas salen también las guías programadas (para revisarlas).

   Cada guía empieza con líneas "clave: valor" (titulo, seo, descripcion,
   resumen, fecha, fuentes y, si quieres, actualizada, destacada: si,
   fijada: AAAA-MM-DD, que la deja la primera hasta ese día, e imagen: la de
   img/ que sale al compartirla), una línea "---" y el texto en HTML.
   Dentro del texto puedes usar:
     {{dibujo:formas}}               dibujos de DIBUJOS, más abajo
     {{tienda:zapatillas|Texto}}     botón de afiliado; el nombre es el final
                                     de la url en CATEGORIAS_TIENDA (config.js)
     {{palas:id-1,id-2}}             fichas de esas palas, con foto, precio y botón
     {{palas:max=60;nivel=iniciacion;limite=6}}
                                     lo mismo, pero las busca: max y min (precio),
                                     nivel, forma, tacto, limite
     {{comparar:id-1,id-2,id-3}}     tabla comparativa
     {{hasta:20|id-1,id-2}}          palas y ropa o material (productos.js) que
                                     cuestan 20 € o menos en este momento
     {{si:id-1,id-2}}frase{{/si}}    la frase sale solo si siguen todas a la
                                     venta: para lo que habla de una en concreto
     id-1/id-2                       en cualquier lista: si falta la primera, sale
                                     la siguiente
     {{whatsapp:Texto}}              botón para mandar la guía por WhatsApp
   Los precios salen de palas.js y productos.js cada vez que se publica. Una pala que ya no
   está a la venta desaparece sola, así que no escribas precios en el texto.
   ===================================================================== */
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAIZ = path.join(__dirname, "..");
const args = process.argv.slice(2), todas = args.includes("--todas");
const SALIDA = path.resolve(args.find(a => !a.startsWith("--")) || path.join(RAIZ, "_site"));
const leer = f => fs.readFileSync(path.join(RAIZ, f), "utf8");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const ctx = { window: {} };
vm.runInNewContext(leer("config.js"), ctx);
const CONFIG = ctx.window.CONFIG, URL_WEB = CONFIG.URL_WEB.replace(/\/*$/, "/");
const hoy = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Madrid" }).format(new Date()); // AAAA-MM-DD
const fechaLarga = f => new Date(f + "T12:00:00Z").toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Madrid" });

/* ---------- Dibujos ---------- */
const pala = (d, cy, r) => `<svg viewBox="0 0 100 160" aria-hidden="true"><path d="${d}" fill="#0b1626" stroke="#fff" stroke-width="3"/><circle cx="50" cy="${cy}" r="${r}" fill="#d9f24a"/><path d="M42 124h16M42 132h16M42 140h16" stroke="#fff" stroke-width="2"/></svg>`;
const fig = (alt, partes) => `<figure role="group" aria-label="${alt}"><div>${partes.map(([svg, t, s]) => `<div>${svg}<strong>${t}</strong><span>${s}</span></div>`).join("")}</div></figure>`;
const suela = (id, dibujo) => `<svg viewBox="0 0 80 170" aria-hidden="true"><defs><clipPath id="${id}"><path d="M40 4C62 4 72 26 70 52C68 76 60 88 61 112C62 140 58 166 38 166C18 166 17 140 18 114C19 92 8 78 9 50C10 24 20 4 40 4Z"/></clipPath></defs><g clip-path="url(#${id})"><rect width="80" height="170" fill="#0b1626"/>${dibujo}</g><path d="M40 4C62 4 72 26 70 52C68 76 60 88 61 112C62 140 58 166 38 166C18 166 17 140 18 114C19 92 8 78 9 50C10 24 20 4 40 4Z" fill="none" stroke="#fff" stroke-width="3"/></svg>`;
const rango = (a, b, p) => Array.from({ length: Math.floor((b - a) / p) + 1 }, (_, i) => a + i * p);
const espiga = `<g fill="none" stroke="#d9f24a" stroke-width="4">${rango(-6, 176, 11).map(y => `<path d="M0 ${y}l10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8"/>`).join("")}</g>`;
const tacos = `<g fill="#d9f24a">${rango(8, 168, 10).map((y, i) => rango(i % 2 ? 9 : 4, 78, 10).map(x => `<circle cx="${x}" cy="${y}" r="3"/>`).join("")).join("")}</g>`;
const DIBUJOS = {
  formas: () => fig("Las tres formas de pala. En amarillo, el punto dulce.", [
    [pala("M50 8C79 8 94 30 94 56C94 82 74 99 59 106L58 152H42L41 106C26 99 6 82 6 56C6 30 21 8 50 8Z", 56, 25), "Redonda", "Punto dulce grande y centrado"],
    [pala("M50 5C73 5 92 18 93 44C94 72 72 96 59 106L58 152H42L41 106C28 96 6 72 7 44C8 18 27 5 50 5Z", 47, 20), "Lágrima", "Algo más arriba"],
    [pala("M50 4C60 4 88 16 94 38C98 58 76 92 59 106L58 152H42L41 106C24 92 2 58 6 38C12 16 40 4 50 4Z", 36, 15), "Diamante", "Pequeño y cerca de la punta"]]),
  suelas: () => fig("Los tres tipos de suela", [
    [suela("s1", espiga), "Espiga", "Bastante arena"],
    [suela("s2", tacos), "Omni", "Poca arena o moqueta"],
    [suela("s3", `${tacos}<svg x="42" width="38" height="170" viewBox="42 0 38 170"><rect x="42" width="38" height="170" fill="#0b1626"/>${espiga}</svg>`), "Mixta", "Un poco de todo"]]),
  grip: () => `<figure><svg viewBox="0 0 340 130" role="img" aria-label="Capas del mango: mango, grip encima y overgrip por fuera" style="width:100%;height:auto"><rect x="10" y="45" width="320" height="40" fill="#0b1626" stroke="#fff" stroke-width="2"/><rect x="110" y="36" width="220" height="58" rx="4" fill="#8fb4e6"/><rect x="220" y="30" width="110" height="70" rx="4" fill="#d9f24a"/><g stroke="#1b5fc1" stroke-width="2"><path d="M140 36l-12 58M170 36l-12 58M200 36l-12 58"/></g><g stroke="#8a9c22" stroke-width="2"><path d="M245 30l-14 70M270 30l-14 70M295 30l-14 70M320 30l-14 70"/></g><g fill="#fff" font-family="Barlow,sans-serif" font-weight="600" font-size="14" text-anchor="middle"><text x="60" y="122">Mango</text><text x="165" y="122">Grip</text><text x="275" y="122">Overgrip</text></g></svg></figure>`,
  bote: () => `<figure><svg viewBox="0 0 340 190" role="img" aria-label="Una pelota soltada desde 2,54 metros debe rebotar entre 135 y 145 centímetros" style="width:100%;height:auto"><path d="M10 170h320" stroke="#fff" stroke-width="3"/><circle cx="90" cy="24" r="10" fill="#d9f24a"/><path d="M90 40v120" stroke="#fff" stroke-width="2" stroke-dasharray="5 5"/><path d="M96 158C120 100 140 90 165 90" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 5"/><rect x="150" y="85" width="60" height="7" fill="#d9f24a" opacity=".45"/><circle cx="178" cy="88" r="10" fill="#d9f24a"/><g fill="#fff" font-family="Barlow,sans-serif" font-weight="600" font-size="14"><text x="78" y="100" text-anchor="end">2,54 m</text><text x="218" y="86">Rebote correcto:</text><text x="218" y="104">135 a 145 cm</text></g></svg></figure>`
};

/* ---------- Palas ---------- */
for (const f of ["palas.js", "opiniones.js", "productos.js", "js/comun.js", "js/equipo.js", "js/medir.js"]) vm.runInNewContext(leer(f), ctx);
const { BP, EQUIPO, MEDIR, OPINIONES } = ctx.window;
const PALAS = ctx.window.PALAS.filter(p => (p.ofertas[0] || {}).enlace), FECHA_PALAS = ctx.window.PALAS_ACTUALIZADO;
const ETIQUETA = { redonda: "Redonda", lagrima: "Lágrima o híbrida", diamante: "Diamante", blando: "Blanda", medio: "Media", duro: "Dura" };
const euros = BP.eur;
const peso = p => BP.gramos(p).replace("–", " a ");
// Los productos entran y salen cada día: "id-1/id-2" coge el primero que siga a la venta y no esté ya en la lista
function buscar(ids, donde, guia) {
  const lista = [];
  for (const grupo of ids.split(",").map(g => g.trim())) {
    const p = grupo.split("/").map(id => donde.find(p => p.id === id.trim())).find(p => p && !lista.includes(p));
    if (p) lista.push(p); else console.warn(`AVISO ${guia}: ya no está ${grupo}`);
  }
  return lista;
}
const porId = (ids, guia) => buscar(ids, PALAS, guia);
function elegir(q, guia) {
  if (!q.includes("=")) return porId(q, guia);
  const f = Object.fromEntries(q.split(";").map(x => x.split("=").map(y => y.trim())));
  for (const k in f) if (!["max", "min", "nivel", "forma", "tacto", "limite"].includes(k)) throw new Error(`${guia}: filtro desconocido ${k}`);
  return PALAS.filter(p => p.precio <= (+f.max || Infinity) && p.precio >= (+f.min || 0) && (!f.nivel || p.nivel.includes(f.nivel)) && (!f.forma || p.forma === f.forma) && (!f.tacto || p.tacto === f.tacto))
    .sort((a, b) => a.precio - b.precio).slice(0, +f.limite || 8);
}
const comprar = p => BP.boton(p, p.ofertas[0], "Ver en tienda");
const notaPrecios = `<p class="precios">Precios del ${esc(FECHA_PALAS)}; manda el que marque la tienda. Enlaces de afiliado.</p>`;
const fichaPala = p => `<li><span class="pic">${BP.foto(p)}</span><div><h3><a href="../palas/${esc(p.id)}.html">${esc(BP.nombre(p))}</a></h3><p>${[ETIQUETA[p.forma], p.tacto && "Goma " + ETIQUETA[p.tacto].toLowerCase(), peso(p), p.cara].filter(Boolean).map(esc).join(" · ")}</p><div class="compra"><strong>${euros(p.precio)}</strong>${comprar(p)}</div></div></li>`;
function fichas(lista) {
  if (!lista.length) return `<p class="aviso">Ahora mismo no tenemos ninguna pala así con precio. Mira todas en el <a href="../index.html#buscador">buscador</a>.</p>`;
  return `<ul class="palas">${lista.map(fichaPala).join("")}</ul>${notaPrecios}`;
}
const PARA = { mujer: "Mujer", hombre: "Hombre", ninos: "Niños" };
const PRODUCTOS = EQUIPO.preparar(ctx.window.PRODUCTOS);
function regalos(max, ids, guia) {
  const lista = buscar(ids, [...PALAS, ...PRODUCTOS].filter(p => p.precio <= max), guia).sort((a, b) => a.precio - b.precio);
  if (!lista.length) return `<p class="aviso">Ahora mismo no nos queda nada por este precio. Mira todo en <a href="../productos.html">ropa y material</a>.</p>`;
  const deProducto = p => `<li><span class="pic">${p.imagen ? `<img src="${esc(p.imagen)}" alt="" width="200" height="200" loading="lazy">` : ""}</span><div><h3>${esc(p.titulo)}</h3><p>${[p.marca, PARA[p.para]].filter(Boolean).map(esc).join(" · ")}</p><div class="compra"><strong>${p.desde ? "<small>desde </small>" : ""}${euros(p.precio)}</strong><a class="btn go" href="${esc(p.enlace)}" data-producto="${esc(p.id)}" target="_blank" rel="sponsored noopener" aria-label="Ver ${esc(p.nombre)} en ${esc(p.tienda)}">Ver en tienda</a></div></div></li>`;
  return `<ul class="palas">${lista.map(p => p.ofertas ? fichaPala(p) : deProducto(p)).join("")}</ul>${notaPrecios}`;
}
function comparativa(lista) {
  if (lista.length < 2) return fichas(lista);
  const filas = [["Forma", p => ETIQUETA[p.forma]], ["Goma", p => [ETIQUETA[p.tacto], p.nucleo && `(${p.nucleo})`].filter(Boolean).join(" ")], ["Cara", p => p.cara], ["Peso", peso], ["Precio", p => euros(p.precio)]]
    .filter(([, f]) => lista.some(f));
  return `<div class="scroll"><table class="comparar"><thead><tr><th></th>${lista.map(p => `<th><a href="../palas/${esc(p.id)}.html">${esc(p.modelo)}</a></th>`).join("")}</tr></thead><tbody>${filas.map(([n, f]) => `<tr><th>${n}</th>${lista.map(p => `<td>${esc(f(p) || "No lo indica")}</td>`).join("")}</tr>`).join("")}<tr><th></th>${lista.map(p => `<td>${comprar(p)}</td>`).join("")}</tr></tbody></table></div>${notaPrecios}`;
}

/* ---------- Leer guías ---------- */
function boton(clave, texto) {
  const T = CONFIG.CATEGORIAS_TIENDA, c = T.categorias.find(c => c.url.replace(/\/$/, "").endsWith("/" + clave));
  if (!c) throw new Error("No existe la categoría " + clave + " en config.js");
  const url = `https://www.awin1.com/cread.php?awinmid=${T.awinmid}&awinaffid=${T.awinaffid}&ued=${encodeURIComponent(c.url)}`;
  return `<div class="tienda"><a class="btn" href="${esc(url)}" data-producto="seccion ${esc(clave)}" target="_blank" rel="sponsored noopener">${esc(texto)}</a><small>En ${esc(T.tienda)}. Enlace de afiliado.</small></div>`;
}
const DIR = path.join(RAIZ, "contenido", "guias");
const guias = fs.readdirSync(DIR).filter(f => f.endsWith(".html")).map(f => {
  const texto = fs.readFileSync(path.join(DIR, f), "utf8").replace(/\r/g, ""), corte = texto.indexOf("\n---\n");
  const g = { archivo: f };
  for (const l of texto.slice(0, corte).split("\n")) { const i = l.indexOf(":"); g[l.slice(0, i).trim()] = l.slice(i + 1).trim(); }
  for (const k of ["titulo", "seo", "descripcion", "resumen", "fecha", "fuentes"]) if (corte < 0 || !g[k]) throw new Error(f + ": falta " + k);
  if (!/^\d{4}-\d\d-\d\d$/.test(g.fecha)) throw new Error(f + ": la fecha debe ser AAAA-MM-DD");
  g.cambio = g.actualizada || g.fecha;
  g.cuerpo = texto.slice(corte + 5).trim();
  return g;
}).filter(g => todas || g.fecha <= hoy).sort((a, b) => (b.fijada >= hoy) - (a.fijada >= hoy) || b.fecha.localeCompare(a.fecha) || !!b.destacada - !!a.destacada || a.archivo.localeCompare(b.archivo));
const publicadas = new Set(guias.map(g => g.archivo));

/* ---------- Páginas ---------- */
const FUENTES = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,700;0,800;1,800&family=Barlow:wght@400;500;600&display=swap" rel="stylesheet">`;
const CATEGORIAS = require("../contenido/categorias-palas.js").filter(c => PALAS.some(c.filtro));
const EQUIPO_PAGINAS = [
  { archivo: "zapatillas-de-padel", corto: "Zapatillas de pádel", h1: "Zapatillas de pádel", seo: "Zapatillas de pádel de hombre, mujer y niño: precios", descripcion: "Zapatillas de pádel con precio, de la más barata a la más cara, para hombre, mujer y niño. Con la guía para elegir la suela según tu pista.", intro: "De la más barata a la más cara. Antes de elegir mira la suela: tiene que ir con la pista en la que juegas.", cats: ["zapatillas"], guia: "suela-zapatillas-padel.html" },
  { archivo: "paleteros-y-mochilas-de-padel", corto: "Paleteros y mochilas", h1: "Paleteros, mochilas y bolsas de pádel", seo: "Paleteros de pádel, mochilas y bolsas para palas: precios", descripcion: "Compara paleteros, mochilas y bolsas de pádel de adidas, Head, StarVie, Babolat y más marcas: precio, bolsillo térmico y hueco para zapatillas.", intro: "De más barato a más caro, y con lo que trae cada uno: bolsillo térmico, hueco para zapatillas o sitio para el portátil.", apartados: require("../contenido/paleteros.js"), cats: ["paleteros", "mochilas"], guia: "paletero-o-mochila-de-padel.html", antes: "¿No sabes cuál te conviene?" },
  { archivo: "ropa-de-padel", corto: "Ropa de pádel", h1: "Ropa de pádel", seo: "Ropa de pádel de hombre y mujer: camisetas, faldas y pantalones", descripcion: "Camisetas, faldas, pantalones y sudaderas de pádel para hombre, mujer y niño, con precio y de más barato a más caro.", intro: "Camisetas, faldas, pantalones y sudaderas, de menos a más precio. La mayoría sirve igual para tenis.", cats: ["camisetas", "faldas", "pantalones", "sudaderas"], guia: "que-necesitas-para-empezar-padel.html" }
].map(e => ({ ...e, lista: EQUIPO.preparar(ctx.window.PRODUCTOS).filter(p => e.cats.includes(p.cat) && /padel/.test(EQUIPO.plano(p.nombre))).sort((a, b) => a.precio - b.precio) })).filter(e => e.lista.length);
const enlaces = l => `<ul>${l.map(([u, t]) => `<li><a href="${u}">${esc(t)}</a></li>`).join("")}</ul>`;
const menu = (base, actual) => `<nav class="menu"><div class="wrap">
  <a class="logo" href="${base}index.html"><i></i>Buscapalas</a>
  <ul>${[["palas", "index.html#buscador", "Palas"], ["guias", "guias/index.html", "Guías"], ["equipo", "productos.html", "Ropa y material"], ["ofertas", "ofertas.html", "Ofertas"]].map(([k, u, t]) => `<li><a href="${base}${u}"${k === actual ? ' aria-current="true"' : ""}>${t}</a></li>`).join("")}</ul>
</div></nav>`;
const pie = base => `<footer class="pie"><div class="wrap">
  <nav aria-label="Secciones"><div><h2>Por nivel y juego</h2>${enlaces(CATEGORIAS.slice(0, 5).map(c => [`${base}palas/${c.archivo}.html`, c.h1.replace("Palas de pádel", "Palas")]))}</div>
  <div><h2>Por forma</h2>${enlaces(CATEGORIAS.slice(5).map(c => [`${base}palas/${c.archivo}.html`, c.h1.replace("Palas de pádel", "Palas")]))}</div>
  <div><h2>Equipo</h2>${enlaces([...EQUIPO_PAGINAS.map(e => [`${base}equipo/${e.archivo}.html`, e.corto]), [`${base}productos.html`, "Todo el material"], [`${base}ofertas.html`, "Ofertas de pádel"]])}</div>
  <div><h2>Buscapalas</h2>${enlaces([[`${base}index.html#quiz`, "¿Qué pala me va?"], [`${base}guias/index.html`, "Guías de pádel"], [`${base}legal.html`, "Aviso legal, privacidad y cookies"]])}</div></nav>
  <p>Algunos enlaces de esta web son enlaces de afiliado: si compras a través de ellos, la tienda nos paga una pequeña comisión sin que a ti te cueste más. Así mantenemos el buscador gratis.</p>
  <p>Precios y características orientativos; el precio final es el que marque la tienda.</p>
</div></footer>`;
// cabecera: franja azul con el título. Sin ella, la página pone el suyo dentro de cuerpo.
const pagina = ({ titulo, descripcion, ruta, canonica, noindex, tipo, datos, imagen, imagenGrande, menu: actual = "guias", cabecera, cuerpo, base = "../" }) => `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descripcion)}">
${noindex ? '<meta name="robots" content="noindex,follow">' : `<link rel="canonical" href="${URL_WEB}${canonica || ruta}">`}
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:type" content="${tipo}">
<meta property="og:url" content="${URL_WEB}${ruta}">
<meta property="og:image" content="${esc(imagen || URL_WEB + "img/compartir.png")}">
<meta property="og:locale" content="es_ES">
<meta name="twitter:card" content="${imagen && !imagenGrande ? "summary" : "summary_large_image"}">
<link rel="icon" href="${base}img/icono.svg" type="image/svg+xml">
${FUENTES}
<link rel="stylesheet" href="${base}css/base.css">
<link rel="stylesheet" href="${base}css/guias.css">
${datos ? `<script type="application/ld+json">${JSON.stringify(datos).replace(/</g, "\\u003c")}</script>` : ""}
</head>
<body>
${menu(base, actual)}
${cabecera ? `<header class="cab"><div class="wrap">${cabecera}</div></header>` : ""}
<main>
${cuerpo}
</main>
${pie(base)}
<script src="${base}js/medir.js"></script>
<script src="${base}js/comun.js"></script>
</body>
</html>
`;
const tarjeta = (g, h, base) => `<a href="${base}${g.archivo}"><${h}>${esc(g.titulo)}</${h}><p>${esc(g.resumen)}</p></a>`;

function paginaGuia(g) {
  const cuerpo = g.cuerpo
    .replace(/\{\{si:([^}]+)\}\}([\s\S]*?)\{\{\/si\}\}/g, (_, ids, t) => ids.split(",").every(id => [...PALAS, ...PRODUCTOS].some(p => p.id === id.trim())) ? t : "")
    .replace(/<ul>\s*<\/ul>/g, "")
    .replace(/\{\{dibujo:(\w+)\}\}/g, (_, d) => { if (!DIBUJOS[d]) throw new Error(g.archivo + ": no existe el dibujo " + d); return DIBUJOS[d](); })
    .replace(/\{\{tienda:([\w-]+)\|([^}]+)\}\}/g, (_, c, t) => boton(c, t))
    .replace(/\{\{palas:([^}]+)\}\}/g, (_, q) => fichas(elegir(q, g.archivo)))
    .replace(/\{\{comparar:([^}]+)\}\}/g, (_, q) => comparativa(porId(q, g.archivo)))
    .replace(/\{\{hasta:(\d+)\|([^}]+)\}\}/g, (_, max, ids) => regalos(+max, ids, g.archivo))
    .replace(/\{\{whatsapp:([^}]+)\}\}/g, (_, t) => `<p><a class="btn" href="https://wa.me/?text=${encodeURIComponent(`${g.titulo}: ${URL_WEB}guias/${g.archivo}`)}" target="_blank" rel="noopener">${esc(t)}</a></p>`)
    // Un enlace a una guía que todavía no ha salido se queda en texto normal
    .replace(/<a href="([\w-]+\.html)">([\s\S]*?)<\/a>/g, (todo, f, t) => publicadas.has(f) ? todo : t);
  const fuentes = g.fuentes.split(" ; ").map(s => s.split(" | ")).map(([n, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join("");
  const quien = { "@type": "Organization", name: "Buscapalas", url: URL_WEB };
  return pagina({
    titulo: g.seo, descripcion: g.descripcion, ruta: "guias/" + g.archivo, tipo: "article", imagen: g.imagen && URL_WEB + "img/" + g.imagen, imagenGrande: true,
    datos: { "@context": "https://schema.org", "@type": "Article", headline: g.titulo, description: g.descripcion, inLanguage: "es", datePublished: g.fecha, dateModified: g.cambio, mainEntityOfPage: URL_WEB + "guias/" + g.archivo, author: quien, publisher: quien },
    cabecera: `<h1>${esc(g.titulo)}</h1><p>${g.actualizada ? "Actualizada" : "Publicada"} el <time datetime="${g.cambio}">${fechaLarga(g.cambio)}</time>${/\{\{(tienda|palas|comparar|hasta):/.test(g.cuerpo) ? ". Contiene enlaces de afiliado." : ""}</p>`,
    cuerpo: `<div class="wrap"><article class="texto">\n${cuerpo}\n</article>\n<section class="fin"><h2>De dónde sale esta información</h2><ul>${fuentes}</ul><p>Preparamos las guías con ayuda de inteligencia artificial a partir de estas fuentes. No hemos probado en pista los productos que se mencionan. ¿Ves un error? Escríbenos desde el <a href="../legal.html">aviso legal</a>.</p></section></div>`
  });
}

/* ---------- Escribir ---------- */
// Cada página .html sale con sus enlaces de Awin marcados con el nombre de la página (js/medir.js)
const esListado = f => f.startsWith("palas/") && !PALAS.some(p => f === `palas/${p.id}.html`);
const escribir = (f, t) => { if (f.endsWith(".html")) t = MEDIR.marcarHtml(t, MEDIR.pagina(f, esListado(f))); const d = path.join(SALIDA, f); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.writeFileSync(d, t); };
const tarjetaEquipo = p => `<article class="card"><div class="pic">${p.rebaja ? `<span class="tag off">-${Math.round(p.rebaja * 100)} %</span>` : ""}${p.imagen ? `<img src="${esc(p.imagen)}" alt="${esc(p.nombre)}" width="200" height="200" loading="lazy">` : "Sin foto"}</div><div class="brand">${esc(p.marca)}</div><h3>${esc(p.titulo)}</h3><p class="datos">${[PARA[p.para], ...(p.rasgos || []), p.colores > 1 && p.colores + " colores"].filter(Boolean).join(" · ")}</p><div class="foot"><span class="price">${p.desde ? "<small>desde </small>" : ""}${euros(p.precio)}${p.rebaja ? ` <s>${euros(p.antes)}</s>` : ""}</span><a class="btn go" href="${esc(p.enlace)}" data-producto="${esc(p.id)}" target="_blank" rel="sponsored noopener" aria-label="Ver ${esc(p.nombre)} en ${esc(p.tienda)}">Ver en ${esc(p.tienda.replace(/ ES$/, ""))}</a></div></article>`;
const PRECIOS_NOTA = '<p class="precios">El precio final es el que marque la tienda. Enlaces de afiliado.</p>';
const palas = require("./paginas-palas.js")({ BP, PALAS, OPINIONES, FECHA: FECHA_PALAS, URL_WEB, guias, pagina });
const historial = fs.existsSync(path.join(RAIZ, "historial.json")) ? JSON.parse(leer("historial.json")) : {};
const ofertas = require("./pagina-ofertas.js")({ BP, PALAS, FECHA: FECHA_PALAS, URL_WEB, hoy, fechaLarga, pagina, tarjetaEquipo, cats: palas.cats, equipo: EQUIPO_PAGINAS,
  MATERIAL: EQUIPO.preparar(ctx.window.PRODUCTOS).filter(p => /padel/.test(EQUIPO.plano(p.nombre))),
  inicio: Object.values(historial).reduce((m, h) => !m || h[0][0] < m ? h[0][0] : m, "") });
const atajos = palas.cats.map(c => `<a href="palas/${c.archivo}.html">${BP.dibujo(c.forma, "currentColor")}<span><strong>${esc(c.corto)}</strong>${c.palas.length === 1 ? "1 pala" : c.palas.length + " palas"} desde ${euros(c.palas[0].precio)}</span></a>`).join("\n    ");
for (const f of ["legal.html", "config.js", "palas.js", "opiniones.js", "productos.js", "css/base.css", "css/guias.css", "js/comun.js", "js/equipo.js", "js/medir.js", "img/icono.svg"]) escribir(f, leer(f));
for (const f of fs.readdirSync(path.join(RAIZ, "img")).filter(f => f.endsWith(".png"))) fs.copyFileSync(path.join(RAIZ, "img", f), path.join(SALIDA, "img", f));
// index.html y productos.html llevan marcas <!-- NOMBRE --> donde va lo que se genera
function rellenar(archivo, marcas) {
  let t = leer(archivo);
  for (const [m, v] of Object.entries(marcas)) { if (!t.includes(`<!-- ${m} -->`)) throw new Error(`${archivo} ha perdido la marca <!-- ${m} -->`); t = t.replace(`<!-- ${m} -->`, () => v); }
  escribir(archivo, t.replaceAll("{{URL_WEB}}", URL_WEB));
}
rellenar("index.html", { MENU: menu("", "palas"), PIE: pie(""), ATAJOS: atajos, OFERTAS: ofertas.portada, GUIAS: guias.slice(0, 4).map(g => tarjeta(g, "h3", "guias/")).join("\n    ") });
rellenar("productos.html", { MENU: menu("", "equipo"), PIE: pie("") });
for (const [f, t] of palas.paginas) escribir(f, t);
escribir("ofertas.html", ofertas.html);
// Página de equipo con apartados propios (contenido/paleteros.js): índice, lo más barato de cada cosa, listas y marcas
function conApartados({ lista, antes, apartados: { RASGOS, GRUPOS, NECESIDADES, CONSEJOS, esAccesorio } }, guia) {
  const todos = lista.map(p => ({ ...p, rasgos: RASGOS.filter(([, re]) => !esAccesorio(p) && re.test(p.desc || "")).map(([t]) => t) }));
  const grupos = GRUPOS.map(g => ({ ...g, lista: todos.filter(g.filtro) })).filter(g => g.lista.length);
  const baratos = NECESIDADES.map(([t, id, f]) => [t, ((grupos.find(g => g.id === id) || { lista: [] }).lista).find(f)]).filter(([, p]) => p);
  const marcas = Object.entries(todos.filter(p => !esAccesorio(p)).reduce((m, p) => { (m[p.marca] = m[p.marca] || []).push(p); return m; }, {})).sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], "es"));
  const cuantos = l => l.length || "–";
  return `<nav class="atajos" aria-label="Apartados">${grupos.map(g => `<a href="#${g.id}">${esc(g.corto)} (${g.lista.length})</a>`).join("")}</nav>
${guia ? `<p class="duda">${esc(antes)} Lee <a href="../guias/${guia.archivo}">${esc(guia.titulo.toLowerCase())}</a>.</p>` : ""}
<section><h2>Lo más barato según lo que necesitas</h2><table class="estrecha"><thead><tr><th>Buscas</th><th>El más barato</th><th>Precio</th></tr></thead><tbody>${baratos.map(([t, p]) => `<tr><td>${esc(t)}</td><td><a href="${esc(p.enlace)}" data-producto="${esc(p.id)}" target="_blank" rel="sponsored noopener">${p.titulo.includes(p.marca) ? "" : esc(p.marca) + " "}${esc(p.titulo)}</a></td><td><strong>${euros(p.precio)}</strong></td></tr>`).join("")}</tbody></table>
<p class="precios">Según la descripción de cada tienda. Precios del ${esc(FECHA_PALAS)}. Enlaces de afiliado.</p></section>
${grupos.map(g => `<section id="${g.id}"><h2>${esc(g.h2)}</h2><p>${esc(g.intro)} ${g.lista.length === 1 ? "1 modelo" : g.lista.length + " modelos"}, desde ${euros(g.lista[0].precio)}.</p><div class="grid">${g.lista.map(tarjetaEquipo).join("\n")}</div></section>`).join("\n")}
${PRECIOS_NOTA}
<section><h2>Por marca</h2><table class="estrecha"><thead><tr><th>Marca</th><th>Paleteros</th><th>Mochilas y bolsas</th><th>Desde</th></tr></thead><tbody>${marcas.map(([m, l]) => `<tr><td>${esc(m)}</td><td>${cuantos(l.filter(p => p.cat === "paleteros"))}</td><td>${cuantos(l.filter(p => p.cat !== "paleteros"))}</td><td>${euros(l[0].precio)}</td></tr>`).join("")}</tbody></table></section>
<section class="consejos">${CONSEJOS.map(([t, x]) => `<div><h2>${esc(t)}</h2><p>${esc(x)}</p></div>`).join("")}</section>`;
}
for (const e of EQUIPO_PAGINAS) {
  const g = guias.find(g => g.archivo === e.guia);
  escribir(`equipo/${e.archivo}.html`, pagina({
    titulo: e.seo, descripcion: e.descripcion, ruta: `equipo/${e.archivo}.html`, tipo: "website", menu: "equipo",
    datos: { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Ropa y material", URL_WEB + "productos.html"], [e.h1]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, ...(item ? { item } : {}) })) },
    cabecera: `<p class="miga"><a href="../productos.html">Ropa y material</a> ›</p><h1>${esc(e.h1)}</h1><p>${esc(e.intro)}</p>`,
    cuerpo: `<div class="wrap lista">${e.apartados ? conApartados(e, g) : `<div class="grid">${e.lista.map(tarjetaEquipo).join("\n")}</div>${PRECIOS_NOTA}`}
<section><h2>Sigue mirando</h2><div class="atajos">${EQUIPO_PAGINAS.filter(o => o !== e).map(o => `<a href="${o.archivo}.html">${esc(o.corto)}</a>`).join("")}<a href="../productos.html">Todo el material</a><a href="../index.html#quiz">¿Qué pala me va?</a></div></section>
${g ? `<section><h2>Antes de comprar</h2><div class="guias">${tarjeta(g, "h3", "../guias/")}</div></section>` : ""}</div>`
  }));
}
// GitHub enseña esta página cuando un enlace ya no existe, por ejemplo una pala que se ha agotado
escribir("404.html", pagina({ titulo: "Esta página ya no está · Buscapalas", descripcion: "Busca otra pala de pádel.", ruta: "404.html", noindex: true, tipo: "website", menu: "palas", base: URL_WEB,
  cabecera: "<h1>Esta página ya no está</h1><p>Puede que la pala se haya agotado. Mira otras parecidas.</p>",
  cuerpo: `<div class="wrap"><div class="atajos">${palas.cats.map(c => `<a href="${URL_WEB}palas/${c.archivo}.html">${esc(c.corto)}</a>`).join("")}<a href="${URL_WEB}index.html#buscador">Buscador de palas</a></div></div>` }));
// Archivo con el que Google Search Console comprueba que la web es tuya: no se puede borrar
for (const f of fs.readdirSync(RAIZ).filter(f => /^google[0-9a-f]+\.html$/.test(f))) fs.copyFileSync(path.join(RAIZ, f), path.join(SALIDA, f));
for (const g of guias) escribir("guias/" + g.archivo, paginaGuia(g));
escribir("guias/index.html", pagina({
  titulo: "Guías de pádel: palas, zapatillas y material · Buscapalas",
  descripcion: "Guías claras para elegir pala, zapatillas, grips y pelotas de pádel, con las fuentes a la vista.",
  ruta: "guias/", tipo: "website",
  cabecera: "<h1>Guías de pádel</h1><p>Respuestas cortas para elegir y cuidar tu material.</p>",
  cuerpo: `<div class="wrap"><div class="guias">${guias.map(g => tarjeta(g, "h2", "")).join("\n")}</div></div>`
}));
const ultima = guias.reduce((m, g) => g.cambio > m ? g.cambio : m, "");
const urls = [["", ""], ["productos.html", ""], ["ofertas.html", hoy], ["guias/", ultima], ...guias.map(g => ["guias/" + g.archivo, g.cambio]), ...palas.indexadas.map(r => [r, palas.cats.some(c => c.apartados && r === `palas/${c.archivo}.html`) ? hoy : ""]), ...EQUIPO_PAGINAS.map(e => [`equipo/${e.archivo}.html`, hoy])];
escribir("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, f]) => `  <url><loc>${URL_WEB}${u}</loc>${f ? `<lastmod>${f}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>\n`);
// Google solo lee robots.txt en la raíz de un dominio: dentro de /buscapalas/ no hace nada, con dominio propio sí
escribir("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${URL_WEB}sitemap.xml\n`);
console.log(`Web lista en ${SALIDA}: ${guias.length} guías, ${palas.paginas.length} páginas de palas (${palas.indexadas.length} para Google), ${EQUIPO_PAGINAS.length} de equipo y ${ofertas.total} ofertas.`);
