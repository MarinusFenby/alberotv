// Recuento anunciado: solo los carteles contrastados de Navidad.
// No inferir recuentos cuando la composición o el cartel difieren.
const date = "2026-12-25";
const cases = [
  { ids: ["mundotoro-6192c873f72a72", "altoromexico-78ec1593217552"],
    place: "apizaco tlaxcala mexico", herd: "la estancia", time: "17:00", count: 6,
    people: ["uriel moreno el zapata", "daniel luque", "diego san roman"],
    source: "https://toroestoro.com/anuncian-los-carteles-de-navidad-y-ano-nuevo-en-apizaco/" },
  { ids: ["mundotoro-2c8cc7f4d649c3", "altoromexico-4f52729c0cac85"],
    place: "xiteje de zapata hidalgo mexico", herd: "xajay", time: "15:30", count: 4,
    people: ["jose mauricio", "alejandro lima el mojito"],
    source: "https://www.altoromexico.com/index.php?acc=carteleria" }
];

const key = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export function restoreVerifiedChristmasCounts(events, todayKey) {
  if (todayKey > date) return 0;
  let changed = 0;
  for (const card of cases) {
    const matches = events.filter(row => card.ids.includes(row.id) ||
      ((row.sourceLocalDate || row.date) === date && key(row.location) === card.place &&
        row.sourceLocalTime === card.time && row.contentType === "festejo"));
    if (matches.length !== 1) continue;
    const [row] = matches;
    const people = new Set(Array.isArray(row.participants) ? row.participants.map(key) : []);
    if (!card.ids.includes(row.id) || row.sourceLocalDate !== date || key(row.location) !== card.place ||
        row.sourceLocalTime !== card.time || row.sourceTimeZone !== "America/Mexico_City" ||
        row.type !== "Corrida de toros" || row.contentType !== "festejo" ||
        row.status !== "confirmed" || key(row.breeding) !== card.herd || row.cattleCount != null ||
        people.size !== card.people.length || row.participants?.length !== card.people.length ||
        !card.people.every(name => people.has(name))) continue;
    events[events.indexOf(row)] = { ...row, cattleCount: card.count,
      fieldSources: { ...row.fieldSources, cattleCount: card.source } };
    changed++;
  }
  return changed;
}
