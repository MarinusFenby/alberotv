import { test } from "node:test";
import assert from "node:assert/strict";
import { removeVerifiedMeridaGuadalupanaDuplicate as revise } from "../scrapers/merida-guadalupana-verified.mjs";
const old = { id:"mundotoro-055651bbefd673", date:"2026-12-12", location:"Mérida (Yucatán) México",
  country:"México", contentType:"festejo", type:"Corrida de toros", breeding:"La Estancia",
  participants:["David de Miranda","Isaac Fonseca","Luis David Adame"], status:"probable",
  sources:["Mundotoro"], sourceUrl:"https://www.mundotoro.com/carteles-taurinos", time:null };
const good = { ...old, id:"altoromexico-1718a25d15ef7d", date:"2026-12-13", status:"confirmed",
  participants:["David de Miranda","Luis David","Isaac Fonseca"], cattleCount:6,
  sourceLocalDate:"2026-12-13", sourceLocalTime:"16:30", sourceTimeZone:"America/Merida" };
test("retira únicamente el falso sábado, incluidos los dos IDs reales", () => {
  for (const id of [old.id,"altoromexico-709b6b261e610a"]) {
    const elsewhere = {...old,location:"Mérida (Badajoz) España"};
    const otherEvent = {...old, date:"2027-01-01"};
    const rows=[elsewhere,good,{...old,id},otherEvent];
    assert.equal(revise(rows,"2026-12-10"),true);
    assert.deepEqual(rows,[elsewhere,good,otherEvent]);
    assert.equal(rows[1],good);
    assert.equal(revise(rows,"2026-12-10"),false);
  }
});
test("no retira una ficha distinta, con nuevos datos, o sin reemplazo nítido", () => {
  for (const list of [[old],[old,{...good,cattleCount:7}],[{...old,status:"confirmed"},good],
    [{...old,sourceLocalTime:"16:30"},good],[{...old,sources:["Mundotoro","Otra"]},good],
    [{...old,participants:["Otro","Isaac Fonseca","Luis David"]},good],[old,good,{...good,id:"other"}]]) {
    const original=list.slice();
    assert.equal(revise(list,"2026-12-10"),false);
    assert.deepEqual(list,original);
  }
  assert.equal(revise([old,good],"2026-12-14"),false);
});
