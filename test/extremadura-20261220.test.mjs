import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { seedHistoricalEvents } from "../scrapers/merge.mjs";
import { setVerifiedExtremaduraDec20, shouldSkipExtremaduraDec20Raw } from "../scrapers/extremadura-20261220.mjs";

const id = "canal-extremadura-b00b0798c9e392";
const date = "2026-12-20";
const raw = {
  id, date, time: "13:00", channel: "Canal Extremadura", source: "Canal Extremadura",
  title: "Extremadura Tierra de Toros",
  sourceUrl: "http://www.canalextremadura.es/sites/default/files/file/Programaci%C3%B3n%20Canal%20Extremadura%20TV%20del%2014%20al%2020%20de%20diciembre%20de%202026.pdf",
};
const published = { ...raw, contentType: "programa", status: "confirmed", eventUrl: raw.sourceUrl };
const repeat = { ...published, id: "canal-extremadura-82088175905d20", date: "2026-12-21", time: "01:15" };
const sat = { ...published, id: "sat-slot", channel: "Canal Extremadura Sat", time: "12:59" };

test("mantiene el ID y los enlaces, sin tocar el pase nocturno ni la señal SAT", () => {
  const rows = [published, sat, repeat];
  assert.equal(setVerifiedExtremaduraDec20(rows, date), 1);
  const row = rows[0];
  assert.equal(row.id, id);
  assert.equal(row.eventUrl, raw.sourceUrl);
  assert.deepEqual([row.sourceLocalTime, row.sourceLocalEndTime, row.durationMinutes], ["12:55", "13:57", 62]);
  assert.deepEqual(rows.slice(1), [sat, repeat]);
  assert.equal(setVerifiedExtremaduraDec20(rows, date), 0);
  assert.equal(setVerifiedExtremaduraDec20([published, {...published,id:"duplicate"}], date), 0);
  assert.equal(setVerifiedExtremaduraDec20([{...published,time:"13:05"}], date), 0);
});
test("tras medianoche solo se omite el mismo registro obsoleto si el horario corregido ya está en histórico", () => {
  const rows = [published];
  setVerifiedExtremaduraDec20(rows, date);
  const historical = [];
  seedHistoricalEvents(historical, [{events: rows}], "2026-12-21");
  assert.equal(shouldSkipExtremaduraDec20Raw(raw, historical, "2026-12-21"), true);
  assert.equal(shouldSkipExtremaduraDec20Raw(raw, historical, date), false);
  assert.equal(shouldSkipExtremaduraDec20Raw(raw, [], "2026-12-21"), false);
  assert.equal(shouldSkipExtremaduraDec20Raw({...raw,channel:sat.channel}, historical, "2026-12-21"), false);
  assert.equal(shouldSkipExtremaduraDec20Raw({...raw,time:"13:15"}, historical, "2026-12-21"), false);
});
test("Agenda web: 16:56:59 Dubái sigue En vivo; a las 16:57 acaba", () => {
  const rows = [published];
  setVerifiedExtremaduraDec20(rows, date);
  const code = readFileSync(new URL("../script.js", import.meta.url), "utf8");
  const ctx = vm.createContext({document:{getElementById:()=>null},Intl,Date});
  vm.runInContext(code.slice(0,code.indexOf("function buildTemporalStatusMarkup")),ctx);
  assert.equal(ctx.getTemporalStatus(rows[0],new Date(date+"T12:56:59Z")).key,"live");
  assert.equal(ctx.getTemporalStatus(rows[0],new Date(date+"T12:57:00Z")).key,"finished");
});
