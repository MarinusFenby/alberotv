import test from "node:test";
import assert from "node:assert/strict";
import {applyVerifiedMixedDecember as apply} from "../scrapers/mixtos-mx-202612.mjs";

const names=["Antonio Ferrera","Antonio Romero","Luis David Adame"];
const base={id:"altoromexico-2ac5efb2387dcc",date:"2027-01-01",sourceLocalDate:"2027-01-01",
 sourceLocalTime:"16:30",sourceTimeZone:"America/Mexico_City",location:"Jalpa (Zacatecas) México",
 status:"confirmed",contentType:"festejo",type:"Corrida de toros",breeding:"José Julián Llaguno",
 participants:names,fieldSources:{localTime:"Al Toro México"}};
const applyNow=(rows)=>apply(rows,"2026-12-24");
for (const id of [base.id,"mundotoro-0942a9a058e43f"]) {
 test(`Jalpa: añade recinto y siete anunciados sin tocar el cartel (${id})`,()=>{
   const row={...structuredClone(base),id};
   assert.equal(applyNow([row]),1);
   const {plaza,cattleCount,fieldSources,...rest}=row;
   assert.equal(plaza,"Plaza de Toros José Rodríguez Elías"); assert.equal(cattleCount,7);
   assert.deepEqual(rest,{...Object.fromEntries(Object.entries(base).filter(([k])=>k!=="fieldSources")),id});
   assert.equal(fieldSources.localTime,"Al Toro México");
   assert.match(fieldSources.plaza,/id=53101$/); assert.equal(fieldSources.cattleCount,fieldSources.plaza);
   assert.equal(applyNow([row]),0);
 });
}
test("mantiene la corrección del invitado aun con los campos parciales",()=>{
 const row={...structuredClone(base),cattleCount:7,participants:[...names,"Recortadores Mexicanos"]};
 assert.equal(applyNow([row]),1); assert.deepEqual(row.participants,names);
 assert.equal(row.cattleCount,7);assert.equal(row.fieldSources.cattleCount,undefined);
 assert.ok(row.plaza); assert.equal(applyNow([row]),0);
});
test("no sobrescribe campos declarados ni cruza sesión, fecha o cartel",()=>{
 for (const edit of [{status:"cancelled"},{date:"2026-12-25",sourceLocalDate:"2026-12-25"},
    {id:"wrong"},{breeding:"Monte Caldera"},{participants:["Otro"]},{cattleCount:6},
    {collectiveParticipants:["Otro"]},{sourceLocalTime:"17:00"}]) {
   const row={...structuredClone(base),...edit};const before=structuredClone(row);
   assert.equal(applyNow([row]),0);assert.deepEqual(row,before);
 }
 const dup=[structuredClone(base),{...structuredClone(base),id:"otro"}]; const before=structuredClone(dup);
 assert.equal(applyNow(dup),0);assert.deepEqual(dup,before);
 const kept={...structuredClone(base),plaza:"Plaza nueva",fieldSources:{cattleCount:"Fuente vigente"}};
 assert.equal(applyNow([kept]),0);assert.equal(kept.plaza,"Plaza nueva");assert.equal(kept.cattleCount,undefined);
});
