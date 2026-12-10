import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const source = await readFile(new URL('../scrapers/canalextremadura.mjs', import.meta.url), 'utf8');
const beforeDependencies = source.indexOf('async function findWeeklyPdf');
const moduleSource = source.slice(0, beforeDependencies).replace(/^import .*$/gm, '') + '\nexport { parseWeekDates };';
const { assertCurrentGrid: guard, parseWeekDates: parse } = await import('data:text/javascript;base64,' + Buffer.from(moduleSource).toString('base64'));
const range = (s) => parse(encodeURI('https://www.canalextremadura.es/' + s + '.pdf'), '');
const old = 'Programación Canal Extremadura TV del 23 al 29 de noviembre de 2026.v2';
const sat = 'Programación Canal internacional EX+ del 30 de noviembre al 6 de diciembre de 2026';
const current = 'Programación Canal Extremadura TV del 7 al 13 de diciembre de 2026';
const next = 'Programación Canal Extremadura TV del 14 al 20 de diciembre de 2026';
const at = new Date('2026-12-09T04:14:02Z');
test('rechaza la parrilla doméstica de noviembre aunque se descargue ahora', () => assert.throws(() => guard(range(old), at), /2026-12-09.*2026-11-23 a 2026-11-29/));
test('rechaza asimismo la parrilla SAT pasada', () => assert.throws(() => guard(range(sat), at), /2026-11-30 a 2026-12-06/));
test('acepta los siete días de la semana corriente', () => assert.doesNotThrow(() => guard(range(current), at)));
test('una parrilla futura no sustituye la cobertura de hoy', () => assert.throws(() => guard(range(next), at), /no cubre/));
test('usa medianoche de Madrid, no UTC', () => {
  assert.doesNotThrow(() => guard(range(sat), new Date('2026-12-06T22:59:59Z')));
  assert.throws(() => guard(range(sat), new Date('2026-12-06T23:00:00Z')), /2026-12-07/);
  assert.doesNotThrow(() => guard(range(current), new Date('2026-12-06T23:00:00Z')));
});
test('la barrera va antes de extraer filas, generar datos frescos o escribir', () => {
 const main=source.slice(source.indexOf('export async function main'));
 const i=main.indexOf('assertCurrentGrid(dates)');
 assert.ok(i>0 && i < main.indexOf('const events') && i < main.indexOf('updatedAt:') && i < main.indexOf('await fs.writeFile'));
});

