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
    !row.breeding && !row.cattleCount && !row.televised && row.televisionUnconfirmed));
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
