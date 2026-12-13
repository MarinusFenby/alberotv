import { test } from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedSanJuanNavidad as revise } from "../scrapers/san-juan-navidad-verified.mjs";
const card = { id:"altoromexico-df34c1cca30041", date:"2026-12-25", sourceLocalDate:"2026-12-25",
  country:"México", time:null, location:"San Juan del Río (Durango) México", name:"San Juan del Río (Durango) México",
  sourceLocalTime:"16:00", sourceTimeZone:"America/Monterrey", contentType:"festejo", type:"Festejo mixto",
  status:"confirmed", cattleCount:8, breeding:"Marrón, Campo Hermoso",
  participants:["Antonio Ferrera","Octavio García El Payo","Diego Silveti","Olga Casado"] };
const combined = { ...card, id:"mundotoro-e19717368b6162", cattleCount:undefined, sources:["Mundotoro","Al Toro México"] };
test("restaura Querétaro, recinto y 6+2 con los dos IDs; no decide la hora disputada", () => {
  for (const sample of [card, combined, { ...card, sourceLocalTime:"16:30" }]) {
    const other = {...card,id:"otro",date:"2026-12-26",sourceLocalDate:"2026-12-26"};
    const list=[sample,other];
    assert.equal(revise(list,"2026-12-13"),true);
    assert.equal(list[0].id,sample.id);
    assert.equal(list[0].location,"San Juan del Río (Querétaro) México");
    assert.match(list[0].plaza,/Centro Expositor/);
    assert.equal(list[0].sourceLocalTime,sample.sourceLocalTime);
    assert.equal(list[0].sourceTimeZone,"America/Mexico_City");
    assert.equal(list[0].type,card.type);
    assert.equal(list[0].cattleCount,8);
    assert.deepEqual(list[0].participants,sample.participants);
    assert.match(list[0].sourceDescription,/6 toros de Campo Hermoso y 2 novillos de Marrón/);
    assert.deepEqual(list[1],other);
    assert.equal(revise(list,"2026-12-13"),false);
  }
});
test("no modifica fichas ambiguas, datos distintos, cancelaciones ni el histórico", () => {
  for (const diff of [{ id:"no-verificado" },{sourceLocalTime:"17:30"},{cattleCount:7},{status:"cancelled"},
    {plaza:"Otra plaza"}, {sourceDescription:"Otro anuncio"},{ location:"San Juan del Río (Oaxaca) México" }]) {
    const original={...combined,...diff}, list=[original];
    assert.equal(revise(list,"2026-12-13"),false);
    assert.deepEqual(list,[original]);
  }
  assert.equal(revise([card,combined],"2026-12-13"),false);
  assert.equal(revise([card,{...card,id:"separate"}],"2026-12-13"),false);
  assert.equal(revise([card],"2026-12-26"),false);
});
