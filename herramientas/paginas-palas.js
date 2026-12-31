/* Páginas propias de cada pala (palas/<id>.html) y listados por nivel, juego y forma (contenido/categorias-palas.js).
   Las llama crear-web.js. Devuelve las páginas y cuáles van al sitemap.
   A Google solo se le ofrece una página por modelo (los otros colores apuntan a la primera con "canonical") y
   solo si hay datos con los que comparar: las que no tienen forma ni opiniones llevan "noindex". */
const CATEGORIAS = require("../contenido/categorias-palas.js");

module.exports = ({ BP, PALAS, OPINIONES, FECHA, URL_WEB, guias, pagina }) => {
  const { esc, lab, min, eur, nombre, nivel } = BP;
  const guia = f => guias.find(g => g.archivo === f);
  const lista = a => a.length > 1 ? a.slice(0, -1).join(", ") + " y " + a[a.length - 1] : a.join("");
  const nota = `<p class="precios">Precios del ${esc(FECHA)}; manda el que marque la tienda. Enlaces de afiliado.</p>`;
  const leer = fs => { const g = [...new Set(fs)].map(guia).filter(Boolean); return g.length ? `<section><h2>Guías que te ayudan</h2><div class="guias">${g.map(g => `<a href="../guias/${g.archivo}"><h3>${esc(g.titulo)}</h3><p>${esc(g.resumen)}</p></a>`).join("")}</div></section>` : ""; };
  const migas = (nombreCat, urlCat, final) => ({ "@type": "BreadcrumbList", itemListElement: [["Palas de pádel", URL_WEB], [nombreCat, urlCat], ...(final ? [[final]] : [])].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, ...(item ? { item } : {}) })) });
  const cats = CATEGORIAS.map(c => ({ ...c, palas: PALAS.filter(c.filtro).sort((a, b) => a.precio - b.precio) })).filter(c => c.palas.length);
  const paginas = [], indexadas = [];

  /* ---------- Una pala ---------- */
  const SI = { iniciacion: "Estás empezando o juegas de vez en cuando.", intermedio: "Juegas cada semana y ya tienes los golpes básicos.", avanzado: "Tienes técnica y quieres una pala exigente.", control: "Prefieres colocar la bola a pegar fuerte.", polivalente: "Quieres una sola pala para defender y atacar.", potencia: "Te gusta rematar y acabar el punto.", blando: "Buscas un tacto cómodo, que absorba vibraciones." };
  function paraQuien(p) {
    const n = nivel(p), si = [...n, p.juego, p.tacto].map(k => SI[k]).filter(Boolean).slice(0, 4);
    const no = [
      n.length && !n.includes("iniciacion") && !n.includes("intermedio") && "Estás empezando: te costará sacarle partido.",
      n.length === 1 && n[0] === "iniciacion" && "Ya tienes buen nivel: se te quedará corta.",
      p.forma === "diamante" && "Sueles golpear descentrado: su punto dulce es pequeño y está arriba.",
      p.forma === "redonda" && "Buscas la máxima pegada en el remate.",
      p.tacto === "duro" && "Tienes molestias en el codo o el hombro."
    ].filter(Boolean);
    return si.length ? `<section class="encaja"><div><h2>Va contigo si</h2><ul class="si">${si.map(t => `<li>${t}</li>`).join("")}</ul></div>${no.length ? `<div><h2>Mejor otra si</h2><ul class="no">${no.map(t => `<li>${t}</li>`).join("")}</ul></div>` : ""}</section>` : "";
  }
  // Dónde cae su precio entre las de su mismo nivel (una por modelo, sin contar colores)
  function comparaPrecio(p) {
    const n = nivel(p)[0], otras = BP.sinRepetir(PALAS.filter(q => nivel(q).includes(n)), true).filter(q => BP.familia(q) !== BP.familia(p));
    if (!n || otras.length < 5) return "";
    const lo = Math.min(p.precio, ...otras.map(q => q.precio)), hi = Math.max(p.precio, ...otras.map(q => q.precio)), pos = Math.round((p.precio - lo) / (hi - lo || 1) * 100);
    const caras = otras.filter(q => q.precio > p.precio).length;
    return `<section><h2>¿Es cara para su nivel?</h2><p>De las ${otras.length} palas de nivel ${min(lab(n))} con las que la comparamos, <strong>${caras === 1 ? "1 cuesta más" : caras + " cuestan más"}</strong> que esta.</p>
<div class="regla" role="img" aria-label="Cuesta ${eur(p.precio)}, entre ${eur(lo)} y ${eur(hi)}"><i style="left:${pos}%"></i></div><div class="regla-t"><span>${eur(lo)}</span><span>${eur(hi)}</span></div></section>`;
  }
  function opinion(p) {
    const o = OPINIONES[p.id]; if (!o) return "";
    return `<section class="op"><h2>${o.jugadores ? "Lo que dicen los jugadores" : "Lo que dicen los análisis"}</h2><p><strong>Lo bueno:</strong> ${esc(o.bueno)}</p><p><strong>Lo malo:</strong> ${esc(o.malo)}</p>
<p class="src">${o.jugadores ? `Resumen de ${o.jugadores} opiniones de jugadores en` : "Resumen del análisis de"} <a href="${esc(o.url)}" target="_blank" rel="noopener">${esc(o.fuente)}</a>, leído el ${esc(o.fecha)}.</p></section>`;
  }
  function tabla(p, otras) {
    const col = [p, ...otras.slice(0, 2)];
    const filas = [["Forma", q => lab(q.forma)], ["Nivel", q => nivel(q).map(lab).join(" / ")], ["Juego", q => lab(q.juego)], ["Tacto", q => lab(q.tacto)], ["Peso", BP.gramos], ["Cara", q => q.cara], ["Precio", q => eur(q.precio)]].filter(([, f]) => col.some(f));
    return `<section><h2>Comparada con las más parecidas</h2><div class="scroll"><table class="comparar"><thead><tr><th></th>${col.map((q, i) => `<th>${i ? `<a href="${esc(q.id)}.html">${esc(q.modelo)}</a>` : esc(q.modelo)}</th>`).join("")}</tr></thead><tbody>${filas.map(([n, f]) => `<tr><th>${n}</th>${col.map(q => `<td>${esc(f(q) || "No lo indica")}</td>`).join("")}</tr>`).join("")}<tr><th></th>${col.map(q => `<td>${BP.boton(q, BP.oferta(q), "Ver en tienda")}</td>`).join("")}</tr></tbody></table></div>${nota}</section>`;
  }
  for (const p of PALAS) {
    const familia = PALAS.filter(q => BP.familia(q) === BP.familia(p)).sort((a, b) => a.id < b.id ? -1 : 1), primera = familia[0];
    const otras = BP.parecidas(PALAS, p), cat = cats.find(c => c.palas.includes(p)), porForma = cats.find(c => c.archivo === p.forma || c.archivo === p.forma + "s");
    const datos = [["Forma", lab(p.forma)], ["Nivel", nivel(p).map(lab).join(" / ")], ["Juego", lab(p.juego)], ["Tacto", lab(p.tacto)], ["Balance", lab(p.balance)], ["Peso", BP.gramos(p)], ["Cara", p.cara], ["Núcleo", p.nucleo]].filter(d => d[1]);
    const ruta = `palas/${p.id}.html`, completa = !!(p.forma || OPINIONES[p.id]), tienda = BP.oferta(p).tienda;
    const rasgos = [p.forma && "forma " + min(lab(p.forma)), p.tacto && "tacto " + min(lab(p.tacto)), nivel(p).length && "nivel " + min(lab(nivel(p)[0]))].filter(Boolean);
    if (completa && p === primera) indexadas.push(ruta);
    paginas.push([ruta, pagina({
      titulo: `${nombre(p)}: precio y ${OPINIONES[p.id] ? "opiniones" : "características"}`,
      descripcion: `Pala ${nombre(p)}${rasgos.length ? ": " + lista(rasgos) : ""}. Cuesta ${eur(p.precio)}. Para quién va bien y qué palas parecidas hay.`,
      ruta, canonica: `palas/${primera.id}.html`, noindex: !completa, tipo: "product", imagen: p.imagen, menu: "palas",
      datos: { "@context": "https://schema.org", "@graph": [
        { "@type": "Product", name: nombre(p), brand: { "@type": "Brand", name: p.marca }, description: p.desc || BP.describe(p), category: "Palas de pádel", ...(p.imagen ? { image: p.imagen } : {}),
          offers: { "@type": "Offer", price: p.precio, priceCurrency: "EUR", url: URL_WEB + ruta, seller: { "@type": "Organization", name: tienda } } },
        ...(cat ? [migas(cat.h1, URL_WEB + `palas/${cat.archivo}.html`, nombre(p))] : [])] },
      cuerpo: `<div class="wrap ficha">
<p class="miga"><a href="../index.html#buscador">Palas de pádel</a>${cat ? ` › <a href="${cat.archivo}.html">${esc(cat.corto)}</a>` : ""}</p>
<div class="alto"><div class="pic">${BP.etiquetas(p)}${BP.foto(p, true)}</div>
<div><h1><span class="brand">${esc(p.marca)} </span>${esc(p.modelo)}</h1>
<dl>${datos.map(([k, v]) => `<div><dt>${k}</dt><dd>${k === "Forma" && porForma ? `<a href="${porForma.archivo}.html">${esc(v)}</a>` : esc(v)}</dd></div>`).join("")}</dl>
<div class="compra">${BP.precio(p)}${p.ofertas.map(o => BP.boton(p, o, p.ofertas.length > 1 ? `Ver en ${esc(o.tienda)} · ${eur(o.precio)}` : "")).join("")}</div>
${familia.length > 1 ? `<p class="colores">También en: ${familia.filter(q => q !== p).map(q => `<a href="${esc(q.id)}.html">${esc(q.modelo)}</a>`).join(", ")}</p>` : ""}
</div></div>
${paraQuien(p)}
<section><h2>Cómo es</h2><p>${esc(p.desc || BP.describe(p))}</p>${p.desc ? `<p class="src">Descripción de ${esc(tienda || "la tienda")}</p>` : ""}</section>
${opinion(p)}${comparaPrecio(p)}
${otras.length ? tabla(p, otras) : ""}
<section><h2>Palas parecidas</h2><div class="grid">${otras.map(q => BP.tarjeta(q, "")).join("")}</div></section>
${leer([p.mujer && "palas-padel-mujer.html", BP.codoOk(p) && "pala-padel-codo-de-tenista.html", p.precio < 100 && "palas-padel-menos-de-100-euros.html", nivel(p).includes("iniciacion") && "elegir-primera-pala-padel.html", /Metalbone/.test(p.modelo) && "adidas-metalbone-hrd-o-ctrl.html", p.marca === "Adidas" && "palas-adidas-padel-cual-elegir.html", p.marca === "Bullpadel" && "palas-bullpadel-cual-elegir.html", "pala-redonda-lagrima-o-diamante.html"].filter(Boolean)).replace(/((?:<a [\s\S]*?<\/a>){3})[\s\S]*?<\/div>/, "$1</div>")}
</div>
<div class="fija"><span class="price">${eur(p.precio)}</span>${BP.boton(p)}</div>`
    })]);
  }

  /* ---------- Listados ---------- */
  // Listado repartido en apartados, con la más barata de cada tipo y una tabla por marca
  function conApartados({ palas, apartados: { GRUPOS, NECESIDADES, CONSEJOS }, guias: [g] }) {
    const enlace = p => `<a href="${esc(p.id)}.html">${esc(nombre(p))}</a>`;
    const grupos = GRUPOS.map(g => ({ ...g, palas: palas.filter(g.filtro) })).filter(g => g.palas.length);
    const baratas = NECESIDADES.map(([t, f]) => [t, palas.find(f)]).filter(([, p]) => p);
    const marcas = Object.entries(palas.reduce((m, p) => { (m[p.marca] = m[p.marca] || []).push(p); return m; }, {})).sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], "es"));
    return `<nav class="atajos" aria-label="Apartados">${grupos.map(g => `<a href="#${g.id}">${esc(g.corto)} (${g.palas.length})</a>`).join("")}</nav>
${guia(g) ? `<p class="duda">¿Dudas con la forma? Lee <a href="../guias/${g}">${esc(min(guia(g).titulo))}</a>.</p>` : ""}
<section><h2>La más barata según lo que buscas</h2><table class="estrecha"><thead><tr><th>Buscas</th><th>La más barata</th><th>Precio</th></tr></thead><tbody>${baratas.map(([t, p]) => `<tr><td>${esc(t)}</td><td>${enlace(p)}</td><td><strong>${eur(p.precio)}</strong></td></tr>`).join("")}</tbody></table>
<p class="precios">Entre las palas de las que tenemos ese dato. Precios del ${esc(FECHA)}.</p></section>
<section class="consejos">${CONSEJOS.map(([t, x]) => `<div><h2>${esc(t)}</h2><p>${esc(x)}</p></div>`).join("")}</section>
${grupos.map(g => `<section id="${g.id}"><h2>${esc(g.h2)}</h2><p>${esc(g.intro)}</p><div class="grid">${BP.sinRepetir(g.palas).map(p => BP.tarjeta(p, "")).join("\n")}</div></section>`).join("\n")}
${nota}
<section><h2>Por marca</h2><table class="estrecha"><thead><tr><th>Marca</th><th>Palas</th><th>La más barata</th><th>Precio</th></tr></thead><tbody>${marcas.map(([m, l]) => `<tr><td>${esc(m)}</td><td>${l.length}</td><td><a href="${esc(l[0].id)}.html">${esc(l[0].modelo)}</a></td><td>${eur(l[0].precio)}</td></tr>`).join("")}</tbody></table></section>`;
  }
  for (const c of cats) {
    const ruta = `palas/${c.archivo}.html`, orden = BP.sinRepetir(c.palas), [lo, hi] = [c.palas[0].precio, c.palas[c.palas.length - 1].precio];
    indexadas.push(ruta);
    paginas.push([ruta, pagina({
      titulo: c.seo, descripcion: c.descripcion, ruta, tipo: "website", menu: "palas",
      datos: { "@context": "https://schema.org", ...migas(c.h1, "") },
      cabecera: `<p class="miga"><a href="../index.html#buscador">Palas de pádel</a> ›</p><h1>${esc(c.h1)}</h1><p>${esc(c.intro)}</p><p>${c.palas.length === 1 ? "1 pala" : c.palas.length + " palas"}, ${lo === hi ? eur(lo) : `de ${eur(lo)} a ${eur(hi)}`}.</p>`,
      cuerpo: `<div class="wrap lista">
${c.apartados ? conApartados(c) : `<section class="consejos">${c.consejos.map(([t, x]) => `<div><h2>${esc(t)}</h2><p>${esc(x)}</p></div>`).join("")}</section>
<div class="grid">${orden.map(p => BP.tarjeta(p, "", "", "h3")).join("\n")}</div>
${nota}`}
<section><h2>Afina la búsqueda</h2><div class="atajos">${cats.filter(o => o !== c).map(o => `<a href="${o.archivo}.html">${esc(o.corto)}</a>`).join("")}<a href="../index.html#buscador">Todos los filtros</a></div></section>
${leer(c.guias)}
</div>`
    })]);
  }
  return { paginas, indexadas, cats };
};
