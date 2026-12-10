import test from "node:test";
import assert from "node:assert/strict";
import { GUIDE_SIGNALS, readTorosParaTodosGuide as read } from "../scrapers/canalsur-toros-epg.mjs";
import { collectTorosParaTodos as collect } from "../scrapers/programas-taurinos.mjs";

const [domestic,andalu] = Object.keys(GUIDE_SIGNALS);
const today = Date.parse("2026-12-10T08:43Z");
const next = Date.parse("2026-12-11T08:43Z");
const until = Date.parse("2026-12-14T08:43Z");
const title = "Toros para todos";
function cel(t,start,end) {
  return `<article data-end='${Date.parse(end)/1000}' class="module-epg-grid example" data-start="${Date.parse(start)/1000}"><div>99:99</div><h2>${t}</h2><p>Toros para todos</p></article>`;
}
const sun = (t=title, start="2026-12-13T12:10Z", end="2026-12-13T13:00Z")=>cel(t,start,end);
const notSunday = cel("Al sur del Tiempo","2026-12-10T23:10Z","2026-12-11T00:05Z");
const mock = (pages) => async (url) => {
  if (!(url in pages)) throw Error("not fetched");
  return { ok:true, status:200, url, text:async()=>pages[url] };
};

test("título exacto, hora y cierre local desde marcas Unix, sin inferir otros domingos",()=>{
  assert.equal(read(sun(),domestic,today).events.length,0);
  const x = read(sun("Toros&nbsp;para <span>todos</span>"),domestic,next).events;
  assert.equal(x.length,1);
  assert.deepEqual([x[0].date,x[0].time,x[0].sourceLocalEndDate,x[0].sourceLocalEndTime,x[0].sourceTimeZone],
    ["2026-12-13","13:10","2026-12-13","14:00","Europe/Madrid"]);
  assert.equal(read(sun("Especial Toros para todos")+sun("No es el programa"),domestic,next).events.length,0);
  assert.equal(read(sun(),domestic,until).events.length,0);
});
test("prioriza parrilla oficial y coalesce dos señales con el mismo intervalo",async()=>{
  const x=await collect(mock({[domestic]:sun(),[andalu]:sun()}),next);
  assert.equal(x.events.length,1);
  assert.equal(x.events[0].source,"Canal Sur");
  assert.deepEqual(x.events[0].channels,["Canal Sur","Canal Sur Andalucía"]);
  assert.deepEqual(x.events[0].scheduleSourceUrls,[domestic,andalu]);
});
test("una ficha de respaldo fechado si el día real aún no aparece; no recicla el viernes",async()=>{
  const x=await collect(mock({[domestic]:notSunday,[andalu]:notSunday}),today);
  assert.equal(x.events.length,1);
  assert.equal(x.events[0].source,"Movistar Plus+");
  assert.deepEqual([x.events[0].date,x.events[0].sourceLocalTime,x.events[0].sourceLocalEndTime],["2026-12-13","13:10","14:00"]);
  assert(x.events[0].scheduleSourceUrls.every(url=>url.includes("movistarplus.es")&&url.endsWith("2026-12-13")));
  assert.equal((await collect(mock({}),until)).events.length,0);
});
test("una parrilla oficial observada que reemplaza o contradice el respaldo prevalece",async()=>{
  assert.equal((await collect(mock({[domestic]:sun("Otro título")}),next)).events.length,0);
  const x=await collect(mock({[domestic]:sun(title,"2026-12-13T12:20Z","2026-12-13T13:10Z")}),next);
  assert.deepEqual(x.events.map(e=>[e.source,e.time]),[["Canal Sur","13:20"]]);
});
test("conserva programas a distintas horas, cuarentena si mismo pase tiene dos cierres",async()=>{
  const x = await collect(mock({[domestic]:sun(),[andalu]:sun(title,"2026-12-13T12:20Z","2026-12-13T13:10Z")}), next);
  assert.deepEqual(x.events.map(e=>e.time),["13:10","13:20"]);
  assert.equal(read(sun()+sun(title,undefined,"2026-12-13T13:10Z"),domestic,next).events.length,0);
});
test("horario de verano y cruce de medianoche no usan desplazamiento fijo",()=>{
  const [x]=read(cel(title,"2027-07-11T21:40Z","2027-07-11T22:15Z"),domestic,Date.parse("2027-07-10T08:00Z")).events;
  assert.deepEqual([x.date,x.time,x.sourceLocalEndDate,x.sourceLocalEndTime],["2027-07-11","23:40","2027-07-12","00:15"]);
});
test("un fragmento del domingo fuera de las 13:10 no es una contradicción",async()=>{
  const early = cel("Informativo","2026-12-13T08:00Z","2026-12-13T08:30Z");
  const x = await collect(mock({[domestic]:early}),next);
  assert.deepEqual(x.events.map(e=>[e.id,e.source,e.eventUrl]),[[
    "toros-para-todos-2026-12-13-1310", "Movistar Plus+",
    "https://www.canalsur.es/television/directo-television/"
  ]]);
  const [official] = (await collect(mock({[domestic]:sun()}),next)).events;
  assert.equal(official.id,x.events[0].id);
});
