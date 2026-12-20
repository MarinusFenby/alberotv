const date = "2027-10-12";
const id = "las-ventas-2027-10-12-corrida-hispanidad";
const title = "Corrida de la Hispanidad";
const source = "Las Ventas / Plaza 1";
const sourceUrl = "https://www.las-ventas.com/actualidad/morante-de-la-puebla-tres-tardes-en-las-ventas-la-proxima-temporada";
const typeUrl = "https://www.europasur.es/toros/morante-puebla-roma-madrid-2027_0_2008598845.html";
const key = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export function projectMadridHispanidad2027(events, todayKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(todayKey ?? "") || todayKey > date) return 0;
  if (events.some(row => row.id === id || (
    (row.sourceLocalDate || row.date) === date && row.contentType !== "programa" &&
    (!row.country || /^(?:es|espana|spain)$/.test(key(row.country))) &&
    (/\blas ventas\b/.test(key([row.location, row.plaza, row.venue, row.venueName].join(" "))) ||
      (/^madrid(?: espana)?$/.test(key(row.location)) &&
        /\bhispanidad\b/.test(key([row.name, row.title].join(" "))))) &&
    !/\b(?:novillada|rejones|rejoneo|recortes|encierro)\b/.test(key(row.type))
  ))) return 0;
  events.push({
    id, date, time: null, sourceLocalDate: date, sourceLocalTime: null, sourceTimeZone: "Europe/Madrid",
    location: "Madrid (España)", plaza: "Plaza de Toros de Las Ventas", country: "España",
    name: title, title, type: "Corrida de toros", contentType: "festejo",
    image: null, breeding: "", participants: ["Morante de la Puebla"], deferred: false,
    televised: false, televisionUnconfirmed: true, channel: "Sin TV",
    eventUrl: sourceUrl, sourceUrl, sources: [source, "Europa Sur"],
    sourceDetails: [
      {name: source, sourceUrl, confidence: 100, fetchedAt: null},
      {name: "Europa Sur", sourceUrl: typeUrl, confidence: 93, fetchedAt: null},
    ],
    fieldSources: {date: sourceUrl, plaza: sourceUrl, participants: sourceUrl, type: typeUrl},
    confidence: 100, status: "confirmed",
  });
  return 1;
}
