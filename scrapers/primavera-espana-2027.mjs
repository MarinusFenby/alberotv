const normalize = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const pueblaSpecs = "https://contrataciondelestado.es/FileSystem/servlet/GetDocumentByIdServlet?cifrado=QUC1GjXXSiLkydRHJBmbpw%3D%3D&DocumentIdParam=ifV2mnj0U1rb349viwAwGcxfS5jJBfhOdfAcyp8yzfcNKrMR%2BQbKQ8shXkUtFfeUIA5J3xlGmELO%2B0vb9n/yJvXH5hF%2BtNHMg9EJDAUVng5JOVDbGCDM%2BMigrvuVS7Rv";

const cards = [
  ...["2027-01-23","2027-01-24"].map(date=>({
    id: `la-puebla-del-rio-${date}-novillada-sin-picadores`,
    city:"la puebla del rio", date, time:"16:30", location:"La Puebla del Río (Sevilla)",
    plaza:"Plaza de toros portátil", title:"Novillada de San Sebastián", type:"Novillada sin picadores",
    breeding:"", participants:[], source:"Ayuntamiento de La Puebla del Río",
    sourceUrl:pueblaSpecs, timeSource:pueblaSpecs
  })),

  {
    id: "pozoblanco-2027-03-20-corrida-mixta",
    city: "pozoblanco", date: "2027-03-20", time: "18:00",
    location: "Pozoblanco (Córdoba)", plaza: "Plaza de Toros de Los Llanos",
    title: "Corrida extraordinaria de Semana Santa", type: "Corrida mixta",
    breeding: "Zacarías Moreno", participants: ["Juan Ortega", "Pablo Aguado", "Manuel Quintana"],
    source: "Ayuntamiento de Pozoblanco y Caído y Soledad SL",
    sourceUrl: "https://www.eldiadecordoba.es/provincia/juan-ortega-pablo-aguado-quintana-pozoblanco_0_2008800438.amp.html",
    timeSource: "https://www.elquincenaldelospedroches.es/pozoblanco-presenta-el-cartel-para-su-corrida-extraordinaria-de-semana-santa-con-juan-ortega-pablo-aguado-y-manuel-quintana/"
  },
  {
    id: "sevilla-2027-03-28-domingo-de-resurreccion",
    city: "sevilla", date: "2027-03-28", time: null,
    location: "Sevilla", plaza: "Real Maestranza de Caballería de Sevilla",
    title: "Corrida del Domingo de Resurrección", type: "Corrida de toros",
    breeding: "Álvaro Núñez", participants: ["Morante de la Puebla", "David de Miranda", "Pablo Aguado"],
    source: "Lances de Futuro (confirmación de José María Garzón)",
    sourceUrl: "https://www.aplausos.es/morante-miranda-y-aguado-cartel-definitivo-del-domingo-de-resurreccion/",
    timeSource: null
  },
  {
    id: "utrera-2027-02-27-rejones",
    city: "utrera", date: "2027-02-27", time: null,
    location: "Utrera (Sevilla)", plaza: "Plaza de Toros de Utrera",
    title: "Corrida de rejones · Día de Andalucía", type: "Corrida de rejones",
    breeding: "Benítez Cubero, Pallarés", participants: ["Andy Cartagena", "Diego Ventura", "Lea Vicens"],
    source: "Toros y Espectáculos Hermanos Durán",
    sourceUrl: "https://lavozdeltoro.es/noticias/utrera-anuncia-una-corrida-de-rejones-con-tres-figuras",
    plazaSource: "https://www.utreradigital.com/web/corrida-de-rejones-el-proximo-27-de-febrero-en-utrera/",
    timeSource: null
  },
  {
    id: "marbella-2027-02-28-corrida",
    city: "marbella", date: "2027-02-28", time: "17:00",
    location: "Marbella (Málaga)", plaza: "Plaza de Toros de Marbella",
    title: "Corrida benéfica del Día de Andalucía", type: "Corrida de toros",
    breeding: "Juan Pedro Domecq, Villamarta, Fermín Bohórquez, Luis Algarra, Santiago Domecq, El Parralejo",
    cattleCount: 6, participants: ["David de Miranda"],
    source: "Arenal Marbella Toros",
    sourceUrl: "https://www.aplausos.es/david-de-miranda-gesta-con-seis-toros-en-marbella-el-dia-de-andalucia/",
    timeSource: "https://www.aplausos.es/wp-content/uploads/2026/12/05b9c825-193d-4f15-bc44-24706cc54b75.jpeg"
  }
];

function coversSameCard(row, card) {
  if (row.id === card.id) return true;
  if ((row.sourceLocalDate || row.date) !== card.date || normalize(row.contentType) === "programa" ||
      (row.country && !["espana", "es"].includes(normalize(row.country)))) return false;
  const place = normalize(row.location || row.city);
  const arena = normalize(row.plaza || row.venue);
  const cityMatches = place === card.city || place.startsWith(card.city + " ");
  // A different town in the province of Sevilla is not the city itself.
  if (!cityMatches && !(card.city === "sevilla" && /\b(?:real maestranza|maestranza de sevilla)\b/.test(arena)) &&
      !(card.city === "pozoblanco" && arena === "plaza de toros de los llanos") &&
      !(card.city === "utrera" && arena === "plaza de toros de utrera") &&
      !(card.city === "marbella" && arena === "plaza de toros de marbella")) return false;
  const type = normalize(row.type);
  if (card.city === "la puebla del rio") {
    return !type || (type.includes("novillada") && !(/con picadores/.test(type)) && !(/encierro|festival/.test(type)));
  }
  if (card.city === "utrera") return true; // No dé de alta una segunda ficha con hora aún desconocida.
  if (type && !/\bcorrida\b/.test(type) && type !== "festejo mixto") return false;
  // A future source may change the time, cartel or status: keep its row as canonical.
  return true;
}

export function projectPrimaveraEspana2027(events, todayKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(todayKey ?? "")) return 0;
  let added = 0;
  for (const card of cards) {
    if (todayKey > card.date || events.some(row => coversSameCard(row,card))) continue;
    const {id,date,time,location,plaza,title,type,breeding,participants,source,sourceUrl,timeSource} = card;
    events.push({
      id,date,time,sourceLocalDate: date,sourceLocalTime: time,sourceTimeZone: "Europe/Madrid",
      location,plaza,country: "España",name: title,title,type,contentType: "festejo",
      breeding, ...(card.cattleCount ? {cattleCount:card.cattleCount} : {}), participants: [...participants],image: null,deferred: false,
      televised: false,televisionUnconfirmed: true,channel: "Sin TV",
      sourceUrl,eventUrl: sourceUrl,sources: [source],
      sourceDetails: [{name:source,sourceUrl,confidence:96,fetchedAt:null}],
      fieldSources: {date:sourceUrl,plaza:card.plazaSource || sourceUrl,type:sourceUrl,
        ...(breeding ? {breeding:sourceUrl} : {}), ...(participants.length ? {participants:sourceUrl} : {}),
        ...(timeSource ? {localTime:timeSource} : {}), ...(card.cattleCount ? {cattleCount:sourceUrl} : {})},
      confidence:96,status:"confirmed"
    });
    added++;
  }
  return added;
}
