const key = (v) => String(v ?? "").normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const leonPoster = "https://torosyfaenas.com.mx/wp-content/uploads/2026/12/descarga-1-2.webp";
const leonCards = [
  ["154fcf9caa3a1d","2027-01-30","Santín",8,["Emilio de Justo","Juan Ortega","Juan Pablo Sánchez","Leo Valadez"]],
  ["ee61c646678980","2027-02-06","Julián Hamdan",6,["Daniel Luque","Isaac Fonseca","Arturo Gilio"]],
  ["0f92aedb521896","2027-02-13","De la Mora",8,["Antonio Ferrera","David de Miranda","Luis David","Jairo López"],null,"15:00"],
  ["f8f37213829250","2027-02-20","Marrón",6,["Guillermo Hermoso de Mendoza","Diego Silveti","Diego San Román"],"Festejo mixto"],
  ["5d51e7cd0daf53","2027-02-27","Don Pepe",6,["Andrés García","Olga Casado","Ignacio Garibay hijo"], "Novillada"],
  ["e857ef69f7e78d","2027-05-29","La Soledad",6,["Emiliano Gamero","Ginés Marín","André Lagravere El Galo"],"Festejo mixto"],
].map(([id,date,breeding,count,participants,kind,confirmedHour]) => ({
  ids:[`altoromexico-${id}`], date, hour:"17:00", confirmedHour, zone:"America/Mexico_City",
  place:"León (Guanajuato) México", venue:"Plaza de Toros La Luz",
  kinds:kind === "Novillada" ? ["Novillada"] : ["Corrida de toros","Festejo mixto"],
  kind:kind === "Novillada" ? undefined : kind,
  breeding, count, participants, source:leonPoster
}));

const cards = [
  ...leonCards,
  {ids:["altoromexico-2858e8423b949a","mundotoro-a5f369931cc259"],
    date:"2027-01-01", hour:"17:00", zone:"America/Monterrey", place:"Ciudad Lerdo (Durango) México",
    kinds:["Novillada"], participants:["Emilio Ricaud","Julio Romero","Antolín Jiménez","Ángel Gabriel","Joaquín Manzur"],
    venue:"Plaza de Toros Alberto Balderas", count:5, countBreeding:"San Antonio de Triana",
    countSource:"https://torosenelmundo.com/2026/11/30/el-cartel-de-ano-nuevo-para-ciudad-lerdo/", source:"https://www.altoromexico.com/index.php?acc=noticiad&id=53236"},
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
  {ids:["altoromexico-3746c32345d2d7","mundotoro-99682c67ee6a60"],
    date:"2027-01-06", hour:"18:00", zone:"America/Merida", place:"Pocboc (Campeche) México",
    kinds:["Corrida de toros"], participants:["André Lagravere El Galo","Lalo de María"],
    breeding:"Quiriceo", count:4, countOnly:true,
    source:"https://www.peninsulataurina.com/2026/10/anuncian-corrida-de-postin-en-pocboc.html"},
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
  {ids:["altoromexico-d81c1302f3b8c2"],
    date:"2027-01-17", hour:"17:00", zone:"America/Mexico_City", place:"Rincón de Romos (Aguascalientes) México",
    kinds:["Corrida de toros"], participants:["Fermín Espinosa Armillita IV","Diego Sánchez","Leo Valadez"],
    venue:"Lienzo Charro de Rincón de Romos", breeding:"De Guadiana", requiredCount:6,
    source:"https://suertematadortoros.com/wp-content/uploads/2026/12/cartelrincon.jpeg"},
  {ids:["altoromexico-dd7ff03a362860"],
    date:"2027-01-24", hour:"17:00", zone:"America/Merida", place:"Valladolid (Yucatán) México",
    kinds:["Rejones"], participants:["Rafael Ayala","André Gonçalves"],
    venue:"Plaza de Toros La Esperanza", breeding:"José Garfias", requiredCount:4,
    source:"https://suertematadortoros.com/blog/2026/12/29/presentan-cuatro-carteles-internacionales-para-la-feria-de-valladolid-2027/"},
  {ids:["altoromexico-5cc18747e2c93d"],
    date:"2027-01-31", hour:"17:00", zone:"America/Merida", place:"Valladolid (Yucatán) México",
    kinds:["Corrida de toros"], participants:["Antonio Ferrera","Ernesto Javier Calita"],
    venue:"Plaza de Toros La Esperanza", breeding:"Rancho Seco", requiredCount:4,
    source:"https://suertematadortoros.com/blog/2026/12/29/presentan-cuatro-carteles-internacionales-para-la-feria-de-valladolid-2027/"},
  {ids:["altoromexico-1b9a3b174b1f5c"],
    date:"2027-02-02", hour:"17:30", zone:"America/Merida", place:"Valladolid (Yucatán) México",
    kinds:["Festejo mixto"], participants:["Christian Ortega","Mauro Lizardo","Ernesto Javier Calita","Julio Ventura Venturita"],
    venue:"Plaza de Toros La Esperanza", breeding:"Medina Ibarra", requiredCount:4,
    source:"https://suertematadortoros.com/blog/2026/12/29/presentan-cuatro-carteles-internacionales-para-la-feria-de-valladolid-2027/"},
  {ids:["altoromexico-67ea6f1dce47d9"],
    date:"2027-01-22", hour:"17:00", zone:"America/Mexico_City", place:"El Grullo (Jalisco) México",
    kinds:["Corrida de toros","Festejo mixto"], kind:"Festejo mixto",
    participants:["Emiliano Gamero","Óscar Rodríguez El Sevillano","Manolo Muñoz"],
    venue:"Plaza de Toros El Relicario", breeding:"Cerro Viejo", requiredCount:6,
    source:"https://www.altoromexico.com/index.php?acc=noticiad&id=53083"},
  {ids:["altoromexico-a83fc5d61411ee"],
    date:"2027-01-31", hour:"16:30", zone:"America/Mexico_City", place:"Villa Hidalgo (Jalisco) México",
    kinds:["Corrida de toros"], participants:["José Mauricio","Fermín Espinosa Armillita IV","Diego Sánchez"],
    venue:"Plaza de Toros Rafael Rodríguez", breeding:"Torreón de Cañas", requiredCount:6,
    source:"https://altoromexico.com/index.php?acc=noticiad&id=53194"},
];
const roster = values => values.map(key).sort().join("|");
const isEmpty = (v) => !String(v ?? "").trim();

export function restoreVerifiedJanuaryAliasCards(events, todayByZone) {
  let changed = 0;
  for (const card of cards) {
    const day = todayByZone?.[card.zone];
    if (!day || card.date < day) continue;
    const hours = [card.hour, ...(card.confirmedHour ? [card.confirmedHour] : [])];
    const matches = events.filter(row => card.ids.includes(row.id) || (
      row.contentType === "festejo" && key(row.location) === key(card.place) &&
      (row.sourceLocalDate || row.date) === card.date && hours.includes(row.sourceLocalTime)
    ));
    if (matches.length !== 1) continue;
    const [row] = matches;
    if (!card.ids.includes(row.id) || row.sourceLocalDate !== card.date || !hours.includes(row.sourceLocalTime) ||
        row.sourceTimeZone !== card.zone || key(row.location) !== key(card.place) ||
        key(row.country) !== "mexico" || row.contentType !== "festejo" || row.status !== "confirmed" ||
        row.deferred || !card.kinds.includes(row.type) || !Array.isArray(row.participants)) continue;
    const individuals = row.participants.filter(p => !(card.omitted ?? []).map(key).includes(key(p)));
    if (roster(individuals) !== roster(card.participants)) continue;
    if (card.genericDescription && row.type === "Festejo taurino" &&
        key(row.sourceDescription) !== key(card.genericDescription)) continue;
    if (card.requiredCount != null && row.cattleCount !== card.requiredCount) continue;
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
    if (card.venue && !row.fieldSources?.plaza && isEmpty(row.plaza) &&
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
    if (card.confirmedHour && row.sourceLocalTime !== card.confirmedHour && row.time == null &&
        [undefined, "Al Toro México", "Mundotoro"].includes(row.fieldSources?.localTime)) {
      fields.sourceLocalTime = card.confirmedHour;
      sources.localTime = card.source;
    }
    if (card.count && row.cattleCount == null && !row.fieldSources?.cattleCount &&
        (!card.countOnly || (!row.cancelled && !row.postponed)) &&
        (!card.countBreeding || (breeding === key(card.countBreeding) && key(fields.plaza ?? row.plaza) === key(card.venue)))) {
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
