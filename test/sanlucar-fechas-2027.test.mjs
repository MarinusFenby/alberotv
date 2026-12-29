import test from "node:test";
import assert from "node:assert/strict";
import { projectSanlucarFechas2027 as apply } from "../scrapers/sanlucar-fechas-2027.mjs";

test("Sanlúcar: tres fechas verificadas, sin completar cartel ni hora", () => {
  const events = [];
  assert.equal(apply(events, "2026-12-30"), 3);
  assert.deepEqual(events.map(({date, type}) => [date, type]),
    [["2027-04-03", "Rejones"], ["2027-05-29", "Corrida de toros"], ["2027-08-14", "Corrida de toros"]]);
  for (const event of events) {
    assert.equal(event.plaza, "Plaza de Toros de El Pino");
    assert.equal(event.sourceTimeZone, "Europe/Madrid");
    assert.equal(event.sourceLocalTime, null);
    assert.deepEqual(event.participants, []);
    assert.equal(event.breeding, "");
    assert.equal(event.cattleCount, undefined);
    assert.equal(event.televisionUnconfirmed, true);
    assert.equal(event.image, null);
  }
  assert.equal(apply(events, "2026-12-30"), 0);
});

test("Sanlúcar: no duplica fichas ni confunde otras localidades o programas", () => {
  const existing = {id: "other", sourceLocalDate: "2027-04-03", location: "Sanlúcar de Barrameda", type: "Corrida", status: "cancelled"};
  const unrelated = {date: "2027-05-29", location: "Sanlúcar la Mayor", type: "Corrida de toros"};
  const program = {date: "2027-08-14", location: "Sanlúcar", contentType: "programa"};
  const events = [existing, unrelated, program];
  assert.equal(apply(events, "2026-12-30"), 2);
  assert.deepEqual(events.slice(0, 3), [existing, unrelated, program]);
  assert.deepEqual(events.slice(3).map(x => x.date), ["2027-05-29", "2027-08-14"]);
  assert.equal(apply([], "2027-08-15"), 0);
});
