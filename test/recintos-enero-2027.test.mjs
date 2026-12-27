import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fillConfirmedJanuaryVenues as apply} from '../scrapers/enero-carteles-2027.mjs';
const expected = [
  {
    "id": "altoromexico-798a335a629d22",
    "date": "2027-01-02",
    "hour": "16:00",
    "zone": "America/Mazatlan",
    "location": "Ahuacatlán (Nayarit) México",
    "type": "Festival",
    "breeding": "San Marcos",
    "count": 5,
    "participants": [
      "Mauro Lizardo",
      "Gustavo García Solito",
      "Juan Bohórquez Juanillo",
      "Juan Antonio Hernández",
      "Jaime Rivera"
    ],
    "plaza": "Plaza de Toros El Recuerdo",
    "source": "https://meridiano.mx/2026/12/21/desde-el-palco-de-la-autoridad-8/"
  },
  {
    "id": "altoromexico-e1b66344886d77",
    "date": "2027-01-17",
    "hour": "16:30",
    "zone": "America/Merida",
    "location": "Motul (Yucatán) México",
    "type": "Festejo taurino",
    "breeding": "Rancho Seco",
    "count": 4,
    "participants": [
      "Pablo Hermoso de Mendoza",
      "Alejandro Adame"
    ],
    "plaza": "Plaza de Toros Monumental Avilés",
    "source": "https://tusboletos.mx/evento/gran-gala-charro-taurina-motul"
  },
  {
    "id": "altoromexico-6ed6e313c898a1",
    "date": "2027-01-17",
    "hour": "16:30",
    "zone": "America/Mazatlan",
    "location": "Tepic (Nayarit) México",
    "type": "Novillada",
    "breeding": "Pablo Moreno",
    "count": 4,
    "participants": [],
    "plaza": "Plaza de Toros Monumental Don Antonio",
    "source": "https://www.ennayarit.com/eventos/novillada-don-antonio-tepic-2027-01-17/"
  }
];

const date = "2026-12-27";
const rows = expected.map(({id,date,hour,zone,location,type,breeding,count,participants}) =>
  ({id,date,sourceLocalDate:date,sourceLocalTime:hour,sourceTimeZone:zone,location,type,breeding,
    cattleCount:count,participants,contentType:"festejo",country:"México",status:"confirmed",
    fieldSources:{type:"Al Toro México"}}));
test("Ahuacatlán, Motul y Tepic: solo se completan las plazas",()=>{
  const copy=structuredClone(rows);
  assert.equal(apply(copy,date),3);
  assert.deepEqual(copy,rows.map((r,i)=>({...r,plaza:expected[i].plaza,
    fieldSources:{...r.fieldSources,plaza:expected[i].source}})));
  assert.equal(apply(copy,date),0);
});
test("No se sobreescriben plazas ni se cambia un cartel incierto o duplicado",()=>{
  for (const delta of [{id:"otro"},{plaza:"Otra"},{venue:"Otra"},{fieldSources:{plaza:"Otra fuente"}},
    {type:"Corrida mixta"},{sourceLocalTime:"17:00"},{sourceTimeZone:"America/Mexico_City"},
    {status:"postponed"},{deferred:true},{cattleCount:5},{participants:["Sin verificar"]}]) {
    const row={...structuredClone(rows[2]),...delta}, before=structuredClone(row);
    assert.equal(apply([row],date),0);assert.deepEqual(row,before);
  }
  assert.equal(apply([structuredClone(rows[0]),{...rows[0],id:"manual",sourceLocalTime:null}],date),0);
  assert.equal(apply(structuredClone(rows),"2027-01-18"),0);
});
