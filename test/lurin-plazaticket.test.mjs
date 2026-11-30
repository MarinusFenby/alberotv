import assert from "node:assert/strict";
import test from "node:test";
import { projectVerifiedLurinCartels } from "../scrapers/merge.mjs";

test("añade dos corridas de Lurín a 15:30 local, sin extender el cartel ganadero ni confirmar TV", () => {
  const rows = [];
  assert.equal(projectVerifiedLurinCartels(rows, "2026-11-30"), 2);
  assert.deepEqual(rows.map(r => [r.id,r.date,r.participants]), [
    ["plazaticket-la-esperanza-143","2026-12-08",["Sebastián Castella","Alejandro Talavante","Joaquín Galdós"]],
    ["plazaticket-la-esperanza-144","2026-12-12",["Morenito de Aranda","David Galván","Fernando Adrián"]],
  ]);
  for (const r of rows) {
    assert.equal(r.sourceLocalDate,r.date);
    assert.equal(r.sourceLocalTime,"15:30");
    assert.equal(r.sourceTimeZone,"America/Lima");
    assert.equal(r.location,"Lurín (Lima) Perú");
    assert.equal(r.plaza,"Plaza de Toros La Esperanza");
    assert.equal(r.type,"Corrida de toros");
    assert.equal(r.status,"confirmed");
    assert.equal(r.televised,false);
    assert.ok(!r.breeding);
    assert.equal(r.cattleCount,undefined);
  }
  assert.equal(projectVerifiedLurinCartels(rows, "2026-11-30"), 0);
});
test("no duplica un cartel previo ni confunde otra Esperanza con la plaza de Lurín", () => {
  const known = {id:"preservar",date:"2026-12-08",contentType:"festejo",location:"Lurin, Lima",status:"postponed"};
  const foreign = {id:"otro",date:"2026-12-12",contentType:"festejo",location:"La Esperanza (Yucatán) México",country:"México"};
  const rows = [known,foreign];
  assert.equal(projectVerifiedLurinCartels(rows, "2026-11-30"), 1);
  assert.equal(rows[0],known);
  assert.equal(rows[1],foreign);
  assert.equal(rows[2].id,"plazaticket-la-esperanza-144");
  assert.equal(projectVerifiedLurinCartels([], "2026-12-13"), 0);
});
test("15:30 en Lima figura a las 00:30 del día siguiente en Dubái", () => {
  const at=new Date("2026-12-08T20:30:00Z");
  const f=timeZone=>new Intl.DateTimeFormat("en-GB",{timeZone,day:"numeric",month:"numeric",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(at);
  assert.equal(f("America/Lima"),"08/12, 15:30");
  assert.equal(f("Asia/Dubai"),"09/12, 00:30");
});
