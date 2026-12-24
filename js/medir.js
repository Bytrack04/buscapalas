/* =====================================================================
   BUSCAPALAS · Marca los enlaces de Awin para saber qué página vende
   ---------------------------------------------------------------------
   A cada enlace de afiliado se le añade, al publicar o al pulsarlo:
   - clickref:  la página donde está ("guia-suela-zapatillas-padel",
                "pala-adidas-drive-light-3-4", "portada-buscador"...).
                Sale en Awin > Informes > Referencias de clic.
   - clickref2: el producto pulsado. Awin no lo enseña en ese informe, solo
                al exportar las ventas.
   Solo dice qué página y qué producto son: nada de quien visita la web.
   palas.js y productos.js no se tocan, así que la actualización diaria no
   borra las marcas. Las páginas nuevas se marcan solas con su nombre.

   Los enlaces escritos en el HTML los marca crear-web.js. Los que pinta el
   navegador se marcan al pulsarlos: la zona sale de data-medir="nombre" en
   cualquier elemento que los contenga y, si no hay, del nombre de la página.
   ===================================================================== */
window.MEDIR = (() => {
  const AWIN = /^https?:\/\/(?:www\.)?awin1\.com\/\w+\.php\?/i;
  const MAX = 50; // Awin corta ahí las referencias y juntaría las que empiezan igual
  const limpio = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, MAX).replace(/^-|-$/g, "");
  const NOMBRES = { "": "portada", index: "portada", productos: "ropa-y-material" };
  const CARPETAS = { guias: "guia-", palas: "pala-", equipo: "equipo-" };
  // "guias/suela-zapatillas-padel.html" → "guia-suela-zapatillas-padel". listado: página de palas que junta varias
  function pagina(ruta, listado) {
    const [archivo, carpeta] = ruta.split("/").reverse(), n = archivo.replace(/\.html$/, "");
    return limpio(carpeta in CARPETAS ? (listado ? "lista-" : CARPETAS[carpeta]) + n : NOMBRES[n] ?? n);
  }
  function marcar(url, donde, producto) {
    if (!AWIN.test(url) || /[?&]clickref=/.test(url) || !limpio(donde)) return url;
    const que = limpio(String(producto || "").replace(/^(el-corte-ingles|myprotein-es)-/, ""));
    // Va delante de los demás datos: Awin pide que la dirección de la tienda (ued) quede al final
    return url.replace("?", `?clickref=${limpio(donde)}${que ? "&clickref2=" + que : ""}&`);
  }
  // Todos los enlaces de una página ya escrita
  const marcarHtml = (html, donde) => html.replace(/<a\s[^>]*>/g, a => a.replace(/(\shref=")([^"]+)"/, (todo, antes, url) =>
    AWIN.test(url) ? `${antes}${marcar(url.replace(/&amp;/g, "&"), donde, (a.match(/\sdata-producto="([^"]*)"/) || [])[1]).replace(/&/g, "&amp;")}"` : todo));

  if (typeof document !== "undefined") {
    const alPulsar = e => {
      const a = e.target.closest && e.target.closest("a[href]");
      if (!a || !AWIN.test(a.href)) return;
      const zona = a.closest("[data-medir]");
      a.href = marcar(a.href, zona ? zona.dataset.medir : pagina(location.pathname), a.dataset.producto);
    };
    // pointerdown llega antes de abrir en otra pestaña o copiar el enlace; click cubre el teclado
    for (const t of ["pointerdown", "click"]) document.addEventListener(t, alPulsar, true);
  }
  return { pagina, marcar, marcarHtml };
})();
