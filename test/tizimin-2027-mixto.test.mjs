import assert from 'node:assert/strict';
import test from 'node:test';
import {preserveVerifiedMixedMx2027 as fix,fillVerifiedTiziminBreeding2027 as fill} from '../scrapers/merge.mjs';
const date='2027-01-03';
const jan3={id:'altoromexico-1be6d32444219a',date,sourceLocalDate:date,sourceLocalTime:'16:00',
 sourceTimeZone:'America/Merida',location:'Tizimín (Yucatán) México',cattleCount:4,breeding:'',
 type:'Corrida de toros',contentType:'festejo',status:'confirmed',
 participants:['Pablo Hermoso de Mendoza','Leo Valadez'],fieldSources:{localTime:'Al Toro México'}};
const jan17={...jan3,id:'altoromexico-16a406962c5f70',date:'2027-01-17',sourceLocalDate:'2027-01-17',
 breeding:'San Martín de Porres',participants:['Hernán Ondarza','Uriel Moreno El Zapata','Paco Rocha','Antonio García El Chihuahua']};
const timucuy={...jan3,id:'timucuy-2027-01-03-novillada-mixta',location:'Timucuy (Yucatán) México',cattleCount:3};
const jan17Source='https://suertematadortoros.com/blog/2026/11/25/presentan-los-carteles-de-los-festejos-taurinos-en-tizimin-yucatan/';
const jan17Mixed={...jan17,type:'Festejo mixto',fieldSources:{...jan17.fieldSources,type:jan17Source}};
test('Los dos carteles exactos de Tizimín cambian solo de tipo y procedencia',()=>{
 const rows=structuredClone([jan3,jan17,timucuy]);
 assert.equal(fix(rows,'2026-12-17'),2);
 assert.deepEqual(rows[0],{...jan3,type:'Festejo mixto',fieldSources:{...jan3.fieldSources,type:'https://www.peninsulataurina.com/2026/11/conozca-los-carteles-de-la-feria-de.html'}});
 assert.deepEqual(rows.slice(1),[jan17Mixed,timucuy]);
 assert.equal(fix(rows,'2026-12-17'),0);
});
test('No cambia un cartel sustituido, cancelado, duplicado ni una fecha pasada',()=>{
 for(const [entries,today] of [
  [[{...jan3,participants:['Otro','Leo Valadez']}],'2026-12-17'],
  [[{...jan3,status:'cancelled'}],'2026-12-17'],
  [[jan3,jan3],'2026-12-17'],
  [[jan3],'2027-01-04']
 ]){
  const rows=structuredClone(entries);
  assert.equal(fix(rows,today),0);
  assert.deepEqual(rows,entries);
 }
});

test('Añade La Estancia solo al cartel exacto ya corregido, sin cambiar el 17 ni Timucuy',()=>{
 const rows=structuredClone([jan3,jan17,timucuy]);
 assert.equal(fill(rows,'2026-12-20'),0);
 assert.equal(fix(rows,'2026-12-20'),2);
 const expected=structuredClone(rows);
 expected[0].breeding='La Estancia';
 expected[0].fieldSources.breeding='https://www.peninsulataurina.com/2026/12/la-estancia-lidiara-en-la-feria-de.html';
 assert.equal(fill(rows,'2026-12-20'),1);
 assert.deepEqual(rows,expected);
 assert.equal(fill(rows,'2026-12-20'),0);
});
test('No sobrescribe otra fuente, una sustitución o una ficha ambigua o pasada',()=>{
 const target={...jan3,type:'Festejo mixto'};
 for(const patch of [{breeding:'Otra'},{fieldSources:{breeding:'otra fuente'}},{cattleCount:5},
  {sourceLocalTime:'17:00'},{sourceTimeZone:'Europe/Madrid'},{status:'cancelled'},{deferred:true},
  {participants:['Otra persona','Leo Valadez']},{sourceLocalDate:'2027-01-17'}]){
  const row={...target,...patch};const before=structuredClone(row);
  assert.equal(fill([row],'2026-12-20'),0);assert.deepEqual(row,before);
 }
 assert.equal(fill([target,target],'2026-12-20'),0);
 assert.equal(fill([target],'2027-01-04'),0);
});

test('La ficha del 17 respeta ID, fecha, cartel, localidad, estado y duplicados',()=>{
 for (const patch of [{date:'2027-01-18',sourceLocalDate:'2027-01-18'},
  {participants:['Otro','Uriel Moreno El Zapata','Paco Rocha','Antonio García El Chihuahua']},
  {status:'postponed'}, {location:'Motul (Yucatán) México'}, {id:'otro-evento'}]) {
  const events=[{...jan17,...patch}]; const before=structuredClone(events);
  assert.equal(fix(events,'2026-12-24'),0); assert.deepEqual(events,before);
 }
 assert.equal(fix([jan17,jan17],'2026-12-24'),0);
 assert.equal(fix([jan17],'2027-01-18'),0);
});
