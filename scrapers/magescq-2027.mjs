const date = "2027-03-21";
const time = "16:30";
const id = "magescq-2027-03-21-novillada-sin-picadores";
const type = "Novillada sin picadores";
const title = "Novillada concurso de Magescq";
const source = "Club Taurin Cape et Corde (comunicado en Torofiesta)";
const sourceUrl = "https://torofiesta.com/49479-magescq-17/";
const key = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function refersToAnnouncedSession(row) {
  if (row.id === id) return true;
  if ((row.sourceLocalDate || row.date) !== date || key(row.contentType) === "programa") return false;
  if (row.country && !/^(?:fr|francia|france)$/.test(key(row.country))) return false;
  if (!/\bmagescq\b/.test(key([row.location, row.city, row.venue, row.plaza].join(" ")))) return false;
  const modality = key([row.type, row.name, row.title].join(" "));
  if (!/\bnovillada\b/.test(modality) || /\bcon picadores?\b/.test(modality)) return false;
  const rowTime = row.sourceLocalTime || row.time;
  // Defer to future organizer updates, even if the time changes or the event is cancelled.
  return !rowTime || rowTime === time || /\b(?:concurso|concours|la rosa)\b/.test(key([
    row.name, row.title, row.breeding
  ].join(" ")));
}

export function projectMagescq2027(events, todayKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(todayKey ?? "") || todayKey > date ||
      events.some(refersToAnnouncedSession)) return 0;

  // Four entrants and five novillos; the jury winner of the first four faces the fifth.
  // The organizers have not announced the entrants or the format of the morning show.
  events.push({
    id, date, time, sourceLocalDate: date, sourceLocalTime: time, sourceTimeZone: "Europe/Paris",
    location: "Magescq (Landes) Francia", venue: "Arènes de Magescq", country: "Francia",
    name: title, title, type, contentType: "festejo",
    image: null, breeding: "La Rosa", cattleCount: 5, participants: [], deferred: false,
    televised: false, televisionUnconfirmed: true, channel: "Sin TV",
    eventUrl: sourceUrl, sourceUrl, sources: [source],
    sourceDetails: [{name: source, sourceUrl, confidence: 96, fetchedAt: null}],
    fieldSources: {date: sourceUrl, localTime: sourceUrl, type: sourceUrl, venue: sourceUrl,
      breeding: sourceUrl, cattleCount: sourceUrl},
    confidence: 96, status: "confirmed"
  });
  return 1;
}
