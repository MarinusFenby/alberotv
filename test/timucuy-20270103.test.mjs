import {test} from "node:test";
import assert from "node:assert/strict";
import {projectVerifiedTimucuy as project} from "../scrapers/timucuy-20270103.mjs";
test("no mezcla Timucuy con Tizimín y conserva fecha civil y tres ejemplares",()=>{
 const tizimin={id:"altoromexico-1be6d32444219a",date:"2027-01-03",sourceLocalTime:"16:00",location:"Tizimín (Yucatán) México",cattleCount:4};
 const rows=[tizimin];
 assert.equal(project(rows,"2026-12-10"),1);
 assert.equal(rows[0],tizimin);
 const e=rows[1]; assert.deepEqual([e.sourceLocalDate,e.sourceLocalTime,e.sourceTimeZone,e.cattleCount,e.breeding],["2027-01-03","20:00","America/Merida",3,"Santa María (Chocholá)"]);
 assert.equal(new Date(e.sourceLocalDate+"T"+e.sourceLocalTime+":00-06:00").toISOString(),"2027-01-04T02:00:00.000Z");
 assert.equal(e.venue,"Plaza de toros de tablado");
 assert.equal(e.plaza,"Plaza de toros tradicional de tablado de Timucuy");
 assert.equal(e.fieldSources.plaza,e.sourceUrl);
 assert.match(e.sourceDescription,/Tres ejemplares/);
 assert.equal(project(rows,"2026-12-10"),0);
});
test("no duplica una ficha de la plaza sin hora y no rellena fechas pasadas",()=>{
 const same={location:"Timucuy (Yucatán) México",date:"2027-01-03"};
 assert.equal(project([same],"2026-12-10"),0);
 assert.equal(project([],"2027-01-04"),0);
});
