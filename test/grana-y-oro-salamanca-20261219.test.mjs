import { test } from 'node:test';
import assert from 'node:assert/strict';
import { projectVerifiedGranaYOroSalamanca } from '../scrapers/merge.mjs';
const signal = x=>x.channel==='La 8 Salamanca';
test('Salamanca: pases fechados con duración, enlace propio y sin repeticiones inventadas',()=>{
 const rows=[];
 assert.equal(projectVerifiedGranaYOroSalamanca(rows,'2026-12-14'),3);
 assert.deepEqual(rows.filter(signal).map(x=>[x.sourceLocalDate,x.sourceLocalTime,x.sourceLocalEndTime]),[
  ['2026-12-19','15:25','16:30'],['2026-12-20','00:05','01:10'],['2026-12-20','21:25','22:30']
 ]);
 assert.ok(rows.every(x=>x.sourceTimeZone==='Europe/Madrid'&&x.eventUrl.includes('/la8sa/la-8-salamanca')&&x.status==='confirmed'));
 assert.equal(projectVerifiedGranaYOroSalamanca(rows,'2026-12-14'),0);
 assert.equal(projectVerifiedGranaYOroSalamanca([],'2026-12-21'),0);
});
test('La 8 genérica impide duplicar ese pase, La 7 Rioja no',()=>{
 const base=[{id:'generic',title:'Grana y Oro',contentType:'programa',date:'2026-12-19',time:'15:25',channel:'La 8 CyL'},
 {id:'rioja',title:'Grana y Oro',contentType:'programa',date:'2026-12-20',time:'21:25',channel:'La 7 Rioja'}];
 const rows=structuredClone(base);
 assert.equal(projectVerifiedGranaYOroSalamanca(rows,'2026-12-14'),2);
 assert.deepEqual(rows.slice(0,2),base);
 assert.equal(rows.filter(signal).length,2);
});
