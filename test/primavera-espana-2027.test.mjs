import test from "node:test";
import assert from "node:assert/strict";
import { projectPrimaveraEspana2027 as apply } from "../scrapers/primavera-espana-2027.mjs";
const day = "2026-12-23";

test("publica dos carteles confirmados sin inventar hora, televisión ni recuento", () => {
  const rows = [];
  assert.equal(apply(rows,day),2);
  const [po,se] = rows;
  assert.deepEqual([po.date,po.time,po.plaza,po.type,po.breeding,po.participants],
    ["2027-03-20","18:00","Plaza de Toros de Los Llanos","Corrida mixta","Zacarías Moreno",["Juan Ortega","Pablo Aguado","Manuel Quintana"]]);
  assert.deepEqual([se.date,se.time,se.plaza,se.type,se.breeding,se.participants],
    ["2027-03-28",null,"Real Maestranza de Caballería de Sevilla","Corrida de toros","Álvaro Núñez",["Morante de la Puebla","David de Miranda","Pablo Aguado"]]);
  for (const row of rows) {
    assert.equal(row.sourceTimeZone,"Europe/Madrid");
    assert.equal(row.sourceLocalTime,row.time);
    assert.equal(row.televisionUnconfirmed,true);
    assert.equal(row.cattleCount,undefined);
  }
  assert.equal(se.fieldSources.localTime,undefined);
  assert.equal(apply(rows,day),0);
});
test("no duplica ni sobrescribe una ficha que aporta la fuente, incluso cancelada", () => {
  const existing = {id:"src",date:"2027-03-28",location:"Sevilla (Sevilla)",type:"Corrida de toros",status:"cancelled"};
  const rows = [existing];
  assert.equal(apply(rows,day),1);
  assert.equal(rows[0],existing);
  assert.equal(rows[0].status,"cancelled");
});
test("no confunde otras plazas o clases ni repone fechas pasadas", () => {
  const rows = [{date:"2027-03-28",location:"Utrera (Sevilla)",type:"Corrida de toros"},
    {date:"2027-03-20",location:"Pozoblanco (Córdoba)",type:"Novillada sin picadores"}];
  assert.equal(apply(rows,day),2);
  assert.equal(apply([],"2027-03-29"),0);
  assert.equal(apply([],null),0);
});
