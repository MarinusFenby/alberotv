import test from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedMoroleonCartels } from "../scrapers/merge.mjs";

test("las tres sesiones tienen los recuentos y hierros literales, sin hora ni TV inventadas", () => {
  const events = [];
  assert.equal(projectVerifiedMoroleonCartels(events, "2026-12-03"), 3);
  assert.deepEqual(events.map(e => [e.date,e.cattleCount,e.breeding,e.participants.length]), [
    ["2027-01-14",6,"Enrique Fraga",3], ["2027-01-15",6,"Tequisquiapan",3],
    ["2027-01-16",8,"Fernando de la Mora",4]
  ]);
  for (const e of events) {
    assert.equal(e.time, null);
    assert.equal(e.sourceLocalTime, undefined);
    assert.equal(e.televisionUnconfirmed, true);
    assert.equal(e.status, "confirmed");
    assert.equal(e.country, "México");
    assert.equal(e.plaza, "Plaza de Toros Alma Barragán");
  }
});

test("conserva una ficha existente incluso aplazada, sin descartar otras tardes", () => {
  const existing = {id:"otra-fuente", date:"2027-01-16", sourceLocalDate:"2027-01-15",
    plaza:"Alma Barragán", location:"Moroleón", status:"postponed"};
  const events = [existing];
  assert.equal(projectVerifiedMoroleonCartels(events, "2026-12-03"), 2);
  assert.equal(events[0],existing);
  assert.deepEqual(events.slice(1).map(e=>e.date),["2027-01-14","2027-01-16"]);
  assert.equal(projectVerifiedMoroleonCartels(events, "2026-12-03"),0);
});

test("no reintroduce fechas pasadas ni confunde una emisión con una corrida", () => {
  const events = [{date:"2027-01-16",location:"Moroleón",contentType:"programa"}];
  assert.equal(projectVerifiedMoroleonCartels(events,"2027-01-16"),1);
  assert.equal(projectVerifiedMoroleonCartels([],"2027-01-17"),0);
});
