import assert from "node:assert/strict";
import test from "node:test";
import { restoreVerifiedJanuaryAliasCards } from "../scrapers/enero-fichas-alias-2027.mjs";

const date = "2027-01-17";
const zone = "America/Mexico_City";
const context = {[zone]:"2026-12-30"};
const row = {id:"altoromexico-d81c1302f3b8c2", date, time:null, sourceLocalDate:date, sourceLocalTime:"17:00",
  sourceTimeZone:zone, country:"México", location:"Rincón de Romos (Aguascalientes) México",
  contentType:"festejo", type:"Corrida de toros", status:"confirmed", deferred:false,
  participants:["Fermín Espinosa Armillita IV","Diego Sánchez","Leo Valadez"],
  breeding:"De Guadiana", cattleCount:6, fieldSources:{type:"Al Toro México"}};
const venue = "Lienzo Charro de Rincón de Romos";
const source = "https://suertematadortoros.com/wp-content/uploads/2026/12/cartelrincon.jpeg";

test("Rincón de Romos: añade solo el recinto contrastado a la corrida", () => {
  const unrelated = {...row, id:"copa", sourceLocalDate:"2027-01-09", sourceLocalTime:"16:30"};
  const events = [structuredClone(row), unrelated];
  assert.equal(restoreVerifiedJanuaryAliasCards(events,context),1);
  assert.deepEqual(events[0],{...row,plaza:venue,fieldSources:{...row.fieldSources,plaza:source}});
  assert.equal(events[1],unrelated);
  assert.equal(restoreVerifiedJanuaryAliasCards(events,context),0);
});

test("Rincón de Romos: sin cambios ante conflicto, duplicado o fecha pasada", () => {
  for (const patch of [{sourceLocalTime:"16:00"},{status:"postponed"},{breeding:"La Punta"},{cattleCount:4},
    {cattleCount:null},{participants:["Otro cartel"]},{venue:"Otro recinto"},{plaza:"Otro recinto"},{id:"desconocido"}]) {
    const candidate = {...row,...patch};
    const input = [structuredClone(candidate)];
    assert.equal(restoreVerifiedJanuaryAliasCards(input,context),0);
    assert.deepEqual(input,[candidate]);
  }
  assert.equal(restoreVerifiedJanuaryAliasCards([structuredClone(row),{...row,id:"duplicado"}],context),0);
  assert.equal(restoreVerifiedJanuaryAliasCards([structuredClone(row)],{[zone]:"2027-01-18"}),0);
});
