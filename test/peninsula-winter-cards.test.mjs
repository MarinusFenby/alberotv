import test from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedPeninsulaWinterCards as project } from "../scrapers/merge.mjs";

test("seis festejos distintos; fechas y horarios locales, sin atribuir TV", () => {
 const events=[];
 assert.equal(project(events,"2026-12-17"),6);
 assert.deepEqual(events.map(e=>[e.sourceLocalDate,e.sourceLocalTime,e.sourceTimeZone,e.cattleCount]),[
  ["2026-12-27","16:30","America/Merida",4],["2027-01-01",null,"America/Merida",2],
  ["2027-01-02","17:00","America/Merida",4],["2027-01-03","17:00","America/Merida",4],
  ["2027-01-16","17:30","America/Merida",4],["2027-01-25","16:00","America/Merida",4]
 ]);
 assert.equal(events[1].time,null);
 assert.ok(!events[1].fieldSources.localTime);
 assert.equal(events[2].participants.length,2);
 assert.ok(events.every(e=>!e.televised && e.televisionUnconfirmed && e.channel==="Sin TV"));
 assert.equal(project(events,"2026-12-17"),0);
});
test("no modifica una ficha ya servida aunque el ID sea de otro lector", () => {
 const adopted={id:"altoromexico-seybaplaya",date:"2026-12-27",location:"Seybaplaya, Campeche",contentType:"festejo"};
 const events=[adopted];
 assert.equal(project(events,"2026-12-17"),5);
 assert.strictEqual(events[0],adopted);
 assert.equal(events.filter(e=>e.date==="2026-12-27").length,1);
});
test("no reintroduce fechas vencidas ni confunde una emisión con un festejo", () => {
 const events=[{id:"tv",date:"2027-01-03",title:"Peto",contentType:"programa"}];
 assert.equal(project(events,"2027-01-03"),3);
 assert.equal(events[1].sourceLocalDate,"2027-01-03");
});

test("Temax: solo los dos matadores, no recortadores, y una misma ficha local", () => {
 const rows=[];
 assert.equal(project(rows,"2027-01-25"),1);
 const [e]=rows;
 assert.equal(e.id,"temax-2027-01-25-cartel");
 assert.equal(e.location,"Temax (Yucatán) México");
 assert.equal(e.plaza,"Plaza de Toros Artesanal");
 assert.equal(e.sourceLocalTime,"16:00");
 assert.equal(e.sourceTimeZone,"America/Merida");
 assert.equal(e.type,"Corrida de toros");
 assert.deepEqual(e.participants,["André Lagravere «El Galo»","Alejandro Adame"]);
 assert.equal(e.breeding,"San Salvador");
 assert.equal(e.cattleCount,4);
 assert.equal(e.televised,false);
 assert.equal(project(rows,"2027-01-25"),0);
 assert.equal(project([],"2027-01-26"),0);
 const existing=[{...e,id:"temax-existente",location:"Témax, Yucatán",status:"cancelled"}];
 const copy=structuredClone(existing);
 assert.equal(project(existing,"2027-01-25"),0);
 assert.deepEqual(existing,copy);
});

test("Valladolid: distingue el coso de Yucatán, categoría mixta y título charro", () => {
  const fecha="2027-01-16";
  const spanish={id:"espana-valladolid",date:fecha,location:"Valladolid (España)",country:"España"};
  const rows=[spanish];
  assert.equal(project(rows,fecha),2);
  const event=rows.find(e=>e.id==="valladolid-yucatan-2027-01-16-cartel");
  assert.deepEqual([event.sourceLocalDate,event.sourceLocalTime,event.sourceTimeZone,event.type,event.title],
    [fecha,"17:30","America/Merida","Festejo mixto","Corrida charra"]);
  assert.deepEqual([event.plaza,event.breeding,event.cattleCount,event.participants],
    ["Plaza de Toros La Esperanza","José Garfias",4,["Pablo Hermoso de Mendoza","Gerardo Rivera"]]);
  assert.equal(event.image,null);
  assert.equal(project(rows,fecha),0);
  const already={id:"another",date:fecha,location:"Valladolid, Yucatán",status:"cancelled"};
  const same=[already];
  assert.equal(project(same,fecha),1);
  assert.strictEqual(same[0],already);
  assert.equal(same.some(e=>e.id===event.id),false);
});
