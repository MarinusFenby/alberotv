const ids = new Set(["altoromexico-df34c1cca30041", "mundotoro-e19717368b6162"]);
const day = "2026-12-25";
const oldPlace = "San Juan del Río (Durango) México";
const place = "San Juan del Río (Querétaro) México";
const plaza = "Plaza de Toros Centro Expositor – Recinto Ferial";
const seller = "https://www.superboletos.com/landing-evento/fBWxWMuLRSC79VXJe0r4qQ";
const presentation = "https://www.xn--tupeatv-7za.com/2026/12/presentan-el-cartel-de-la-tradicional.html";
const description = "Corrida navideña (mixta): 6 toros de Campo Hermoso y 2 novillos de Marrón.";
const key = value => String(value || "").normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const participants = ["antonio ferrera", "octavio garcia el payo", "diego silveti", "olga casado"];
const sameCast = row => Array.isArray(row.participants) && row.participants.length === 4 &&
  participants.every(name => row.participants.map(key).includes(name));
const samePlace = row => [oldPlace, place].map(key).includes(key(row.location));

// El cartel impreso dice 16:30; la venta oficial y la nota posterior dan 16:00.
// Esta corrección no decide entre ambos: solo restaura ubicación y encierro.
export function projectVerifiedSanJuanNavidad(events, todayKey) {
  if (!todayKey || todayKey > day) return false;
  const matches = events.filter(row => ids.has(row.id) ||
    ((row.sourceLocalDate || row.date) === day && samePlace(row) && sameCast(row)));
  if (matches.length !== 1) return false;
  const [row] = matches;
  const knownBreeding = ["marron campo hermoso", "campo hermoso marron", key(description)];
  if (!ids.has(row.id) || row.date !== day || row.sourceLocalDate !== day || !samePlace(row) || !sameCast(row) ||
      row.contentType !== "festejo" || row.type !== "Festejo mixto" || row.status !== "confirmed" ||
      row.country !== "México" || !["16:00", "16:30"].includes(row.sourceLocalTime) || row.time != null ||
      !["America/Monterrey", "America/Mexico_City"].includes(row.sourceTimeZone) ||
      (row.cattleCount != null && row.cattleCount !== 8) || !knownBreeding.includes(key(row.breeding)) ||
      [row.plaza, row.venue].some(v => v && ![key(plaza), "centro expositor", "plaza de toros del centro expositor", "plaza de toros centro expositor"].includes(key(v))) ||
      (row.sourceDescription && row.sourceDescription !== description && key(row.sourceDescription) !== "corrida navidena mixta")) return false;
  if (row.location === place && row.name === place && row.plaza && row.cattleCount === 8 &&
      row.sourceTimeZone === "America/Mexico_City" && row.sourceDescription === description) return false;
  events[events.indexOf(row)] = {
    ...row, location: place, name: place, plaza: row.plaza || row.venue || plaza,
    sourceTimeZone: "America/Mexico_City", cattleCount: 8, sourceDescription: description,
    fieldSources: { ...row.fieldSources, location: presentation, plaza: presentation,
      cattleCount: seller, sourceDescription: seller }
  };
  return true;
}
