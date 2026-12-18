import test from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedTlaxcalaChristmasNovillada as add } from "../scrapers/merge.mjs";

test("Tlaxcala: cartel vigente, hora local y seis La Trasquila", () => {
  const events = [];
  assert.equal(add(events, "2026-12-18"), 1);
  const [e] = events;
  assert.deepEqual([e.sourceLocalDate,e.sourceLocalTime,e.sourceTimeZone,e.type,e.breeding,e.cattleCount],
    ["2026-12-18","19:00","America/Mexico_City","Novillada sin picadores","La Trasquila",6]);
  assert.deepEqual(e.participants, ["Daniel Nava «El Pintas»","Paolo Pedroza","Raúl Ibarra",
    "David Osorio","Daniel Sánchez «El Diamante»","Alan López"]);
  assert.notEqual(e.fieldSources.localTime,e.fieldSources.participants);
  assert.equal(e.televised, false);
  assert.equal(add(events, "2026-12-18"), 0);
  assert.equal(add([], "2026-12-19"), 0);
});

test("no duplica otro ID en la plaza, ni oculta una novillada por otro municipio", () => {
  const exact = {id:"source",sourceLocalDate:"2026-12-18",date:"2026-12-19",
    location:"Tlaxcala capital",plaza:"Jorge El Ranchero Aguilar"};
  const same = [exact];
  assert.equal(add(same, "2026-12-18"), 0);
  assert.strictEqual(same[0],exact);
  const other = [{id:"huamantla",date:"2026-12-18",location:"Huamantla (Tlaxcala)",type:"Novillada"},
    {id:"tv",date:"2026-12-18",location:"Tlaxcala",contentType:"programa",type:"Novillada"}];
  assert.equal(add(other, "2026-12-18"), 1);
  assert.equal(other.length,3);
});
