import test from "node:test";
import assert from "node:assert/strict";
import {preserveVerifiedTlaltenango as apply, preserveVerifiedTlaltenangoLivestock as livestock} from "../scrapers/mixtos-mx-202612.mjs";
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

const established = {...dec,type:"Corrida mixta",plaza:"Plaza de Toros Julián Llaguno"};
const release = "https://www.xn--tupeatv-7za.com/2026/12/casa-toreros-presenta-los-carteles.html?m=0";

test("Tlaltenango: cartel del 27 completa solo ganadería y los seis ejemplares anunciados en ambos IDs", () => {
  for (const id of [dec.id,"mundotoro-5fb8699490f9a8"]) {
    const rows = structuredClone([{...established,id},jan]);
    assert.equal(livestock(rows,today),1);
    assert.deepEqual(rows,[{...established,id,breeding:"Pozohondo",cattleCount:6,
      fieldSources:{...base.fieldSources,breeding:release,cattleCount:release}},jan]);
    assert.equal(livestock(rows,today),0);
  }
});
test("Tlaltenango: no sobrescribe otra evidencia ni aplica a un duplicado, fecha u hora distinta", () => {
  for (const rows of [[{...established,breeding:"Otra ganadería"}],
    [{...established,fieldSources:{breeding:"otra fuente"}}],[{...established,sourceLocalTime:"17:00"}],
    [{...established,sourceLocalDate:"2027-01-03"}],[{...established,status:"cancelled"}],
    [established,{...established,id:"otra ficha"}]]) {
    const copy=structuredClone(rows);
    assert.equal(livestock(copy,today),0);
    assert.deepEqual(copy,rows);
  }
  const row=structuredClone({...established,cattleCount:5,fieldSources:{...base.fieldSources,cattleCount:"otro cartel"}});
  assert.equal(livestock([row],today),1);
  assert.equal(row.cattleCount,5);
  assert.equal(row.fieldSources.cattleCount,"otro cartel");
});

test("Corrida del Pueblo: conserva recinto y seis anunciados al cambiar la fuente ganadora", () => {
  for (const id of [jan.id,"mundotoro-88faf72ffc7ba8"]) {
    const row = {...structuredClone(jan), id, cattleCount:undefined, breeding:"por designar",
      sourceLocalDate:"2027-01-03"};
    const original = structuredClone(row);
    assert.equal(apply([row], "2026-12-31"),1);
    assert.deepEqual(row,{...original,plaza:"Plaza de Toros Julián Llaguno",cattleCount:6,
      fieldSources:{...base.fieldSources,plaza:"https://www.altoromexico.com/index.php?acc=noticiad&id=53101",
        cattleCount:"https://www.altoromexico.com/index.php?acc=carteleria"}});
    assert.equal(apply([row], "2026-12-31"),0);
    const changed = {...original, cattleCount:5};
    assert.equal(apply([changed], "2026-12-31"),1);
    assert.equal(changed.cattleCount,5);
    assert.equal(apply([original,{...original,id:"duplicado"}], "2026-12-31"),0);
    assert.equal(apply([{...original,venue:"Otro recinto"}], "2026-12-31"),0);
    const otherTime = {...original, sourceLocalTime:"17:00"};
    assert.equal(apply([otherTime], "2026-12-31"),1);
    assert.equal(otherTime.cattleCount,undefined);
  }
});
