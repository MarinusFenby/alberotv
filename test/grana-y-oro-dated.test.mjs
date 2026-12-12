import assert from "node:assert/strict";
import test from "node:test";
import { projectVerifiedGranaYOro } from "../scrapers/merge.mjs";

test("pases fechados con sus finales, distingue La 7 Rioja y los canales CyLTV", () => {
  const rows = [];
  assert.equal(projectVerifiedGranaYOro(rows, "2026-11-30"), 13);
  assert.deepEqual(rows.map(row => [row.date, row.channel, row.time, row.sourceLocalEndTime]), [
    ["2026-12-04", "La 7 CyL", "10:55", "11:55"],
    ["2026-12-05", "La 7 CyL", "12:45", "13:44"],
    ["2026-12-05", "La 8 CyL", "15:25", "16:30"],
    ["2026-12-06", "La 8 CyL", "00:05", "01:10"],
    ["2026-12-06", "La 8 CyL", "21:25", "22:30"],
    ["2026-12-06", "La 7 Rioja", "21:30", "22:30"],
    ["2026-12-07", "La 8 CyL", "10:30", "11:20"],
    ["2026-12-11", "La 7 CyL", "10:56", "11:56"],
    ["2026-12-12", "La 7 CyL", "12:49", "13:44"],
    ["2026-12-12", "La 8 CyL", "15:25", "16:30"],
    ["2026-12-13", "La 8 CyL", "00:05", "01:10"],
    ["2026-12-13", "La 8 CyL", "21:25", "22:30"],
    ["2026-12-13", "La 7 Rioja", "21:30", "22:30"],
  ]);
  assert.equal(new Set(rows.map(row => row.id)).size, 13);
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
  assert.equal(projectVerifiedGranaYOro(rows, "2026-12-05"), 11);
  assert.equal(rows[0].id, la7.id);
  assert.equal(rows[0].sourceLocalEndTime, "13:44");
  assert.equal(rows[1], rioja);
  assert.equal(rows[2].channel, "La 8 CyL");
});

test("no emite otro día ni reactiva una ficha cancelada o ambigua", () => {
  const la7 = {id:"ya-publicado", contentType:"programa", title:"Grana y Oro", date:"2026-12-05",
    time:"12:45", channel:"La 7 CyL", status:"cancelled"};
  const rows = [la7, {...la7,id:"duplicado"}];
  assert.equal(projectVerifiedGranaYOro(rows, "2026-12-05"), 11);
  assert.equal(rows[0], la7);
  assert.equal(rows[1].status, "cancelled");
  const later = [];
  assert.equal(projectVerifiedGranaYOro(later, "2026-12-14"), 0);
  assert.deepEqual(later, []);
});

test("La 7 Rioja: conserva fichas previas y no duplica un horario discrepante", () => {
  const prior = {id:"ya-publicado-rioja", contentType:"programa", title:"Grana y Oro",
    date:"2026-12-06", time:"21:30", channel:"La 7 de La Rioja", status:"confirmed"};
  const rows = [prior];
  assert.equal(projectVerifiedGranaYOro(rows, "2026-12-06"), 9);
  assert.equal(rows[0].id, prior.id);
  assert.equal(rows[0].sourceLocalEndTime, "22:30");
  const conflict = {...prior, time:"21:00"};
  const conflicting = [conflict];
  assert.equal(projectVerifiedGranaYOro(conflicting, "2026-12-06"), 9);
  assert.equal(conflicting[0], conflict);
  assert.ok(conflicting.every(row => row.id !== "la7rioja-grana-y-oro-2026-12-06-2130"));
});


test("los seis pases del 11–13 no duplican filas ni inventan repeticiones", () => {
  const rows = [];
  assert.equal(projectVerifiedGranaYOro(rows, "2026-12-08"), 6);
  assert.deepEqual(rows.map(row => row.id), [
    "cyltv-la7-grana-y-oro-2026-12-11-1056",
    "cyltv-la7-grana-y-oro-2026-12-12-1249",
    "cyltv-la8-grana-y-oro-2026-12-12-1525",
    "cyltv-la8-grana-y-oro-2026-12-13-0005",
    "cyltv-la8-grana-y-oro-2026-12-13-2125",
    "la7rioja-grana-y-oro-2026-12-13-2130",
  ]);
  assert.equal(projectVerifiedGranaYOro(rows, "2026-12-08"), 0);
  assert.equal(rows[3].sourceLocalDate, "2026-12-13");
  const dubai = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Dubai", dateStyle: "short", timeStyle: "short",
  });
  assert.equal(dubai.format(new Date(rows[3].sourceLocalDate + "T00:05:00+01:00")), "2026-12-13 03:05");
  assert.equal(dubai.format(new Date(rows[4].sourceLocalDate + "T21:25:00+01:00")), "2026-12-14 00:25");
});

test("La Rioja del 13 conserva su enlace directo y pasa al lunes en Dubái", () => {
  const rows = [];
  assert.equal(projectVerifiedGranaYOro(rows, "2026-12-13"), 3);
  const rioja = rows.find(row => row.channel === "La 7 Rioja");
  assert.equal(rioja.eventUrl, "https://www.7rioja.tv/Directo");
  const dubai = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Dubai", dateStyle: "short", timeStyle: "short",
  });
  assert.equal(dubai.format(new Date(rioja.sourceLocalDate + "T" + rioja.sourceLocalTime + ":00+01:00")), "2026-12-14 00:30");
  assert.ok(rows.some(row => row.channel === "La 8 CyL" && row.time === "21:25"));
});
