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
  return changed + preserveConfirmedMexicoAgendaRows(events, todayKey);
}

// Carteles contrastados: dos fechas e identidades distintas, sin cambios globales.
function preserveConfirmedMexicoAgendaRows(events, todayKey) {
  if (!todayKey) return 0;
  const specs = [
    {date:"2026-12-27",place:"san juan tianguistongo (estado de mexico) mexico",
      ids:["mundotoro-11069d01090927","altoromexico-b8c6475e8209f6"],time:"16:00",herd:"torreon de canas",
      roster:["emilio cano","israel tellez","antonio mendoza","angel espinoza platerito"],count:4,
      placeName:"Lienzo Charro Sabino Barrera",source:"https://altoromexico.com/index.php?acc=noticiad&id=53308"},
    {date:"2027-01-01",place:"jalpa (zacatecas) mexico",
      ids:["mundotoro-0942a9a058e43f","altoromexico-2ac5efb2387dcc"],time:"16:30",herd:"jose julian llaguno",
      roster:["antonio ferrera","antonio romero","luis david adame","recortadores mexicanos"],guest:true,count:7,
      source:"https://www.altoromexico.com/index.php?acc=noticiad&id=53101"},
  ];
  let changed=0;
  for(const s of specs) {
    if(s.date<todayKey) continue;
    const hits=events.filter(e=>s.ids.includes(e?.id)||((e?.sourceLocalDate||e?.date)===s.date && norm(e?.location)===s.place));
    if(hits.length!==1) continue;
    const [e]=hits;
    const names=Array.isArray(e.participants) ? e.participants.map(norm) : null;
    if (!s.ids.includes(e.id)||(e.sourceLocalDate||e.date)!==s.date||norm(e.location)!==s.place||
        e.sourceLocalTime!==s.time||e.sourceTimeZone!=="America/Mexico_City"||e.deferred||
        e.status!=="confirmed"||e.contentType!=="festejo"||norm(e.breeding)!==s.herd||
        !Array.isArray(names)||(e.cattleCount!=null&&e.cattleCount!==s.count)) continue;
    if(s.guest) {
      if(norm(e.type)!=="corrida de toros"||e.collectiveParticipants!=null||
         names.length!==4||names[0]!==s.roster[0]||names[1]!==s.roster[1]||
         !["luis david","luis david adame"].includes(names[2])||names[3]!==s.roster[3]) continue;
      e.participants=e.participants.slice(0,3);
      changed++;
      continue;
    }
    if(names.length!==4||!s.roster.every(n=>names.includes(n))||
       !["corrida de toros","corrida mixta","festejo mixto"].includes(norm(e.type))||
       (e.plaza&&norm(e.plaza)!==norm(s.placeName))) continue;
    const hints={};
    if (norm(e.type)==="corrida de toros") { e.type="Corrida mixta"; hints.type=s.source; }
    if (!e.plaza&&!e.fieldSources?.plaza) { e.plaza=s.placeName; hints.plaza=s.source; }
    if (e.cattleCount==null&&!e.fieldSources?.cattleCount) { e.cattleCount=s.count; hints.cattleCount=s.source; }
    if(!Object.keys(hints).length) continue;
    e.fieldSources={...e.fieldSources,...hints};
    changed++;
  }
  return changed;
}
