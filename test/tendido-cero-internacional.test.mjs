import assert from "node:assert/strict";
import test from "node:test";
import { projectVerifiedTendidoCeroInternacional } from "../scrapers/merge.mjs";

test("distingue las dos señales comprobadas, sin alterar La 2 ni inventar Asia", () => {
  const domestic = { id: "rtve-la2-tendido-cero-2026-12-12-1325", name: "Tendido Cero", date: "2026-12-12", channel: "La 2", time: "13:25" };
  const rows = [structuredClone(domestic)];
  assert.equal(projectVerifiedTendidoCeroInternacional(rows, "2026-12-12"), 2);
  assert.deepEqual(rows[0], domestic);
  assert.deepEqual(rows.slice(1).map(e => [e.channel,e.contentType,e.sourceLocalDate,e.sourceLocalTime,e.sourceLocalEndTime,e.sourceTimeZone]), [
    ["TVE Internacional Europa", "programa", "2026-12-13", "01:40", "02:35", "Europe/Madrid"],
    ["TVE Internacional América", "programa", "2026-12-13", "07:35", "08:30", "Europe/Madrid"]
  ]);
  assert.equal(projectVerifiedTendidoCeroInternacional(rows, "2026-12-13"), 0);
  assert.equal(projectVerifiedTendidoCeroInternacional([], "2026-12-14"), 0);
});

test("no reemplaza una ficha preexistente del mismo programa y señal", () => {
  const existing = {id: "existente", date: "2026-12-13", channel: "TVE Internacional Europa", name: "Tendido Cero", time: "02:00", status: "cancelled"};
  const rows = [structuredClone(existing)];
  assert.equal(projectVerifiedTendidoCeroInternacional(rows, "2026-12-12"), 1);
  assert.deepEqual(rows[0], existing);
  assert.equal(rows[1].channel, "TVE Internacional América");
});
