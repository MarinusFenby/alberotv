import test from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedCanalSurNight } from "../scrapers/merge.mjs";

test("dated Canal Sur programmes use Madrid civil time across UTC midnight", () => {
  const events = [];
  assert.equal(projectVerifiedCanalSurNight(events, "2026-12-02"), 2);
  assert.deepEqual(events.map(x => [
    x.title, x.date, x.time, x.sourceLocalDate, x.sourceLocalTime, x.sourceTimeZone,
    x.sourceLocalEndDate, x.sourceLocalEndTime, x.contentType, x.channel, x.status
  ]), [
    ["El Legado de… Cristina Sánchez", "2026-12-03", "00:10", "2026-12-03", "00:10", "Europe/Madrid", "2026-12-03", "01:45", "programa", "Canal Sur", "confirmed"],
    ["6 Toreros Yankees 6", "2026-12-03", "01:45", "2026-12-03", "01:45", "Europe/Madrid", "2026-12-03", "04:10", "programa", "Canal Sur", "confirmed"]
  ]);
  assert.ok(events.every(x => x.televised && x.sources.includes("Canal Sur")));
  assert.equal(new Date(events[0].date+"T"+events[0].time+":00+01:00").toISOString(),"2026-12-02T23:10:00.000Z");
  assert.equal(projectVerifiedCanalSurNight(events, "2026-12-03"), 0);
});

test("avoids a second row for the same accessible broadcast or generic guide slot", () => {
  const existing = {id:"fixture", title:"Documentales Andaluces", contentType:"programa", date:"2026-12-03",time:"01:45",channel:"Canal Sur 2 Accesible"};
  const events = [existing];
  assert.equal(projectVerifiedCanalSurNight(events,"2026-12-03"),1);
  assert.equal(events[0],existing);
  assert.equal(events[1].sourceLocalTime,"00:10");
});

test("does not suppress another channel or create a recurring broadcast", () => {
  const elsewhere = {id:"other",contentType:"programa",date:"2026-12-03",time:"00:10",channel:"CMM"};
  assert.equal(projectVerifiedCanalSurNight([elsewhere],"2026-12-03"),2);
  assert.equal(projectVerifiedCanalSurNight([],"2026-12-04"),0);
});
