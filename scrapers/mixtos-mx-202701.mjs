const specs = [
  {
    id: "altoromexico-2ae0d7d28fdb26", date: "2027-01-09",
    location: "Arandas (Jalisco) México", breeding: "Marrón, Cerro Viejo",
    roster: ["Pablo Hermoso de Mendoza", "Alfredo Ríos El Conde", "Xavier Ocampo",
      "Óscar Rodríguez El Sevillano", "Antonio García El Chihuahua", "Manuel Quijas"],
    source: "https://toroestoro.com/pablo-hermoso-de-mendoza-encabeza-el-cartel-de-arandas/",
  },
  {
    id: "altoromexico-4f8efd75773cf0", date: "2027-01-24",
    location: "Juchipila (Zacatecas) México", breeding: "Vista Hermosa, Claudio Huerta",
    roster: ["Emiliano Gamero", "Diego Silveti", "Julián Garibay"],
    source: "https://altoromexico.com/?acc=noticiad&id=53333",
  },
];

const norm = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const rosterKey = names => (Array.isArray(names) ? names : []).map(norm).sort().join("|");

// Exact carteles: roles a caballo y a pie, no una inferencia por nombre.
export function applyVerifiedMixedJanuary(events, todayKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(todayKey ?? "")) return 0;
  let changed = 0;
  for (const spec of specs) {
    if (spec.date < todayKey) continue;
    const matches = events.filter(row => row?.id === spec.id ||
      ((row?.sourceLocalDate || row?.date) === spec.date && norm(row?.location) === norm(spec.location)));
    if (matches.length !== 1) continue;
    const [row] = matches;
    if (row.id !== spec.id || row.date !== spec.date || row.sourceLocalDate !== spec.date ||
        norm(row.country) !== "mexico" || norm(row.location) !== norm(spec.location) ||
        row.sourceTimeZone !== "America/Mexico_City" || row.sourceLocalTime !== "16:30" ||
        row.status !== "confirmed" || row.deferred || row.type !== "Corrida de toros" ||
        row.contentType !== "festejo" || row.cattleCount !== 6 ||
        norm(row.breeding) !== norm(spec.breeding) || rosterKey(row.participants) !== rosterKey(spec.roster)) continue;
    row.type = "Corrida mixta";
    row.fieldSources = {...row.fieldSources, type: spec.source};
    changed++;
  }
  return changed;
}
