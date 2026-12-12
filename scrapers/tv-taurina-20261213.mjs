// Parrilla de un día concreto de Movistar. No genera recurrencias.
const DIRECTO_EXTREMADURA = "https://www.canalextremadura.es/directo/television";
const EXTREMADURA = "Extremadura Tierra de Toros";
const CANAL_SUR = "Toros para Todos";
const checkedAt = "2026-12-10T16:51:00Z";
const datedGrid = signal => "https://www.movistarplus.es/programacion-tv/" + signal + "/2026-12-13";
const slots = [
  ["extremadura-tierra-de-toros", EXTREMADURA, "extre", "Canal Extremadura", "2026-12-13", "12:55", "13:57"],
  ["extremadura-sat-tierra-de-toros", EXTREMADURA, "extrem", "Canal Extremadura Sat", "2026-12-13", "12:59", "13:57"],
  ["extremadura-tierra-de-toros", EXTREMADURA, "extre", "Canal Extremadura", "2026-12-14", "01:25", "02:25"],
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

const extremaPrecisions = [
  ["canal-extremadura-46b4060fd16a89", "Canal Extremadura", "extre", "2026-12-13", "13:00", "12:55", "13:57"],
  ["canal-extremadura-95dff690f56c9a", "Canal Extremadura", "extre", "2026-12-14", "01:15", "01:25", "02:25"],
  ["extremadura-sat-tierra-de-toros-2026-12-13-1259", "Canal Extremadura Sat", "extrem", "2026-12-13", "12:59", "12:59", "13:57"],
  ["extremadura-sat-tierra-de-toros-2026-12-14-0125", "Canal Extremadura Sat", "extrem", "2026-12-14", "01:25", "01:25", "02:25"],
];

// La guía oficial confirma los pases; la parrilla fechada aporta los minutos.
// La URL de la fuente sigue siendo la guía, distinta del enlace para ver la señal.
export function refineExtremaduraWeekendTV(events, todayKey) {
  if (!todayKey || todayKey < "2026-12-10" || todayKey > "2026-12-14") return 0;
  let updated = 0;
  for (const [id, channel, signal, date, before, time, end] of extremaPrecisions) {
    if (date < todayKey) continue;
    const matches = events.filter(row => row.id === id ||
      (row.contentType === "programa" && (row.sourceLocalDate || row.date) === date &&
       ["extremadura tierra de toros", "tierra de toros"].includes(key(row.title || row.name)) &&
       channelKey(row.channel) === channelKey(channel)));
    if (matches.length !== 1) continue;
    const [row] = matches;
    const grid = datedGrid(signal);
    const knownSource = signal === "extre"
      ? /^https?:\/\/www\.canalextremadura\.es\/sites\/default\/files\/file\/.*del%207%20al%2013%20de%20diciembre%20de%202026\.pdf$/i.test(row.sourceUrl || "")
      : row.sourceUrl === grid;
    if (row.id !== id || !knownSource || row.date !== date || row.status !== "confirmed" ||
        row.contentType !== "programa" || channelKey(row.channel) !== channelKey(channel) ||
        !["extremadura tierra de toros", "tierra de toros"].includes(key(row.title || row.name)) ||
        ![before, time].includes(row.sourceLocalTime || row.time) ||
        (row.sourceTimeZone && row.sourceTimeZone !== "Europe/Madrid") ||
        (row.sourceLocalEndTime && row.sourceLocalEndTime !== end) ||
        (row.eventUrl && ![row.sourceUrl, DIRECTO_EXTREMADURA].includes(row.eventUrl))) continue;
    if (row.sourceLocalTime === time && row.sourceLocalEndTime === end && row.eventUrl === DIRECTO_EXTREMADURA) continue;
    events[events.indexOf(row)] = {
      ...row, time, sourceLocalDate: date, sourceLocalTime: time, sourceTimeZone: "Europe/Madrid",
      sourceLocalEndDate: date, sourceLocalEndTime: end, eventUrl: DIRECTO_EXTREMADURA,
      fieldSources: { ...row.fieldSources, localTime: grid, endTime: grid }
    };
    updated++;
  }
  return updated;
}

export function projectVerifiedWeekendTV(events, todayKey) {
  if (todayKey < "2026-12-10" || todayKey > "2026-12-14") return 0;
  refineExtremaduraWeekendTV(events, todayKey);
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
      sourceUrl, eventUrl: title === EXTREMADURA ? DIRECTO_EXTREMADURA : sourceUrl, sources: ["Movistar Plus+"],
      sourceDetails: [{name:"Movistar Plus+", sourceUrl, confidence:90, fetchedAt:checkedAt}],
      fieldSources: {localTime:"Movistar Plus+", type:"Movistar Plus+"}
    });
    added++;
  }
  return added;
}
