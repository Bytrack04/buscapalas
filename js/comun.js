/* =====================================================================
   BUSCAPALAS · Lo que comparten el buscador (navegador) y crear-web.js (Node)
   Nombres, tarjeta de una pala, parecidas y recomendación. Usa palas.js tal
   como sale del importador: aquí no se guarda ningún dato de ninguna pala.
   ===================================================================== */
window.BP = (() => {
  const L = { iniciacion: "Iniciación", intermedio: "Intermedio", avanzado: "Avanzado", redonda: "Redonda", lagrima: "Lágrima", diamante: "Diamante", control: "Control", polivalente: "Polivalente", potencia: "Potencia", blando: "Blando", medio: "Medio", duro: "Duro", bajo: "Bajo", alto: "Alto" };
  const COLOR = { Nox: "#e23b2e", Bullpadel: "#1d1d1d", Adidas: "#1c2430", Head: "#1e88e5", Babolat: "#e0b400", Siux: "#7b2fd0", Starvie: "#0aa37f", Wilson: "#d0021b", "Drop Shot": "#ff7a00", "Vibor-A": "#2f8f2f", "Royal Padel": "#b8860b" };
  const SILUETA = {
    redonda: "M50 8C79 8 94 30 94 56C94 82 74 99 59 106L58 152H42L41 106C26 99 6 82 6 56C6 30 21 8 50 8Z",
    lagrima: "M50 5C73 5 92 18 93 44C94 72 72 96 59 106L58 152H42L41 106C28 96 6 72 7 44C8 18 27 5 50 5Z",
    diamante: "M50 4C60 4 88 16 94 38C98 58 76 92 59 106L58 152H42L41 106C24 92 2 58 6 38C12 16 40 4 50 4Z"
  };
  const lab = v => L[v] || "";
  const min = s => s ? s[0].toLowerCase() + s.slice(1) : "";
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const eur = n => n.toLocaleString("es-ES", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + "\u00a0€";
  const nombre = p => p.marca + " " + p.modelo;
  const gramos = p => p.peso ? (p.peso[0] === p.peso[1] ? p.peso[0] : p.peso[0] + "–" + p.peso[1]) + " g" : "";
  const codoOk = p => p.tacto === "blando" || (p.tacto === "medio" && !!p.peso && p.peso[1] <= 370 && p.forma !== "diamante");
  const oferta = p => (p.ofertas || [])[0] || {};
  const nivel = p => p.nivel || [];

  // La misma pala en otro color o con otra bandera es la misma familia: "Match Black 2026" y "Match Black Lime 2026"
  const familia = p => (p.marca + " " + p.modelo).toLowerCase().replace(/(copa del mundo \d{4}).*/, "$1")
    .replace(/\b(black|blue|lime|red|white|pink|green|orange|yellow|grey|gray|silver|gold|marine|negr[ao]|azul|roj[ao]|blanc[ao]|rosa|verde)\b/g, " ").replace(/\s+/g, " ").trim();
  // Deja una de cada familia delante y el resto de colores detrás, sin quitar ninguna
  function sinRepetir(lista, soloUna) {
    const vistas = new Set(), una = [], resto = [];
    for (const p of lista) { const f = familia(p); (vistas.has(f) ? resto : una).push(p); vistas.add(f); }
    return soloUna ? una : una.concat(resto);
  }

  const dibujo = (forma, color) => `<svg viewBox="0 0 100 160" aria-hidden="true"><path d="${SILUETA[forma] || SILUETA.lagrima}" fill="${color || "#1c2430"}"/><path d="M36 32h30M29 42h44M25 52h52M29 62h44M33 72h36M41 82h20" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3.6" stroke-linecap="round" stroke-dasharray="0 8"/><rect x="41" y="116" width="18" height="37" rx="4" fill="#fff" stroke="${color || "#1c2430"}" stroke-width="1.5"/><path d="M42 126l16-5M42 135l16-5M42 144l16-5" stroke="${color || "#1c2430"}" stroke-width="1.5"/></svg>`;
  const foto = (p, ya) => p.imagen
    ? `<img src="${esc(p.imagen)}" alt="Pala de pádel ${esc(nombre(p))}" width="200" height="200"${ya ? "" : ' loading="lazy"'} data-forma="${p.forma || ""}" data-color="${COLOR[p.marca] || ""}">`
    : dibujo(p.forma, COLOR[p.marca]);
  const precio = p => `<span class="price">${(p.ofertas || []).length > 1 ? "<small>desde </small>" : ""}${eur(p.precio)}${p.antes > p.precio ? ` <s>${eur(p.antes)}</s>` : ""}</span>`;
  const boton = (p, o = oferta(p), texto) => o.enlace ? `<a class="btn go" href="${esc(o.enlace)}" data-producto="${esc(p.id)}" target="_blank" rel="sponsored noopener" aria-label="Ver ${esc(nombre(p))} en ${esc(o.tienda)}">${texto || "Ver en " + esc(o.tienda)}</a>` : "";
  const rebaja = p => p.antes > p.precio ? Math.round(100 - p.precio / p.antes * 100) : 0;
  const etiquetas = p => `${rebaja(p) ? `<span class="tag off">-${rebaja(p)} %</span>` : ""}${codoOk(p) ? '<span class="tag">Cuida el codo</span>' : ""}`;
  // base: "palas/" desde la portada, "" desde otra página de palas. pie: lo que el buscador añade debajo
  const tarjeta = (p, base, pie = "", h = "h3") => `<article class="card"><a class="pic" href="${base}${esc(p.id)}.html" tabindex="-1" aria-hidden="true">${etiquetas(p)}${foto(p)}</a>
<div class="brand">${esc(p.marca)}</div><${h}><a href="${base}${esc(p.id)}.html">${esc(p.modelo)}</a></${h}>
<p class="datos">${[lab(p.forma), nivel(p).map(lab).join(" / "), lab(p.juego), p.tacto && "Tacto " + min(lab(p.tacto)), gramos(p)].filter(Boolean).map(esc).join(" · ")}</p>
<div class="foot">${precio(p)}${boton(p)}</div>${pie}</article>`;

  const POR_FORMA = { redonda: "Forma redonda: el punto dulce es grande y perdona los golpes descentrados.", lagrima: "Forma lágrima: término medio entre control y pegada.", diamante: "Forma diamante: el peso va arriba y ayuda en el remate." };
  const POR_JUEGO = { control: "Pensada para colocar la bola.", polivalente: "Sirve para defender y para atacar.", potencia: "Pensada para pegar fuerte." };
  function motivos(p, r = {}) {
    return [
      r.nivel && nivel(p).includes(r.nivel) && "Es de nivel " + min(lab(r.nivel)) + ".",
      POR_FORMA[p.forma], p.tacto === "blando" && "Tacto blando: absorbe más las vibraciones.",
      (!r.juego || p.juego === r.juego) && POR_JUEGO[p.juego]
    ].filter(Boolean).slice(0, 3);
  }

  const anio = p => +(p.modelo.match(/\b20\d\d\b/) || [0])[0];
  const FORMA_DE = { control: "redonda", polivalente: "lagrima", potencia: "diamante" };
  // r = {nivel, juego, codo, tope}. Nivel y codo (blanda y sin forma de diamante) no se aflojan nunca; si nada baja del tope, se dice y sale lo más barato.
  function recomendar(palas, r, opiniones = {}) {
    const valen = sinRepetir(palas.filter(p => oferta(p).enlace && nivel(p).includes(r.nivel) && (!r.codo || (codoOk(p) && p.forma !== "diamante"))).sort((a, b) => a.precio - b.precio), true);
    let lista = valen.filter(p => !r.tope || p.precio <= r.tope);
    const pasado = !lista.length && valen.length > 0;
    if (pasado) lista = valen.slice(0, 1);
    const puntos = p => (p.juego === r.juego ? 4 : 0) + (nivel(p).length === 1 ? 1 : 0) + (p.forma === FORMA_DE[r.juego] ? 2 : p.forma === "lagrima" ? 1 : 0) + (p.tacto ? .5 : 0) + (opiniones[p.id] ? 1 : 0) + (rebaja(p) ? .5 : 0) + (anio(p) >= 2026 ? .5 : 0) - p.precio / 400;
    lista.sort((a, b) => puntos(b) - puntos(a));
    const [mejor, ...otras] = lista; if (!mejor) return { total: 0 };
    const menos = otras.find(p => p.precio < mejor.precio), mas = otras.find(p => p.precio > mejor.precio);
    return { mejor, menos, mas, pasado, total: lista.length };
  }
  function parecidas(palas, p, n = 4) {
    const cerca = q => (q.forma && q.forma === p.forma ? 2 : 0) + (q.juego && q.juego === p.juego ? 2 : 0) + (nivel(q).some(v => nivel(p).includes(v)) ? 2 : 0) + (q.tacto && q.tacto === p.tacto ? 1 : 0) - 3 * Math.abs(Math.log(q.precio / p.precio));
    return sinRepetir(palas.filter(q => familia(q) !== familia(p) && oferta(q).enlace).sort((a, b) => cerca(b) - cerca(a)), true).slice(0, n);
  }
  // Sin descripción de la tienda se escribe una con los datos de la pala, sin nada deducido
  function describe(p) {
    const pega = [p.cara ? "cara de " + min(p.cara) : "", p.nucleo ? "núcleo de " + p.nucleo.toLowerCase().replace(/eva/, "EVA") : ""].filter(Boolean).join(" y ");
    return `Pala de pádel ${nombre(p)}${p.forma ? " de forma " + min(lab(p.forma)) : ""}${pega ? ", con " + pega : ""}. ${p.peso ? "Pesa " + gramos(p).replace(/^(\d+)–/, "de $1 a ") + ". " : ""}${p.nota ? p.nota + " " : ""}Cuesta ${eur(p.precio)}.`;
  }

  if (typeof document !== "undefined") { // si la foto de la tienda no carga, se dibuja la pala
    const cambia = i => { if (i.dataset && "forma" in i.dataset) i.outerHTML = dibujo(i.dataset.forma, i.dataset.color); };
    document.addEventListener("error", e => cambia(e.target), true);
    document.querySelectorAll("img[data-forma]").forEach(i => { if (i.complete && !i.naturalWidth && i.loading !== "lazy") cambia(i); });
  }
  return { L, lab, min, esc, eur, nombre, gramos, codoOk, oferta, nivel, familia, sinRepetir, dibujo, foto, precio, boton, rebaja, etiquetas, tarjeta, motivos, recomendar, parecidas, describe };
})();
