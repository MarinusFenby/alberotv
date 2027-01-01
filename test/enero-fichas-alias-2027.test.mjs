import test from "node:test";
import assert from "node:assert/strict";
import {restoreVerifiedJanuaryAliasCards as restore} from "../scrapers/enero-fichas-alias-2027.mjs";

// Campos públicos del refresh del 29/12 que eligió el alias de Mundotoro.
const snapshot = [
  {
    "id": "mundotoro-163a32336d570b",
    "sourceLocalDate": "2027-01-01",
    "sourceLocalTime": "17:00",
    "sourceTimeZone": "America/Mexico_City",
    "location": "Apizaco (Tlaxcala) México",
    "country": "México",
    "type": "Novillada",
    "breeding": "García Méndez",
    "participants": [
      "Andrés García",
      "Olga Casado",
      "Juan Pablo Ibarra"
    ],
    "contentType": "festejo",
    "status": "confirmed",
    "deferred": false,
    "fieldSources": {
      "type": "Al Toro México",
      "localTime": "Al Toro México"
    }
  },
  {
    "id": "mundotoro-a5f369931cc259",
    "sourceLocalDate": "2027-01-01",
    "sourceLocalTime": "17:00",
    "sourceTimeZone": "America/Monterrey",
    "location": "Ciudad Lerdo (Durango) México",
    "country": "México",
    "type": "Novillada",
    "breeding": "San Antonio de Triana",
    "participants": [
      "Emilio Ricaud",
      "Julio Romero",
      "Antolín Jiménez",
      "Ángel Gabriel",
      "Joaquín Manzur"
    ],
    "contentType": "festejo",
    "status": "confirmed",
    "deferred": false,
    "fieldSources": {
      "type": "Al Toro México",
      "localTime": "Al Toro México"
    }
  },
  {
    "id": "mundotoro-9ed4195f390f86",
    "sourceLocalDate": "2027-01-01",
    "sourceLocalTime": "16:30",
    "sourceTimeZone": "America/Merida",
    "location": "Mérida (Yucatán) México",
    "country": "México",
    "type": "Rejones",
    "breeding": "José Barba",
    "participants": [
      "Emiliano Gamero",
      "Cuauhtémoc Ayala",
      "Guillermo Hermoso de Mendoza",
      "Forcados del Aposento de Chamusca"
    ],
    "contentType": "festejo",
    "status": "confirmed",
    "deferred": false,
    "fieldSources": {
      "type": "Al Toro México",
      "localTime": "Al Toro México"
    }
  },
  {
    "id": "mundotoro-ab636f6770b57d",
    "sourceLocalDate": "2027-01-03",
    "sourceLocalTime": "16:00",
    "sourceTimeZone": "America/Merida",
    "location": "Tizimín (Yucatán) México",
    "country": "México",
    "type": "Corrida de toros",
    "breeding": "por designar",
    "participants": [
      "Pablo Hermoso de Mendoza",
      "Leo Valadez"
    ],
    "contentType": "festejo",
    "status": "confirmed",
    "deferred": false,
    "fieldSources": {
      "type": "Al Toro México",
      "localTime": "Al Toro México"
    }
  }
];
const today = Object.fromEntries(snapshot.map(r => [r.sourceTimeZone,"2026-12-29"]));
const by = (rows,id) => rows.find(r => r.id.endsWith(id));
test("repara las cuatro fichas del refresh sin crear IDs ni modificar horarios", () => {
  const rows = structuredClone(snapshot);
  const old = structuredClone(rows);
  assert.equal(restore(rows,today),4);
  const apizaco=by(rows,"163a32336d570b"), lerdo=by(rows,"a5f369931cc259");
  const merida=by(rows,"9ed4195f390f86"), tizimin=by(rows,"ab636f6770b57d");
  assert.deepEqual([apizaco.plaza,apizaco.type,apizaco.cattleCount],
    ["Plaza de Toros Monumental Rodolfo Rodríguez El Pana","Novillada con picadores",6]);
  assert.equal(lerdo.plaza,"Plaza de Toros Alberto Balderas");
  assert.equal(lerdo.cattleCount,5);
  assert.match(lerdo.fieldSources.cattleCount,/torosenelmundo/);
  assert.equal(lerdo.breeding,"San Antonio de Triana");
  assert.equal(merida.participants.length,3);
  assert.equal(merida.plaza,"Plaza de Toros Monumental de Mérida");
  assert.equal(merida.cattleCount,6);
  assert.deepEqual([tizimin.breeding,tizimin.cattleCount,tizimin.type,tizimin.plaza],
    ["La Estancia",4,"Festejo mixto","Plaza de toros artesanal de Tizimín"]);
  assert.deepEqual(rows.map(r=>[r.id,r.sourceLocalDate,r.sourceLocalTime,r.sourceTimeZone]),
    old.map(r=>[r.id,r.sourceLocalDate,r.sourceLocalTime,r.sourceTimeZone]));
  assert.equal(restore(rows,today),0);
});
test("no sobrescribe cambios, no elige duplicados y no toca otros días", () => {
  const a=by(snapshot,"ab636f6770b57d"), l=by(snapshot,"a5f369931cc259");
  const m=by(snapshot,"9ed4195f390f86");
  const negatives=[
    [{...a,breeding:"Otro hierro"}],
    [{...a,sourceLocalDate:"2027-01-17"}],
    [{...a,status:"cancelled"}],
    [{...l,plaza:"Otro recinto"}],
    [{...m,participants:[...m.participants,"Otro rejoneador"]}],
    [a,{...a,id:"altoromexico-1be6d32444219a"}],
  ];
  for (const original of negatives) {
    const rows=structuredClone(original);
    assert.equal(restore(rows,today),0);
    assert.deepEqual(rows,original);
  }
  assert.equal(restore(structuredClone(snapshot),Object.fromEntries(snapshot.map(r=>[r.sourceTimeZone,"2027-01-04"]))),0);
});
test("la variante canónica responde igual y conserva los recuentos en conflicto", () => {
  const rows=structuredClone(snapshot);
  by(rows,"9ed4195f390f86").id="altoromexico-6280f0be567990";
  by(rows,"6280f0be567990").cattleCount=5;
  assert.equal(restore(rows,today),4);
  assert.equal(by(rows,"6280f0be567990").cattleCount,5);
  assert.equal(by(rows,"6280f0be567990").participants.length,3);
});

const refreshed = [
  {
    "id": "mundotoro-5a1ad74fb69ae7",
    "sourceLocalDate": "2027-01-05",
    "sourceLocalTime": "16:30",
    "sourceTimeZone": "America/Merida",
    "location": "Pocboc (Campeche) México",
    "country": "México",
    "type": "Corrida de toros",
    "participants": [
      "Israel Téllez",
      "Juan Pedro Herrera"
    ],
    "breeding": "Quiriceo",
    "status": "confirmed",
    "deferred": false,
    "contentType": "festejo",
    "fieldSources": {
      "type": "Al Toro México",
      "localTime": "Al Toro México"
    }
  },
  {
    "id": "mundotoro-50bc29cdd4be37",
    "sourceLocalDate": "2027-01-09",
    "sourceLocalTime": "16:00",
    "sourceTimeZone": "America/Mexico_City",
    "location": "Tepeapulco (Hidalgo) México",
    "country": "México",
    "type": "Corrida de toros",
    "participants": [
      "Guillermo Hermoso de Mendoza",
      "Uriel Moreno El Zapata",
      "Luis Gallardo"
    ],
    "breeding": "Rancho Seco, Enrique Fraga",
    "status": "confirmed",
    "deferred": false,
    "contentType": "festejo",
    "fieldSources": {
      "type": "Al Toro México",
      "localTime": "Al Toro México"
    }
  },
  {
    "id": "altoromexico-5666167356f196",
    "sourceLocalDate": "2027-01-16",
    "sourceLocalTime": "17:30",
    "sourceTimeZone": "America/Merida",
    "location": "Valladolid (Yucatán) México",
    "country": "México",
    "type": "Festejo taurino",
    "participants": [
      "Pablo Hermoso de Mendoza",
      "Gerardo Rivera"
    ],
    "breeding": "José Garfias",
    "cattleCount": 4,
    "status": "confirmed",
    "deferred": false,
    "contentType": "festejo",
    "sourceDescription": "Gala Charro-Taurina",
    "fieldSources": {
      "type": "Al Toro México",
      "localTime": "Al Toro México"
    }
  }
];

test("Pocboc, Tepeapulco y Valladolid: repone solo datos confirmados sin cambiar IDs", () => {
  const rows = structuredClone(refreshed);
  assert.equal(restore(rows,today),3);
  assert.deepEqual(rows.map(({plaza,type,cattleCount,title}) => [plaza,type,cattleCount,title]),[
    ["Plaza de toros artesanal de Pocboc","Corrida de toros",4,undefined],
    ["Plaza de Toros San Marcos","Festejo mixto",6,undefined],
    ["Plaza de Toros La Esperanza","Festejo mixto",4,"Corrida charra"],
  ]);
  assert.deepEqual(rows.map(({id,sourceLocalTime})=>[id,sourceLocalTime]),
    refreshed.map(({id,sourceLocalTime})=>[id,sourceLocalTime]));
  assert.equal(restore(rows,today),0);
});

test("no sustituye la plaza contrastada ni reclasifica una gala distinta", () => {
  const rows = structuredClone(refreshed);
  rows[0].plaza = "Otra plaza";
  rows[1].participants = ["Otro cartel"];
  rows[2].sourceDescription = "Otro espectáculo";
  assert.equal(restore(rows,today),1);
  assert.equal(rows[0].plaza,"Otra plaza");
  assert.deepEqual(rows.slice(1).map(r=>r.type),["Corrida de toros","Festejo taurino"]);
});

const leon = [
  {
    "id": "altoromexico-154fcf9caa3a1d",
    "sourceLocalDate": "2027-01-30",
    "sourceLocalTime": "17:00",
    "sourceTimeZone": "America/Mexico_City",
    "location": "León (Guanajuato) México",
    "country": "México",
    "type": "Corrida de toros",
    "participants": [
      "Emilio de Justo",
      "Juan Ortega",
      "Juan Pablo Sánchez",
      "Leo Valadez"
    ],
    "breeding": "Santín",
    "cattleCount": 8,
    "status": "confirmed",
    "deferred": false,
    "contentType": "festejo",
    "sourceDescription": "Primera corrida de feria",
    "fieldSources": {
      "type": "Al Toro México",
      "localTime": "Al Toro México"
    }
  },
  {
    "id": "altoromexico-ee61c646678980",
    "sourceLocalDate": "2027-02-06",
    "sourceLocalTime": "17:00",
    "sourceTimeZone": "America/Mexico_City",
    "location": "León (Guanajuato) México",
    "country": "México",
    "type": "Corrida de toros",
    "participants": [
      "Daniel Luque",
      "Isaac Fonseca",
      "Arturo Gilio"
    ],
    "breeding": "Julián Hamdan",
    "cattleCount": 6,
    "status": "confirmed",
    "deferred": false,
    "contentType": "festejo",
    "sourceDescription": "Segunda corrida de feria",
    "fieldSources": {
      "type": "Al Toro México",
      "localTime": "Al Toro México"
    }
  },
  {
    "id": "altoromexico-0f92aedb521896",
    "sourceLocalDate": "2027-02-13",
    "sourceLocalTime": "17:00",
    "sourceTimeZone": "America/Mexico_City",
    "location": "León (Guanajuato) México",
    "country": "México",
    "type": "Corrida de toros",
    "participants": [
      "Antonio Ferrera",
      "David de Miranda",
      "Luis David",
      "Jairo López"
    ],
    "breeding": "De la Mora",
    "cattleCount": 8,
    "status": "confirmed",
    "deferred": false,
    "contentType": "festejo",
    "sourceDescription": "Tercera corrida de feria",
    "fieldSources": {
      "type": "Al Toro México",
      "localTime": "Al Toro México"
    }
  },
  {
    "id": "altoromexico-f8f37213829250",
    "sourceLocalDate": "2027-02-20",
    "sourceLocalTime": "17:00",
    "sourceTimeZone": "America/Mexico_City",
    "location": "León (Guanajuato) México",
    "country": "México",
    "type": "Corrida de toros",
    "participants": [
      "Guillermo Hermoso de Mendoza",
      "Diego Silveti",
      "Diego San Román"
    ],
    "breeding": "Marrón",
    "cattleCount": 6,
    "status": "confirmed",
    "deferred": false,
    "contentType": "festejo",
    "sourceDescription": "Cuarta corrida de feria",
    "fieldSources": {
      "type": "Al Toro México",
      "localTime": "Al Toro México"
    }
  },
  {
    "id": "altoromexico-5d51e7cd0daf53",
    "sourceLocalDate": "2027-02-27",
    "sourceLocalTime": "17:00",
    "sourceTimeZone": "America/Mexico_City",
    "location": "León (Guanajuato) México",
    "country": "México",
    "type": "Novillada",
    "participants": [
      "Andrés García",
      "Olga Casado",
      "Ignacio Garibay hijo"
    ],
    "breeding": "Don Pepe",
    "cattleCount": 6,
    "status": "confirmed",
    "deferred": false,
    "contentType": "festejo",
    "sourceDescription": "Novillada de feria",
    "fieldSources": {
      "type": "Al Toro México",
      "localTime": "Al Toro México"
    }
  },
  {
    "id": "altoromexico-e857ef69f7e78d",
    "sourceLocalDate": "2027-05-29",
    "sourceLocalTime": "17:00",
    "sourceTimeZone": "America/Mexico_City",
    "location": "León (Guanajuato) México",
    "country": "México",
    "type": "Corrida de toros",
    "participants": [
      "Emiliano Gamero",
      "Ginés Marín",
      "André Lagravere El Galo"
    ],
    "breeding": "La Soledad",
    "cattleCount": 6,
    "status": "confirmed",
    "deferred": false,
    "contentType": "festejo",
    "sourceDescription": "Corrida de la Vírgen de la Luz",
    "fieldSources": {
      "type": "Al Toro México",
      "localTime": "Al Toro México"
    }
  }
];

test("León: conserva seis IDs, corrige la hora del 13 y distingue dos carteles mixtos", () => {
  const rows = structuredClone(leon);
  assert.equal(restore(rows,today),6);
  assert.deepEqual(rows.map(r=>r.id),leon.map(r=>r.id));
  assert.deepEqual(rows.map(r=>r.sourceLocalTime),["17:00","17:00","15:00","17:00","17:00","17:00"]);
  assert.deepEqual(rows.map(r=>r.type),["Corrida de toros","Corrida de toros","Corrida de toros","Festejo mixto","Novillada","Festejo mixto"]);
  assert.deepEqual(rows.map(r=>r.cattleCount),[8,6,8,6,6,6]);
  assert.ok(rows.every(r=>r.plaza==="Plaza de Toros La Luz"));
  assert.equal(restore(rows,today),0);
});

test("León: no cambia un horario editorial independiente ni elige una ficha de dos", () => {
  const row=structuredClone(leon[2]);
  const duplicate={...row,id:"otra",sourceLocalTime:"15:00"};
  const rows=[row,duplicate];
  assert.equal(restore(rows,today),0);
  row.fieldSources.localTime="cartel municipal posterior";
  assert.equal(restore([row],today),1);
  assert.equal(row.sourceLocalTime,"17:00");
});

const mxDay = {"America/Monterrey":"2026-12-31","America/Mexico_City":"2026-12-31"};
const baseMX = {country:"México",contentType:"festejo", status:"confirmed",deferred:false,sourceTimeZone:"America/Mexico_City",
  fieldSources:{type:"Al Toro México",localTime:"Al Toro México"}};
const makeMX=(id,date,time,location,type,breeding,participants,more={})=>({...baseMX,id,date,sourceLocalDate:date,sourceLocalTime:time,location,type,breeding,participants,...more});
const lerdoMX=makeMX("altoromexico-2858e8423b949a","2027-01-01","17:00","Ciudad Lerdo (Durango) México","Novillada","San Antonio de Triana",
  ["Emilio Ricaud","Julio Romero","Antolín Jiménez","Ángel Gabriel","Joaquín Manzur"],{sourceTimeZone:"America/Monterrey",plaza:"Plaza de Toros Alberto Balderas"});
const grulloMX=makeMX("altoromexico-67ea6f1dce47d9","2027-01-22","17:00","El Grullo (Jalisco) México","Corrida de toros","Cerro Viejo",
  ["Emiliano Gamero","Óscar Rodríguez El Sevillano","Manolo Muñoz"],{cattleCount:6});
const villaMX=makeMX("altoromexico-a83fc5d61411ee","2027-01-31","16:30","Villa Hidalgo (Jalisco) México","Corrida de toros","Torreón de Cañas",
  ["José Mauricio","Fermín Espinosa Armillita IV","Diego Sánchez"],{cattleCount:6});
test("Lerdo: cinco anunciados en ambos IDs preservando hora, plaza y cartel",()=>{
  for(const id of [lerdoMX.id,"mundotoro-a5f369931cc259"]) {
    const original={...lerdoMX,id};const row=structuredClone(original);
    assert.equal(restore([row],mxDay),1);
    assert.deepEqual(row,{...original,cattleCount:5,fieldSources:{...original.fieldSources,cattleCount:"https://torosenelmundo.com/2026/11/30/el-cartel-de-ano-nuevo-para-ciudad-lerdo/"}});
    assert.equal(restore([row],mxDay),0);
  }
  for (const patch of [{breeding:"Otra ganadería"},{cattleCount:6},{id:"distinto"},{sourceTimeZone:"America/Mexico_City"}]) {
    assert.equal(restore([{...lerdoMX,...patch}],mxDay),0);
  }
});
test("El Grullo: únicamente plaza y mixta; Villa Hidalgo: únicamente plaza",()=>{
  const rows=structuredClone([grulloMX,villaMX]);
  const gu="https://www.altoromexico.com/index.php?acc=noticiad&id=53083";
  const vu="https://altoromexico.com/index.php?acc=noticiad&id=53194";
  assert.equal(restore(rows,mxDay),2);
  assert.deepEqual(rows,[{...grulloMX,type:"Festejo mixto",plaza:"Plaza de Toros El Relicario",fieldSources:{...baseMX.fieldSources,type:gu,plaza:gu}},
    {...villaMX,plaza:"Plaza de Toros Rafael Rodríguez",fieldSources:{...baseMX.fieldSources,plaza:vu}}]);
  assert.equal(restore(rows,mxDay),0);
  assert.equal(restore([{...grulloMX,sourceLocalTime:"16:30"}],mxDay),0);
  assert.equal(restore([villaMX,{...villaMX,id:"duplicado"}],mxDay),0);
});

test("Pocboc 6/1 completa sólo el recuento anunciado en ambos IDs exactos", () => {
  const raw = {
    date:"2027-01-06", sourceLocalDate:"2027-01-06", sourceLocalTime:"18:00", sourceTimeZone:"America/Merida",
    location:"Pocboc (Campeche) México", country:"México", contentType:"festejo", status:"confirmed",
    type:"Corrida de toros", participants:["André Lagravere El Galo","Lalo de María"],
    cattleCount:null, breeding:"Quiriceo", plaza:null, fieldSources:{localTime:"Al Toro México"}
  };
  const day = {"America/Merida":"2027-01-01"};
  for (const id of ["altoromexico-3746c32345d2d7", "mundotoro-99682c67ee6a60"]) {
    const row = structuredClone({...raw,id});
    assert.equal(restore([row],day),1);
    assert.deepEqual(row, {...raw,id,cattleCount:4,fieldSources:{...raw.fieldSources,
      cattleCount:"https://www.peninsulataurina.com/2026/10/anuncian-corrida-de-postin-en-pocboc.html"}});
    assert.equal(restore([row],day),0);
  }
  const id = "altoromexico-3746c32345d2d7";
  for (const patch of [{sourceLocalDate:"2027-01-05"},{cattleCount:3},{cancelled:true},
      {participants:["André Lagravere El Galo","Javier Herrero"]},{breeding:"Otra ganadería"}]) {
    assert.equal(restore([{...raw,id,...patch}],day),0);
  }
  assert.equal(restore([{...raw,id},{...raw,id:"mundotoro-99682c67ee6a60"}],day),0);
});
