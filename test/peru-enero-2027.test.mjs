import test from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedPeruJanuary2027 as project } from "../scrapers/peru-enero-2027.mjs";

test("adds only the exact five poster fixtures with source-local dates and times", () => {
  const rows = [];
  assert.equal(project(rows, "2026-12-24"), 5);
  const [v, p, a] = rows;
  assert.deepEqual(rows.map(e => [e.id, e.sourceLocalDate, e.sourceLocalTime, e.sourceTimeZone]), [
    ["velille-2027-01-01-corrida", "2027-01-01", "14:00", "America/Lima"],
    ["patapampa-2027-01-29-corrida", "2027-01-29", "12:00", "America/Lima"],
    ["atiquipa-2027-01-01-corrida", "2027-01-01", "15:00", "America/Lima"],
    ["san-anton-2027-01-19-corrida", "2027-01-19", "14:00", "America/Lima"],
    ["san-anton-2027-01-20-corrida", "2027-01-20", null, "America/Lima"]
  ]);
  assert.equal(v.plaza, "Plaza de Toros Zenón Montes Montes");
  assert.deepEqual(v.breeding.split(", "), ["Santa Cruz de Costuro", "Guillermo Manrique", "Cóndorsenja", "Kajanuya", "Divina Trinidad", "Victorino Romero"]);
  assert.equal(Object.hasOwn(v, "cattleCount"), false);
  assert.match(v.sourceDescription, /anunciado con alternativa/);
  assert.deepEqual(v.participants, ["Lama de Góngora", "Julio César Baca «Junkal»", "Anderson Baca «Paquirrito»"]);
  assert.deepEqual(p.breeding.split(", "), ["Cuba Romero", "Viña Morada", "Bedregal", "Fause", "Kajanuya"]);
  assert.deepEqual(p.participants, ["Damián Castaño", "Julio César Baca «Junkal»", "Miguel Andrades"]);
  assert.equal(p.cattleCount, 6);
  assert.match(p.sourceDescription, /dos de Cuba Romero/);
  assert.equal(Object.hasOwn(p, "plaza"), false);
  assert.ok(rows.every(e => e.image === null && !e.televised && e.televisionUnconfirmed && !e.result));
  assert.deepEqual(a.participants, ["Gustavo Zúñiga", "Kuntur Alfaro"]);
  assert.equal(a.breeding, "El Salar, Hermanos Navarrete, Comunidad Campesina de Atiquipa");
  assert.equal(a.cattleCount, 4);
  assert.equal(a.type, "Corrida de toros");
  assert.deepEqual(a.sources, ["Perú Taurino"]);
  assert.equal(Object.hasOwn(a, "plaza"), false);
  const once = structuredClone(rows);
  assert.equal(project(rows, "2026-12-24"), 0);
  assert.deepEqual(rows, once);
});

test("preserves external aliases, a same-name place in another province, and historical inputs", () => {
  const rows = [
    {id: "existing", date: "2027-01-01", plaza: "Zenon Montes Montes", country: "Perú"},
    {id: "other-patapampa", date: "2027-01-29", location: "Patapampa (Aymaraes, Apurímac)", country: "Perú"},
    {id: "old-velille", date: "2026-12-11", location: "Velille", country: "Perú"},
    {id: "other-tv", date: "2027-01-29", title: "Patapampa", contentType: "programa"},
    {id: "existing-atiquipa", date: "2027-01-01", location: "Atiquipa (Arequipa)", country: "Perú"}
  ];
  const before = structuredClone(rows);
  assert.equal(project(rows, "2026-12-24"), 3);
  assert.deepEqual(rows.slice(0, 5), before);
  assert.equal(rows.at(5).id, "patapampa-2027-01-29-corrida");
  assert.equal(project([{id:"patapampa", date:"2027-01-29", location:"Patapampa Chumbivilcas"}], "2027-01-21"), 0);
  assert.equal(project([], "2027-01-30"), 0);
});
