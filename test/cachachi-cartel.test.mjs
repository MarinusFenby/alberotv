import test from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedCachachiCartel } from "../scrapers/merge.mjs";

test("tarde con matadores: tres reses, hora local y ningún dato supuesto de plaza o hierro", () => {
  const rows = [];
  assert.equal(projectVerifiedCachachiCartel(rows, "2026-12-04"), 1);
  const [e] = rows;
  assert.equal(e.id, "cachachi-2026-12-09-corrida");
  assert.deepEqual([e.date,e.time,e.sourceLocalDate,e.sourceLocalTime,e.sourceTimeZone],
    ["2026-12-09","19:00","2026-12-09","13:00","America/Lima"]);
  assert.equal(e.type,"Corrida de toros");
  assert.equal(e.contentType,"festejo");
  assert.equal(e.country,"Perú");
  assert.deepEqual(e.participants, ["Javier Cardozo","César Bazán «El Yeta»"]);
  assert.equal(e.cattleCount,3);
  assert.equal(e.plaza,undefined);
  assert.equal(e.breeding,"Santa Victoria");
  assert.match(e.fieldSources.breeding, /perutaurino.blogspot.com/);
  assert.equal(e.televised,false);
  assert.equal(e.televisionUnconfirmed,true);
  assert.equal(e.status,"confirmed");
  assert.equal(e.sourceUrl,"https://fliphtml5.com/vbiek/PROGRAMA-OFICIAL-CACHACHI-2026-bF2o/");
  assert.equal(new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Dubai",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date("2026-12-09T18:00:00Z")),"22:00");
  assert.equal(projectVerifiedCachachiCartel(rows, "2026-12-04"),0);
});
test("no duplica una ficha de la misma tarde, aunque esté incompleta o aplazada", () => {
  const row = {id:"otra-fuente",date:"2026-12-10",sourceLocalDate:"2026-12-09",
    plaza:"Cachachi",status:"postponed",contentType:"festejo"};
  const rows=[row];
  assert.equal(projectVerifiedCachachiCartel(rows,"2026-12-04"),0);
  assert.deepEqual(rows,[row]);
});
test("no altera otros días, poblaciones ni programas y no reproyecta el pasado", () => {
  const preceding=[{date:"2026-12-08",location:"Cachachi"},{date:"2026-12-09",location:"Cajabamba"},
    {date:"2026-12-09",location:"Cachachi",contentType:"programa"}];
  const rows=structuredClone(preceding);
  assert.equal(projectVerifiedCachachiCartel(rows,"2026-12-09"),1);
  assert.deepEqual(rows.slice(0,3),preceding);
  assert.equal(projectVerifiedCachachiCartel([],"2026-12-10"),0);
});

test("completa solo la ganadería anunciada de la ficha exacta ya publicada", () => {
  const rows = [];
  projectVerifiedCachachiCartel(rows, "2026-12-09");
  const [verified] = rows;
  rows[0] = { ...verified, breeding: "", fieldSources: { localTime: "Comité" } };
  const [base] = rows;
  const others = [{ id: "otra" }, { ...base, id: "otra-cachachi", date: "2026-12-08" }];
  rows.push(...others);
  assert.equal(projectVerifiedCachachiCartel(rows, "2026-12-10"), 0);
  assert.deepEqual(rows, [{ ...base, breeding: "Santa Victoria",
    fieldSources: { ...base.fieldSources, breeding: verified.fieldSources.breeding } }, ...others]);
  for (const group of [[{ ...base, status: "postponed" }], [base, base],
    [{ ...base, breeding: "Otra ganadería" }], [{ ...base, sourceLocalTime: "14:00" }]]) {
    const before = structuredClone(group);
    assert.equal(projectVerifiedCachachiCartel(group, "2026-12-10"), 0);
    assert.deepEqual(group, before);
  }
});
