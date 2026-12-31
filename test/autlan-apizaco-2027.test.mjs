import test from "node:test";
import assert from "node:assert/strict";
import {fillAutlanVenue2027,refineApizacoJan1Subtype,removeAutlanJan3Duplicate} from "../scrapers/autlan-apizaco-2027.mjs";
const de = (id,date,location,breeding,participants) => ({
 id,date,sourceLocalDate:date,sourceLocalTime:"17:00",sourceTimeZone:"America/Mexico_City",
 country:"México",location,breeding,cattleCount:6,participants,contentType:"festejo",status:"confirmed",type:"Novillada",
 fieldSources:{type:"Al Toro México"}
});
const autlan = de("altoromexico-603fc4f118f96c","2027-01-03","Autlán (Jalisco) México","Fernando Lomelí",["Alejandro Fernández","Axel López","Morales Ramos"]);
const apizaco = {...de("altoromexico-8f69c5c39f4501","2027-01-01","Apizaco (Tlaxcala) México","García Méndez",["Andrés García","Olga Casado","Juan Pablo Ibarra"]),
 plaza:"Plaza de Toros Monumental Rodolfo Rodríguez El Pana" };
const day = "2026-12-27";
test("Autlán: añade solo plaza y fuente, sin tocar el Alberto Balderas de Lerdo",()=>{
 const lerdo={...autlan,id:"altoromexico-2858e8423b949a",location:"Ciudad Lerdo (Durango) México"};
 const rows=structuredClone([autlan,lerdo]);
 assert.equal(fillAutlanVenue2027(rows,day),1);
 assert.deepEqual(rows[1],lerdo);
 assert.deepEqual(rows[0],{...autlan,plaza:"Plaza de Toros Alberto Balderas",fieldSources:{...autlan.fieldSources,plaza:"https://altoromexico.com/?acc=noticiad&id=53201"}});
 assert.equal(fillAutlanVenue2027(rows,day),0);
 for(const bad of [{plaza:"Otra plaza"},{venue:"Otra plaza"},{status:"postponed"},{deferred:true},{cattleCount:5},{id:"otro"},{location:lerdo.location}])
  assert.equal(fillAutlanVenue2027([{...autlan,...bad}],day),0);
 assert.equal(fillAutlanVenue2027([autlan,{...autlan,id:"otro"}],day),0);
 assert.equal(fillAutlanVenue2027([autlan],"2027-01-04"),0);
});
test("Apizaco: precisa los picadores sin alterar el cartel, plaza o ganadería",()=>{
 const navidad={...apizaco,id:"altoromexico-78ec1593217552",date:"2026-12-25",sourceLocalDate:"2026-12-25",type:"Corrida de toros"};
 const rows=structuredClone([apizaco,navidad]);
 assert.equal(refineApizacoJan1Subtype(rows,day),1);
 assert.deepEqual(rows[1],navidad);
 assert.equal(rows[0].type,"Novillada con picadores");
 assert.equal(Object.keys(rows[0]).filter(k=>JSON.stringify(rows[0][k])!==JSON.stringify(apizaco[k])).sort().join(","),"fieldSources,type");
 assert.equal(refineApizacoJan1Subtype(rows,day),0);
 for(const bad of [{type:"Novillada sin picadores"},{plaza:"Otra plaza"},{status:"cancelled"},{date:"2027-01-02"},{participants:["Otra persona"]},{fieldSources:{type:"Otra fuente"}}])
  assert.equal(refineApizacoJan1Subtype([{...apizaco,...bad}],day),0);
 assert.equal(refineApizacoJan1Subtype([apizaco,{...apizaco,id:"otro"}],day),0);
});

const autlanGood = {...autlan, plaza:"Plaza de Toros Alberto Balderas"};
const autlanProbable = {
 id:"mundotoro-cf2c0bad3eadbb", date:autlan.date, location:"Autlán de la Grana (Jalisco) México",
 country:"México", breeding:autlan.breeding, participants:["Alejandro Fernández","Axel López","Morales Ramos Espartaco"],
 contentType:"festejo", type:"Novillada", status:"probable", sources:["Mundotoro"],
 sourceUrl:"https://www.mundotoro.com/carteles-taurinos"
};
test("Autlán 3 de enero: conserva la ficha confirmada y las cuatro fechas de febrero",()=>{
 const later = ["06","07","08","09"].map(d=>({...autlanGood,date:`2027-02-${d}`,id:`later-${d}`}));
 const distinct = {...autlanProbable,id:"other-session",location:autlanGood.location,sourceLocalTime:"20:00",plaza:"Otra plaza"};
 for (const pair of [[autlanGood,autlanProbable],[autlanProbable,autlanGood]]) {
  const rows = structuredClone([...pair,distinct,...later]);
  assert.equal(removeAutlanJan3Duplicate(rows,day),true);
  assert.deepEqual(rows,[autlanGood,distinct,...later]);
  assert.equal(removeAutlanJan3Duplicate(rows,day),false);
 }
});
test("Autlán: no borra una ficha con datos nuevos o sin confirmación equivalente",()=>{
 for (const diff of [{status:"confirmed"},{type:"Novillada sin picadores"},{sourceLocalTime:"20:00"},
  {plaza:"Otra plaza"},{cattleCount:5},{date:"2027-02-06"},{id:"other-source"},
  {participants:["Otro cartel"]},{deferred:true},{sources:["Otra fuente"]}]) {
  const rows = [autlanGood,{...autlanProbable,...diff}];
  assert.equal(removeAutlanJan3Duplicate(rows,day),false);
  assert.equal(rows.length,2);
 }
 assert.equal(removeAutlanJan3Duplicate([autlanProbable],day),false);
 assert.equal(removeAutlanJan3Duplicate([autlanGood,autlanProbable], "2027-01-04"),false);
});
