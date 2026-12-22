import test from "node:test";
import assert from "node:assert/strict";
import {applyVerifiedMixedDecember as apply} from "../scrapers/mixtos-mx-202612.mjs";

const date = "2026-12-27";
const row = {
  id:"seybaplaya-2026-12-27-cartel", date, time:null, sourceLocalDate:date,
  sourceLocalTime:"16:30", sourceTimeZone:"America/Merida", status:"confirmed",
  contentType:"festejo", type:"Festejo mixto", location:"Seybaplaya (Campeche) México",
  breeding:"San Marcos", cattleCount:4, deferred:false,
  participants:["Emiliano Gamero","Óscar Rodríguez «El Sevillano»"], fieldSources:{localTime:"Cartel"},
};
test("Seybaplaya: añade la plaza del cartel sin cambiar otros datos", () => {
  const events=[structuredClone(row)];
  assert.equal(apply(events,date),1);
  const {plaza,fieldSources:{plaza:source,...fieldSources},...rest}=events[0];
  assert.equal(plaza,"Plaza Seybaplaya");
  assert.equal(source,"https://www.peninsulataurina.com/2026/11/seybaplaya-anuncia-una-corrida-mixta.html");
  assert.deepEqual({...rest,fieldSources},row);
  assert.equal(apply(events,date),0);
});
test("Seybaplaya: preserva cancelación, sede publicada, otro cartel y casos ambiguos", () => {
  for (const props of [{status:"cancelled"},{deferred:true},{venue:"Otro recinto"},{plaza:"Otro recinto"},
    {fieldSources:{venue:"Otro comunicado"}},{participants:["Emiliano Gamero","Otro torero"]},
    {sourceLocalTime:"17:00"},{breeding:"Otro hierro"},{id:"fecha-distinta"}]) {
    const events=[{...structuredClone(row),...props}], pre=structuredClone(events);
    assert.equal(apply(events,date),0);
    assert.deepEqual(events,pre);
  }
  assert.equal(apply([structuredClone(row),{...row,id:"otra-fuente"}],date),0);
  assert.equal(apply([structuredClone(row)],"2026-12-28"),0);
});
