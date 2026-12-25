const id = "altoromexico-2ae0d7d28fdb26";
const date = "2027-01-09";
const plaza = "Plaza de Toros Portátil de la Feria";
const source = "https://www.altoromexico.com/index.php?acc=noticiad&id=53282";
const norm = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const names = ["Pablo Hermoso de Mendoza","Alfredo Ríos El Conde","Xavier Ocampo",
  "Óscar Rodríguez El Sevillano","Antonio García El Chihuahua","Manuel Quijas"].map(norm).sort().join("|");

export function fillArandasVenue(events, todayKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(todayKey ?? "") || todayKey > date) return 0;
  const rows = events.filter(row => row.id === id);
  if (rows.length !== 1) return 0;
  const [row] = rows;
  if ((row.sourceLocalDate || row.date) !== date || norm(row.country) !== "mexico" ||
      !/^arandas\b/.test(norm(row.location)) || row.status !== "confirmed" ||
      row.type !== "Corrida de toros" || row.contentType !== "festejo" ||
      row.sourceLocalTime !== "16:30" || norm(row.breeding) !== "marron cerro viejo" ||
      row.cattleCount !== 6 || (row.participants || []).map(norm).sort().join("|") !== names ||
      String(row.plaza || "").trim() || row.fieldSources?.plaza) return 0;
  row.plaza = plaza;
  row.fieldSources = {...row.fieldSources, plaza:source};
  return 1;
}
