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
    row.sourceTimeZone === "Europe/Paris" && !row.breeding && !row.cattleCount &&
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
