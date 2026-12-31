import assert from "node:assert/strict";
import test from "node:test";
import { restoreVerifiedJanuaryAliasCards } from "../scrapers/enero-fichas-alias-2027.mjs";

const zone = "America/Merida";
const context = {[zone]:"2026-12-31"};
const source = "https://suertematadortoros.com/blog/2026/12/29/presentan-cuatro-carteles-internacionales-para-la-feria-de-valladolid-2027/";
const venue = "Plaza de Toros La Esperanza";
const rows = [{"id":"altoromexico-dd7ff03a362860","date":"2027-01-24","sourceLocalDate":"2027-01-24","sourceLocalTime":"17:00","type":"Rejones","participants":["Rafael Ayala","André Gonçalves"],"breeding":"José Garfias"},{"id":"altoromexico-5cc18747e2c93d","date":"2027-01-31","sourceLocalDate":"2027-01-31","sourceLocalTime":"17:00","type":"Corrida de toros","participants":["Antonio Ferrera","Ernesto Javier Calita"],"breeding":"Rancho Seco"},{"id":"altoromexico-1b9a3b174b1f5c","date":"2027-02-02","sourceLocalDate":"2027-02-02","sourceLocalTime":"17:30","type":"Festejo mixto","participants":["Christian Ortega","Mauro Lizardo","Ernesto Javier Calita","Julio Ventura Venturita"],"breeding":"Medina Ibarra"}].map(row => ({...row, sourceTimeZone:zone, country:"México",
  location:"Valladolid (Yucatán) México", contentType:"festejo", status:"confirmed",
  time:null, deferred:false, cattleCount:4, fieldSources:{localTime:"Al Toro México"}}));

test("Valladolid: conserva horarios, carteles y ganaderías; solo añade el recinto", () => {
  const unrelated = {...rows[0], id:"fixture-16", date:"2027-01-16", sourceLocalDate:"2027-01-16"};
  const events = [...structuredClone(rows), unrelated];
  assert.equal(restoreVerifiedJanuaryAliasCards(events,context),3);
  assert.deepEqual(events,[...rows.map(r=>({...r,plaza:venue,fieldSources:{...r.fieldSources,plaza:source}})),unrelated]);
  assert.equal(restoreVerifiedJanuaryAliasCards(events,context),0);
});

test("Valladolid: respeta cambios de cartel, hora, recinto e identidad", () => {
  for (const row of rows) {
    for (const patch of [{sourceLocalTime:"16:30"},{status:"postponed"},{breeding:"Otro hierro"},
      {cattleCount:6},{participants:["Otro cartel"]},{plaza:"Otro recinto"},{id:"otro"}]) {
      const candidate = {...row,...patch};
      const input = [structuredClone(candidate)];
      assert.equal(restoreVerifiedJanuaryAliasCards(input,context),0);
      assert.deepEqual(input,[candidate]);
    }
    const duplicate = [structuredClone(row),{...row,id:"duplicado"}];
    assert.equal(restoreVerifiedJanuaryAliasCards(duplicate,context),0);
    assert.equal(restoreVerifiedJanuaryAliasCards([structuredClone(row)],{[zone]:"2027-02-03"}),0);
  }
});
