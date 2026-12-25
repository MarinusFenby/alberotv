import test from "node:test";
import assert from "node:assert/strict";
import {applyVerifiedMixedJanuary as apply} from "../scrapers/mixtos-mx-202701.mjs";

const base = {country:"México", sourceTimeZone:"America/Mexico_City", sourceLocalTime:"16:30",
  status:"confirmed", deferred:false, type:"Corrida de toros", contentType:"festejo",
  cattleCount:6, fieldSources:{type:"Al Toro México", localTime:"Al Toro México"}};
const arandas = {...base, id:"altoromexico-2ae0d7d28fdb26", date:"2027-01-09", sourceLocalDate:"2027-01-09",
  location:"Arandas (Jalisco) México", plaza:"Plaza de Toros Portátil de la Feria", breeding:"Marrón, Cerro Viejo",
  participants:["Pablo Hermoso de Mendoza", "Alfredo Ríos El Conde", "Xavier Ocampo",
    "Óscar Rodríguez El Sevillano", "Antonio García El Chihuahua", "Manuel Quijas"]};
const juchipila = {...base, id:"altoromexico-4f8efd75773cf0", date:"2027-01-24", sourceLocalDate:"2027-01-24",
  location:"Juchipila (Zacatecas) México", breeding:"Vista Hermosa, Claudio Huerta",
  participants:["Emiliano Gamero", "Diego Silveti", "Julián Garibay"]};
const date = "2026-12-25";

test("edits only type and its source; retains venue, times, six cattle and both lineups", () => {
  const rows = structuredClone([arandas, juchipila]);
  assert.equal(apply(rows, date), 2);
  assert.deepEqual(rows.map(row => row.type), ["Corrida mixta", "Corrida mixta"]);
  assert.deepEqual(rows.map(row => row.fieldSources.type), [
    "https://toroestoro.com/pablo-hermoso-de-mendoza-encabeza-el-cartel-de-arandas/",
    "https://altoromexico.com/?acc=noticiad&id=53333"]);
  assert.deepEqual(rows.map(row => ({...row, type:base.type, fieldSources:{...row.fieldSources,type:base.fieldSources.type}})), [arandas,juchipila]);
  const once = structuredClone(rows);
  assert.equal(apply(rows, date), 0);
  assert.deepEqual(rows, once);
});

test("does not override changed cartels, postponements, competing identities or past events", () => {
  for (const patch of [{cattleCount:7}, {sourceLocalTime:"17:00"}, {deferred:true}, {status:"cancelled"},
    {type:"Festival"}, {breeding:"Otra"}, {participants:["Pablo Hermoso de Mendoza"]},
    {id:"unknown"}, {country:"España"}]) {
    const rows = [{...arandas,...patch}];
    assert.equal(apply(rows, date), 0);
  }
  assert.equal(apply([{...arandas},{...arandas,id:"different"}],date), 0);
  assert.equal(apply([{...arandas}],"2027-01-10"),0);
});
