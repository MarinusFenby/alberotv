import test from "node:test";
import assert from "node:assert/strict";
import {preserveVerifiedApizacoVenue as apply} from "../scrapers/mixtos-mx-202612.mjs";
const base = { status: "confirmed", contentType: "festejo", location: "Apizaco (Tlaxcala) México",
  sourceLocalTime: "17:00", sourceTimeZone: "America/Mexico_City", cattleCount: 6,
  fieldSources: {cattleCount:"otra fuente"} };
const christmas = {...base, id:"altoromexico-78ec1593217552", date:"2026-12-25",
  type:"Corrida de toros", breeding:"La Estancia", participants:["Uriel Moreno El Zapata","Daniel Luque","Diego San Román"]};
const newYear = {...base, id:"altoromexico-8f69c5c39f4501", date:"2027-01-01",
  type:"Novillada", breeding:"García Méndez", participants:["Andrés García","Olga Casado","Juan Pablo Ibarra"]};
test("completa solo el recinto confirmado para la corrida y la novillada exactas",()=>{
  const cards=structuredClone([christmas,newYear]);
  assert.equal(apply(cards,"2026-12-22"),2);
  for(const [i,{plaza,fieldSources,...rest}] of cards.entries()){
    assert.equal(plaza,"Plaza de Toros Monumental Rodolfo Rodríguez El Pana");
    assert.ok(fieldSources.plaza.endsWith("id=53253"));
    assert.equal(fieldSources.cattleCount,"otra fuente");
    const {fieldSources: untouched,...original}=[christmas,newYear][i];
    assert.deepEqual(rest,original);
  }
  assert.equal(apply(cards,"2026-12-22"),0);
});
test("no cambia fichas incompatibles, canceladas, ambiguas, históricas o con recinto existente",()=>{
  for(const variant of [
    {status:"cancelled"}, {sourceLocalTime:"18:00"}, {cattleCount:8}, {id:"desconocido"}, {plaza:"Otro recinto"},
    {fieldSources:{plaza:"fuente pendiente"}}, {breeding:"Otra"}, {type:"Novillada"}, {deferred:true}
  ]) {
    const r=[{...christmas,...variant}];
    const before=structuredClone(r);
    assert.equal(apply(r,"2026-12-22"),0); assert.deepEqual(r,before);
  }
  assert.equal(apply([structuredClone(christmas)],"2026-12-26"),0);
  assert.equal(apply([structuredClone(christmas),{...christmas,id:"duplicado"}],"2026-12-22"),0);
});
