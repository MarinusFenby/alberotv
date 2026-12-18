import assert from 'node:assert/strict';
import test from 'node:test';
import {projectVerifiedSpring2027 as project} from '../scrapers/primavera-carteles-2027.mjs';

const today = '2026-12-18';
const prefix = 'san-agustin-del-guadalix-';
const expected = new Map([
  [prefix + '2027-04-24-novillada-desafio', ['Jesús de la Calzada','Alberto Donaire']],
  [prefix + '2027-04-24-corrida-desafio', ['Sánchez Vara','Damián Castaño','Francisco Montero']],
  [prefix + '2027-04-25-concurso', ['Octavio Chacón','José Cabrera','Cristian Pérez']],
]);
const fresh = () => {const events = []; project(events, today); return events;};
test('3 Puyazos: exact, unique lineups and field provenance on fresh generation', () => {
  const rows = fresh().filter(r => r.id.startsWith(prefix));
  assert.equal(rows.length, 3);
  assert.deepEqual(new Map(rows.map(r => [r.id,r.participants])), expected);
  for (const row of rows) {
    assert.match(row.fieldSources.participants, /^https:\/\/(lavozdeltoro\.es|chicuelinasytafalleras\.com)\//);
    assert.equal(row.televisionUnconfirmed, true);
    assert.equal(row.cattleCount, undefined);
  }
  assert.match(rows[2].breeding, /Valdellán, Fernando Pereira Palha/);
});
test('3 Puyazos: refresh repairs only the three exact rows and is idempotent', () => {
  const original = fresh();
  const seed = structuredClone(original);
  for (const row of seed.filter(r => expected.has(r.id))) {
    row.participants = [];
    delete row.fieldSources.participants;
  }
  assert.equal(project(seed, today), 0);
  assert.deepEqual(seed, original);
  assert.equal(project(seed, today), 0);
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
    project(seed,today);
    assert.deepEqual(seed.slice(0,variants.length),variants);
    assert.equal(seed.filter(x => x.id === row.id).length, variants.filter(x => x.id === row.id).length);
  }
});
