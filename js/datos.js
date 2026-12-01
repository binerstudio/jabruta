// Estructura de la biblioteca. Las obras se agregan en OBRAS a medida que se cargan textos.
// Cada sección de texto vive en data/textos/<obra>/<seccion>.json (formato en data/FORMATO.md).
window.CATEGORIAS = [
  { id: "halaja",   heb: "הלכה",   nombre: { es: "Halajá",   en: "Halakha",  he: "הלכה" } },
  { id: "guemara",  heb: "גמרא",   nombre: { es: "Guemará",  en: "Talmud",   he: "גמרא" } },
  { id: "mishna",   heb: "משנה",   nombre: { es: "Mishná",   en: "Mishnah",  he: "משנה" } },
  { id: "tanaj",    heb: "תנ״ך",   nombre: { es: "Tanaj",    en: "Tanakh",   he: "תנ״ך" } },
  { id: "jasidut",  heb: "חסידות", nombre: { es: "Jasidut",  en: "Chasidut", he: "חסידות" } },
  { id: "musar",    heb: "מוסר",   nombre: { es: "Musar",    en: "Mussar",   he: "מוסר" } }
];

// Ejemplo de entrada (vacío por ahora):
// { id: "obra-id", categoria: "halaja", titulo: { es: "", en: "", he: "" },
//   secciones: [ { id: "seccion-1", titulo: { es: "", en: "", he: "" } } ] }
window.OBRAS = [];

window.cargarSeccion = async function (obraId, seccionId) {
  const r = await fetch(`data/textos/${encodeURIComponent(obraId)}/${encodeURIComponent(seccionId)}.json`);
  if (!r.ok) throw new Error("no-encontrado");
  return r.json();
};
