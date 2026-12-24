/* =====================================================================
   BUSCAPALAS · Configuración (este archivo SÍ lo puedes editar)
   ---------------------------------------------------------------------
   Las palas y los precios NO se escriben a mano: salen de los feeds de
   Awin y se guardan solos en palas.js cada día.

   Aquí solo pones:
   - CORRECCIONES: si el importador clasifica mal una pala, la corriges
     aquí y tu corrección se mantiene en todas las actualizaciones.
     La clave es el "id" de la pala (lo ves en palas.js).
   - EXCLUIR: ids de palas o productos que no quieres mostrar (los de
     productos los ves en productos.js).
   - CATEGORIAS_TIENDA: botones que llevan a una sección de una tienda con
     tu enlace de afiliado. Sirve para tiendas sin feed.
   ===================================================================== */
window.CONFIG = {
  URL_WEB: "https://bytrack04.github.io/buscapalas/",   // cámbiala aquí (y en los "canonical" de index.html y productos.html) si compras un dominio
  VERIFICACION_GOOGLE: "",   // el código que da Google Search Console, solo lo que va en content="..."
  CORRECCIONES: {
    // "nox-at10-genius-18k-2026": { forma: "lagrima", nivel: ["avanzado"], tacto: "duro" },
    // "bullpadel-vertex-04-2025": { nota: "Pegada máxima en el remate; exige buen brazo." }
  },
  EXCLUIR: [
    // "marca-modelo-que-no-quiero"
  ],
  CATEGORIAS_TIENDA: {
    tienda: "El Corte Inglés",
    awinmid: 13075,       // número de la tienda en Awin
    awinaffid: 2600377,   // tu número de afiliado en Awin
    categorias: [
      { nombre: "Zapatillas de pádel", texto: "Para moverte seguro en la pista", url: "https://www.elcorteingles.es/deportes/padel/zapatillas/" },
      { nombre: "Paleteros", texto: "Para llevar palas, ropa y calzado", url: "https://www.elcorteingles.es/deportes/padel/paleteros/" },
      { nombre: "Pelotas", texto: "Botes para partidos y entrenos", url: "https://www.elcorteingles.es/deportes/padel/pelotas/" },
      { nombre: "Grips y overgrips", texto: "Mejor agarre por pocos euros", url: "https://www.elcorteingles.es/deportes/padel/grips-padel/" },
      { nombre: "Ropa de mujer", texto: "Faldas, camisetas y vestidos", url: "https://www.elcorteingles.es/deportes/padel/ropa/mujer/" },
      { nombre: "Ropa de hombre", texto: "Camisetas, pantalones y polos", url: "https://www.elcorteingles.es/deportes/padel/ropa/hombre/" },
      { nombre: "Mochilas", texto: "Más ligeras que un paletero", url: "https://www.elcorteingles.es/deportes/padel/mochilas/" },
      { nombre: "Accesorios", texto: "Complementos para la pista", url: "https://www.elcorteingles.es/deportes/padel/accesorios-padel/" }
    ]
  }
};
