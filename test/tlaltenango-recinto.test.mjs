import test from "node:test";
import assert from "node:assert/strict";
import {preserveVerifiedTlaltenango as apply} from "../scrapers/mixtos-mx-202612.mjs";
const base = {status:"confirmed", contentType:"festejo", location:"Tlaltenango (Zacatecas) México",
  sourceLocalTime:"16:30", sourceTimeZone:"America/Mexico_City", type:"Corrida de toros",
  fieldSources:{localTime:"otra fuente"}};
const dec = {...base, id:"altoromexico-f40faccca77791", date:"2026-12-27", breeding:"por designar",
  participants:["Guillermo Hermoso de Mendoza","Alfredo Ríos El Conde","Antonio García El Chihuahua"]};
const jan = {...base, id:"altoromexico-ccb4ef1ed54fa2", date:"2027-01-03", breeding:"", cattleCount:6,
  participants:["Emilio de Frutos","Ángel Jiménez","Pablo Páez","César Montes","Antonio Romero","Emmanuel Cuenca"]};
const today = "2026-12-22";
test("Tlaltenango: solo recinto en ambas fichas y mixta el 27 en API y web", () => {
  for (const id of [dec.id,"mundotoro-5fb8699490f9a8"]) {
    const input = [{...dec,id},jan], rows=structuredClone(input);
    assert.equal(apply(rows,today),2);
    for (const [i,r] of rows.entries()) {
      const plaza = "Plaza de Toros Julián Llaguno";
      const source = "https://www.altoromexico.com/index.php?acc=noticiad&id=53101";
      assert.deepEqual(r,{...input[i],plaza,type:i?base.type:"Corrida mixta",
        fieldSources:{...base.fieldSources,plaza:source,...(i?{}:{type:source})}});
    }
    assert.equal(apply(rows,today),0);
  }
});
test("Tlaltenango: preserva horario, plaza con valor nuevo y evita fichas incompatibles", () => {
  const newer = {...structuredClone(dec), sourceLocalTime:"17:00", plaza:"Otra sede"};
  assert.equal(apply([newer],today),1);
  assert.equal(newer.sourceLocalTime,"17:00");
  assert.equal(newer.plaza,"Otra sede");
  for (const diff of [{id:"otro"},{status:"cancelled"},{deferred:true},{date:"2026-12-28"},
      {participants:[...dec.participants,"Forcados"]},{type:"Novillada"}]) {
    const card = {...structuredClone(dec),...diff}, before=structuredClone(card);
    assert.equal(apply([card],today),0);
    assert.deepEqual(card,before);
  }
  assert.equal(apply([structuredClone(dec)],"2026-12-28"),0);
  assert.equal(apply([structuredClone(dec),{...dec,id:"otro"}],today),0);
});
