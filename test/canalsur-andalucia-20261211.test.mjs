import { test } from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedCanalSurAndaluciaNight } from "../scrapers/merge.mjs";

test("la parrilla oficial de la madrugada conserva día civil, señal y fin", () => {
  const rows = [];
  assert.equal(projectVerifiedCanalSurAndaluciaNight(rows, "2026-12-10"), 3);
  assert.deepEqual(rows.map(x=>[x.title,x.sourceLocalTime,x.sourceLocalEndTime]), [
    ["Al sur del Tiempo","00:10","01:05"], ["Toreros, historia y arte","01:05","01:35"],
    ["Ruedos con historia","01:35","02:05"]
  ]);
  assert.ok(rows.every(x=>x.sourceLocalDate==="2026-12-11" && x.sourceLocalEndDate==="2026-12-11" &&
    x.sourceTimeZone==="Europe/Madrid" && x.channel==="Canal Sur Andalucía" &&
    x.status==="confirmed" && x.contentType==="programa" && x.televised && x.eventUrl===x.sourceUrl &&
    x.sourceUrl.endsWith("/canal-sur-andalucia-80/")));
  assert.equal(projectVerifiedCanalSurAndaluciaNight(rows, "2026-12-11"), 0);
  assert.equal(projectVerifiedCanalSurAndaluciaNight([], "2026-12-12"), 0);
});

test("no pisa un pase oficial de la misma señal ni borra un pase de otra cadena", () => {
  const main = { title:"Toreros, historia y arte", date:"2026-12-11", time:"01:05", channel:"CMM", contentType:"programa" };
  const existing = { title:"Parrilla actualizada", sourceLocalDate:"2026-12-11", sourceLocalTime:"00:10",
    channel:"Canal Sur", channels:["Canal Sur","Canal Sur Andalucía"], contentType:"programa" };
  const rows = [main, existing];
  assert.equal(projectVerifiedCanalSurAndaluciaNight(rows, "2026-12-10"), 2);
  assert.equal(rows[0],main);
  assert.equal(rows[1],existing);
});
