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
  return changed + preserveConfirmedMexicoAgendaRows(events, todayKey) + preserveVerifiedChristmasMexico(events, todayKey)
    + preserveVerifiedApizacoVenue(events, todayKey) + preserveVerifiedTlaltenango(events, todayKey) + preserveVerifiedXitejeVenue(events, todayKey)
    + preserveVerifiedTlaltenangoLivestock(events, todayKey)
    + preserveVerifiedVillaDeReyesVenue(events, todayKey) + preserveVerifiedSeybaplayaVenue(events, todayKey);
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
      placeName:"Plaza de Toros José Rodríguez Elías",source:"https://www.altoromexico.com/index.php?acc=noticiad&id=53101"},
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
         ![3,4].includes(names.length)||names[0]!==s.roster[0]||names[1]!==s.roster[1]||
         !["luis david","luis david adame"].includes(names[2])||
         (names.length===4&&names[3]!==s.roster[3])) continue;
      const hints={};
      const guestRemoved=names.length===4;
      if (guestRemoved) e.participants=e.participants.slice(0,3);
      if (!e.plaza&&!e.fieldSources?.plaza) { e.plaza=s.placeName; hints.plaza=s.source; }
      if (e.cattleCount==null&&!e.fieldSources?.cattleCount) { e.cattleCount=s.count; hints.cattleCount=s.source; }
      if (Object.keys(hints).length) e.fieldSources={...e.fieldSources,...hints};
      if (guestRemoved||Object.keys(hints).length) changed++;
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

// Detalles de los carteles de Navidad confirmados para la Agenda, no para Resultado.
const christmas = [
  {place:"espita (yucatan) mexico", ids:["altoromexico-261988804d07ac","mundotoro-678e62d6690f8e"],
    herd:"jose garfias", time:"16:30", zone:"America/Merida",
    roster:["antonio garcia el chihuahua","jussef hernandez medina","erik argaez"],
    type:"Festejo mixto", plaza:"Plaza de toros de tablado",
    source:"https://www.altoromexico.com/?acc=noticiad&id=53235"},
  {place:"jalpa (zacatecas) mexico", ids:["altoromexico-75cf90862035d9","mundotoro-fecc18613363b3"],
    herd:"monte caldera", time:"16:30", zone:"America/Mexico_City",
    roster:["emiliano gamero","leo valadez","miriam cabas"],
    plaza:"Plaza de Toros José Rodríguez Elías", cattleCount:6,
    source:"https://guarismodelocho.com/anuncian-corridas-para-la-feria-de-jalpa-a-darse-el-25-de-diciembre-y-1-de-enero/"},
  {place:"uriangato (guanajuato) mexico", ids:["altoromexico-cf851edb24737e","mundotoro-33869e6a7db896"],
    herd:"san miguel de mimiahuapam", time:"16:30", zone:"America/Mexico_City",
    roster:["guillermo hermoso de mendoza","luis david adame","isaac fonseca"],
    type:"Corrida mixta", plaza:"Plaza de Toros San Miguel",
    source:"https://www.altoromexico.com/index.php?acc=noticiad&id=53226"},
];
export function preserveVerifiedChristmasMexico(events, todayKey) {
  const date = "2026-12-25";
  if (!todayKey || date < todayKey) return 0;
  let changed = 0;
  for (const r of christmas) {
    const matches = events.filter(e => r.ids.includes(e?.id) ||
      ((e?.sourceLocalDate || e?.date) === date && norm(e?.location) === r.place));
    if (matches.length !== 1) continue;
    const [e] = matches;
    const roster = (Array.isArray(e.participants) ? e.participants : []).map(norm).sort().join("|");
    if (!r.ids.includes(e.id) || (e.sourceLocalDate || e.date) !== date ||
        norm(e.location) !== r.place || e.status !== "confirmed" ||
        e.contentType !== "festejo" || e.deferred ||
        !["corrida de toros","corrida mixta","festejo mixto"].includes(norm(e.type)) ||
        norm(e.breeding) !== r.herd || e.sourceLocalTime !== r.time ||
        e.sourceTimeZone !== r.zone || roster !== [...r.roster].sort().join("|")) continue;
    const fields = {};
    if (r.type && norm(e.type) === "corrida de toros") {
      e.type = r.type;
      fields.type = r.source;
    }
    if (!String(e.plaza ?? "").trim() && !e.fieldSources?.plaza) {
      e.plaza = r.plaza;
      fields.plaza = r.source;
    }
    if (r.cattleCount && e.cattleCount == null && !e.fieldSources?.cattleCount) {
      e.cattleCount = r.cattleCount;
      fields.cattleCount = r.source;
    }
    if (!Object.keys(fields).length) continue;
    e.fieldSources = {...e.fieldSources,...fields};
    changed++;
  }
  return changed;
}

// La sede figura en ambos carteles del mismo organizador; no se infiere en otras fechas.
const apizacoVenue = "Plaza de Toros Monumental Rodolfo Rodríguez El Pana";
const apizacoSource = "https://www.altoromexico.com/index.php?acc=noticiad&id=53253";
const apizacoCards = [
  { date: "2026-12-25", ids: ["altoromexico-78ec1593217552", "mundotoro-6192c873f72a72"],
    type: "corrida de toros", herd: "la estancia",
    roster: ["uriel moreno el zapata", "daniel luque", "diego san roman"] },
  { date: "2027-01-01", ids: ["altoromexico-8f69c5c39f4501"], type: "novillada",
    herd: "garcia mendez", roster: ["andres garcia", "olga casado", "juan pablo ibarra"] },
];

export function preserveVerifiedApizacoVenue(events, todayKey) {
  if (!todayKey) return 0;
  const place = "apizaco (tlaxcala) mexico";
  let changed = 0;
  for (const r of apizacoCards) {
    if (r.date < todayKey) continue;
    const matches = events.filter(e => r.ids.includes(e?.id) ||
      ((e?.sourceLocalDate || e?.date) === r.date && norm(e?.location) === place));
    if (matches.length !== 1) continue;
    const [e] = matches;
    const names = Array.isArray(e.participants) ? e.participants.map(norm) : [];
    if (!r.ids.includes(e.id) || (e.sourceLocalDate || e.date) !== r.date ||
        norm(e.location) !== place || e.sourceLocalTime !== "17:00" ||
        e.sourceTimeZone !== "America/Mexico_City" || e.status !== "confirmed" ||
        e.contentType !== "festejo" || e.deferred || norm(e.type) !== r.type ||
        norm(e.breeding) !== r.herd || names.length !== r.roster.length ||
        !r.roster.every(name => names.includes(name)) ||
        (e.cattleCount != null && e.cattleCount !== 6) ||
        String(e.plaza ?? "").trim() || e.fieldSources?.plaza) continue;
    e.plaza = apizacoVenue;
    e.fieldSources = {...e.fieldSources, plaza: apizacoSource};
    changed++;
  }
  return changed;
}

// Presentación de Casa Toreros: dos fichas existentes, sin confirmar hora ni ganadería.
const tlaltenangoSource = "https://www.altoromexico.com/index.php?acc=noticiad&id=53101";
const tlaltenangoCards = [
  {date:"2026-12-27", ids:["altoromexico-f40faccca77791","mundotoro-5fb8699490f9a8"], mixed:true,
    roster:["guillermo hermoso de mendoza","alfredo rios el conde","antonio garcia el chihuahua"]},
  {date:"2027-01-03", ids:["altoromexico-ccb4ef1ed54fa2","mundotoro-88faf72ffc7ba8"],
    announcedCount:6, countSource:"https://www.altoromexico.com/index.php?acc=carteleria",
    roster:["emilio de frutos","angel jimenez","pablo paez","cesar montes","antonio romero","emmanuel cuenca"]},
];
export function preserveVerifiedTlaltenango(events, todayKey) {
  if (!todayKey) return 0;
  const place = "tlaltenango (zacatecas) mexico";
  let changed = 0;
  for (const r of tlaltenangoCards) {
    if (r.date < todayKey) continue;
    const matches = events.filter(e => r.ids.includes(e?.id) ||
      ((e?.sourceLocalDate || e?.date) === r.date && norm(e?.location) === place));
    if (matches.length !== 1) continue;
    const [e] = matches;
    const names = Array.isArray(e.participants) ? e.participants.map(norm) : [];
    const type = norm(e.type);
    if (!r.ids.includes(e.id) || (e.sourceLocalDate || e.date) !== r.date ||
        norm(e.location) !== place || e.status !== "confirmed" || e.deferred ||
        e.contentType !== "festejo" || e.sourceTimeZone !== "America/Mexico_City" ||
        !(type === "corrida de toros" || (r.mixed && type === "corrida mixta")) ||
        names.length !== r.roster.length || !r.roster.every(n => names.includes(n))) continue;
    const fields = {};
    if (r.mixed && type === "corrida de toros") {
      e.type = "Corrida mixta";
      fields.type = tlaltenangoSource;
    }
    if (!String(e.plaza ?? "").trim() && !e.fieldSources?.plaza &&
        (!String(e.venue ?? "").trim() || norm(e.venue) === "plaza de toros julian llaguno")) {
      e.plaza = "Plaza de Toros Julián Llaguno";
      fields.plaza = tlaltenangoSource;
    }
    if (r.announcedCount && e.sourceLocalTime === "16:30" &&
        norm(e.plaza) === "plaza de toros julian llaguno" &&
        e.cattleCount == null && !e.fieldSources?.cattleCount) {
      e.cattleCount = r.announcedCount;
      fields.cattleCount = r.countSource;
    }
    if (!Object.keys(fields).length) continue;
    e.fieldSources = {...e.fieldSources,...fields};
    changed++;
  }
  return changed;
}

// Cartel posterior de Casa Toreros: seis ejemplares anunciados, no orden ni reparto.
const tlaltenangoLivestockSource = "https://www.xn--tupeatv-7za.com/2026/12/casa-toreros-presenta-los-carteles.html?m=0";
export function preserveVerifiedTlaltenangoLivestock(events, todayKey) {
  const {date, ids, roster} = tlaltenangoCards[0];
  const place = "tlaltenango (zacatecas) mexico";
  if (!todayKey || date < todayKey) return 0;
  const matches = events.filter(e => ids.includes(e?.id) ||
    ((e?.sourceLocalDate || e?.date) === date && norm(e?.location) === place));
  if (matches.length !== 1) return 0;
  const [e] = matches;
  const names = Array.isArray(e.participants) ? e.participants.map(norm) : [];
  if (!ids.includes(e.id) || e.date !== date || (e.sourceLocalDate || e.date) !== date ||
      norm(e.location) !== place || e.status !== "confirmed" || e.deferred ||
      e.contentType !== "festejo" || norm(e.type) !== "corrida mixta" ||
      e.sourceTimeZone !== "America/Mexico_City" || e.sourceLocalTime !== "16:30" ||
      norm(e.plaza) !== "plaza de toros julian llaguno" ||
      names.length !== roster.length || !roster.every(name => names.includes(name))) return 0;
  const announced = norm(e.breeding);
  const placeholder = ["", "por designar", "ganaderia por designar"].includes(announced);
  const same = ["pozohondo", "pozo hondo"].includes(announced);
  if (!same && (!placeholder || e.fieldSources?.breeding)) return 0;
  const fields = {};
  if (placeholder) {
    e.breeding = "Pozohondo";
    fields.breeding = tlaltenangoLivestockSource;
  }
  if (e.cattleCount == null && !e.fieldSources?.cattleCount) {
    e.cattleCount = 6;
    fields.cattleCount = tlaltenangoLivestockSource;
  }
  if (!Object.keys(fields).length) return 0;
  e.fieldSources = {...e.fieldSources, ...fields};
  return 1;
}

// Recinto comunicado por el Comité Taurino para la corrida navideña existente.
export function preserveVerifiedXitejeVenue(events, todayKey) {
  const date = "2026-12-25";
  if (!todayKey || date < todayKey) return 0;
  const ids = ["altoromexico-4f52729c0cac85", "mundotoro-2c8cc7f4d649c3"];
  const place = "xiteje de zapata (hidalgo) mexico";
  const hits = events.filter(e => ids.includes(e?.id) ||
    ((e?.sourceLocalDate || e?.date) === date && norm(e?.location) === place));
  if (hits.length !== 1) return 0;
  const [e] = hits;
  const names = Array.isArray(e.participants) ? e.participants.map(norm).sort().join("|") : "";
  if (!ids.includes(e.id) || (e.sourceLocalDate || e.date) !== date || norm(e.location) !== place ||
      e.status !== "confirmed" || e.deferred || e.contentType !== "festejo" ||
      norm(e.type) !== "corrida de toros" || e.sourceTimeZone !== "America/Mexico_City" ||
      e.sourceLocalTime !== "15:30" || norm(e.breeding) !== "xajay" ||
      (e.cattleCount != null && e.cattleCount !== 4) || names !== "alejandro lima el mojito|jose mauricio" ||
      String(e.plaza ?? "").trim() || String(e.venue ?? "").trim() || e.fieldSources?.plaza) return 0;
  e.plaza = "Plaza de Toros de Xitejé";
  e.fieldSources = {...e.fieldSources, plaza:"https://www.xn--tupeatv-7za.com/2026/12/jose-mauricio-y-alejandro-lima-el.html"};
  return 1;
}

// Recinto confirmado por el Comité organizador de Feria Villa 2026.
export function preserveVerifiedVillaDeReyesVenue(events, todayKey) {
  const date = "2026-12-25";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(todayKey ?? "") || date < todayKey) return 0;
  const id = "altoromexico-7dd95e99544381";
  const place = "villa de reyes (san luis potosi) mexico";
  const hits = events.filter(e => e?.id === id ||
    ((e?.sourceLocalDate || e?.date) === date && norm(e?.location) === place));
  if (hits.length !== 1) return 0;
  const [e] = hits;
  const names = Array.isArray(e.participants) ? e.participants.map(norm).sort() : [];
  if (e.id !== id || (e.sourceLocalDate || e.date) !== date || norm(e.location) !== place ||
      e.status !== "confirmed" || e.deferred || e.contentType !== "festejo" || norm(e.type) !== "novillada" ||
      e.sourceTimeZone !== "America/Mexico_City" || e.sourceLocalTime !== "16:00" ||
      norm(e.breeding) !== "marco garfias" || e.cattleCount !== 4 ||
      names.length !== 4 || names[0] !== "abraham guerrero" ||
      !["currito de ojuelos", "curro de ojuelos"].includes(names[1]) ||
      names[2] !== "gonzalo macias" || names[3] !== "homero gonzalez" ||
      String(e.plaza ?? "").trim() || String(e.venue ?? "").trim() ||
      e.fieldSources?.plaza || e.fieldSources?.venue) return 0;
  e.plaza = "Plaza de Toros Rodolfo Gaona";
  e.fieldSources = {...e.fieldSources,
    plaza:"https://www.xn--tupeatv-7za.com/2026/12/gonzalo-macias-homero-gonzalez-abraham.html"};
  return 1;
}

// La plaza figura en el cartel de Unión de Palqueros y Promotora Peninsular.
export function preserveVerifiedSeybaplayaVenue(events, todayKey) {
  const date = "2026-12-27";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(todayKey ?? "") || date < todayKey) return 0;
  const id = "seybaplaya-2026-12-27-cartel";
  const place = "seybaplaya (campeche) mexico";
  const hits = events.filter(e => e?.id === id ||
    ((e?.sourceLocalDate || e?.date) === date && norm(e?.location) === place));
  if (hits.length !== 1) return 0;
  const [e] = hits;
  const names = Array.isArray(e.participants) ? e.participants.map(norm).sort() : [];
  if (e.id !== id || (e.sourceLocalDate || e.date) !== date || norm(e.location) !== place ||
      e.status !== "confirmed" || e.deferred || e.contentType !== "festejo" ||
      !["festejo mixto", "corrida mixta"].includes(norm(e.type)) ||
      e.sourceTimeZone !== "America/Merida" || e.sourceLocalTime !== "16:30" ||
      norm(e.breeding) !== "san marcos" || e.cattleCount !== 4 ||
      names.length !== 2 || names[0] !== "emiliano gamero" ||
      names[1] !== "oscar rodriguez «el sevillano»" ||
      String(e.plaza ?? "").trim() || String(e.venue ?? "").trim() ||
      e.fieldSources?.plaza || e.fieldSources?.venue) return 0;
  e.plaza = "Plaza Seybaplaya";
  e.fieldSources = {...e.fieldSources,
    plaza:"https://www.peninsulataurina.com/2026/11/seybaplaya-anuncia-una-corrida-mixta.html"};
  return 1;
}
