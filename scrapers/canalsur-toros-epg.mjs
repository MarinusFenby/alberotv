const title = "Toros para Todos";
const directUrl = "https://www.canalsur.es/television/directo-television/";
const timezone = "Europe/Madrid";
export const GUIDE_SIGNALS = Object.freeze({
  "https://www.canalsur.es/guia-programacion/canal-sur-television-79/": "Canal Sur",
  "https://www.canalsur.es/guia-programacion/canal-sur-andalucia-80/": "Canal Sur Andalucía",
  "https://www.canalsur.es/guia-programacion/andalucia-television-75/": "Andalucía Televisión",
  "https://www.canalsur.es/guia-programacion/canal-sur-2-accesible-81/": "Canal Sur 2 Accesible"
});
const fmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23"
});
// Este respaldo es una única emisión fechada, no una regla semanal.
const verifiedDistributor = Object.freeze({
  date: "2026-12-13",
  time: "13:10",
  end: "14:00",
  links: [
    "https://www.movistarplus.es/programacion-tv/cansur/2026-12-13",
    "https://www.movistarplus.es/programacion-tv/antv/2026-12-13"
  ]
});
const normalize = x => String(x || "").normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/\s+/g," ").trim();
const decode = x => x.replace(/<[^>]+>/g, " ").replace(/&(amp|nbsp);|&#(\d+);|&#x([\da-f]+);/gi, (s,n,d,h) => {
  if (n) return n.toLowerCase() === "nbsp" ? " " : "&";
  const cp = d ? Number(d) : parseInt(h, 16);
  return cp <= 0x10ffff ? String.fromCodePoint(cp) : s;
});
export const isTorosParaTodosTitle = x => normalize(x) === "toros para todos";
const keyOf = (channel, start) => `canalsur-epg-toros-para-todos-${normalize(channel).replace(/ /g, "-")}-${start}`;
function civil(ms) {
  const x = Object.fromEntries(fmt.formatToParts(ms).map(p=>[p.type,p.value]));
  return [`${x.year}-${x.month}-${x.day}`, `${x.hour}:${x.minute}`];
}
function attr(tag, key) {
  return tag.match(new RegExp(`(?:^|\\s)${key}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"))?.slice(1).find(x => x !== undefined);
}

export function readTorosParaTodosGuide(html, guideUrl, now = Date.now()) {
  const channel = Object.hasOwn(GUIDE_SIGNALS, guideUrl) && GUIDE_SIGNALS[guideUrl];
  if (!channel) throw new RangeError("URL oficial no reconocida");
  if (!Number.isFinite(now)) throw new TypeError("Fecha de lectura no válida");
  const [today] = civil(now);
  const lastDay = new Date(Date.parse(`${today}T00:00:00Z`) + 2 * 86400000).toISOString().slice(0,10);
  const hits = new Map(), conflicts = new Set(), coverage = new Set();
  let observedDistributorSlot = false;
  for (const match of String(html || "").matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article\s*>/gi)) {
    const [,tag,body] = match;
    if (!attr(tag,"class")?.split(/\s+/).includes("module-epg-grid")) continue;
    const rawStart = attr(tag,"data-start"), rawEnd = attr(tag,"data-end");
    if (!/^\d{10}$/.test(rawStart || "") || !/^\d{10}$/.test(rawEnd || "")) continue;
    const start = Number(rawStart), end = Number(rawEnd);
    if (end <= start || end - start > 86400) continue;
    const [date, time] = civil(start*1000), [endDate, endTime] = civil(end*1000);
    if (date < today || date > lastDay) continue;
    const h2 = body.match(/<h2\b[^>]*>([\s\S]*?)<\/h2\s*>/i)?.[1];
    if (!h2) continue;
    coverage.add(date);
    const distributorStart = verifiedDistributor.date + "T" + verifiedDistributor.time;
    if ((date + "T" + time) <= distributorStart && distributorStart < (endDate + "T" + endTime)) {
      observedDistributorSlot = true;
    }
    if (!isTorosParaTodosTitle(decode(h2))) continue;
    const id = keyOf(channel, start);
    if (hits.get(id)?.end !== undefined && hits.get(id).end !== end) conflicts.add(id);
    hits.set(id,{ end, event: {
      id, title, name: title, date, time, channel, location: "Televisión", participants: [], contentType: "programa", type: "Programa taurino",
      sourceLocalDate: date, sourceLocalTime: time, sourceLocalEndDate: endDate,
      sourceLocalEndTime: endTime, sourceTimeZone: timezone, televised: true,
      televisionUnconfirmed: false, status: "confirmed", source: channel, sourceUrl: guideUrl,
      eventUrl: channel === "Canal Sur" ? directUrl : guideUrl
    }});
  }
  return {
    coverageDays:[...coverage].sort(),
    observedDistributorSlot,
    conflictedIds:[...conflicts].sort(),
    events:[...hits.entries()].filter(([id])=>!conflicts.has(id)).map(([,v])=>v.event)
      .sort((a,b)=>(a.date+"T"+a.time).localeCompare(b.date+"T"+b.time))
  };
}

export function torosParaTodosSignal(channel) {
  const name = normalize(channel);
  return Object.values(GUIDE_SIGNALS).find(signal => normalize(signal) === name) ||
    (/^canal sur (?:tv|television)$/.test(name) ? "Canal Sur" : null);
}

const groupKey = e => [e.sourceLocalDate, e.sourceLocalTime, e.sourceLocalEndDate, e.sourceLocalEndTime].join("|");

function distributorEvent() {
  const { date, time, end, links } = verifiedDistributor;
  return { id: `toros-para-todos-${date}-${time.replace(":", "")}`,
    title, name: title, date, time, type: "Programa taurino", contentType: "programa", location: "Televisión",
    sourceLocalDate: date, sourceLocalTime: time, sourceLocalEndDate: date, sourceLocalEndTime: end,
    sourceTimeZone: timezone, source: "Movistar Plus+", sourceUrl: links[0], eventUrl: directUrl,
    scheduleSourceUrls: links, channel: "Canal Sur", channels: ["Canal Sur", "Canal Sur Andalucía"],
    participants: [], televised: true, televisionUnconfirmed: false, status: "confirmed"
  };
}

// Une pases realmente simultáneos; diferentes horas o cierres no se inventan ni se fusionan.
export function buildTorosParaTodosSchedule(guides, now = Date.now()) {
  const [day] = civil(now);
  const published = guides.flatMap(x => x.events);
  const exact = new Map();
  for (const e of published) {
    const key = groupKey(e);
    const first = exact.get(key);
    if (!first) {
      exact.set(key, { ...e, id: `toros-para-todos-${e.date}-${e.time.replace(":", "")}${e.channel === "Canal Sur" ? "" : "-" + normalize(e.channel).replace(/ /g, "-")}`,
        channels: [e.channel], scheduleSourceUrls: [e.sourceUrl] });
    } else {
      first.channels = [...new Set([...first.channels, e.channel])];
      first.scheduleSourceUrls = [...new Set([...first.scheduleSourceUrls, e.sourceUrl])];
    }
  }
  const events = [...exact.values()];
  // La ventana no es prueba de emisión ni de ausencia. Solo se acepta el respaldo
  // documentado de este día si la guía del emisor aún no ofrece ese día.
  const officialMainCoverage = guides.some(g =>
    ["Canal Sur", "Canal Sur Andalucía"].includes(g.channel) &&
    (g.observedDistributorSlot || g.events.some(event => event.sourceLocalDate === verifiedDistributor.date))
  );
  if (day >= "2026-12-10" && day <= verifiedDistributor.date && !officialMainCoverage) {
    events.push(distributorEvent());
  }
  return events.sort((a,b)=>(a.date+"T"+a.time).localeCompare(b.date+"T"+b.time));
}
