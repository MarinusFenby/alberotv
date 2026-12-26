import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {projectVerifiedWinterSummer2027,projectVerifiedJalostotitlanCarnaval2027,preserveVerifiedMixedMx2027 as fix} from '../scrapers/merge.mjs';
const raw=JSON.parse(readFileSync(new URL('./fixtures/mx-2027-generic-mixtos.json',import.meta.url)));
const day='2026-12-12';
test('Las dos fichas reales conservan su clasificación mixta tras regenerar sin duplicarlas',()=>{
 const rows=structuredClone(raw);
 projectVerifiedWinterSummer2027(rows,day);
 projectVerifiedJalostotitlanCarnaval2027(rows,day);
 const projected=structuredClone(rows);
 assert.equal(fix(rows,day),2);
 for(const [i,r] of rows.entries()){
   if(i>=2) assert.deepEqual(r,projected[i]);
   else {
     assert.equal(r.type,'Festejo mixto');
     assert.match(r.fieldSources.type,/^https:/);
     const expected = raw[i].id === "altoromexico-57b6a272f8aa8a"
       ? {...raw[i],plaza:"Plaza de Toros Fermín Espinosa «Armillita»",
         fieldSources:{...raw[i].fieldSources,plaza:"https://www.altoromexico.com/index.php?acc=noticiad&id=53296"}}
       : raw[i];
     assert.deepEqual({...r,type:expected.type,fieldSources:{...r.fieldSources,type:expected.fieldSources.type}},expected);
     assert.equal(rows.filter(x=>x.location===r.location&&x.date===r.date).length,1);
   }
 }
 assert.equal(fix(rows,day),0);
});
test('No modifica otras fechas, cancelaciones, ID ambiguo ni cambios de cartel',()=>{
 for(const extra of [{status:'cancelled'},{participants:['Otro cartel']},{date:'2027-02-11',sourceLocalDate:'2027-02-11'},{id:'otra-corrida'},{location:'Otro recinto'}]){
  const rows=[{...raw[0],...extra}];const clone=structuredClone(rows);
  assert.equal(fix(rows,day),0);assert.deepEqual(rows,clone);
 }
 assert.equal(fix([structuredClone(raw[0]),structuredClone(raw[0])],day),0);
});
