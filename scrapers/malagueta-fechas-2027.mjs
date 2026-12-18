const source = "Plaza de Toros de La Malagueta";
const sourceUrl = "https://plazatorosmalaga.es/temporada-2027/";
const location = "Málaga (La Malagueta)";
const dateTypes = [
  ["2027-03-27", "corrida-picassiana", "Corrida de toros", "Corrida de toros Picassiana"],
  ["2027-08-07", "recortes", "Recortes", "Concurso Nacional de Recortadores"],
  ["2027-08-08", "novillada", "Novillada con picadores", "Novillada con picadores"],
  ["2027-08-14", "corrida", "Corrida de toros", "Corrida de toros"],
  ["2027-08-15", "rejones", "Corrida de rejones", "Corrida de rejones"],
  ...[16, 17, 18, 19, 20, 21].map(day => [
    `2027-08-${day}`, "corrida", "Corrida de toros",
    day === 21 ? "Gran corrida de toros" : "Corrida de toros"
  ])
];
const key = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function isSamePlace(row) {
  if (row.country && !["espana", "es", "spain"].includes(key(row.country))) return false;
  const loc = key(row.location);
  return [row.location, row.name, row.title, row.plaza, row.venue, row.venueName]
    .some(value => /\bmalagueta\b/.test(key(value))) ||
    ["malaga", "malaga malaga", "malaga espana", "malaga malaga espana"].includes(loc);
}

// Only dated public festivities. The August 10–13 school sessions are prácticas.
export function projectMalaguetaDates2027(events, todayKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(todayKey ?? "")) return 0;
  let added = 0;
  for (const [date, slug, type, title] of dateTypes) {
    const id = `malagueta-${date}-${slug}`;
    if (date < todayKey || events.some(row => row.id === id || (
      (row.sourceLocalDate || row.date) === date &&
      row.contentType !== "programa" && isSamePlace(row)
    ))) continue;
    events.push({
      id, date, time: null, location, plaza: "Plaza de Toros de La Malagueta",
      country: "España", name: title, title, type, contentType: "festejo",
      image: null, breeding: "", participants: [], deferred: false,
      televised: false, televisionUnconfirmed: true, channel: "Sin TV",
      sourceLocalDate: date, sourceLocalTime: null, sourceTimeZone: "Europe/Madrid",
      eventUrl: sourceUrl, sourceUrl, sources: [source],
      sourceDetails: [{name: source, confidence: 96, sourceUrl, fetchedAt: null}],
      fieldSources: {date: sourceUrl, type: sourceUrl}, confidence: 96, status: "confirmed"
    });
    added++;
  }
  return added;
}
