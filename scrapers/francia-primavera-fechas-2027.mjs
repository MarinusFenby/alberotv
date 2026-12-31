const aignan = {
  slug: "aignan", place: "Aignan", location: "Aignan (Gers) Francia",
  source: "Aignan y Toros", url: "https://torofiesta.com/48582-48582/"
};
const garlin = {
  slug: "garlin", place: "Garlin", location: "Garlin (Pyrénées-Atlantiques) Francia",
  source: "Peña Taurine Garlinoise",
  url: "https://www.vueltaalostoros.fr/garlin-la-pena-taurine-garlinoise-a-deja-choisi-la-ganaderia-pour-2027/"
};
const gamarde = {
  slug: "gamarde-les-bains", place: "Gamarde-les-Bains", location: "Gamarde-les-Bains (Landes) Francia",
  venue: "Arènes de Gamarde-les-Bains", source: "Peña Gamardaise",
  url: "https://www.mundillo-taurino.com/gamarde-devoile-sa-ganaderia-pour-la-corrida-du-11-avril-2027/",
  previousDate: "2027-04-11",
  dateUrl: "https://www.aplausos.es/las-elecciones-presidenciales-de-francia-cambian-de-fecha-la-corrida-de-gamarde-les-bains/",
  lineup: ["Daniel Crespo", "Aarón Palacio", "Julio Norte"],
  lineupUrl: "https://feria.tv/news/3902/les-jeunes-valeurs-du-toreo-se-donnent-rendez-vous-a-gamarde/"
};
const mimizan = {
  slug: "mimizan", place: "Mimizan", location: "Mimizan (Landes) Francia",
  source: "Club Taurin Mimizannais (Feria TV)",
  url: "https://feria.tv/agenda/2356/corrida/"
};
const parentis = {
  slug: "parentis-en-born", place: "Parentis-en-Born", location: "Parentis-en-Born (Landes) Francia",
  venue: "Arènes Roland Portalier", source: "Ville de Parentis-en-Born",
  url: "https://www.parentis.fr/actualites/parentis-en-born-fete-les-100-ans-de-ses-arenes-avec-sept-elevages/"
};
const saintPerdon = {
  slug: "mont-de-marsan", place: "Mont-de-Marsan", location: "Mont-de-Marsan (Landes) Francia",
  venue: "Arènes du Plumaçon", time: "16:30", source: "Peña La Muleta",
  url: "https://www.vueltaalostoros.fr/saint-perdon-la-pena-la-muleta-a-choisi-une-ganaderia-qui-fera-ses-debuts-en-france/",
  typeUrl: "https://www.mundillo-taurino.com/cartels-2027/"
};
const entries = [
  [aignan, "2027-03-28", "novillada-sin-picadores", "Novillada sin picadores", "Pascua en Aignan", ""],
  [aignan, "2027-03-28", "corrida", "Corrida de toros", "Pascua en Aignan", ""],
  [garlin, "2027-04-04", "novillada", "Novillada con picadores", "Novillada de Primavera de Garlin", "El Palmeral"],
  [gamarde, "2027-04-10", "corrida", "Corrida de toros", "Corrida de Gamarde-les-Bains", "Victoriano del Río"],
  [mimizan, "2027-06-12", "corrida", "Corrida de toros", "Corrida de Mimizan", "Pagès-Mailhan"],
  [saintPerdon, "2027-04-03", "novillada-saint-perdon", "Novillada con picadores", "Novillada de Saint-Perdon", "José González"],
  [parentis, "2027-08-07", "novillada-concurso", "Novillada", "Novillada concurso", "Saltillo, Prieto de la Cal, Dolores Aguirre, José Escolar Gil, Rehuelga, Los Maños", 6],
  [parentis, "2027-08-08", "novillada-centenario", "Novillada", "Novillada del Centenario", "Santiago Domecq"]
];
const key = (v) => String(v ?? "").normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const family = (v) => {
  const x = key(v);
  if (!x || x === "festejo" || x === "festejo taurino") return "";
  if (x.includes("campera") || x.includes("festival")) return "excluded";
  if (x.includes("novillada")) return "novillada";
  if (x.includes("corrida")) return "corrida";
  return x;
};

// These are organizer-announced dates, without confirmed start times.
// Once a dated card from a source appears, keep it instead of the placeholder.
export function projectFrenchSpringDates2027(events, todayKey) {
  if (!todayKey) return 0;
  let added = 0;
  for (const [site, date, session, type, title, breeding, cattleCount] of entries) {
    if (date < todayKey) continue;
    const id = `${site.slug}-${site.previousDate ?? date}-${session}`;
    if (site.previousDate) {
      const matchingDates = events.filter(row => row.id === id || (
        [site.previousDate, date].includes(row.sourceLocalDate || row.date) &&
        key(row.location) === key(site.location) && key(row.country) === "francia" &&
        row.contentType === "festejo" && family(row.type) === family(type)
      ));
      if (matchingDates.length > 1) continue;
      const [candidate] = matchingDates;
      if (candidate && candidate.id !== id) continue;
      if (candidate && (candidate.sourceLocalDate || candidate.date) === site.previousDate) {
        if (candidate.status !== "confirmed" || candidate.deferred || candidate.contentType !== "festejo" ||
            key(candidate.country) !== "francia" || key(candidate.location) !== key(site.location) ||
            key(candidate.type) !== key(type) || key(candidate.breeding) !== key(breeding) ||
            candidate.date !== site.previousDate || candidate.sourceTimeZone !== "Europe/Paris" ||
            candidate.time || candidate.sourceLocalTime ||
            !Array.isArray(candidate.participants) ||
            (candidate.participants.length && candidate.participants.map(key).sort().join("|") !== site.lineup.map(key).sort().join("|"))) continue;
        candidate.date = date;
        candidate.sourceLocalDate = date;
        candidate.fieldSources = {...candidate.fieldSources, date:site.dateUrl};
      }
    }
    if (site.lineup) {
      const matches = events.filter(row => row.id === id);
      const [row] = matches;
      if (matches.length === 1 && row.status === "confirmed" &&
          !row.deferred && row.contentType === "festejo" &&
          (row.sourceLocalDate || row.date) === date &&
          key(row.country) === "francia" && key(row.location) === key(site.location) &&
          key(row.type) === key(type) && key(row.breeding) === key(breeding) &&
          Array.isArray(row.participants) && row.participants.length === 0 &&
          !Object.hasOwn(row.fieldSources ?? {}, "participants")) {
        row.participants = [...site.lineup];
        row.fieldSources = {...row.fieldSources, participants: site.lineupUrl};
      }
    }
    const exists = events.some(row => row.id === id || (
      (row.sourceLocalDate || row.date) === date &&
      row.contentType !== "programa" &&
      (!row.country || ["francia", "france", "fr"].includes(key(row.country))) &&
      [row.location, row.name, row.plaza, row.venue, row.venueName].some(where => ` ${key(where)} `.includes(` ${key(site.place)} `)) &&
      (!family(row.type) || family(row.type) === family(type))
    ));
    if (exists) continue;
    events.push({
      id, date, time: site.time ?? null, channel: "Sin TV", deferred: false, televised: false, televisionUnconfirmed: true,
      location: site.location, ...(site.venue ? { venue: site.venue } : {}),
      ...((site === parentis || site === saintPerdon) ? {plaza: site.venue} : {}),
      ...(cattleCount ? {cattleCount} : {}),
      type, contentType: "festejo", breeding, participants: [...(site.lineup ?? [])],
      name: `${type} · ${title}`, title, image: null, eventUrl: site.url, sourceUrl: site.url,
      sourceLocalDate: date, sourceLocalTime: site.time ?? null, sourceTimeZone: "Europe/Paris",
      sources: [site.source], sourceDetails: [{name: site.source, confidence: 96, sourceUrl: site.url, fetchedAt: null}],
      fieldSources: {date: site.dateUrl ?? site.url, type: site.typeUrl ?? site.url, ...(site.time ? {localTime: site.url} : {}), ...(breeding ? {breeding: site.url} : {}),
        ...((site === parentis || site === saintPerdon) ? {plaza: site.url} : {}), ...(cattleCount ? {cattleCount: site.url} : {}),
        ...(site.lineupUrl ? {participants: site.lineupUrl} : {})},
      country: "Francia", confidence: 96, status: "confirmed"
    });
    added++;
  }
  return added;
}

const condrette = {
  place: 'Mugron "Arènes de Condrette" (Landes) Francia',
  date: "2027-03-29", plaza: "Arènes de Condrette",
  source: "https://lavozdeltoro.es/noticias/mugron-desvela-los-carteles-de-su-doble-jornada-novilleril-para-marzo-de-2027-con-el-debut-en-francia-de-ignacio-perez-tabernero"
};
const louisThiers = {
  place: "Saint-Martin-de-Crau (Arènes Louis Thiers) Francia",
  date: "2027-04-10", plaza: "Arènes municipales Louis Thiers",
  source: "https://torosagenda.com/plaza/saint-martin-de-crau"
};
const venues = [
  ["mugron-2027-03-29-sin-picadores", condrette, "Novillada sin picadores", "11:00"],
  ["mugron-2027-03-29-con-picadores", condrette, "Novillada con picadores", "16:30"],
  ["saint-martin-de-crau-2027-04-10-novillada", louisThiers, "Novillada con picadores", "11:00"],
  ["saint-martin-de-crau-2027-04-10-corrida", louisThiers, "Corrida de toros", "16:30"]
];

// Estructura el recinto ya documentado en los cuatro carteles exactos.
export function fillVerifiedFrenchSpringVenues(events, todayKey) {
  if (!todayKey) return 0;
  let filled = 0;
  for (const [id, venue, type, time] of venues) {
    if (venue.date < todayKey) continue;
    const rows = events.filter(row => row.id === id);
    const [row] = rows;
    if (rows.length !== 1 || row.contentType !== "festejo" || row.status !== "confirmed" ||
        row.deferred || row.cancelled || row.postponed || row.country !== "Francia" ||
        row.date !== venue.date || row.sourceLocalDate !== venue.date ||
        row.sourceTimeZone !== "Europe/Paris" || row.sourceLocalTime !== time ||
        key(row.location) !== key(venue.place) || row.type !== type ||
        row.plaza || row.venue || row.venueName || Object.hasOwn(row.fieldSources ?? {}, "plaza")) continue;
    row.plaza = venue.plaza;
    row.fieldSources = {...row.fieldSources, plaza: venue.source};
    filled++;
  }
  return filled;
}
