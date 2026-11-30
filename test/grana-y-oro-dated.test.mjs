import assert from "node:assert/strict";
import test from "node:test";
import { projectVerifiedGranaYOro } from "../scrapers/merge.mjs";

test("CyLTV incluye los cinco pases fechados independientes con sus finales", () => {
  const rows = [];
  assert.equal(projectVerifiedGranaYOro(rows, "2026-11-30"), 5);
  assert.deepEqual(rows.map(row => [row.date, row.channel, row.time, row.sourceLocalEndTime]), [
    ["2026-12-04", "La 7 CyL", "10:55", "11:55"],
    ["2026-12-05", "La 7 CyL", "12:45", "13:44"],
    ["2026-12-05", "La 8 CyL", "15:25", "16:30"],
    ["2026-12-06", "La 8 CyL", "00:05", "01:10"],
    ["2026-12-06", "La 8 CyL", "21:25", "22:30"],
  ]);
  assert.equal(new Set(rows.map(row => row.id)).size, 5);
  assert.ok(rows.every(row => row.status === "confirmed" && row.televised && row.sourceTimeZone === "Europe/Madrid"));
  const first = structuredClone(rows);
  assert.equal(projectVerifiedGranaYOro(rows, "2026-11-30"), 0);
  assert.deepEqual(rows, first);
});

test("respeta un ID existente y no confunde La 7 CyL con La 7 Rioja", () => {
  const la7 = {id:"ya-publicado", contentType:"programa", title:"Grana y Oro", date:"2026-12-05",
    time:"12:45", channel:"La7", status:"confirmed"};
  const rioja = {...la7,id:"rioja",channel:"La 7 Rioja"};
  const rows = [la7,rioja];
  assert.equal(projectVerifiedGranaYOro(rows, "2026-12-05"), 3);
  assert.equal(rows[0].id, la7.id);
  assert.equal(rows[0].sourceLocalEndTime, "13:44");
  assert.equal(rows[1], rioja);
  assert.equal(rows[2].channel, "La 8 CyL");
});

test("no emite otro día ni reactiva una ficha cancelada o ambigua", () => {
  const la7 = {id:"ya-publicado", contentType:"programa", title:"Grana y Oro", date:"2026-12-05",
    time:"12:45", channel:"La 7 CyL", status:"cancelled"};
  const rows = [la7, {...la7,id:"duplicado"}];
  assert.equal(projectVerifiedGranaYOro(rows, "2026-12-05"), 3);
  assert.equal(rows[0], la7);
  assert.equal(rows[1].status, "cancelled");
  const later = [];
  assert.equal(projectVerifiedGranaYOro(later, "2026-12-07"), 0);
  assert.deepEqual(later, []);
});
