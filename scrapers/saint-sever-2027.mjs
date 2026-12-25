const date = "2027-06-27";
const id = "saint-sever-2027-06-27-corrida";
const title = "Corrida de las fiestas de Saint-Sever";
const sourceUrl = "https://toreria.jimdofree.com/";
const corroboration = "https://www.aplausos.es/las-plazas-de-toros-del-sudoeste-frances-calientan-motores/";
const key = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export function projectSaintSever2027(events, todayKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(todayKey ?? "") || todayKey > date) return 0;
  if (events.some(row => row.id === id || (
    (row.sourceLocalDate || row.date) === date && row.contentType !== "programa" &&
    (!row.country || /^(?:fr|francia|france)$/.test(key(row.country))) &&
    /\bsaint sever\b/.test(key([row.location, row.city, row.plaza, row.venue].join(" "))) &&
    /\bcorrida\b/.test(key([row.type, row.name, row.title].join(" ")))
  ))) return 0;
  events.push({
    id, date, time: null, sourceLocalDate: date, sourceLocalTime: null, sourceTimeZone: "Europe/Paris",
    location: "Saint-Sever (Landes) Francia", country: "Francia", plaza: "Arènes de Saint-Sever",
    name: title, title, type: "Corrida de toros", contentType: "festejo",
    image: null, breeding: "Luis Algarra Polera", participants: [], deferred: false,
    televised: false, televisionUnconfirmed: true, channel: "Sin TV",
    eventUrl: sourceUrl, sourceUrl, sources: ["Toreria", "Aplausos"],
    sourceDetails: [
      {name: "Toreria", sourceUrl, confidence: 96, fetchedAt: null},
      {name: "Aplausos", sourceUrl: corroboration, confidence: 90, fetchedAt: null},
    ],
    fieldSources: {date: sourceUrl, plaza: sourceUrl, type: sourceUrl, breeding: sourceUrl},
    confidence: 96, status: "confirmed",
  });
  return 1;
}
