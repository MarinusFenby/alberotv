import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { projectVerifiedGranaYOroSalamanca, projectVerifiedChristmasWeekendTV } from '../scrapers/merge.mjs';
const signal = x=>x.channel==='La 8 Salamanca';
test('Salamanca: pases fechados con duración, enlace propio y sin repeticiones inventadas',()=>{
 const rows=[];
 assert.equal(projectVerifiedGranaYOroSalamanca(rows,'2026-12-14'),5);
 assert.deepEqual(rows.filter(signal).map(x=>[x.sourceLocalDate,x.sourceLocalTime,x.sourceLocalEndTime]),[
  ['2026-12-19','15:25','16:30'],['2026-12-20','00:05','01:10'],['2026-12-20','21:25','22:30'],
  ['2026-12-27','00:00','01:05'],['2026-12-28','10:30','11:20']
 ]);
 assert.ok(rows.every(x=>x.sourceTimeZone==='Europe/Madrid'&&x.eventUrl.includes('/la8sa/la-8-salamanca')&&x.status==='confirmed'));
 assert.equal(projectVerifiedGranaYOroSalamanca(rows,'2026-12-14'),0);
 assert.equal(projectVerifiedGranaYOroSalamanca([],'2026-12-29'),0);
});
test('La 8 genérica impide duplicar ese pase, La 7 Rioja no',()=>{
 const base=[{id:'generic',title:'Grana y Oro',contentType:'programa',date:'2026-12-19',time:'15:25',channel:'La 8 CyL'},
 {id:'rioja',title:'Grana y Oro',contentType:'programa',date:'2026-12-20',time:'21:25',channel:'La 7 Rioja'}];
 const rows=structuredClone(base);
 assert.equal(projectVerifiedGranaYOroSalamanca(rows,'2026-12-14'),4);
 assert.deepEqual(rows.slice(0,2),base);
 assert.equal(rows.filter(signal).length,4);
});
test('Navidad: conserva el pase de las 21:25 y admite el de medianoche del mismo día',()=>{
 const rows=[];
 assert.equal(projectVerifiedChristmasWeekendTV(rows,'2026-12-23'),4);
 const original=structuredClone(rows);
 assert.equal(projectVerifiedGranaYOroSalamanca(rows,'2026-12-23'),2);
 assert.deepEqual(rows.slice(0,4),original);
 assert.deepEqual(rows.slice(4).map(x=>[x.id,x.sourceLocalEndTime]),[
  ['cyltv-la8-salamanca-grana-y-oro-2026-12-27-0000','01:05'],
  ['cyltv-la8-salamanca-grana-y-oro-2026-12-28-1030','11:20']
 ]);
 const web=fs.readFileSync(new URL('../script.js',import.meta.url),'utf8');
 const ctx=vm.createContext({Intl,Date});
 vm.runInContext(web.slice(web.indexOf('function escapeHtml'),web.indexOf('const CHANNEL_LOGOS')),ctx);
 assert.deepEqual(rows.slice(4).map(x=>ctx.getEventStartInstant(x).toISOString()),[
  '2026-12-26T23:00:00.000Z','2026-12-28T09:30:00.000Z'
 ]);
 assert.ok(rows.every(x=>x.sourceLocalDate!=='2026-12-25'));
 assert.equal(projectVerifiedChristmasWeekendTV(rows,'2026-12-23'),0);
 assert.equal(projectVerifiedGranaYOroSalamanca(rows,'2026-12-23'),0);
});
test('Navidad: la señal genérica a la misma hora no justifica duplicar el pase',()=>{
 const row={id:'generic-midnight',title:'Grana y Oro',contentType:'programa',date:'2026-12-27',time:'00:00',channel:'La 8'};
 const rows=[row];
 assert.equal(projectVerifiedGranaYOroSalamanca(rows,'2026-12-23'),1);
 assert.deepEqual(rows[0],row);
 assert.equal(rows[1].sourceLocalDate,'2026-12-28');
});
