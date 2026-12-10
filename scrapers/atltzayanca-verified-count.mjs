const date = "2026-12-12";
const location = "Atltzayanca (Tlaxcala) México";
const source = "https://www.altoromexico.com/index.php?acc=noticiad&id=53168";
const ids = new Set(["mundotoro-00a75fffc1952f", "altoromexico-cf70bae472aebd"]);
const cartel = ["Alejandro Lima El Mojito", "Ángel Espinoza Platerito"];

// Feria Toro anunció cuatro; no se confunde con la tienta del 9 ni prevalece
// sobre un nuevo recuento o un cambio de hora, participantes o ganadería.
export function projectVerifiedAtltzayancaCount(events, todayKey) {
  if (todayKey > date) return false;
  const rows = events.filter(row => ids.has(row.id) ||
    (row.date === date && row.location === location && row.type === "Corrida de toros"));
  if (rows.length !== 1) return false;
  const [row] = rows;
  if (!ids.has(row.id) || row.date !== date || row.sourceLocalDate !== date || row.location !== location ||
      row.contentType !== "festejo" || row.type !== "Corrida de toros" || row.status !== "confirmed" ||
      row.sourceLocalTime !== "15:00" || row.sourceTimeZone !== "America/Mexico_City" ||
      row.breeding !== "Núñez del Olmo" || row.participants?.length !== cartel.length ||
      !cartel.every((name, i) => row.participants[i] === name) || row.cattleCount != null) return false;
  events[events.indexOf(row)] = {
    ...row, cattleCount: 4, fieldSources: { ...row.fieldSources, cattleCount: source }
  };
  return true;
}
