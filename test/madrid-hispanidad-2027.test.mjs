import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { projectMadridHispanidad2027 as apply } from "../scrapers/madrid-hispanidad-2027.mjs";

test("only the confirmed Madrid date and Morante; other cartel details remain unknown", () => {
  const rows = [];
  assert.equal(apply(rows, "2026-12-20"), 1);
  const [r] = rows;
  assert.equal(r.id, "las-ventas-2027-10-12-corrida-hispanidad");
  assert.equal(r.sourceLocalDate, "2027-10-12");
  assert.equal(r.sourceTimeZone, "Europe/Madrid");
  assert.deepEqual(r.participants, ["Morante de la Puebla"]);
  assert.equal(r.type, "Corrida de toros");
  assert.equal(r.time, null);
  assert.equal(r.sourceLocalTime, null);
  assert.equal(r.breeding, "");
  assert.equal(r.cattleCount, undefined);
  assert.ok(r.televisionUnconfirmed && !r.televised);
  assert.equal(apply(rows, "2026-12-20"), 0);
  assert.equal(apply([], "2027-10-13"), 0);
});
test("existing venue/date survives, unrelated TV, place and adjacent dates do not block", () => {
  const existing = {id:"existing-ve",date:"2027-10-12",plaza:"Las Ventas",type:"Corrida de toros",time:"18:00"};
  assert.equal(apply([existing], "2026-12-20"), 0);
  assert.equal(existing.time, "18:00");
  assert.equal(apply([
    {...existing, id:"otro",plaza:"Las Ventas",country:"México"},
    {...existing, id:"tv",contentType:"programa"},
    {...existing, id:"otro-dia",date:"2027-10-11"},
  ], "2026-12-20"), 1);
});
test("web client cannot turn the undated hour into a countdown", () => {
  const rows=[]; apply(rows, "2026-12-20");
  const source=fs.readFileSync(new URL("../script.js",import.meta.url),"utf8");
  const context=vm.createContext({Intl, Date});
  vm.runInContext(source.slice(source.indexOf("function escapeHtml"),source.indexOf("const CHANNEL_LOGOS")),context);
  assert.equal(context.hasValidEventTime(rows[0]),false);
  assert.equal(context.getEventStartInstant(rows[0]),null);
});
