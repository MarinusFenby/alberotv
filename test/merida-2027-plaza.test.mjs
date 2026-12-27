import test from "node:test";
import assert from "node:assert/strict";
import {fillMeridaNewYearVenue as apply} from "../scrapers/enero-carteles-2027.mjs";
const row={id:"altoromexico-6280f0be567990",date:"2027-01-01",sourceLocalDate:"2027-01-01",
 sourceLocalTime:"16:30",sourceTimeZone:"America/Merida",country:"México",location:"Mérida (Yucatán) México",
 type:"Rejones",contentType:"festejo",status:"confirmed",cattleCount:6,breeding:"José Barba",
 participants:["Emiliano Gamero","Cuauhtémoc Ayala","Guillermo Hermoso de Mendoza"],fieldSources:{localTime:"Al Toro México"}};
test("Mérida Año Nuevo: solo añade recinto y fuente a la ficha ya confirmada",()=>{
 const other={...row,id:"otra",date:"2026-12-13",sourceLocalDate:"2026-12-13"};
 const rows=structuredClone([row,other]);
 assert.equal(apply(rows,"2026-12-27"),1);
 assert.deepEqual(rows[1],other);
 assert.deepEqual(rows[0],{...row,plaza:"Plaza de Toros Monumental de Mérida",
  fieldSources:{...row.fieldSources,plaza:"https://www.altoromexico.com/?acc=noticiad&id=53274"}});
 assert.equal(apply(rows,"2026-12-27"),0);
});
test("no proyecta si hay otra plaza, fecha, cartel o doble identidad",()=>{
 for(const bad of [{plaza:"Otra plaza"},{venue:"Otra plaza"},{sourceLocalTime:"17:00"},{status:"postponed"},
  {deferred:true},{participants:["Otro"]},{fieldSources:{plaza:"Otra fuente"}}]){
  const r={...row,...bad}; const old=structuredClone(r);
  assert.equal(apply([r],"2026-12-27"),0); assert.deepEqual(r,old);
 }
 assert.equal(apply([row,{...row,id:"otro"}],"2026-12-27"),0);
 assert.equal(apply([row],"2027-01-02"),0);
});
