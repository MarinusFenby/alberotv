import { test } from "node:test";
import assert from "node:assert/strict";
import { applyVerifiedZacatecasCards } from "../scrapers/verified-zacatecas-cards.mjs";
const j = {
  id:"altoromexico-75cf90862035d9", date:"2026-12-25", sourceLocalDate:"2026-12-25",
  sourceLocalTime:"16:30", sourceTimeZone:"America/Mexico_City", location:"Jalpa (Zacatecas) México",
  type:"Corrida de toros", contentType:"festejo", breeding:"Monte Caldera", cattleCount:6,
  participants:["Emiliano Gamero","Leo Valadez","Miriam Cabas","Forcados Amadores de México"],
};
const v = {
  ...j, id:"mundotoro-bef7bb5dc3e472", date:"2026-12-12", sourceLocalDate:"2026-12-12",
  location:"Valparaíso (Zacatecas) México", type:"Festejo mixto", breeding:"Progreso San Mateo",
  participants:["Hilda Tenorio","Miriam Cabas"], cattleCount:undefined,
};
test("Jalpa Navidad: formato mixto, tres nombres, seis reses y mismo ID", () => {
  const rows = [j]; const initial = structuredClone(j);
  assert.equal(applyVerifiedZacatecasCards(rows)[0].status,"applied");
  assert.deepEqual(j,initial);
  assert.equal(rows[0].id,j.id); assert.equal(rows[0].cattleCount,6);
  assert.equal(rows[0].type,"Festejo mixto");
  assert.deepEqual(rows[0].participants,j.participants.slice(0,3));
  assert.equal(rows[0].collectiveParticipants,undefined);
  assert.deepEqual(applyVerifiedZacatecasCards(rows),[]);
});
test("Valparaíso: apertura y mismo ID tanto en export como en API; no deduce total", () => {
  for (const id of [v.id,"altoromexico-7c4ea8de176260"]) {
    const rows = [{ ...v,id }];
    assert.equal(applyVerifiedZacatecasCards(rows)[0].status,"applied");
    assert.deepEqual(rows[0].participants,["David Luna","Hilda Tenorio","Miriam Cabas"]);
    assert.equal(rows[0].id,id); assert.equal(rows[0].cattleCount,undefined);
  }
});
test("No cambia Jalpa Año Nuevo, Uriangato ni otra ficha con esos nombres", () => {
  const rows = [ {...j,id:"altoromexico-2ac5efb2387dcc"}, {...j,id:"altoromexico-cf851edb24737e"}, {...v,id:"otro"} ];
  const original = structuredClone(rows);
  assert.deepEqual(applyVerifiedZacatecasCards(rows),[]);
  assert.deepEqual(rows,original);
});
test("Conflictos de identidad, cartel u hora se dejan sin publicar", () => {
  for (const rows of [[j,j],[v,{...v,id:"altoromexico-7c4ea8de176260"}],[{...j,sourceLocalTime:"15:30"}],[{...j,cattleCount:7}],[{...v,participants:["Otro","Miriam Cabas"]}]]) {
    const original = structuredClone(rows);
    assert.equal(applyVerifiedZacatecasCards(rows)[0].status,"needs_review");
    assert.deepEqual(rows,original);
  }
});
