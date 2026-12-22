import test from "node:test";
import assert from "node:assert/strict";
import {preserveVerifiedChristmasMexico as apply} from "../scrapers/mixtos-mx-202612.mjs";
const base={date:"2026-12-25",sourceLocalDate:"2026-12-25",sourceLocalTime:"16:30",
 sourceTimeZone:"America/Mexico_City",status:"confirmed",contentType:"festejo",
 type:"Corrida de toros"};
const rows=[
 {...base,id:"altoromexico-261988804d07ac",location:"Espita (Yucatán) México",sourceTimeZone:"America/Merida",
  breeding:"José Garfias",participants:["Antonio García El Chihuahua","Jussef Hernández Medina","Erik Argáez"]},
 {...base,id:"altoromexico-75cf90862035d9",location:"Jalpa (Zacatecas) México",type:"Corrida mixta",
  breeding:"Monte Caldera",participants:["Emiliano Gamero","Leo Valadez","Miriam Cabas"]},
 {...base,id:"altoromexico-cf851edb24737e",location:"Uriangato (Guanajuato) México",breeding:"San Miguel de Mimiahuapam",
  participants:["Guillermo Hermoso de Mendoza","Luis David Adame","Isaac Fonseca"]},
];
test("aplica datos acreditados a tres carteles sin inventar recuentos",()=>{
 const edited=structuredClone(rows);
 assert.equal(apply(edited,"2026-12-21"),3);
 assert.deepEqual(edited.map(e=>[e.type,e.plaza,e.cattleCount]),[
  ["Festejo mixto","Plaza de toros de tablado",undefined],
  ["Corrida mixta","Plaza de Toros José Rodríguez Elías",6],
  ["Corrida mixta","Plaza de Toros San Miguel",undefined],
 ]);
 edited.forEach(({type,plaza,cattleCount,fieldSources,...rest},i)=>{
  const {type:originalType,...original}=rows[i];
  assert.deepEqual(rest,original);
  assert.ok(fieldSources.plaza.startsWith("https://"));
 });
 assert.equal(apply(edited,"2026-12-21"),0);
});
test("preserva una ficha duplicada, cancelada, cambiada o anterior al día",()=>{
 for (const variant of [{status:"cancelled"},{sourceLocalTime:"17:00"},{breeding:"Otra"},
     {participants:["Otro"]},{id:"unknown"},{type:"Novillada"},{deferred:true}]) {
  const copy=[{...rows[0],...variant}];const before=structuredClone(copy);
  assert.equal(apply(copy,"2026-12-21"),0); assert.deepEqual(copy,before);
 }
 assert.equal(apply(structuredClone(rows),"2026-12-26"),0);
 assert.equal(apply([rows[0],{...rows[0],id:"otro"}],"2026-12-21"),0);
});
test("no sobrescribe recinto ni recuento declarados",()=>{
 const row={...rows[1],plaza:"Otro recinto",cattleCount:4,fieldSources:{cattleCount:"Fuente vigente"}};
 assert.equal(apply([row],"2026-12-21"),0);
 assert.deepEqual([row.plaza,row.cattleCount],["Otro recinto",4]);
});
