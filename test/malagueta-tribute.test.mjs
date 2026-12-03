import test from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedMalaguetaTribute } from "../scrapers/merge.mjs";

test("publica los datos confirmados sin inventar total de reses ni televisión", () => {
  const events = [];
  assert.equal(projectVerifiedMalaguetaTribute(events, "2026-12-03"), 1);
  const [e] = events;
  assert.deepEqual([e.sourceLocalDate, e.sourceLocalTime, e.sourceTimeZone], ["2027-02-27", "17:00", "Europe/Madrid"]);
  assert.deepEqual([e.country, e.contentType, e.type, e.status], ["España", "festejo", "Festival", "confirmed"]);
  assert.deepEqual(e.participants, ["Juan Mora", "Enrique Ponce", "Salvador Vega", "Cayetano", "Manuel Martínez"]);
  assert.equal(e.breeding, "Santiago Domecq, Garcigrande, El Freixo, Talavante, Martín Lorca");
  assert.equal(e.cattleCount, undefined);
  assert.equal(e.televisionUnconfirmed, true);
  assert.equal(e.televised, false);
  assert.equal(projectVerifiedMalaguetaTribute(events, "2027-02-27"), 0);
});

test("respeta una ficha de otra fuente o la fecha local del mismo festejo", () => {
  const existing = {date:"2027-02-28", sourceLocalDate:"2027-02-27", location:"Málaga", type:"Festival", status:"postponed"};
  const events = [existing];
  assert.equal(projectVerifiedMalaguetaTribute(events, "2026-12-03"), 0);
  assert.deepEqual(events, [existing]);
});

test("no confunde una emisión o un festejo de otra plaza con el homenaje", () => {
  const events = [{date:"2027-02-27", location:"Málaga", contentType:"programa"},
                  {date:"2027-02-27", location:"Ronda (Málaga)", type:"Festival"}];
  assert.equal(projectVerifiedMalaguetaTribute(events, "2027-02-27"), 1);
  assert.equal(projectVerifiedMalaguetaTribute([], "2027-02-28"), 0);
});
