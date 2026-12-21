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

test("restaura la ficha MundoToro sin duplicar y completa cinco anunciados con fuente", () => {
  const original = {...structuredClone(row), id:"mundotoro-c80c624ea581f1", cattleCount: null};
  const current = structuredClone(original);
  const neighbor = {...structuredClone(row), id:"otra", location:"Otro municipio"};
  const rows = [current, neighbor];
  const control = structuredClone(neighbor);
  assert.equal(preserveVerifiedCosioFormat(rows,"2026-12-21"),1);
  assert.equal(rows.length,2);
  assert.equal(current.id,original.id);
  assert.deepEqual(current.participants, original.participants);
  assert.equal(current.sourceLocalTime, original.sourceLocalTime);
  assert.equal(current.type,"Festejo mixto");
  assert.equal(current.plaza,"Lienzo Charro Municipal");
  assert.equal(current.cattleCount,5);
  assert.match(current.fieldSources.cattleCount,/suertematadortoros/);
  assert.deepEqual(neighbor,control);
  assert.equal(preserveVerifiedCosioFormat(rows,"2026-12-21"),0);
  const both = [row, original].map(x=>structuredClone(x));
  const before = structuredClone(both);
  assert.equal(preserveVerifiedCosioFormat(both,"2026-12-21"),0);
  assert.deepEqual(both,before);
});

test("Cosío no sobreescribe un recuento o una procedencia en conflicto", () => {
  for(const edit of [{cattleCount:4},{breeding:"Otra ganadería",cattleCount:null},
    {sourceLocalTime:"16:00",cattleCount:null},{cattleCount:null, fieldSources:{cattleCount:"otra fuente"}}]){
    const current = {...structuredClone(row), ...edit};
    const before = current.cattleCount;
    preserveVerifiedCosioFormat([current],"2026-12-21");
    assert.equal(current.cattleCount,before);
  }
});
