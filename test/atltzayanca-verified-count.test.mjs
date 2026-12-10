import { test } from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedAtltzayancaCount as revise } from "../scrapers/atltzayanca-verified-count.mjs";
const row = { id:"mundotoro-00a75fffc1952f", date:"2026-12-12", sourceLocalDate:"2026-12-12",
  sourceLocalTime:"15:00", sourceTimeZone:"America/Mexico_City", location:"Atltzayanca (Tlaxcala) México",
  contentType:"festejo", type:"Corrida de toros", status:"confirmed", breeding:"Núñez del Olmo",
  participants:["Alejandro Lima El Mojito","Ángel Espinoza Platerito"], fieldSources:{ localTime:"Al Toro México" } };
test("Feria Toro: conserva ambos IDs de fuente y añade solo cantidad y procedencia", () => {
  for (const id of [row.id, "altoromexico-cf70bae472aebd"]) {
    const original = {...row,id};
    const copy = [original];
    assert.equal(revise(copy,"2026-12-10"),true);
    assert.deepEqual(copy[0],{...original,cattleCount:4,fieldSources:{...row.fieldSources,
      cattleCount:"https://www.altoromexico.com/index.php?acc=noticiad&id=53168"}});
    assert.equal(revise(copy,"2026-12-10"),false);
  }
});
test("no sobrescribe cambios, no mezcla la tienta y rechaza duplicados", () => {
  for (const patch of [{date:"2026-12-09", type:"Tienta pública"},{cattleCount:6},
    {breeding:"otro"},{sourceLocalTime:"15:30"},{status:"cancelled"},{participants:["otro","otro"]}]) {
    const original={...row,...patch}, copy=[original];
    assert.equal(revise(copy,"2026-12-10"),false);
    assert.equal(copy[0],original);
  }
  assert.equal(revise([row], "2026-12-13"),false);
  assert.equal(revise([row,{...row, id:"another"}], "2026-12-10"),false);
});
