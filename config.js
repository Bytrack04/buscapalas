/* =====================================================================
   BUSCAPALAS · Configuración (este archivo SÍ lo puedes editar)
   ---------------------------------------------------------------------
   Las palas y los precios NO se escriben a mano: salen de los feeds de
   Awin y se guardan solos en palas.js cada día.

   Aquí solo pones:
   - CORRECCIONES: si el importador clasifica mal una pala, la corriges
     aquí y tu corrección se mantiene en todas las actualizaciones.
     La clave es el "id" de la pala (lo ves en palas.js).
   - EXCLUIR: ids de palas que no quieres mostrar.
   ===================================================================== */
window.CONFIG = {
  CORRECCIONES: {
    // "nox-at10-genius-18k-2026": { forma: "lagrima", nivel: ["avanzado"], tacto: "duro" },
    // "bullpadel-vertex-04-2025": { nota: "Pegada máxima en el remate; exige buen brazo." }
  },
  EXCLUIR: [
    // "marca-modelo-que-no-quiero"
  ]
};
