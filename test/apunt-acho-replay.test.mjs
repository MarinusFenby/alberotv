import assert from "node:assert/strict";
import test from "node:test";
import { projectVerifiedApuntAchoReplay } from "../scrapers/merge.mjs";

test("À Punt proyecta una sola emisión terrestre y en diferido, no un festejo nuevo", () => {
  const rows = [];
  assert.equal(projectVerifiedApuntAchoReplay(rows, "2026-12-04"), 1);
  const [row] = rows;
  assert.equal(row.id, "apunt-acho-victorino-2026-12-06-1810");
  assert.deepEqual([row.date,row.time,row.sourceLocalDate,row.sourceLocalTime,row.sourceTimeZone,row.sourceLocalEndDate,row.sourceLocalEndTime],
    ["2026-12-06","18:10","2026-12-06","18:10","Europe/Madrid","2026-12-06","21:00"]);
  assert.equal(row.channel, "À Punt");
  assert.equal(row.contentType, "programa");
  assert.equal(row.type, "Programa taurino");
  assert.equal(row.status, "confirmed");
  assert.equal(row.televised, true);
  assert.equal(row.deferred, true);
  assert.match(row.title, /25\/10.*diferido.*solo TV terrestre/);
  assert.equal(row.eventUrl, row.sourceUrl);
  assert.match(row.sourceUrl, /apuntmedia\.es\/programacio\/tv\//);
  assert.deepEqual(row.participants, []);
  assert.equal(projectVerifiedApuntAchoReplay(rows, "2026-12-04"), 0);
  const fmt = new Intl.DateTimeFormat("sv-SE", {timeZone:"Asia/Dubai",hourCycle:"h23", dateStyle:"short",timeStyle:"short"});
  assert.equal(fmt.format(new Date("2026-12-06T17:10:00Z")), "2026-12-06 21:10");
  assert.equal(fmt.format(new Date("2026-12-06T20:00:00Z")), "2026-12-07 00:00");
});

test("no duplica una ficha fechada de À Punt ni reactiva una cancelación", () => {
  const existing = {id:"ya-en-agenda", title:"Bous Fira d'Acho", date:"2026-12-06", time:"18:30", channel:"A Punt TV", status:"cancelled"};
  const rows = [existing];
  assert.equal(projectVerifiedApuntAchoReplay(rows, "2026-12-06"), 0);
  assert.deepEqual(rows, [existing]);
});

test("respeta la corrida original y las emisiones de canales ajenos", () => {
  const controls = [{id:"lima-original", date:"2026-10-25", name:"Lima (Acho)", contentType:"festejo"},
    {id:"otro-canal", date:"2026-12-06", time:"18:10", title:"Acho", channel:"OneToro", contentType:"programa"}];
  const rows = structuredClone(controls);
  assert.equal(projectVerifiedApuntAchoReplay(rows, "2026-12-06"), 1);
  assert.deepEqual(rows.slice(0, 2), controls);
  assert.equal(projectVerifiedApuntAchoReplay([], "2026-12-07"), 0);
});
