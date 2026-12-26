#!/usr/bin/env node
/* =====================================================================
   BUSCAPALAS · Importador de feeds de productos de Awin
   ---------------------------------------------------------------------
   Lee uno o varios feeds CSV de Awin (uno por tienda) y los reparte:
   - Las palas de pádel van a palas.js, clasificadas por marca, forma,
     nivel, peso, tacto… y juntando la misma pala de varias tiendas.
   - El resto de productos de pádel y deporte (ropa, zapatillas,
     paleteros, pelotas, accesorios…) va a productos.js.
   - El precio de cada producto de pádel se apunta en historial.json, y de ahí
     sale el precio tachado ("antes"): ver herramientas/historial.js.
   Si los feeds no traen palas, palas.js se queda como está, y al revés.

   Uso:
     node herramientas/importar-feed.js URL_O_ARCHIVO [URL_O_ARCHIVO ...]
   o con las variables AWIN_FEEDS y AWIN_FEEDS_2 (una URL por línea), que es como lo usa
   la actualización automática de GitHub.

   En Awin (Create-a-Feed) elige: formato CSV, separador coma,
   compresión gzip o ninguna, y marca "todas las columnas".
   No necesita instalar nada: solo Node 18 o más nuevo.
   ===================================================================== */
const { Readable, pipeline } = require("stream");
const fs = require("fs"), path = require("path"), zlib = require("zlib"), vm = require("vm");
const HIST = require("./historial.js");
const RAIZ = path.join(__dirname, "..");

/* ---------- 1. Leer feeds ---------- */
// Se leen por trozos, sin cargarlos enteros: un feed de una tienda grande pesa cientos de megas
async function* trozos(fuente) {
  let datos;
  if (/^https?:\/\//i.test(fuente)) {
    const r = await fetch(fuente);
    if (!r.ok) throw new Error("respuesta " + r.status + " de Awin");
    datos = Readable.fromWeb(r.body);
  } else datos = fs.createReadStream(fuente);
  const it = datos[Symbol.asyncIterator](), primero = await it.next();
  const b = primero.value || Buffer.alloc(0);
  if (b[0] === 0x50 && b[1] === 0x4b) throw new Error("viene en ZIP: en Awin elige compresión gzip o ninguna");
  const todo = Readable.from((async function* () { yield b; for (let x; !(x = await it.next()).done;) yield x.value; })());
  const texto = new TextDecoder("utf-8"); // quita también la marca BOM del principio
  const salida = b[0] === 0x1f && b[1] === 0x8b ? pipeline(todo, zlib.createGunzip(), () => {}) : todo;
  for await (const c of salida) yield texto.decode(c, { stream: true });
}
async function* filasDe(fuente) {
  let cab = null, sep = "", inicio = "", fila = [], campo = "", comillas = false, cierre = false, cr = false;
  const lista = f => {
    if (!cab) { cab = f.map(h => h.trim().toLowerCase()); return null; }
    return f.length > 1 ? Object.fromEntries(cab.map((h, i) => [h, (f[i] || "").trim()])) : null;
  };
  for await (let t of trozos(fuente)) {
    if (!sep) { // el separador se decide con la primera línea completa
      inicio += t; if (!inicio.includes("\n")) continue;
      const l = inicio.split("\n")[0], otro = l.match(/[;|\t]/g) || [];
      sep = otro.length > (l.match(/,/g) || []).length ? otro[0] : ","; t = inicio;
    }
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (comillas && !cierre) { if (c === '"') cierre = true; else campo += c; continue; }
      if (cierre) { cierre = false; if (c === '"') { campo += '"'; continue; } comillas = false; }
      if (c === "\n" && cr) { cr = false; continue; }
      cr = c === "\r";
      if (c === '"') comillas = true;
      else if (c === sep) { fila.push(campo); campo = ""; }
      else if (c === "\n" || c === "\r") { fila.push(campo); const o = lista(fila); fila = []; campo = ""; if (o) yield o; }
      else campo += c;
    }
  }
  if (campo || fila.length) { fila.push(campo); const o = lista(fila); if (o) yield o; }
}
// Nombres de columna posibles (formato Awin clásico y formato Google)
const col = (r, ...n) => { for (const k of n) if (r[k]) return r[k]; return ""; };

/* ---------- 2. ¿Es una pala? ---------- */
const NO_PALA = /paletero|funda|protector|grip|mochila|bolsas?|bolsos?|bols[oó]n|pelota|bola|zapatilla|camiseta|pantal|falda|cord[oó]n|mu[ñn]equera|calcet|gorra|visera|\bpack\b|\bkit\b|\bmini\b|junior|\bjr\b|infantil|ni[ñn][oa]|llavero|antivibrador|raquetero|cinta|toalla|red de|poste|playa|pickleball|jard[ií]n|ping|tenis de mesa/i;
// "Pala … con funda" sigue siendo una pala: la funda viene incluida
const CON_REGALO = /\b(con|incluye|\+) (funda|bolsa|protector)\b/gi;
// Una tienda grande vende también palas de cocina o de obra: tiene que hablar de pádel en algún sitio
const esPala = (t, texto) => /padel|paddle racket/.test(norm(texto)) && /\bpalas?\b|padel racket|paddle racket|raqueta de p[aá]del/i.test(t) && !NO_PALA.test(t.replace(CON_REGALO, " "));

/* ---------- 3. Clasificar ---------- */
const MARCAS = ["Bullpadel","Nox","Adidas","Head","Babolat","Siux","Starvie","Wilson","Drop Shot","Vibor-A","Black Crown","Royal Padel","Varlion","Dunlop","Kombat","Enebe","Joma","Kuikma","Oxdog","Akkeron","Lok","Puma","Slazenger","Tecnifibre","Vairo","Softee","Endless","Cartri","Mystica","Dropshot","Orygen","StarVie","Bull Padel","Hirostar","Middle Moon","Sane","Wingpadel","Prince","Asics","Tactical Padel","Sixtus","Vision","Munich","K-Swiss","Izas","MUWO","Zeus"];
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
function marcaDe(r, nombre) {
  let m = col(r, "brand_name", "brand");
  if (!m) m = MARCAS.find(b => norm(nombre).includes(norm(b))) || "";
  const fija = MARCAS.find(b => norm(b) === norm(m));
  m = fija || m.replace(/\b\w/g, c => c.toUpperCase());
  return m === "Dropshot" ? "Drop Shot" : m === "StarVie" ? "Starvie" : m === "Bull Padel" ? "Bullpadel" : m;
}
// "adidas - Pala de pádel match black 2027 adidas." → nombre "Pala de pádel match black 2027", marca "adidas"
function separarMarca(nombre) {
  const m = nombre.match(/^(.{2,25}?) - (.{5,})$/), letras = x => norm(x).replace(/[^a-z0-9]/g, "");
  // Vale cualquier marca conocida, o la que se repite al final del nombre ("Siroko - Sudadera de pádel Siroko.")
  const marca = m && (MARCAS.find(b => norm(b) === norm(m[1])) || (letras(m[2]).endsWith(letras(m[1])) ? m[1] : ""));
  if (!marca) return { nombre, marca: "" };
  // al final la marca puede venir escrita de otra forma: "lõk", "k·swiss"
  const fin = new RegExp("[\\s-]+" + norm(m[1]).split(/[^a-z0-9]+/).map(w => w.replace(/o/g, "[oõ]")).join("[^a-z0-9]*") + "\\.?$", "i");
  return { nombre: m[2].replace(fin, "").replace(/\.$/, ""), marca };
}
const SIGLAS = /^(hrd\+?|edt|ii|iii)$/i;
const mayusculas = s => s.split(" ").map(w => SIGLAS.test(w) ? w.toUpperCase() : /^[A-ZÀ-Ý]{4,}$/.test(w) ? w[0] + w.slice(1).toLowerCase() : /^[a-zà-ÿ]/.test(w) && !/^(de|del|la|el|y)$/.test(w) ? w[0].toUpperCase() + w.slice(1) : w).join(" ");
function modeloDe(nombre, marca) {
  let s = nombre.replace(/\b(de (mujer|hombre)|para jugadores avanzados|unisex|unixex|adulto|mujer)\b/gi, " ").replace(CON_REGALO, " ").replace(/\b(palas?|raqueta|de p[aá]del|p[aá]del|padel racket)\b/gi, " ");
  for (const v of [marca, marca.replace(/\s/g, ""), marca.replace(/-/g, "")]) s = s.replace(new RegExp(v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "ig"), " ");
  return s.replace(/[|·"“”]/g, " ").replace(/\s+-\s+.*$/, "").replace(/\s+/g, " ").trim().replace(/^de /i, "") || nombre;
}
function clasificar(t, precio, modelo) {
  const n = norm(t).replace(/rigidez (media|intermedia)/g, ""), mod = norm(modelo), o = {};
  o.forma = /diamante|diamond/.test(n) ? "diamante" : /lagrima|teardrop|(forma|formato|pala|molde)[\s.]{1,3}(\w+ )?hibrid[ao]|hybrid|all ?round/.test(n) || /\bhyb/.test(mod) ? "lagrima" : /\bredond[ao]\b|\bround\b/.test(n) ? "redonda" : null;
  const pr = n.match(/\b(3[2-9]\d)\s*(?:-|–|a|\/|y)\s*(3[2-9]\d)\s*(?:g|gr|gramos)\b/), p1 = n.match(/\b(3[2-9]\d)\s*(?:g|gr|gramos)\b/);
  o.peso = pr ? [+pr[1], +pr[2]] : p1 ? [+p1[1], +p1[1]] : null;
  const k = n.match(/\b(\d{1,2})k\b/);
  // La fibra de vidrio va antes: muchas fichas hablan también de la "estructura de carbono", que es el marco
  o.cara = k ? "Carbono " + k[1] + "K" : /fibra de vidrio|fibra vidrio|fiber ?glass/.test(n) ? "Fibra de vidrio" : /carbono|carbon/.test(n) ? "Carbono" : null;
  o.nucleo = /foam/.test(n) ? "Goma (foam)" : /eva soft|soft eva/.test(n) ? "EVA soft" : /\beva\b/.test(n) ? "EVA" : null;
  o.tacto = /mid-?soft/.test(n) ? "medio" : /\bsoft\b|blanda|blando|foam|tacto suave|toque suave/.test(n) ? "blando" : /high memory|alta densidad|\bhard\b|\bdura\b|\bduro\b|\brigid[ao]s?\b/.test(n) ? "duro" : null;
  const niv = new Set();
  if (/iniciacion|principiante|beginner|\bocio\b|empiezan a jugar|primeros rallies/.test(n)) niv.add("iniciacion");
  if (/intermedi/.test(n)) niv.add("intermedio");
  if (/avanzad|expert[oa]s?\b|experimentad|profesional|competicion|\bpro\b|\belite\b/.test(n)) niv.add("avanzado");
  if (!niv.size) { // sin pistas en el texto: se estima por precio
    if (precio < 80) niv.add("iniciacion");
    if (precio >= 60 && precio < 170) niv.add("intermedio");
    if (precio >= 140) niv.add("avanzado");
  }
  o.nivel = ["iniciacion", "intermedio", "avanzado"].filter(x => niv.has(x));
  o.juego = /ctrl|control|\bctr\b/.test(mod) ? "control" : /power|attack|hrd|\bpwr\b/.test(mod) ? "potencia" : o.forma === "diamante" ? "potencia" : o.forma === "redonda" ? "control" : o.forma === "lagrima" ? "polivalente"
    : /potencia|power|ataque|attack/.test(n) ? (/control/.test(n) ? "polivalente" : "potencia") : /control/.test(n) ? "control" : null;
  o.balance = o.forma === "diamante" ? "alto" : o.forma === "redonda" ? "bajo" : o.forma === "lagrima" ? "medio" : null;
  return o;
}
const num = s => { const v = parseFloat(String(s).replace(/[^\d.,]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".")); return isFinite(v) ? v : 0; };
const clave = (marca, modelo) => norm(marca + " " + modelo).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* ---------- 4. Otros productos de pádel y deporte ---------- */
const MAX_PRODUCTOS = 1500; // para que la página no pese demasiado en el móvil
const DEPORTE = /deport|sport|padel|tenis|tennis|running|fitness|gimnasio|entrenamiento|training/;
// Cosas de los feeds que no pintan nada en una web de pádel y deporte
const NO_PRODUCTO = /\b(tangas?|bragas?|braguitas?|boxers?|calzoncillos?|bikini|llaveros?|pastilleros?|premama|hiyab|encogimiento|creta|plicometros?|tarjeta regalo|alimentos|cafe|hidrogel|proteinas?|polvo|capsulas)\b/;
// Nombres sin traducir: la web es en español
const EN_INGLES = /\b(wo)?men's\b|\b(with|and|for|black|white|socks|bottle|cap|bag|shorts? sleeve|recycled|hydrator)\b/;
// El orden importa: gana el primero que coincide con el principio del nombre
const TIPOS = [
  ["paleteros", /\b(paleteros?|raqueteros?|mochilas?|minimochila|zapatilleros?|neceser(es)?|bolsas?|bolsos?|minibolsas?|rinoneras?)\b/],
  ["pelotas", /\b(pelotas?|bolas?) (de )?(padel|tenis)\b|\bbote (de )?(3|tres) (pelotas|bolas)\b/],
  ["grips", /\b(over)?grips?\b|\bprotector(es)?\b/],
  ["zapatillas", /\b(zapatillas?|calzado)\b/],
  ["calcetines", /\bcalcetin(es)?\b/],
  ["sujetadores", /\b(sujetador(es)?|bralette)\b/],
  ["faldas", /\b(faldas?|vestidos?)\b/],
  ["sudaderas", /\b(sudaderas?|chaquetas?|cortavientos|cazadoras?|chalecos?|forro polar|forro|abrigo|puffer|torera|bolero|parka)\b/],
  ["pantalones", /\b(pantalon(es)?|shorts?|mallas?|leggings?|joggers?|mono)\b/],
  ["camisetas", /\b(camisetas?|polos?|tops?|capa base|body)\b/],
  ["botellas", /\b(botellas?|shakers?|minishaker|vasos?|bidon(es)?)\b/],
  ["entrenamiento", /\b(esterillas?|cintas? de resistencia|bandas?|correas?|cinturon(es)?|pesas?|rodillos?|rodilleras?|cintas para las rodillas|balon|comba|empunaduras?|almohadillas?|fortalecedor|gel frio)\b/],
  ["accesorios", /\b(munequeras?|tobilleras?|codos?|coderas?|gorras?|gorros?|viseras?|toallas?|gafas|guantes?|orejeras|cintas?|braga de cuello|antivibrador(es)?)\b/]
];
function tipoDe(nombre, enIngles) {
  const n = norm(nombre);
  if (NO_PRODUCTO.test(n.replace(/braga de cuello/, "")) || (!enIngles && EN_INGLES.test(n))) return null;
  let mejor = null, pos = Infinity; // manda la palabra que sale antes: "Mochila para zapatillas" es una mochila
  for (const [tipo, re] of TIPOS) { const m = re.exec(n); if (m && m.index < pos) { mejor = tipo; pos = m.index; } }
  return mejor;
}
const generoDe = t => { const n = norm(t); const m = /\b(mujer|femenin[oa])\b/.test(n), h = /\b(hombre|masculin[oa])\b/.test(n); return m && !h ? "mujer" : h && !m ? "hombre" : ""; };
const TALLA = /^(x{0,4}[sl]|m|[2-5]xl|xxs-xs|uk .*|eu .*|\d{2}([.,]\d)?|(small|medium|large|x-large).*|[sml] \(.*)$/i;
// "Camiseta X - Negro - XL" → nombre "Camiseta X", color "Negro"
function partes(nombre) {
  const t = nombre.replace(/\s+/g, " ").split(" - ").map(x => x.trim()).filter(Boolean);
  while (t.length > 1 && TALLA.test(t[t.length - 1])) t.pop();
  if (t.length > 1 && t[0].split(" ").length < 3) return { base: t.join(" - "), color: "" };
  return { base: t[0], color: t.slice(1).join(" ") };
}
// Resumen para la ficha: las primeras frases enteras de la descripción de la tienda, sin inventar nada
const MAX_DESC = 320;
function resumen(texto) {
  const t = texto.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/([a-záéíóúñ)\d])\.(?=[A-ZÁÉÍÓÚÑ][a-záéíóúñ])/g, "$1. ").replace(/\s+/g, " ").replace(/([.!?])(?: \.)+/g, "$1").trim();
  if (/^Descubre .* en adidas\.es/i.test(t)) return ""; // texto de relleno, igual en todos
  let s = "";
  for (const f of t.match(/.+?(?:[.!?](?=\s|$)|$)/g) || []) { if ((s + f).length > MAX_DESC) break; s += f; }
  return s.trim() || (t ? t.slice(0, MAX_DESC).replace(/\s+\S*$/, "") + "…" : "");
}
function anadirProducto(mapa, r, nombre, precio, tienda, soloPadel, marca) {
  const cat = [col(r, "category_name"), col(r, "merchant_category", "product_type", "google_product_category")].join(" ");
  if (soloPadel && !/\bpadel\b/.test(norm(nombre))) return false;
  // En las tiendas grandes "White 2027" es parte del modelo. Hay zapatillas que solo se reconocen porque la ficha habla de la suela
  const suela = soloPadel && !/futbol/.test(norm(nombre)) && /\bsuela\b/.test(norm(col(r, "description")));
  const tipo = tipoDe(nombre, soloPadel) || (suela ? "zapatillas" : null);
  if (!tipo || !DEPORTE.test(norm(nombre + " " + cat))) return false;
  const { base, color } = partes(nombre), id = clave(tienda, base);
  const g = mapa.get(id) || { id, nombre: base, marca: col(r, "brand_name", "brand") || marca, tipo, genero: generoDe(nombre) || (/^(sujetadores|faldas)$/.test(tipo) ? "mujer" : ""), padel: /\b(padel|tenis)\b/.test(norm(nombre + " " + cat + " " + tienda.replace(/-/g, " "))), colores: new Set(), precio: Infinity, antes: 0, max: 0, tienda };
  g.desc = g.desc || resumen(col(r, "description", "product_short_description"));
  // Adidas no describe el producto, pero en su texto de relleno sí dice el color
  const tono = color || (/ de color (.+?) en adidas\.es/i.exec(col(r, "description")) || [])[1];
  if (tono) g.colores.add(norm(color) || tono.toLowerCase());
  if (precio < g.precio) Object.assign(g, { precio, enlace: col(r, "aw_deep_link", "link", "merchant_deep_link"), imagen: col(r, "aw_image_url", "merchant_image_url", "large_image", "image_link") });
  g.max = Math.max(g.max, precio);
  mapa.set(id, g);
  return true;
}

/* ---------- 5. Programa principal ---------- */
(async () => {
  const fuentes = process.argv.slice(2).length ? process.argv.slice(2) : [process.env.AWIN_FEEDS, process.env.AWIN_FEEDS_2].join("\n").split(/\s+/).filter(Boolean);
  if (!fuentes.length) { console.log("No hay feeds configurados: se deja palas.js como está."); return; }
  const ctx = { window: {} }; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(RAIZ, "config.js"), "utf8"), ctx);
  const CFG = ctx.window.CONFIG || {}, CORR = CFG.CORRECCIONES || {}, EXCL = new Set(CFG.EXCLUIR || []);
  const TIENDAS = CFG.TIENDAS || {}, sinPrograma = new Map();
  const grupos = new Map(), otros = new Map(), tiendas = new Set(); let vistos = 0, descartados = 0;
  // Las palas puestas a mano se reconocen por el código de producto del enlace, para no repetirlas con otro nombre
  const archivoPalas = path.join(RAIZ, "palas.js"), antesPalas = { window: {} }; vm.createContext(antesPalas);
  if (fs.existsSync(archivoPalas)) vm.runInContext(fs.readFileSync(archivoPalas, "utf8"), antesPalas);
  const codigo = u => (decodeURIComponent(u || "").match(/elcorteingles\.es\/.*?\/(A\d+|MP_\d+_[^-\/]+)-/) || [])[1];
  const aMano = new Map((antesPalas.window.PALAS || []).filter(p => p.manual || p.ficha).flatMap(p => p.ofertas.map(o => [p.ficha || codigo(o.enlace), p])).filter(([c]) => c));
  const hoyISO = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Madrid" }).format(new Date()); // AAAA-MM-DD
  const archivoHist = path.join(RAIZ, "historial.json"), historial = fs.existsSync(archivoHist) ? JSON.parse(fs.readFileSync(archivoHist, "utf8")) : {};
  const precios = new Map(); // los de hoy, solo de pádel
  const apuntar = (enlace, precio) => { const k = HIST.clave(enlace); if (k) precios.set(k, Math.min(precio, precios.get(k) || Infinity)); };
  let fallos = 0;
  for (const [n, f] of fuentes.entries()) try {
    for await (const r of filasDe(f)) {
      vistos++;
      const idTienda = col(r, "merchant_id", "advertiser_id"), T = TIENDAS[idTienda] || {};
      if (idTienda && !TIENDAS[idTienda]) { // sin estar aprobado en el programa, los enlaces no dan comisión
        const k = col(r, "merchant_name", "advertiser_name") + " (" + idTienda + ")";
        sinPrograma.set(k, (sinPrograma.get(k) || 0) + 1); descartados++; continue;
      }
      const { nombre, marca: marcaNombre } = separarMarca(col(r, "product_name", "title", "name"));
      const texto = [nombre, col(r, "category_name"), col(r, "merchant_category", "product_type", "google_product_category"), col(r, "description", "product_short_description"), col(r, "specifications", "keywords")].join(" ");
      const stock = norm(col(r, "in_stock", "availability", "stock_status"));
      const precio = num(col(r, "search_price", "display_price", "sale_price", "price", "store_price"));
      if (!nombre || !precio || /^(0|false|no|out of stock|out_of_stock|agotado)$/.test(stock)) { descartados++; continue; }
      const tienda = T.nombre || col(r, "merchant_name", "advertiser_name") || "Tienda";
      if (!esPala(nombre + " " + col(r, "merchant_category", "category_name", "product_type"), texto + " " + marcaNombre)) {
        if (anadirProducto(otros, r, nombre, precio, tienda, T.soloPadel, marcaNombre || T.marca || "")) {
          tiendas.add(tienda);
          if (/\bpadel\b/.test(norm(nombre))) apuntar(col(r, "aw_deep_link"), precio);
        } else descartados++;
        continue;
      }
      const mano = aMano.get(codigo(col(r, "merchant_deep_link")));
      const marca = mano ? mano.marca : marcaNombre || marcaDe(r, nombre), modelo = mano ? mano.modelo : mayusculas(modeloDe(nombre, marca));
      const id = mano ? mano.id : clave(marca, modelo);
      if (EXCL.has(id)) continue;
      apuntar(col(r, "aw_deep_link"), precio);
      const oferta = { tienda, precio, enlace: col(r, "aw_deep_link", "link", "merchant_deep_link") };
      const g = grupos.get(id) || { id, marca, modelo, textos: [], imagen: "", ofertas: [] };
      if (mano) { g.mano = mano; g.codigo = codigo(col(r, "merchant_deep_link")); }
      g.desc = g.desc || resumen(col(r, "description", "product_short_description"));
      if (/\b(mujer|woman|wmn|w|lady)\b/.test(norm(nombre))) g.mujer = true;
      g.textos.push(texto); g.imagen = g.imagen || col(r, "aw_image_url", "merchant_image_url", "large_image", "image_link");
      const ya = g.ofertas.find(o => o.tienda === oferta.tienda);
      if (!ya) g.ofertas.push(oferta); else if (precio < ya.precio) Object.assign(ya, oferta);
      grupos.set(id, g);
    }
  } catch (e) { // nunca se escribe la URL: lleva la clave de Awin
    fallos++; console.log(`::warning::El feed ${n + 1} de ${fuentes.length} no se ha podido leer (${String(e.message).replace(/https?:\S+/g, "URL")}). Se conserva lo que había.`);
  }
  if (fallos === fuentes.length) { console.log("No se ha podido leer ningún feed: no se cambia nada."); return; }
  // Si de una tienda solo llega una marca, el feed está filtrado: que falten las demás no quiere decir que se hayan agotado
  const marcasPorTienda = a => { const m = {}; for (const [t, b] of a) (m[t] = m[t] || new Set()).add(b); return m; };
  const fueraDelFiltro = (m, t, b) => m[t] && m[t].size === 1 && !m[t].has(b);
  const marcasPalas = marcasPorTienda([...grupos.values()].flatMap(g => g.ofertas.map(o => [o.tienda, g.marca])));
  const filtrado = (antesPalas.window.PALAS || []).some(p => p.ofertas.some(o => fueraDelFiltro(marcasPalas, o.tienda, p.marca)));
  if (precios.size) {
    fs.writeFileSync(archivoHist, HIST.texto(HIST.anotar(historial, precios, hoyISO, !fallos && !filtrado)));
    console.log(`Precios apuntados en el historial: ${precios.size}`);
  }
  for (const p of otros.values()) p.antes = HIST.anterior(historial, p.enlace, p.precio, hoyISO);
  for (const [t, n] of sinPrograma) console.log(`Tienda sin añadir a TIENDAS en config.js, no se usa: ${t}, ${n} filas`);
  // Las tiendas que no vienen en estos feeds conservan sus palas (las de ejemplo, sin enlace, se van).
  // Las marcadas "manual" también, aunque su tienda venga: hay marcas que la tienda vende y no manda en el feed.
  const enFeed = new Set([...grupos.values()].flatMap(g => g.ofertas.map(o => o.tienda)));
  const conservadas = [];
  for (const p of grupos.size ? antesPalas.window.PALAS || [] : []) {
    const ofertas = (p.ofertas || []).filter(o => o.enlace && (p.manual || fallos ? !(grupos.get(p.id) || { ofertas: [] }).ofertas.some(x => x.tienda === o.tienda) : !enFeed.has(o.tienda) || fueraDelFiltro(marcasPalas, o.tienda, p.marca)));
    if (!ofertas.length || EXCL.has(p.id)) continue;
    const g = grupos.get(p.id);
    if (g) g.ofertas.push(...ofertas);
    else {
      const precio = Math.min(...ofertas.map(o => o.precio));
      conservadas.push(Object.assign({ ...p, ofertas, precio, antes: p.antes > precio ? p.antes : 0 }, CORR[p.id] || {}));
    }
  }
  // El precio anterior leído en la ficha de la tienda ("leido" = fecha) vale unos días, si el precio no ha subido
  const leida = (p, precio) => p.leido && p.antes > precio && precio <= p.precio && (Date.parse(hoyISO) - Date.parse(p.leido)) / 864e5 <= HIST.DIAS_LEIDO;
  for (const p of conservadas) if (p.leido && !leida(p, p.precio)) p.antes = 0;
  const palas = [...grupos.values()].map(g => {
    g.ofertas.sort((a, b) => a.precio - b.precio);
    const precio = g.ofertas[0].precio, c = clasificar(g.textos.join(" "), precio, g.modelo);
    const p = { id: g.id, marca: g.marca, modelo: g.modelo, ...c, nota: "", desc: g.desc, imagen: g.imagen, precio, antes: HIST.anterior(historial, g.ofertas[0].enlace, precio, hoyISO), ofertas: g.ofertas };
    if (g.mujer) p.mujer = true;
    if (g.mano) { // los datos copiados de la ficha valen más que los deducidos del texto del feed
      for (const k of ["forma", "peso", "cara", "nucleo", "tacto", "nivel", "juego", "balance", "nota"]) if (g.mano[k] && g.mano[k].length !== 0) p[k] = g.mano[k];
      if (!p.antes && leida(g.mano, precio)) Object.assign(p, { antes: g.mano.antes, leido: g.mano.leido });
      p.ficha = g.codigo; // el enlace de Awin no lleva el código, y mañana hará falta
    }
    return Object.assign(p, CORR[g.id] || {}); // tus correcciones a mano mandan
  }).concat(conservadas).sort((a, b) => a.marca.localeCompare(b.marca) || a.precio - b.precio);
  const nuevos = [...otros.values()].filter(p => !EXCL.has(p.id)).map(({ max, colores, ...p }) => ({ ...p, ...(CORR[p.id] || {}), colores: colores.size, ...(p.desc ? {} : { tonos: [...colores] }), desde: max > p.precio }));
  if (!palas.length && !nuevos.length) { console.log("::warning::Los feeds no traen palas ni productos de deporte de tus tiendas. No se cambia nada."); return; }
  const hoy = new Date().toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Madrid" });
  const aviso = "/* Archivo generado automáticamente por herramientas/importar-feed.js. No lo edites a mano:\n   para corregir o quitar algo usa config.js. */\n";
  const lista = a => "[\n" + a.map(p => "  " + JSON.stringify(p)).join(",\n") + "\n];\n";
  console.log(`Filas leídas: ${vistos} · descartadas (no son de deporte, sin stock o sin precio): ${descartados}`);
  if (palas.length) {
    fs.writeFileSync(path.join(RAIZ, "palas.js"), aviso + "window.PALAS_ACTUALIZADO = " + JSON.stringify(hoy) + ";\nwindow.PALAS = " + lista(palas));
    console.log(`Palas guardadas: ${palas.length} · sin forma reconocida: ${palas.filter(p => !p.forma).length}`);
  } else console.log("Los feeds no traen palas: palas.js se queda como está.");
  if (nuevos.length) {
    // Las tiendas que no vienen en estos feeds conservan sus productos y su fecha
    const archivo = path.join(RAIZ, "productos.js"), prev = { window: {} }; vm.createContext(prev);
    if (fs.existsSync(archivo)) vm.runInContext(fs.readFileSync(archivo, "utf8"), prev);
    const marcasOtros = marcasPorTienda([...otros.values()].map(p => [p.tienda, p.marca]));
    const guardados = (prev.window.PRODUCTOS || []).filter(p => (fallos ? !otros.has(p.id) : !tiendas.has(p.tienda) || fueraDelFiltro(marcasOtros, p.tienda, p.marca)) && !EXCL.has(p.id));
    const todos = [...nuevos, ...guardados].sort((a, b) => b.padel - a.padel || a.nombre.localeCompare(b.nombre, "es")).slice(0, MAX_PRODUCTOS);
    const fechas = Object.fromEntries([...new Set(todos.map(p => p.tienda))].map(t => [t, tiendas.has(t) ? hoy : (prev.window.PRODUCTOS_ACTUALIZADO || {})[t] || ""]));
    fs.writeFileSync(archivo, aviso + "window.PRODUCTOS_ACTUALIZADO = " + JSON.stringify(fechas) + ";\nwindow.PRODUCTOS = " + lista(todos));
    console.log(`Otros productos guardados: ${todos.length}`);
  } else console.log("Los feeds no traen otros productos: productos.js se queda como está.");
})().catch(e => { console.error("ERROR: " + e.message); process.exit(1); });
