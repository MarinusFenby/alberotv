import assert from 'node:assert/strict';
import test from 'node:test';
import {projectVerifiedWinterSummer2027 as add} from '../scrapers/merge.mjs';
test('Seis festejos fechados con sus horas locales y ganaderías, sin festival ni horarios inventados',()=>{
  const rows=[];
  assert.equal(add(rows,'2026-12-11'),6);
  assert.deepEqual(rows.map(x=>[x.sourceLocalDate,x.sourceLocalTime,x.breeding]),[
    ['2027-01-09','16:00','Rancho Seco y Enrique Fraga'],
    ['2027-03-21','11:00','Roland y Rafi Durand'],
    ['2027-07-25','11:00','María Cascón'],
    ['2027-07-25','18:00','Couto de Fornilhos y Dolores Aguirre'],
    ['2027-07-31',null,'Alma Serena'],
    ['2027-08-01',null,'Pedraza de Yeltes']]);
  assert.equal(rows[0].cattleCount,6);
  assert.equal(rows[0].sourceTimeZone,'America/Mexico_City');
  assert.equal(rows[0].time,'23:00');
  assert.ok(rows.slice(1).every(x=>x.sourceTimeZone==='Europe/Paris'&&!x.cattleCount&&!x.participants.length));
  assert.ok(rows.every(x=>!x.televised&&x.televisionUnconfirmed));
  assert.equal(new Set(rows.map(x=>x.id)).size,6);
  assert.equal(add(rows,'2026-12-11'),0);
});
test('Orthez no pisa una sesión existente o cancelada y conserva la otra',()=>{
  const cancelled={id:'municipal',date:'2027-07-25',location:'Orthez (France)',type:'Novillada con picadores',status:'cancelled'};
  const rows=[cancelled];
  assert.equal(add(rows,'2027-07-25'),3);
  assert.equal(rows[0],cancelled);
  assert.equal(rows.filter(x=>x.location.includes('Orthez')).length,2);
  assert.ok(rows.some(x=>x.id==='orthez-2027-07-25-corrida-de-toros'&&x.time==='18:00'));
});
