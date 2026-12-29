const sourceUrl = "https://lavozdeltoro.es/noticias/sanlucar-fija-tres-grandes-citas-taurinas-para-2027";
const source = "Anuncio de Espectáculos Carmelo García y el Ayuntamiento de Sanlúcar";
const dates = [
  ["2027-04-03", "Corrida de rejones", "Rejones", "rejones"],
  ["2027-05-29", "Corrida de la Feria de la Manzanilla", "Corrida de toros", "corrida"],
  ["2027-08-14", "IX Corrida Magallánica", "Corrida de toros", "corrida"],
];
const key = (value) => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export function projectSanlucarFechas2027(events, todayKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(todayKey ?? "")) return 0;
  let added = 0;
  for (const [date, title, type, slug] of dates) {
    const id = `sanlucar-de-barrameda-${date}-${slug}`;
    if (date < todayKey || events.some((row) => row.id === id || (
      (row.sourceLocalDate || row.date) === date &&
      row.contentType !== "programa" &&
      (!row.country || /^(?:es|espana|spain)$/.test(key(row.country))) &&
      /\bsanlucar(?: de barrameda)?\b/.test(key([row.location, row.city, row.plaza, row.venue].join(" "))) &&
      !/\bsanlucar (?:la mayor|de guadiana)\b/.test(key([row.location, row.city, row.plaza, row.venue].join(" "))) &&
      (!key(row.type) || (slug === "rejones"
        ? /^(?:rejones|corrida de rejones|corrida|corrida de toros|toros)$/.test(key(row.type))
        : /^(?:corrida|corrida de toros|toros|corrida magallanica|ix corrida magallanica)$/.test(key(row.type))))
    ))) continue;
    events.push({
      id, date, time: null, sourceLocalDate: date, sourceLocalTime: null,
      sourceTimeZone: "Europe/Madrid", location: "Sanlúcar de Barrameda (Cádiz)", plaza: "Plaza de Toros de El Pino",
      country: "España", title, name: title, type, contentType: "festejo",
      image: null, breeding: "", participants: [], deferred: false,
      televised: false, televisionUnconfirmed: true, channel: "Sin TV",
      eventUrl: sourceUrl, sourceUrl, sources: [source],
      sourceDetails: [{name: source, sourceUrl, confidence: 96, fetchedAt: null}],
      fieldSources: {date: sourceUrl, plaza: sourceUrl, type: sourceUrl},
      confidence: 96, status: "confirmed",
    });
    added++;
  }
  return added;
}
