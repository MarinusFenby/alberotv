import test from 'node:test';
import assert from 'node:assert/strict';
import {projectGuadalajara} from '../scrapers/guadalajara-20261220-override.mjs';

const stale={id:'mundotoro-5df1726716cb63',date:'2026-12-13',sourceLocalDate:'2026-12-13',
  sourceLocalTime:'16:30',sourceTimeZone:'America/Mexico_City',time:null,country:'México',
  status:'confirmed',location:'Guadalajara (Jalisco) México',type:'Corrida de toros',
  contentType:'festejo',breeding:'Tequisquiapan, Fernando de la Mora',channel:'Sin TV',
  participants:['Daniel Luque','Diego Silveti','Diego San Román'],fieldSources:{type:'Al Toro México'}};

test('reproyecta la fecha ya confirmada sin cambiar la hora, el cartel, el ID ni el medio de emisión',()=>{
  for(const id of [stale.id,'altoromexico-78e138ed3cd1f2']){
    const old={...stale,id};
    const unrelated={...old,id:'otro-guadalajara',participants:['Otro torero']};
    const {status,events}=projectGuadalajara([unrelated,old]);
    assert.equal(status,'applied');
    assert.equal(events[0],unrelated);
    const moved=events[1];
    assert.deepEqual([moved.id,moved.date,moved.sourceLocalDate,moved.rescheduledFrom,moved.sourceLocalTime],
      [id,'2026-12-20','2026-12-20','2026-12-13','16:30']);
    assert.equal(moved.breeding,'Tequisquiapan de Fernando de la Mora');
    assert.equal(moved.cattleCount,6);
    assert.equal(moved.channel,old.channel);
    assert.equal(moved.chronicleNotice,undefined);
    assert.deepEqual(moved.participants,old.participants);
    assert.equal(projectGuadalajara(events).status,'unchanged');
    assert.equal(projectGuadalajara([moved,old]).status,'needs_review');
  }
});

test('no corrige entradas con hora, recuento, estado o sello de inicio en conflicto',()=>{
  for(const conflict of [{sourceLocalTime:'17:30'},{cattleCount:8},{status:'cancelled'},
    {startsAt:'2026-12-13T22:30:00Z'},{date:'2026-12-14'},{id:'desconocido'}]){
    const row={...stale,...conflict};
    const result=projectGuadalajara([row]);
    assert.equal(result.status,'needs_review');
    assert.equal(result.events[0],row);
  }
});

test('13 de Mundotoro y 20 de Al Toro en la misma actualización: conserva una sola ficha y su ID anterior',()=>{
  const old={...stale,sourceLocalDate:undefined,sourceLocalTime:undefined,sourceTimeZone:undefined,
    status:'probable', breeding:'Fernando de la Mora', participants:[stale.participants[0],stale.participants[2],stale.participants[1]],
    sourceUrl:'https://www.mundotoro.com/carteles-taurinos',eventUrl:'https://www.mundotoro.com/carteles-taurinos',sources:['Mundotoro']};
  const next={...stale,id:'altoromexico-c247a97c02f315',date:'2026-12-20',sourceLocalDate:'2026-12-20',cattleCount:6,
    sourceUrl:'https://www.altoromexico.com/index.php?acc=carteleria',eventUrl:'https://www.altoromexico.com/index.php?acc=carteleria',sources:['Al Toro México']};
  const unrelated={...stale,date:'2026-12-13',location:'Otra plaza',id:'unrelated'};
  const {status,events}=projectGuadalajara([old,unrelated,next]);
  assert.equal(status,'applied');
  assert.equal(events.length,2);
  assert.equal(events[0],unrelated);
  assert.deepEqual([events[1].id,events[1].date,events[1].sourceLocalTime,events[1].rescheduledFrom,events[1].breeding,events[1].cattleCount],
    [old.id,'2026-12-20','16:30','2026-12-13','Tequisquiapan de Fernando de la Mora',6]);
  assert.deepEqual(projectGuadalajara([next]).events,[events[1]]);
  assert.equal(projectGuadalajara(events).status,'unchanged');
  assert.deepEqual(projectGuadalajara([old,...events]).events,events);
  for(const rows of [[old],[old,{...next,cattleCount:5}],[{...old,sourceLocalTime:'16:30'},next],[{...old,sources:['Mundotoro','Toros en el Mundo']},next],[old,next,{...next,id:'ambigua'}]])
    assert.equal(projectGuadalajara(rows).status,'needs_review');
});

test('conserva cada ID publicado y normaliza ganadería única y seis en la fecha nueva',()=>{
  const mundo='https://www.mundotoro.com/carteles-taurinos';
  const alToro='https://www.altoromexico.com/index.php?acc=carteleria';
  const fixedDate={...stale,date:'2026-12-20',sourceLocalDate:'2026-12-20',
    sources:['Mundotoro','Al Toro México'],sourceUrl:alToro,eventUrl:alToro,
    sourceDetails:[{name:'Mundotoro',sourceUrl:mundo},{name:'Al Toro México',sourceUrl:alToro}]};
  for(const id of ['mundotoro-5df1726716cb63','mundotoro-6597de8b136eb3']){
    const row={...fixedDate,id};
    const other={...row,id:'otra',location:'Otra plaza'};
    const {status,events}=projectGuadalajara([row,other]);
    assert.equal(status,'applied');
    assert.equal(events[1],other);
    const x=events[0];
    for(const k of ['id','date','sourceLocalTime','sourceTimeZone','channel','participants']) assert.deepEqual(x[k],row[k]);
    assert.equal(x.breeding,'Tequisquiapan de Fernando de la Mora');
    assert.equal(x.cattleCount,6);
    assert.equal(projectGuadalajara(events).status,'unchanged');
    for(const conflict of [{status:'cancelled'},{cattleCount:7},{sourceLocalTime:'17:00'},{sourceDetails:[]}]){
      const unsafe={...row,...conflict};
      const result=projectGuadalajara([unsafe]);
      assert.equal(result.status,'needs_review');
      assert.equal(result.events[0],unsafe);
    }
  }
});
