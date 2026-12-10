// Parrilla de un día concreto de Movistar. No genera recurrencias.
const EXTREMADURA = "Extremadura Tierra de Toros";
const CANAL_SUR = "Toros para Todos";
const checkedAt = "2026-12-10T16:51:00Z";
const datedGrid = signal => "https://www.movistarplus.es/programacion-tv/" + signal + "/2026-12-13";
const slots = [
  ["extremadura-tierra-de-toros", EXTREMADURA, "extre", "Canal Extremadura", "2026-12-13", "12:55", "13:57"],
  ["extremadura-sat-tierra-de-toros", EXTREMADURA, "extrem", "Canal Extremadura Sat", "2026-12-13", "12:59", "13:57"],
  ["extremadura-tierra-de-toros", EXTREMADURA, "extre", "Canal Extremadura", "2026-12-14", "01:15", "02:15"],
  ["extremadura-sat-tierra-de-toros", EXTREMADURA, "extrem", "Canal Extremadura Sat", "2026-12-14", "01:25", "02:25"],
  ["andalucia-tv-toros-para-todos", CANAL_SUR, "andatv", "Andalucía Televisión", "2026-12-14", "01:35", "02:20"]
];
const key = s => String(s || "").normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();
function channelKey(s) {
  const name = key(s);
  if (/^canal extremadura (?:sat(?:elite)?|ex\+)$/.test(name)) return "canal extremadura sat";
  if (/^andalucia (?:tv|television)$/.test(name)) return "andalucia television";
  return name;
}

export function projectVerifiedWeekendTV(events, todayKey) {
  if (todayKey < "2026-12-10" || todayKey > "2026-12-14") return 0;
  let added = 0;
  for (const [prefix, title, signal, channel, date, time, end] of slots) {
    if (date < todayKey) continue;
    const sourceUrl = datedGrid(signal);
    const id = prefix + "-" + date + "-" + time.replace(":", "");
    const sameTitle = row => [key(title), ...(title === EXTREMADURA ? ["tierra de toros"] : [])].includes(key(row.title || row.name));
    // Si llega una emisión del mismo programa en esa señal y fecha, no
    // adelantamos un posible cambio de hora de la cadena con otro duplicado.
    if (events.some(row => row.id === id || (row.contentType === "programa" &&
      (row.sourceLocalDate || row.date) === date && sameTitle(row) &&
      [row.channel, ...(row.channels || [])].some(c => channelKey(c) === channelKey(channel))))) continue;
    events.push({
      id, name: title, title, date, time, channel, location: "Televisión",
      contentType: "programa", type: "Programa taurino", status: "confirmed",
      televised: true, televisionUnconfirmed: false, confidence: 90,
      breeding: "", participants: [], sourceLocalDate: date, sourceLocalTime: time,
      sourceTimeZone: "Europe/Madrid", sourceLocalEndDate: date, sourceLocalEndTime: end,
      sourceUrl, eventUrl: sourceUrl, sources: ["Movistar Plus+"],
      sourceDetails: [{name:"Movistar Plus+", sourceUrl, confidence:90, fetchedAt:checkedAt}],
      fieldSources: {localTime:"Movistar Plus+", type:"Movistar Plus+"}
    });
    added++;
  }
  return added;
}
