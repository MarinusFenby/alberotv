const official = Object.freeze({
  "id": "atv-toro-entre-el-estoque-y-la-dehesa-2026-12-20-2255",
  "title": "Toro, entre el estoque y la dehesa",
  "name": "Toro, entre el estoque y la dehesa",
  "date": "2026-12-20",
  "time": "22:55",
  "channel": "Andalucía Televisión",
  "channels": [
    "Andalucía Televisión"
  ],
  "location": "Televisión",
  "participants": [],
  "breeding": "",
  "type": "Programa taurino",
  "contentType": "programa",
  "televised": true,
  "televisionUnconfirmed": false,
  "status": "confirmed",
  "confidence": 100,
  "sourceLocalDate": "2026-12-20",
  "sourceLocalTime": "22:55",
  "sourceLocalEndDate": "2026-12-20",
  "sourceLocalEndTime": "23:45",
  "sourceTimeZone": "Europe/Madrid",
  "sourceUrl": null,
  "eventUrl": null,
  "sources": [
    "Andalucía Televisión"
  ],
  "sourceDetails": [
    {
      "name": "Andalucía Televisión",
      "sourceUrl": "https://www.canalsur.es/guia-programacion/andalucia-television-75/",
      "confidence": 100
    }
  ],
  "fieldSources": {
    "localTime": "Andalucía Televisión",
    "channel": "Andalucía Televisión"
  }
});
const normalize = (s) => String(s || "").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
export function projectVerifiedAtvDocumentary(events, todayKey) {
  if (todayKey > official.date || events.some(e => e.id === official.id || (
    (e.sourceLocalDate || e.date) === official.date &&
    normalize(e.title || e.name) === normalize(official.title) &&
    [e.channel,...(Array.isArray(e.channels) ? e.channels : [])].some(c =>
      /^(?:andalucia television|atv)$/.test(normalize(typeof c === "object" ? c?.name || c?.channel : c))
    )
  ))) return 0;
  events.push(structuredClone(official));
  return 1;
}

