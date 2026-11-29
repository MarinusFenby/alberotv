import { test } from "node:test";
import assert from "node:assert/strict";
import { applyVerifiedTvProjection } from "../scrapers/verified-tv-projection.mjs";
const card={id:"x",date:"2026-12-05",time:"15:25",sourceLocalDate:"2026-12-05",sourceLocalTime:"15:25",
  sourceTimeZone:"Europe/Madrid",sourceUrl:"https://www.cyltv.es/GuiaTV/La8/La8Leon",title:"Grana y Oro",
  channel:"La 8 CyL",contentType:"programa",televised:true,status:"probable",confidence:85};
const official={...card,status:"confirmed",sourceLocalEndDate:card.date,sourceLocalEndTime:"16:30"};
test("conserva el inicio e ID y retiene el final solo con evidencia exacta de la misma parrilla",()=>{
  const entries=[card,{...card,id:"otro"},{...card,channel:"La 7 CyL"},{...card,date:"2026-12-06"}];
  const last=entries.slice(1);
  applyVerifiedTvProjection(entries,[official]);
  assert.deepEqual(entries[0],{...official,confidence:94});
  assert.deepEqual(entries.slice(1),last);
});
test("no da un final anterior al inicio ni cambia un evento con hora modificada",()=>{
  const changed={...card,time:"15:00",sourceLocalTime:"15:00"};
  const entries=[card,changed];
  applyVerifiedTvProjection(entries,[{...official,sourceLocalEndTime:"14:00"}]);
  assert.equal(entries[0].sourceLocalEndTime,undefined);
  assert.deepEqual(entries[1],changed);
});
