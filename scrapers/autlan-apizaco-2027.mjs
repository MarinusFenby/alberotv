const presentation = "https://altoromexico.com/?acc=noticiad&id=53201";
const apizacoSource = "https://www.latierradeltoro.es/daniel-luque-y-olga-casado-anunciados-en-los-festejos-de-navidad-y-ano-nuevo-en-apizaco/225990/";
const autlan = [
  ["altoromexico-603fc4f118f96c", "2027-01-03", "Fernando Lomelí", ["Alejandro Fernández", "Axel López", "Morales Ramos"]],
  ["altoromexico-9d92993e8f8c02", "2027-02-06", "San Marcos", ["Uriel Moreno El Zapata", "Antonio García El Chihuahua", "Leo Valadez"]],
  ["altoromexico-1bc40fdd771bf1", "2027-02-07", "Boquilla del Carmen", ["Fortes", "Luis David", "Diego San Román"]],
  ["altoromexico-796d5dba9b662b", "2027-02-08", "Marrón", ["Emiliano Gamero", "Guillermo Hermoso de Mendoza", "Fauro Aloi"]],
  ["altoromexico-19ad1168516d83", "2027-02-09", "San Constantino", ["Antonio Ferrera", "Emilio de Justo", "Diego Silveti"]]
];

const key = (v) => String(v ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const roster = (v) => Array.isArray(v) ? v.map(key).sort().join("|") : null;

function existing(events, id, date, place, breeding, participants) {
  const hits = events.filter(r => r?.id === id || (r?.contentType === "festejo" &&
    (r.sourceLocalDate || r.date) === date && key(r.location) === key(place)));
  if (hits.length !== 1) return null;
  const [r] = hits;
  return r.id === id && r.date === date && r.sourceLocalDate === date && key(r.location) === key(place) &&
    r.sourceLocalTime === "17:00" && r.sourceTimeZone === "America/Mexico_City" && r.country === "México" &&
    r.contentType === "festejo" && r.status === "confirmed" && !r.deferred &&
    key(r.breeding) === key(breeding) && r.cattleCount === 6 && roster(r.participants) === roster(participants) ? r : null;
}

export function fillAutlanVenue2027(events, todayKey) {
  let n = 0;
  if (!todayKey) return n;
  for (const [id,date,breeding,participants] of autlan) {
    if (date < todayKey) continue;
    const r = existing(events,id,date,"Autlán (Jalisco) México",breeding,participants);
    const venue = "Plaza de Toros Alberto Balderas";
    if (!r || r.plaza || r.fieldSources?.plaza || (r.venue && key(r.venue) !== key(venue))) continue;
    r.plaza = venue;
    r.fieldSources = {...r.fieldSources,plaza:presentation};
    n++;
  }
  return n;
}

export function refineApizacoJan1Subtype(events, todayKey) {
  const date = "2027-01-01";
  if (!todayKey || date < todayKey) return 0;
  const row = existing(events,"altoromexico-8f69c5c39f4501",date,"Apizaco (Tlaxcala) México","García Méndez",
    ["Andrés García","Olga Casado","Juan Pablo Ibarra"]);
  if (!row || row.type !== "Novillada" || key(row.plaza) !== "plaza de toros monumental rodolfo rodriguez el pana" ||
      ![undefined,"Al Toro México"].includes(row.fieldSources?.type)) return 0;
  row.type = "Novillada con picadores";
  row.fieldSources = {...row.fieldSources,type:apizacoSource};
  return 1;
}

// Corona + Corona anunció una sola novillada para esta fecha:
// https://www.altoromexico.com/index.php?acc=noticiad&id=53306
// Los dos nombres de ciudad y el apodo solo son equivalentes en este par.
export function removeAutlanJan3Duplicate(events, todayKey) {
  const [id,date,breeding,participants] = autlan[0];
  if (!todayKey || date < todayKey) return false;
  const good = existing(events.filter(event => event.id === id),id,date,"Autlán (Jalisco) México",breeding,participants);
  const plaza = "plaza de toros alberto balderas";
  if (!good || good.type !== "Novillada" || key(good.plaza) !== plaza ||
      good.cancelled || good.postponed || (good.venue && key(good.venue) !== plaza)) return false;
  const candidates = events.filter(event => event.id === "mundotoro-cf2c0bad3eadbb");
  if (candidates.length !== 1) return false;
  const [duplicate] = candidates;
  if (duplicate.date !== date || (duplicate.sourceLocalDate && duplicate.sourceLocalDate !== date) ||
      duplicate.country !== "México" || key(duplicate.location) !== "autlan de la grana jalisco mexico" ||
      duplicate.contentType !== "festejo" || duplicate.type !== "Novillada" ||
      duplicate.status !== "probable" || duplicate.deferred || duplicate.cancelled || duplicate.postponed ||
      duplicate.time || duplicate.sourceLocalTime || duplicate.plaza || duplicate.venue ||
      duplicate.cattleCount != null || key(duplicate.breeding) !== key(breeding) ||
      roster(duplicate.participants) !== roster(["Alejandro Fernández","Axel López","Morales Ramos Espartaco"]) ||
      duplicate.sources?.length !== 1 || duplicate.sources[0] !== "Mundotoro" ||
      duplicate.sourceUrl !== "https://www.mundotoro.com/carteles-taurinos") return false;
  events.splice(events.indexOf(duplicate),1);
  return true;
}
