import test from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedSanPabloTecalco as add } from "../scrapers/merge.mjs";

test("Tecalco: añade la novillada de cuatro sin asignar ganaderías", () => {
  const rows = [];
  assert.equal(add(rows, "2026-12-09"), 1);
  const [r] = rows;
  assert.deepEqual([r.id, r.sourceLocalDate, r.sourceLocalTime, r.sourceTimeZone, r.time],
    ["san-pablo-tecalco-2026-12-13-novillada", "2026-12-13", "16:00", "America/Mexico_City", "23:00"]);
  assert.deepEqual([r.contentType, r.category, r.type, r.title, r.breeding, r.cattleCount, r.plaza],
    ["festejo", "Novillada", "Novillada mixta", "Novillada mixta", "", 4, "Plaza de Toros Eduardo Liceaga"]);
  assert.deepEqual(r.participants, ["Antonio Peláez", "Alejandro Reyes", "Jesús Meléndez", "Daniel Nava «El Pintas»"]);
  assert.equal(r.televised, false);
  assert.equal(r.televisionUnconfirmed, true);
  assert.equal(r.status, "confirmed");
  assert.equal(add(rows, "2026-12-13"), 0);
});

test("no duplica ni reactiva una ficha exacta o equivalente", () => {
  const r = { location: "Plaza Eduardo Liceaga", sourceLocalDate: "2026-12-13", status: "postponed" };
  const rows = [r];
  assert.equal(add(rows, "2026-12-10"), 0);
  assert.deepEqual(rows, [r]);
  assert.equal(add([], "2026-12-14"), 0);
});

test("no confunde otros festejos con participantes comunes", () => {
  const r = { location: "Tlaxcala", date: "2026-12-18", participants: ["Daniel Nava", "Jesús Meléndez"] };
  const rows = [r];
  assert.equal(add(rows, "2026-12-10"), 1);
  assert.deepEqual(rows[0], r);
});

test("la corrección de modalidad es idempotente y no cambia cartel, hora ni cancelaciones", () => {
  const rows = [];
  assert.equal(add(rows, "2026-12-12"), 1);
  const [next] = rows;
  const old = { ...next, type: "Novillada" };
  delete old.category;
  const stale = [old];
  assert.equal(add(stale, "2026-12-12"), 0);
  assert.deepEqual(stale, [next]);
  const other = { ...old, status: "cancelled" };
  const cancelled = [other];
  assert.equal(add(cancelled, "2026-12-12"), 0);
  assert.deepEqual(cancelled, [other]);
});
