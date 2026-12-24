import assert from "node:assert/strict";
import test from "node:test";
import { projectMalaguetaDates2027 as project } from "../scrapers/malagueta-fechas-2027.mjs";

test("adds the eleven dated Malagueta events without invented fields", () => {
  const rows = [];
  assert.equal(project(rows, "2026-12-18"), 11);
  assert.equal(new Set(rows.map(row => row.id)).size, 11);
  assert.deepEqual(rows.map(row => row.date), [
    "2027-03-27", "2027-08-07", "2027-08-08", "2027-08-14", "2027-08-15",
    "2027-08-16", "2027-08-17", "2027-08-18", "2027-08-19", "2027-08-20", "2027-08-21"
  ]);
  assert.deepEqual(rows.slice(0, 5).map(row => row.type), [
    "Corrida de toros", "Recortes", "Novillada con picadores", "Corrida de toros", "Corrida de rejones"
  ]);
  assert.ok(rows.every(row => row.time === null && row.sourceLocalTime === null &&
    row.sourceTimeZone === "Europe/Madrid" && row.participants.length === 0 &&
    !row.cattleCount && !row.televised && row.televisionUnconfirmed));
  assert.deepEqual(rows.filter(row => row.breeding).map(row => [row.date, row.breeding]), [
    ["2027-03-27", "Jandilla"], ["2027-08-08", "Fermín Bohórquez"],
    ["2027-08-15", "Herederos de D. Ángel Sánchez Sánchez"]
  ]);
  assert.equal(project(rows, "2026-12-18"), 0);
});

test("never overwrites an existing source card or the February festival", () => {
  const actual = {id: "source-card", sourceLocalDate: "2027-03-27", location: "Málaga (Málaga) España",
    type: "Corrida de toros", participants: ["Public cartel"], sourceLocalTime: "17:00"};
  const festival = {id: "malagueta-2027-02-27-festival-ricardo-ortiz",
    sourceLocalDate: "2027-02-27", location: "Málaga (La Malagueta)"};
  const other = {id: "other", date: "2027-08-07", location: "Antequera (Málaga)", type: "Recortes"};
  const rows = [actual, festival, other], before = structuredClone(rows);
  assert.equal(project(rows, "2026-12-18"), 10);
  assert.deepEqual(rows.slice(0, 3), before);
  assert.ok(!rows.some(row => row.id === "malagueta-2027-03-27-corrida-picassiana"));
  assert.ok(rows.some(row => row.id === "malagueta-2027-08-07-recortes"));
});
test("does not add expired dates and does not confuse a TV programme with a card", () => {
  const rows = [{id: "tv", contentType: "programa", date: "2027-08-21", title: "Malagueta"}];
  assert.equal(project(rows, "2027-08-21"), 1);
  assert.equal(project([], "2027-08-22"), 0);
  assert.equal(project([]), 0);
});

test("fills only the three blank exact fixtures, retaining provenance and all other fields", () => {
  const fixtures = [];
  project(fixtures, "2026-12-24");
  const baseline = structuredClone(fixtures);
  for (const row of baseline) {
    row.breeding = "";
    delete row.fieldSources.breeding;
  }
  baseline.unshift({id: "malagueta-2027-02-27-festival-ricardo-ortiz", breeding: "El Freixo"});
  const before = structuredClone(baseline);
  assert.equal(project(baseline, "2026-12-24"), 0);
  assert.deepEqual(baseline.slice(1), fixtures);
  assert.deepEqual(baseline[0], before[0]);
  const after = structuredClone(baseline);
  assert.equal(project(baseline, "2026-12-24"), 0);
  assert.deepEqual(baseline, after);
});
test("does not overwrite a later source assignment or patch a mismatched exact ID", () => {
  const rows = [];
  project(rows, "2026-12-24");
  rows[0].breeding = "Later source entry";
  rows[2].plaza = "Other venue";
  rows[2].location = "Other locale";
  rows[2].country = "Francia";
  rows[2].breeding = "";
  rows[4].sourceLocalDate = "2027-08-16";
  rows[4].breeding = "";
  const before = structuredClone(rows);
  assert.equal(project(rows, "2026-12-24"), 0);
  assert.deepEqual(rows, before);
});
