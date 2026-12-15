const source='https://www.altoromexico.com/?acc=noticiad&id=53283';
const from='2026-12-13', to='2026-12-20';
const canonical='mundotoro-5df1726716cb63';
const webMundo='mundotoro-6597de8b136eb3';
const currentAlToro='altoromexico-c247a97c02f315';
const oldAlToro='altoromexico-78e138ed3cd1f2';
const mundoUrl='https://www.mundotoro.com/carteles-taurinos';
const alToroUrl='https://www.altoromexico.com/index.php?acc=carteleria';
const participants=['Daniel Luque','Diego Silveti','Diego San Román'];
const location='Guadalajara (Jalisco) México';
const rightCartel=r=>Array.isArray(r.participants)&&r.participants.length===3&&participants.every(n=>r.participants.includes(n));
const relevant=r=>[from,to].includes(r?.sourceLocalDate||r?.date)&&r.location===location&&rightCartel(r);
const common=r=>r.type==='Corrida de toros'&&r.contentType==='festejo'&&r.country==='México'&&
 r.chronicleNotice==null&&r.time==null&&
 !Object.keys(r).some(k=>/^(?:starts?(?:At|Date|Time)|eventStart|scheduledAt)/i.test(k));
const scheduled=r=>common(r)&&r.date===r.sourceLocalDate&&r.sourceLocalTime==='16:30'&&
 r.sourceTimeZone==='America/Mexico_City'&&r.status==='confirmed'&&
 [null,undefined,6].includes(r.cattleCount)&&
 ['Tequisquiapan, Fernando de la Mora','Tequisquiapan de Fernando de la Mora'].includes(r.breeding);
const fromMundoOnly=r=>r.id===canonical&&common(r)&&r.date===from&&
 r.sourceLocalDate==null&&r.sourceLocalTime==null&&r.sourceTimeZone==null&&
 r.status==='probable'&&r.breeding==='Fernando de la Mora'&&r.cattleCount==null&&
 r.sourceUrl===mundoUrl&&r.eventUrl===mundoUrl&&r.sources?.length===1&&r.sources[0]==='Mundotoro';
const fromAlToroOnly=r=>r.id===currentAlToro&&scheduled(r)&&r.date===to&&r.cattleCount===6&&
 r.sourceUrl===alToroUrl&&r.eventUrl===alToroUrl&&r.sources?.length===1&&r.sources[0]==='Al Toro México';
const alreadyVerified=r=>r.date===to&&r.rescheduledFrom===from&&r.sourceUrl===source&&
 r.eventUrl===source&&r.fieldSources?.date===source&&r.fieldSources?.localTime===source&&
 r.fieldSources?.breeding===source&&r.fieldSources?.cattleCount===source&&
 r.breeding==='Tequisquiapan de Fernando de la Mora'&&r.cattleCount===6;
const mergedOnNewDate=r=>[canonical,webMundo].includes(r.id)&&scheduled(r)&&r.date===to&&
 r.sourceUrl===alToroUrl&&r.eventUrl===alToroUrl&&r.sources?.length===2&&
 r.sources.includes('Mundotoro')&&r.sources.includes('Al Toro México')&&
 r.sourceDetails?.some(d=>d.name==='Mundotoro'&&d.sourceUrl===mundoUrl)&&
 r.sourceDetails?.some(d=>d.name==='Al Toro México'&&d.sourceUrl===alToroUrl);
function project(r,id=r.id) {
 return {...r,id,date:to,sourceLocalDate:to,rescheduledFrom:from,cattleCount:6,
  breeding:'Tequisquiapan de Fernando de la Mora',sourceUrl:source,eventUrl:source,
  fieldSources:{...r.fieldSources,date:source,localTime:source,breeding:source,cattleCount:source}};
}
export function projectGuadalajara(events){
 const hits=events.filter(relevant);
 if(!hits.length) return {status:'absent',events};
 if(hits.length===2){
   const old=hits.find(fromMundoOnly);
   const live=hits.find(r=>fromAlToroOnly(r)||(r.id===canonical&&scheduled(r)&&alreadyVerified(r)));
   if(old&&live) return {status:'applied',events:events.filter(r=>r!==old).map(r=>r===live?project(live,canonical):r)};
 }
 if(hits.length!==1) return {status:'needs_review',events};
 const r=hits[0];
 if(fromAlToroOnly(r)) return {status:'applied',events:events.map(x=>x===r?project(r,canonical):x)};
 if(![canonical,webMundo,oldAlToro].includes(r.id)||!scheduled(r)) return {status:'needs_review',events};
 if(alreadyVerified(r)) return {status:'unchanged',events};
 if(mergedOnNewDate(r)) return {status:'applied',events:events.map(x=>x===r?project(r):x)};
 if(r.id===webMundo) return {status:'needs_review',events};
 if(r.date!==from) return {status:'needs_review',events};
 return {status:'applied',events:events.map(x=>x===r?project(r):x)};
}
