#!/usr/bin/env node
/* =====================================================================
   BUSCAPALAS · Importador de feeds de productos de Awin
   ---------------------------------------------------------------------
   Lee uno o varios feeds CSV de Awin (uno por tienda), se queda solo con
   las palas de pádel, las clasifica (marca, forma, nivel, peso, tacto…),
   junta la misma pala de varias tiendas y escribe palas.js.

   Uso:
     node herramientas/importar-feed.js URL_O_ARCHIVO [URL_O_ARCHIVO ...]
   o con la variable AWIN_FEEDS (una URL por línea), que es como lo usa
   la actualización automática de GitHub.

   En Awin (Create-a-Feed) elige: formato CSV, separador coma,
   compresión gzip o ninguna, y marca "todas las columnas".
   No necesita instalar nada: solo Node 18 o más nuevo.
   ===================================================================== */
const fs = require("fs"), path = require("path"), zlib = require("zlib"), vm = require("vm");
const RAIZ = path.join(__dirname, "..");

/* ---------- 1. Leer feeds ---------- */
async function leer(fuente) {
  let buf;
  if (/^https?:\/\//i.test(fuente)) {
    const r = await fetch(fuente);
    if (!r.ok) throw new Error("No se pudo descargar el feed (" + r.status + "): " + fuente.replace(/apikey\/[^/]+/i, "apikey/***"));
    buf = Buffer.from(await r.arrayBuffer());
  } else buf = fs.readFileSync(fuente);
  if (buf[0] === 0x1f && buf[1] === 0x8b) buf = zlib.gunzipSync(buf);
  if (buf[0] === 0x50 && buf[1] === 0x4b) throw new Error("El feed viene en ZIP: en Awin elige compresión gzip o ninguna.");
  return buf.toString("utf8").replace(/^﻿/, "");
}
function csv(texto) {
  const filas = [], sep = (texto.split("\n")[0].match(/[;|\t]/g) || []).length > (texto.split("\n")[0].match(/,/g) || []).length ? texto.split("\n")[0].match(/[;|\t]/)[0] : ",";
  let fila = [], campo = "", comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (comillas) {
      if (c === '"') { if (texto[i + 1] === '"') { campo += '"'; i++; } else comillas = false; }
      else campo += c;
    } else if (c === '"') comillas = true;
    else if (c === sep) { fila.push(campo); campo = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && texto[i + 1] === "\n") i++; fila.push(campo); filas.push(fila); fila = []; campo = ""; }
    else campo += c;
  }
  if (campo || fila.length) { fila.push(campo); filas.push(fila); }
  const cab = filas.shift().map(h => h.trim().toLowerCase());
  return filas.filter(f => f.length > 1).map(f => Object.fromEntries(cab.map((h, i) => [h, (f[i] || "").trim()])));
}
// Nombres de columna posibles (formato Awin clásico y formato Google)
const col = (r, ...n) => { for (const k of n) if (r[k]) return r[k]; return ""; };

/* ---------- 2. ¿Es una pala? ---------- */
const NO_PALA = /paletero|funda|protector|grip|mochila|bolsa|bols[oó]n|pelota|bola|zapatilla|camiseta|pantal|falda|cord[oó]n|mu[ñn]equera|calcet|gorra|visera|\bpack\b|\bkit\b|\bmini\b|junior|\bjr\b|infantil|ni[ñn][oa]|llavero|antivibrador|raquetero|cinta|toalla|red de|poste/i;
const esPala = t => /\bpalas?\b|padel racket|paddle racket|raqueta de p[aá]del/i.test(t) && !NO_PALA.test(t);

/* ---------- 3. Clasificar ---------- */
const MARCAS = ["Bullpadel","Nox","Adidas","Head","Babolat","Siux","Starvie","Wilson","Drop Shot","Vibor-A","Black Crown","Royal Padel","Varlion","Dunlop","Kombat","Enebe","Joma","Kuikma","Oxdog","Akkeron","Lok","Puma","Slazenger","Tecnifibre","Vairo","Softee","Endless","Cartri","Mystica","Dropshot","Orygen","StarVie","Bull Padel","Hirostar","Middle Moon","Sane","Wingpadel","Prince","Asics","Tactical Padel","Sixtus","Vision"];
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
function marcaDe(r, nombre) {
  let m = col(r, "brand_name", "brand");
  if (!m) m = MARCAS.find(b => norm(nombre).includes(norm(b))) || "";
  const fija = MARCAS.find(b => norm(b) === norm(m));
  m = fija || m.replace(/\b\w/g, c => c.toUpperCase());
  return m === "Dropshot" ? "Drop Shot" : m === "StarVie" ? "Starvie" : m === "Bull Padel" ? "Bullpadel" : m;
}
function modeloDe(nombre, marca) {
  let s = nombre.replace(/\b(palas?|raqueta|de p[aá]del|p[aá]del|padel racket)\b/gi, " ");
  for (const v of [marca, marca.replace(/\s/g, ""), marca.replace(/-/g, "")]) s = s.replace(new RegExp(v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "ig"), " ");
  return s.replace(/[|·]/g, " ").replace(/\s+-\s+.*$/, "").replace(/\s+/g, " ").trim() || nombre;
}
function clasificar(t, precio) {
  const n = norm(t), o = {};
  o.forma = /diamante|diamond/.test(n) ? "diamante" : /lagrima|teardrop|hibrida|hybrid/.test(n) ? "lagrima" : /redonda|round/.test(n) ? "redonda" : null;
  const pr = n.match(/\b(3[2-9]\d)\s*(?:-|–|a|\/|y)\s*(3[2-9]\d)\s*(?:g|gr|gramos)\b/), p1 = n.match(/\b(3[2-9]\d)\s*(?:g|gr|gramos)\b/);
  o.peso = pr ? [+pr[1], +pr[2]] : p1 ? [+p1[1], +p1[1]] : null;
  const k = n.match(/\b(\d{1,2})k\b/);
  o.cara = k ? "Carbono " + k[1] + "K" : /carbono|carbon/.test(n) ? "Carbono" : /fibra de vidrio|fiberglass|fibra vidrio|glass/.test(n) ? "Fibra de vidrio" : null;
  o.nucleo = /foam/.test(n) ? "Goma (foam)" : /eva soft|soft eva/.test(n) ? "EVA soft" : /\beva\b/.test(n) ? "EVA" : null;
  o.tacto = /\bsoft\b|blanda|blando|foam|tacto suave/.test(n) ? "blando" : /\bhard\b|\bdura\b|\bduro\b|rigid/.test(n) ? "duro" : null;
  const niv = new Set();
  if (/iniciacion|principiante|beginner|\bocio\b/.test(n)) niv.add("iniciacion");
  if (/intermedi/.test(n)) niv.add("intermedio");
  if (/avanzad|profesional|competicion|\bpro\b|\belite\b/.test(n)) niv.add("avanzado");
  if (!niv.size) { // sin pistas en el texto: se estima por precio
    if (precio < 80) niv.add("iniciacion");
    if (precio >= 60 && precio < 170) niv.add("intermedio");
    if (precio >= 140) niv.add("avanzado");
  }
  o.nivel = ["iniciacion", "intermedio", "avanzado"].filter(x => niv.has(x));
  o.juego = /potencia|power|ataque|attack/.test(n) ? "potencia" : /control/.test(n) ? "control" : o.forma === "diamante" ? "potencia" : o.forma === "redonda" ? "control" : o.forma === "lagrima" ? "polivalente" : null;
  o.balance = o.forma === "diamante" ? "alto" : o.forma === "redonda" ? "bajo" : o.forma === "lagrima" ? "medio" : null;
  return o;
}
const num = s => { const v = parseFloat(String(s).replace(/[^\d.,]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".")); return isFinite(v) ? v : 0; };
const clave = (marca, modelo) => norm(marca + " " + modelo).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* ---------- 4. Programa principal ---------- */
(async () => {
  const fuentes = process.argv.slice(2).length ? process.argv.slice(2) : (process.env.AWIN_FEEDS || "").split(/\s+/).filter(Boolean);
  if (!fuentes.length) { console.log("No hay feeds configurados: se deja palas.js como está."); return; }
  const ctx = { window: {} }; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(RAIZ, "config.js"), "utf8"), ctx);
  const CFG = ctx.window.CONFIG || {}, CORR = CFG.CORRECCIONES || {}, EXCL = new Set(CFG.EXCLUIR || []);
  const grupos = new Map(); let vistos = 0, descartados = 0;
  for (const f of fuentes) {
    const filas = csv(await leer(f));
    for (const r of filas) {
      vistos++;
      const nombre = col(r, "product_name", "title", "name");
      const texto = [nombre, col(r, "category_name"), col(r, "merchant_category", "product_type", "google_product_category"), col(r, "description", "product_short_description"), col(r, "specifications", "keywords")].join(" ");
      const stock = norm(col(r, "in_stock", "availability", "stock_status"));
      if (!nombre || !esPala(nombre + " " + col(r, "merchant_category", "category_name", "product_type")) || /^(0|false|no|out of stock|out_of_stock|agotado)$/.test(stock)) { descartados++; continue; }
      const precio = num(col(r, "search_price", "display_price", "sale_price", "price", "store_price"));
      if (!precio) { descartados++; continue; }
      const marca = marcaDe(r, nombre), modelo = modeloDe(nombre, marca), id = clave(marca, modelo);
      if (EXCL.has(id)) continue;
      const antes = num(col(r, "rrp_price", "base_price", "price"));
      const oferta = { tienda: col(r, "merchant_name", "advertiser_name") || "Tienda", precio, enlace: col(r, "aw_deep_link", "link", "merchant_deep_link") };
      const g = grupos.get(id) || { id, marca, modelo, textos: [], imagen: "", antes: 0, ofertas: [] };
      g.textos.push(texto); g.imagen = g.imagen || col(r, "aw_image_url", "merchant_image_url", "large_image", "image_link");
      if (antes > precio) g.antes = Math.max(g.antes, antes);
      const ya = g.ofertas.find(o => o.tienda === oferta.tienda);
      if (!ya) g.ofertas.push(oferta); else if (precio < ya.precio) Object.assign(ya, oferta);
      grupos.set(id, g);
    }
  }
  const palas = [...grupos.values()].map(g => {
    g.ofertas.sort((a, b) => a.precio - b.precio);
    const precio = g.ofertas[0].precio, c = clasificar(g.textos.join(" "), precio);
    const p = { id: g.id, marca: g.marca, modelo: g.modelo, ...c, nota: "", imagen: g.imagen, precio, antes: g.antes > precio ? g.antes : 0, ofertas: g.ofertas };
    return Object.assign(p, CORR[g.id] || {}); // tus correcciones a mano mandan
  }).sort((a, b) => a.marca.localeCompare(b.marca) || a.precio - b.precio);
  if (!palas.length) throw new Error("El feed no tiene ninguna pala: revisa que sea el feed correcto. No se cambia nada.");
  const hoy = new Date().toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Madrid" });
  const salida = "/* Archivo generado automáticamente por herramientas/importar-feed.js. No lo edites a mano:\n   para corregir una pala usa CORRECCIONES en config.js. */\n" +
    "window.PALAS_ACTUALIZADO = " + JSON.stringify(hoy) + ";\nwindow.PALAS = [\n" + palas.map(p => "  " + JSON.stringify(p)).join(",\n") + "\n];\n";
  fs.writeFileSync(path.join(RAIZ, "palas.js"), salida);
  const sinForma = palas.filter(p => !p.forma).length;
  console.log(`Filas leídas: ${vistos} · descartadas (no son palas, sin stock o sin precio): ${descartados}`);
  console.log(`Palas guardadas: ${palas.length} · sin forma reconocida: ${sinForma}`);
})().catch(e => { console.error("ERROR: " + e.message); process.exit(1); });
