const date = "2027-01-03", time = "20:00";
const id = "timucuy-2027-01-03-novillada-mixta";
const source = "Península Taurina";
const url = "https://www.peninsulataurina.com/2026/12/anuncian-novillada-mixta-de-postin-en.html";
const key = s => String(s || "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export function projectVerifiedTimucuy(events, todayKey) {
  if (!todayKey || todayKey > date) return 0;
  if (events.some(e => e.id === id || (e.sourceLocalDate || e.date) === date &&
    e.contentType !== "programa" && [e.location,e.city,e.name,e.venue].some(x => /\btimucuy\b/.test(key(x))) &&
    (!(e.sourceLocalTime || e.time) || (e.sourceLocalTime || e.time) === time))) return 0;
  const title = "Novillada mixta · Feria de Reyes de Timucuy";
  events.push({
    id,date,time,name:title,title, location:"Timucuy (Yucatán) México", venue:"Plaza de toros de tablado",
    plaza:"Plaza de toros tradicional de tablado de Timucuy",
    country:"México", channel:"Sin TV", deferred:false, televised:false, televisionUnconfirmed:true,
    type:"Novillada mixta", category:"Novillada", contentType:"festejo",
    participants:["Julio Ventura","José Gustavo El Menona"], breeding:"Santa María (Chocholá)",
    cattleCount:3, sourceDescription:"Tres ejemplares anunciados. Julio Ventura (novillero) y José Gustavo El Menona (becerrista).",
    image:null,eventUrl:url,sourceUrl:url,sourceLocalDate:date,sourceLocalTime:time,sourceTimeZone:"America/Merida",
    sources:[source],sourceDetails:[{name:source,sourceUrl:url,confidence:92,fetchedAt:null}],
    fieldSources:{date:url,localTime:url,type:url,breeding:url,cattleCount:url,participants:url,plaza:url},confidence:94,status:"confirmed"
  });
  return 1;
}
