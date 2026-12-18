import test from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedPoccohuancaSecondCard as add } from "../scrapers/merge.mjs";

test("el 18 no hereda nada del cartel del 19 ni inventa hora o número", () => {
  const birthday = {id:"pocohuanca-2026-12-19-corrida", sourceLocalDate:"2026-12-19",
    location:"Pocohuanca (Apurímac) Perú", participants:["Pepe Moral"], sourceLocalTime:"14:00", cattleCount:6};
  const rows = [birthday];
  assert.equal(add(rows, "2026-12-18"), 1);
  assert.strictEqual(rows[0], birthday);
  const e = rows[1];
  assert.deepEqual([e.sourceLocalDate,e.sourceLocalTime,e.sourceTimeZone,e.type,e.breeding],
    ["2026-12-18",null,"America/Lima","Festejo mixto","Iván Rodríguez y Huancani"]);
  assert.deepEqual(e.participants, ["Francisco Javier Rodríguez","César Maldonado","Alberto Maldonado «El Beto»","Gabriel Marcilla"]);
  assert.ok(!e.cattleCount && !e.fieldSources.localTime && !e.televised);
  assert.equal(add(rows,"2026-12-18"),0);
  assert.equal(add([],"2026-12-19"),0);
});

test("no duplica el festejo de otro lector con la grafía Pocohuanca", () => {
  const existing={id:"reader",date:"2026-12-19",sourceLocalDate:"2026-12-18",location:"Pocohuanca (Apurímac) Perú"};
  const rows=[existing];
  assert.equal(add(rows,"2026-12-18"),0);
  assert.strictEqual(rows[0],existing);
});
