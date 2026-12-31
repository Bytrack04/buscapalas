/* Apartados de palas/diamante.html. La lista llega ordenada de más barata a más cara.
   Los precios y las palas salen solos: no los escribas en el texto.
   La diferencia entre formas se explica en la guía pala-redonda-lagrima-o-diamante, no aquí. */
const facil = p => p.nivel.includes("iniciacion") || p.nivel.includes("intermedio");
const carbono = p => /^carbono/i.test(p.cara || "");

const GRUPOS = [
  { id: "intermedio", corto: "Nivel intermedio", h2: "Palas de diamante para nivel intermedio", intro: "Las que la marca o la tienda da para nivel intermedio, más alguna de iniciación. Son las más lógicas si es tu primera diamante.", filtro: facil },
  { id: "avanzado-hasta-150", corto: "Avanzado, hasta 150 €", h2: "Avanzadas hasta 150 €", intro: "Gamas altas de temporadas pasadas y versiones sencillas de las gamas nuevas.", filtro: p => !facil(p) && p.precio <= 150 },
  { id: "avanzado-hasta-250", corto: "Avanzado, de 150 a 250 €", h2: "Avanzadas de 150 a 250 €", intro: "Aquí conviene comparar la versión de este año con la anterior de la misma pala.", filtro: p => !facil(p) && p.precio > 150 && p.precio <= 250 },
  { id: "avanzado-mas-de-250", corto: "Avanzado, más de 250 €", h2: "Avanzadas de más de 250 €", intro: "Las gamas más altas de cada marca.", filtro: p => !facil(p) && p.precio > 250 }
];

// Lo que se busca y la condición. Sale la más barata que la cumple.
const NECESIDADES = [
  ["La más barata", () => true],
  ["Nivel intermedio", p => p.nivel.includes("intermedio")],
  ["Nivel avanzado", p => p.nivel.includes("avanzado")],
  ["Tacto blando", p => p.tacto === "blando"],
  ["Tacto duro", p => p.tacto === "duro"],
  ["Cara de carbono", carbono],
  ["Ligera, 360 g como mucho", p => p.peso && p.peso[1] <= 360],
  ["Modelo de 2027", p => /\b2027\b/.test(p.modelo)]
];

const CONSEJOS = [
  ["Qué es una pala de diamante", "La que es más ancha por arriba. El punto dulce y el peso quedan cerca de la punta, y eso ayuda a pegar más fuerte en el remate."],
  ["Para quién es", "Para quien ya remata con técnica, juega cerca de la red y quiere acabar el punto."],
  ["Cuándo elegir otra", "Si estás empezando, defiendes mucho o te molesta el codo. Perdona poco los golpes descentrados y es más lenta en defensa."],
  ["Blanda o dura", "Con goma blanda la bola sale con menos esfuerzo y vibra menos. La dura pide golpear más fuerte y más limpio."]
];

module.exports = { GRUPOS, NECESIDADES, CONSEJOS };
