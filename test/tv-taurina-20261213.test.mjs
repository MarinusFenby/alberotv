import test from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedWeekendTV } from "../scrapers/tv-taurina-20261213.mjs";

test("publica cinco pases con distinta señal, fecha civil y final, sin repetirlos", () => {
  const rows = [];
  assert.equal(projectVerifiedWeekendTV(rows, "2026-12-10"), 5);
  assert.deepEqual(rows.map(x=>[x.channel,x.sourceLocalDate,x.sourceLocalTime,x.sourceLocalEndTime]), [
    ["Canal Extremadura","2026-12-13","12:55","13:57"], ["Canal Extremadura Sat","2026-12-13","12:59","13:57"],
    ["Canal Extremadura","2026-12-14","01:15","02:15"], ["Canal Extremadura Sat","2026-12-14","01:25","02:25"],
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
