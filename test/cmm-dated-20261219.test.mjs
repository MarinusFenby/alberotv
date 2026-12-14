import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import {projectVerifiedCmmDec19And20} from '../scrapers/merge.mjs';
const entries=()=>{const rows=[]; assert.equal(projectVerifiedCmmDec19And20(rows,'2026-12-14'),9);return rows;};
test('CMM: nueve pases fechados, sin duplicar los consecutivos ni inventar otros',()=>{
 const rows=entries();
 assert.deepEqual(rows.map(x=>[x.date.slice(-2),x.time,x.sourceLocalEndTime,x.durationMinutes]),[
  ['19','07:30','08:00',30],['19','08:00','08:30',30],['19','11:45','12:15',30],['19','12:15','12:45',30],['19','12:45','13:30',45],['19','17:45','20:00',135],
  ['20','07:30','08:00',30],['20','08:00','08:30',30],['20','17:15','20:00',165]]);
 assert.ok(rows.every(x=>x.contentType==='programa' && x.status==='confirmed' && x.eventUrl==='https://www.cmmplay.es/live/469/Television'));
 assert.equal(new Set(rows.map(x=>x.id)).size,9);
 assert.equal(projectVerifiedCmmDec19And20(rows,'2026-12-14'),0);
 assert.equal(projectVerifiedCmmDec19And20([],'2026-12-21'),0);
});
test('CMM: conserva el ID del lector; no toca otros canales ni un horario con conflicto',()=>{
 const original={id:'lector',date:'2026-12-19',time:'07:30',channel:'CMM',title:'NUESTRO CAMPO BRAVO (2008)',contentType:'programa',status:'confirmed'};
 const another={...original,id:'otro',channel:'Otro'};
 const conflict={...original,id:'conflicto',time:'08:00',sourceLocalEndTime:'09:00'};
 const rows=[original,another,conflict];
 assert.equal(projectVerifiedCmmDec19And20(rows,'2026-12-14'),7);
 assert.equal(rows[0].id,'lector'); assert.equal(rows[0].durationMinutes,30);
 assert.deepEqual(rows.slice(1,3),[another,conflict]);
});
test('CMM: los dos resúmenes pasan a Finalizado a las 23:00 en Dubái, no antes',()=>{
 const code=readFileSync(new URL('../script.js',import.meta.url),'utf8');
 const context=vm.createContext({document:{getElementById:()=>null},Intl,Date});
 vm.runInContext(code.slice(0,code.indexOf('function buildTemporalStatusMarkup')),context);
 for(const row of entries().filter(x=>x.durationMinutes>100)){
  const status=t=>context.getTemporalStatus(row,new Date(row.date+'T'+t+'Z')).key;
  assert.equal(status('18:59:59'),'live');
  assert.equal(status('19:00:00'),'finished');
 }
});
