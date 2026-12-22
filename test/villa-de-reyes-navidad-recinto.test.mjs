import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { applyVerifiedMixedDecember as apply } from "../scrapers/mixtos-mx-202612.mjs";

const date = "2026-12-25";
const orig = {
  id: "altoromexico-7dd95e99544381", date, time: null, sourceLocalDate: date,
  sourceLocalTime: "16:00", sourceTimeZone: "America/Mexico_City",
  location: "Villa de Reyes (San Luis Potosí) México", status: "confirmed", type: "Novillada",
  contentType: "festejo", deferred: false, breeding: "Marco Garfias", cattleCount: 4,
  participants: ["Gonzalo Macías", "Homero González", "Abraham Guerrero", "Currito de Ojuelos"],
  fieldSources: {type: "Al Toro México", localTime: "Al Toro México"},
};

test("Villa de Reyes: solo incorpora la plaza y su fuente, no cambia el cartel ni la hora", () => {
  const rows = [structuredClone(orig)];
  assert.equal(apply(rows, date), 1);
  const [row] = rows;
  assert.equal(row.plaza, "Plaza de Toros Rodolfo Gaona");
  assert.match(row.fieldSources.plaza, /gonzalo-macias-homero-gonzalez-abraham\.html$/);
  assert.deepEqual({...row, fieldSources: {...row.fieldSources, plaza: undefined}, plaza: undefined},
    {...orig, fieldSources: {...orig.fieldSources, plaza: undefined}, plaza: undefined});
  assert.equal(apply(rows, date), 0);
});

test("Villa de Reyes: no sobreescribe recintos, plazas con fuente o un cartel distinto", () => {
  const cases = [{plaza:"Otro recinto"}, {venue:"Otro recinto"}, {fieldSources:{venue:"Comité"}},
    {fieldSources:{plaza:"Comité"}}, {status:"cancelled"}, {deferred:true}, {sourceLocalTime:"17:00"},
    {breeding:"José Garfias"}, {id:"otro"}, {cattleCount:6},
    {participants:["Gonzalo Macías", "Homero González", "Abraham Guerrero", "Otro"]}];
  for (const change of cases) {
    const row = {...structuredClone(orig), ...change};
    const before = structuredClone(row);
    assert.equal(apply([row], date), 0);
    assert.deepEqual(row, before);
  }
  assert.equal(apply([structuredClone(orig), {...orig, id:"otro"}], date), 0);
  assert.equal(apply([structuredClone(orig)], "2026-12-26"), 0);
});

test("Villa de Reyes: preserva en el cliente web las 16:00 México y el día siguiente en Dubái", () => {
  const rows = [structuredClone(orig)];
  apply(rows, date);
  const source = fs.readFileSync(new URL("../script.js", import.meta.url), "utf8");
  const ctx = vm.createContext({Intl, Date});
  vm.runInContext(source.slice(source.indexOf("function escapeHtml"), source.indexOf("const CHANNEL_LOGOS")), ctx);
  const start = ctx.getEventStartInstant(rows[0]);
  assert.equal(start.toISOString(), "2026-12-25T22:00:00.000Z");
  assert.equal(ctx.getDatePartsInTimeZone(start, "Asia/Dubai"), "2026-12-26");
});
