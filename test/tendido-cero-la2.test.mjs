import assert from "node:assert/strict";
import test from "node:test";
import { projectVerifiedTendidoCeroLa2 } from "../scrapers/merge.mjs";

test("publica el horario oficial de La 2 y su final, no el de TVE Internacional", () => {
  const rows=[];
  assert.equal(projectVerifiedTendidoCeroLa2(rows,"2026-12-04"),3);
  const [row]=rows;
  assert.deepEqual([row.id,row.contentType,row.channel,row.sourceLocalDate,row.sourceLocalTime,row.sourceLocalEndDate,row.sourceLocalEndTime,row.sourceTimeZone],
    ["rtve-la2-tendido-cero-2026-12-05-1325","programa","La 2","2026-12-05","13:25","2026-12-05","14:15","Europe/Madrid"]);
  assert.deepEqual([row.date,row.time,row.status,row.televised],["2026-12-05","13:25","confirmed",true]);
  const dubai=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Dubai",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
  assert.equal(dubai.format(new Date("2026-12-05T12:25:00Z")),"16:25");
  assert.equal(dubai.format(new Date("2026-12-05T13:15:00Z")),"17:15");
  assert.equal(projectVerifiedTendidoCeroLa2(rows,"2026-12-04"),0);
});

test("no duplica una ficha ya existente, incluso cancelada o discrepante", () => {
  const existing={id:"existente",date:"2026-12-05",time:"13:15",name:"Tendido Cero",channel:"La 2 (TVE)",status:"cancelled"};
  assert.equal(projectVerifiedTendidoCeroLa2([existing],"2026-12-05"),2);
  assert.equal(existing.status,"cancelled");
});

test("conserva TVE Internacional, otros días y no repone el pasado", () => {
  const original=[{date:"2026-12-05",name:"Tendido Cero",channel:"TVE Internacional Europa"},
    {date:"2026-11-28",name:"Tendido Cero",channel:"La 2"}];
  const rows=structuredClone(original);
  assert.equal(projectVerifiedTendidoCeroLa2(rows,"2026-12-05"),3);
  assert.deepEqual(rows.slice(0,2),original);
  assert.equal(projectVerifiedTendidoCeroLa2([],"2026-12-20"),0);
});

test("el 12 de diciembre incluye un único pase doméstico oficial sin inventar los siguientes", () => {
  const original = {date:"2026-12-12",name:"Tendido Cero",channel:"TVE Internacional Asia"};
  const rows = [structuredClone(original)];
  assert.equal(projectVerifiedTendidoCeroLa2(rows,"2026-12-11"),2);
  assert.deepEqual(rows[0],original);
  const row = rows[1];
  assert.deepEqual([row.id,row.contentType,row.channel,row.sourceLocalDate,row.sourceLocalTime,row.sourceLocalEndDate,row.sourceLocalEndTime,row.sourceTimeZone],
    ["rtve-la2-tendido-cero-2026-12-12-1325","programa","La 2","2026-12-12","13:25","2026-12-12","14:15","Europe/Madrid"]);
  assert.equal(projectVerifiedTendidoCeroLa2(rows,"2026-12-12"),0);
  assert.equal(projectVerifiedTendidoCeroLa2([{...row,id:"otro",channel:"La 2 (TVE)",time:"13:15"}],"2026-12-12"),1);

});

test("RTVE confirma el 19 de diciembre de 13:25 a 14:15, solo La 2", () => {
  const rows = [{id:"otro",date:"2026-12-19",name:"Tendido Cero",channel:"TVE Internacional Europa"}];
  assert.equal(projectVerifiedTendidoCeroLa2(rows,"2026-12-18"),1);
  const row = rows[1];
  assert.deepEqual([row.id,row.contentType,row.channel,row.sourceLocalDate,row.sourceLocalTime,row.sourceLocalEndTime,row.sourceTimeZone],
    ["rtve-la2-tendido-cero-2026-12-19-1325","programa","La 2","2026-12-19","13:25","14:15","Europe/Madrid"]);
  assert.equal(row.sourceUrl,"https://www.rtve.es/play/guia-tve/");
  assert.equal(projectVerifiedTendidoCeroLa2(rows,"2026-12-19"),0);
  assert.equal(projectVerifiedTendidoCeroLa2([],"2026-12-20"),0);
});
