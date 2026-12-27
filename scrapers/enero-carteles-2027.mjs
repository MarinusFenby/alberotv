const merida = {
  id: "altoromexico-6280f0be567990",
  date: "2027-01-01",
  location: "Mérida (Yucatán) México",
  zone: "America/Merida",
  type: "Rejones",
  participants: ["Emiliano Gamero", "Cuauhtémoc Ayala", "Guillermo Hermoso de Mendoza"],
  groups: ["Forcados del Aposento de Chamusca", "Forcados Amadores de México"],
  source: "https://www.altoromexico.com/?acc=noticiad&id=53274"
};
const arandas = {
  id: "altoromexico-2ae0d7d28fdb26",
  date: "2027-01-09",
  location: "Arandas (Jalisco) México",
  zone: "America/Mexico_City",
  type: "Corrida de toros",
  participants: ["Pablo Hermoso de Mendoza", "Alfredo Ríos El Conde", "Xavier Ocampo",
    "Óscar Rodríguez El Sevillano", "Antonio García El Chihuahua", "Manuel Quijas"],
  source: "https://suertematadortoros.com/blog/2026/12/08/corrida-charro-taurina-en-arandas-el-9-de-enero-de-2027/"
};
const same = (a, b) => Array.isArray(a) && a.length === b.length &&
  b.every((x, i) => x === a[i]);
const matches = (r, fact) => r.date === fact.date && r.sourceLocalDate === fact.date &&
  r.sourceLocalTime === "16:30" && r.sourceTimeZone === fact.zone &&
  r.location === fact.location && r.country === "México" &&
  r.contentType === "festejo" && r.type === fact.type && r.cattleCount === 6 &&
  r.status === "confirmed";
function apply(events, facts, patch) {
  const hits = events.flatMap((row, i) => row?.id === facts.id ? [i] : []);
  if (!hits.length) return "absent";
  if (hits.length !== 1) return "needs_review";
  const [i] = hits;
  const row = events[i];
  if (!matches(row, facts)) return "needs_review";
  const change = patch(row);
  if (typeof change === "string") return change;
  events[i] = { ...row, ...change };
  return "applied";
}

export function applyVerifiedJanuaryCartels(events) {
  return {
    merida: apply(events, merida, r => {
      if (r.breeding !== "José Barba" || r.collectiveParticipants != null) return "needs_review";
      if (same(r.participants, merida.participants)) return "unchanged";
      if (!same(r.participants, [...merida.participants, ...merida.groups])) return "needs_review";
      return { participants: [...merida.participants],
        fieldSources: { ...r.fieldSources, participants: merida.source } };
    }),
    arandas: apply(events, arandas, r => {
      if (!same(r.participants, arandas.participants)) return "needs_review";
      if (r.breeding === "Marrón, Cerro Viejo") return "unchanged";
      if ((r.breeding ?? "") !== "") return "needs_review";
      // 2 Marrón (rejones) + 4 Cerro Viejo. No se identifica ganadería ni
      // número adicionales para el abridor: se conserva el recuento publicado.
      return { breeding: "Marrón, Cerro Viejo",
        fieldSources: { ...r.fieldSources, breeding: arandas.source } };
    })
  };
}

export function fillMeridaNewYearVenue(events, todayKey) {
  if (!todayKey || merida.date < todayKey) return 0;
  const hits = events.filter(r => r?.id === merida.id || (r?.contentType === "festejo" &&
    (r.sourceLocalDate || r.date) === merida.date && r.location === merida.location));
  if (hits.length !== 1) return 0;
  const [r] = hits;
  const venue = "Plaza de Toros Monumental de Mérida";
  if (r.id !== merida.id || !matches(r,merida) || r.deferred || r.breeding !== "José Barba" ||
      !same(r.participants,merida.participants) || r.plaza || r.fieldSources?.plaza ||
      (r.venue && r.venue !== venue)) return 0;
  r.plaza = venue;
  r.fieldSources = {...r.fieldSources,plaza:merida.source};
  return 1;
}

const tiziminNotice = "https://www.peninsulataurina.com/2026/11/conozca-los-carteles-de-la-feria-de.html";
const yucatanVenues = [
  { id: "altoromexico-1be6d32444219a", date: "2027-01-03", hour: "16:00",
    location: "Tizimín (Yucatán) México", type: "Festejo mixto", breeding: "La Estancia",
    participants: ["Pablo Hermoso de Mendoza", "Leo Valadez"],
    plaza: "Plaza de toros artesanal de Tizimín", source: tiziminNotice },
  { id: "altoromexico-16a406962c5f70", date: "2027-01-17", hour: "16:00",
    location: "Tizimín (Yucatán) México", type: "Festejo mixto", breeding: "San Martín de Porres",
    participants: ["Hernán Ondarza", "Uriel Moreno El Zapata", "Paco Rocha", "Antonio García El Chihuahua"],
    plaza: "Plaza de toros artesanal de Tizimín", source: tiziminNotice },
  { id: "altoromexico-1a8ba7a4ecb976", date: "2027-01-05", hour: "16:30",
    location: "Pocboc (Campeche) México", type: "Corrida de toros", breeding: "Quiriceo",
    participants: ["Israel Téllez", "Juan Pedro Herrera"], plaza: "Plaza de toros artesanal de Pocboc",
    source: "https://www.peninsulataurina.com/2026/10/pocboc-suma-otra-corrida-sus-fiestas.html" }
];

// The venue references identify three cards; Pocboc January 6 is a separate booking.
export function fillTiziminPocbocVenues(events, todayKey) {
  if (!todayKey) return 0;
  let changed = 0;
  for (const fact of yucatanVenues) {
    if (fact.date < todayKey) continue;
    const hits = events.filter(r => r?.id === fact.id || (r?.contentType === "festejo" &&
      r.location === fact.location && (r.sourceLocalDate || r.date) === fact.date &&
      (!r.sourceLocalTime || r.sourceLocalTime === fact.hour)));
    if (hits.length !== 1) continue;
    const [r] = hits;
    if (r.id !== fact.id || r.date !== fact.date || r.sourceLocalDate !== fact.date ||
        r.sourceLocalTime !== fact.hour || r.sourceTimeZone !== "America/Merida" ||
        r.country !== "México" || r.location !== fact.location || r.type !== fact.type ||
        r.contentType !== "festejo" || r.status !== "confirmed" || r.deferred ||
        r.cattleCount !== 4 || r.breeding !== fact.breeding || !same(r.participants, fact.participants) ||
        r.plaza || r.fieldSources?.plaza || (r.venue && r.venue !== fact.plaza)) continue;
    r.plaza = fact.plaza;
    r.fieldSources = {...r.fieldSources, plaza: fact.source};
    changed++;
  }
  return changed;
}
