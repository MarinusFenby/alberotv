import test from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedAntaIzcuchaca as add } from "../scrapers/merge.mjs";

test("Anta conserva el cartel, la hora peruana y seis reses anunciadas", () => {
  const rows = [];
  assert.equal(add(rows, "2026-12-13"), 1);
  const [r] = rows;
  assert.deepEqual([r.id, r.sourceLocalDate, r.sourceLocalTime, r.sourceTimeZone, r.time],
    ["anta-izcuchaca-2026-12-13-festejo", "2026-12-13", "14:00", "America/Lima", "20:00"]);
  assert.deepEqual([r.plaza, r.type, r.breeding, r.cattleCount],
    ["Plaza de Toros Anta", "Festejo mixto", "Las Gemelas de Anta", 6]);
  assert.deepEqual(r.participants, ["Alí Burguera", "Yubert Torres", "Diño Herrera"]);
  assert.equal(r.televised, false);
  assert.equal(r.image, null);
  assert.equal(r.sources.length, 2);
  assert.equal(r.fieldSources.type, "https://www.fronteradigital.com.ve/entrada/77854");
  assert.equal(add(rows, "2026-12-13"), 0);
});

test("Anta no duplica ni reactiva la ficha ni se confunde con Limatambo", () => {
  const existing = { location: "Izcuchaca, Cusco", date: "2026-12-13", status: "postponed" };
  assert.equal(add([existing], "2026-12-13"), 0);
  const other = { location: "Tomacaya (Limatambo, Cusco)", date: "2026-12-13",
    participants: ["Alí Burguera", "Yubert Torres", "Diño Herrera"] };
  const rows = [other];
  assert.equal(add(rows, "2026-12-13"), 1);
  assert.deepEqual(rows[0], other);
  assert.equal(add([], "2026-12-14"), 0);
});
