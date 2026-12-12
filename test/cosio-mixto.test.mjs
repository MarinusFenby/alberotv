import assert from "node:assert/strict";
import test from "node:test";
import { preserveVerifiedCosioFormat } from "../scrapers/merge.mjs";

const row = {id:"altoromexico-a3c7046264712d",sourceLocalDate:"2026-12-26",sourceLocalTime:"16:30",sourceTimeZone:"America/Mexico_City",contentType:"festejo",location:"Cosío (Aguascalientes) México",status:"confirmed",type:"Corrida de toros",participants:["Cuauhtémoc Ayala","Antonio Ferrera","Arturo Saldívar"],breeding:"San Antonio de Triana",cattleCount:5,fieldSources:{localTime:"Al Toro México"}};

test("restaura modalidad y recinto de Cosío sin alterar hora ni cartel", () => {
  const current = structuredClone(row);
  assert.equal(preserveVerifiedCosioFormat([current],"2026-12-12"),1);
  const {type,plaza,fieldSources,...other}=current;
  assert.equal(type,"Festejo mixto");
  assert.equal(plaza,"Lienzo Charro Municipal");
  assert.ok(fieldSources.type && fieldSources.plaza);
  assert.equal(fieldSources.localTime,row.fieldSources.localTime);
  assert.deepEqual(other,Object.fromEntries(Object.entries(row).filter(([k])=>!["type","fieldSources"].includes(k))));
  assert.equal(preserveVerifiedCosioFormat([current],"2026-12-12"),0);
});

test("no pisa otro cartel, ficha cancelada, recinto contradictorio o doble identidad", () => {
  for(const edit of [{id:"otro"},{sourceLocalDate:"2026-12-25"},{status:"cancelled"},{plaza:"otra plaza"},{participants:["Otro","Antonio Ferrera","Arturo Saldívar"]}]){
    const current={...structuredClone(row),...edit};
    const old=structuredClone(current);
    assert.equal(preserveVerifiedCosioFormat([current],"2026-12-12"),0);
    assert.deepEqual(current,old);
  }
  assert.equal(preserveVerifiedCosioFormat([structuredClone(row),structuredClone(row)],"2026-12-12"),0);
  assert.equal(preserveVerifiedCosioFormat([structuredClone(row)],"2026-12-27"),0);
});
