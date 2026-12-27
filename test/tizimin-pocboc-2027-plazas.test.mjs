import test from "node:test";
import assert from "node:assert/strict";
import {fillTiziminPocbocVenues as apply} from "../scrapers/enero-carteles-2027.mjs";

const base = {country:"México", contentType:"festejo", status:"confirmed", cattleCount:4,
  sourceTimeZone:"America/Merida", fieldSources:{localTime:"Al Toro México"}, sourceLocalTime:"16:00",
  id:"altoromexico-1be6d32444219a", date:"2027-01-03", sourceLocalDate:"2027-01-03",
  location:"Tizimín (Yucatán) México", type:"Festejo mixto", breeding:"La Estancia",
  participants:["Pablo Hermoso de Mendoza","Leo Valadez"]};
const second = {...base,id:"altoromexico-16a406962c5f70",date:"2027-01-17",sourceLocalDate:"2027-01-17",
  breeding:"San Martín de Porres",
  participants:["Hernán Ondarza","Uriel Moreno El Zapata","Paco Rocha","Antonio García El Chihuahua"]};
const poc = {...base,id:"altoromexico-1a8ba7a4ecb976",date:"2027-01-05",sourceLocalDate:"2027-01-05",
  sourceLocalTime:"16:30",location:"Pocboc (Campeche) México",type:"Corrida de toros",
  breeding:"Quiriceo",participants:["Israel Téllez","Juan Pedro Herrera"]};
const poc6 = {...poc,id:"altoromexico-3746c32345d2d7",date:"2027-01-06",sourceLocalDate:"2027-01-06",
  sourceLocalTime:"18:00",participants:["André Lagravere El Galo","Lalo de María"]};

test("Tizimín y Pocboc: solo plaza y procedencia, sin fusionar fechas", () => {
  const before = [base,second,poc,poc6];
  const rows = structuredClone(before);
  assert.equal(apply(rows,"2026-12-27"),3);
  assert.deepEqual(rows,before.map((r,i) => i>2 ? r : {...r,
    plaza:i===2 ? "Plaza de toros artesanal de Pocboc" : "Plaza de toros artesanal de Tizimín",
    fieldSources:{...r.fieldSources,plaza:i===2
      ? "https://www.peninsulataurina.com/2026/10/pocboc-suma-otra-corrida-sus-fiestas.html"
      : "https://www.peninsulataurina.com/2026/11/conozca-los-carteles-de-la-feria-de.html"}}));
  assert.equal(apply(rows,"2026-12-27"),0);
});

test("No modifica otras identidades, carteles o recintos ni reconstruye fechas pasadas", () => {
  for (const bad of [{id:"otro"},{plaza:"Otra plaza"},{venue:"Otra plaza"},{sourceLocalTime:"17:00"},
    {status:"postponed"},{deferred:true},{participants:["Otro"]},{cattleCount:5},
    {breeding:"Otra"},{sourceTimeZone:"Europe/Madrid"},{fieldSources:{plaza:"Otra fuente"}}]) {
    const row = {...structuredClone(base),...bad}, before = structuredClone(row);
    assert.equal(apply([row],"2026-12-27"),0);
    assert.deepEqual(row,before);
  }
  const duplicated = [structuredClone(base),{...structuredClone(base),id:"otro",sourceLocalTime:null}];
  const prior = structuredClone(duplicated);
  assert.equal(apply(duplicated,"2026-12-27"),0);
  assert.deepEqual(duplicated,prior);
  assert.equal(apply([structuredClone(base)],"2027-01-04"),0);
});
