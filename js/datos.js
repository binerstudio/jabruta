// Estructura de la biblioteca. Formato de los textos: data/FORMATO.md
// "lomo" es el color del lomo del libro en la estantería.
window.CATEGORIAS = [
  { id: "halaja",  heb: "הלכה",   lomo: "#5B2E2A", nombre: { es: "Halajá",  en: "Halakha",  he: "הלכה" } },
  { id: "guemara", heb: "גמרא",   lomo: "#2F4A3B", nombre: { es: "Guemará", en: "Talmud",   he: "גמרא" } },
  { id: "mishna",  heb: "משנה",   lomo: "#34405A", nombre: { es: "Mishná",  en: "Mishnah",  he: "משנה" } },
  { id: "tanaj",   heb: "תנ״ך",   lomo: "#6B4A2B", nombre: { es: "Tanaj",   en: "Tanakh",   he: "תנ״ך" } },
  { id: "jasidut", heb: "חסידות", lomo: "#4A3652", nombre: { es: "Jasidut", en: "Chasidut", he: "חסידות" } },
  { id: "musar",   heb: "מוסר",   lomo: "#3E4A2E", nombre: { es: "Musar",   en: "Mussar",   he: "מוסר" } }
];

window.OBRAS = [
  // Texto de ejemplo para ver el lector. Borrar esta entrada y data/textos/avot-ejemplo/ cuando haya contenido real.
  {
    id: "avot-ejemplo", categoria: "mishna", ejemplo: true, idiomaOriginal: "he",
    titulo: { es: "Pirkei Avot", en: "Pirkei Avot", he: "פרקי אבות" },
    autor: { es: "Mishná", en: "Mishnah", he: "משנה" },
    secciones: [{ id: "1", titulo: { es: "Capítulo 1", en: "Chapter 1", he: "פרק א" } }]
  }
];

window.cargarSeccion = async function (obraId, seccionId) {
  const r = await fetch(`data/textos/${encodeURIComponent(obraId)}/${encodeURIComponent(seccionId)}.json`);
  if (!r.ok) throw new Error("no-encontrado");
  return r.json();
};
