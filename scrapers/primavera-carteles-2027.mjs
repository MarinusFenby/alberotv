const illescas = {
  key: "illescas", city: "Illescas", location: "Illescas (Toledo)", venue: "Plaza de Toros Cubierta de Illescas",
  country: "España", zone: "Europe/Madrid", source: "MaxiToro",
  url: "https://www.maxitoro.com/actualidad/maxitoro-presenta-una-feria-del-milagro-2027-lujo-557",
  countSource: "https://elestoconazo.es/wp-content/uploads/2026/12/HZLRffVW0AA13rf.jpeg",
  title: "Feria del Milagro"
};
const illescasReplacement = {
  announced: "2026-12-26",
  id: "illescas-2027-03-13-corrida",
  source: "https://www.maxitoro.com/actualidad/cesar-jimenez-reaparece-en-illescas-13-marzo-sustituyendo-roca-rey-559",
  participants: ["Alejandro Talavante", "Juan Ortega", "César Jiménez"]
};
const villaseca = {
  key: "villaseca-de-la-sagra", city: "Villaseca de la Sagra", location: "Villaseca de la Sagra (Toledo)", venue: "Plaza de Toros La Sagra",
  country: "España", zone: "Europe/Madrid", source: "Ayuntamiento de Villaseca de la Sagra",
  url: "https://www.villasecadelasagra.es/es/noticias/villaseca-de-la-sagra-presenta-la-v-corrida-de-toros-benefica",
  title: "V Corrida de Toros Benéfica"
};
const vic = {
  key: "vic-fezensac", city: "Vic-Fezensac", location: "Vic-Fezensac (Gers) Francia", venue: "Arènes Joseph Fourniol",
  country: "Francia", zone: "Europe/Paris", source: "Club Taurin Vicois",
  url: "https://toros-en-vic.fr/2026/12/07/les-ganaderias-pour-la-feria-2026-2/",
  title: "Feria del Toro de Vic-Fezensac"
};
const tresPuyazos = {
  key: "san-agustin-del-guadalix", city: "San Agustín del Guadalix",
  location: "San Agustín del Guadalix (Madrid)", venue: "Plaza de Toros de San Agustín del Guadalix",
  country: "España", zone: "Europe/Madrid", source: "Club Taurino 3 Puyazos",
  url: "https://suertematadortoros.com/blog/2026/11/20/el-club-taurino-3-puyazos-ha-dado-a-conocer-las-ganaderias-de-su-sexta-edicion/",
  timeSource: "https://tendidodigital.es/noticias/la-feria-del-aficionado-de-3-puyazos-ya-tiene-fecha-san-agustin-del-guadalix-acogera-tres-festejos-el-24-y-25-de-abril-de-2027",
  participantsSource: "https://lavozdeltoro.es/noticias/el-club-taurino-3-puyazos-hace-oficiales-los-carteles-de-la-feria-del-aficionado-2027-en-san-agustin-del-guadalix",
  contestParticipantsSource: "https://chicuelinasytafalleras.com/actualidad/la-feria-del-aficionado-2027-ya-es-oficial",
  title: "Feria del Aficionado"
};
const ceret = {
  key: "ceret", city: "Céret", location: "Céret (Pyrénées-Orientales) Francia", venue: "Arènes de Céret",
  country: "Francia", zone: "Europe/Paris", source: "ADAC (comunicado en Feria TV)",
  url: "https://feria.tv/agenda/2330/ceret-de-toros/", title: "Céret de Toros"
};
const corrida = "Corrida de toros";
const schedule = [
  [illescas, "2027-03-13", "17:30", "corrida", corrida, "Domingo Hernández", 6,
    ["Alejandro Talavante", "Juan Ortega", "Roca Rey"]],
  [illescas, "2027-03-14", "17:30", "rejones", "Rejones", "Pablo Hermoso de Mendoza", 6,
    ["Sergio Galán", "Lea Vicens", "Guillermo Hermoso de Mendoza"]],
  [villaseca, "2027-03-20", "17:00", "corrida-benefica", corrida,
    "Adolfo Martín, Baltasar Ibán, Cebada Gago, Herederos de Celestino Cuadri, Fuente Ymbro, Peñajara", 6, ["Morenito de Aranda"]],
  [tresPuyazos, "2027-04-24", "12:00", "novillada-desafio", "Novillada con picadores",
    "La Jotera, Juan Vicente Mora", null, ["Jesús de la Calzada","Alberto Donaire"]],
  [tresPuyazos, "2027-04-24", "18:30", "corrida-desafio", corrida,
    "Prieto de la Cal, Reta de Casta Navarra", null, ["Sánchez Vara","Damián Castaño","Francisco Montero"]],
  [tresPuyazos, "2027-04-25", "12:00", "concurso", "Corrida de toros (concurso de ganaderías)",
    "Juan Luis Fraile, Barcial, Baltasar Ibán, Dolores Aguirre, Valdellán, Fernando Pereira Palha", null, ["Octavio Chacón","José Cabrera","Cristian Pérez"]],
  [vic, "2027-05-15", "11:00", "novillada", "Novillada con picadores", "Saltillo", 6, []],
  [vic, "2027-05-15", "18:00", "corrida", corrida, "Dolores Aguirre", 6, []],
  [vic, "2027-05-16", "11:00", "concurso", "Corrida de toros (concurso de ganaderías)",
    "Saltillo, Fraile, Barcial, Samuel Flores, Araúz de Robles, Valdellán", null, []],
  [vic, "2027-05-16", "18:00", "corrida", corrida, "Pallarés", 6, []],
  [vic, "2027-05-17", "11:00", "sin-picadores", "Novillada sin picadores", "", null, []],
  [vic, "2027-05-17", "17:00", "corrida", corrida, "Miura", 6, []],
  [ceret, "2027-07-17", "11:00", "novillada", "Novillada", "São Martinho", 4, []],
  [ceret, "2027-07-17", "18:00", "corrida-desafio", corrida, "Reta de Casta Navarra, Dias Coutinho", null, []],
  [ceret, "2027-07-18", "11:00", "novillada", "Novillada", "Isaías y Tulio Vázquez", 4, []],
  [ceret, "2027-07-18", "18:00", "corrida", corrida, "José Escolar Gil", null, []],
];
const key = (v = "") => String(v ?? "").normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const samePlace = (row, group) => [row.location, row.venue, row.venueName, row.name]
  .map(key).some(x => [key(group.city), key(group.venue)].some(needle => ` ${x} `.includes(` ${needle} `)));

// Two editorial aliases for verified cartels only. In particular, "Fraile" is
// not an identity outside this contest. Reuse its existing canonical hierro.
const verifiedBreedingLabels = {
  "villaseca-de-la-sagra-2027-03-20-corrida-benefica": [
    "Herederos de Celestino Cuadri", "Hijos de Celestino Cuadri Vides",
  ],
  "vic-fezensac-2027-05-16-concurso": ["Fraile", "Juan Luis Fraile"],
};
const normalizeVerifiedBreedingLabel = (breeding, id) => {
  const pair = verifiedBreedingLabels[id];
  return pair ? breeding.split(", ").map(name => name === pair[0] ? pair[1] : name).join(", ") : breeding;
};

// A fixture already imported for this same venue, date and session wins. Unknown
// time is only a collision for the same family; do not merge morning and evening.
export function projectVerifiedSpring2027(events, todayKey) {
  if (!todayKey) return 0;
  let added = 0;
  for (const [group, date, time, suffix, type, breeding, count, participants] of schedule) {
    if (date < todayKey) continue;
    const id = `${group.key}-${date}-${suffix}`;
    const isIllescasReplacement = id === illescasReplacement.id && todayKey >= illescasReplacement.announced;
    const issuedParticipants = isIllescasReplacement ? illescasReplacement.participants : participants;
    if (isIllescasReplacement) {
      // Only replace the original three names, with the dated promoter's notice.
      const hits = events.filter(row => row.id === id || (row.sourceLocalDate || row.date) === date &&
        row.contentType === "festejo" && samePlace(row, group) &&
        (!(row.sourceLocalTime || row.time) || (row.sourceLocalTime || row.time) === time));
      const [row] = hits;
      if (hits.length === 1 && row.id === id && row.date === date && row.sourceLocalDate === date &&
          row.sourceLocalTime === time && row.sourceTimeZone === group.zone && row.country === group.country &&
          row.location === group.location && (row.plaza || row.venue) === group.venue &&
          (!row.venue || row.venue === group.venue) && row.type === type && row.breeding === breeding &&
          row.cattleCount === count && row.status === "confirmed" && !row.deferred &&
          row.contentType === "festejo" && row.sourceUrl === group.url &&
          (!row.fieldSources?.participants || row.fieldSources.participants === group.url) &&
          Array.isArray(row.participants) && row.participants.length === participants.length &&
          participants.every((name, i) => row.participants[i] === name)) {
        row.participants = [...issuedParticipants];
        row.fieldSources = {...row.fieldSources, participants: illescasReplacement.source};
      }
    }
    const issuedBreeding = normalizeVerifiedBreedingLabel(breeding, id);
    if (issuedBreeding !== breeding) {
      const exact = events.filter(row => row.id === id);
      if (exact.length === 1) {
        const [row] = exact;
        if (row.status === "confirmed" && row.contentType === "festejo" && row.country === group.country &&
            row.sourceUrl === group.url && (row.sourceLocalDate || row.date) === date &&
            (row.sourceLocalTime || row.time) === time && row.type === type &&
            samePlace(row, group) && row.breeding === breeding) {
          row.breeding = issuedBreeding;
        }
      }
    }
    const participantSource = (isIllescasReplacement && illescasReplacement.source) || (suffix === "concurso" && group.contestParticipantsSource) || group.participantsSource;
    // Enrich only the exact, still-empty official fair card. Never overwrite
    // an existing lineup or modify another session on place/date alone.
    if (participantSource && participants.length && !isIllescasReplacement) {
      const exact = events.filter(row => row.id === id);
      if (exact.length) {
        const [row] = exact;
        if (exact.length === 1 && row.status === "confirmed" && row.contentType === "festejo" &&
            (row.sourceLocalDate || row.date) === date && (row.sourceLocalTime || row.time) === time &&
            samePlace(row, group) && (!row.participants || Array.isArray(row.participants) && !row.participants.length) &&
            !row.fieldSources?.participants) {
          row.participants = [...participants];
          row.fieldSources = { ...row.fieldSources, participants: participantSource };
        }
        continue;
      }
    }
    const family = value => key(value).startsWith("novillada") ? "novillada" :
      key(value).includes("rejon") ? "rejones" : key(value).includes("corrida") ? "corrida" : key(value);
    if (events.some(row => row.id === id || (row.sourceLocalDate || row.date) === date &&
        row.contentType !== "programa" && samePlace(row, group) &&
        ((row.sourceLocalTime || row.time) === time ||
        (!(row.sourceLocalTime || row.time) && (!row.type || family(row.type) === family(type)))))) continue;
    const title = suffix === "concurso" ? `Corrida concurso de ganaderías · ${group.title}` :
      suffix.endsWith("-desafio") ? `${type} (desafío ganadero) · ${group.title}` : `${type} · ${group.title}`;
    events.push({
      id, date, time, channel: "Sin TV", deferred: false, televised: false, televisionUnconfirmed: true,
      location: group.location, venue: group.venue, type,
      ...(suffix === "concurso" ? { category: corrida } : {}),
      contentType: "festejo", breeding: issuedBreeding, participants: [...issuedParticipants],
      name: title, title, image: null, eventUrl: group.url, sourceUrl: group.url,
      sourceLocalDate: date, sourceLocalTime: time, sourceTimeZone: group.zone,
      ...(count == null ? {} : { cattleCount: count }),
      sources: [group.source], sourceDetails: [{ name: group.source, confidence: 96, sourceUrl: group.url, fetchedAt: null }],
      fieldSources: { date: group.url, localTime: group.timeSource || group.url, type: group.url,
        ...(participantSource && participants.length ? { participants: participantSource } : {}),
        ...(breeding ? { breeding: group.url } : {}),
        ...(count == null ? {} : { cattleCount: group.countSource || group.url }) },
      country: group.country, confidence: 96, status: "confirmed"
    });
    added++;
  }
  return added;
}
