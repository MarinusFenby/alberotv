import test from 'node:test';
import assert from 'node:assert/strict';
import {projectVerifiedAndaluciaTvDec14 as add,eventMatchScore} from '../scrapers/merge.mjs';
const title='Toros para Todos';
const night={id:'andalucia-tv-toros-para-todos-2026-12-14-0135',title,contentType:'programa',date:'2026-12-14',time:'01:35',channel:'Andalucía Televisión'};
const sunday={id:'toros-para-todos-2026-12-13-1310',title,contentType:'programa',date:'2026-12-13',time:'13:10',channel:'Canal Sur',channels:['Canal Sur','Canal Sur Andalucía']};
test('ATV añade 13:00 del día 14 sin tocar el pase de madrugada ni el domingo',()=>{
 const rows=[night,sunday];assert.equal(add(rows,'2026-12-11'),1);
 const mid=rows[2];assert.deepEqual(rows.slice(0,2),[night,sunday]);
 assert.deepEqual([mid.channel,mid.sourceLocalDate,mid.sourceLocalTime,mid.sourceLocalEndTime,mid.sourceTimeZone],['Andalucía Televisión','2026-12-14','13:00','13:55','Europe/Madrid']);
 assert.equal(mid.eventUrl,null);assert.match(mid.sourceUrl,/andalucia-television-75\/$/);
 assert.equal(eventMatchScore(mid,night),0);
 assert.equal(eventMatchScore(mid,{...mid,channel:'Canal Sur Andalucía'}),0);
 assert.equal(add(rows,'2026-12-11'),0);
});
test('No duplica el pase si lo aporta otra fuente ni revive fechas anteriores',()=>{
 assert.equal(add([{...night,id:'oficial',time:'13:00'}],'2026-12-11'),0);
 assert.equal(add([],'2026-12-15'),0);
});
