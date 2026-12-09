import test from "node:test";
import assert from "node:assert/strict";
import { applyVerifiedJanuaryCartels as apply } from "../scrapers/enero-carteles-2027.mjs";

const start = {sourceLocalTime: "16:30", country: "México", contentType: "festejo",
  cattleCount: 6, status: "confirmed", fieldSources: { localTime: "Al Toro México" }};
const merida = { ...start, id: "altoromexico-6280f0be567990",
  date: "2027-01-01", sourceLocalDate: "2027-01-01", sourceTimeZone: "America/Merida",
  location: "Mérida (Yucatán) México", type: "Rejones", breeding: "José Barba",
  participants: ["Emiliano Gamero", "Cuauhtémoc Ayala", "Guillermo Hermoso de Mendoza",
    "Forcados del Aposento de Chamusca", "Forcados Amadores de México"] };
const arandas = { ...start, id: "altoromexico-2ae0d7d28fdb26",
  date: "2027-01-09", sourceLocalDate: "2027-01-09", sourceTimeZone: "America/Mexico_City",
  location: "Arandas (Jalisco) México", type: "Corrida de toros", breeding: "",
  participants: ["Pablo Hermoso de Mendoza", "Alfredo Ríos El Conde", "Xavier Ocampo",
    "Óscar Rodríguez El Sevillano", "Antonio García El Chihuahua", "Manuel Quijas"] };

test("repara las dos fichas por ID, sin bloques nuevos ni recuento inferido", () => {
  const unrelated = { id: "otro", participants: ["Forcados Amadores de México"] };
  const events = structuredClone([unrelated, merida, arandas]);
  assert.deepEqual(apply(events), {merida:"applied", arandas:"applied"});
  const [untouched, m, a] = events;
  assert.deepEqual(untouched, unrelated);
  assert.deepEqual(m, { ...merida, participants: merida.participants.slice(0,3),
    fieldSources: { ...merida.fieldSources, participants: m.fieldSources.participants }});
  assert.match(m.fieldSources.participants, /id=53274/);
  assert.deepEqual(a, { ...arandas, breeding: "Marrón, Cerro Viejo",
    fieldSources: { ...arandas.fieldSources, breeding: a.fieldSources.breeding }});
  assert.match(a.fieldSources.breeding, /suertematador/);
  assert.deepEqual(apply(events), {merida:"unchanged", arandas:"unchanged"});
});

test("preserva cambios de identidad, conflicto y duplicados; no crea filas", () => {
  for (const rows of [
    [],
    [merida, merida, arandas, arandas],
    [{...merida,status:"postponed"}, {...arandas,sourceLocalTime:"17:00"}],
    [{...merida,collectiveParticipants:["otro"]}, {...arandas,breeding:"Otra ganadería"}],
    [{...merida,participants:[...merida.participants,"Otra persona"]}, {...arandas,cattleCount:7}]
  ]) {
    const before=structuredClone(rows);
    apply(rows);
    assert.deepEqual(rows,before);
  }
});
