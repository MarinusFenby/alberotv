const date = "2026-12-13";
const timezone = "America/Mexico_City";
const alToro = "Al Toro México";
const mundotoroUrl = "https://www.mundotoro.com/carteles-taurinos";
const huamantlaSource = "https://www.graphoscctlx.info/post/graphoscc-tlx-noticias-toros-feria-toro-organiza-corrida-guadalupana-en-huamantla";
const cincoCartel = ["Emiliano Gamero", "Guillermo Hermoso de Mendoza", "Javier Funtanet"];
const huamantlaCartel = ["Fauro Aloi", "Sebastián Ibelles", "Jesús Sosa"];
const huamantlaIds = new Set(["mundotoro-4151a4207d5a78", "altoromexico-9cef8444fa3e60"]);
const sameCartel = (row, names) => row.participants?.length === names.length &&
  names.every(name => row.participants.includes(name));
const sameEvent = row => row.date === date && row.contentType === "festejo" && row.country === "México";
const sameClock = (row, hour) => row.sourceLocalDate === date && row.sourceLocalTime === hour &&
  row.sourceTimeZone === timezone;

// Cartel de la plaza y taquilla: https://www.superboletos.com/landing-evento/N_wOp7EVcmnWH1DesAr1xA
// Solo se retira la ficha probable si la confirmada sigue intacta.
export function removeVerifiedCincoVillasDuplicate(events, todayKey) {
  if (!todayKey || todayKey > date) return false;
  const good = events.filter(row => row.id === "altoromexico-d9df2b0ecb0533");
  const duplicate = events.filter(row => row.id === "mundotoro-4e99819991eeeb");
  if (good.length !== 1 || duplicate.length !== 1) return false;
  const [keep] = good;
  const [drop] = duplicate;
  if (![keep, drop].every(row => sameEvent(row) && row.breeding === "Zacatepec" && sameCartel(row, cincoCartel))) return false;
  if (keep.location !== "Cinco Villas (Estado de México) México" || keep.type !== "Rejones" ||
      keep.status !== "confirmed" || !keep.sources?.includes(alToro) || !sameClock(keep, "13:00") || keep.cattleCount !== 6) return false;
  if (drop.location !== "Santiago Cuautlapán (Cinco Villas) (Estado de México) México" ||
      drop.type !== "Corrida de toros" || drop.status !== "probable" || drop.sources?.length !== 1 ||
      drop.sources[0] !== "Mundotoro" || drop.sourceUrl !== mundotoroUrl ||
      drop.time || drop.startUtc || drop.sourceLocalTime || (drop.sourceLocalDate && drop.sourceLocalDate !== date) ||
      drop.cattleCount != null) return false;
  events.splice(events.indexOf(drop), 1);
  return true;
}

// Feria Toro confirma seis en la corrida de la tarde, no en el encierro matutino.
export function restoreVerifiedHuamantlaCount(events, todayKey) {
  if (!todayKey || todayKey > date) return false;
  const location = "Huamantla (Tlaxcala) México";
  const candidates = events.filter(row => huamantlaIds.has(row.id) ||
    (sameEvent(row) && row.location === location && row.type === "Corrida de toros" && sameClock(row, "16:00")));
  if (candidates.length !== 1) return false;
  const [row] = candidates;
  if (!huamantlaIds.has(row.id) || !sameEvent(row) || row.location !== location ||
      row.type !== "Corrida de toros" || row.breeding !== "Gonzalo Iturbe" ||
      row.status !== "confirmed" || !sameClock(row, "16:00") || !sameCartel(row, huamantlaCartel) ||
      !row.sources?.includes(alToro) || row.cattleCount != null) return false;
  events[events.indexOf(row)] = {
    ...row, cattleCount: 6, fieldSources: { ...row.fieldSources, cattleCount: huamantlaSource }
  };
  return true;
}

// El Ayuntamiento distingue al rejoneador y los dos matadores en la sesión de tarde.
export function preserveVerifiedHuamantlaFormat(events, todayKey) {
  if (!todayKey || todayKey > date) return false;
  const location = "Huamantla (Tlaxcala) México";
  const plaza = "Plaza de Toros La Taurina";
  const source = "https://huamantla.gob.mx/pages/news-details.php?nid=2475";
  const matching = events.filter(row => huamantlaIds.has(row.id) ||
    (sameEvent(row) && row.location === location && sameClock(row, "16:00")));
  if (matching.length !== 1) return false;
  const [row] = matching;
  if (!huamantlaIds.has(row.id) || !sameEvent(row) || row.location !== location ||
      !["Corrida de toros", "Festejo mixto"].includes(row.type) || row.breeding !== "Gonzalo Iturbe" ||
      row.status !== "confirmed" || !sameClock(row, "16:00") || !sameCartel(row, huamantlaCartel) ||
      row.cattleCount !== 6 || !row.sources?.includes(alToro) ||
      (row.plaza && row.plaza !== plaza) || (row.venue && row.venue !== plaza)) return false;
  const fields = {};
  if (row.type !== "Festejo mixto") fields.type = source;
  if (!row.plaza) fields.plaza = source;
  if (!Object.keys(fields).length) return false;
  events[events.indexOf(row)] = {
    ...row, type: "Festejo mixto", plaza, fieldSources: { ...row.fieldSources, ...fields }
  };
  return true;
}
