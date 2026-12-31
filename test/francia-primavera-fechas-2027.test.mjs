import test from "node:test";
import assert from "node:assert/strict";
import { projectFrenchSpringDates2027 as add } from "../scrapers/francia-primavera-fechas-2027.mjs";
const today = "2026-12-18";
const id = "gamarde-les-bains-2027-04-11-corrida";
const lineup = ["Daniel Crespo", "Aarón Palacio", "Julio Norte"];
test("ocho carteles separados y solo los datos respaldados", () => {
  const rows = [];
  assert.equal(add(rows,today),8);
  assert.deepEqual(rows.map(x=>[x.sourceLocalDate,x.type,x.breeding]),[
    ["2027-03-28","Novillada sin picadores",""],
    ["2027-03-28","Corrida de toros",""],
    ["2027-04-04","Novillada con picadores","El Palmeral"],
    ["2027-04-10","Corrida de toros","Victoriano del Río"],
    ["2027-06-12","Corrida de toros","Pagès-Mailhan"],
    ["2027-04-03","Novillada con picadores","José González"],
    ["2027-08-07","Novillada","Saltillo, Prieto de la Cal, Dolores Aguirre, José Escolar Gil, Rehuelga, Los Maños"],
    ["2027-08-08","Novillada","Santiago Domecq"],
  ]);
  assert.equal(new Set(rows.map(x=>x.id)).size,8);
  assert.ok(rows.filter(x=>!x.id.startsWith("mont-de-marsan-")).every(x=>x.time === null && x.sourceLocalTime === null &&
    !x.televised && x.televisionUnconfirmed && x.sourceLocalTime === null &&
    x.sourceTimeZone === "Europe/Paris"));
  assert.ok(rows.filter(x=>x.id !== id).every(x=>x.participants.length === 0));
  const gamarde = rows.find(x=>x.id === id);
  assert.deepEqual(gamarde.participants,lineup);
  assert.match(gamarde.fieldSources.participants,/^https:\/\/feria\.tv\/news\/3902\//);
  assert.equal(add(rows,today),0);
});
test("no duplica ni modifica una sesión exacta si ya hay cartel; no confunde la fiesta campera", () => {
  const original = [
    {id:"confirmada",sourceLocalDate:"2027-03-28",location:"Arènes d’Aignan",type:"Corrida de toros",time:"16:30"},
    {id:"campera",date:"2027-04-04",location:"Garlin",type:"Fiesta campera con novillos"},
    {id:"anterior",date:"2027-04-09",location:"Gamarde-les-Bains",type:"Corrida de toros"},
  ];
  const rows = structuredClone(original);
  assert.equal(add(rows,today),7);
  assert.deepEqual(rows.slice(0,3),original);
  assert.deepEqual(rows.slice(3).map(x=>x.id),[
    "aignan-2027-03-28-novillada-sin-picadores","garlin-2027-04-04-novillada","gamarde-les-bains-2027-04-11-corrida","mimizan-2027-06-12-corrida","mont-de-marsan-2027-04-03-novillada-saint-perdon",
    "parentis-en-born-2027-08-07-novillada-concurso","parentis-en-born-2027-08-08-novillada-centenario"
  ]);
  assert.equal(add([],"2027-08-09"),0);
});

test("completa solo cartel y fuente del ID confirmado sin agregar otra ficha", () => {
  const rows = [];
  add(rows,today);
  const event = rows.find(x=>x.id === id);
  event.participants = [];
  delete event.fieldSources.participants;
  const before = structuredClone(rows);
  assert.equal(add(rows,today),0);
  before.find(x=>x.id === id).participants = lineup;
  before.find(x=>x.id === id).fieldSources.participants = event.fieldSources.participants;
  assert.match(event.fieldSources.participants,/feria\.tv/);
  assert.deepEqual(rows,before);
  assert.equal(add(rows,today),0);
  assert.deepEqual(rows,before);
});

test("protege cambios, cancelaciones, carteles existentes y coincidencias ambiguas", () => {
  const rows = [];
  add(rows,today);
  const base = rows.find(x=>x.id === id);
  base.participants = [];
  delete base.fieldSources.participants;
  for (const patch of [
    {status:"cancelled"}, {status:"postponed"}, {deferred:true}, {country:"España"},
    {type:"Festival"}, {breeding:"Otra"}, {sourceLocalDate:"2027-04-12"},
    {participants:["Otro cartel"]}, {fieldSources:{participants:"otra fuente"}}, {id:"lector"}
  ]) {
    const candidate = {...structuredClone(base),...patch};
    const input = [...structuredClone(rows.filter(x=>x.id !== id)),candidate];
    const original = structuredClone(candidate);
    add(input,today);
    assert.deepEqual(candidate,original);
  }
  const duplicates = [...rows,structuredClone(base)];
  const original = structuredClone(duplicates);
  assert.equal(add(duplicates,today),0);
  assert.deepEqual(duplicates,original);
});

test("Mimizan: conserva una ficha existente sin inventar hora, cartel o recuento", () => {
  const rows = [];
  assert.equal(add(rows,"2027-06-12"),3);
  const [e] = rows;
  assert.equal(e.id,"mimizan-2027-06-12-corrida");
  assert.equal(e.breeding,"Pagès-Mailhan");
  assert.equal(e.sourceLocalTime,null);
  assert.deepEqual(e.participants,[]);
  assert.equal(e.cattleCount,undefined);
  assert.equal(e.fieldSources.breeding,e.sourceUrl);
  const latest = {...e,id:"otra-fuente",sourceLocalTime:"18:00",participants:["Cartel posterior"]};
  assert.equal(add([latest],"2027-06-12"),2);
  assert.equal(latest.sourceLocalTime,"18:00");
});

test("Parentis: seis el sábado; el domingo no se inventa recuento ni hora", () => {
  const rows = [];
  assert.equal(add(rows,"2027-08-07"),2);
  assert.ok(rows.every(x => x.plaza === "Arènes Roland Portalier" && x.sourceLocalTime === null &&
    x.participants.length === 0 && x.televisionUnconfirmed && x.type === "Novillada"));
  assert.equal(rows[0].cattleCount,6);
  assert.equal(rows[1].cattleCount,undefined);
  assert.equal(add(rows,"2027-08-07"),0);
});
test("Gamarde: conserva ID y solo mueve la fecha con evidencia", () => {
  const rows = [];
  add(rows,today);
  const row = rows.find(x=>x.id===id);
  const expected = structuredClone(row);
  row.date = row.sourceLocalDate = "2027-04-11";
  row.fieldSources.date = row.sourceUrl;
  assert.equal(add(rows,today),0);
  assert.deepEqual(row,expected);
  assert.match(row.fieldSources.date,/aplausos\.es/);
  assert.equal(rows.filter(x=>x.id===id).length,1);
});

test("Saint-Perdon: conserva lo anunciado sin elegir un hierro homónimo", () => {
  const rows=[]; add(rows,today);
  const row=rows.find(x=>x.id==="mont-de-marsan-2027-04-03-novillada-saint-perdon");
  assert.deepEqual([row.sourceLocalDate,row.sourceLocalTime,row.plaza,row.type,row.breeding,row.cattleCount,row.participants],
    ["2027-04-03","16:30","Arènes du Plumaçon","Novillada con picadores","José González",undefined,[]]);
  assert.equal(row.image,null);
  assert.ok(row.televisionUnconfirmed);
  assert.match(row.fieldSources.localTime,/vueltaalostoros/);
  assert.match(row.fieldSources.type,/mundillo-taurino/);
});
