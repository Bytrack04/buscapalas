/* Ropa y material: categorías y nombres limpios. Lo usan productos.html y crear-web.js. productos.js se regenera
   cada día: todo el orden sale de aquí, no de ese archivo. */
window.EQUIPO = (() => {
  const TIPOS = {zapatillas:"Zapatillas",paleteros:"Paleteros",mochilas:"Mochilas y bolsas",pelotas:"Pelotas",grips:"Grips y protectores",camisetas:"Camisetas y polos",pantalones:"Pantalones y mallas",faldas:"Faldas y vestidos",sudaderas:"Sudaderas y chaquetas",sujetadores:"Sujetadores deportivos",calcetines:"Calcetines",accesorios:"Gorras, toallas y muñequeras",botellas:"Botellas y shakers",entrenamiento:"Material para entrenar"};
  const plano = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  const PRENDA = /^(.+?) (camiseta(?: de tirantes)?|sudadera|chaqueta|polo|top|pantal[oó]n(?: corto| de ch[aá]ndal)?|leggings?|mallas?|shorts?|sujetador(?: deportivo)?)$/i;
  // "Camiseta de tenis y pádel de hombre FREELIFT" → "Camiseta Freelift": marca, público y uso ya salen aparte
  function titulo(p){
    let t = p.nombre.replace(/\b(de )?(tenis y p[aá]del|p[aá]del)(?![a-záéíóúñ])/gi," ").replace(/ (?:de|para) (hombre|mujer|niñ[oa]s?)(?![a-záéíóúñ])/gi," ").replace(/ unisex\b/gi," ")
      .replace(/ (?:con la marca|de) (?:MP|Myprotein)\b/gi," ").replace(/^MP (?:Hombre|Mujer)?/," ").replace(/\s+/g," ").trim();
    if (/^MP /.test(p.nombre)) t = t.replace(PRENDA,"$2 $1");
    t = t.replace(/[A-ZÁÉÍÓÚÑ]{4,}/g, w => w[0]+w.slice(1).toLowerCase()).replace(/ ,/g,",").replace(/([a-z])- /g,"$1 ").trim() || p.nombre;
    return t[0].toUpperCase()+t.slice(1);
  }
  const preparar = lista => lista.map(p => { const n = plano(p.nombre); return {...p,
    cat: p.tipo==="paleteros" && !/paletero|raquetero/.test(n) ? "mochilas" : p.tipo,
    para: /\b(nin[oa]s?|kids|junior|infantil)\b/.test(n) ? "ninos" : p.genero,
    marca: p.marca || p.tienda.replace(/ ES$/,""), titulo: titulo(p), rebaja: p.antes>p.precio ? 1-p.precio/p.antes : 0}; });
  return {TIPOS, plano, preparar};
})();
