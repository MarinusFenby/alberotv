const badIds = new Set(["mundotoro-055651bbefd673", "altoromexico-709b6b261e610a"]);
const goodId = "altoromexico-1718a25d15ef7d";
const venue = "Mérida (Yucatán) México";
const saturday = "2026-12-12";
const sunday = "2026-12-13";
const clean = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
const cartel = ["david de miranda", "isaac fonseca", "luis david"];
const sameCard = row => row.location === venue && row.country === "México" &&
  row.contentType === "festejo" && row.type === "Corrida de toros" &&
  row.breeding === "La Estancia" && Array.isArray(row.participants) && row.participants.length === 3 &&
  [...row.participants].map(x => clean(x).replace(/^luis david adame$/, "luis david")).sort()
    .every((x, i) => x === cartel[i]);

// Único cartel del domingo: https://www.davidemiranda.com/event-details/merida-yucatan
// y anuncio de la empresa https://www.altoromexico.com/index.php?acc=noticiad&id=53063 .
// No se aplica a carteles futuros, entradas confirmadas ni datos nuevos.
export function removeVerifiedMeridaGuadalupanaDuplicate(events, todayKey) {
  if (todayKey > sunday) return false;
  const valid = events.filter(row => row.date === sunday && sameCard(row));
  if (valid.length !== 1) return false;
  const [good] = valid;
  if (good.id !== goodId || good.sourceLocalDate !== sunday || good.sourceLocalTime !== "16:30" ||
      good.sourceTimeZone !== "America/Merida" || good.status !== "confirmed" || good.cattleCount !== 6) return false;
  const candidates = events.filter(row => row.date === saturday && sameCard(row));
  if (candidates.length !== 1) return false;
  const [old] = candidates;
  if (!badIds.has(old.id) || old.status !== "probable" || old.time || old.sourceLocalTime ||
      (old.sourceLocalDate && old.sourceLocalDate !== saturday) || old.cattleCount != null ||
      old.sources?.length !== 1 || old.sources[0] !== "Mundotoro" ||
      old.sourceUrl !== "https://www.mundotoro.com/carteles-taurinos") return false;
  events.splice(events.indexOf(old), 1);
  return true;
}
