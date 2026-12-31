import test from "node:test";
import assert from "node:assert/strict";
import {fillVerifiedFrenchSpringVenues} from "../scrapers/francia-primavera-fechas-2027.mjs";
const sample = (id,date,location,type,sourceLocalTime) => ({
  id,date,location,type,sourceLocalTime,sourceLocalDate:date,country:"Francia",
  sourceTimeZone:"Europe/Paris",contentType:"festejo",status:"confirmed",
  fieldSources:{type:"cartel"},participants:["Cartel conservado"],breeding:"Ganadería conservada"
});
const mug = 'Mugron "Arènes de Condrette" (Landes) Francia';
const crau = "Saint-Martin-de-Crau (Arènes Louis Thiers) Francia";
const rows = [
  sample("mugron-2027-03-29-sin-picadores","2027-03-29",mug,"Novillada sin picadores","11:00"),
  sample("mugron-2027-03-29-con-picadores","2027-03-29",mug,"Novillada con picadores","16:30"),
  sample("saint-martin-de-crau-2027-04-10-novillada","2027-04-10",crau,"Novillada con picadores","11:00"),
  sample("saint-martin-de-crau-2027-04-10-corrida","2027-04-10",crau,"Corrida de toros","16:30")
];
const today="2026-12-31";
test("rellena solamente plaza y procedencia para los cuatro ID exactos", () => {
  const aignan=sample("aignan-2027-03-28-corrida","2027-03-28","Aignan (Gers) Francia","Corrida de toros",null);
  const input=structuredClone([...rows,aignan]);
  assert.equal(fillVerifiedFrenchSpringVenues(input,today),4);
  for (let i=0;i<4;i++) {
    const {plaza,fieldSources,...unchanged}=input[i];
    assert.equal(plaza,i<2?"Arènes de Condrette":"Arènes municipales Louis Thiers");
    assert.match(fieldSources.plaza,/^https:\/\//);
    assert.deepEqual({...unchanged,fieldSources:{type:fieldSources.type}},rows[i]);
  }
  assert.deepEqual(input[4],aignan);
  assert.equal(fillVerifiedFrenchSpringVenues(input,today),0);
});
test("no sustituye recintos previos, no revive eventos ni modifica otras identidades", () => {
  for (const diff of [{plaza:"Otra plaza"},{venue:"Otra plaza"},{venueName:"Otra plaza"},
    {fieldSources:{plaza:"fuente anterior"}},{id:"otra-ficha"},{sourceLocalTime:null},
    {status:"cancelled"},{deferred:true},{country:"España"},{sourceLocalDate:"2027-03-30"}]) {
    const input=[{...rows[0],...diff}];
    assert.equal(fillVerifiedFrenchSpringVenues(input,today),0);
    assert.deepEqual(input,[{...rows[0],...diff}]);
  }
  assert.equal(fillVerifiedFrenchSpringVenues([rows[0],rows[0]],today),0);
  assert.equal(fillVerifiedFrenchSpringVenues([rows[0]],"2027-03-30"),0);
});
