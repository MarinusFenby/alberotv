import assert from "node:assert/strict";
import test from "node:test";
import { projectBayonneAtlantique2027 as project } from "../scrapers/bayonne-atlantique-2027.mjs";

test("five individually dated Bayonne August events, including both pairs without exact time", () => {
  const rows = [];
  assert.equal(project(rows, "2026-12-18"), 5);
  assert.deepEqual(rows.map(row => [row.sourceLocalDate, row.type]), [
    ["2027-08-27", "Corrida de toros"],
    ["2027-08-28", "Novillada con picadores"], ["2027-08-28", "Corrida de toros"],
    ["2027-08-29", "Novillada sin picadores"], ["2027-08-29", "Corrida de toros"]
  ]);
  assert.equal(new Set(rows.map(row => row.id)).size, 5);
  assert.ok(rows.every(row => row.time === null && row.sourceLocalTime === null &&
    row.sourceTimeZone === "Europe/Paris" && !row.breeding &&
    row.cattleCount === (row.id === "bayonne-2027-08-29-corrida" ? 6 : undefined) &&
    row.participants.length === 0 && !row.televised && row.televisionUnconfirmed));
  assert.equal(project(rows, "2026-12-18"), 0);
});

test("existing corrida does not suppress novillada, other places and TV do not suppress Bayonne", () => {
  const rows = [
    {id: "real", sourceLocalDate: "2027-08-28", date: "2027-08-29",
      location: "Arènes de Lachepaillet", country: "France", type: "Corrida de toros", sourceLocalTime: "19:30"},
    {id: "other", date: "2027-08-27", location: "Dax", type: "Corrida de toros"},
    {id: "tv", date: "2027-08-29", contentType: "programa", location: "Bayonne", type: "Corrida de toros"},
    {id: "july", date: "2027-07-17", location: "Bayonne", type: "Corrida de rejones"}
  ];
  const before = structuredClone(rows);
  assert.equal(project(rows, "2026-12-18"), 4);
  assert.deepEqual(rows.slice(0, 4), before);
  assert.ok(!rows.some(row => row.id === "bayonne-2027-08-28-corrida"));
  assert.ok(rows.some(row => row.id === "bayonne-2027-08-28-novillada"));
  assert.ok(rows.some(row => row.id === "bayonne-2027-08-29-corrida"));
});

test("does not project expired dates or unaudited dates in July", () => {
  const rows = [];
  assert.equal(project(rows, "2027-08-29"), 2);
  assert.equal(project([], "2027-08-30"), 0);
  assert.equal(project([]), 0);
});

import { projectBayonneJuly2027 as july } from "../scrapers/bayonne-atlantique-2027.mjs";

test("July creates only the two confirmed corridas with unconfirmed details blank", () => {
  const rows = [];
  assert.equal(july(rows, "2026-12-19"), 2);
  assert.deepEqual(rows.map(r => r.id), ["bayonne-2027-07-17-corrida", "bayonne-2027-07-18-corrida"]);
  assert.ok(rows.every(r => r.sourceLocalDate === r.date && r.sourceTimeZone === "Europe/Paris" &&
    r.time === null && r.sourceLocalTime === null && !r.breeding && !r.cattleCount &&
    r.participants.length === 0 && !r.televised && r.televisionUnconfirmed && r.status === "confirmed"));
  assert.equal(july(rows, "2026-12-19"), 0);
  assert.equal(july([], "2027-07-19"), 0);
});

test("July respects a more specific existing corrida in Bayonne, not TV or another city", () => {
  const rows = [
    {id:"specified", sourceLocalDate:"2027-07-17", location:"Baiona", country:"France", type:"Corrida de rejones", time:"18:30"},
    {id:"tv", date:"2027-07-18", location:"Bayonne", type:"Corrida de toros", contentType:"programa"},
    {id:"other", date:"2027-07-18", location:"Dax", country:"France", type:"Corrida de toros"}
  ];
  const protectedRows = structuredClone(rows);
  assert.equal(july(rows, "2026-12-19"), 1);
  assert.deepEqual(rows.slice(0, 3), protectedRows);
  assert.equal(rows.at(-1).id, "bayonne-2027-07-18-corrida");
});


test("fills only the closing count, not the morning slot, time, herd or result", () => {
  const rows = [];
  project(rows, "2026-12-26");
  const closing = rows.find(row => row.id === "bayonne-2027-08-29-corrida");
  delete closing.cattleCount;
  delete closing.fieldSources.cattleCount;
  const before = structuredClone(rows);
  assert.equal(project(rows, "2026-12-26"), 0);
  before.at(-1).cattleCount = 6;
  before.at(-1).fieldSources.cattleCount = "https://torofiesta.com/49495-bayonne-111/";
  assert.deepEqual(rows, before);
  assert.equal(project(rows, "2027-08-29"), 0);
  assert.deepEqual(rows, before);
});

test("does not override a disputed or already reported count", () => {
  const rows = [];
  project(rows, "2026-12-26");
  for (const patch of [{cattleCount:5}, {status:"cancelled"}, {deferred:true}, {plaza:"Otra plaza"},
    {fieldSources:{cattleCount:"Otra fuente"}}]) {
    const row = {...rows.at(-1), cattleCount:undefined, fieldSources:{}, ...patch};
    const copy = [...structuredClone(rows.slice(0,-1)),row];
    const before = structuredClone(copy);
    project(copy, "2026-12-26");
    assert.deepEqual(copy, before);
  }
  const closing = {...rows.at(-1), cattleCount:undefined, fieldSources:{}};
  const competing = {...closing,id:"otro-id"};
  const copy = [...rows.slice(0,-1),closing,competing];
  const before = structuredClone(copy);
  project(copy,"2026-12-26");
  assert.deepEqual(copy,before);
});
