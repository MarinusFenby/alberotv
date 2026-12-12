import assert from "node:assert/strict";
import test from "node:test";
import { preserveVerifiedCanadaDeMaderoFormat } from "../scrapers/merge.mjs";
const initial = {id:"altoromexico-aef61225d94174",sourceLocalDate:"2026-12-12",sourceLocalTime:"15:30",sourceTimeZone:"America/Mexico_City",contentType:"festejo",location:"Cañada de Madero (Hidalgo) México",status:"confirmed",type:"Novillada",participants:["Emilio Cano","Paco de la Peña","Emilio Rodríguez","Alejandro Tinoco"],breeding:"Huixcasdhá",cattleCount:4,fieldSources:{localTime:"Al Toro México"}};
test("preserva hora, cartel y ganado de Cañada de Madero",()=>{
  const a=structuredClone(initial), nearby={...structuredClone(initial),id:"otra"};
  assert.equal(preserveVerifiedCanadaDeMaderoFormat([a,nearby],"2026-12-12"),1);
  assert.equal(a.type,"Novillada mixta");
  assert.equal(a.category,"Novillada");
  assert.equal(a.plaza,"Coso charro taurino La Cañada");
  assert.equal(a.fieldSources.localTime,initial.fieldSources.localTime);
  const {type,category,plaza,fieldSources,...rest}=a;
  assert.deepEqual(rest,Object.fromEntries(Object.entries(initial).filter(([k])=>!["type","fieldSources"].includes(k))));
  assert.deepEqual(nearby,{...initial,id:"otra"});
  assert.equal(preserveVerifiedCanadaDeMaderoFormat([a],"2026-12-12"),0);
});
test("no reinterpreta cancelaciones, recintos distintos ni carteles no coincidentes",()=>{
  for(const changes of [{status:"cancelled"},{sourceLocalDate:"2026-12-13"},{plaza:"Otro recinto"},{category:"Festival taurino"},{participants:["Emilio Cano"]}]){
    const a={...structuredClone(initial),...changes};
    const old=structuredClone(a);
    assert.equal(preserveVerifiedCanadaDeMaderoFormat([a],"2026-12-12"),0);
    assert.deepEqual(a,old);
  }
  assert.equal(preserveVerifiedCanadaDeMaderoFormat([structuredClone(initial),structuredClone(initial)],"2026-12-12"),0);
  assert.equal(preserveVerifiedCanadaDeMaderoFormat([structuredClone(initial)],"2026-12-13"),0);
});
