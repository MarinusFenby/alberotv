import test from "node:test";
import assert from "node:assert/strict";
import {projectVerifiedSpring2027} from "../scrapers/primavera-carteles-2027.mjs";

const select = rows => rows.filter(r => r.id.startsWith("san-agustin-del-guadalix-2027-04-"));
test("3 Puyazos: dos festejos separados el sábado y corrida concurso el domingo", () => {
  const rows = [];
  projectVerifiedSpring2027(rows,"2026-12-11");
  const after = select(rows);
  assert.deepEqual(after.map(r => [r.sourceLocalDate,r.sourceLocalTime,r.type]), [
    ["2027-04-24","12:00","Novillada con picadores"],
    ["2027-04-24","18:30","Corrida de toros"],
    ["2027-04-25","12:00","Corrida de toros (concurso de ganaderías)"]
  ]);
  assert.deepEqual(after.map(r=>r.breeding), [
    "La Jotera, Juan Vicente Mora",
    "Prieto de la Cal, Reta de Casta Navarra",
    "Juan Luis Fraile, Barcial, Baltasar Ibán, Dolores Aguirre, Valdellán, Fernando Pereira Palha"
  ]);
  assert.equal(new Set(after.map(r=>r.id)).size,3);
  for (const r of after) {
    assert.deepEqual(r.participants, []);
    assert.equal(r.sourceTimeZone,"Europe/Madrid");
    assert.equal(r.cattleCount,undefined);
    assert.equal(r.televisionUnconfirmed,true);
    assert.equal(r.televised,false);
  }
  projectVerifiedSpring2027(rows,"2026-12-11");
  assert.equal(select(rows).length,3);
});
test("Un cartel de la mañana no oculta el desafío de la tarde", () => {
  const existing = {id:"cartel-organizador",date:"2027-04-24",time:"12:00",type:"Novillada con picadores",location:"San Agustín del Guadalix"};
  const rows = [existing];
  projectVerifiedSpring2027(rows,"2026-12-11");
  assert.deepEqual(select(rows).map(r=>r.sourceLocalTime), ["18:30","12:00"]);
  assert.strictEqual(rows[0],existing);
});
