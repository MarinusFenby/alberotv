import test from "node:test";
import assert from "node:assert/strict";
import {projectVerifiedSpring2027} from "../scrapers/primavera-carteles-2027.mjs";

const select = rows => rows.filter(r => r.id.startsWith("san-agustin-del-guadalix-2027-04-"));
test("3 Puyazos: dos festejos separados el sábado y corrida concurso el domingo", () => {
  const rows = [];
  projectVerifiedSpring2027(rows,"2026-12-11");
  const after = select(rows);
  assert.deepEqual(after.map(r => [r.sourceLocalDate,r.sourceLocalTime,r.type]), [
    ["2027-04-24","12:00","Novillada con picadores"],
    ["2027-04-24","18:30","Corrida de toros"],
    ["2027-04-25","12:00","Corrida de toros (concurso de ganaderías)"]
  ]);
  assert.deepEqual(after.map(r=>r.breeding), [
    "La Jotera, Juan Vicente Mora",
    "Prieto de la Cal, Reta de Casta Navarra",
    "Juan Luis Fraile, Barcial, Baltasar Ibán, Dolores Aguirre, Valdellán, Fernando Pereira Palha"
  ]);
  assert.equal(new Set(after.map(r=>r.id)).size,3);
  assert.deepEqual(after.map(r => r.participants), [
    ["Jesús de la Calzada", "Alberto Donaire"],
    ["Sánchez Vara", "Damián Castaño", "Francisco Montero"],
    ["Octavio Chacón", "José Cabrera", "Cristian Pérez"],
  ]);
  for (const r of after) {
    assert.match(r.fieldSources.participants, /^https:\/\/(lavozdeltoro\.es|chicuelinasytafalleras\.com)\//);
    assert.equal(r.sourceTimeZone,"Europe/Madrid");
    assert.equal(r.cattleCount,undefined);
    assert.equal(r.televisionUnconfirmed,true);
    assert.equal(r.televised,false);
  }
  projectVerifiedSpring2027(rows,"2026-12-11");
  assert.equal(select(rows).length,3);
});
test("Un cartel de la mañana no oculta el desafío de la tarde", () => {
  const existing = {id:"cartel-organizador",date:"2027-04-24",time:"12:00",type:"Novillada con picadores",location:"San Agustín del Guadalix"};
  const rows = [existing];
  projectVerifiedSpring2027(rows,"2026-12-11");
  assert.deepEqual(select(rows).map(r=>r.sourceLocalTime), ["18:30","12:00"]);
  assert.strictEqual(rows[0],existing);
});

const today = '2026-12-18';
const prefix = 'san-agustin-del-guadalix-';
const expected = new Map([
  [prefix + '2027-04-24-novillada-desafio', ['Jesús de la Calzada','Alberto Donaire']],
  [prefix + '2027-04-24-corrida-desafio', ['Sánchez Vara','Damián Castaño','Francisco Montero']],
  [prefix + '2027-04-25-concurso', ['Octavio Chacón','José Cabrera','Cristian Pérez']],
]);
const fresh = () => {const events = []; projectVerifiedSpring2027(events, today); return events;};
test('3 Puyazos: refresh repairs only the three exact rows and is idempotent', () => {
  const original = fresh();
  const seed = structuredClone(original);
  for (const row of seed.filter(r => expected.has(r.id))) {
    row.participants = [];
    delete row.fieldSources.participants;
  }
  assert.equal(projectVerifiedSpring2027(seed, today), 0);
  assert.deepEqual(seed, original);
  assert.equal(projectVerifiedSpring2027(seed, today), 0);
  assert.deepEqual(seed, original);
});
test('3 Puyazos: do not overwrite replacements, protected fields, wrong sessions or duplicates', () => {
  const row = fresh().find(r => expected.has(r.id));
  const base = {...row, participants: [], fieldSources: {}};
  for (const variants of [
    [{...base, participants: ['Sustituto']}], [{...base, status:'cancelled'}],
    [{...base, sourceLocalTime:'13:00'}], [{...base, fieldSources:{participants:'another source'}}],
    [base, structuredClone(base)], [{...base,id:'imported-by-another-reader'}],
  ]) {
    const seed = structuredClone(variants);
    projectVerifiedSpring2027(seed,today);
    assert.deepEqual(seed.slice(0,variants.length),variants);
    assert.equal(seed.filter(x => x.id === row.id).length, variants.filter(x => x.id === row.id).length);
  }
});
