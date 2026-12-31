import test from "node:test";
import assert from "node:assert/strict";
import {fillConfirmedJanuaryVenues} from "../scrapers/enero-carteles-2027.mjs";
const exact=(id,date,sourceLocalTime,type,breeding,participants)=>({
  id,date,sourceLocalDate:date,sourceLocalTime,type,breeding,participants,
  sourceTimeZone:"America/Monterrey",location:"Monterrey (Nuevo León) México",country:"México",
  cattleCount:8,contentType:"festejo",status:"confirmed",fieldSources:{type:"Al Toro México"}
});
const jan=exact("altoromexico-79c75c86b70ad0","2027-01-29","20:30","Corrida de toros","Los Encinos",
  ["Emilio de Justo","Diego Silveti","Juan Ortega","Isaac Fonseca"]);
const feb=exact("altoromexico-95b6d93175722d","2027-02-28","16:30","Festejo mixto","Tequisquiapan, Caparica",
  ["Daniel Luque","Luis David","Diego San Román","Olga Casado"]);
const today="2026-12-31";
test("Monterrey: solo completa la plaza de los dos carteles anunciados",()=>{
 const rows=structuredClone([jan,feb]);
 assert.equal(fillConfirmedJanuaryVenues(rows,today),2);
 for(const [i,row] of rows.entries()){
  const {plaza,fieldSources,...other}=row;
  assert.equal(plaza,"Plaza Monumental Lorenzo Garza");
  assert.match(fieldSources.plaza,/suertematadortoros/);
  assert.deepEqual({...other,fieldSources:{type:fieldSources.type}},[jan,feb][i]);
 }
 assert.equal(fillConfirmedJanuaryVenues(rows,today),0);
});
test("Monterrey: no altera plazas ajenas, candidatos duplicados ni otro cartel",()=>{
 for(const diff of [{plaza:"Otra plaza"},{venue:"Otra plaza"},{venueName:"Otra plaza"},
   {status:"cancelled"},{deferred:true},{id:"otro"},{type:"Corrida de toros"},{sourceLocalTime:"20:00"},
   {breeding:"Otra ganadería"},{cattleCount:6}]){
  const rows=[{...feb,...diff}];
  assert.equal(fillConfirmedJanuaryVenues(rows,today),0);
  assert.deepEqual(rows,[{...feb,...diff}]);
 }
 assert.equal(fillConfirmedJanuaryVenues([jan,jan],today),0);
 assert.equal(fillConfirmedJanuaryVenues([jan],"2027-02-01"),0);
});
