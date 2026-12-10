import assert from "node:assert/strict";
import test from "node:test";
import { projectVerifiedMacusaniThirdCard as add } from "../scrapers/merge.mjs";

test("Macusani: only the third day, source-local hour and six total without herd allocation", () => {
  const morning = { id: "first", date: "2026-12-10", location: "Macusani", breeding: "Campo Bravo" };
  const friday = { id: "second", date: "2026-12-11", location: "Macusani", breeding: "Sancho Dávila" };
  const rows = [morning, friday];
  assert.equal(add(rows, "2026-12-10"), 1);
  assert.deepEqual(rows.slice(0, 2), [morning, friday]);
  const x = rows[2];
  assert.deepEqual([x.date, x.sourceLocalDate, x.sourceLocalTime, x.sourceTimeZone, x.cattleCount, x.televisionUnconfirmed],
    ["2026-12-12", "2026-12-12", "13:00", "America/Lima", 6, true]);
  assert.match(x.fieldSources.localTime, /lavozdeltoro\.es/);
  assert.deepEqual(x.participants, ["Manolo Juárez «El Poeta»", "Angelino de Arriaga", "Román Martínez"]);
  assert.equal(x.breeding, "Perlas de Santa Rosa, La Inmaculada Macusani, Flor de Chapiña y Peña Hermosa");
  assert.equal(add(rows, "2026-12-10"), 0);
  assert.equal(add([{ date: "2026-12-12", location: "Allinccapac", status: "cancelled" }], "2026-12-10"), 0);
  assert.equal(add([], "2026-12-13"), 0);
});
