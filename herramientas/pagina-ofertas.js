/* Página de ofertas (ofertas.html) y su resumen en la portada. La llama crear-web.js.
   Solo salen productos de pádel con precio anterior comprobado: el que calcula historial.js o, si aún no lo sabe,
   el que leímos en la ficha de la tienda hace pocos días ("leido"). Si no hay ninguno, lo dice. */
const { DIAS_LEIDO } = require("./historial.js");

module.exports = ({ BP, PALAS, MATERIAL, FECHA, URL_WEB, hoy, inicio, fechaLarga, cats, equipo, tarjetaEquipo, pagina }) => {
  const { esc, eur } = BP;
  const dias = f => (Date.parse(hoy) - Date.parse(f)) / 864e5;
  const palas = BP.sinRepetir(PALAS.filter(p => BP.rebaja(p) && (p.leido ? dias(p.leido) <= DIAS_LEIDO : !p.manual)).sort((a, b) => BP.rebaja(b) - BP.rebaja(a) || a.precio - b.precio));
  const rebajado = MATERIAL.filter(p => p.rebaja).sort((a, b) => b.rebaja - a.rebaja || a.precio - b.precio);
  const grupos = [["Zapatillas rebajadas", ["zapatillas"]], ["Paleteros y mochilas rebajados", ["paleteros", "mochilas"]], ["Ropa rebajada", ["camisetas", "faldas", "pantalones", "sudaderas", "sujetadores", "calcetines"]]];
  const resto = rebajado.filter(p => !grupos.some(g => g[1].includes(p.cat)));
  const total = palas.length + rebajado.length;

  // De la campaña de Navidad a finales de febrero se habla de rebajas; el resto del año, de ofertas
  const [anio, mes, d] = hoy.split("-").map(Number), rebajas = mes <= 2 || (mes === 12 && d >= 20), temporada = mes === 12 ? anio + 1 : anio;
  const h1 = rebajas ? "Rebajas de enero en pádel" : "Ofertas de pádel";
  const seccion = (titulo, tarjetas) => tarjetas.length ? `<section><h2>${titulo}</h2><div class="grid">${tarjetas.join("\n")}</div></section>` : "";
  const niveles = ["iniciacion", "intermedio", "avanzado"], baratas = [];
  for (const n of niveles) baratas.push(...BP.sinRepetir(PALAS.filter(p => BP.nivel(p)[0] === n && !palas.includes(p) && !p.manual).sort((a, b) => a.precio - b.precio), true).slice(0, 2));
  const aMano = palas.filter(p => p.leido).map(p => p.leido).sort()[0], pocos = inicio && dias(inicio) < 30;

  const html = pagina({
    titulo: rebajas ? `Rebajas de enero ${temporada} en palas y material de pádel` : "Ofertas en palas y material de pádel: bajadas de precio reales",
    descripcion: "Palas, zapatillas, ropa y paleteros de pádel que han bajado de precio de verdad. Comparamos cada día el precio con el de los 30 días anteriores.",
    ruta: "ofertas.html", tipo: "website", menu: "ofertas", base: "",
    cabecera: `<h1>${h1}</h1><p>Solo lo que ha bajado de precio de verdad. Lo comprobamos cada día.</p><p>${total ? `Hoy hay ${total === 1 ? "1 producto rebajado" : total + " productos rebajados"}.` : "Hoy no hay ninguna bajada comprobada. Vuelve a mirar mañana."}</p>`,
    cuerpo: `<div class="wrap lista ofertas">
${seccion("Palas rebajadas", palas.map(p => BP.tarjeta(p, "palas/")))}
${grupos.map(([t, c]) => seccion(t, rebajado.filter(p => c.includes(p.cat)).map(tarjetaEquipo))).join("\n")}
${seccion(total > resto.length ? "Más material rebajado" : "Material rebajado", resto.map(tarjetaEquipo))}
${total ? `<p class="precios">Precios del ${esc(FECHA)}; manda el que marque la tienda. Enlaces de afiliado.</p>` : ""}
${palas.length < 8 ? seccion("Las más baratas de cada nivel, sin rebaja", baratas.map(p => BP.tarjeta(p, "palas/"))) + (total ? "" : `<p class="precios">Precios del ${esc(FECHA)}; manda el que marque la tienda. Enlaces de afiliado.</p>`) : ""}
<section class="consejos"><div><h2>Cómo sabemos que es una rebaja</h2><p>Apuntamos el precio de cada producto todos los días. El precio tachado es el más bajo que tuvo en los 30 días antes de bajar, no el recomendado por la marca.${pocos ? ` Empezamos a apuntarlos el ${fechaLarga(inicio)}.` : ""}${aMano ? `${palas.filter(p => p.leido).length === 1 ? " En una pala" : ` En ${palas.filter(p => p.leido).length} palas`} que llevamos poco tiempo siguiendo, el tachado es el precio anterior que marcaba la tienda el ${fechaLarga(aMano)}.` : ""}</p></div>
<div><h2>Cuándo bajan los precios</h2><p>Cada tienda elige sus fechas. En enero muchas empiezan alrededor de Reyes y algunas vuelven a bajar más adelante, cuando ya quedan menos modelos.</p></div>
<div><h2>Mira si es para ti</h2><p>Una pala rebajada que no va con tu nivel sale cara. <a href="index.html#quiz">Contesta cuatro preguntas</a> y te decimos cuál te encaja.</p></div></section>
<section><h2>Sigue mirando</h2><div class="atajos">${cats.map(c => `<a href="palas/${c.archivo}.html">${esc(c.corto)}</a>`).join("")}${equipo.map(e => `<a href="equipo/${e.archivo}.html">${esc(e.corto)}</a>`).join("")}</div></section>
</div>`
  });
  // En la portada, las cuatro mejores; sin ofertas no sale nada
  const mejores = [...palas.slice(0, 4).map(p => BP.tarjeta(p, "palas/")), ...rebajado.map(tarjetaEquipo)].slice(0, 4);
  const portada = total ? `<section class="sec wrap"><h2>${mes === 12 ? "Ya rebajado" : h1}</h2><div class="grid">${mejores.join("\n")}</div><p style="margin:18px 0 0"><a class="btn" href="ofertas.html">${total > mejores.length ? `Ver las ${total} ofertas` : "Ver todas las ofertas"}</a></p></section>` : "";
  return { html, portada, total };
};
