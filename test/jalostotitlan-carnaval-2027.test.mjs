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
test("Jalos: rellena exclusivamente plaza y fuente de tres jornadas exactas en web y API",()=>{
 const specs=[
 ["07","altoromexico-e9aa583c8326b0","La Concepción","Corrida de toros",["Emilio de Justo","Octavio García El Payo","Héctor Gutiérrez"]],
 ["08","altoromexico-57b883dff90052","José Garfias","Festejo mixto",["Luis David","Bruno Aloi","Olga Casado"]],
 ["09","altoromexico-57b6a272f8aa8a","San Pablo","Festejo mixto",["Emiliano Gamero","David de Miranda","Diego San Román"]]
 ];
 for (const web of [false,true]) {
   const rows=specs.map(([d,id,breeding,type,participants])=>({id:web?id:`jalostotitlan-2027-02-${d}-carnaval`,
     date:`2027-02-${d}`,sourceLocalDate:`2027-02-${d}`,sourceLocalTime:"16:30",sourceTimeZone:"America/Mexico_City",
     location:"Jalostotitlán (Jalisco) México",status:"confirmed",contentType:"festejo",breeding,type,participants,
     cattleCount:6,fieldSources:{type:"fuente original"}}));
   const initial=structuredClone(rows);
   assert.equal(add(rows,"2026-12-26"),0);
   assert.deepEqual(rows,initial.map(row=>({...row,plaza:"Plaza de Toros Fermín Espinosa «Armillita»",
     fieldSources:{...row.fieldSources,plaza:"https://www.altoromexico.com/index.php?acc=noticiad&id=53296"}})));
   const final=structuredClone(rows);
   assert.equal(add(rows,"2026-12-26"),0);
   assert.deepEqual(rows,final);
 }
});
test("Jalos: no pisa autoridad previa, otra hora, otro cartel, ni decide entre duplicados",()=>{
 const base={id:"altoromexico-e9aa583c8326b0",date:"2027-02-07",sourceLocalDate:"2027-02-07",
   sourceLocalTime:"16:30",sourceTimeZone:"America/Mexico_City",location:"Jalostotitlán (Jalisco) México",
   status:"confirmed",contentType:"festejo",breeding:"La Concepción",
   participants:["Emilio de Justo","Octavio García El Payo","Héctor Gutiérrez"]};
 for(const input of [[{...base,plaza:"Otra"}],[{...base,venue:"Otra"}],[{...base,sourceLocalTime:"17:00"}],
   [{...base,fieldSources:{plaza:"otra fuente"}}],[{...base,participants:["Otro"]}],[{...base,status:"cancelled"}],
   [base,{...base,id:"jalostotitlan-2027-02-07-carnaval"}]]) {
   const rows=structuredClone(input);
   add(rows,"2027-02-07");
   assert.deepEqual(rows.slice(0,input.length),input);
 }
});
