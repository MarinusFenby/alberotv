import test from "node:test";
import assert from "node:assert/strict";
import { preserveVerifiedApanDec20Details as apply } from "../scrapers/merge.mjs";

const date = "2026-12-20";
const base = { id: "mundotoro-d83d9eed2fc807", date, sourceLocalDate: date, sourceLocalTime: "15:00",
  sourceTimeZone: "America/Mexico_City", contentType: "festejo", type: "Corrida de toros", status: "confirmed",
  location: "Lázaro Cárdenas (Hidalgo) México", breeding: "Heriberto Rodríguez",
  participants: ["Manolo Juárez El Poeta", "Mario Palacios", "Manolo Castañeda", "Jesús Sosa"],
  fieldSources: { localTime: "Al Toro México" } };
const source = "https://torosyfaenas.com.mx/2026/12/10/empresa-forja-taurina-amplia-calendario/";

test("completa recinto y recuento en la ficha existente, sea cual sea su alias verificado", () => {
  const neighbor = { ...base, id: "otra", location: "Guadalajara (Jalisco) México" };
  for (const id of [base.id, "altoromexico-499b4e20424f77"]) {
    const rows = [{ ...base, id }, neighbor];
    assert.equal(apply(rows, "2026-12-13"), true);
    assert.deepEqual(rows, [{ ...base, id, cattleCount: 4, plaza: "Plaza Portátil Las Maravillas",
      fieldSources: { ...base.fieldSources, cattleCount: source, plaza: source } }, neighbor]);
    assert.equal(apply(rows, date), false);
  }
});

test("no sobreescribe datos incompatibles, no deduplica ni reincorpora históricos", () => {
  for (const delta of [
    { id: "ajeno" }, { status: "postponed" }, { plaza: "Otra Plaza" }, { venue: "Otra Plaza" },
    { cattleCount: 6 }, { sourceLocalTime: "15:30" }, { date: "2026-12-21" },
    { location: "Lázaro Cárdenas (Michoacán) México" }, { breeding: "Otra" }, { participants: base.participants.slice(1) }
  ]) {
    const input = { ...base, ...delta };
    const rows = [input];
    assert.equal(apply(rows, date), false);
    assert.deepEqual(rows, [input]);
  }
  assert.equal(apply([base, { ...base, id: "duplicado" }], date), false);
  assert.equal(apply([base], "2026-12-21"), false);
});
