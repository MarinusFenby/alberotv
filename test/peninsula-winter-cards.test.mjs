import test from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedPeninsulaWinterCards as project } from "../scrapers/merge.mjs";

test("cuatro festejos distintos; fechas y horarios locales, sin atribuir TV", () => {
 const events=[];
 assert.equal(project(events,"2026-12-17"),4);
 assert.deepEqual(events.map(e=>[e.sourceLocalDate,e.sourceLocalTime,e.sourceTimeZone,e.cattleCount]),[
  ["2026-12-27","16:30","America/Merida",4],["2027-01-01",null,"America/Merida",2],
  ["2027-01-02","17:00","America/Merida",4],["2027-01-03","17:00","America/Merida",4]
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
 assert.equal(project(events,"2026-12-17"),3);
 assert.strictEqual(events[0],adopted);
 assert.equal(events.filter(e=>e.date==="2026-12-27").length,1);
});
test("no reintroduce fechas vencidas ni confunde una emisión con un festejo", () => {
 const events=[{id:"tv",date:"2027-01-03",title:"Peto",contentType:"programa"}];
 assert.equal(project(events,"2027-01-03"),1);
 assert.equal(events[1].sourceLocalDate,"2027-01-03");
});
