import test from "node:test";
import assert from "node:assert/strict";
import { correctVerifiedSantaMariaTranspontina as correct } from "../scrapers/merge.mjs";

const card = () => ({
  id:"altoromexico-9f517006b78e96", date:"2027-01-01", sourceLocalTime:"17:00",
  location:"Santa María Transportina (Jalisco) México",name:"Santa María Transportina (Jalisco) México",
  participants:["Axel López","Emiliano Martínez","Adrián Brand","Fernando Brand"],
  breeding:"De Santiago",cattleCount:4,fieldSources:{localTime:"Al Toro México"}
});

test("fixes spelling and venue without changing event identity, date, time, cattle or lineup",()=>{
 const e=card(), others=[{...card(),id:"other"}], baseline=structuredClone(e);
 assert.equal(correct([e,...others]),true);
 assert.equal(e.name,"Santa María Transpontina (Jalisco) México");
 assert.equal(e.location,e.name);
 assert.match(e.plaza,/José González/);
 for(const k of ["id","date","sourceLocalTime","breeding","cattleCount","participants"]) assert.deepEqual(e[k],baseline[k]);
 assert.equal(e.fieldSources.localTime,"Al Toro México");
 assert.equal(others[0].location,baseline.location);
 assert.equal(correct([e]),false);
});
test("different lineup, date or duplicate ID is not edited",()=>{
 const e=card();
 for(const set of [[{...e,date:"2026-01-01"}],[{...e,participants:[]}],[e,structuredClone(e)]]) {
  const before=structuredClone(set);
  assert.equal(correct(set),false);
  assert.deepEqual(set,before);
 }
});
