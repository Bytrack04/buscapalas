/* =====================================================================
   BUSCAPALAS · Configuración (este archivo SÍ lo puedes editar)
   ---------------------------------------------------------------------
   Las palas y los precios NO se escriben a mano: salen de los feeds de
   Awin y se guardan solos en palas.js cada día.

   Aquí solo pones:
   - CORRECCIONES: si el importador clasifica mal una pala o un producto, lo corriges
     aquí y tu corrección se mantiene en todas las actualizaciones.
     La clave es el "id" de la pala (lo ves en palas.js).
   - EXCLUIR: ids de palas o productos que no quieres mostrar (los de
     productos los ves en productos.js).
   - TIENDAS: las tiendas de Awin en las que estás aprobado, por su número,
     con el nombre con el que salen. Las que no estén aquí no se usan aunque
     vengan en el feed. Con soloPadel solo se cogen sus productos de pádel.
   - CATEGORIAS_TIENDA: botones que llevan a una sección de una tienda con
     tu enlace de afiliado. Sirve para tiendas sin feed.
   ===================================================================== */
window.CONFIG = {
  URL_WEB: "https://buscapalas.com/",   // la dirección de la web: solo se escribe aquí
  CORRECCIONES: {
    // Datos de la ficha de El Corte Inglés que el feed no trae
    "adidas-drive-blue-2027": { forma: "redonda", balance: "bajo" },
    "adidas-drive-light-2027": { forma: "redonda", balance: "bajo" },
    "adidas-cross-it-light-2027": { forma: "redonda", juego: "control", balance: "bajo" },
    "adidas-cross-it-carbon-maxi-arce": { modelo: "Cross It Carbon Maxi Arce", forma: "diamante", balance: "alto", peso: [360, 375], cara: "Carbono 6K", nucleo: "EVA soft" }, // allforpadel.com
    "head-revolt-2025": { forma: "lagrima", juego: "polivalente", balance: "medio", nivel: ["iniciacion"] },
    "head-cyber-2025": { forma: "diamante", balance: "alto", nivel: ["intermedio"], cara: "Fibra de vidrio" },
    "lok-be-hype": { forma: "diamante", balance: "alto", nivel: ["iniciacion"] },
    "lok-be-flow": { forma: "redonda", juego: "control", balance: "bajo", nivel: ["iniciacion"] },
    "lok-easy-hype": { forma: "diamante", balance: "alto", nivel: ["intermedio"] },
    "lok-easy-flow": { forma: "redonda", juego: "control", balance: "bajo", nivel: ["intermedio"] },
    "bullpadel-flow-legend": { forma: "diamante", balance: "medio", peso: [350, 350] },
    "head-cyber-2026": { forma: "diamante" },
    "head-extreme-motion-2026": { forma: "diamante", peso: [360, 360], nucleo: "Goma (foam)" },
    "head-coello-pro-2026": { forma: "diamante", peso: [370, 370], cara: "Carbono", nucleo: "Goma (foam)" },
    "head-coello-motion-2026": { forma: "diamante", peso: [360, 360], nucleo: "Goma (foam)" },
    "head-gravity-pro-2027": { forma: "redonda", balance: "bajo", peso: [360, 360], nucleo: "Goma (foam)" },
    "siux-electra-pro-2026": { forma: "lagrima", peso: [355, 355] },
    "siux-electra-elite-6": { forma: "lagrima", juego: "potencia", balance: "alto", peso: [355, 355] },
    "wilson-optix-v2-lite-white": { forma: "redonda", juego: "control", balance: "bajo", peso: [355, 355], nucleo: "Goma (foam)" },
    "wilson-endure-v1": { forma: "redonda", balance: "bajo", peso: [365, 365], nivel: ["avanzado"], cara: "Carbono", nucleo: "Goma (foam)" },
    "starvie-drax": { forma: "lagrima", balance: "bajo", peso: [358, 358], nivel: ["intermedio"] },
    "starvie-kyra": { forma: "redonda", juego: "control", balance: "bajo", peso: [350, 350] },
    "starvie-phantom": { forma: "redonda", balance: "bajo", peso: [350, 350] },
    "starvie-raptor": { forma: "lagrima", balance: "medio", peso: [358, 358] },
    // Su ficha dice forma híbrida; la lágrima sale de padelproshop.com (Metheora+ 2027, misma cara y goma)
    "starvie-metheora": { forma: "lagrima", balance: "medio", peso: [358, 358] },
    "head-coello-vibe-2026": { forma: "lagrima", peso: [355, 355], nucleo: "Goma (foam)" },
    "head-evo-extreme-2025": { forma: "lagrima", peso: [350, 350] },
    "head-speed-pro-2025": { forma: "lagrima", peso: [370, 370] },
    "siux-electra-stupa-pro-st4": { forma: "diamante", juego: "polivalente", balance: "medio", peso: [365, 365] },
    "prince-mach-v2": { forma: "diamante", balance: "medio", peso: [370, 370], cara: "Carbono" },
    "prince-falcon": { forma: "diamante", balance: "alto", peso: [370, 370], nivel: ["avanzado"] },
    // Deporte Outlet: su feed trae los textos sin puntuación; los datos son los de sus fichas. La fibra de vidrio de las MUWO es la del marco
    "muwo-toledo": { cara: null, desc: "Pala de forma redonda y 360 g, con núcleo EVA y el centro de gravedad en la zona de agarre. Apta para principiantes y jugadores ocasionales. Incluye funda." },
    "muwo-salamanca": { cara: null, desc: "Pala de forma redonda y 360 g, con núcleo EVA y el centro de gravedad en la zona de agarre. Apta para principiantes y jugadores ocasionales. Incluye funda." },
    "muwo-bilbao": { cara: null, desc: "Pala de forma redonda y 360 g, con núcleo EVA y el centro de gravedad en la zona de agarre. Apta para principiantes y jugadores ocasionales. Incluye funda." },
    "zeus-rachhetta-logo": { modelo: "Racchetta Logo", cara: "Carbono y fibra de vidrio", desc: "Pala de carbono y fibra de vidrio con marco de carbono y núcleo EVA. Pesa 362 g e incluye correa para la muñeca." },
    "zeus-rachhetta-thunder": { modelo: "Racchetta Thunder", desc: "Pala de fibra de vidrio por fuera, con capas de fibra y carbono por dentro, marco de carbono y núcleo EVA. Pesa unos 380 g e incluye bolsa de transporte." },
    "deporte-outlet-adidas-adidas-adizero-cybersonic-m-clay-padel-tenis-if0437": { nombre: "Zapatillas de pádel y tenis adidas Adizero Cybersonic M Clay", marca: "adidas", genero: "hombre", desc: "Zapatillas ligeras de hombre para tierra batida y césped artificial, con exterior de piel sintética y suela de goma." },
    "deporte-outlet-padel-padel-new-balance-796-v3-azules-mch796p3-blue": { nombre: "Zapatillas de pádel New Balance 796 V3 azules", marca: "New Balance", desc: "Zapatillas de pádel con exterior e interior textil y suela de goma." },
    "deporte-outlet-bolso-para-palas-padel-zeus-negro-y-naranja": { nombre: "Bolso para palas de pádel Zeus negro y naranja", marca: "Zeus", desc: "Bolso de poliéster de 52 x 27 x 26 cm, con compartimento principal de doble cremallera, bolsillo lateral y correas acolchadas para los hombros." },
    "deporte-outlet-zeus-padel-bag": { nombre: "Bolsa para palas de pádel Zeus negra y amarillo neón", marca: "Zeus", desc: "Bolsa de poliéster de 52 x 27 x 26 cm, con compartimento principal de doble cremallera, bolsillo lateral y correas acolchadas para los hombros." },
    // Bullpadel: 2026 sale de las fichas de bullpadel.com (la Hack 04 Comfort, de Padelful y Total Padel); 2027, de Padel Market y Padelproshop.
    // En las de 2027 el feed pone el mismo peso, 375 g, a casi todas
    "bullpadel-vertex-05": { forma: "diamante", juego: "potencia", balance: "alto", peso: [365, 375], tacto: "medio", cara: "Carbono 12K", nucleo: "MultiEVA" },
    "bullpadel-vertex-05-hyb": { forma: "lagrima", balance: "medio", peso: [365, 375], tacto: "medio", cara: "Carbono 12K", nucleo: "MultiEVA" },
    "bullpadel-vertex-05-w": { forma: "diamante", balance: "medio", peso: [350, 360], tacto: "medio", cara: "Fibra de vidrio y carbono", nucleo: "MultiEVA", nivel: ["avanzado"] },
    "bullpadel-hack-04-26": { forma: "diamante", balance: "alto", peso: [365, 375], tacto: "duro", cara: "Carbono 18K", nucleo: "MultiEVA" },
    "bullpadel-hack-04-cmf-26": { forma: "diamante", juego: "potencia", balance: "alto", peso: [360, 370], tacto: "medio", cara: "Fibra de vidrio y carbono", nucleo: "MultiEVA" },
    "bullpadel-neuron-02-edge": { forma: "diamante", balance: "alto", peso: [365, 375], tacto: "duro", cara: "Carbono 3K", nucleo: "MultiEVA" },
    "bullpadel-hack-05-27": { peso: [365, 375], cara: "Carbono 18K", nucleo: "MultiEVA" },
    "bullpadel-vertex-05-27": { peso: [365, 375], tacto: "medio", cara: "Carbono 12K", nucleo: "MultiEVA" },
    "bullpadel-neuron-27": { forma: "lagrima", balance: "medio", peso: [365, 375], cara: "Carbono 3K" },
    "bullpadel-vertex-05-w-27": { balance: "medio", peso: [350, 360], cara: "Fibra de vidrio y carbono", nucleo: "MultiEVA" },
    "bullpadel-flow-27": { peso: [350, 360] },
    "bullpadel-elite-02-27": { peso: [350, 360] },
    // Leídos en El Corte Inglés
    "lok-carb-on-hype": { forma: "diamante", juego: "potencia", balance: "alto", peso: [375, 375], nivel: ["avanzado"] },
    "lok-carb-on-flow": { forma: "redonda", juego: "control", balance: "bajo", peso: [375, 375], nivel: ["avanzado"] },
    "lok-maxx-hype": { forma: "diamante", juego: "potencia", balance: "alto", peso: [375, 375], nivel: ["avanzado"] },
    "lok-maxx-flow": { forma: "redonda", juego: "control", balance: "bajo", peso: [375, 375], nivel: ["avanzado"] },
    "prince-premier-v2": { forma: "redonda", balance: "alto", peso: [375, 375], nivel: ["avanzado"], cara: "Carbono" },
    "prince-phantom-v2": { forma: "redonda", juego: "control", balance: "bajo", peso: [370, 370], nivel: ["avanzado"], cara: "Carbono" },
    "prince-tour-di-legend": { forma: "diamante", balance: "bajo", peso: [365, 365], cara: "Carbono", nucleo: "EVA" },
    "prince-quartz-v2": { forma: "redonda", balance: "bajo", peso: [350, 350], cara: "Carbono", nucleo: "EVA" },
    "k-swiss-express-light": { forma: "diamante", balance: "bajo" },
    "k-swiss-ultrashot-18k": { forma: "diamante", juego: "potencia", balance: "alto", peso: [365, 365] },
    "k-swiss-supreme-12k": { forma: "diamante", balance: "medio", peso: [365, 365] },
    "izas-sapphire": { forma: "lagrima", balance: "alto", peso: [375, 375] },
    // Leídos en El Corte Inglés
    "bullpadel-vertex-05-tour-final-2025": { forma: "diamante", juego: "potencia", balance: "alto", peso: [375, 375], cara: "Carbono 12K" },
    "bullpadel-hack-04-tour-final-2025": { balance: "alto", peso: [375, 375], cara: "Carbono 18K", forma: "diamante", nucleo: "MultiEVA" }, // la forma y el núcleo, de padelreference.com
    "head-graphene-360-alpha-plus": { forma: "lagrima", juego: "control", balance: "bajo", peso: [370, 370], cara: "Fibra de vidrio", nucleo: "Goma (foam)", nivel: ["avanzado"] },
    "puma-solar-blink-crt": { forma: "redonda", juego: "control", balance: "bajo", peso: [365, 365], cara: "Carbono 3K", nivel: ["avanzado"] },
    // padelreference.com
    "bullpadel-vertex-05-geo": { forma: "diamante", juego: "potencia", balance: "alto", peso: [365, 380], nucleo: "MultiEVA" },
    "adidas-metalbone-3-3": { forma: "diamante", juego: "potencia", balance: "alto", peso: [345, 360] },
    // allforpadel.com, el fabricante de las palas adidas
    "adidas-adipower-carbon-ctrl-3-4": { forma: "redonda", balance: "medio", peso: [360, 375], cara: "Carbono 3K" },
    // padelful.com
    "adidas-adipower-carbon-light-3-4": { forma: "redonda", juego: "control", balance: "bajo", peso: [345, 360], cara: "Carbono 3K", nucleo: "EVA soft" },
    // Palas del Mundial: allforpadel.com, país por país
    "adidas-copa-del-mundo-2026-argentina": { forma: "redonda", juego: "control", balance: "medio", peso: [360, 375], cara: "Fibra de vidrio", nucleo: "EVA soft" },
    "adidas-copa-del-mundo-2026-colombia": { forma: "redonda", juego: "control", balance: "medio", peso: [360, 375], cara: "Fibra de vidrio", nucleo: "EVA soft" },
    "adidas-copa-del-mundo-2026-estados-unidos": { forma: "redonda", juego: "control", balance: "medio", peso: [360, 375], cara: "Fibra de vidrio", nucleo: "EVA soft" },
    "adidas-copa-del-mundo-2026-inglaterra": { forma: "redonda", juego: "control", balance: "medio", peso: [360, 375], cara: "Fibra de vidrio", nucleo: "EVA soft" },
    "adidas-copa-del-mundo-2026-alemania": { forma: "redonda", juego: "control", balance: "medio", peso: [360, 375], cara: "Fibra de vidrio", nucleo: "EVA soft" },
    "adidas-copa-del-mundo-2026-paises-bajos": { forma: "redonda", juego: "control", balance: "medio", peso: [360, 375], cara: "Fibra de vidrio", nucleo: "EVA soft" },
    "adidas-copa-del-mundo-2026-italia": { forma: "redonda", juego: "control", balance: "medio", peso: [360, 375], cara: "Fibra de vidrio", nucleo: "EVA soft" },
    "adidas-copa-del-mundo-2026-espana": { forma: "redonda", juego: "control", balance: "medio", peso: [360, 375], cara: "Fibra de vidrio", nucleo: "EVA soft" },
    "adidas-copa-del-mundo-2026-mexico": { forma: "redonda", juego: "control", balance: "medio", peso: [360, 375], cara: "Fibra de vidrio", nucleo: "EVA soft" },
    "adidas-copa-del-mundo-2026-francia": { forma: "redonda", juego: "control", balance: "medio", peso: [360, 375], cara: "Fibra de vidrio", nucleo: "EVA soft" },
    "adidas-copa-del-mundo-2026-belgica": { forma: "redonda", juego: "control", balance: "medio", peso: [360, 375], cara: "Fibra de vidrio", nucleo: "EVA soft" },
    // decathlon.es
    "adidas-copa-del-mundo-2026-multination": { forma: "redonda", juego: "control", balance: "medio", peso: [365, 365], cara: "Fibra de vidrio", nucleo: "EVA soft" },
    // allforpadel.com
    "adidas-arrow-hit-pro-edt-2026-ari-sanchez": { forma: "diamante", balance: "medio", peso: [360, 375], nucleo: "EVA soft" },
    "adidas-arrow-hit-carbon-ctrl": { forma: "redonda", balance: "medio", peso: [360, 375], nucleo: "EVA soft" },
    "adidas-cross-it-3-3": { forma: "diamante", peso: [360, 375] },
    "adidas-cross-it-ctrl-3-3": { forma: "redonda", balance: "medio", peso: [360, 375] },
    // padelful.com
    "adidas-cross-it-3-4": { forma: "diamante", balance: "alto", peso: [360, 375], cara: "Carbono 15K", nucleo: "EVA", tacto: "duro" },
    "adidas-cross-it-ctrl-3-4": { forma: "redonda", balance: "medio", peso: [360, 375], cara: "Carbono 15K", nucleo: "EVA", tacto: "duro" },
    "adidas-cross-it-carbon-ctrl-3-4": { forma: "redonda", peso: [360, 375], tacto: "medio" },
    "adidas-adipower-light-3-2": { forma: "redonda", juego: "control", peso: [345, 360], cara: "Carbono 24K", nucleo: "EVA soft" },
    "bullpadel-xplo-cmf-26": { forma: "diamante", balance: "alto", peso: [360, 370], cara: "Fibra de vidrio y carbono", nucleo: "MultiEVA" },
    "bullpadel-xplo-cmf-27": { forma: "diamante", juego: "potencia", balance: "medio", peso: [360, 370], tacto: "medio", cara: "Fibra de vidrio y carbono", nucleo: "MultiEVA" },
    // tiendapadelpoint.com
    "adidas-metalbone-3-2": { forma: "diamante", juego: "potencia", balance: "medio", peso: [345, 360] },
    // padelmarket.com
    "adidas-metalbone-hrd-3-2-ale-galan": { forma: "diamante", balance: "alto", peso: [345, 365], nucleo: "EVA" },
    // racketstore.com
    "adidas-adipower-multiweight-3-2": { forma: "diamante", balance: "alto", peso: [345, 360], cara: "Carbono 15K", nucleo: "EVA" },
    // padelmania.com
    "adidas-rx-lime-3-4": { forma: "redonda", juego: "control", balance: "bajo", peso: [360, 375], cara: "Fibra de vidrio", nucleo: "EVA soft" },
    // bullpadel.com
    "bullpadel-pearl-25": { forma: "diamante", juego: "potencia", balance: "alto", peso: [355, 365], cara: "Fibra de vidrio y carbono", nucleo: "MultiEVA", nivel: ["avanzado"] },
    // padelreference.com
    "bullpadel-wonder-27": { forma: "lagrima", juego: "polivalente", balance: "medio", peso: [350, 365], tacto: "medio" },
    // munichsports.com, la web de la marca
    "munich-fusion-x": { forma: "redonda", juego: "control", balance: "medio", peso: [360, 375], cara: "Carbono 12K", nucleo: "EVA" },
    "munich-velocity-x": { forma: "redonda", juego: "control", balance: "medio", peso: [360, 375], cara: "Carbono 18K", nucleo: "EVA" },
    "munich-flex": { forma: "redonda", juego: "control", balance: "medio", peso: [360, 375], cara: "Carbono", nucleo: "EVA" },
    "munich-spectra-x": { forma: "diamante", juego: "potencia", balance: "medio", peso: [360, 375], cara: "Carbono 6K", nucleo: "EVA" },
    // padelreference.com
    "bullpadel-neuron-02-cmf27": { forma: "diamante", balance: "alto", peso: [360, 370], tacto: "medio", cara: "Fibra de vidrio y carbono", nucleo: "MultiEVA" },
    "bullpadel-neuron-02-edg27": { forma: "diamante", balance: "alto", peso: [365, 375], tacto: "duro", cara: "Carbono 3K", nucleo: "EVA" },
    "bullpadel-vertex-05-geo27": { forma: "diamante", balance: "alto", peso: [365, 375], cara: "Carbono 3K", nucleo: "MultiEVA" },
    // padelful.com
    "bullpadel-xplo-27": { forma: "diamante", balance: "alto", peso: [365, 375], cara: "Carbono 3K", nucleo: "MultiEVA" },
    "adidas-metalbone-09": { forma: "diamante", balance: "alto", peso: [360, 375], tacto: "medio", nucleo: "EVA soft" },
    // padelmarket.com
    "puma-nova-smash": { forma: "redonda", juego: "control", balance: "bajo", peso: [360, 370] },
    "puma-nova-elite-ctr": { forma: "redonda", balance: "medio", peso: [350, 370], nucleo: "EVA" },
    "bullpadel-neuron-02-edge-tour-final-2025": { balance: "alto", peso: [365, 375], tacto: "medio", cara: "Carbono 3K", nucleo: "MultiEVA" },
    // padelful.com
    "adidas-cross-it-team-light-3-4": { forma: "redonda", juego: "control", balance: "bajo", peso: [345, 360], tacto: "medio", cara: "Fibra de vidrio", nucleo: "EVA soft" },
    "adidas-metalbone-team-light-3-4": { forma: "redonda", juego: "control", balance: "bajo", peso: [345, 360], tacto: "medio" },
    "adidas-metalbone-reserve-2026": { forma: "diamante", juego: "potencia", balance: "alto", peso: [360, 375], nucleo: "EVA soft" },
    "adidas-rx-series-red-3-3": { forma: "lagrima", peso: [360, 375], tacto: "medio", cara: "Fibra de vidrio" },
    "adidas-adipower-ctrl-multiweight-3-4": { forma: "redonda", peso: [355, 365], tacto: "duro", cara: "Carbono 18K", nucleo: "EVA" },
    // padelmarket.com
    "puma-nova-court": { peso: [360, 370], cara: "Fibra de vidrio", nucleo: "EVA" },
    "puma-nova-pro-hyb": { peso: [360, 370], cara: "Carbono 3K", nucleo: "EVA" },
    "puma-nova-pro-ctr": { peso: [360, 370], nucleo: "EVA soft" },
    "puma-nova-elite-hyb": { peso: [350, 370], nucleo: "EVA" },
    "puma-nova-elite-pwr": { peso: [350, 370], cara: "Carbono 12K", nucleo: "EVA" },
    // padelreview.es
    "siux-obsidian-pro-2027-silver": { juego: "control", balance: "bajo", cara: "Carbono 16K", nucleo: "EVA soft" },
    "siux-valkiria-pro-2027": { peso: [340, 360], cara: "Carbono 12K" },
    "siux-pegasus-pro-2027-silver": { cara: "Carbono 12K" },
    "siux-fenix-pro-2027-purple": { tacto: "duro", nucleo: "EVA" },
    "siux-fenix-pro-2027-black": { tacto: "duro", nucleo: "EVA" },
    // Ficha de la tienda
    "lok-be-hype-gen-3": { peso: [365, 365] },
    "lok-be-flow-gen-3-green": { peso: [365, 365] },
    "lok-be-flow-gen-3-pink": { peso: [365, 365], nivel: ["iniciacion"] },
    "lok-easy-hype-gen-3": { peso: [365, 365] },
    "lok-easy-flow-gen-3": { peso: [365, 365] },
    // padelproshop.com
    "wilson-defy-ls-v2": { peso: [345, 365], nucleo: "Goma (foam)" },
    "head-extreme-pro-2025": { peso: [370, 370] },
    // padelful.com
    "head-coello-motion-2025": { peso: [360, 360] },
    "head-gravity-pro-2024": { peso: [365, 365], cara: "Fibra de vidrio y carbono" },
    "starvie-triton-power": { peso: [350, 366] },
    "starvie-triton-balance": { balance: "medio", peso: [360, 370], tacto: "duro", cara: "Carbono 18K", nucleo: "EVA" },
    "starvie-astrum": { peso: [350, 370], tacto: "duro" },
    "starvie-black-titan": { balance: "alto", tacto: "duro", peso: [350, 370], nucleo: "EVA" },
    "starvie-eternal-by-sanyo": { peso: [350, 370], tacto: "medio" },
    "starvie-shade": { peso: [350, 370] },
    // Ficha de la tienda
    "lok-carb-on-hype-gen-3": { peso: [365, 365] },
    "lok-carb-on-flow-gen-3": { peso: [365, 365] },
    "lok-maxx-hype-gen-3-mike-yanguas": { peso: [365, 365] },
    "lok-maxx-flow-gen-3-bea-caldera": { peso: [365, 365] },
    // padelproshop.com
    "wilson-defy-v2": { peso: [355, 375], nucleo: "Goma (foam)" },
    "wilson-defy-pro-v2": { peso: [360, 380], nucleo: "Goma (foam)" },
    "head-gravity-motion-2027": { peso: [355, 370], cara: "Fibra de vidrio y carbono", nucleo: "Goma (foam)" },
    // padelmarket.com
    "wilson-defy-ls-v1": { peso: [355, 355], cara: "Fibra de vidrio" },
    // padelful.com
    "head-radical-pro-2026": { peso: [370, 370], tacto: "duro", cara: "Carbono 3K", nucleo: "Goma (foam)" },
    // tenniswarehouse-europe.com
    "head-extreme-motion-2025": { peso: [350, 370] },
    "head-extreme-one-2025": { peso: [340, 360] },
    // La ficha dice redonda pero con el equilibrio en la parte superior
    "adidas-rocpro-26": { balance: "alto" },
    // La ficha de la tienda no dice la forma; sale de análisis publicados (Padel Market, Padel Verdict, Padelstar)
    "adidas-metalbone-hrd-2026": { forma: "diamante", balance: "alto" },
    "adidas-metalbone-carbon-2026": { forma: "diamante", balance: "alto" },
    // "nox-at10-genius-18k-2026": { forma: "lagrima", nivel: ["avanzado"], tacto: "duro" },
    // "bullpadel-vertex-04-2025": { nota: "Pegada máxima en el remate; exige buen brazo." }
  },
  EXCLUIR: [
    // "marca-modelo-que-no-quiero"
  ],
  TIENDAS: {
    13075: { nombre: "El Corte Inglés", soloPadel: true },
    77008: { nombre: "Adidas", marca: "Adidas", soloPadel: true },
    75838: { nombre: "Bikila" },
    10603: { nombre: "Myprotein ES" },
    19598: { nombre: "Deporte Outlet", soloPadel: true }
  },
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
