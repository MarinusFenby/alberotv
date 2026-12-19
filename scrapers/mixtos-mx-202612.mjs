// Modalidad publicada por el organizador o corroborada para el cartel exacto.
const rules = [
  { date:"2026-12-20", venue:"villa juarez (aguascalientes) mexico", herd:"cabrera",
    ids:["altoromexico-bfdb45af5c689e","altoromexico-d3afb93b83a013"],
    roster:["emiliano gamero","francisco martinez","jose maria cuellar"],
    evidence:"https://www.altoromexico.com/index.php?acc=noticiad&id=53162" },
  { date:"2026-12-25", venue:"jalpa (zacatecas) mexico", herd:"monte caldera",
    ids:["mundotoro-fecc18613363b3","altoromexico-75cf90862035d9"],
    roster:["emiliano gamero","leo valadez","miriam cabas"],
    evidence:"https://oem.com.mx/elsoldezacatecas/deportes/miriam-cabas-regresara-a-los-ruedos-zacatecanos-tras-triunfar-en-valparaiso-33598677" },
];
const norm = v => String(v ?? "").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/\s+/g," ").trim();
export function applyVerifiedMixedDecember(events, todayKey) {
  let changed = 0;
  for (const r of rules) {
    if (r.date < todayKey) continue;
    const matches = events.filter(e => (e.sourceLocalDate || e.date) === r.date && norm(e.location) === r.venue);
    if (matches.length !== 1) continue;
    const e = matches[0];
    const roster = (Array.isArray(e.participants) ? e.participants : []).map(x => norm(typeof x === "string" ? x : x?.name));
    if (!r.ids.includes(e.id) || e.status !== "confirmed" || e.contentType !== "festejo" ||
        norm(e.type) !== "corrida de toros" || norm(e.breeding) !== r.herd ||
        roster.length !== r.roster.length || !r.roster.every(x => roster.includes(x))) continue;
    e.type = "Corrida mixta";
    changed++;
  }
  return changed;
}
