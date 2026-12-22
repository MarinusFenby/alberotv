import test from "node:test";
import assert from "node:assert/strict";
import {preserveVerifiedXitejeVenue as apply} from "../scrapers/mixtos-mx-202612.mjs";
const today = "2026-12-22";
const base = {id:"altoromexico-4f52729c0cac85", date:"2026-12-25", status:"confirmed",
  contentType:"festejo", location:"Xiteje de Zapata (Hidalgo) México", type:"Corrida de toros",
  sourceLocalTime:"15:30", sourceTimeZone:"America/Mexico_City", cattleCount:4, breeding:"Xajay",
  participants:["José Mauricio","Alejandro Lima El Mojito"], fieldSources:{cattleCount:"Al Toro México"}};
test("Xitejé: añade solo plaza y fuente en cada ID público", () => {
  for (const id of [base.id,"mundotoro-2c8cc7f4d649c3"]) {
    const e = {...structuredClone(base),id}, before = structuredClone(e);
    assert.equal(apply([e],today),1);
    const {plaza,fieldSources,...rest} = e;
    assert.deepEqual({...rest,fieldSources:{cattleCount:fieldSources.cattleCount}},before);
    assert.equal(plaza,"Plaza de Toros de Xitejé");
    assert.match(fieldSources.plaza,/jose-mauricio-y-alejandro-lima-el/);
    assert.equal(apply([e],today),0);
  }
});
test("Xitejé: no pisa plaza, no aplica a duplicados, pasado ni otro cartel", () => {
  for (const variant of [{plaza:"Otra"},{venue:"Otra"},{fieldSources:{plaza:"reservada"}},
      {status:"cancelled"},{deferred:true},{cattleCount:6},{sourceLocalTime:"16:00"},{breeding:"Otra"},
      {participants:["Otro"]},{id:"otro"}]) {
    const e={...structuredClone(base),...variant}, before=structuredClone(e);
    assert.equal(apply([e],today),0);assert.deepEqual(e,before);
  }
  assert.equal(apply([structuredClone(base),{...base,id:"duplicado"}],today),0);
  assert.equal(apply([structuredClone(base)],"2026-12-26"),0);
});
