import assert from "node:assert/strict";
import test from "node:test";
import { projectVerifiedLurinCartels, enrichVerifiedLurinSecondHerd } from "../scrapers/merge.mjs";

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
  }
  assert.ok(!rows[0].breeding);
  assert.equal(rows[0].cattleCount,undefined);
  assert.equal(rows[1].breeding,"San Pedro (3 toros) y tres toros de hierros españoles por confirmar");
  assert.equal(rows[1].cattleCount,6);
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


test("enriquece la ficha exacta sin cambiar hora, cartel, ID ni otras fechas", () => {
  const published = [];
  projectVerifiedLurinCartels(published, "2026-12-12");
  const [expected] = published;
  const { breeding, cattleCount, ...bare } = expected;
  const row = {...bare, breeding:"", fieldSources:{localTime:"PlazaTicket"}};
  const events = [row];
  assert.equal(projectVerifiedLurinCartels(events,"2026-12-12"),0);
  assert.equal(events.length,1);
  assert.equal(events[0].id,row.id);
  assert.equal(events[0].sourceLocalTime,"15:30");
  assert.equal(events[0].breeding,breeding);
  assert.equal(events[0].cattleCount,6);
  for (const change of [{sourceLocalDate:"2026-12-08"},{country:"México"},{breeding:"Confirmada"},{cattleCount:8},{status:"cancelled"}]) {
    const other={...row,...change};
    assert.strictEqual(enrichVerifiedLurinSecondHerd(other),other);
  }
});
