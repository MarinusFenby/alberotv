import test from "node:test";
import assert from "node:assert/strict";
import { fillVerifiedHolidayCardDetails as apply } from "../scrapers/merge.mjs";

const day = "2026-12-22";
const base = {date:"2026-12-26", sourceLocalDate:"2026-12-26", sourceLocalTime:"16:30",
  sourceTimeZone:"America/Mexico_City", type:"Corrida de toros", contentType:"festejo", status:"confirmed",
  id:"altoromexico-24b277d8421718", location:"Fábrica María (Estado de México) México",
  participants:["Emiliano Gamero","Juan Pablo Sánchez","Jesús Sosa"], breeding:"La Estancia",
  fieldSources:{localTime:"fuente de hora"}};
const san = {...base, date:"2026-12-31", sourceLocalDate:"2026-12-31", sourceLocalTime:"17:00",
  id:"altoromexico-13f42975203fbd", location:"San Miguel de Allende (Guanajuato) México",
  participants:["Diego San Román"], breeding:"Rancho Seco"};

test("completa modalidades y campos de Fábrica María en los dos IDs sin tocar cronología", () => {
  for (const id of [base.id,"mundotoro-d155640a83a8ef"]) for (const sourceLocalTime of ["16:00","16:30"]) {
    const row = structuredClone({...base,id,sourceLocalTime});
    const historic = {...structuredClone(base),id:"mundotoro-e9a1ea459ea7f4",date:"2026-11-26", sourceLocalDate:"2026-11-26",sourceLocalTime:null};
    const before = structuredClone(historic);
    const rows = [historic,row];
    assert.equal(apply(rows,day),1);
    assert.equal(rows.length,2);
    assert.deepEqual(historic,before);
    const source = "https://www.altoromexico.com/?acc=noticiad&id=53137";
    assert.deepEqual(row,{...base,id,sourceLocalTime,type:"Corrida mixta",cattleCount:6,plaza:"Plaza de Toros Silverio Pérez",
      fieldSources:{...base.fieldSources,type:source,cattleCount:source,plaza:source}});
    assert.equal(apply(rows,day),0);
  }
});

test("recinto de San Miguel sin decidir participantes o lote y sin alterar la hora", () => {
  for (const id of [san.id,"mundotoro-0117779961c7b6"]) {
    const row = structuredClone({...san,id});
    assert.equal(apply([row],day),1);
    assert.deepEqual(row,{...san,id,plaza:"Plaza de Toros Oriente",fieldSources:{...san.fieldSources,
      plaza:"https://www.santisticket.com.mx/eventos/tradicional-corrida-de-fin-de-anio-173df"}});
    assert.equal(apply([row],day),0);
  }
});

test("no altera otra fecha, cartel, estado, IDs duplicados, ni recuento o recinto existentes", () => {
  for (const row of [{...base,date:"2026-11-26"}, {...base,participants:["Otro"]}, {...base,status:"postponed"},
    {...base,breeding:"Otra ganadería"}, {...san,sourceLocalTime:"16:00"}, {...san,plaza:"Otro recinto"}]) {
    const before = structuredClone(row);
    assert.equal(apply([row],day),0);
    assert.deepEqual(row,before);
  }
  const dupe = [structuredClone(base), {...structuredClone(base),id:"otro"}];
  assert.equal(apply(dupe,day),0);
  assert.equal(apply([structuredClone(base), structuredClone(san)],"2027-01-01"),0);
  const row = {...structuredClone(base),plaza:"Otro recinto",cattleCount:4};
  assert.equal(apply([row],day),1);
  assert.equal(row.plaza,"Otro recinto");
  assert.equal(row.cattleCount,4);
});

const tepeapulco = {...base, date:"2027-01-09", sourceLocalDate:"2027-01-09",
  sourceLocalTime:"16:00", id:"altoromexico-25220c94a607f9", location:"Tepeapulco (Hidalgo) México",
  participants:["Guillermo Hermoso de Mendoza","Uriel Moreno El Zapata","Luis Gallardo"],
  type:"Festejo mixto", breeding:"Rancho Seco, Enrique Fraga", cattleCount:6};
test("San Marcos: completa exclusivamente recinto y fuente en las dos identidades públicas", () => {
  for (const id of [tepeapulco.id,"tepeapulco-2027-01-09-corrida-mixta"]) {
    const row = structuredClone({...tepeapulco,id});
    const other = structuredClone({...tepeapulco,id:"other",date:"2027-01-10",sourceLocalDate:"2027-01-10"});
    const priorOther = structuredClone(other);
    assert.equal(apply([row,other],day),1);
    assert.deepEqual(row,{...tepeapulco,id,plaza:"Plaza de Toros San Marcos",fieldSources:{
      ...tepeapulco.fieldSources,plaza:"https://ticketpoint.mx/evento/tepeapulco-gran-corrida-de-toros-2027/"}});
    assert.deepEqual(other,priorOther);
    assert.equal(apply([row,other],day),0);
  }
});
test("San Marcos: no modifica fichas duplicadas, aplazadas, con otro cartel, hora o recinto", () => {
  for (const rows of [[tepeapulco,{...tepeapulco,id:"otro"}], [{...tepeapulco,deferred:true}],
    [{...tepeapulco,participants:["Otro"]}], [{...tepeapulco,sourceLocalTime:"17:00"}],
    [{...tepeapulco,venue:"Otra plaza"}], [{...tepeapulco,plaza:"Otra plaza"}],
    [{...tepeapulco,fieldSources:{plaza:"otra fuente"}}]]) {
    const copy = structuredClone(rows);
    assert.equal(apply(copy,day),0);
    assert.deepEqual(copy,rows);
  }
  assert.equal(apply([structuredClone(tepeapulco)],"2027-01-10"),0);
});

const espita = {...base,id:"altoromexico-261988804d07ac",date:"2026-12-25",sourceLocalDate:"2026-12-25",
  sourceLocalTime:"16:30",sourceTimeZone:"America/Merida",location:"Espita (Yucatán) México",type:"Festejo mixto",
  breeding:"José Garfias",participants:["Antonio García El Chihuahua","Jussef Hernández Medina","Erik Argáez"]};
test("Espita: añade los cuatro toros y el novillo anunciados como total, en ambos IDs", () => {
  for (const id of [espita.id,"mundotoro-678e62d6690f8e"]) {
    const row = structuredClone({...espita,id});
    assert.equal(apply([row],day),1);
    assert.deepEqual(row,{...espita,id,cattleCount:5,fieldSources:{...espita.fieldSources,
      cattleCount:"https://www.peninsulataurina.com/2026/12/espita-presenta-su-corrida-navidena.html"}});
    assert.equal(apply([row],day),0);
  }
});
test("Espita: respeta otro cartel, un recuento vigente y duplicados", () => {
  for (const rows of [[espita,{...espita,id:"otro"}],[{...espita,cattleCount:4}],
    [{...espita,participants:["Otro"]}],[{...espita,breeding:"Marco Garfias"}],
    [{...espita,sourceTimeZone:"Asia/Dubai"}],[{...espita,status:"cancelled"}],
    [{...espita,fieldSources:{cattleCount:"otra fuente"}}]]) {
    const copy = structuredClone(rows);
    assert.equal(apply(copy,day),0);
    assert.deepEqual(copy,rows);
  }
});

const sanFull = {...san, plaza:"Plaza de Toros Oriente", breeding:"Rancho Seco, La Venta de Romero",
  participants:["Guillermo Hermoso de Mendoza","Diego San Román","Arturo Gilio jr"],
  fieldSources:{...san.fieldSources,plaza:"taquilla"}};
test("San Miguel: dos de rejones y cuatro a pie; solo modalidad y recuento en cada superficie", () => {
  const instant = new Date("2026-12-31T23:00:00Z");
  const civil = zone => new Intl.DateTimeFormat("sv-SE",{timeZone:zone}).format(instant);
  assert.equal(civil("Europe/Madrid"),"2027-01-01");
  assert.equal(civil("America/Mexico_City"),"2026-12-31");
  for (const id of [san.id,"mundotoro-0117779961c7b6"]) {
    const row = structuredClone({...sanFull,id});
    const rows = [row];
    assert.equal(apply(rows,civil("America/Mexico_City")),1);
    const source = "https://www.altoromexico.com/?acc=noticiad&id=53254";
    assert.deepEqual(row,{...sanFull,id,type:"Corrida mixta",cattleCount:6,
      fieldSources:{...sanFull.fieldSources,type:source,cattleCount:source}});
    assert.equal(apply(rows,civil("America/Mexico_City")),0);
  }
});
test("San Miguel: rechaza recuento discrepante, otro cartel, otro día, otra zona y duplicados", () => {
  for (const rows of [[{...sanFull,cattleCount:5}], [{...sanFull,sourceLocalTime:"16:30"}],
    [{...sanFull,sourceTimeZone:"Europe/Madrid"}], [{...sanFull,participants:["Diego San Román"]}],
    [{...sanFull,breeding:"Rancho Seco"}], [{...sanFull,plaza:"Otra plaza"}],
    [{...sanFull,status:"postponed"}], [{...sanFull,date:"2027-01-01"}],
    [sanFull,{...sanFull,id:"mundotoro-0117779961c7b6"}]]) {
    const copy = structuredClone(rows);
    assert.equal(apply(copy,day),0);
    assert.deepEqual(copy,rows);
  }
  assert.equal(apply([structuredClone(sanFull)],"2027-01-01"),0);
});
