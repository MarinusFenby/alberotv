import test from "node:test";
import assert from "node:assert/strict";
import { projectFrenchSpringDates2027 as add } from "../scrapers/francia-primavera-fechas-2027.mjs";
const today = "2026-12-11";
test("cuatro carteles separados y solo los datos respaldados", () => {
  const rows = [];
  assert.equal(add(rows,today),4);
  assert.deepEqual(rows.map(x=>[x.sourceLocalDate,x.type,x.breeding]),[
    ["2027-03-28","Novillada sin picadores",""],
    ["2027-03-28","Corrida de toros",""],
    ["2027-04-04","Novillada con picadores","El Palmeral"],
    ["2027-04-11","Corrida de toros","Victoriano del Río"],
  ]);
  assert.equal(new Set(rows.map(x=>x.id)).size,4);
  assert.ok(rows.every(x=>x.time === null && x.sourceLocalTime === null &&
    !x.televised && x.televisionUnconfirmed && x.sourceLocalTime === null &&
    x.sourceTimeZone === "Europe/Paris" && x.cattleCount === undefined && !x.participants.length));
  assert.equal(add(rows,today),0);
});
test("no duplica ni modifica una sesión exacta si ya hay cartel; no confunde la fiesta campera", () => {
  const original = [
    {id:"confirmada",sourceLocalDate:"2027-03-28",location:"Arènes d’Aignan",type:"Corrida de toros",time:"16:30"},
    {id:"campera",date:"2027-04-04",location:"Garlin",type:"Fiesta campera con novillos"},
    {id:"anterior",date:"2027-04-10",location:"Gamarde-les-Bains",type:"Corrida de toros"},
  ];
  const rows = structuredClone(original);
  assert.equal(add(rows,today),3);
  assert.deepEqual(rows.slice(0,3),original);
  assert.deepEqual(rows.slice(3).map(x=>x.id),[
    "aignan-2027-03-28-novillada-sin-picadores","garlin-2027-04-04-novillada","gamarde-les-bains-2027-04-11-corrida"
  ]);
  assert.equal(add([],"2027-04-12"),0);
});
