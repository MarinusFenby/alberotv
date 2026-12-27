import test from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedSpring2027 as add } from "../scrapers/primavera-carteles-2027.mjs";
const today = "2026-12-10";
const cards = () => { const data = []; add(data, today); return data; };
test("dieciséis sesiones distintas; dos horarios de Vic por día, no una sola ficha por fecha", () => {
  const events = cards();
  assert.equal(events.length, 16);
  assert.equal(new Set(events.map(e => e.id)).size, 16);
  assert.equal(add(events, today), 0);
  assert.deepEqual(events.filter(e => e.id.startsWith("vic-")).map(e => e.sourceLocalTime),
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
  assert.equal(add(rows,today),15);
  assert.equal(rows[0],other);
  const morning = rows.find(e => e.id === "vic-fezensac-2027-05-17-sin-picadores");
  assert.equal(morning.breeding,"");
  assert.equal(morning.cattleCount,undefined);
  assert.deepEqual(morning.participants,[]);
  assert.equal(add([],"2027-07-19"),0);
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

test("binds two existing irons to the exact source cartels and preserves the other names", () => {
  const rows = [];
  add(rows, "2026-12-18");
  const v = rows.find(row => row.id === "villaseca-de-la-sagra-2027-03-20-corrida-benefica");
  const f = rows.find(row => row.id === "vic-fezensac-2027-05-16-concurso");
  assert.equal(v.breeding, "Adolfo Martín, Baltasar Ibán, Cebada Gago, Hijos de Celestino Cuadri Vides, Fuente Ymbro, Peñajara");
  assert.equal(f.breeding, "Saltillo, Juan Luis Fraile, Barcial, Samuel Flores, Araúz de Robles, Valdellán");
  const before = structuredClone(rows);
  v.breeding = v.breeding.replace("Hijos de Celestino Cuadri Vides", "Herederos de Celestino Cuadri");
  f.breeding = f.breeding.replace("Juan Luis Fraile", "Fraile");
  const other = {...f, id: "ad-hoc", breeding: "Fraile", sourceLocalTime: "18:00"};
  const conflict = {...f, breeding: "Fraile, otro hierro"};
  const drift = {...v, sourceUrl: "https://example.com/nuevo-cartel"};
  add([...rows, other], "2026-12-18");
  assert.deepEqual(rows,before);
  assert.equal(other.breeding,"Fraile");
  for (const untouched of [conflict,drift]) {
    const original = {...untouched};
    add([untouched], "2026-12-18");
    assert.deepEqual(untouched,original);
  }
  add(rows, "2026-12-18");
  assert.deepEqual(rows,before);
});

test("Céret: cuatro sesiones oficiales, horas locales y ningún cartel o dato supuesto", () => {
  const rows = [{id:"bayonne-2027-07-17-corrida", date:"2027-07-17", location:"Bayonne (Francia)"}];
  const sentinel = structuredClone(rows[0]);
  assert.equal(add(rows,"2027-07-17"),4);
  assert.deepEqual(rows[0],sentinel);
  const sessions = rows.slice(1);
  assert.deepEqual(sessions.map(e=>[e.date,e.sourceLocalTime,e.type,e.breeding,e.cattleCount]), [
    ["2027-07-17","11:00","Novillada","São Martinho",4],
    ["2027-07-17","18:00","Corrida de toros","Reta de Casta Navarra, Dias Coutinho",undefined],
    ["2027-07-18","11:00","Novillada","Isaías y Tulio Vázquez",4],
    ["2027-07-18","18:00","Corrida de toros","José Escolar Gil",undefined],
  ]);
  assert.ok(sessions.every(e=>e.sourceTimeZone==="Europe/Paris" && !e.participants.length && !e.televised && e.televisionUnconfirmed));
  assert.equal(add(rows,"2027-07-17"),0);
  const independent = {...sessions[0],id:"independiente",participants:["Cartel ya publicado"]};
  const duplicate = [independent];
  assert.equal(add(duplicate,"2027-07-17"),3);
  assert.deepEqual(duplicate[0],independent);
  assert.equal(duplicate.filter(e=>e.sourceLocalDate==="2027-07-17").length,2);
});

test("Illescas, 13 de marzo: solo cartel y fuente; preserva los rejones del 14", () => {
  const events = cards(), before = structuredClone(events);
  assert.deepEqual(before[0].participants, ["Alejandro Talavante","Juan Ortega","Roca Rey"]);
  const source = "https://www.maxitoro.com/actualidad/cesar-jimenez-reaparece-en-illescas-13-marzo-sustituyendo-roca-rey-559";
  assert.equal(add(events,"2026-12-27"),0);
  assert.deepEqual(events[0],{...before[0],participants:["Alejandro Talavante","Juan Ortega","César Jiménez"],
    fieldSources:{...before[0].fieldSources,participants:source}});
  assert.deepEqual(events.slice(1),before.slice(1));
  assert.equal(add(events,"2026-12-27"),0);
  const regen = []; add(regen,"2026-12-27");
  assert.deepEqual(regen,events);
});

test("Illescas: no sobrescribe otra fuente, cartel o doble identidad", () => {
  const original = cards()[0];
  const variations = [{participants:["Otro","Juan Ortega","Roca Rey"]},{breeding:"Otro hierro"},
    {fieldSources:{...original.fieldSources,participants:"Otra fuente"}},{status:"postponed"},
    {sourceLocalTime:"18:00"},{sourceLocalTime:null},{plaza:"Otro recinto"},{deferred:true}];
  for (const diff of variations) {
    const row = {...structuredClone(original),...diff}, before=structuredClone(row);
    const list=[row]; add(list,"2026-12-27");
    assert.deepEqual(row,before);
    assert.equal(list.filter(r=>r.id===original.id).length,1);
  }
  const both=[structuredClone(original),{...structuredClone(original),id:"otro"}];
  const before=structuredClone(both);
  add(both,"2026-12-27");
  assert.deepEqual(both.slice(0,2),before);
});
