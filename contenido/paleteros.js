/* Textos y apartados de equipo/paleteros-y-mochilas-de-padel.html. Los productos, los precios y las tablas salen
   solos de productos.js: no los escribas en el texto. La duda de cuál elegir se responde en la guía
   paletero-o-mochila-de-padel.html; aquí va la lista, para que las dos páginas no compitan en Google. */
const nombre = p => p.nombre.toLowerCase();
// Lo que se enseña en cada ficha: solo si lo dice la descripción de la tienda
const RASGOS = [
  ["Bolsillo térmico", /t[eé]rmic|thermofoil/i],
  ["Hueco para zapatillas", /zapatill|calzado/i],
  ["Sitio para el portátil", /port[aá]til|ordenador/i]
];
const con = (...r) => p => r.every(x => p.rasgos.includes(x));
const esAccesorio = p => /neceser|zapatillero/.test(nombre(p));
const GRUPOS = [
  { id: "paleteros", h2: "Paleteros de pádel", corto: "Paleteros", intro: "Para llevar varias palas, la ropa y el calzado. También los verás como raqueteros.", filtro: p => p.cat === "paleteros" },
  { id: "mochilas", h2: "Mochilas de pádel", corto: "Mochilas", intro: "Para una pala y lo justo. Van a la espalda y sirven también para el trabajo o la uni.", filtro: p => /mochila/.test(nombre(p)) },
  { id: "bolsas", h2: "Bolsas de pádel", corto: "Bolsas", intro: "Tipo bolsa de deporte, con mucho sitio para la ropa.", filtro: p => p.cat !== "paleteros" && !/mochila/.test(nombre(p)) && !esAccesorio(p) },
  { id: "accesorios", h2: "Neceseres y zapatilleros", corto: "Neceseres y zapatilleros", intro: "Para separar el calzado o lo de la ducha dentro de la bolsa que ya tienes.", filtro: esAccesorio }
];
// "Lo más barato según lo que necesitas": coge el de menor precio de cada grupo con esos rasgos
const NECESIDADES = [
  ["Un paletero sencillo", "paleteros", con()],
  ["Un paletero con bolsillo térmico", "paleteros", con("Bolsillo térmico")],
  ["Un paletero con térmico y hueco para zapatillas", "paleteros", con("Bolsillo térmico", "Hueco para zapatillas")],
  ["Una mochila", "mochilas", con()],
  ["Una mochila con sitio para el portátil", "mochilas", con("Sitio para el portátil")],
  ["Una mochila con hueco para zapatillas", "mochilas", con("Hueco para zapatillas")],
  ["Una bolsa", "bolsas", con()]
];
const CONSEJOS = [
  ["Cuenta tus palas", "Con una te basta una mochila o un paletero pequeño. Con dos o más, busca un paletero con dos bolsillos laterales."],
  ["Térmico, si se queda en el coche", "El calor ablanda la goma de la pala. Si vas de casa a la pista, puedes ahorrártelo."],
  ["Las zapatillas, aparte", "Un hueco con rejilla ventila y no mancha la ropa. Si el tuyo no lo tiene, un zapatillero hace lo mismo."]
];
module.exports = { RASGOS, GRUPOS, NECESIDADES, CONSEJOS, esAccesorio };
