import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { projectAireArsouillos2027 as apply } from "../scrapers/aire-arsouillos-2027.mjs";

test("only the May Arsouillos novillada, with the six announced ANB animals", () => {
  const june = {id:"fandino-june",date:"2027-06-20",location:"Aire-sur-l’Adour (Landes) Francia",
    type:"Corrida de toros",breeding:""};
  const rows = [june];
  assert.equal(apply(rows,"2026-12-20"),1);
  const [,r] = rows;
  assert.equal(rows[0],june);
  assert.equal(june.breeding,"");
  assert.equal(r.id,"aire-sur-adour-2027-05-01-novillada-arsouillos");
  assert.equal(r.sourceLocalDate,"2027-05-01");
  assert.equal(r.sourceTimeZone,"Europe/Paris");
  assert.equal(r.breeding,"El Raso de Portillo");
  assert.equal(r.cattleCount,6);
  assert.equal(r.type,"Novillada");
  assert.equal(r.plaza,undefined);
  assert.equal(r.sourceLocalTime,null);
  assert.equal(r.time,null);
  assert.deepEqual(r.participants,[]);
  assert.equal(r.image,null);
  assert.ok(r.televisionUnconfirmed && !r.televised);
  assert.equal(apply(rows,"2026-12-20"),0);
  assert.equal(apply([],"2027-05-02"),0);
});
test("preserves the exact already listed May event, not a similarly named TV show or other day", () => {
  const r={id:"feed-novillada",date:"2027-05-01",location:"Aire-sur-l'Adour",country:"France",
    type:"Novillada con picadores",participants:["Cartel existente"]};
  assert.equal(apply([r],"2026-12-20"),0);
  assert.deepEqual(r.participants,["Cartel existente"]);
  assert.equal(apply([{...r,id:"tv",contentType:"programa"},{...r,id:"yesterday",date:"2027-04-30"}],
    "2026-12-20"),1);
});
test("web client has no event instant until an hour is published", () => {
  const rows=[]; apply(rows,"2026-12-20");
  const source=fs.readFileSync(new URL("../script.js",import.meta.url),"utf8");
  const ctx=vm.createContext({Intl,Date});
  vm.runInContext(source.slice(source.indexOf("function escapeHtml"),source.indexOf("const CHANNEL_LOGOS")),ctx);
  assert.equal(ctx.hasValidEventTime(rows[0]),false);
  assert.equal(ctx.getEventStartInstant(rows[0]),null);
});
