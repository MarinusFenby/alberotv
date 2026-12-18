const date = "2026-12-19";
const time = "16:00";
const id = "parla-2026-12-19-exhibicion-recortes";
const sourceUrl = "https://arribestaurinas.es/2026/12/17/parla-celebrara-una-exhibicion-de-recortadores-y-una-suelta-de-reses-tras-quedarse-sin-toros-en-sus-ultimas-fiestas-patronales/";
const agendaUrl = "https://vadetoros.es/agenda/";
const key = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function projectParlaRecortes(events, todayKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(todayKey ?? "") || todayKey > date) return 0;
  if (events.some(row => row.id === id || (
    (row.sourceLocalDate || row.date) === date &&
    row.contentType !== "programa" && /\bparla\b/.test(key(row.location || row.plaza)) &&
    (!row.country || /^(espana|es|spain)$/.test(key(row.country))) &&
    (!row.type || /recort|^festejo$/.test(key(row.type)))
  ))) return 0;
  const sources = ["Arribes Taurinas", "Va de Toros"];
  events.push({
    id, date, time, sourceLocalDate: date, sourceLocalTime: time, sourceTimeZone: "Europe/Madrid",
    location: "Parla (Madrid)", plaza: "Plaza de Toros de Parla", country: "España",
    type: "Recortes", contentType: "festejo", name: "Exhibición de recortadores", title: "Exhibición de recortadores",
    breeding: "Torrenueva", cattleCount: 1,
    participants: ["Said Embeyrik", "David Ramírez «El Peque»", "Daniel Alcalá «Chikitín»", "Sergio Martínez", "Eduardo «Edu» Sánchez"],
    channel: "Sin TV", televised: false, televisionUnconfirmed: true, deferred: false, image: null,
    sourceUrl, eventUrl: sourceUrl, sources, confidence: 94, status: "confirmed",
    sourceDetails: [sourceUrl, agendaUrl].map((url, i) => ({name: sources[i], confidence: 94, sourceUrl: url, fetchedAt: null})),
    fieldSources: {date: sourceUrl, localTime: sourceUrl, type: sourceUrl, participants: sourceUrl, breeding: sourceUrl, cattleCount: sourceUrl}
  });
  return 1;
}
