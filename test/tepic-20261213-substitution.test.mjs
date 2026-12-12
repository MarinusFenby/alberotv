import test from "node:test";
import assert from "node:assert/strict";
import { preserveVerifiedTepicSubstitution as apply } from "../scrapers/merge.mjs";
const date = "2026-12-13";
const row = { id: "altoromexico-654f5c3d0be022", date, sourceLocalDate: date, sourceLocalTime: "16:30",
  sourceTimeZone: "America/Mazatlan", contentType: "festejo", type: "Novillada", status: "confirmed",
  location: "Tepic (Nayarit) México", cattleCount: 4, breeding: "Santa Lucía", sources: ["Al Toro México"],
  fieldSources: { localTime: "Al Toro México" }, participants: ["Alejandro Fernández", "Joaquín Cárdenas", "Isaías López", "Ulises Sánchez"] };
const canada = { id: "altoromexico-aef61225d94174", date: "2026-12-12", participants: ["Paco de la Peña"] };
test("Tepic reemplaza solo el segundo puesto, conserva cuatro y no toca Cañada", () => {
  const events = [row, canada];
  assert.equal(apply(events, date), true);
  const source = "https://www.altoromexico.com/index.php?acc=noticiad&id=53288";
  assert.deepEqual(events, [{ ...row, plaza: "Plaza de Toros Don Antonio",
    participants: ["Alejandro Fernández", "Paco de la Peña", "Isaías López", "Ulises Sánchez"],
    fieldSources: { ...row.fieldSources, participants: source, plaza: source } }, canada]);
  assert.equal(apply(events, date), false);
});
test("Tepic no pisa cambios incompatibles, duplicados, fechas pasadas ni la cita de Cañada", () => {
  for (const change of [{ id: "otra" }, { status: "cancelled" }, { cattleCount: 5 }, { plaza: "Otra plaza" },
    { participants: row.participants.with(1, "Otro") }, { sourceLocalTime: "16:00" }]) {
    const original = { ...row, ...change }, events = [original, canada];
    assert.equal(apply(events, date), false);
    assert.deepEqual(events, [original, canada]);
  }
  assert.equal(apply([row, { ...row, id: "duplicado" }], date), false);
  assert.equal(apply([row], "2026-12-14"), false);
});
