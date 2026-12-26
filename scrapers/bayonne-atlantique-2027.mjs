const source = "Calendario de las Arènes de Bayonne (Torofiesta)";
const sourceUrl = "https://torofiesta.com/49416-bayonne-110/";
const confirmationUrl = "https://www.sudouest.fr/pyrenees-atlantiques/bayonne/pays-basque-bayonne-conserve-sept-spectacles-mais-modifie-les-dates-de-sa-saison-taurine-31961215.php";
const days = [
  ["27", "corrida-goyesca", "Corrida de toros", "Corrida goyesca azul"],
  ["28", "novillada", "Novillada con picadores", "Novillada con picadores"],
  ["28", "corrida", "Corrida de toros", "Corrida de toros"],
  ["29", "novillada", "Novillada sin picadores", "Novillada sin picadores"],
  ["29", "corrida", "Corrida de toros", "Corrida de clausura"]
];
const key = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function isBayonne(row) {
  if (row.country && !["fr", "francia", "france"].includes(key(row.country))) return false;
  return [row.location, row.plaza, row.venue, row.venueName]
    .some(value => /\b(?:bayonne|baiona|lachepaillet)\b/.test(key(value)));
}

function family(row) {
  const type = key(row.type);
  if (/\bnovillada\b/.test(type)) return "novillada";
  if (/\bcorrida\b/.test(type) && !/\b(?:rejones|mixta)\b/.test(type)) return "corrida";
  return "";
}

const closingDate = "2027-08-29";
const closingId = `bayonne-${closingDate}-corrida`;
const closingCountSource = "https://torofiesta.com/49495-bayonne-111/";

function fillBayonneClosingCount(events, todayKey) {
  if (closingDate < todayKey) return;
  const hits = events.filter(row => row.id === closingId ||
    ((row.sourceLocalDate || row.date) === closingDate && row.contentType !== "programa" &&
      isBayonne(row) && family(row) === "corrida"));
  if (hits.length !== 1) return;
  const [row] = hits;
  if (row.id !== closingId || row.date !== closingDate || row.sourceLocalDate !== closingDate ||
      row.sourceTimeZone !== "Europe/Paris" || !isBayonne(row) || key(row.plaza) !== "arenes de lachepaillet" ||
      row.type !== "Corrida de toros" || row.contentType !== "festejo" || row.status !== "confirmed" ||
      row.deferred || row.cattleCount != null || row.fieldSources?.cattleCount) return;
  row.cattleCount = 6;
  row.fieldSources = {...row.fieldSources, cattleCount: closingCountSource};
}

// Individually dated slots; the closing count is confirmed separately.
export function projectBayonneAtlantique2027(events, todayKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(todayKey ?? "")) return 0;
  let added = 0;
  for (const [day, slug, type, title] of days) {
    const date = `2027-08-${day}`, id = `bayonne-${date}-${slug}`;
    const slot = family({type});
    if (date < todayKey || events.some(row => row.id === id || (
      row.contentType !== "programa" && (row.sourceLocalDate || row.date) === date &&
      isBayonne(row) && family(row) === slot
    ))) continue;
    const corroborated = day === "27" || slot === "novillada";
    events.push({
      id, date, time: null, location: "Bayonne (Francia)", plaza: "Arènes de Lachepaillet",
      country: "Francia", name: title, title, type, contentType: "festejo",
      image: null, breeding: "", participants: [], deferred: false,
      televised: false, televisionUnconfirmed: true, channel: "Sin TV",
      sourceLocalDate: date, sourceLocalTime: null, sourceTimeZone: "Europe/Paris",
      eventUrl: sourceUrl, sourceUrl, sources: corroborated ? [source, "Sud Ouest"] : [source],
      sourceDetails: [
        {name: source, confidence: 95, sourceUrl, fetchedAt: null},
        ...(corroborated ? [{name: "Sud Ouest", confidence: 93, sourceUrl: confirmationUrl, fetchedAt: null}] : [])
      ],
      fieldSources: {date: sourceUrl, type: corroborated ? confirmationUrl : sourceUrl},
      confidence: 95, status: "confirmed"
    });
    added++;
  }
  fillBayonneClosingCount(events, todayKey);
  return added;
}

// July dates were confirmed after the civic calendar moved. The individual
// modalities are not allocated; an existing specific corrida wins on its date.
export function projectBayonneJuly2027(events, todayKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(todayKey ?? "")) return 0;
  const report = "https://www.vueltaalostoros.fr/bayonne-les-dates-de-la-temporada-2027-ont-ete-devoilees-officiellement/";
  let added = 0;
  for (const date of ["2027-07-17", "2027-07-18"]) {
    const id = `bayonne-${date}-corrida`;
    if (date < todayKey || events.some(row => row.id === id || (
      row.contentType !== "programa" && (row.sourceLocalDate || row.date) === date &&
      isBayonne(row) && /\b(?:corrida|rejoneo|rejones)\b/.test(key(row.type))
    ))) continue;
    const title = "Corrida de las fiestas de Bayonne";
    events.push({
      id, date, time: null, location: "Bayonne (Francia)", plaza: "Arènes de Lachepaillet",
      country: "Francia", name: title, title, type: "Corrida de toros", contentType: "festejo",
      image: null, breeding: "", participants: [], deferred: false,
      televised: false, televisionUnconfirmed: true, channel: "Sin TV",
      sourceLocalDate: date, sourceLocalTime: null, sourceTimeZone: "Europe/Paris",
      eventUrl: sourceUrl, sourceUrl, sources: [source, "Vuelta a los Toros", "Sud Ouest"],
      sourceDetails: [
        {name: source, confidence: 95, sourceUrl, fetchedAt: null},
        {name: "Vuelta a los Toros", confidence: 93, sourceUrl: report, fetchedAt: null},
        {name: "Sud Ouest", confidence: 93, sourceUrl: confirmationUrl, fetchedAt: null}
      ],
      fieldSources: {date: sourceUrl, type: report},
      confidence: 95, status: "confirmed"
    });
    added++;
  }
  return added;
}
