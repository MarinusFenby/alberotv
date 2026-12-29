const sourceUrl = "https://www.torosnoticiasmurcia.com/wordpress/?p=99082";
const source = "Comunicado del Ayuntamiento de Lorca";
const dates = [
  ["2027-03-27", "Corrida de Sábado de Gloria", "Adolfo Martín"],
  ["2027-09-19", "Corrida de la Feria de Lorca", ""],
];
const key = (value) => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export function projectLorcaFechas2027(events, todayKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(todayKey ?? "")) return 0;
  let added = 0;
  for (const [date, title, breeding] of dates) {
    const id = `lorca-${date}-corrida`;
    if (date < todayKey || events.some((row) => row.id === id || (
      (row.sourceLocalDate || row.date) === date &&
      row.contentType !== "programa" &&
      (!row.country || /^(?:es|espana|spain)$/.test(key(row.country))) &&
      /\b(?:lorca|sutullena)\b/.test(key([row.location, row.city, row.plaza, row.venue].join(" "))) &&
      (!key(row.type) || /^(?:corrida|corrida de toros|toros)$/.test(key(row.type)))
    ))) continue;
    events.push({
      id, date, time: null, sourceLocalDate: date, sourceLocalTime: null,
      sourceTimeZone: "Europe/Madrid", location: "Lorca (Murcia)", plaza: "Coso de Sutullena",
      country: "España", title, name: title, type: "Corrida de toros", contentType: "festejo",
      image: null, breeding, participants: [], deferred: false,
      televised: false, televisionUnconfirmed: true, channel: "Sin TV",
      eventUrl: sourceUrl, sourceUrl, sources: [source],
      sourceDetails: [{name: source, sourceUrl, confidence: 96, fetchedAt: null}],
      fieldSources: {date: sourceUrl, plaza: sourceUrl, type: sourceUrl, ...(breeding ? {breeding: sourceUrl} : {})},
      confidence: 96, status: "confirmed",
    });
    added++;
  }
  return added;
}
