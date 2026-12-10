import { test } from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedSanJuanNavidad as revise } from "../scrapers/san-juan-navidad-verified.mjs";
const card = { id:"altoromexico-df34c1cca30041", date:"2026-12-25", sourceLocalDate:"2026-12-25",
  country:"México", time:null, location:"San Juan del Río (Durango) México", name:"San Juan del Río (Durango) México",
  sourceLocalTime:"16:00", sourceTimeZone:"America/Monterrey", contentType:"festejo", type:"Festejo mixto",
  status:"confirmed", cattleCount:8, breeding:"Marrón, Campo Hermoso",
  participants:["Antonio Ferrera","Octavio García El Payo","Diego Silveti","Olga Casado"] };

test("cartel Redondeles 16:30 Querétaro, cuatro participantes y ocho ejemplares", () => {
  const list=[card];
  assert.equal(revise(list,"2026-12-10"),true);
  assert.equal(list[0].id,card.id);
  assert.equal(list[0].location,"San Juan del Río (Querétaro) México");
  assert.equal(list[0].sourceLocalTime,"16:30");
  assert.equal(list[0].sourceTimeZone,"America/Mexico_City");
  assert.equal(list[0].type,card.type);
  assert.equal(list[0].cattleCount,8);
  assert.deepEqual(list[0].participants,card.participants);
  assert.match(list[0].sourceDescription,/6 toros de Campo Hermoso y 2 novillos de Marrón/);
  assert.equal(revise(list,"2026-12-10"),false);
});

test("no sobrescribe una hora nueva ni añade un duplicado", () => {
  assert.equal(revise([{...card,sourceLocalTime:"17:30"}],"2026-12-10"),false);
  assert.equal(revise([card,{...card,id:"separate"}],"2026-12-10"),false);
  assert.equal(revise([card],"2026-12-26"),false);
});
