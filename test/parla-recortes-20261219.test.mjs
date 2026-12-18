import test from "node:test";
import assert from "node:assert/strict";
import { projectParlaRecortes as project } from "../scrapers/parla-recortes-20261219.mjs";

test("Parla adds one exhibition with its own lineup and one Torrenueva animal", () => {
  const events = [];
  assert.equal(project(events, "2026-12-18"), 1);
  const [row] = events;
  assert.equal(row.title, "Exhibición de recortadores");
  assert.equal(row.sourceLocalTime, "16:00");
  assert.equal(row.sourceTimeZone, "Europe/Madrid");
  assert.equal(row.breeding, "Torrenueva");
  assert.equal(row.cattleCount, 1);
  assert.equal(row.participants.length, 5);
  assert.ok(!/Andrés Santander|Arriazu|Valdelajara/.test(JSON.stringify(row)));
  assert.equal(row.televised, false);
  assert.equal(project(events, "2026-12-19"), 0);
  assert.equal(project([], "2026-12-20"), 0);
});

test("an independent same-day exhibition wins, but a different phase does not", () => {
  const rows = [{id: "vendor", type: "Exhibición de recortes", sourceLocalDate: "2026-12-19", location: "Parla (Madrid)"}];
  assert.equal(project(rows, "2026-12-19"), 0);
  assert.equal(project([{...rows[0], type: "Suelta"}], "2026-12-19"), 1);
});
