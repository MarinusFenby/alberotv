import test from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedChotaRejones } from "../scrapers/merge.mjs";

test("Chota conserva fecha de plaza, zona, cinco ejemplares y ganadería peruana", () => {
  const rows = [];
  assert.equal(projectVerifiedChotaRejones(rows, "2026-12-07"), 1);
  const [r] = rows;
  assert.deepEqual([r.id, r.sourceLocalDate, r.sourceLocalTime, r.sourceTimeZone, r.time],
    ["chota-2026-12-08-arte-del-rejoneo", "2026-12-08", "15:00", "America/Lima", "21:00"]);
  assert.deepEqual([r.contentType, r.type, r.breeding, r.cattleCount, r.plaza],
    ["festejo", "Rejones", "El Pilar de Achacota", 5, "Monumental El Vizcaíno"]);
  assert.deepEqual(r.participants, ["Ferrer Martín", "José Antonio Mancebo", "Ferrer Martín Junior", "Jorge Andreé"]);
  assert.equal(r.televised, false);
  assert.equal(r.televisionUnconfirmed, true);
  assert.equal(r.status, "confirmed");
  assert.equal(projectVerifiedChotaRejones(rows, "2026-12-08"), 0);
});
test("no duplica otra ficha de Chota, revive fichas aplazadas ni reproyecta el pasado", () => {
  const rows = [{ location: "Chota (Cajamarca)", sourceLocalDate: "2026-12-08", status: "postponed" }];
  assert.equal(projectVerifiedChotaRejones(rows, "2026-12-07"), 0);
  assert.equal(rows.length, 1);
  assert.equal(projectVerifiedChotaRejones([], "2026-12-09"), 0);
});
