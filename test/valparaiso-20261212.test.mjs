import test from "node:test";
import assert from "node:assert/strict";
import { applyVerifiedValparaisoCartel as apply } from "../scrapers/valparaiso-20261212-override.mjs";
const row = {
  id: "mundotoro-bef7bb5dc3e472", date: "2026-12-12", sourceLocalDate: "2026-12-12",
  sourceLocalTime: "16:30", sourceTimeZone: "America/Mexico_City", location: "Valparaíso (Zacatecas) México",
  type: "Festejo mixto", contentType: "festejo", breeding: "Progreso San Mateo", cattleCount: null,
  participants: ["Hilda Tenorio", "Miriam Cabas"], fieldSources: { time: "existing" },
};
test("corrects both known IDs, preserving all other fields and unrelated cards", () => {
  for (const id of [row.id, "altoromexico-7c4ea8de176260"]) {
    const original = { ...row, id }, other = { ...row, id: "unrelated" }, events = [other, original];
    assert.equal(apply(events), "applied");
    assert.equal(events[0], other);
    const { participants, fieldSources, ...rest } = events[1];
    assert.deepEqual(rest, Object.fromEntries(Object.entries(original).filter(([k]) => !["participants", "fieldSources"].includes(k))));
    assert.deepEqual(participants, ["David Luna", "Hilda Tenorio", "Miriam Cabas"]);
    assert.equal(fieldSources.time, "existing");
    assert.match(fieldSources.participants, /festejos-guadalupanos-2026$/);
    const fixed = events[1];
    assert.equal(apply(events), "unchanged");
    assert.equal(events[1], fixed);
  }
});
test("does not override changed cartel, schedule, location or duplicate aliases", () => {
  for (const events of [[{ ...row, participants: ["Otra persona"] }], [{ ...row, sourceLocalTime: "17:00" }], [{ ...row, location: "Otro sitio" }], [row, { ...row, id: "altoromexico-7c4ea8de176260" }]]) {
    const original = structuredClone(events);
    assert.equal(apply(events), "needs_review");
    assert.deepEqual(events, original);
  }
});
