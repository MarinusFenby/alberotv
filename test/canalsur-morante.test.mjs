import test from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedCanalSurMorante } from "../scrapers/merge.mjs";
test("mantiene las señales oficiales y sus dos horas diferentes", () => {
  const rows = [];
  assert.equal(projectVerifiedCanalSurMorante(rows, "2026-12-03"),2);
  assert.deepEqual(rows.map(r => [r.channel,r.sourceLocalTime,r.sourceLocalEndTime,r.sourceLocalDate,r.sourceTimeZone]),[
    ["Canal Sur","19:30","20:30","2026-12-05","Europe/Madrid"],
    ["Canal Sur Andalucía","19:25","20:30","2026-12-05","Europe/Madrid"]
  ]);
  assert.ok(rows.every(r => r.contentType === "programa" && r.televised && r.status === "confirmed"));
  assert.equal(projectVerifiedCanalSurMorante(rows, "2026-12-05"),0);
});
test("no mueve Linares ni duplica una ficha de la misma señal", () => {
  const linares = {id:"linares",date:"2026-12-05",contentType:"festejo",channel:"Canal Sur",time:"17:00"};
  const domestic = {id:"otra",date:"2026-12-05",contentType:"programa",channel:"Canal Sur Televisión",
    title:"Morante, el genio de La Puebla", time:"19:30"};
  const rows = [linares,domestic];
  assert.equal(projectVerifiedCanalSurMorante(rows,"2026-12-03"),1);
  assert.deepEqual(rows.slice(0,2),[linares,domestic]);
  assert.equal(rows[2].channel,"Canal Sur Andalucía");
  assert.equal(projectVerifiedCanalSurMorante([],"2026-12-06"),0);
});
