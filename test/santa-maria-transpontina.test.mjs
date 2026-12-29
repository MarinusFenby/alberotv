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
 const e=card(), others=[{...card(),id:"other",date:"2027-01-02"}], baseline=structuredClone(e);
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

test("admite la variante del lector vigente conservando ID y rechaza duplicados entre variantes", () => {
  const location = "Santa María Transpotina (Jalisco) México";
  const row = {...card(), id:"altoromexico-d72fc63ddf1020", location, name:location, status:"confirmed"};
  const before = structuredClone(row);
  assert.equal(correct([row, card()]), false);
  assert.deepEqual(row, before);
  assert.equal(correct([row]), true);
  assert.equal(row.id, before.id);
  assert.equal(row.location, "Santa María Transpontina (Jalisco) México");
  assert.match(row.plaza, /José González/);
  assert.equal(correct([row]), false);
  const existing = {...before, plaza:"otro recinto"};
  assert.equal(correct([existing]), true);
  assert.equal(existing.plaza, "otro recinto");
  const cancelled = {...before, status:"cancelled"};
  assert.equal(correct([cancelled]), false);
});

test("Lerdo: solo añade el recinto al cartel exacto y no resuelve la ganadería", async () => {
  const {fillVerifiedLerdoJan1Venue: fill} = await import("../scrapers/merge.mjs");
  const day = "2026-12-29";
  const row = {
    id:"altoromexico-2858e8423b949a", sourceLocalDate:"2027-01-01", sourceLocalTime:"17:00",
    location:"Ciudad Lerdo (Durango) México", type:"Novillada", contentType:"festejo", status:"confirmed",
    participants:["Emilio Ricaud","Julio Romero","Antolín Jiménez","Ángel Gabriel","Joaquín Manzur"],
    breeding:"San Antonio de Triana", fieldSources:{localTime:"Al Toro México"}
  };
  const old = structuredClone(row);
  assert.equal(fill([row,{...row,id:"dup"}],day), false);
  assert.equal(fill([row],"2027-01-02"), false);
  assert.equal(fill([{...row,status:"cancelled"}],day), false);
  assert.equal(fill([{...row,plaza:"Otro recinto"}],day), false);
  assert.equal(fill([row],day), true);
  assert.equal(row.plaza,"Plaza de Toros Alberto Balderas");
  const {plaza,fieldSources,...rest} = row;
  assert.deepEqual(rest,Object.fromEntries(Object.entries(old).filter(([k])=>k!=="fieldSources")));
  assert.equal(fieldSources.localTime,old.fieldSources.localTime);
  assert.match(fieldSources.plaza,/53236/);
  assert.equal(fill([row],day), false);
});
