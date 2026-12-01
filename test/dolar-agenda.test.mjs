import assert from "node:assert/strict";
import test from "node:test";
import { projectVerifiedDolarCartel } from "../scrapers/merge.mjs";

test("Dólar: una novillada anunciada, seis erales, sin TV confirmada ni duplicado", () => {
  const rows = [{ date: "2026-12-05", contentType: "festejo", location: "Dólar", type: "Encierro" }];
  assert.equal(projectVerifiedDolarCartel(rows, "2026-12-01"), 1);
  const event = rows[1];
  assert.deepEqual([event.date, event.time, event.sourceLocalDate, event.sourceLocalTime, event.sourceTimeZone],
    ["2026-12-06", "12:00", "2026-12-06", "12:00", "Europe/Madrid"]);
  assert.deepEqual([event.type, event.breeding, event.cattleCount, event.status, event.plaza],
    ["Novillada sin picadores", "Espartaco", 6, "confirmed", "Plaza de Toros de Dólar"]);
  assert.deepEqual(event.participants, ["Pablo Hernández", "Adrián Gabella", "Israel Guirao"]);
  assert.equal(event.televised, false);
  assert.equal(event.televisionUnconfirmed, true);
  assert.equal(projectVerifiedDolarCartel(rows, "2026-12-06"), 0);
});
test("Dólar: respeta una ficha existente, incluso suspendida, y no genera otra tras la fecha", () => {
  const original = { id: "otro", date: "2026-12-06", contentType: "festejo", location: "Dolar", status: "suspended" };
  const rows = [original];
  assert.equal(projectVerifiedDolarCartel(rows, "2026-12-01"), 0);
  assert.deepEqual(rows, [original]);
  assert.equal(projectVerifiedDolarCartel([], "2026-12-07"), 0);
});
