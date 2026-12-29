import test from "node:test";
import assert from "node:assert/strict";
import { projectLorcaFechas2027 as apply } from "../scrapers/lorca-fechas-2027.mjs";

test("Lorca: dos fechas confirmadas; Adolfo Martín solo en marzo, sin completar cartel ni hora", () => {
  const events = [];
  assert.equal(apply(events, "2026-12-29"), 2);
  assert.deepEqual(events.map(({date, breeding}) => [date, breeding]),
    [["2027-03-27", "Adolfo Martín"], ["2027-09-19", ""]]);
  for (const event of events) {
    assert.equal(event.plaza, "Coso de Sutullena");
    assert.equal(event.sourceTimeZone, "Europe/Madrid");
    assert.equal(event.sourceLocalTime, null);
    assert.deepEqual(event.participants, []);
    assert.equal(event.cattleCount, undefined);
    assert.equal(event.televisionUnconfirmed, true);
    assert.equal(event.image, null);
  }
  assert.equal(apply(events, "2026-12-29"), 0);
});

test("Lorca: respeta la ficha de otra fuente y no vuelve a añadir fechas pasadas", () => {
  const existing = {id: "other", sourceLocalDate: "2027-03-27", venue: "Sutullena",
    type: "Corrida de toros", status: "cancelled"};
  const unrelated = {date: "2027-09-19", location: "Lorca", contentType: "programa"};
  const events = [existing, unrelated];
  assert.equal(apply(events, "2026-12-29"), 1);
  assert.deepEqual(events.slice(0, 2), [existing, unrelated]);
  assert.equal(events.at(-1).date, "2027-09-19");
  assert.equal(apply([], "2027-09-20"), 0);
});
