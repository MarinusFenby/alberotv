const merida = {
  id: "altoromexico-6280f0be567990",
  date: "2027-01-01",
  location: "Mérida (Yucatán) México",
  zone: "America/Merida",
  type: "Rejones",
  participants: ["Emiliano Gamero", "Cuauhtémoc Ayala", "Guillermo Hermoso de Mendoza"],
  groups: ["Forcados del Aposento de Chamusca", "Forcados Amadores de México"],
  source: "https://www.altoromexico.com/?acc=noticiad&id=53274"
};
const arandas = {
  id: "altoromexico-2ae0d7d28fdb26",
  date: "2027-01-09",
  location: "Arandas (Jalisco) México",
  zone: "America/Mexico_City",
  type: "Corrida de toros",
  participants: ["Pablo Hermoso de Mendoza", "Alfredo Ríos El Conde", "Xavier Ocampo",
    "Óscar Rodríguez El Sevillano", "Antonio García El Chihuahua", "Manuel Quijas"],
  source: "https://suertematadortoros.com/blog/2026/12/08/corrida-charro-taurina-en-arandas-el-9-de-enero-de-2027/"
};
const same = (a, b) => Array.isArray(a) && a.length === b.length &&
  b.every((x, i) => x === a[i]);
const matches = (r, fact) => r.date === fact.date && r.sourceLocalDate === fact.date &&
  r.sourceLocalTime === "16:30" && r.sourceTimeZone === fact.zone &&
  r.location === fact.location && r.country === "México" &&
  r.contentType === "festejo" && r.type === fact.type && r.cattleCount === 6 &&
  r.status === "confirmed";
function apply(events, facts, patch) {
  const hits = events.flatMap((row, i) => row?.id === facts.id ? [i] : []);
  if (!hits.length) return "absent";
  if (hits.length !== 1) return "needs_review";
  const [i] = hits;
  const row = events[i];
  if (!matches(row, facts)) return "needs_review";
  const change = patch(row);
  if (typeof change === "string") return change;
  events[i] = { ...row, ...change };
  return "applied";
}

export function applyVerifiedJanuaryCartels(events) {
  return {
    merida: apply(events, merida, r => {
      if (r.breeding !== "José Barba" || r.collectiveParticipants != null) return "needs_review";
      if (same(r.participants, merida.participants)) return "unchanged";
      if (!same(r.participants, [...merida.participants, ...merida.groups])) return "needs_review";
      return { participants: [...merida.participants],
        fieldSources: { ...r.fieldSources, participants: merida.source } };
    }),
    arandas: apply(events, arandas, r => {
      if (!same(r.participants, arandas.participants)) return "needs_review";
      if (r.breeding === "Marrón, Cerro Viejo") return "unchanged";
      if ((r.breeding ?? "") !== "") return "needs_review";
      // 2 Marrón (rejones) + 4 Cerro Viejo. No se identifica ganadería ni
      // número adicionales para el abridor: se conserva el recuento publicado.
      return { breeding: "Marrón, Cerro Viejo",
        fieldSources: { ...r.fieldSources, breeding: arandas.source } };
    })
  };
}

export function fillMeridaNewYearVenue(events, todayKey) {
  if (!todayKey || merida.date < todayKey) return 0;
  const hits = events.filter(r => r?.id === merida.id || (r?.contentType === "festejo" &&
    (r.sourceLocalDate || r.date) === merida.date && r.location === merida.location));
  if (hits.length !== 1) return 0;
  const [r] = hits;
  const venue = "Plaza de Toros Monumental de Mérida";
  if (r.id !== merida.id || !matches(r,merida) || r.deferred || r.breeding !== "José Barba" ||
      !same(r.participants,merida.participants) || r.plaza || r.fieldSources?.plaza ||
      (r.venue && r.venue !== venue)) return 0;
  r.plaza = venue;
  r.fieldSources = {...r.fieldSources,plaza:merida.source};
  return 1;
}

const tiziminNotice = "https://www.peninsulataurina.com/2026/11/conozca-los-carteles-de-la-feria-de.html";
const yucatanVenues = [
  { id: "altoromexico-1be6d32444219a", date: "2027-01-03", hour: "16:00",
    location: "Tizimín (Yucatán) México", type: "Festejo mixto", breeding: "La Estancia",
    participants: ["Pablo Hermoso de Mendoza", "Leo Valadez"],
    plaza: "Plaza de toros artesanal de Tizimín", source: tiziminNotice },
  { id: "altoromexico-16a406962c5f70", date: "2027-01-17", hour: "16:00",
    location: "Tizimín (Yucatán) México", type: "Festejo mixto", breeding: "San Martín de Porres",
    participants: ["Hernán Ondarza", "Uriel Moreno El Zapata", "Paco Rocha", "Antonio García El Chihuahua"],
    plaza: "Plaza de toros artesanal de Tizimín", source: tiziminNotice },
  { id: "altoromexico-1a8ba7a4ecb976", date: "2027-01-05", hour: "16:30",
    location: "Pocboc (Campeche) México", type: "Corrida de toros", breeding: "Quiriceo",
    participants: ["Israel Téllez", "Juan Pedro Herrera"], plaza: "Plaza de toros artesanal de Pocboc",
    source: "https://www.peninsulataurina.com/2026/10/pocboc-suma-otra-corrida-sus-fiestas.html" }
];

const moroleonNotice = "https://altoromexico.com/index.php?acc=noticiad&id=53340";
const moroleonVenues = [
  ["altoromexico-d3c6a2f40d4914", "2027-01-14", "Enrique Fraga", 6,
    ["Leo Valadez", "Jesús Enrique Colombo", "Francisco Martínez"]],
  ["altoromexico-5a95aae4dc6ed5", "2027-01-15", "Tequisquiapan", 6,
    ["Emilio de Justo", "Jorge Sotelo", "Arturo Gilio"]],
  ["altoromexico-ed884327f6ce31", "2027-01-16", "Fernando de la Mora", 8,
    ["Antonio Ferrera", "Diego Silveti", "David de Miranda", "Diego San Román"]],
].map(([id,date,breeding,count,participants]) => ({
  id,date,breeding,count,participants,hour:"16:30",location:"Moroleón (Guanajuato) México",
  type:"Corrida de toros",plaza:"Plaza de Toros Alma Barragán",source:moroleonNotice
}));

function fillJanuaryVenues(events, todayKey, facts, zone) {
  if (!todayKey) return 0;
  let changed = 0;
  for (const fact of facts) {
    if (fact.date < todayKey) continue;
    const hits = events.filter(r => r?.id === fact.id || (r?.contentType === "festejo" &&
      r.location === fact.location && (r.sourceLocalDate || r.date) === fact.date &&
      (!r.sourceLocalTime || r.sourceLocalTime === fact.hour)));
    if (hits.length !== 1) continue;
    const [r] = hits;
    if (r.id !== fact.id || r.date !== fact.date || r.sourceLocalDate !== fact.date ||
        r.sourceLocalTime !== fact.hour || r.sourceTimeZone !== (fact.zone ?? zone) ||
        r.country !== "México" || r.location !== fact.location || r.type !== fact.type ||
        r.contentType !== "festejo" || r.status !== "confirmed" || r.deferred ||
        r.cattleCount !== (fact.count ?? 4) || r.breeding !== fact.breeding || !same(r.participants, fact.participants) ||
        r.plaza || r.fieldSources?.plaza || (r.venue && r.venue !== fact.plaza) ||
        (r.venueName && r.venueName !== fact.plaza) || r.cancelled || r.postponed) continue;
    r.plaza = fact.plaza;
    r.fieldSources = {...r.fieldSources, plaza: fact.source};
    changed++;
  }
  return changed;
}


// Pocboc January 6 is a separate booking, not inferred from January 5.
export function fillTiziminPocbocVenues(events, todayKey) {
  return fillJanuaryVenues(events, todayKey, yucatanVenues, "America/Merida");
}

export function fillMoroleonVenues(events, todayKey) {
  return fillJanuaryVenues(events, todayKey, moroleonVenues, "America/Mexico_City");
}

// Las plazas no cambian la modalidad del cartel ni completan finalistas no anunciados.
const monterreyNotice = "https://suertematadortoros.com/blog/2026/12/31/la-monumental-lorenzo-garza-de-monterrey-inicia-el-2027-con-dos-carteles-de-lujo-de-talla-internacional/";
const confirmedEarly2027Venues = [
  {id:"altoromexico-79c75c86b70ad0",date:"2027-01-29",hour:"20:30",zone:"America/Monterrey",
    location:"Monterrey (Nuevo León) México",type:"Corrida de toros",breeding:"Los Encinos",count:8,
    participants:["Emilio de Justo","Diego Silveti","Juan Ortega","Isaac Fonseca"],
    plaza:"Plaza Monumental Lorenzo Garza",source:monterreyNotice},
  {id:"altoromexico-95b6d93175722d",date:"2027-02-28",hour:"16:30",zone:"America/Monterrey",
    location:"Monterrey (Nuevo León) México",type:"Festejo mixto",breeding:"Tequisquiapan, Caparica",count:8,
    participants:["Daniel Luque","Luis David","Diego San Román","Olga Casado"],
    plaza:"Plaza Monumental Lorenzo Garza",source:monterreyNotice},
  {
    "id": "altoromexico-798a335a629d22",
    "date": "2027-01-02",
    "hour": "16:00",
    "zone": "America/Mazatlan",
    "location": "Ahuacatlán (Nayarit) México",
    "type": "Festival",
    "breeding": "San Marcos",
    "count": 5,
    "participants": [
      "Mauro Lizardo",
      "Gustavo García Solito",
      "Juan Bohórquez Juanillo",
      "Juan Antonio Hernández",
      "Jaime Rivera"
    ],
    "plaza": "Plaza de Toros El Recuerdo",
    "source": "https://meridiano.mx/2026/12/21/desde-el-palco-de-la-autoridad-8/"
  },
  {
    "id": "altoromexico-e1b66344886d77",
    "date": "2027-01-17",
    "hour": "16:30",
    "zone": "America/Merida",
    "location": "Motul (Yucatán) México",
    "type": "Festejo taurino",
    "breeding": "Rancho Seco",
    "count": 4,
    "participants": [
      "Pablo Hermoso de Mendoza",
      "Alejandro Adame"
    ],
    "plaza": "Plaza de Toros Monumental Avilés",
    "source": "https://tusboletos.mx/evento/gran-gala-charro-taurina-motul"
  },
  {
    "id": "altoromexico-6ed6e313c898a1",
    "date": "2027-01-17",
    "hour": "16:30",
    "zone": "America/Mazatlan",
    "location": "Tepic (Nayarit) México",
    "type": "Novillada",
    "breeding": "Pablo Moreno",
    "count": 4,
    "participants": [],
    "plaza": "Plaza de Toros Monumental Don Antonio",
    "source": "https://www.ennayarit.com/eventos/novillada-don-antonio-tepic-2027-01-17/"
  },
  {
    "id": "altoromexico-4b6c47bc143ee6",
    "date": "2027-01-20",
    "hour": "16:30",
    "zone": "America/Merida",
    "location": "Dzitas (Yucatán) México",
    "type": "Festival",
    "breeding": "El Salado, Moreno Reyes, José Garfias",
    "count": 4,
    "participants": [
      "André Gonçalves",
      "Ernesto Javier Calita",
      "Julio Ventura Venturita",
      "José Gustavo El Menona"
    ],
    "plaza": "Plaza de toros de tablado de Dzitás",
    "source": "https://www.peninsulataurina.com/2026/12/anuncian-festival-mixto-en-dzitas.html"
  }
];

export function fillConfirmedJanuaryVenues(events, todayKey) {
  return fillJanuaryVenues(events, todayKey, confirmedEarly2027Venues);
}
