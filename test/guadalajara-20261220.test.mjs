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
