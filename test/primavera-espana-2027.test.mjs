import test from "node:test";
import assert from "node:assert/strict";
import { projectPrimaveraEspana2027 as apply } from "../scrapers/primavera-espana-2027.mjs";
const day = "2026-12-23";

test("publica cuatro carteles confirmados sin inventar hora, televisión ni recuento", () => {
  const rows = [];
  assert.equal(apply(rows,day),4);
  const [po,se] = rows;
  assert.deepEqual([po.date,po.time,po.plaza,po.type,po.breeding,po.participants],
    ["2027-03-20","18:00","Plaza de Toros de Los Llanos","Corrida mixta","Zacarías Moreno",["Juan Ortega","Pablo Aguado","Manuel Quintana"]]);
  assert.deepEqual([se.date,se.time,se.plaza,se.type,se.breeding,se.participants],
    ["2027-03-28",null,"Real Maestranza de Caballería de Sevilla","Corrida de toros","Álvaro Núñez",["Morante de la Puebla","David de Miranda","Pablo Aguado"]]);
  for (const row of rows) {
    assert.equal(row.sourceTimeZone,"Europe/Madrid");
    assert.equal(row.sourceLocalTime,row.time);
    assert.equal(row.televisionUnconfirmed,true);
    assert.equal(row.cattleCount,row.id === "marbella-2027-02-28-corrida" ? 6 : undefined);
  }
  assert.equal(se.fieldSources.localTime,undefined);
  assert.equal(apply(rows,day),0);
});
test("no duplica ni sobrescribe una ficha que aporta la fuente, incluso cancelada", () => {
  const existing = {id:"src",date:"2027-03-28",location:"Sevilla (Sevilla)",type:"Corrida de toros",status:"cancelled"};
  const rows = [existing];
  assert.equal(apply(rows,day),3);
  assert.equal(rows[0],existing);
  assert.equal(rows[0].status,"cancelled");
});
test("no confunde otras plazas o clases ni repone fechas pasadas", () => {
  const rows = [{date:"2027-03-28",location:"Utrera (Sevilla)",type:"Corrida de toros"},
    {date:"2027-03-20",location:"Pozoblanco (Córdoba)",type:"Novillada sin picadores"}];
  assert.equal(apply(rows,day),4);
  assert.equal(apply([],"2027-03-29"),0);
  assert.equal(apply([],null),0);
});

test("Utrera: anuncia las dos ganaderías, sin reparto, hora o televisión confirmada", () => {
  const events = []; apply(events,day);
  const event = events.find(r=>r.id==="utrera-2027-02-27-rejones");
  assert.deepEqual([event.sourceLocalDate,event.sourceLocalTime,event.plaza,event.type,event.breeding,event.participants],
    ["2027-02-27",null,"Plaza de Toros de Utrera","Corrida de rejones","Benítez Cubero, Pallarés",
      ["Andy Cartagena","Diego Ventura","Lea Vicens"]]);
  assert.equal(event.televised,false);
  assert.equal(event.televisionUnconfirmed,true);
  assert.equal(event.fieldSources.localTime,undefined);
  assert.equal(event.cattleCount,undefined);
  assert.equal(event.image,null);
});

test("Utrera: no duplica el cartel bajo rejones, otra hora o cancelación de la fuente", () => {
  for (const diff of [
    {type:"Rejones",sourceLocalTime:"17:30"},
    {status:"cancelled",type:"Corrida de rejones"},
    {location:"",venue:"Plaza de Toros de Utrera",type:"Rejones"},
    {type:null}
  ]) {
    const row={id:"otro-utrera",date:"2027-02-27",location:"Utrera (Sevilla)",country:"España",
      contentType:"festejo", ...diff};
    const before=structuredClone(row), rows=[row];
    assert.equal(apply(rows,day),3);
    assert.deepEqual(row,before);
    assert.equal(rows.some(r=>r.id==="utrera-2027-02-27-rejones"),false);
  }
  const different = {id:"utrera-tv",date:"2027-02-27",location:"Utrera",contentType:"programa"};
  assert.equal(apply([different],day),4);
});

test("Marbella: un espada, seis ganaderías, hora y recinto del cartel", () => {
  const rows = [];
  apply(rows,day);
  const row=rows.find(x=>x.id==="marbella-2027-02-28-corrida");
  assert.deepEqual([row.date,row.sourceLocalTime,row.plaza,row.participants,row.cattleCount,row.breeding.split(", ").length],
    ["2027-02-28","17:00","Plaza de Toros de Marbella",["David de Miranda"],6,6]);
  assert.equal(row.image,null);
  assert.equal(row.televisionUnconfirmed,true);
  assert.ok(row.fieldSources.localTime.endsWith(".jpeg"));
  const existing={...row, id:"fuente-nueva",location:"",status:"cancelled"};
  const fresh=[existing]; apply(fresh,day);
  assert.equal(fresh.filter(x=>x.plaza==="Plaza de Toros de Marbella").length,1);
  assert.equal(fresh[0],existing);
});
