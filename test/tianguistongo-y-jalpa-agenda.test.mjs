import test from 'node:test';
import assert from 'node:assert/strict';
import {applyVerifiedMixedDecember as apply} from '../scrapers/mixtos-mx-202612.mjs';
const base={status:'confirmed',contentType:'festejo',type:'Corrida de toros',sourceTimeZone:'America/Mexico_City'};
const ti={...base,id:'mundotoro-11069d01090927',date:'2026-12-27',sourceLocalTime:'16:00',
 location:'San Juan Tianguistongo (Estado de México) México',breeding:'Torreón de Cañas',
 participants:['Emilio Cano','Israel Téllez','Antonio Mendoza','Ángel Espinoza Platerito']};
const j={...base,id:'mundotoro-0942a9a058e43f',date:'2027-01-01',sourceLocalTime:'16:30',
 location:'Jalpa (Zacatecas) México',breeding:'José Julián Llaguno',
 participants:['Antonio Ferrera','Antonio Romero','Luis David Adame','Recortadores Mexicanos']};
test('dos fichas exactas conservan horarios, identidades y el resto del día',()=>{
 const control={...j,date:'2027-01-02',id:'otra'};const rows=structuredClone([ti,j,control]);
 assert.equal(apply(rows,'2026-12-22'),2);
 const expected={...ti,type:'Corrida mixta',plaza:'Lienzo Charro Sabino Barrera',cattleCount:4};
 const {fieldSources,...actual}=rows[0];assert.deepEqual(actual,expected);
 assert.ok(Object.values(fieldSources).every(x=>x.endsWith('53308')));
 const {fieldSources:jalpaSources,...jalpa}=rows[1];
 assert.deepEqual(jalpa,{...j,participants:j.participants.slice(0,3),plaza:'Plaza de Toros José Rodríguez Elías',cattleCount:7});
 assert.ok(Object.values(jalpaSources).every(x=>x.endsWith('53101')));
 assert.deepEqual(rows[2],control);assert.equal(apply(rows,'2026-12-22'),0);
});
test('no editar duplicados, cambios de cartel/horario/ganadería, conflictos ni históricos',()=>{
 for(const e of [ti,j]) for(const v of [{id:'otra'},{sourceLocalTime:'19:00'},{status:'postponed'},{breeding:'otra'},{cattleCount:6},{participants:['otro']}]) {
  const x={...e,...v}; assert.equal(apply([x],'2026-12-22'),0);assert.deepEqual(x,{...e,...v});
 }
 assert.equal(apply([ti,{...ti,id:'otra'}],'2026-12-22'),0);
 assert.equal(apply([ti,j],'2027-01-02'),0);
});
