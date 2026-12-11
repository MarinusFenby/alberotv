import test from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedSpring2027 as add } from "../scrapers/primavera-carteles-2027.mjs";
const today = "2026-12-10";
const cards = () => { const data = []; add(data, today); return data; };
test("doce sesiones distintas; dos horarios de Vic por día, no una sola ficha por fecha", () => {
  const events = cards();
  assert.equal(events.length, 12);
  assert.equal(new Set(events.map(e => e.id)).size, 12);
  assert.equal(add(events, today), 0);
  assert.deepEqual(events.filter(e => e.country === "Francia").map(e => e.sourceLocalTime),
    ["11:00", "18:00", "11:00", "18:00", "11:00", "17:00"]);
  assert.ok(events.every(e => e.televised === false && e.televisionUnconfirmed && e.status === "confirmed" && !e.image));
});
test("el cartel oficial sitúa a Pablo solo como ganadero y anuncia seis ambos días", () => {
  const [sat, sun, charity] = cards();
  assert.equal(sat.cattleCount, 6);
  assert.deepEqual(sun.participants, ["Sergio Galán", "Lea Vicens", "Guillermo Hermoso de Mendoza"]);
  assert.equal(sun.breeding, "Pablo Hermoso de Mendoza");
  assert.equal(sun.cattleCount, 6);
  assert.deepEqual(charity.participants, ["Morenito de Aranda"]);
  assert.equal(charity.breeding.split(", ").length, 6);
});
test("no sobrescribe correcciones ni completa detalles que aún no ha anunciado el club", () => {
  const other = {id:"independent", date:"2027-05-15", location:"Arènes Joseph Fourniol", time:"18:00", type:"Corrida de toros", participants:["Publicado"]};
  const rows = [other];
  assert.equal(add(rows,today),11);
  assert.equal(rows[0],other);
  const morning = rows.find(e => e.id === "vic-fezensac-2027-05-17-sin-picadores");
  assert.equal(morning.breeding,"");
  assert.equal(morning.cattleCount,undefined);
  assert.deepEqual(morning.participants,[]);
  assert.equal(add([],"2027-05-18"),0);
});
test("Vic del 16: concurso y corrida conservan tipos distintos y categoría de plaza", () => {
  const events = cards().filter(e => e.id.startsWith("vic-") && e.date === "2027-05-16");
  const [competition, evening] = events;
  assert.equal(competition.type, "Corrida de toros (concurso de ganaderías)");
  assert.equal(competition.category, evening.type);
  assert.notEqual(competition.type, evening.type);
  assert.equal(competition.sourceLocalTime, "11:00");
  assert.equal(evening.sourceLocalTime, "18:00");
  assert.equal(evening.breeding, "Pallarés");
  assert.equal(evening.cattleCount, 6);
});
