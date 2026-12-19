import assert from "node:assert/strict";
import test from "node:test";
import { projectVerifiedAtvDocumentary as add } from "../scrapers/documental-atv-20261220.mjs";

test("documental de Andalucía Televisión: solo una emisión, sin fingir enlace en directo", () => {
  const fixtures = [
    { id:"toros-para-todos-2026-12-20-1305", date:"2026-12-20", channel:"Canal Sur" },
    { id:"atv-otra-2026-12-21", date:"2026-12-21", channel:"Andalucía Televisión" },
  ];
  const rows = structuredClone(fixtures);
  assert.equal(add(rows,"2026-12-19"),1);
  assert.deepEqual(rows.slice(0,2),fixtures);
  const event=rows[2];
  assert.deepEqual([event.sourceLocalDate,event.sourceLocalTime,event.sourceLocalEndDate,event.sourceLocalEndTime,event.sourceTimeZone],
    ["2026-12-20","22:55","2026-12-20","23:45","Europe/Madrid"]);
  assert.deepEqual([event.type,event.contentType,event.channel,event.televised,event.status],
    ["Programa taurino","programa","Andalucía Televisión",true,"confirmed"]);
  assert.equal(event.eventUrl,null);
  assert.equal(event.sourceUrl,null);
  assert.equal(event.sourceDetails[0].sourceUrl,"https://www.canalsur.es/guia-programacion/andalucia-television-75/");
  assert.equal(add(rows,"2026-12-20"),0);
});
test("no resucita un pase pasado o cancelado por otra fuente", () => {
  const existing=[{id:"otro",date:"2026-12-20",title:"Toro: entre el estoque y la dehesa",channel:"ATV",status:"cancelled"}];
  assert.equal(add(existing,"2026-12-19"),0);
  assert.equal(existing[0].status,"cancelled");
  assert.equal(add([],"2026-12-21"),0);
});
