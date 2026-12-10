const source='https://www.altoromexico.com/?acc=noticiad&id=53283';
const from='2026-12-13', to='2026-12-20';
const participants=['Daniel Luque','Diego Silveti','Diego San Román'];
const known=new Set(['mundotoro-5df1726716cb63','altoromexico-78e138ed3cd1f2']);
const location='Guadalajara (Jalisco) México';
const rightCartel=r=>Array.isArray(r.participants)&&r.participants.length===3&&participants.every(n=>r.participants.includes(n));
const relevant=r=>[from,to].includes(r?.sourceLocalDate||r?.date)&&r.location===location&&rightCartel(r);
export function projectGuadalajara(events){
 const hits=events.filter(relevant);
 if(hits.length!==1) return {status:hits.length?'needs_review':'absent',events};
 const r=hits[0];
 if(!known.has(r.id)||r.date!==r.sourceLocalDate||r.sourceLocalTime!=='16:30'||
    r.sourceTimeZone!=='America/Mexico_City'||r.type!=='Corrida de toros'||
    r.contentType!=='festejo'||r.status!=='confirmed'||r.country!=='México'||
    ![null,undefined,6].includes(r.cattleCount)||
    !['Tequisquiapan, Fernando de la Mora','Tequisquiapan de Fernando de la Mora'].includes(r.breeding)||
    r.chronicleNotice!=null) return {status:'needs_review',events};
 if(r.sourceLocalDate===to) return {status:'unchanged',events};
 // Both snapshots have no computed instants yet. Surface any new shape
 // instead of carrying an old computed time, alias or published Result forward.
 if(r.time!=null||Object.keys(r).some(k=>/^(?:starts?(?:At|Date|Time)|eventStart|scheduledAt)/i.test(k)))
   return {status:'needs_review',events};
 const moved={...r,date:to,sourceLocalDate:to,rescheduledFrom:from,cattleCount:6,
    breeding:'Tequisquiapan de Fernando de la Mora',sourceUrl:source,eventUrl:source,
    fieldSources:{...r.fieldSources,date:source,localTime:source,breeding:source,cattleCount:source}};
 return {status:'applied',events:events.map(x=>x===r?moved:x)};
}
