import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fillMoroleonVenues as apply} from '../scrapers/enero-carteles-2027.mjs';
const source="https://altoromexico.com/index.php?acc=noticiad&id=53340";
const day="2026-12-27";
const rows=[
 ["altoromexico-d3c6a2f40d4914","2027-01-14","Enrique Fraga",6,["Leo Valadez","Jesús Enrique Colombo","Francisco Martínez"]],
 ["altoromexico-5a95aae4dc6ed5","2027-01-15","Tequisquiapan",6,["Emilio de Justo","Jorge Sotelo","Arturo Gilio"]],
 ["altoromexico-ed884327f6ce31","2027-01-16","Fernando de la Mora",8,["Antonio Ferrera","Diego Silveti","David de Miranda","Diego San Román"]],
].map(([id,date,breeding,cattleCount,participants])=>({id,date,breeding,cattleCount,participants,
 sourceLocalDate:date,sourceLocalTime:"16:30",sourceTimeZone:"America/Mexico_City",location:"Moroleón (Guanajuato) México",
 country:"México",type:"Corrida de toros",contentType:"festejo",status:"confirmed",fieldSources:{localTime:"Al Toro México"}}));
test("Moroleón: tres plazas y procedencia sin modificar carteles, horarios ni ganado",()=>{
 const copy=structuredClone(rows); assert.equal(apply(copy,day),3);
 assert.deepEqual(copy,rows.map(r=>({...r,plaza:"Plaza de Toros Alma Barragán",fieldSources:{...r.fieldSources,plaza:source}})));
 assert.equal(apply(copy,day),0);
});
test("Moroleón: no escribe sobre otra ficha, otra fuente, un lugar nuevo o dato editorial en conflicto",()=>{
 for(const delta of [{id:"moroleon-manual"},{plaza:"Otra plaza"},{venue:"Otra plaza"},{breeding:"Otro"},
  {sourceLocalTime:"17:00"},{cattleCount:4},{participants:["Otro"]},{status:"postponed"},{deferred:true},
  {sourceTimeZone:"America/Merida"},{fieldSources:{plaza:"Otra fuente"}}]){
  const row={...structuredClone(rows[0]),...delta}, before=structuredClone(row);
  assert.equal(apply([row],day),0);assert.deepEqual(row,before);
 }
 assert.equal(apply([structuredClone(rows[0]),{...structuredClone(rows[0]),id:"moroleon-manual",sourceLocalTime:null}],day),0);
 assert.equal(apply(structuredClone(rows),"2027-01-17"),0);
});
