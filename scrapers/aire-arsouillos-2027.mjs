const date = "2027-05-01";
const id = "aire-sur-adour-2027-05-01-novillada-arsouillos";
const title = "Novillada de Les Arsouillos";
const sourceUrl = "https://feria.tv/news/3906/aire-sur-adour-los-raso-de-portillo-para-la-novillada-de-los-arsouillos/";
const key = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export function projectAireArsouillos2027(events, todayKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(todayKey ?? "") || todayKey > date) return 0;
  if (events.some(row => row.id === id || (
    (row.sourceLocalDate || row.date) === date && row.contentType !== "programa" &&
    (!row.country || /^(?:fr|francia|france)$/.test(key(row.country))) &&
    /\baire sur (?:l )?adour\b/.test(key([row.location, row.city, row.plaza, row.venue].join(" "))) &&
    /\b(?:novillada|arsouillos)\b/.test(key([row.type, row.name, row.title].join(" ")))
  ))) return 0;
  events.push({
    id, date, time: null, sourceLocalDate: date, sourceLocalTime: null, sourceTimeZone: "Europe/Paris",
    location: "Aire-sur-l’Adour (Landes) Francia", country: "Francia",
    name: title, title, type: "Novillada", contentType: "festejo",
    image: null, breeding: "El Raso de Portillo", cattleCount: 6, participants: [], deferred: false,
    televised: false, televisionUnconfirmed: true, channel: "Sin TV",
    eventUrl: sourceUrl, sourceUrl, sources: ["Feria TV"],
    sourceDetails: [{name: "Feria TV", sourceUrl, confidence: 96, fetchedAt: null}],
    fieldSources: {date: sourceUrl, type: sourceUrl, breeding: sourceUrl, cattleCount: sourceUrl},
    confidence: 96, status: "confirmed",
  });
  return 1;
}
