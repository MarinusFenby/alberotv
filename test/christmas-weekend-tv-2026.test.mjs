import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import {isRetiredCmmProgramme, projectVerifiedChristmasWeekendTV as apply} from "../scrapers/merge.mjs";

const current = [
  ["cmm-2026-12-26-1145-5","2026-12-26","11:45","TOREROS, HISTORIA Y ARTE"],
  ["cmm-2026-12-26-1245-6","2026-12-26","12:45","TIEMPO DE TOROS (2026)"],
  ["cmm-2026-12-27-0730-7","2026-12-27","07:30","NUESTRO CAMPO BRAVO (2009)"],
  ["cmm-2026-12-27-0800-8","2026-12-27","08:00","NUESTRO CAMPO BRAVO (2009)"]
].map(([id,date,time,title])=>({id,date,time,title,channel:"CMM",contentType:"programa"}));

test("Añade cuatro pases oficiales y conserva los IDs de los avisos de CMM", () => {
  const rows = structuredClone(current);
  assert.equal(apply(rows,"2026-12-22"),4);
  assert.deepEqual(rows.slice(0,4),current);
  assert.deepEqual(rows.slice(4).map(x=>[x.id,x.channel,x.sourceLocalDate,x.sourceLocalTime,x.sourceLocalEndTime]),[
    ["cmm-2026-12-26-1215-ruedos-con-historia","CMM","2026-12-26","12:15","12:45"],
    ["cyltv-la7-grana-y-oro-2026-12-26-1244","La 7 CyL","2026-12-26","12:44","13:43"],
    ["cyltv-la8-salamanca-grana-y-oro-2026-12-26-1525","La 8 Salamanca","2026-12-26","15:25","16:30"],
    ["cyltv-la8-salamanca-grana-y-oro-2026-12-27-2125","La 8 Salamanca","2026-12-27","21:25","22:30"],
  ]);
  for(const row of rows.slice(4)) {
    assert.equal(row.type,"Programa taurino");
    assert.equal(row.contentType,"programa");
    assert.equal(row.status,"confirmed");
    assert.equal(row.sourceTimeZone,"Europe/Madrid");
    assert.equal(row.fieldSources.localTime,row.sourceUrl);
    assert.deepEqual(row.participants,[]);
  }
  assert.equal(apply(rows,"2026-12-22"),0);
  assert.equal(apply([],"2026-12-27"),1);
  assert.equal(apply([],"2026-12-28"),0);
});

test("No duplica una corrección de horario, una cancelación, una señal ambigua ni una franja ocupada", () => {
  const existing=[
    {id:"cancelado",date:"2026-12-26",time:"12:20",title:"Ruedos con historia",channel:"Castilla-La Mancha",status:"cancelled"},
    {id:"redondeado",date:"2026-12-26",time:"12:45",title:"Grana y Oro",channel:"CyLTV 7"},
    {id:"la8-generica",date:"2026-12-26",time:"15:25",title:"Grana y Oro",channel:"La 8"},
    {id:"otra-franja",date:"2026-12-27",time:"21:25",title:"Otro programa",channel:"La 8 Salamanca"}
  ];
  const rows=structuredClone(existing);
  assert.equal(apply(rows,"2026-12-22"),0);
  assert.deepEqual(rows,existing);
});

test("Excepción histórica solo para el programa oficial exacto; el lector no cambia", () => {
  const rows=[]; apply(rows,"2026-12-22");
  assert.equal(isRetiredCmmProgramme(rows[0]),false);
  assert.equal(isRetiredCmmProgramme({...rows[0], sourceUrl:"https://example.org"}),true);
  assert.equal(isRetiredCmmProgramme({...rows[0], title:"Lo mejor del Oeste"}),true);
  const script=fs.readFileSync(new URL("../script.js",import.meta.url),"utf8");
  const ctx=vm.createContext({Intl,Date});
  vm.runInContext(script.slice(script.indexOf("function escapeHtml"),script.indexOf("const CHANNEL_LOGOS")),ctx);
  assert.deepEqual(rows.map(x=>ctx.getEventStartInstant(x).toISOString()),[
    "2026-12-26T11:15:00.000Z","2026-12-26T11:44:00.000Z",
    "2026-12-26T14:25:00.000Z","2026-12-27T20:25:00.000Z"
  ]);
});
