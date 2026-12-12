import test from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedWeekendTV, refineExtremaduraWeekendTV } from "../scrapers/tv-taurina-20261213.mjs";

test("publica cinco pases con distinta señal, fecha civil y final, sin repetirlos", () => {
  const rows = [];
  assert.equal(projectVerifiedWeekendTV(rows, "2026-12-10"), 5);
  assert.deepEqual(rows.map(x=>[x.channel,x.sourceLocalDate,x.sourceLocalTime,x.sourceLocalEndTime]), [
    ["Canal Extremadura","2026-12-13","12:55","13:57"], ["Canal Extremadura Sat","2026-12-13","12:59","13:57"],
    ["Canal Extremadura","2026-12-14","01:25","02:25"], ["Canal Extremadura Sat","2026-12-14","01:25","02:25"],
    ["Andalucía Televisión","2026-12-14","01:35","02:20"]]);
  assert.ok(rows.every(x=>x.type === "Programa taurino" && x.sourceTimeZone === "Europe/Madrid"));
  assert.equal(projectVerifiedWeekendTV(rows, "2026-12-10"), 0);
});
test("respeta el pase fechado y un cambio horario de la cadena sin borrar la otra señal", () => {
  const official = {contentType:"programa", title:"Tierra de toros", channel:"Canal Extremadura", date:"2026-12-13",time:"13:00"};
  const existing = {contentType:"programa", title:"Toros para Todos", channel:"Canal Sur", date:"2026-12-13",time:"13:10"};
  const rows = [official,existing];
  assert.equal(projectVerifiedWeekendTV(rows, "2026-12-13"),4);
  assert.equal(rows[0],official);
  assert.equal(rows[1],existing);
});
test("no proyecta pases pasados ni otro domingo",()=> {
  assert.equal(projectVerifiedWeekendTV([], "2026-12-14"),3);
  assert.equal(projectVerifiedWeekendTV([], "2026-12-20"),0);
});

test("ajusta las filas de la parrilla doméstica sin unirlas con SAT ni enlazar a un PDF", () => {
  const pdf = "http://www.canalextremadura.es/sites/default/files/file/Programaci%C3%B3n%20Canal%20Extremadura%20TV%20del%207%20al%2013%20de%20diciembre%20de%202026.pdf";
  const base = { contentType: "programa", status: "confirmed", title: "Extremadura Tierra de Toros",
    channel: "Canal Extremadura", sourceUrl: pdf, eventUrl: pdf };
  const saturdayGrid = [
    { ...base, id: "canal-extremadura-46b4060fd16a89", date: "2026-12-13", time: "13:00" },
    { ...base, id: "canal-extremadura-95dff690f56c9a", date: "2026-12-14", time: "01:15" },
  ];
  assert.equal(projectVerifiedWeekendTV(saturdayGrid, "2026-12-12"), 3);
  const extremadura = saturdayGrid.filter(r => r.channel.startsWith("Canal Extremadura"));
  assert.equal(new Set(extremadura.map(r => r.id)).size, 4);
  assert.deepEqual(extremadura.map(r => [r.sourceLocalTime, r.sourceLocalEndTime]),
    [["12:55", "13:57"], ["01:25", "02:25"], ["12:59", "13:57"], ["01:25", "02:25"]]);
  assert.ok(extremadura.every(r => r.eventUrl === "https://www.canalextremadura.es/directo/television"));
  assert.equal(extremadura[0].sourceUrl, pdf);
  assert.equal(refineExtremaduraWeekendTV(saturdayGrid, "2026-12-12"), 0);
  const conflict = [{ ...saturdayGrid[0], time: "13:20", sourceLocalTime: "13:20", eventUrl: pdf }];
  assert.equal(refineExtremaduraWeekendTV(conflict, "2026-12-12"), 0);
  assert.equal(conflict[0].time, "13:20");
});
