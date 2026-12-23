import { test } from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedGranaYOro, projectVerifiedGranaYOroSalamanca } from "../scrapers/merge.mjs";

test("La 7 CyL: dos pases oficiales, distintos de Salamanca e idempotentes", () => {
  const rows = [];
  assert.equal(projectVerifiedGranaYOroSalamanca(rows, "2026-12-15"), 5);
  const salamanca = structuredClone(rows);
  assert.equal(projectVerifiedGranaYOro(rows, "2026-12-15"), 2);
  assert.deepEqual(rows.slice(0, salamanca.length), salamanca);
  assert.deepEqual(rows.slice(salamanca.length).map(r => [r.sourceLocalDate, r.sourceLocalTime, r.sourceLocalEndTime]), [
    ["2026-12-18","10:55","11:55"], ["2026-12-19","12:45","13:44"]
  ]);
  assert.ok(rows.slice(salamanca.length).every(r => r.channel === "La 7 CyL" && r.sourceTimeZone === "Europe/Madrid" &&
    r.eventUrl.endsWith("/la7/la7") && r.status === "confirmed"));
  assert.equal(projectVerifiedGranaYOro(rows, "2026-12-15"), 0);
  assert.equal(projectVerifiedGranaYOro([], "2026-12-20"), 0);
});

test("Una fila equivalente de La 7 no se duplica ni se pisa si hay conflicto", () => {
  const existing = { id: "existing", channel: "CyLTV 7", title: "Grana y Oro", contentType: "programa",
    date: "2026-12-18", time: "10:55", status: "confirmed", sourceLocalEndTime: "11:50" };
  const rows = [structuredClone(existing)];
  assert.equal(projectVerifiedGranaYOro(rows, "2026-12-15"), 1);
  assert.deepEqual(rows[0], existing);
});
