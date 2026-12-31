import test from "node:test";
import assert from "node:assert/strict";
import {projectVerifiedJanuary2027GranaYOro} from "../scrapers/merge.mjs";

const tuples = rows => rows.map(r=>[r.date,r.channel,r.time,r.sourceLocalEndDate,r.sourceLocalEndTime]);
test("Cuatro pases fechados de Grana y Oro, con señal y cierre verificados", () => {
  const rows = [];
  assert.equal(projectVerifiedJanuary2027GranaYOro(rows,"2027-01-01"),4);
  assert.deepEqual(tuples(rows),[
    ["2027-01-02","La 7 CyL","12:48","2027-01-02","13:43"],
    ["2027-01-02","La 8 Salamanca","15:25","2027-01-02","16:30"],
    ["2027-01-03","La 8 Salamanca","21:25","2027-01-03","22:30"],
    ["2027-01-04","La 8 Salamanca","10:30","2027-01-04","11:20"],
  ]);
  assert.ok(rows.every(r=>r.type==="Programa taurino" && r.contentType==="programa" && r.sourceTimeZone==="Europe/Madrid"));
  assert.match(rows[0].eventUrl,/\/la7\/la7$/);
  assert.ok(rows.slice(1).every(r=>r.eventUrl.endsWith("/la8sa/la-8-salamanca")));
  const before = structuredClone(rows);
  assert.equal(projectVerifiedJanuary2027GranaYOro(rows,"2027-01-01"),0);
  assert.deepEqual(rows,before);
});
test("No repite una señal provincial genérica ambigua ni fechas pasadas", () => {
  const generic = {id:"generic",contentType:"programa",title:"Grana y Oro",date:"2027-01-02",time:"15:25",channel:"La 8"};
  const rows = [generic];
  assert.equal(projectVerifiedJanuary2027GranaYOro(rows,"2027-01-01"),3);
  assert.equal(rows[0],generic);
  assert.equal(rows.filter(r=>r.time==="15:25").length,1);
  const later = [];
  assert.equal(projectVerifiedJanuary2027GranaYOro(later,"2027-01-03"),2);
});
