const date = "2027-06-27";
const id = "saint-sever-2027-06-27-corrida";
const title = "Corrida de las fiestas de Saint-Sever";
const sourceUrl = "https://toreria.jimdofree.com/";
const corroboration = "https://www.aplausos.es/las-plazas-de-toros-del-sudoeste-frances-calientan-motores/";
const time = "18:00";
const timeSource = "https://www.vueltaalostoros.fr/saint-sever-la-ganaderia-devoilee-pour-les-fetes-de-la-saint-jean-2027/";
const key = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export function projectSaintSever2027(events, todayKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(todayKey ?? "") || todayKey > date) return 0;
  const matches = events.filter(row => row.id === id || (
    (row.sourceLocalDate || row.date) === date && row.contentType !== "programa" &&
    (!row.country || /^(?:fr|francia|france)$/.test(key(row.country))) &&
    /\bsaint sever\b/.test(key([row.location, row.city, row.plaza, row.venue].join(" "))) &&
    /\bcorrida\b/.test(key([row.type, row.name, row.title].join(" ")))
  ));
  if (matches.length) {
    const [r] = matches;
    if (matches.length !== 1 || r.id !== id || r.sourceLocalDate !== date || r.date !== date ||
        r.sourceTimeZone !== "Europe/Paris" || r.status !== "confirmed" || r.deferred ||
        r.contentType !== "festejo" || key(r.country) !== "francia" ||
        !/\bsaint sever\b/.test(key(r.location)) || key(r.type) !== "corrida de toros" ||
        key(r.breeding) !== "luis algarra polera" || r.time || r.sourceLocalTime || r.fieldSources?.localTime) return 0;
    Object.assign(r, {time, sourceLocalTime: time, fieldSources: {...r.fieldSources, localTime: timeSource}});
    return 1;
  }
  events.push({
    id, date, time, sourceLocalDate: date, sourceLocalTime: time, sourceTimeZone: "Europe/Paris",
    location: "Saint-Sever (Landes) Francia", country: "Francia", plaza: "Arènes de Saint-Sever",
    name: title, title, type: "Corrida de toros", contentType: "festejo",
    image: null, breeding: "Luis Algarra Polera", participants: [], deferred: false,
    televised: false, televisionUnconfirmed: true, channel: "Sin TV",
    eventUrl: sourceUrl, sourceUrl, sources: ["Toreria", "Aplausos"],
    sourceDetails: [
      {name: "Toreria", sourceUrl, confidence: 96, fetchedAt: null},
      {name: "Aplausos", sourceUrl: corroboration, confidence: 90, fetchedAt: null},
    ],
    fieldSources: {date: sourceUrl, plaza: sourceUrl, type: sourceUrl, breeding: sourceUrl, localTime: timeSource},
    confidence: 96, status: "confirmed",
  });
  return 1;
}
