import test from "node:test";
import a from "node:assert/strict";
import { applyVerifiedMixedDecember as apply } from "../scrapers/mixtos-mx-202612.mjs";
const villa={id:"altoromexico-bfdb45af5c689e",date:"2026-12-20",sourceLocalDate:"2026-12-20",
  sourceLocalTime:"16:00",type:"Corrida de toros",status:"confirmed",contentType:"festejo",location:"Villa Juárez (Aguascalientes) México",
  breeding:"Cabrera",participants:["Emiliano Gamero","Francisco Martínez","José María Cuéllar"]};
const jalpa={...villa,id:"mundotoro-fecc18613363b3",date:"2026-12-25",sourceLocalDate:"2026-12-25",sourceLocalTime:"16:30",
  location:"Jalpa (Zacatecas) México",breeding:"Monte Caldera",participants:["Miriam Cabas","Emiliano Gamero","Leo Valadez"]};
test("corrige solo la modalidad de las dos fichas, preserva horas, cartel e identidad",()=>{
 const original=[villa,jalpa,{...villa,id:"otra",date:"2026-12-21",sourceLocalDate:"2026-12-21"}];
 const rows=structuredClone(original);
 a.equal(apply(rows,"2026-12-19"),2);
 a.deepEqual(rows,[{...villa,type:"Corrida mixta"},{...jalpa,type:"Corrida mixta"},original[2]]);
 a.equal(apply(rows,"2026-12-19"),0);
});
test("no sobrescribe discrepancias, cancelaciones, duplicados ni históricos",()=>{
 for (const e of [{...villa,status:"cancelled"},{...villa,breeding:"Otro"},{...villa,participants:["Emiliano Gamero"]},{...villa,type:"Novillada"}])
   a.equal(apply([e],"2026-12-19"),0);
 a.equal(apply([villa,{...villa,id:"otro"}],"2026-12-19"),0);
 a.equal(apply([villa],"2026-12-21"),0);
});
test("reconoce también el ID canónico público",()=>{
 const rows=[{...villa,id:"altoromexico-d3afb93b83a013"},{...jalpa,id:"altoromexico-75cf90862035d9"}];
 a.equal(apply(rows,"2026-12-19"),2);
});
