import test from "node:test";
import assert from "node:assert/strict";
import { projectSaintSever2027 as apply } from "../scrapers/saint-sever-2027.mjs";
const now = "2026-12-25";
const date = "2027-06-27";
test("adds the announced Saint-Sever corrida with a sourced time but without inventing count, TV or participants", () => {
  const events = [];
  assert.equal(apply(events, now), 1);
  const [event] = events;
  assert.equal(event.id, "saint-sever-2027-06-27-corrida");
  assert.equal(event.sourceLocalDate, date);
  assert.equal(event.sourceTimeZone, "Europe/Paris");
  assert.equal(event.plaza, "Arènes de Saint-Sever");
  assert.equal(event.breeding, "Luis Algarra Polera");
  assert.equal(event.type, "Corrida de toros");
  assert.equal(event.sourceLocalTime, "18:00");
  assert.match(event.fieldSources.localTime,/vueltaalostoros/);
  assert.equal(event.time, "18:00");
  assert.equal(event.cattleCount, undefined);
  assert.deepEqual(event.participants, []);
  assert.ok(event.televisionUnconfirmed && !event.televised);
  assert.equal(apply(events, now), 0);
});
test("preserves an existing corrida with an updated cartel and another source ID", () => {
  const existing = { id:"new-source", date, location:"Saint Sever, Landes", country:"France", type:"Corrida", participants:["Cartel nuevo"] };
  const events = [existing];
  assert.equal(apply(events, now), 0);
  assert.equal(events.length, 1);
  assert.deepEqual(events[0].participants, ["Cartel nuevo"]);
});
test("does not mistake the prior-year corrida, the erroneous 17th, or a same-day novillada for this corrida", () => {
  const earlier = {id:"old", date:"2026-06-28", location:"Saint-Sever",type:"Corrida"};
  const typo = {...earlier, id:"lead", date:"2027-06-17"};
  const other = {...earlier, id:"matinee", date,type:"Novillada"};
  const events = [earlier, typo, other];
  assert.equal(apply(events, now), 1);
  assert.deepEqual(events.slice(0,3), [earlier,typo,other]);
  assert.equal(apply([], "2027-06-28"), 0);
});

test("adds only the clock to the existing canonical row, never overwrites a different time",()=>{
  const rows=[]; apply(rows,now);
  const expected=structuredClone(rows[0]); const row=rows[0];
  row.time=row.sourceLocalTime=null; delete row.fieldSources.localTime;
  assert.equal(apply(rows,now),1); assert.deepEqual(row,expected);
  row.time=row.sourceLocalTime="18:30";
  assert.equal(apply(rows,now),0); assert.equal(row.sourceLocalTime,"18:30");
});
