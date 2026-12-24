#!/usr/bin/env node
/* =====================================================================
   BUSCAPALAS · Prepara la web para publicarla
   ---------------------------------------------------------------------
   Copia las páginas a una carpeta (por defecto _site) y añade:
   - guias/: una página por cada archivo de contenido/guias, más el índice.
     Una guía con fecha futura no sale hasta que llega ese día.
   - Las últimas guías en la portada.
   - sitemap.xml, para que Google encuentre todas las páginas.

   Uso: node herramientas/crear-web.js [carpeta] [--todas]
   Con --todas salen también las guías programadas (para revisarlas).

   Cada guía empieza con líneas "clave: valor" (titulo, seo, descripcion,
   resumen, fecha, fuentes y, si quieres, actualizada y destacada: si), una
   línea "---" y el texto en HTML. Dentro del texto puedes usar:
     {{dibujo:formas}}               dibujos de DIBUJOS, más abajo
     {{tienda:zapatillas|Texto}}     botón de afiliado; el nombre es el final
                                     de la url en CATEGORIAS_TIENDA (config.js)
     {{palas:id-1,id-2}}             fichas de esas palas, con foto, precio y botón
     {{palas:max=60;nivel=iniciacion;limite=6}}
                                     lo mismo, pero las busca: max y min (precio),
                                     nivel, forma, tacto, limite
     {{comparar:id-1,id-2,id-3}}     tabla comparativa
   Los precios salen de palas.js cada vez que se publica. Una pala que ya no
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
const ctxPalas = { window: {} };
vm.runInNewContext(leer("palas.js"), ctxPalas);
const PALAS = ctxPalas.window.PALAS.filter(p => (p.ofertas[0] || {}).enlace), FECHA_PALAS = ctxPalas.window.PALAS_ACTUALIZADO;
const ETIQUETA = { redonda: "Redonda", lagrima: "Lágrima o híbrida", diamante: "Diamante", blando: "Blanda", medio: "Media", duro: "Dura" };
const euros = n => n.toLocaleString("es-ES", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " €";
const peso = p => p.peso ? (p.peso[0] === p.peso[1] ? p.peso[0] : p.peso.join(" a ")) + " g" : "";
function porId(ids, guia) {
  return ids.split(",").map(id => PALAS.find(p => p.id === id.trim()) || console.warn(`AVISO ${guia}: ya no está la pala ${id.trim()}`)).filter(Boolean);
}
function elegir(q, guia) {
  if (!q.includes("=")) return porId(q, guia);
  const f = Object.fromEntries(q.split(";").map(x => x.split("=").map(y => y.trim())));
  for (const k in f) if (!["max", "min", "nivel", "forma", "tacto", "limite"].includes(k)) throw new Error(`${guia}: filtro desconocido ${k}`);
  return PALAS.filter(p => p.precio <= (+f.max || Infinity) && p.precio >= (+f.min || 0) && (!f.nivel || p.nivel.includes(f.nivel)) && (!f.forma || p.forma === f.forma) && (!f.tacto || p.tacto === f.tacto))
    .sort((a, b) => a.precio - b.precio).slice(0, +f.limite || 8);
}
const comprar = p => `<a class="btn" href="${esc(p.ofertas[0].enlace)}" target="_blank" rel="sponsored noopener" aria-label="Ver ${esc(p.marca + " " + p.modelo)} en ${esc(p.ofertas[0].tienda)}">Ver en tienda</a>`;
const foto = p => p.imagen ? `<img src="${esc(p.imagen)}" alt="Pala ${esc(p.marca + " " + p.modelo)}" width="110" height="110" loading="lazy">` : "";
const notaPrecios = `<p class="precios">Precios del ${esc(FECHA_PALAS)}; manda el que marque la tienda. Enlaces de afiliado.</p>`;
function fichas(lista) {
  if (!lista.length) return `<p class="aviso">Ahora mismo no tenemos ninguna pala así con precio. Mira todas en el <a href="../index.html#buscador">buscador</a>.</p>`;
  return `<ul class="palas">${lista.map(p => `<li>${foto(p)}<div><h3>${esc(p.marca)} ${esc(p.modelo)}</h3><p>${[ETIQUETA[p.forma], p.tacto && "Goma " + ETIQUETA[p.tacto].toLowerCase(), peso(p), p.cara].filter(Boolean).map(esc).join(" · ")}</p><div class="compra"><strong>${euros(p.precio)}</strong>${comprar(p)}</div></div></li>`).join("")}</ul>${notaPrecios}`;
}
function comparativa(lista) {
  if (lista.length < 2) return fichas(lista);
  const filas = [["Forma", p => ETIQUETA[p.forma]], ["Goma", p => [ETIQUETA[p.tacto], p.nucleo && `(${p.nucleo})`].filter(Boolean).join(" ")], ["Cara", p => p.cara], ["Peso", peso], ["Precio", p => euros(p.precio)]]
    .filter(([, f]) => lista.some(f));
  return `<div class="scroll"><table class="comparar"><thead><tr><th></th>${lista.map(p => `<th>${esc(p.modelo)}</th>`).join("")}</tr></thead><tbody>${filas.map(([n, f]) => `<tr><th>${n}</th>${lista.map(p => `<td>${esc(f(p) || "No lo indica")}</td>`).join("")}</tr>`).join("")}<tr><th></th>${lista.map(p => `<td>${comprar(p)}</td>`).join("")}</tr></tbody></table></div>${notaPrecios}`;
}

/* ---------- Leer guías ---------- */
function boton(clave, texto) {
  const T = CONFIG.CATEGORIAS_TIENDA, c = T.categorias.find(c => c.url.replace(/\/$/, "").endsWith("/" + clave));
  if (!c) throw new Error("No existe la categoría " + clave + " en config.js");
  const url = `https://www.awin1.com/cread.php?awinmid=${T.awinmid}&awinaffid=${T.awinaffid}&ued=${encodeURIComponent(c.url)}`;
  return `<div class="tienda"><a class="btn" href="${esc(url)}" target="_blank" rel="sponsored noopener">${esc(texto)}</a><small>En ${esc(T.tienda)}. Enlace de afiliado.</small></div>`;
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
}).filter(g => todas || g.fecha <= hoy).sort((a, b) => b.fecha.localeCompare(a.fecha) || !!b.destacada - !!a.destacada || a.archivo.localeCompare(b.archivo));
const publicadas = new Set(guias.map(g => g.archivo));

/* ---------- Páginas ---------- */
const pagina = ({ titulo, descripcion, ruta, tipo, datos, cabecera, cuerpo }) => `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descripcion)}">
<link rel="canonical" href="${URL_WEB}${ruta}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:type" content="${tipo}">
<meta property="og:url" content="${URL_WEB}${ruta}">
<meta property="og:locale" content="es_ES">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Barlow:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../css/guias.css">
${datos ? `<script type="application/ld+json">${JSON.stringify(datos).replace(/</g, "\\u003c")}</script>` : ""}
</head>
<body>
<nav><div class="wrap">
  <a class="logo" href="../index.html"><i></i>Buscapalas</a>
  <ul><li><a href="../index.html#buscador">Buscador de palas</a></li><li><a href="index.html">Guías</a></li><li><a href="../productos.html">Ropa y material</a></li></ul>
</div></nav>
<header><div class="wrap">${cabecera}</div></header>
<main><div class="wrap">
${cuerpo}
</div></main>
<footer><div class="wrap">
  <strong>Buscapalas</strong>
  <span>Algunos enlaces de esta web son enlaces de afiliado: si compras a través de ellos, la tienda nos paga una pequeña comisión sin que a ti te cueste más.</span>
  <span><a href="../legal.html">Aviso legal, privacidad y cookies</a></span>
</div></footer>
</body>
</html>
`;
const tarjeta = (g, h, base) => `<a href="${base}${g.archivo}"><${h}>${esc(g.titulo)}</${h}><p>${esc(g.resumen)}</p></a>`;

function paginaGuia(g) {
  const cuerpo = g.cuerpo
    .replace(/\{\{dibujo:(\w+)\}\}/g, (_, d) => { if (!DIBUJOS[d]) throw new Error(g.archivo + ": no existe el dibujo " + d); return DIBUJOS[d](); })
    .replace(/\{\{tienda:([\w-]+)\|([^}]+)\}\}/g, (_, c, t) => boton(c, t))
    .replace(/\{\{palas:([^}]+)\}\}/g, (_, q) => fichas(elegir(q, g.archivo)))
    .replace(/\{\{comparar:([^}]+)\}\}/g, (_, q) => comparativa(porId(q, g.archivo)))
    // Un enlace a una guía que todavía no ha salido se queda en texto normal
    .replace(/<a href="([\w-]+\.html)">([\s\S]*?)<\/a>/g, (todo, f, t) => publicadas.has(f) ? todo : t);
  const fuentes = g.fuentes.split(" ; ").map(s => s.split(" | ")).map(([n, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join("");
  const quien = { "@type": "Organization", name: "Buscapalas", url: URL_WEB };
  return pagina({
    titulo: g.seo, descripcion: g.descripcion, ruta: "guias/" + g.archivo, tipo: "article",
    datos: { "@context": "https://schema.org", "@type": "Article", headline: g.titulo, description: g.descripcion, inLanguage: "es", datePublished: g.fecha, dateModified: g.cambio, mainEntityOfPage: URL_WEB + "guias/" + g.archivo, author: quien, publisher: quien },
    cabecera: `<h1>${esc(g.titulo)}</h1><p>${g.actualizada ? "Actualizada" : "Publicada"} el <time datetime="${g.cambio}">${fechaLarga(g.cambio)}</time>${/\{\{(tienda|palas|comparar):/.test(g.cuerpo) ? ". Contiene enlaces de afiliado." : ""}</p>`,
    cuerpo: `<article>\n${cuerpo}\n</article>\n<section class="fin"><h2>De dónde sale esta información</h2><ul>${fuentes}</ul><p>Preparamos las guías con ayuda de inteligencia artificial a partir de estas fuentes. No hemos probado en pista los productos que se mencionan. ¿Ves un error? Escríbenos desde el <a href="../legal.html">aviso legal</a>.</p></section>`
  });
}

/* ---------- Escribir ---------- */
const escribir = (f, t) => { const d = path.join(SALIDA, f); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.writeFileSync(d, t); };
for (const f of ["productos.html", "legal.html", "config.js", "palas.js", "opiniones.js", "productos.js", "css/guias.css"]) escribir(f, leer(f));
let portada = leer("index.html");
if (!portada.includes("<!-- GUIAS -->")) throw new Error("index.html ha perdido la marca <!-- GUIAS -->");
portada = portada.replace("<!-- GUIAS -->", () => guias.slice(0, 4).map(g => tarjeta(g, "h3", "guias/")).join("\n    "));
escribir("index.html", portada);
// Archivo con el que Google Search Console comprueba que la web es tuya: no se puede borrar
for (const f of fs.readdirSync(RAIZ).filter(f => /^google[0-9a-f]+\.html$/.test(f))) fs.copyFileSync(path.join(RAIZ, f), path.join(SALIDA, f));
for (const g of guias) escribir("guias/" + g.archivo, paginaGuia(g));
escribir("guias/index.html", pagina({
  titulo: "Guías de pádel: palas, zapatillas y material · Buscapalas",
  descripcion: "Guías claras para elegir pala, zapatillas, grips y pelotas de pádel, con las fuentes a la vista.",
  ruta: "guias/", tipo: "website",
  cabecera: "<h1>Guías de pádel</h1><p>Respuestas cortas para elegir y cuidar tu material.</p>",
  cuerpo: `<div class="guias">${guias.map(g => tarjeta(g, "h2", "")).join("\n")}</div>`
}));
const ultima = guias.reduce((m, g) => g.cambio > m ? g.cambio : m, "");
const urls = [["", ""], ["productos.html", ""], ["guias/", ultima], ...guias.map(g => ["guias/" + g.archivo, g.cambio])];
escribir("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, f]) => `  <url><loc>${URL_WEB}${u}</loc>${f ? `<lastmod>${f}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>\n`);
console.log(`Web lista en ${SALIDA}: ${guias.length} guías publicadas.`);
