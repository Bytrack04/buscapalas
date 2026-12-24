/* Historial de precios (historial.json). Lo usa importar-feed.js para saber si algo está rebajado de verdad:
   los feeds de Awin no traen un precio anterior, así que se apunta el de cada día y se compara.
   Formato: { "número de producto en Awin": [["AAAA-MM-DD", precio], ...] }. Solo se apunta cuando el precio cambia;
   un 0 significa que ese día dejó de estar a la venta. */
const VENTANA = 30;      // el precio anterior es el más bajo de los 30 días previos a la bajada
const DIAS_MINIMOS = 3;  // días que tenemos que haber visto el producto antes de la bajada
const DURACION = 60;     // pasado este tiempo ya no es una oferta, es su precio
const HUECO = 7;         // una falta más corta se ignora: suele ser una talla que se agota y vuelve
const OLVIDAR = 60;      // días que se guarda un producto que ya no se vende
const DESCUENTO = 0.05;  // por debajo no se anuncia

const DIAS_LEIDO = 10;   // un precio anterior leído a mano en la tienda deja de anunciarse después

const dia = f => Date.parse(f + "T00:00:00Z") / 864e5;
// El número del producto va en el enlace de Awin. Es de una talla y color concretos, así que
// un color más barato que aparece nuevo no se confunde con una bajada.
const clave = enlace => (String(enlace || "").match(/awin1\.com\/pclick\.php\?(?:.*&)?p=(\d+)/) || [])[1];

// precios: Map(clave → precio de hoy). completo: se han leído todos los feeds, así que lo que falta es que ya no está
function anotar(historial, precios, hoy, completo) {
  const poner = (k, precio) => {
    const h = historial[k] = historial[k] || [];
    if (h.length && h[h.length - 1][0] === hoy) h.pop(); // segunda actualización del mismo día
    if (!h.length || h[h.length - 1][1] !== precio) h.push([hoy, precio]);
  };
  for (const [k, precio] of precios) poner(k, precio);
  if (completo) for (const k of Object.keys(historial)) if (!precios.has(k)) {
    const [f, precio] = historial[k][historial[k].length - 1];
    if (precio) poner(k, 0); else if (dia(hoy) - dia(f) > OLVIDAR) delete historial[k];
  }
  return historial;
}

// Precio anterior de un producto rebajado, o 0 si no lo está
function anterior(historial, enlace, precio, hoy) {
  const todo = historial[clave(enlace)] || [], h = [];
  todo.forEach(([f, p], i) => {
    const fin = todo[i + 1] ? dia(todo[i + 1][0]) : dia(hoy);
    if (!p && fin - dia(f) < HUECO) return;
    if (!h.length || h[h.length - 1][1] !== p) h.push([f, p]);
  });
  let n = h.length - 1;
  if (n < 1 || h[n][1] !== precio) return 0;
  // Si ha bajado en varias veces seguidas, cuenta el precio de antes de la primera bajada
  while (n > 0 && h[n - 1][1] > h[n][1]) n--;
  if (n === h.length - 1) return 0;
  const bajada = dia(h[n + 1][0]), desde = bajada - VENTANA;
  let inicio = n; while (inicio > 0 && h[inicio - 1][1]) inicio--; // desde cuándo se vende sin interrupción
  if (bajada - dia(h[inicio][0]) < DIAS_MINIMOS || dia(hoy) - bajada > DURACION) return 0;
  const previos = h.slice(inicio, n + 1).filter((_, i) => dia(h[inicio + i + 1][0]) > desde).map(x => x[1]);
  const antes = Math.min(...previos);
  return 1 - precio / antes >= DESCUENTO ? antes : 0;
}

const texto = historial => "{\n" + Object.keys(historial).sort().map(k => `"${k}":${JSON.stringify(historial[k])}`).join(",\n") + "\n}\n";
module.exports = { DIAS_LEIDO, clave, anotar, anterior, texto };
