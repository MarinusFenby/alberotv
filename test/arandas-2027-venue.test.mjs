import test from "node:test";
import assert from "node:assert/strict";
import { fillArandasVenue as apply } from "../scrapers/arandas-2027-venue.mjs";
const now="2026-12-25";
const event={id:"altoromexico-2ae0d7d28fdb26",sourceLocalDate:"2027-01-09",country:"México",
  location:"Arandas (Jalisco) México",status:"confirmed",type:"Corrida de toros",contentType:"festejo",
  sourceLocalTime:"16:30",breeding:"Marrón, Cerro Viejo",cattleCount:6,
  participants:["Pablo Hermoso de Mendoza","Alfredo Ríos El Conde","Xavier Ocampo",
    "Óscar Rodríguez El Sevillano","Antonio García El Chihuahua","Manuel Quijas"],
  fieldSources:{breeding:"previous"}};
test("completa únicamente el recinto corroborado y conserva cartel, hora y recuento",()=>{
 const row=structuredClone(event);
 assert.equal(apply([row],now),1);
 assert.deepEqual(row,{...event,plaza:"Plaza de Toros Portátil de la Feria",
   fieldSources:{...event.fieldSources,plaza:"https://www.altoromexico.com/index.php?acc=noticiad&id=53282"}});
 assert.equal(apply([row],now),0);
});
test("no sobrescribe recinto, no elige duplicados y no toca otro cartel o sesión",()=>{
 for(const patch of [{plaza:"Otro recinto"},{fieldSources:{plaza:"otra fuente"}},{sourceLocalTime:"17:00"},
   {participants:["Otro cartel"]},{sourceLocalDate:"2027-01-10"},{id:"otra-ficha"}]){
  const row={...event,...patch};
  assert.equal(apply([row],now),0);
  assert.deepEqual(row,{...event,...patch});
 }
 assert.equal(apply([structuredClone(event),structuredClone(event)],now),0);
 assert.equal(apply([structuredClone(event)],"2027-01-10"),0);
});
