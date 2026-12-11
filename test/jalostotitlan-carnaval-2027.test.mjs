import assert from 'node:assert/strict';
import test from 'node:test';
import {projectVerifiedJalostotitlanCarnaval2027 as add} from '../scrapers/merge.mjs';
test('Jalos: tres festejos de la misma plaza con hora local y cartel independientes',()=>{
 const rows=[];
 assert.equal(add(rows,"2026-12-11"),3);
 assert.deepEqual(rows.map(r=>[r.sourceLocalDate,r.sourceLocalTime,r.sourceTimeZone,r.breeding,r.cattleCount,r.televised]),[
 ["2027-02-07","16:30","America/Mexico_City","La Concepción",6,false],
 ["2027-02-08","16:30","America/Mexico_City","Pepe Garfias",6,false],
 ["2027-02-09","16:30","America/Mexico_City","San Pablo",6,false]]);
 assert.deepEqual(rows.map(r=>r.participants.at(-1)),["Héctor Gutiérrez","Olga Casado","Diego San Román"]);
 assert.equal(add(rows,"2026-12-11"),0);
});
test('Jalos: no pisa otras plazas, ni revive pasados ni cancelados',()=>{
 const autlan={id:'otro',date:'2027-02-09',location:'Autlán (Jalisco)'};
 const cancelled={id:'oficial',sourceLocalDate:'2027-02-08',location:'Jalostotitlán, Jalisco',status:'cancelled'};
 const rows=[autlan,cancelled];
 assert.equal(add(rows,"2027-02-08"),1);
 assert.deepEqual(rows.slice(0,2),[autlan,cancelled]);
 assert.equal(rows[2].id,"jalostotitlan-2027-02-09-carnaval");
});
