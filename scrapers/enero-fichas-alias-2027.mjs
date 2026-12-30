const key = (v) => String(v ?? "").normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const cards = [
  {ids:["altoromexico-2858e8423b949a","mundotoro-a5f369931cc259"],
    date:"2027-01-01", hour:"17:00", zone:"America/Monterrey", place:"Ciudad Lerdo (Durango) México",
    kinds:["Novillada"], participants:["Emilio Ricaud","Julio Romero","Antolín Jiménez","Ángel Gabriel","Joaquín Manzur"],
    venue:"Plaza de Toros Alberto Balderas", source:"https://www.altoromexico.com/index.php?acc=noticiad&id=53236"},
  {ids:["altoromexico-8f69c5c39f4501","mundotoro-163a32336d570b"],
    date:"2027-01-01", hour:"17:00", zone:"America/Mexico_City", place:"Apizaco (Tlaxcala) México",
    kinds:["Novillada","Novillada con picadores"], participants:["Andrés García","Olga Casado","Juan Pablo Ibarra"],
    venue:"Plaza de Toros Monumental Rodolfo Rodríguez El Pana", kind:"Novillada con picadores",
    kindSource:"https://www.latierradeltoro.es/daniel-luque-y-olga-casado-anunciados-en-los-festejos-de-navidad-y-ano-nuevo-en-apizaco/225990/",
    breeding:"García Méndez", count:6,
    source:"https://grada.mx/articles/toros/2026/28/12/9677/toros-para-recibir-2027-en-apizaco-novillada-de-ano-nuevo-en-la-monumental"},
  {ids:["altoromexico-6280f0be567990","mundotoro-9ed4195f390f86"],
    date:"2027-01-01", hour:"16:30", zone:"America/Merida", place:"Mérida (Yucatán) México",
    kinds:["Rejones"], participants:["Emiliano Gamero","Cuauhtémoc Ayala","Guillermo Hermoso de Mendoza"],
    omitted:["Forcados del Aposento de Chamusca","Forcados Amadores de Chamusca","Forcados Amadores de México"],
    venue:"Plaza de Toros Monumental de Mérida", breeding:"José Barba", count:6,
    source:"https://www.altoromexico.com/index.php?acc=noticiad&id=53347"},
  {ids:["altoromexico-1be6d32444219a","mundotoro-ab636f6770b57d"],
    date:"2027-01-03", hour:"16:00", zone:"America/Merida", place:"Tizimín (Yucatán) México",
    kinds:["Corrida de toros","Festejo mixto"], participants:["Pablo Hermoso de Mendoza","Leo Valadez"],
    venue:"Plaza de toros artesanal de Tizimín", kind:"Festejo mixto", breeding:"La Estancia", count:4,
    source:"https://www.peninsulataurina.com/2026/11/conozca-los-carteles-de-la-feria-de.html",
    countSource:"https://www.peninsulataurina.com/2026/12/la-estancia-lidiara-en-la-feria-de.html",
    fillBreeding:true},
  {ids:["altoromexico-1a8ba7a4ecb976","mundotoro-5a1ad74fb69ae7"],
    date:"2027-01-05", hour:"16:30", zone:"America/Merida", place:"Pocboc (Campeche) México",
    kinds:["Corrida de toros"], participants:["Israel Téllez","Juan Pedro Herrera"],
    venue:"Plaza de toros artesanal de Pocboc", breeding:"Quiriceo", count:4,
    source:"https://www.peninsulataurina.com/2026/10/pocboc-suma-otra-corrida-sus-fiestas.html"},
  {ids:["altoromexico-25220c94a607f9","tepeapulco-2027-01-09-corrida-mixta","mundotoro-50bc29cdd4be37"],
    date:"2027-01-09", hour:"16:00", zone:"America/Mexico_City", place:"Tepeapulco (Hidalgo) México",
    kinds:["Corrida de toros","Festejo mixto","Corrida mixta"],
    participants:["Guillermo Hermoso de Mendoza","Uriel Moreno El Zapata","Luis Gallardo"],
    venue:"Plaza de Toros San Marcos", kind:"Festejo mixto", breeding:"Rancho Seco, Enrique Fraga",
    alternateBreeding:["Rancho Seco y Enrique Fraga"], count:6,
    source:"https://ticketpoint.mx/evento/tepeapulco-gran-corrida-de-toros-2027/",
    kindSource:"https://www.toriles.com/detalle.php?IDregistro=9603",
    countSource:"https://www.toriles.com/detalle.php?IDregistro=9603"},
  {ids:["altoromexico-5666167356f196","valladolid-yucatan-2027-01-16-cartel"],
    date:"2027-01-16", hour:"17:30", zone:"America/Merida", place:"Valladolid (Yucatán) México",
    kinds:["Festejo taurino","Festejo mixto","Corrida mixta"], kind:"Festejo mixto",
    genericDescription:"Gala Charro-Taurina", participants:["Pablo Hermoso de Mendoza","Gerardo Rivera"],
    venue:"Plaza de Toros La Esperanza", title:"Corrida charra", breeding:"José Garfias", count:4,
    source:"https://www.peninsulataurina.com/2026/12/pablo-hermoso-regresa-valladolid.html"},
];
const roster = values => values.map(key).sort().join("|");
const isEmpty = (v) => !String(v ?? "").trim();

export function restoreVerifiedJanuaryAliasCards(events, todayByZone) {
  let changed = 0;
  for (const card of cards) {
    const day = todayByZone?.[card.zone];
    if (!day || card.date < day) continue;
    const matches = events.filter(row => card.ids.includes(row.id) || (
      row.contentType === "festejo" && key(row.location) === key(card.place) &&
      (row.sourceLocalDate || row.date) === card.date && row.sourceLocalTime === card.hour
    ));
    if (matches.length !== 1) continue;
    const [row] = matches;
    if (!card.ids.includes(row.id) || row.sourceLocalDate !== card.date || row.sourceLocalTime !== card.hour ||
        row.sourceTimeZone !== card.zone || key(row.location) !== key(card.place) ||
        key(row.country) !== "mexico" || row.contentType !== "festejo" || row.status !== "confirmed" ||
        row.deferred || !card.kinds.includes(row.type) || !Array.isArray(row.participants)) continue;
    const individuals = row.participants.filter(p => !(card.omitted ?? []).map(key).includes(key(p)));
    if (roster(individuals) !== roster(card.participants)) continue;
    if (card.genericDescription && row.type === "Festejo taurino" &&
        key(row.sourceDescription) !== key(card.genericDescription)) continue;
    const breeding = key(row.breeding);
    const emptyBreeding = !breeding || breeding === "por designar" || breeding === "por definir";
    if (card.breeding && ![card.breeding, ...(card.alternateBreeding ?? [])].map(key).includes(breeding) &&
        !(card.fillBreeding && emptyBreeding)) continue;
    const fields = {};
    const sources = {};
    if (individuals.length !== row.participants.length) {
      fields.participants = individuals;
      sources.participants = card.source;
    }
    if (!row.fieldSources?.plaza && isEmpty(row.plaza) &&
        (isEmpty(row.venue) || key(row.venue) === key(card.venue))) {
      fields.plaza = card.venue;
      sources.plaza = card.source;
    }
    if (card.kind && card.kind !== row.type &&
        [undefined, "Al Toro México", "Mundotoro"].includes(row.fieldSources?.type)) {
      fields.type = card.kind;
      sources.type = card.kindSource ?? card.source;
    }
    if (card.title && isEmpty(row.title) && !row.fieldSources?.title) {
      fields.title = card.title;
      sources.title = card.source;
    }
    if (card.count && row.cattleCount == null && !row.fieldSources?.cattleCount) {
      fields.cattleCount = card.count;
      sources.cattleCount = card.countSource ?? card.source;
    }
    if (card.fillBreeding && emptyBreeding && !row.fieldSources?.breeding) {
      fields.breeding = card.breeding;
      sources.breeding = card.countSource ?? card.source;
    }
    if (!Object.keys(fields).length) continue;
    Object.assign(row, fields, {fieldSources:{...row.fieldSources,...sources}});
    changed++;
  }
  return changed;
}
