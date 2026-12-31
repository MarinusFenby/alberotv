import { applyVerifiedMixedJanuary } from "./mixtos-mx-202701.mjs";
import { fillArandasVenue } from "./arandas-2027-venue.mjs";
import { projectSaintSever2027 } from "./saint-sever-2027.mjs";
import { projectAireArsouillos2027 } from "./aire-arsouillos-2027.mjs";
import { projectLorcaFechas2027 } from "./lorca-fechas-2027.mjs";
import { projectSanlucarFechas2027 } from "./sanlucar-fechas-2027.mjs";
import { projectMagescq2027 } from "./magescq-2027.mjs";
import { projectPrimaveraEspana2027 } from "./primavera-espana-2027.mjs";
import { projectMadridHispanidad2027 } from "./madrid-hispanidad-2027.mjs";
import { restoreVerifiedChristmasCounts } from "./christmas-mx-verified-counts.mjs";
import { setVerifiedExtremaduraDec20, shouldSkipExtremaduraDec20Raw } from "./extremadura-20261220.mjs";
import { projectFrenchSpringDates2027, fillVerifiedFrenchSpringVenues } from "./francia-primavera-fechas-2027.mjs";
import { applyVerifiedMixedDecember } from "./mixtos-mx-202612.mjs";
import { omitKnownCollectiveFromMexicoAgenda } from "./mexico-agenda-participant-roles.mjs";
import { projectBayonneAtlantique2027, projectBayonneJuly2027 } from "./bayonne-atlantique-2027.mjs";
import { projectMalaguetaDates2027 } from "./malagueta-fechas-2027.mjs";
import { projectParlaRecortes } from "./parla-recortes-20261219.mjs";
import { projectVerifiedTimucuy } from "./timucuy-20270103.mjs";
import { projectVerifiedPeruJanuary2027 } from "./peru-enero-2027.mjs";
import { projectVerifiedAtvDocumentary } from "./documental-atv-20261220.mjs";
import { projectVerifiedWeekendTV } from "./tv-taurina-20261213.mjs";
import { projectVerifiedSpring2027 } from "./primavera-carteles-2027.mjs";
import { removeVerifiedCincoVillasDuplicate, restoreVerifiedHuamantlaCount, preserveVerifiedHuamantlaFormat } from "./cinco-villas-huamantla-verified.mjs";
import { removeVerifiedMeridaGuadalupanaDuplicate } from "./merida-guadalupana-verified.mjs";
import { projectVerifiedSanJuanNavidad } from "./san-juan-navidad-verified.mjs";
import { projectVerifiedAtltzayancaCount } from "./atltzayanca-verified-count.mjs";
import { isTorosParaTodosTitle, torosParaTodosSignal } from "./canalsur-toros-epg.mjs";

import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { splitParticipantList } from "./participant-names.mjs";
import { classifyBroadcast } from "./cmm.mjs";
import { sourceHealth as describeSourceHealth } from "./source-health.mjs";
import { projectFabricaMariaCorrection } from "./fabrica-maria-override.mjs";
import { applyEmilianoZapataCount } from "./emiliano-zapata-count-override.mjs";
import { applyVerifiedValparaisoCartel } from "./valparaiso-20261212-override.mjs";
import { applyVerifiedJanuaryCartels, fillMeridaNewYearVenue, fillTiziminPocbocVenues, fillMoroleonVenues, fillConfirmedJanuaryVenues } from "./enero-carteles-2027.mjs";
import { restoreVerifiedJanuaryAliasCards } from "./enero-fichas-alias-2027.mjs";
import { fillAutlanVenue2027, refineApizacoJan1Subtype, removeAutlanJan3Duplicate } from "./autlan-apizaco-2027.mjs";
import { projectGuadalajara } from "./guadalajara-20261220-override.mjs";


/* Horas de inicio verificadas del festejo, no horas de emisión.
 * Correcciones acotadas: no infieren horarios para otras fechas o plazas.
 * Solo completan vacíos; una hora distinta requiere revisión, no sobrescritura.
 */
export const VERIFIED_START_TIMES = [
  {
    id: "mundotoro-8f227f8e44d2a1", date: "2026-09-14",
    location: "Murcia (Murcia) España", type: "Corrida de toros",
    participants: ["Alejandro Talavante", "José María Manzanares", "Morante de la Puebla"],
    time: "18:30", timezone: "Europe/Madrid",
    sourceUrl: "https://www.alejandrotalavante.es/index.php/carteles/371-murcia?date=2026-09-14-18-30",
    corroboratingUrl: "https://laferiademurcia.es/evento/2026-09-14/230/corrida-de-toros-morante-manzanares-y-talavante",
    verifiedOn: "2026-09-14"
  },
  {
    id: "mundotoro-e5c4d807fc54c0", date: "2026-09-14",
    location: "Albacete (Albacete) España", type: "Corrida de toros",
    participants: ["El Cid", "Emilio de Justo", "Tomás Rufo"],
    time: "18:00", timezone: "Europe/Madrid",
    sourceUrl: "https://www.feriadealbacete.com/programa-feria-de-albacete-2026/programa-feria-de-albacete-2026-lunes-14-de-septiembre-de-2026/",
    corroboratingUrl: "https://www.eldigitaldealbacete.com/2026/09/13/que-hacer-en-la-feria-de-albacete-este-lunes-14-de-septiembre/",
    verifiedOn: "2026-09-14"
  },
{
  "id": "mundotoro-0adeccbe56c8ab",
  "date": "2026-09-21",
  "location": "Logroño \"La Ribera\" (La Rioja) España",
  "type": "Corrida de toros",
  "participants": [
    "Aarón Palacio",
    "Diego Urdiales",
    "Roca Rey"
  ],
  "time": "18:00",
  "timezone": "Europe/Madrid",
  "sourceUrl": "https://www.bmftoros.com/noticias/presentada-la-feria-de-san-mateo-2026/",
  "verifiedOn": "2026-09-21"
},
{
  "id": "mundotoro-aeeae561fa4b4f",
  "date": "2026-09-22",
  "location": "Logroño \"La Ribera\" (La Rioja) España",
  "type": "Corrida de toros",
  "participants": [
    "Alejandro Talavante",
    "Fabio Jiménez",
    "Morante de la Puebla"
  ],
  "time": "18:00",
  "timezone": "Europe/Madrid",
  "sourceUrl": "https://www.bmftoros.com/noticias/presentada-la-feria-de-san-mateo-2026/",
  "verifiedOn": "2026-09-21"
},
{
  "id": "mundotoro-7f9b93646d6ff5",
  "date": "2026-09-23",
  "location": "Logroño \"La Ribera\" (La Rioja) España",
  "type": "Corrida de toros",
  "participants": [
    "Borja Jiménez",
    "Daniel Luque",
    "Diego San Román"
  ],
  "time": "18:00",
  "timezone": "Europe/Madrid",
  "sourceUrl": "https://www.bmftoros.com/noticias/presentada-la-feria-de-san-mateo-2026/",
  "verifiedOn": "2026-09-21"
}
];

export function applyVerifiedStartTimes(events) {
  let applied = 0;
  for (const evidence of VERIFIED_START_TIMES) {
    const matches = events.filter(event =>
      event.id === evidence.id && event.date === evidence.date &&
      normalizeText(event.location) === normalizeText(evidence.location) &&
      normalizeText(event.type) === normalizeText(evidence.type) &&
      Array.isArray(event.participants) &&
      event.participants.length === evidence.participants.length &&
      evidence.participants.every(name =>
        event.participants.some(value => normalizeText(value) === normalizeText(name))
      )
    );
    if (matches.length !== 1) continue;
    const event = matches[0];
    if (event.time) {
      if (event.time !== evidence.time) {
        console.warn("Hora verificada en conflicto; se conserva el dato existente:", evidence.id, event.time, evidence.time);
      }
      continue;
    }
    event.time = evidence.time;
    event.fieldSources = { ...event.fieldSources, time: "Verificación documental de hora de inicio" };
    event.timeEvidence = {
      ...evidence, previousTime: null,
      reason: "Hora de inicio explícita contrastada con fecha, plaza y terna; completa agenda sin horario.",
      appliedAt: new Date().toISOString()
    };
    applied++;
  }
  return applied;
}

const DATA_DIR = "data";
const OUTPUT_FILE = path.join(DATA_DIR, "programacion.json");
const HISTORY_FILE = path.join(DATA_DIR, "historico.json");

// Las versiones anteriores a 3.4 (2) no conocen esta categoría y muestran
// cualquier encierro como «CORRIDA». Se mantienen en las fuentes maestras,
// pero no se publican hasta que la nueva versión esté distribuida.
const PUBLISH_ENCIERROS =
  process.env.PUBLISH_ENCIERROS === "true";

const SOURCE_FILES = {
  elMuletazo: path.join(DATA_DIR, "elmuletazo.json"),
  oneToro: path.join(DATA_DIR, "onetoro.json"),
  programasTaurinos: path.join(DATA_DIR, "programas-taurinos.json"),
  canalSur: path.join(DATA_DIR, "canalsur.json"),
  cmm: path.join(DATA_DIR, "cmm.json"),
  canalExtremadura: path.join(DATA_DIR, "canalextremadura.json"),
  mundoToro: path.join(DATA_DIR, "mundotoro.json"),
  lasVentas: path.join(DATA_DIR, "lasventas.json"),
  vaDeToros: path.join(DATA_DIR, "vadetoros.json"),
  aplausos: path.join(DATA_DIR, "aplausos.json"),
  sanseOficial: path.join(DATA_DIR, "sanse-oficial.json"),
  servitoro: path.join(DATA_DIR, "servitoro.json"),
  alToroMexico: path.join(DATA_DIR, "altoromexico.json")
};

const SOURCE_LABELS = {
  elMuletazo: "El Muletazo",
  oneToro: "OneToro",
  programasTaurinos: "Programas taurinos",
  canalSur: "Canal Sur",
  cmm: "CMM",
  canalExtremadura: "Canal Extremadura",
  mundoToro: "Mundotoro",
  lasVentas: "Las Ventas oficial",
  vaDeToros: "Va de Toros",
  aplausos: "Aplausos",
  sanseOficial: "Funtausa / Ayuntamiento de Sanse",
  servitoro: "Servitoro",
  alToroMexico: "Al Toro México"
};

const SOURCE_CONFIDENCE = {
  "Canal Sur": 98,
  "Canal Extremadura": 98,
  OneToro: 96,
  "El Muletazo": 90,
  "Programas taurinos": 88,
  Mundotoro: 86,
  "Las Ventas oficial": 100,
  "Va de Toros": 95,
  Aplausos: 96,
  "Funtausa / Ayuntamiento de Sanse": 100,
  Servitoro: 100,
  Telemadrid: 98,
  CMM: 98,
  RTVE: 98,
  "La 7 CyL": 98,
  "Toros en España Play": 94,
  "Al Toro México": 92
};

// Cartel oficial de EMSA para un único festejo, no horario de emisión.
const LEON_LIGHTS_IDS = new Set(["mundotoro-6534c7b41aeff8", "altoromexico-df785e7cf08816"]);
const LEON_LIGHTS_OFFICIAL = "EMSA";
const LEON_LIGHTS_URL = "https://www.emsa.mx/event-details/2do-festejo-en-plaza-de-toros-la-luz-corrida-de-las-luces";

export function applyVerifiedLeonLightsCartel(events) {
  const date = "2026-12-11";
  const location = "León (Guanajuato) México";
  const oldRoster = ["Octavio García El Payo", "David de Miranda", "Olga Casado"];
  const newRoster = ["Octavio García El Payo", "David de Miranda", "Héctor Gutiérrez", "Olga Casado"];
  const matches = events.filter(event => LEON_LIGHTS_IDS.has(event.id) ||
    (event.date === date && event.location === location && event.contentType === "festejo"));
  if (matches.length !== 1) return false;
  const row = matches[0];
  if (!LEON_LIGHTS_IDS.has(row.id) || row.date !== date || row.location !== location ||
      row.contentType !== "festejo" || row.status !== "confirmed" ||
      row.sourceLocalDate !== date || row.sourceTimeZone !== "America/Mexico_City" ||
      row.time != null || row.breeding !== "Arroyo Zarco, San Fernando" ||
      !["21:00", "20:00"].includes(row.sourceLocalTime) ||
      !["Corrida de toros", "Corrida mixta"].includes(row.type) ||
      ![oldRoster, newRoster].some(roster => JSON.stringify(row.participants) === JSON.stringify(roster))) return false;
  const provenance = row.fieldSources || {};
  if (row.sourceLocalTime === "20:00" && row.type === "Corrida mixta" &&
      row.participants.length === 4 && ["type", "localTime", "participants"].every(k => provenance[k] === LEON_LIGHTS_OFFICIAL)) return false;
  if (["type", "localTime", "participants"].some(k =>
      provenance[k] && !["Mundotoro", "Al Toro México", LEON_LIGHTS_OFFICIAL].includes(provenance[k]))) return false;
  events[events.indexOf(row)] = {
    ...row,
    sourceLocalTime: "20:00",
    type: "Corrida mixta",
    participants: newRoster,
    fieldSources: { ...provenance, type: LEON_LIGHTS_OFFICIAL, localTime: LEON_LIGHTS_OFFICIAL, participants: LEON_LIGHTS_OFFICIAL },
    sources: [...new Set([...(row.sources || []), LEON_LIGHTS_OFFICIAL])],
    sourceDetails: [
      ...(row.sourceDetails || []).filter(source => source.name !== LEON_LIGHTS_OFFICIAL),
      { name: LEON_LIGHTS_OFFICIAL, confidence: 100, sourceUrl: LEON_LIGHTS_URL, fetchedAt: null }
    ]
  };
  return true;
}

// Parrilla fechada de CyLTV: la columna (La 7 o La 8) manda, no la ruta de la página.
// Solo fechas confirmadas; no se infieren repeticiones semanales.
const VERIFIED_GRANA_Y_ORO = [
  // La 7 CyL: pases fechados de la parrilla oficial, no recurrentes.
  ...[["2026-12-18", "10:55", "11:55"], ["2026-12-19", "12:45", "13:44"]].map(([date, time, end]) => ({
    id: `cyltv-la7-grana-y-oro-${date}-${time.replace(":", "")}`,
    title: "Grana y Oro", date, time, source: "CyLTV",
    type: "Programa taurino", contentType: "programa", location: "Televisión",
    channel: "La 7 CyL", sourceLocalDate: date, sourceLocalTime: time,
    sourceTimeZone: "Europe/Madrid", sourceLocalEndDate: date, sourceLocalEndTime: end,
    status: "confirmed", televised: true, breeding: "", participants: [],
    sourceUrl: "https://www.cyltv.es/GuiaTV",
    eventUrl: "https://www.cyltvplay.es/player/d3badef6-d229-4a27-9609-03df3d17ca3/la7/la7"
  })),

  {
    "id": "cyltv-la7-grana-y-oro-2026-12-04-1055",
    "title": "Grana y Oro",
    "date": "2026-12-04",
    "time": "10:55",
    "source": "CyLTV",
    "type": "Programa taurino",
    "contentType": "programa",
    "location": "Televisión",
    "channel": "La 7 CyL",
    "sourceLocalDate": "2026-12-04",
    "sourceLocalTime": "10:55",
    "sourceTimeZone": "Europe/Madrid",
    "sourceLocalEndDate": "2026-12-04",
    "sourceLocalEndTime": "11:55",
    "status": "confirmed",
    "televised": true,
    "breeding": "",
    "participants": [],
    "sourceUrl": "https://www.cyltv.es/GuiaTV/La8/La8Leon",
    "eventUrl": "https://www.cyltvplay.es/player/d3badef6-d229-4a27-9609-03df3d17ca3/la7/la7"
  },
  {
    "id": "cyltv-la7-grana-y-oro-2026-12-05-1245",
    "title": "Grana y Oro",
    "date": "2026-12-05",
    "time": "12:45",
    "source": "CyLTV",
    "type": "Programa taurino",
    "contentType": "programa",
    "location": "Televisión",
    "channel": "La 7 CyL",
    "sourceLocalDate": "2026-12-05",
    "sourceLocalTime": "12:45",
    "sourceTimeZone": "Europe/Madrid",
    "sourceLocalEndDate": "2026-12-05",
    "sourceLocalEndTime": "13:44",
    "status": "confirmed",
    "televised": true,
    "breeding": "",
    "participants": [],
    "sourceUrl": "https://www.cyltv.es/GuiaTV/La8/La8Leon",
    "eventUrl": "https://www.cyltvplay.es/player/d3badef6-d229-4a27-9609-03df3d17ca3/la7/la7"
  },
  {
    "id": "cyltv-la8-grana-y-oro-2026-12-05-1525",
    "title": "Grana y Oro",
    "date": "2026-12-05",
    "time": "15:25",
    "source": "CyLTV",
    "type": "Programa taurino",
    "contentType": "programa",
    "location": "Televisión",
    "channel": "La 8 CyL",
    "sourceLocalDate": "2026-12-05",
    "sourceLocalTime": "15:25",
    "sourceTimeZone": "Europe/Madrid",
    "sourceLocalEndDate": "2026-12-05",
    "sourceLocalEndTime": "16:30",
    "status": "confirmed",
    "televised": true,
    "breeding": "",
    "participants": [],
    "sourceUrl": "https://www.cyltv.es/GuiaTV/La8/La8Leon",
    "eventUrl": "https://www.cyltv.es/GuiaTV/La8/La8Leon"
  },
  {
    "id": "cyltv-la8-grana-y-oro-2026-12-06-0005",
    "title": "Grana y Oro",
    "date": "2026-12-06",
    "time": "00:05",
    "source": "CyLTV",
    "type": "Programa taurino",
    "contentType": "programa",
    "location": "Televisión",
    "channel": "La 8 CyL",
    "sourceLocalDate": "2026-12-06",
    "sourceLocalTime": "00:05",
    "sourceTimeZone": "Europe/Madrid",
    "sourceLocalEndDate": "2026-12-06",
    "sourceLocalEndTime": "01:10",
    "status": "confirmed",
    "televised": true,
    "breeding": "",
    "participants": [],
    "sourceUrl": "https://www.cyltv.es/GuiaTV/La8/La8Leon",
    "eventUrl": "https://www.cyltv.es/GuiaTV/La8/La8Leon"
  },
  {
    "id": "cyltv-la8-grana-y-oro-2026-12-06-2125",
    "title": "Grana y Oro",
    "date": "2026-12-06",
    "time": "21:25",
    "source": "CyLTV",
    "type": "Programa taurino",
    "contentType": "programa",
    "location": "Televisión",
    "channel": "La 8 CyL",
    "sourceLocalDate": "2026-12-06",
    "sourceLocalTime": "21:25",
    "sourceTimeZone": "Europe/Madrid",
    "sourceLocalEndDate": "2026-12-06",
    "sourceLocalEndTime": "22:30",
    "status": "confirmed",
    "televised": true,
    "breeding": "",
    "participants": [],
    "sourceUrl": "https://www.cyltv.es/GuiaTV/La8/La8Leon",
    "eventUrl": "https://www.cyltv.es/GuiaTV/La8/La8Leon"
  },
  {
    "id": "la7rioja-grana-y-oro-2026-12-06-2130",
    "title": "Grana y Oro",
    "date": "2026-12-06",
    "time": "21:30",
    "source": "La 7 Rioja",
    "type": "Programa taurino",
    "contentType": "programa",
    "location": "Televisión",
    "channel": "La 7 Rioja",
    "sourceLocalDate": "2026-12-06",
    "sourceLocalTime": "21:30",
    "sourceTimeZone": "Europe/Madrid",
    "sourceLocalEndDate": "2026-12-06",
    "sourceLocalEndTime": "22:30",
    "status": "confirmed",
    "televised": true,
    "breeding": "",
    "participants": [],
    "sourceUrl": "https://www.7rioja.tv/GuiaTV",
    "eventUrl": "https://www.7rioja.tv/GuiaTV"
  },
  {
    "id": "cyltv-la8-grana-y-oro-2026-12-07-1030",
    "title": "Grana y Oro",
    "date": "2026-12-07",
    "time": "10:30",
    "source": "CyLTV",
    "type": "Programa taurino",
    "contentType": "programa",
    "location": "Televisión",
    "channel": "La 8 CyL",
    "sourceLocalDate": "2026-12-07",
    "sourceLocalTime": "10:30",
    "sourceTimeZone": "Europe/Madrid",
    "sourceLocalEndDate": "2026-12-07",
    "sourceLocalEndTime": "11:20",
    "status": "confirmed",
    "televised": true,
    "breeding": "",
    "participants": [],
    "sourceUrl": "https://www.cyltv.es/GuiaTV/La8/Valladolid",
    "eventUrl": "https://www.cyltv.es/GuiaTV/La8/Valladolid"
  },
  {
    "id": "cyltv-la7-grana-y-oro-2026-12-11-1056",
    "title": "Grana y Oro",
    "date": "2026-12-11",
    "time": "10:56",
    "source": "CyLTV",
    "type": "Programa taurino",
    "contentType": "programa",
    "location": "Televisión",
    "channel": "La 7 CyL",
    "sourceLocalDate": "2026-12-11",
    "sourceLocalTime": "10:56",
    "sourceTimeZone": "Europe/Madrid",
    "sourceLocalEndDate": "2026-12-11",
    "sourceLocalEndTime": "11:56",
    "status": "confirmed",
    "televised": true,
    "breeding": "",
    "participants": [],
    "sourceUrl": "https://www.cyltv.es/GuiaTV/La8/La8Valladolid",
    "eventUrl": "https://www.cyltvplay.es/player/d3badef6-d229-4a27-9609-03df3d17ca3/la7/la7"
  },
  {
    "id": "cyltv-la7-grana-y-oro-2026-12-12-1249",
    "title": "Grana y Oro",
    "date": "2026-12-12",
    "time": "12:49",
    "source": "CyLTV",
    "type": "Programa taurino",
    "contentType": "programa",
    "location": "Televisión",
    "channel": "La 7 CyL",
    "sourceLocalDate": "2026-12-12",
    "sourceLocalTime": "12:49",
    "sourceTimeZone": "Europe/Madrid",
    "sourceLocalEndDate": "2026-12-12",
    "sourceLocalEndTime": "13:44",
    "status": "confirmed",
    "televised": true,
    "breeding": "",
    "participants": [],
    "sourceUrl": "https://www.cyltv.es/GuiaTV/La8/La8Valladolid",
    "eventUrl": "https://www.cyltvplay.es/player/d3badef6-d229-4a27-9609-03df3d17ca3/la7/la7"
  },
  {
    "id": "cyltv-la8-grana-y-oro-2026-12-12-1525",
    "title": "Grana y Oro",
    "date": "2026-12-12",
    "time": "15:25",
    "source": "CyLTV",
    "type": "Programa taurino",
    "contentType": "programa",
    "location": "Televisión",
    "channel": "La 8 CyL",
    "sourceLocalDate": "2026-12-12",
    "sourceLocalTime": "15:25",
    "sourceTimeZone": "Europe/Madrid",
    "sourceLocalEndDate": "2026-12-12",
    "sourceLocalEndTime": "16:30",
    "status": "confirmed",
    "televised": true,
    "breeding": "",
    "participants": [],
    "sourceUrl": "https://www.cyltv.es/GuiaTV/La8/La8Valladolid",
    "eventUrl": "https://www.cyltv.es/GuiaTV/La8/La8Valladolid"
  },
  {
    "id": "cyltv-la8-grana-y-oro-2026-12-13-0005",
    "title": "Grana y Oro",
    "date": "2026-12-13",
    "time": "00:05",
    "source": "CyLTV",
    "type": "Programa taurino",
    "contentType": "programa",
    "location": "Televisión",
    "channel": "La 8 CyL",
    "sourceLocalDate": "2026-12-13",
    "sourceLocalTime": "00:05",
    "sourceTimeZone": "Europe/Madrid",
    "sourceLocalEndDate": "2026-12-13",
    "sourceLocalEndTime": "01:10",
    "status": "confirmed",
    "televised": true,
    "breeding": "",
    "participants": [],
    "sourceUrl": "https://www.cyltv.es/GuiaTV/La8/La8Valladolid",
    "eventUrl": "https://www.cyltv.es/GuiaTV/La8/La8Valladolid"
  },
  {
    "id": "cyltv-la8-grana-y-oro-2026-12-13-2125",
    "title": "Grana y Oro",
    "date": "2026-12-13",
    "time": "21:25",
    "source": "CyLTV",
    "type": "Programa taurino",
    "contentType": "programa",
    "location": "Televisión",
    "channel": "La 8 CyL",
    "sourceLocalDate": "2026-12-13",
    "sourceLocalTime": "21:25",
    "sourceTimeZone": "Europe/Madrid",
    "sourceLocalEndDate": "2026-12-13",
    "sourceLocalEndTime": "22:30",
    "status": "confirmed",
    "televised": true,
    "breeding": "",
    "participants": [],
    "sourceUrl": "https://www.cyltv.es/GuiaTV/La8/La8Valladolid",
    "eventUrl": "https://www.cyltv.es/GuiaTV/La8/La8Valladolid"
  },
  {
    "id": "la7rioja-grana-y-oro-2026-12-13-2130",
    "title": "Grana y Oro",
    "date": "2026-12-13",
    "time": "21:30",
    "source": "La 7 Rioja",
    "type": "Programa taurino",
    "contentType": "programa",
    "location": "Televisión",
    "channel": "La 7 Rioja",
    "sourceLocalDate": "2026-12-13",
    "sourceLocalTime": "21:30",
    "sourceTimeZone": "Europe/Madrid",
    "sourceLocalEndDate": "2026-12-13",
    "sourceLocalEndTime": "22:30",
    "status": "confirmed",
    "televised": true,
    "breeding": "",
    "participants": [],
    "sourceUrl": "https://www.7rioja.tv/GuiaTV",
    "eventUrl": "https://www.7rioja.tv/Directo"
  }
];

const VERIFIED_GRANA_Y_ORO_SALAMANCA = [
  // La 8 Salamanca: bloques fechados de la guía oficial, no una recurrencia.
  ...[["2026-12-19", "15:25", "16:30"], ["2026-12-20", "00:05", "01:10"], ["2026-12-20", "21:25", "22:30"],
       ["2026-12-27", "00:00", "01:05"], ["2026-12-28", "10:30", "11:20"]].map(([date, time, end]) => ({
    id: `cyltv-la8-salamanca-grana-y-oro-${date}-${time.replace(":", "")}`,
    title: "Grana y Oro", date, time, source: "CyLTV",
    type: "Programa taurino", contentType: "programa", location: "Televisión",
    channel: "La 8 Salamanca", sourceLocalDate: date, sourceLocalTime: time,
    sourceTimeZone: "Europe/Madrid", sourceLocalEndDate: date, sourceLocalEndTime: end,
    status: "confirmed", televised: true, breeding: "", participants: [],
    sourceUrl: "https://www.cyltv.es/GuiaTV/La8/Salamanca",
    eventUrl: "https://www.cyltvplay.es/player/4b93450f-34f7-4301-9dc1-d43b076f117/la8sa/la-8-salamanca"
  }))
];

const VERIFIED_GRANA_Y_ORO_JAN_2027 = [
  {
    id:"cyltv-la7-grana-y-oro-2027-01-02-1248", title:"Grana y Oro", date:"2027-01-02", time:"12:48",
    source:"CyLTV", type:"Programa taurino", contentType:"programa", location:"Televisión", channel:"La 7 CyL",
    sourceLocalDate:"2027-01-02", sourceLocalTime:"12:48", sourceTimeZone:"Europe/Madrid",
    sourceLocalEndDate:"2027-01-02", sourceLocalEndTime:"13:43", status:"confirmed", televised:true,
    breeding:"", participants:[], sourceUrl:"https://www.cyltv.es/GuiaTV",
    eventUrl:"https://www.cyltvplay.es/player/d3badef6-d229-4a27-9609-03df3d17ca3/la7/la7"
  },
  ...[["2027-01-02","15:25","16:30"], ["2027-01-03","21:25","22:30"], ["2027-01-04","10:30","11:20"]].map(([date,time,end]) => ({
    id:`cyltv-la8-salamanca-grana-y-oro-${date}-${time.replace(":", "")}`,
    title:"Grana y Oro", date, time, source:"CyLTV", type:"Programa taurino", contentType:"programa",
    location:"Televisión", channel:"La 8 Salamanca", sourceLocalDate:date, sourceLocalTime:time,
    sourceTimeZone:"Europe/Madrid", sourceLocalEndDate:date, sourceLocalEndTime:end, status:"confirmed",
    televised:true, breeding:"", participants:[], sourceUrl:"https://www.cyltv.es/GuiaTV/La8/La8Salamanca",
    eventUrl:"https://www.cyltvplay.es/player/4b93450f-34f7-4301-9dc1-d43b076f117/la8sa/la-8-salamanca"
  }))
];

export function projectVerifiedJanuary2027GranaYOro(events, todayKey) {
  return projectGranaYOroSlots(events, todayKey, VERIFIED_GRANA_Y_ORO_JAN_2027);
}

// Horas y cierres de la guía fechada de CMM; no se proyecta una recurrencia.
const VERIFIED_CMM_DEC19_20 = [
  ["2026-12-19", "07:30", "08:00", "NUESTRO CAMPO BRAVO (2008)", 30],
  ["2026-12-19", "08:00", "08:30", "NUESTRO CAMPO BRAVO (2008)", 30],
  ["2026-12-19", "11:45", "12:15", "TOREROS, HISTORIA Y ARTE", 30],
  ["2026-12-19", "12:15", "12:45", "TOREROS, HISTORIA Y ARTE", 30],
  ["2026-12-19", "12:45", "13:30", "TIEMPO DE TOROS (2026)", 45],
  ["2026-12-19", "17:45", "20:00", "TOROS: LO MEJOR DE LA TEMPORADA", 135],
  ["2026-12-20", "07:30", "08:00", "NUESTRO CAMPO BRAVO (2008)", 30],
  ["2026-12-20", "08:00", "08:30", "NUESTRO CAMPO BRAVO (2008)", 30],
  ["2026-12-20", "17:15", "20:00", "TOROS: LO MEJOR DE LA TEMPORADA", 165],
];

export function projectVerifiedCmmDec19And20(events, todayKey) {
  if (!todayKey) return 0;
  let added = 0;
  for (const [date, time, end, title, durationMinutes] of VERIFIED_CMM_DEC19_20) {
    if (date < todayKey) continue;
    const id = `cmm-${date}-${time.replace(":", "")}-parrilla`;
    const matches = events.filter(row => row.channel === "CMM" &&
      (row.sourceLocalDate || row.date) === date &&
      (row.sourceLocalTime || row.time) === time);
    const timing = {
      sourceLocalDate: date, sourceLocalTime: time, sourceTimeZone: "Europe/Madrid",
      sourceLocalEndDate: date, sourceLocalEndTime: end, durationMinutes
    };
    const eventUrl = "https://www.cmmplay.es/live/469/Television";
    if (matches.length) {
      const [row] = matches;
      if (matches.length !== 1 || row.contentType !== "programa" ||
          normalizeText(row.title || row.name) !== normalizeText(title) ||
          (row.status && !["confirmed", "probable"].includes(row.status)) ||
          Object.keys(timing).some(key => row[key] != null && row[key] !== timing[key])) continue;
      events[events.indexOf(row)] = { ...row, ...timing, eventUrl };
      continue;
    }
    if (events.some(row => row.id === id)) continue;
    events.push({
      ...normalizeProgramEvent({ id, date, time, title, source: "CMM", channel: "CMM",
        televised: true, sourceUrl: "https://www.cmmedia.es/programacion/tv" }),
      ...timing, eventUrl, status: "confirmed"
    });
    added += 1;
  }
  return added;
}

const CHRISTMAS_WEEKEND_TV = [
  {id:"cmm-2026-12-26-1215-ruedos-con-historia", date:"2026-12-26", time:"12:15", end:"12:45",
    title:"Ruedos con historia", channel:"CMM", source:"CMM",
    sourceUrl:"https://www.cmmedia.es/programacion/tv", eventUrl:"https://www.cmmplay.es/live/469"},
  {id:"cyltv-la7-grana-y-oro-2026-12-26-1244", date:"2026-12-26", time:"12:44", end:"13:43",
    title:"Grana y Oro", channel:"La 7 CyL", source:"CyLTV",
    sourceUrl:"https://www1.cyltv.es/GuiaTV",
    eventUrl:"https://www.cyltvplay.es/player/d3badef6-d229-4a27-9609-03df3d17ca3/la7/la7"},
  ...[["2026-12-26", "15:25"], ["2026-12-27", "21:25"]].map(([date, time]) => ({
    id:`cyltv-la8-salamanca-grana-y-oro-${date}-${time.replace(":", "")}`, date, time,
    end:time === "15:25" ? "16:30" : "22:30", title:"Grana y Oro", channel:"La 8 Salamanca", source:"CyLTV",
    sourceUrl:"https://www.cyltv.es/GuiaTV/La8/La8Salamanca",
    eventUrl:"https://www.cyltvplay.es/player/4b93450f-34f7-4301-9dc1-d43b076f117/la8sa/la-8-salamanca"
  }))
];

function christmasWeekendSignal(value) {
  const key = normalizeText(value || "");
  if (/^(?:la ?7(?: cyl)?|cyltv ?7)$/.test(key)) return "La 7 CyL";
  if (/^(?:la ?8 salamanca|cyltv ?8 salamanca)$/.test(key)) return "La 8 Salamanca";
  if (/^(?:la ?8(?: cyl)?|cyltv ?8)$/.test(key)) return "La 8";
  return normalizeChannel(value) === "CMM" ? "CMM" : key;
}

// Only dated official emissions. In particular, do not change the CMM reader's
// batch positions: those suffixes are already used as identifiers for alerts.
export function projectVerifiedChristmasWeekendTV(events, todayKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(todayKey ?? "")) return 0;
  let added = 0;
  for (const {date, time, end, ...official} of CHRISTMAS_WEEKEND_TV) {
    if (date < todayKey || events.some(row => {
      if (row.id === official.id) return true;
      if ((row.sourceLocalDate || row.date) !== date) return false;
      const signal = christmasWeekendSignal(row.channel);
      const sameTitle = normalizeText(row.title || row.name || "") === normalizeText(official.title);
      const sameTime = (row.sourceLocalTime || row.time) === time;
      // A general La 8 entry at the same time could be this local emission.
      return (signal === official.channel && (sameTitle || sameTime)) ||
        (official.channel === "La 8 Salamanca" && signal === "La 8" && sameTitle && sameTime);
    })) continue;

    const timing = {sourceLocalDate:date, sourceLocalTime:time, sourceTimeZone:"Europe/Madrid",
      sourceLocalEndDate:date, sourceLocalEndTime:end};
    const row = normalizeProgramEvent({...official, date, time, televised:true, status:"confirmed", ...timing});
    events.push({...row, ...timing, status:"confirmed", confidence:94,
      fieldSources:{...row.fieldSources, localTime:official.sourceUrl}});
    added++;
  }
  return added;
}

export function projectVerifiedGranaYOro(events, todayKey) {
  return projectGranaYOroSlots(events, todayKey, VERIFIED_GRANA_Y_ORO);
}

export function projectVerifiedGranaYOroSalamanca(events, todayKey) {
  return projectGranaYOroSlots(events, todayKey, VERIFIED_GRANA_Y_ORO_SALAMANCA);
}

function projectGranaYOroSlots(events, todayKey, slots) {
  if (!todayKey) return 0;
  const channelKey = value => {
    const key = normalizeText(value || "");
    if (/^(?:la ?7(?: cyl)?|cyltv ?7)$/.test(key)) return "la7";
    if (/^(?:la ?8(?: cyl)?|cyltv ?8)$/.test(key)) return "la8";
    if (/^(?:la ?8 salamanca|cyltv ?8 salamanca)$/.test(key)) return "la8salamanca";
    if (/^(?:la ?7(?: de la)? rioja|7 ?rioja)$/.test(key)) return "la7rioja";
    return key;
  };
  let added = 0;
  for (const official of slots) {
    if (official.date < todayKey) continue;
    const broadcaster = channelKey(official.channel);
    const sameDayOnChannel = row => row.contentType === "programa" &&
      normalizeText(row.title || row.name) === "grana y oro" &&
      row.date === official.date && channelKey(row.channel) === broadcaster;
    const samePass = row => sameDayOnChannel(row) && row.time === official.time;
    // Una ficha genérica de La 8 al mismo minuto podría ser la misma emisión.
    // No renombrar ni crear un duplicado si la provincia no viene confirmada.
    if (broadcaster === "la8salamanca" && events.some(row => row.contentType === "programa" &&
      normalizeText(row.title || row.name) === "grana y oro" &&
      (row.sourceLocalDate || row.date) === official.date &&
      (row.sourceLocalTime || row.time) === official.time && channelKey(row.channel) === "la8")) continue;
    const matches = events.filter(row => row.id === official.id ||
      (broadcaster === "la7rioja" ? sameDayOnChannel(row) : samePass(row)));
    if (matches.length > 1 || (matches.length === 1 && !samePass(matches[0]))) continue;
    const timing = {
      sourceLocalDate: official.date,
      sourceLocalTime: official.time,
      sourceTimeZone: official.sourceTimeZone,
      sourceLocalEndDate: official.sourceLocalEndDate,
      sourceLocalEndTime: official.sourceLocalEndTime
    };
    if (matches.length === 1) {
      const current = matches[0];
      if ((current.sourceLocalDate && current.sourceLocalDate !== official.date) ||
          (current.sourceLocalTime && current.sourceLocalTime !== official.time) ||
          (current.sourceTimeZone && current.sourceTimeZone !== official.sourceTimeZone) ||
          (current.sourceLocalEndDate && current.sourceLocalEndDate !== official.sourceLocalEndDate) ||
          (current.sourceLocalEndTime && current.sourceLocalEndTime !== official.sourceLocalEndTime) ||
          !["confirmed", "probable"].includes(current.status)) continue;
      events[events.indexOf(current)] = { ...current, ...timing, status: "confirmed" };
      continue;
    }
    events.push({
      ...normalizeProgramEvent(official),
      ...timing,
      status: "confirmed",
      confidence: 94
    });
    added += 1;
  }
  return added;
}

// PlazaTicket publica una ficha por tarde; el mediodía de la entrevista
// corresponde a la gallera y el elenco ganadero de la feria no se reparte por inferencia.
const VERIFIED_LURIN_CARTELS = [
  {
    id: "plazaticket-la-esperanza-143",
    date: "2026-12-08",
    sourceUrl: "https://plazaticket.com/evento/primera-tarde",
    participants: ["Sebastián Castella", "Alejandro Talavante", "Joaquín Galdós"]
  },
  {
    id: "plazaticket-la-esperanza-144",
    date: "2026-12-12",
    sourceUrl: "https://plazaticket.com/evento/segunda-tarde",
    participants: ["Morenito de Aranda", "David Galván", "Fernando Adrián"]
  }
];

// Solo el encierro anunciado para la segunda tarde, no una lista de lidia.
const LURIN_SECOND_HERD_SOURCE =
  "https://panoramataurinocanta.blogspot.com/2026/12/espectacular-cierre-de-temporada-limena.html";

export function enrichVerifiedLurinSecondHerd(row) {
  if (row.id !== "plazaticket-la-esperanza-144" ||
      (row.sourceLocalDate || row.date) !== "2026-12-12" ||
      row.country !== "Perú" || row.sourceTimeZone !== "America/Lima" ||
      !/\blurin\b/.test(normalizeText(row.location)) ||
      row.status !== "confirmed" ||
      JSON.stringify((row.participants || []).map(normalizeText).sort()) !==
        JSON.stringify(["david galvan", "fernando adrian", "morenito de aranda"]) ||
      (row.breeding || "").trim() ||
      (row.cattleCount != null && row.cattleCount !== 6)) return row;
  return { ...row,
    breeding: "San Pedro (3 toros) y tres toros de hierros españoles por confirmar",
    cattleCount: 6,
    fieldSources: { ...row.fieldSources, breeding: LURIN_SECOND_HERD_SOURCE, cattleCount: LURIN_SECOND_HERD_SOURCE }
  };
}

export function projectVerifiedLurinCartels(events, todayKey) {
  let added = 0;
  for (const official of VERIFIED_LURIN_CARTELS) {
    if (official.date < todayKey) continue;
    const sameId = events.findIndex(row => row.id === official.id);
    if (sameId >= 0) {
      events[sameId] = enrichVerifiedLurinSecondHerd(events[sameId]);
      continue;
    }
    // Si otra fuente ya publicó la misma tarde, incluso con estado distinto
    // o con el cartel incompleto, no crear una ficha paralela.
    if (events.some(row => {
      if (row.id === official.id) return true;
      if (row.date !== official.date || row.contentType !== "festejo") return false;
      const place = normalizeText([row.location, row.plaza, row.name, row.title].filter(Boolean).join(" "));
      return /\blurin\b/.test(place) ||
        (/\bla esperanza\b/.test(place) && (row.country === "Perú" || /\b(lima|peru)\b/.test(place))) ||
        (row.country === "Perú" && official.participants.every(name => (row.participants || []).some(candidate =>
          normalizeText(name) === normalizeText(candidate))));
    })) continue;
    events.push(enrichVerifiedLurinSecondHerd({
      ...normalizeGenericEvent({
        ...official,
        location: "Lurín (Lima) Perú",
        plaza: "Plaza de Toros La Esperanza",
        type: "Corrida de toros",
        country: "Perú",
        channel: "Sin TV",
        televised: false,
        televisionUnconfirmed: true,
        sourceLocalDate: official.date,
        sourceLocalTime: "15:30",
        sourceTimeZone: "America/Lima"
      }, "PlazaTicket"),
      status: "confirmed",
      confidence: 94
    }));
    added += 1;
  }
  return added;
}

// Cartel de Taurina Porcel y del Ayuntamiento, reproducido por El Accitano.
// Programación taurina puntual: la parrilla de RTVA fija el bloque y el día civil.
const VERIFIED_CANAL_SUR_20261203 = [
  [
    "canalsur-el-legado-cristina-sanchez-2026-12-03-0010",
    "El Legado de… Cristina Sánchez",
    "00:10",
    "01:45",
    "https://www.canalsur.es/rtva/comunicacion/legado-repasa-vida-cristina-sanchez_1_1332531.html"
  ],
  [
    "canalsur-6-toreros-yankees-2026-12-03-0145",
    "6 Toreros Yankees 6",
    "01:45",
    "04:10",
    "https://www.canalsur.es/rtva/canal-sur-en-el-mundo/6-toreros-yankees_1_1320860.html"
  ]
];
const CANAL_SUR_VERIFIED_GUIDE = "https://www.canalsur.es/guia-programacion/canal-sur-television-79/";

export function projectVerifiedCanalSurNight(events, todayKey) {
  const date = "2026-12-03";
  if (date < todayKey) return 0;
  let added = 0;
  for (const [id, title, time, end, eventUrl] of VERIFIED_CANAL_SUR_20261203) {
    const alreadyPresent = events.some(row => row.id === id || (
      row.contentType === "programa" &&
      (row.sourceLocalDate || row.date) === date &&
      (row.sourceLocalTime || row.time) === time &&
      /^canal sur(?: |$)/.test(normalizeText(row.channel || ""))
    ));
    if (alreadyPresent) continue;
    const schedule = {
      sourceLocalDate: date, sourceLocalTime: time, sourceTimeZone: "Europe/Madrid",
      sourceLocalEndDate: date, sourceLocalEndTime: end
    };
    events.push({
      ...normalizeProgramEvent({
        id, title, date, time, source: "Canal Sur", channel: "Canal Sur",
        status: "confirmed", televised: true,
        sourceUrl: CANAL_SUR_VERIFIED_GUIDE, eventUrl, ...schedule
      }),
      ...schedule, status: "confirmed", confidence: 94
    });
    added += 1;
  }
  return added;
}

// La parrilla del jueves incluye la madrugada del viernes: fecha civil de data-start/data-end.
export function projectVerifiedCanalSurAndaluciaNight(events, todayKey) {
  const date = "2026-12-11";
  const signal = "Canal Sur Andalucía";
  const guide = "https://www.canalsur.es/guia-programacion/canal-sur-andalucia-80/";
  if (todayKey < "2026-12-10" || date < todayKey) return 0;
  let added = 0;
  for (const [slug, title, time, end] of [
    ["al-sur-del-tiempo", "Al sur del Tiempo", "00:10", "01:05"],
    ["toreros-historia-y-arte", "Toreros, historia y arte", "01:05", "01:35"],
    ["ruedos-con-historia", "Ruedos con historia", "01:35", "02:05"]
  ]) {
    const id = `canalsur-andalucia-${slug}-${date}-${time.replace(":", "")}`;
    if (events.some(row => row.id === id || (row.contentType === "programa" &&
      (row.sourceLocalDate || row.date) === date && (row.sourceLocalTime || row.time) === time &&
      [row.channel, ...(row.channels || [])].some(item => torosParaTodosSignal(item) === signal)))) continue;
    const schedule = {
      sourceLocalDate: date, sourceLocalTime: time, sourceTimeZone: "Europe/Madrid",
      sourceLocalEndDate: date, sourceLocalEndTime: end
    };
    events.push({
      ...normalizeProgramEvent({
        id, title, date, time, source: signal, channel: signal,
        status: "confirmed", televised: true, sourceUrl: guide, eventUrl: guide, ...schedule
      }, signal, "2026-12-10T09:52:33.000Z"),
      ...schedule, channel: signal, status: "confirmed", confidence: 94
    });
    added += 1;
  }
  return added;
}

// Pase fechado de la parrilla de TV Azteca: no recurrente ni corrida en directo.
export function projectVerifiedMexicoBravoDec16(events, todayKey) {
  const date = "2026-12-16", title = "México Bravo";
  const id = "adn-mexico-bravo-2026-12-16-0030";
  const guide = "https://www.tvazteca.com/#:~:text=M%C3%A9xico%20Bravo";
  const channel = "adn Noticias";
  if (!todayKey || date < todayKey || events.some(row => row.id === id ||
    ((row.sourceLocalDate || row.date) === date &&
      normalizeText(row.title || row.name) === "mexico bravo"))) return 0;
  const schedule = { sourceLocalDate: date, sourceLocalTime: "00:30",
    sourceTimeZone: "America/Mexico_City", sourceLocalEndDate: date, sourceLocalEndTime: "01:00" };
  events.push({ ...normalizeProgramEvent({
    id, title, date, time: "07:30", channel, source: "TV Azteca", sourceUrl: guide,
    eventUrl: "https://www.adn40.mx/tv-en-vivo/", fieldSources: { localTime: guide },
    televised: true, televisionUnconfirmed: false, ...schedule
  }), ...schedule, status: "confirmed", confidence: 96 });
  return 1;
}

// Franja fechada de Andalucía Televisión, distinta de Canal Sur Andalucía.
export function projectVerifiedAndaluciaTvDec14(events, todayKey) {
  const date = "2026-12-14", time = "13:00", end = "13:55";
  const id = "toros-para-todos-2026-12-14-1300-andalucia-television";
  const title = "Toros para Todos", channel = "Andalucía Televisión";
  const guide = "https://www.canalsur.es/guia-programacion/andalucia-television-75/";
  if (date < todayKey || events.some(row => row.id === id ||
    (row.contentType === "programa" && isTorosParaTodosTitle(row.title || row.name) &&
     (row.sourceLocalDate || row.date) === date && (row.sourceLocalTime || row.time) === time &&
     [row.channel, ...(row.channels || [])].some(s => torosParaTodosSignal(s) === channel)))) return 0;
  const schedule = {sourceLocalDate: date, sourceLocalTime: time, sourceTimeZone: "Europe/Madrid",
    sourceLocalEndDate: date, sourceLocalEndTime: end};
  events.push({
    ...normalizeProgramEvent({
      id, title, date, time, channel, source: channel, sourceUrl: guide,
      fieldSources: { localTime: guide }, televised: true, televisionUnconfirmed: false, ...schedule
    }),
    // El enlace es de procedencia, no de reproducción.
    eventUrl: null, status: "confirmed", confidence: 90
  });
  return 1;
}

export function projectVerifiedCanalSurMorante(events, todayKey) {
  const date = "2026-12-05";
  if (date < todayKey) return 0;
  const title = "Morante, el genio de La Puebla";
  const signals = [
    ["canalsur-morante-2026-12-05-1930", "Canal Sur", "19:30", CANAL_SUR_VERIFIED_GUIDE],
    ["canalsur-andalucia-morante-2026-12-05-1925", "Canal Sur Andalucía", "19:25",
      "https://www.canalsur.es/guia-programacion/canal-sur-andalucia-80/"]
  ];
  let added = 0;
  for (const [id, channel, time, sourceUrl] of signals) {
    if (events.some(row => {
      if (row.id === id) return true;
      if (row.contentType !== "programa" || (row.sourceLocalDate || row.date) !== date) return false;
      const existingSignal = normalizeText(row.channel || "");
      const sameSignal = channel === "Canal Sur"
        ? /^(?:canal sur|canal sur tv|canal sur television)$/.test(existingSignal)
        : existingSignal === "canal sur andalucia";
      return sameSignal && normalizeText(row.title || row.name || "").includes("morante") &&
        normalizeText(row.title || row.name || "").includes("genio de la puebla");
    })) continue;
    const schedule = {
      sourceLocalDate: date, sourceLocalTime: time, sourceTimeZone: "Europe/Madrid",
      sourceLocalEndDate: date, sourceLocalEndTime: "20:30"
    };
    events.push({
      ...normalizeProgramEvent({id, title, date, time, source:channel, channel,
        status:"confirmed", televised:true, sourceUrl, ...schedule}),
      channel, ...schedule, status:"confirmed", confidence:94
    });
    added += 1;
  }
  return added;
}

// À Punt: emisión del 6 de diciembre en su señal terrestre, no en internet.
// La corrida original de Acho es del 25 de octubre: esta ficha solo es TV.
export function projectVerifiedApuntAchoReplay(events, todayKey) {
  const date = "2026-12-06";
  const time = "18:10";
  const id = "apunt-acho-victorino-2026-12-06-1810";
  if (date < todayKey || events.some(row => {
    if (row.id === id) return true;
    if ((row.sourceLocalDate || row.date) !== date ||
        !/^a punt(?: |$)/.test(normalizeText(row.channel || ""))) return false;
    const label = normalizeText(row.title || row.name || "");
    return label.includes("acho") || (row.sourceLocalTime || row.time) === time;
  })) return 0;
  const schedule = {
    sourceLocalDate: date, sourceLocalTime: time, sourceTimeZone: "Europe/Madrid",
    sourceLocalEndDate: date, sourceLocalEndTime: "21:00"
  };
  const sourceUrl = "https://www.apuntmedia.es/programacio/tv/despus-dema-no-l-altre";
  events.push({
    ...normalizeProgramEvent({
      id, title: "Feria de Acho (25/10): diferido, solo TV terrestre",
      date, time, source: "À Punt", channel: "À Punt",
      status: "confirmed", televised: true, deferred: true, sourceUrl, ...schedule
    }),
    ...schedule, status: "confirmed", confidence: 94
  });
  return 1;
}

// Pases fechados de La 2, no una regla semanal. La previsión de RTVE leída el
// 11 dic. identifica el sábado 12 en el cuerpo: Página Dos 12:55,
// Tendido Cero 13:25, Jara y Sedal 14:15 (hora peninsular).
// La guía oficial del 18 dic. confirma el pase del 19 con el mismo tramo.
export function projectVerifiedTendidoCeroLa2(events, todayKey) {
  let added = 0;
  for (const { date, time, endTime, sourceUrl = "https://www.rtve.es/play/guia-tve/la2/ma%C3%B1ana" } of [
    { date: "2026-12-05", time: "13:25", endTime: "14:15" },
    { date: "2026-12-12", time: "13:25", endTime: "14:15" },
    { date: "2026-12-19", time: "13:25", endTime: "14:15", sourceUrl: "https://www.rtve.es/play/guia-tve/" }
  ]) {
    const id = `rtve-la2-tendido-cero-${date}-${time.replace(":", "")}`;
    if (date < todayKey || events.some(row => row.id === id || (
      (row.sourceLocalDate || row.date) === date &&
      /^(?:rtve )?la ?2(?: (?:tve|rtve))?$/.test(normalizeText(row.channel || "")) &&
      normalizeText(row.title || row.name || "").includes("tendido cero")
    ))) continue;
    const schedule = {
      sourceLocalDate: date, sourceLocalTime: time, sourceTimeZone: "Europe/Madrid",
      sourceLocalEndDate: date, sourceLocalEndTime: endTime
    };
    events.push({
      ...normalizeProgramEvent({
        id, title: "Tendido Cero", date, time, source: "RTVE", channel: "La 2",
        status: "confirmed", televised: true, ...schedule,
        sourceUrl,
        eventUrl: "https://www.rtve.es/play/videos/tendido-cero/"
      }),
      channel: "La 2", ...schedule, status: "confirmed", confidence: 94
    });
    added++;
  }
  return added;
}

// Pases fechados de la guía oficial; no implican disponibilidad en un operador.
export function projectVerifiedTendidoCeroInternacional(events, todayKey) {
  const date = "2026-12-13";
  if (date < todayKey) return 0;
  let added = 0;
  for (const [feed, region, time, end] of [
    ["europa", "Europa", "01:40", "02:35"],
    ["america", "América", "07:35", "08:30"]
  ]) {
    const channel = "TVE Internacional " + region;
    const id = `rtve-int-${feed}-tendido-cero-${date}-${time.replace(":", "")}`;
    if (events.some(row => row.id === id || (
      (row.sourceLocalDate || row.date) === date &&
      normalizeText(row.channel || "") === normalizeText(channel) &&
      normalizeText(row.title || row.name || "").includes("tendido cero")
    ))) continue;
    const schedule = {
      sourceLocalDate: date, sourceLocalTime: time, sourceTimeZone: "Europe/Madrid",
      sourceLocalEndDate: date, sourceLocalEndTime: end
    };
    events.push({
      ...normalizeProgramEvent({
        id, title: "Tendido Cero", date, time, source: "RTVE", channel,
        status: "confirmed", televised: true, ...schedule,
        sourceUrl: "https://www.rtve.es/play/tve-internacional/emiratos-arabes-unidos/",
        eventUrl: "https://www.rtve.es/play/videos/tendido-cero/"
      }),
      channel, ...schedule, status: "confirmed", confidence: 94
    });
    added++;
  }
  return added;
}

export function projectVerifiedDolarCartel(events, todayKey) {
  const date = "2026-12-06";
  const id = "dolar-granada-2026-12-06-novillada";
  if (date < todayKey || events.some(event => {
    if (event.id === id) return true;
    if ((event.sourceLocalDate || event.date) !== date || event.contentType !== "festejo") return false;
    const place = normalizeText([event.location, event.plaza, event.name].filter(Boolean).join(" "));
    return /\bdolar\b/.test(place);
  })) return 0;

  events.push({
    ...normalizeGenericEvent({
      id, date, time: "12:00",
      location: "Dólar (Granada)",
      plaza: "Plaza de Toros de Dólar",
      country: "España",
      type: "Novillada sin picadores",
      breeding: "Espartaco",
      cattleCount: 6,
      participants: ["Pablo Hernández", "Adrián Gabella", "Israel Guirao"],
      channel: "Sin TV",
      televised: false,
      televisionUnconfirmed: true,
      sourceLocalDate: date,
      sourceLocalTime: "12:00",
      sourceTimeZone: "Europe/Madrid",
      sourceUrl: "https://elaccitano.com/novillada-sin-picadores-dolar-san-andres-2026/"
    }, "El Accitano"),
    status: "confirmed",
    confidence: 94
  });
  return 1;
}

// Cartel presentado por Tauroemoción el 03/12/2026 en la Diputación de Málaga.
export function projectVerifiedMalaguetaTribute(events, todayKey) {
  const date = "2027-02-27";
  const id = "malagueta-2027-02-27-festival-ricardo-ortiz";
  if (date < todayKey || events.some(row => {
    if (row.id === id) return true;
    if ((row.sourceLocalDate || row.date) !== date || row.contentType === "programa") return false;
    const place = normalizeText([row.location, row.plaza, row.name, row.title].filter(Boolean).join(" "));
    return /\bmalagueta\b/.test(place) ||
      (/\bmalaga\b/.test(place) && /\bricardo ortiz\b/.test(place)) ||
      (normalizeText(row.location) === "malaga" && /\bfestival\b/.test(normalizeText(row.type)));
  })) return 0;
  const sourceUrl = "https://cadenaser.com/andalucia/2026/12/03/cartel-de-lujo-para-el-festival-en-memoria-de-ricardo-ortiz-el-27-de-febrero-en-la-malagueta-radio-sevilla/";
  events.push({
    ...normalizeGenericEvent({
      id, date, time: "17:00", location: "Málaga (La Malagueta)",
      title: "Festival benéfico en homenaje a Ricardo Ortiz", country: "España", type: "Festival",
      participants: ["Juan Mora", "Enrique Ponce", "Salvador Vega", "Cayetano", "Manuel Martínez"],
      breeding: "Santiago Domecq, Garcigrande, El Freixo, Talavante, Martín Lorca",
      channel: "Sin TV", televised: false, televisionUnconfirmed: true,
      sourceLocalDate: date, sourceLocalTime: "17:00", sourceTimeZone: "Europe/Madrid",
      sourceUrl
    }, "Cadena SER"),
    status: "confirmed", confidence: 94
  });
  return 1;
}

const MOROLEON_CARTEL_SOURCE = "https://suertematadortoros.com/blog/2026/12/02/dan-a-conocer-3-carteles-de-talla-internacional-para-la-feria-de-moroleon-gto/";
const VERIFIED_MOROLEON_CARTELS = [
  ["2027-01-14", 6, "Enrique Fraga", ["Leo Valadez", "Jesús Enrique Colombo", "Francisco Martínez"]],
  ["2027-01-15", 6, "Tequisquiapan", ["Emilio de Justo", "Jorge Sotelo", "Arturo Gilio"]],
  ["2027-01-16", 8, "Fernando de la Mora", ["Antonio Ferrera", "Diego Silveti", "David de Miranda", "Diego San Román"]]
];

export function projectVerifiedMoroleonCartels(events, todayKey) {
  let added = 0;
  for (const [date, cattleCount, breeding, participants] of VERIFIED_MOROLEON_CARTELS) {
    const id = `moroleon-${date}-corrida`;
    if (date < todayKey || events.some(row => {
      if (row.id === id) return true;
      if ((row.sourceLocalDate || row.date) !== date || row.contentType === "programa") return false;
      return /\bmoroleon\b|\balma barragan\b/.test(
        normalizeText([row.location, row.plaza, row.name, row.title].filter(Boolean).join(" "))
      );
    })) continue;
    // El cartel fechado no da hora. No heredar la del ciclo de 2026,
    // ni equiparar los dos rótulos ganaderos publicados.
    events.push({
      ...normalizeGenericEvent({
        id, date, location: "Moroleón (Guanajuato) México", country: "México",
        title: "Feria del Señor de Esquipulitas", type: "Corrida de toros",
        channel: "Sin TV", televised: false, televisionUnconfirmed: true,
        breeding, participants, sourceUrl: MOROLEON_CARTEL_SOURCE
      }, "Suertematador"),
      plaza: "Plaza de Toros Alma Barragán",
      cattleCount, status: "confirmed", confidence: 94
    });
    added += 1;
  }
  return added;
}

// Programa del comité de Cachachi 2026, página 9. Solo la lidia con
// matadores a las 13:00, no el espectáculo cómico del mismo día.
export function projectVerifiedCachachiCartel(events, todayKey) {
  const id = "cachachi-2026-12-09-corrida";
  const date = "2026-12-09";
  const breedingSource = "https://perutaurino.blogspot.com/2026/12/corrida-mano-a-mano-en-cachachi.html?m=0";
  const matchingRows = events.filter(row => row.id === id);
  if (matchingRows.length === 1) {
    const [row] = matchingRows;
    if (row.date === date && row.sourceLocalDate === date && row.sourceLocalTime === "13:00" &&
        row.sourceTimeZone === "America/Lima" && row.location === "Cachachi (Cajamarca) Perú" &&
        row.status === "confirmed" && row.type === "Corrida de toros" &&
        row.cattleCount === 3 && !String(row.breeding || "").trim() &&
        row.participants?.length === 2 && row.participants[0] === "Javier Cardozo" &&
        row.participants[1] === "César Bazán «El Yeta»") {
      events[events.indexOf(row)] = {
        ...row, breeding: "Santa Victoria",
        fieldSources: { ...row.fieldSources, breeding: breedingSource }
      };
    }
    return 0;
  }
  if (date < todayKey || events.some(row => {
    if (row.id === id) return true;
    if ((row.sourceLocalDate || row.date) !== date || row.contentType === "programa") return false;
    const place = normalizeText([row.location, row.plaza, row.name, row.title].filter(Boolean).join(" "));
    return /\bcachachi\b/.test(place);
  })) return 0;
  events.push({
    ...normalizeGenericEvent({
      id, date, time: "19:00",
      location: "Cachachi (Cajamarca) Perú", country: "Perú",
      title: "Feria de la Inmaculada Concepción", type: "Corrida de toros",
      participants: ["Javier Cardozo", "César Bazán «El Yeta»"], cattleCount: 3,
      breeding: "Santa Victoria",
      channel: "Sin TV", televised: false, televisionUnconfirmed: true,
      sourceLocalDate: date, sourceLocalTime: "13:00", sourceTimeZone: "America/Lima",
      sourceUrl: "https://fliphtml5.com/vbiek/PROGRAMA-OFICIAL-CACHACHI-2026-bF2o/"
    }, "Comité de Feria de Cachachi"),
    status: "confirmed", confidence: 94, fieldSources: { breeding: breedingSource }
  });
  return 1;
}

// Cartel fechado por Perú Taurino (5/12). Los cinco ejemplares
// anunciados incluyen cuatro de muerte y uno de capa y muleta.
export function projectVerifiedChotaRejones(events, todayKey) {
  const id = "chota-2026-12-08-arte-del-rejoneo";
  const date = "2026-12-08";
  if (date < todayKey || events.some(row => {
    if (row.id === id) return true;
    if ((row.sourceLocalDate || row.date) !== date || row.contentType === "programa") return false;
    const place = normalizeText([row.location, row.plaza, row.name, row.title].filter(Boolean).join(" "));
    return /\b(?:chota|el vizcaino)\b/.test(place);
  })) return 0;
  events.push({
    ...normalizeGenericEvent({
      id, date, time: "21:00",
      location: "Chota (Cajamarca) Perú", country: "Perú",
      plaza: "Monumental El Vizcaíno",
      title: "Corrida del Arte del Rejoneo", type: "Rejones",
      participants: ["Ferrer Martín", "José Antonio Mancebo", "Ferrer Martín Junior", "Jorge Andreé"],
      cattleCount: 5, breeding: "El Pilar de Achacota",
      channel: "Sin TV", televised: false, televisionUnconfirmed: true,
      sourceLocalDate: date, sourceLocalTime: "15:00", sourceTimeZone: "America/Lima",
      sourceUrl: "https://perutaurino.blogspot.com/2026/12/corrida-del-arte-del-rejoneo-benefica.html"
    }, "Perú Taurino"),
    status: "confirmed", confidence: 94
  });
  return 1;
}

// Carteles mixtos verificados. El lector genérico puede aportar la misma ficha como corrida.
const VERIFIED_MIXED_MX_2027 = [
  [["altoromexico-1be6d32444219a"], "2027-01-03",
    "Tizimín (Yucatán) México", ["Pablo Hermoso de Mendoza","Leo Valadez"],
    "https://www.peninsulataurina.com/2026/11/conozca-los-carteles-de-la-feria-de.html"],
  [["altoromexico-16a406962c5f70"], "2027-01-17",
    "Tizimín (Yucatán) México", ["Hernán Ondarza","Uriel Moreno El Zapata","Paco Rocha","Antonio García El Chihuahua"],
    "https://suertematadortoros.com/blog/2026/11/25/presentan-los-carteles-de-los-festejos-taurinos-en-tizimin-yucatan/"],
  [["altoromexico-25220c94a607f9","tepeapulco-2027-01-09-corrida-mixta"], "2027-01-09",
    "Tepeapulco (Hidalgo) México", ["Guillermo Hermoso de Mendoza","Uriel Moreno El Zapata","Luis Gallardo"],
    "https://www.xn--tupeatv-7za.com/2026/12/presentan-cartel-taurino-en-tepeapulco.html"],
  [["altoromexico-57b6a272f8aa8a","jalostotitlan-2027-02-09-carnaval"], "2027-02-09",
    "Jalostotitlán (Jalisco) México", ["Emiliano Gamero","David de Miranda","Diego San Román"],
    "https://suertematadortoros.com/blog/2026/12/10/la-empresa-aja-toro-presenta-tres-carteles-de-lujo-para-el-carnaval-de-jalostotitlan/"]
];

export function preserveVerifiedMixedMx2027(events, todayKey) {
  const cartelKey = names => names.map(normalizeText).sort().join("|");
  let corrected = 0;
  for (const [ids,date,place,cartel,source] of VERIFIED_MIXED_MX_2027) {
    if (date < todayKey) continue;
    const matching = events.filter(row => ids.includes(row?.id));
    if (matching.length !== 1) continue;
    const [row] = matching;
    if ((row.sourceLocalDate || row.date) !== date || row.contentType === "programa" ||
        row.status !== "confirmed" || normalizeText(row.location) !== normalizeText(place) ||
        normalizeText(row.type) !== "corrida de toros" ||
        !Array.isArray(row.participants) || cartelKey(row.participants) !== cartelKey(cartel)) continue;
    row.type = "Festejo mixto";
    row.fieldSources = {...row.fieldSources, type: source};
    corrected++;
  }
  return corrected;
}

// Tizimín 3/01: el anuncio posterior identifica los cuatro toros de La Estancia.
export function fillVerifiedTiziminBreeding2027(events, todayKey) {
  const date = "2027-01-03";
  if (!todayKey || date < todayKey) return 0;
  const matches = events.filter(row => row?.id === "altoromexico-1be6d32444219a");
  if (matches.length !== 1) return 0;
  const [row] = matches;
  const cartel = Array.isArray(row.participants)
    ? row.participants.map(normalizeText).sort().join("|") : "";
  if ((row.sourceLocalDate || row.date) !== date ||
      normalizeText(row.location) !== normalizeText("Tizimín (Yucatán) México") ||
      row.sourceLocalTime !== "16:00" || row.sourceTimeZone !== "America/Merida" ||
      row.cattleCount !== 4 || row.contentType !== "festejo" || row.status !== "confirmed" ||
      row.deferred || row.type !== "Festejo mixto" ||
      cartel !== "leo valadez|pablo hermoso de mendoza" ||
      String(row.breeding ?? "").trim() || row.fieldSources?.breeding) return 0;
  row.breeding = "La Estancia";
  row.fieldSources = {...row.fieldSources, breeding:
    "https://www.peninsulataurina.com/2026/12/la-estancia-lidiara-en-la-feria-de.html"};
  return 1;
}

// Cosío: un rejoneador y dos matadores, según la presentación del cartel.
export function preserveVerifiedCosioFormat(events, todayKey) {
  const date = "2026-12-26";
  if (date < todayKey) return 0;
  const matching = events.filter(row => ["altoromexico-a3c7046264712d", "mundotoro-c80c624ea581f1"].includes(row?.id));
  if (matching.length !== 1) return 0;
  const [row] = matching;
  const type = normalizeText(row.type || "");
  const venue = "Lienzo Charro Municipal";
  const cartelKey = values => values.map(normalizeText).sort().join("|");
  if ((row.sourceLocalDate || row.date) !== date || row.contentType !== "festejo" ||
      row.status !== "confirmed" || normalizeText(row.location || "") !== "cosio aguascalientes mexico" ||
      !["corrida de toros", "festejo mixto", "corrida mixta"].includes(type) ||
      !Array.isArray(row.participants) ||
      cartelKey(row.participants) !== cartelKey(["Cuauhtémoc Ayala", "Antonio Ferrera", "Arturo Saldívar"]) ||
      (row.plaza && !normalizeText(row.plaza).startsWith("lienzo charro"))) return 0;
  const fields = {};
  if (type === "corrida de toros") {
    row.type = "Festejo mixto";
    fields.type = "https://suertematadortoros.com/blog/2026/12/10/anuncian-corrida-de-feria-para-cosio-a-darse-el-proximo-26-de-diciembre/";
  }
  if (!row.plaza) {
    row.plaza = venue;
    fields.plaza = "https://www.xn--tupeatv-7za.com/2026/12/listo-el-cartel-taurino-de-la-feria-de.html";
  }
  if (row.cattleCount == null && !row.fieldSources?.cattleCount &&
      row.sourceLocalTime === "16:30" && row.sourceTimeZone === "America/Mexico_City" &&
      normalizeText(row.breeding || "") === "san antonio de triana") {
    row.cattleCount = 5;
    fields.cattleCount = "https://suertematadortoros.com/blog/2026/12/10/anuncian-corrida-de-feria-para-cosio-a-darse-el-proximo-26-de-diciembre/";
  }
  if (!Object.keys(fields).length) return 0;
  row.fieldSources = {...row.fieldSources, ...fields};
  return 1;
}

// Carteles de fin de año: completar únicamente los campos documentados.
export function fillVerifiedHolidayCardDetails(events, todayKey) {
  if (!todayKey) return 0;
  const fieldsFor = (date, ids, place, timeZone = "America/Mexico_City") => {
    if (date < todayKey) return null;
    const matches = events.filter(row => ids.includes(row?.id) ||
      ((row?.sourceLocalDate || row?.date) === date && row?.contentType === "festejo" &&
        normalizeText(row.location || "") === place));
    if (matches.length !== 1) return null;
    const [row] = matches;
    if (!ids.includes(row.id) || row.date !== date || (row.sourceLocalDate || row.date) !== date ||
        row.contentType !== "festejo" || row.status !== "confirmed" || row.deferred ||
        row.sourceTimeZone !== timeZone || normalizeText(row.location || "") !== place) return null;
    return row;
  };
  const setFields = (row, values, source) => {
    if (!Object.keys(values).length) return 0;
    Object.assign(row, values);
    row.fieldSources = {...row.fieldSources, ...Object.fromEntries(Object.keys(values).map(key => [key, source]))};
    return 1;
  };
  let count = 0;
  const fabrica = fieldsFor("2026-12-26", ["altoromexico-24b277d8421718", "mundotoro-d155640a83a8ef"],
    "fabrica maria estado de mexico mexico");
  if (fabrica && ["corrida de toros", "corrida mixta", "festejo mixto"].includes(normalizeText(fabrica.type || "")) &&
      normalizeText(fabrica.breeding || "") === "la estancia" && Array.isArray(fabrica.participants) &&
      fabrica.participants.map(normalizeText).sort().join("|") === "emiliano gamero|jesus sosa|juan pablo sanchez") {
    const values = {};
    if (normalizeText(fabrica.type) === "corrida de toros") values.type = "Corrida mixta";
    if (!fabrica.plaza && !fabrica.fieldSources?.plaza &&
        (!fabrica.venue || normalizeText(fabrica.venue) === "plaza de toros silverio perez")) {
      values.plaza = "Plaza de Toros Silverio Pérez";
    }
    if (fabrica.cattleCount == null && !fabrica.fieldSources?.cattleCount) values.cattleCount = 6;
    count += setFields(fabrica, values, "https://www.altoromexico.com/?acc=noticiad&id=53137");
  }
  const sanMiguel = fieldsFor("2026-12-31", ["altoromexico-13f42975203fbd", "mundotoro-0117779961c7b6"],
    "san miguel de allende guanajuato mexico");
  if (sanMiguel && sanMiguel.sourceLocalTime === "17:00" && !sanMiguel.plaza &&
      !sanMiguel.fieldSources?.plaza && (!sanMiguel.venue || normalizeText(sanMiguel.venue) === "plaza de toros oriente")) {
    count += setFields(sanMiguel, {plaza: "Plaza de Toros Oriente"},
      "https://www.santisticket.com.mx/eventos/tradicional-corrida-de-fin-de-anio-173df");
  }
  // El día de la plaza se pasa desde America/Mexico_City, no desde Madrid.
  if (sanMiguel && sanMiguel.sourceLocalTime === "17:00" &&
      normalizeText(sanMiguel.plaza || "") === "plaza de toros oriente" &&
      (!sanMiguel.venue || normalizeText(sanMiguel.venue) === "plaza de toros oriente") &&
      normalizeText(sanMiguel.breeding || "") === "rancho seco la venta de romero" &&
      Array.isArray(sanMiguel.participants) &&
      ["arturo gilio jr|diego san roman|guillermo hermoso de mendoza",
       "arturo gilio|diego san roman|guillermo hermoso de mendoza"].includes(
         sanMiguel.participants.map(normalizeText).sort().join("|")) &&
      ["corrida de toros", "corrida mixta"].includes(normalizeText(sanMiguel.type || "")) &&
      (sanMiguel.cattleCount == null || sanMiguel.cattleCount === 6)) {
    const values = {};
    if (normalizeText(sanMiguel.type) === "corrida de toros") values.type = "Corrida mixta";
    if (sanMiguel.cattleCount == null && !sanMiguel.fieldSources?.cattleCount) values.cattleCount = 6;
    count += setFields(sanMiguel, values, "https://www.altoromexico.com/?acc=noticiad&id=53254");
  }
  const tepeapulco = fieldsFor("2027-01-09", ["altoromexico-25220c94a607f9", "tepeapulco-2027-01-09-corrida-mixta"],
    "tepeapulco hidalgo mexico");
  if (tepeapulco && tepeapulco.sourceLocalTime === "16:00" &&
      ["festejo mixto", "corrida mixta"].includes(normalizeText(tepeapulco.type || "")) &&
      Array.isArray(tepeapulco.participants) &&
      tepeapulco.participants.map(normalizeText).sort().join("|") ===
        "guillermo hermoso de mendoza|luis gallardo|uriel moreno el zapata" &&
      !tepeapulco.plaza && !tepeapulco.fieldSources?.plaza &&
      (!tepeapulco.venue || ["plaza de toros san marcos", "monumental arena san marcos"].includes(normalizeText(tepeapulco.venue)))) {
    count += setFields(tepeapulco, {plaza: "Plaza de Toros San Marcos"},
      "https://ticketpoint.mx/evento/tepeapulco-gran-corrida-de-toros-2027/");
  }
  const espita = fieldsFor("2026-12-25", ["altoromexico-261988804d07ac", "mundotoro-678e62d6690f8e"],
    "espita yucatan mexico", "America/Merida");
  if (espita && espita.sourceLocalTime === "16:30" &&
      ["festejo mixto", "corrida mixta"].includes(normalizeText(espita.type || "")) &&
      normalizeText(espita.breeding || "") === "jose garfias" && espita.cattleCount == null &&
      !espita.fieldSources?.cattleCount && Array.isArray(espita.participants) &&
      espita.participants.map(normalizeText).sort().join("|") ===
        "antonio garcia el chihuahua|erik argaez|jussef hernandez medina") {
    count += setFields(espita, {cattleCount: 5},
      "https://www.peninsulataurina.com/2026/12/espita-presenta-su-corrida-navidena.html");
  }
  return count;
}

// Encierro anunciado por Forja Taurina: no es orden de lidia ni cuadrillas.
export function preserveVerifiedApanDec20Details(events, todayKey) {
  const date = "2026-12-20";
  if (!todayKey || todayKey > date) return false;
  const ids = ["mundotoro-d83d9eed2fc807", "altoromexico-499b4e20424f77"];
  const place = "lazaro cardenas hidalgo mexico";
  const rows = events.filter(row => ids.includes(row.id) ||
    (row.contentType === "festejo" && (row.sourceLocalDate || row.date) === date &&
      normalizeText(row.location) === place));
  if (rows.length !== 1) return false;
  const [row] = rows;
  const venue = "Plaza Portátil Las Maravillas";
  const source = "https://torosyfaenas.com.mx/2026/12/10/empresa-forja-taurina-amplia-calendario/";
  if (!ids.includes(row.id) || row.date !== date || row.sourceLocalDate !== date ||
      row.sourceLocalTime !== "15:00" || row.sourceTimeZone !== "America/Mexico_City" ||
      row.contentType !== "festejo" || row.type !== "Corrida de toros" || row.status !== "confirmed" ||
      normalizeText(row.location) !== place || normalizeText(row.breeding) !== "heriberto rodriguez" ||
      (row.cattleCount != null && row.cattleCount !== 4) ||
      [row.plaza, row.venue].some(value => value && !["plaza portatil las maravillas", "plaza de toros portatil las maravillas"].includes(normalizeText(value))) ||
      !Array.isArray(row.participants) || row.participants.length !== 4 ||
      !["manolo juarez", "manolo juarez el poeta"].includes(normalizeText(row.participants[0])) ||
      row.participants.slice(1).map(normalizeText).join("|") !== "mario palacios|manolo castaneda|jesus sosa") return false;
  const fields = {};
  const patch = {};
  if (row.cattleCount == null) {
    patch.cattleCount = 4;
    fields.cattleCount = source;
  }
  if (!row.plaza && !row.venue) {
    patch.plaza = venue;
    fields.plaza = source;
  }
  if (!Object.keys(fields).length) return false;
  events[events.indexOf(row)] = { ...row, ...patch, fieldSources: {...row.fieldSources, ...fields} };
  return true;
}

// Sustitución anunciada el 11 de diciembre para la cuarta novillada.
export function preserveVerifiedTepicSubstitution(events, todayKey) {
  const date = "2026-12-13";
  if (!todayKey || todayKey > date) return false;
  const rows = events.filter(row => row.id === "altoromexico-654f5c3d0be022" ||
    (row.contentType === "festejo" && row.location === "Tepic (Nayarit) México" &&
      row.sourceLocalDate === date && row.sourceLocalTime === "16:30"));
  if (rows.length !== 1) return false;
  const [row] = rows;
  const venue = "Plaza de Toros Don Antonio";
  const source = "https://www.altoromexico.com/index.php?acc=noticiad&id=53288";
  if (row.id !== "altoromexico-654f5c3d0be022" || row.date !== date || row.sourceLocalDate !== date ||
      row.sourceLocalTime !== "16:30" || row.sourceTimeZone !== "America/Mazatlan" ||
      row.contentType !== "festejo" || row.type !== "Novillada" || row.status !== "confirmed" ||
      row.location !== "Tepic (Nayarit) México" || row.cattleCount !== 4 ||
      !["Santa Lucía", "Santa Lucía Zaragoza Hermanos"].includes(row.breeding) ||
      !row.sources?.includes("Al Toro México") || (row.plaza && row.plaza !== venue) ||
      (row.venue && row.venue !== venue) || !Array.isArray(row.participants) ||
      row.participants.length !== 4 || row.participants[0] !== "Alejandro Fernández" ||
      !["Joaquín Cárdenas", "Paco de la Peña"].includes(row.participants[1]) ||
      row.participants[2] !== "Isaías López" || row.participants[3] !== "Ulises Sánchez") return false;
  const fields = {};
  let participants = row.participants;
  if (participants[1] === "Joaquín Cárdenas") {
    participants = participants.with(1, "Paco de la Peña");
    fields.participants = source;
  }
  if (!row.plaza) fields.plaza = source;
  if (!Object.keys(fields).length) return false;
  events[events.indexOf(row)] = { ...row, participants, plaza: venue, fieldSources: { ...row.fieldSources, ...fields } };
  return true;
}

// Modalidad y recinto precisados en la presentación del cartel guadalupano.
export function preserveVerifiedCanadaDeMaderoFormat(events, todayKey) {
  const date = "2026-12-12";
  const source = "https://torosyfaenas.com.mx/2026/11/07/anuncian-festejo-taurino-en-la-canada-de-madero/";
  if (date < todayKey) return 0;
  const matching = events.filter(row => row?.id === "altoromexico-aef61225d94174");
  if (matching.length !== 1) return 0;
  const [row] = matching;
  const type = normalizeText(row.type || "");
  const venue = "Coso charro taurino La Cañada";
  const key = values => values.map(normalizeText).sort().join("|");
  if ((row.sourceLocalDate || row.date) !== date || row.contentType !== "festejo" ||
      row.status !== "confirmed" || normalizeText(row.location || "") !== "canada de madero hidalgo mexico" ||
      !["novillada", "novillada mixta"].includes(type) || !Array.isArray(row.participants) ||
      key(row.participants) !== key(["Emilio Cano", "Paco de la Peña", "Emilio Rodríguez", "Alejandro Tinoco"]) ||
      (row.category && normalizeText(row.category) !== "novillada") ||
      (row.plaza && normalizeText(row.plaza) !== normalizeText(venue))) return 0;
  const fields = {};
  if (type === "novillada") {
    row.type = "Novillada mixta";
    fields.type = source;
  }
  // Tipo específico para la ficha; categoría base para el filtro de la API.
  if (!row.category) {
    row.category = "Novillada";
    fields.category = source;
  }
  if (!row.plaza) {
    row.plaza = venue;
    fields.plaza = source;
  }
  if (!Object.keys(fields).length) return 0;
  row.fieldSources = {...row.fieldSources, ...fields};
  return 1;
}

// Carteles fechados de Tepeapulco y Francia. Sin inferir las horas de Hagetmau.
export function projectVerifiedWinterSummer2027(events, todayKey) {
  const mx = "https://ticketpoint.mx/evento/tepeapulco-gran-corrida-de-toros-2027/";
  const mxCartel = "https://www.xn--tupeatv-7za.com/2026/12/presentan-cartel-taurino-en-tepeapulco.html?m=0";
  const orthez = "https://chicuelinasytafalleras.com/actualidad/elegidas-las-ganaderias-para-la-jornada-taurina-de-orthez";
  const belle = "https://www.novilladassin.com/elenco-ganadero-para-la-feria-de-bellegarde-2027-trofeo-sebastian-castella/";
  const hage = "https://feria.tv/news/3893/hagetmau-a-ses-ganaderias-pour-sa-feria-du-novillo-2027/";
  const cards = [
    ["tepeapulco","Tepeapulco (Hidalgo) México","2027-01-09","16:00","23:00","Corrida mixta","Rancho Seco y Enrique Fraga",mx,"TicketPoint","Monumental Arena San Marcos"],
    ["bellegarde","Bellegarde (Gard) Francia","2027-03-21","11:00","11:00","Novillada sin picadores","Roland y Rafi Durand",belle,"NovilladasSin"],
    ["orthez","Orthez (Pirineos Atlánticos) Francia","2027-07-25","11:00","11:00","Novillada con picadores","María Cascón",orthez,"Chicuelinas y Tafalleras","Arènes du Pesqué"],
    ["orthez","Orthez (Pirineos Atlánticos) Francia","2027-07-25","18:00","18:00","Corrida de toros","Couto de Fornilhos y Dolores Aguirre",orthez,"Chicuelinas y Tafalleras","Arènes du Pesqué"],
    ["hagetmau","Hagetmau (Landas) Francia","2027-07-31",null,null,"Novillada sin picadores","Alma Serena",hage,"Feria TV"],
    ["hagetmau","Hagetmau (Landas) Francia","2027-08-01",null,null,"Novillada con picadores","Pedraza de Yeltes",hage,"Feria TV"]
  ];
  let added = 0;
  for (const [slug, location, date, hour, legacy, type, breeding, sourceUrl, label, venue] of cards) {
    const isMx = slug === "tepeapulco";
    const sourceTimeZone = isMx ? "America/Mexico_City" : "Europe/Paris";
    const id = [slug,date,normalizeText(type).replace(/\s+/g,"-")].join("-");
    const family = type.startsWith("Novillada") ? "novillada" : "corrida";
    if (date < todayKey || events.some(row => row.id === id || (
      (row.sourceLocalDate || row.date) === date && row.contentType !== "programa" &&
      normalizeText([row.location, row.plaza].filter(Boolean).join(" ")).split(/\s+/).includes(slug) &&
      (normalizeText(row.type).includes(family) || !normalizeText(row.type))
    ))) continue;
    const fields = { date: sourceUrl, type: isMx ? mxCartel : sourceUrl, breeding: sourceUrl };
    if (hour) fields.localTime = sourceUrl;
    if (isMx) Object.assign(fields,{cattleCount:mxCartel, participants:mx});
    const normalized = normalizeGenericEvent({
      id, location, date, time: legacy, sourceLocalDate:date, sourceLocalTime:hour, sourceTimeZone,
      type, breeding, sourceUrl, fieldSources: fields,
      title: slug === "orthez" && family === "corrida" ? "Corrida de toros · Desafío ganadero" : type,
      participants: isMx ? ["Guillermo Hermoso de Mendoza","Uriel Moreno «El Zapata»","Luis Gallardo"] : [],
      country:isMx ? "México" : "Francia", channel:"Sin TV", televised:false, televisionUnconfirmed:true
    },label);
    events.push({...normalized, sourceLocalDate:date, sourceLocalTime:hour, sourceTimeZone,
      ...(venue ? {venue} : {}), ...(isMx ? {cattleCount:6} : {}), status:"confirmed", confidence:94});
    added++;
  }
  return added;
}

// Carnaval de Jalos: tres jornadas distintas anunciadas por el Ayuntamiento.
export function projectVerifiedJalostotitlanCarnaval2027(events, todayKey) {
  const sourceUrl = "https://www.xn--tupeatv-7za.com/2026/12/jalostotitlan-presenta-los-carteles.html";
  const schedule = [
    ["2027-02-07", "Corrida de toros", "La Concepción", ["Emilio de Justo", "Octavio García «El Payo»", "Héctor Gutiérrez"]],
    ["2027-02-08", "Festejo mixto", "Pepe Garfias", ["Luis David Adame", "Bruno Aloi", "Olga Casado"]],
    ["2027-02-09", "Corrida mixta", "San Pablo", ["Emiliano Gamero", "David de Miranda", "Diego San Román"]]
  ];
  let added = 0;
  for (const [date, type, breeding, participants] of schedule) {
    const id = `jalostotitlan-${date}-carnaval`;
    if (date < todayKey) continue;
    const scrapedId = {
      "2027-02-07": "altoromexico-e9aa583c8326b0",
      "2027-02-08": "altoromexico-57b883dff90052",
      "2027-02-09": "altoromexico-57b6a272f8aa8a",
    }[date];
    const plaza = "Plaza de Toros Fermín Espinosa «Armillita»";
    const plazaSource = "https://www.altoromexico.com/index.php?acc=noticiad&id=53296";
    const existing = events.filter(row => row.id === id || row.id === scrapedId || (
      (row.sourceLocalDate || row.date) === date && row.contentType !== "programa" &&
      /\bjalostotitlan\b/.test(normalizeText([row.location, row.plaza, row.name, row.title].filter(Boolean).join(" ")))
    ));
    if (existing.length) {
      const [row] = existing;
      const provenBreeding = date === "2027-02-08" ? ["pepe garfias", "jose garfias"] : [normalizeText(breeding)];
      const normRoster = (names) => names.map(name => {
        const nameKey = normalizeText(name);
        return nameKey === "luis david adame" ? "luis david" : nameKey;
      }).sort().join("|");
      if (existing.length === 1 && [id, scrapedId].includes(row.id) &&
          row.date === date && row.sourceLocalDate === date && row.status === "confirmed" && !row.deferred &&
          row.contentType === "festejo" && normalizeText(row.location || "") === "jalostotitlan jalisco mexico" &&
          row.sourceTimeZone === "America/Mexico_City" && row.sourceLocalTime === "16:30" &&
          provenBreeding.includes(normalizeText(row.breeding || "")) &&
          Array.isArray(row.participants) && normRoster(row.participants) === normRoster(participants) &&
          !row.plaza && !row.fieldSources?.plaza &&
          (!row.venue || normalizeText(row.venue) === normalizeText(plaza))) {
        row.plaza = plaza;
        row.fieldSources = {...row.fieldSources, plaza: plazaSource};
      }
      continue;
    }
    const fields = { date: sourceUrl, localTime: sourceUrl, breeding: sourceUrl, cattleCount: sourceUrl, participants: sourceUrl, type: sourceUrl };
    const local = { sourceLocalDate: date, sourceLocalTime: "16:30", sourceTimeZone: "America/Mexico_City" };
    const row = normalizeGenericEvent({
      id, date, time: "23:30", ...local,
      location: "Jalostotitlán (Jalisco) México", plaza: "Plaza de Toros Fermín Espinosa «Armillita»",
      title: "Carnaval de Jalostotitlán", country: "México", type, breeding, participants,
      channel: "Sin TV", televised: false, televisionUnconfirmed: true, sourceUrl, fieldSources: fields
    }, "Tu Peña TV");
    events.push({ ...row, ...local, cattleCount: 6, status: "confirmed", confidence: 94 });
    added++;
  }
  return added;
}

// Cada cartel conserva su fecha, fuentes y nivel de precisión.
export function projectVerifiedMacusaniOpeningCards(events, todayKey) {
  const corridas = [
    {
      date: "2026-12-10", hour: "13:00", legacyTime: "19:00",
      poster: "https://img.lavozdeltoro.es/1794736969563-qon884q.webp",
      sourceUrl: "https://lavozdeltoro.es/noticias/david-galvan-emprende-su-viaje-a-america-para-afrontar-sus-dos-proximos-compromisos",
      source: "La Voz del Toro",
      participants: ["David Galván", "Juan Leal"],
      breeding: "Campo Bravo, Apu Saywa, La Inmaculada Macusani y Huayllani Grande",
      breedingUrl: "https://www.aplausos.es/cartel/jueves-10-de-diciembre-de-2026/"
    },
    {
      date: "2026-12-11", hour: "12:00", legacyTime: "18:00",
      // La hora procede del anuncio específico del viernes, no del cartel sin hora.
      hourUrl: "https://www.xn--tupeatv-7za.com/2026/12/jesus-enrique-colombo-toreara-este.html",
      poster: "https://img.lavozdeltoro.es/1794736970319-g8gtodw.webp",
      sourceUrl: "https://aitaragon.com/cristiano-torres-afronta-dos-compromisos-en-peru-los-dias-8-y-11-de-diciembre/",
      source: "AITA Aragón",
      participants: ["Luis López", "Jesús Enrique Colombo", "Cristiano Torres"],
      breeding: "Sancho Dávila y Apu Saywa"
    }
  ];
  let count = 0;
  for (const card of corridas) {
    const { date, hour, legacyTime, hourUrl, poster, sourceUrl, source, participants, breeding, breedingUrl } = card;
    const id = `macusani-${date}-corrida`;
    if (date < todayKey || events.some(row => row.id === id || (
      (row.sourceLocalDate || row.date) === date && row.contentType !== "programa" &&
      /\b(?:macusani|allincc?apac)\b/.test(normalizeText([row.location, row.plaza, row.name, row.title].filter(Boolean).join(" ")))
    ))) continue;
    const fields = { date: poster, breeding: breedingUrl || poster, cattleCount: poster, participants: sourceUrl };
    if (hour) fields.localTime = hourUrl || poster;
    const event = normalizeGenericEvent({
      id, date, time: legacyTime, location: "Macusani (Puno) Perú", country: "Perú",
      title: "Feria de la Inmaculada Concepción · Plaza Monumental Allinccapac", type: "Corrida de toros",
      participants, breeding, channel: "Sin TV", televised: false, televisionUnconfirmed: true,
      sourceLocalDate: date, sourceLocalTime: hour, sourceTimeZone: "America/Lima",
      sourceUrl, fieldSources: fields
    }, source);
    events.push({ ...event, cattleCount: 6, status: "confirmed", confidence: 96,
      sourceLocalDate: date, sourceLocalTime: hour, sourceTimeZone: "America/Lima" });
    count += 1;
  }
  return count;
}

// Cartel de la plaza publicado por Perú Taurino, sin modalidad con/sin picadores acreditada.
export function projectVerifiedAntaIzcuchaca(events, todayKey) {
  const date = "2026-12-13";
  const id = "anta-izcuchaca-2026-12-13-festejo";
  const source = "Perú Taurino";
  const sourceUrl = "https://perutaurino.blogspot.com/2026/12/tarde-taurina-en-anta.html?m=0";
  const secondary = "https://www.fronteradigital.com.ve/entrada/77854";
  if (date < todayKey || events.some(row => {
    if (row.id === id) return true;
    if ((row.sourceLocalDate || row.date) !== date || row.contentType === "programa") return false;
    const place = normalizeText([row.location, row.plaza, row.name, row.title].filter(Boolean).join(" "));
    return /\bizcuchaca\b/.test(place) || /\banta\b/.test(place) && /\bcusco\b/.test(place);
  })) return 0;
  const event = normalizeGenericEvent({
    id, date, time: "20:00", location: "Anta Izcuchaca (Cusco) Perú", country: "Perú",
    plaza: "Plaza de Toros Anta", type: "Festejo mixto",
    participants: ["Alí Burguera", "Yubert Torres", "Diño Herrera"],
    breeding: "Las Gemelas de Anta", cattleCount: 6, channel: "Sin TV",
    televised: false, televisionUnconfirmed: true,
    sourceLocalDate: date, sourceLocalTime: "14:00", sourceTimeZone: "America/Lima",
    sourceUrl, fieldSources: {
      date: sourceUrl, localTime: sourceUrl, plaza: sourceUrl,
      breeding: sourceUrl, cattleCount: sourceUrl, participants: sourceUrl, type: secondary
    }
  }, source);
  events.push({
    ...event, status: "confirmed", confidence: 95,
    sources: [...event.sources, "Diario Frontera"],
    sourceDetails: [...event.sourceDetails, createSourceDetail("Diario Frontera", secondary, null)]
  });
  return 1;
}



// The raw Cartelería location contributes to the existing ID. Correct display, not the input.
export function correctVerifiedSantaMariaTranspontina(events) {
  const ids = new Set(["altoromexico-9f517006b78e96", "altoromexico-d72fc63ddf1020"]);
  const placePattern = /\bsanta maria (?:transportina|transpotina|transpontina)\b/;
  const matches = events.filter(row => ids.has(row.id) || (
    (row.sourceLocalDate || row.date) === "2027-01-01" && row.contentType !== "programa" &&
    placePattern.test(normalizeText(row.location))
  ));
  if (matches.length !== 1) return false;
  const [row] = matches;
  const names = ["axel lopez", "emiliano martinez", "adrian brand", "fernando brand"];
  if (!ids.has(row.id) || (row.sourceLocalDate || row.date) !== "2027-01-01" ||
      row.sourceLocalTime !== "17:00" || row.deferred ||
      (row.status && row.status !== "confirmed") ||
      !placePattern.test(normalizeText(row.location)) ||
      normalizeText(row.breeding) !== "de santiago" || row.participants?.length !== names.length ||
      names.some(name => !row.participants.some(person => normalizeText(person) === name))) return false;
  const location = "Santa María Transpontina (Jalisco) México";
  const plaza = "Plaza de Toros José González «Carnicerito»";
  const name = placePattern.test(normalizeText(row.name)) ? location : row.name;
  const addPlaza = !row.plaza && !row.venue && !row.fieldSources?.plaza;
  if (row.location === location && !addPlaza && row.name === name) return false;
  Object.assign(row, { location, ...(name ? {name} : {}), ...(addPlaza ? {plaza} : {}), fieldSources: {
    ...row.fieldSources,
    location: "https://iieg.gob.mx/ns/wp-content/uploads/2024/08/Encarnaci%C3%B3n-de-D%C3%ADaz.pdf#page=8",
    ...(addPlaza ? {plaza:"https://altoromexico.com/?acc=noticiad&id=53250"} : {})
  } });
  return true;
}

export function fillVerifiedLerdoJan1Venue(events, todayKey) {
  const date = "2027-01-01";
  const id = "altoromexico-2858e8423b949a";
  const place = normalizeText("Ciudad Lerdo (Durango) México");
  if (!todayKey || todayKey > date) return false;
  const matches = events.filter(row => row.id === id || (
    (row.sourceLocalDate || row.date) === date && row.contentType !== "programa" &&
    normalizeText(row.location) === place
  ));
  if (matches.length !== 1) return false;
  const [row] = matches;
  const names = ["emilio ricaud", "julio romero", "antolin jimenez", "angel gabriel", "joaquin manzur"];
  if (row.id !== id || row.sourceLocalDate !== date || row.sourceLocalTime !== "17:00" ||
      normalizeText(row.location) !== place || row.type !== "Novillada" ||
      row.contentType !== "festejo" || row.status !== "confirmed" || row.deferred ||
      row.plaza || row.venue || row.fieldSources?.plaza || row.participants?.length !== names.length ||
      names.some(name => !row.participants.some(person => normalizeText(person) === name))) return false;
  row.plaza = "Plaza de Toros Alberto Balderas";
  row.fieldSources = {...row.fieldSources,plaza:"https://www.altoromexico.com/index.php?acc=noticiad&id=53236"};
  return true;
}


// Carteles fechados de Campeche y Yucatán. No completar horarios ni identificar
// por inferencia la ganadería de los dos ejemplares pendientes del 2 de enero.
export function projectVerifiedPeninsulaWinterCards(events, todayKey) {
  const source = "Península Taurina";
  const cards = [
    ["seybaplaya", "2026-12-27", "16:30", "Seybaplaya (Campeche) México", null,
      "Corrida mixta", ["Emiliano Gamero", "Óscar Rodríguez «El Sevillano»"], "San Marcos", 4,
      "2026/11/seybaplaya-anuncia-una-corrida-mixta.html"],
    ["peto", "2027-01-01", null, "Peto (Yucatán) México", "Plaza de toros de tablado",
      "Corrida de rejones", ["Fernández Madera", "Santiago Valladares"], "San Salvador", 2,
      "2026/12/anuncian-corrida-de-rejones-en-peto.html"],
    ["peto", "2027-01-02", "17:00", "Peto (Yucatán) México", "Plaza de Toros Rosa Yolanda",
      "Corrida de rejones", ["Pablo Hermoso de Mendoza", "Rafael Ayala"], "San Martín de Porres", 4,
      "2026/12/peto-anuncia-un-cartel-de-rejones.html"],
    ["peto", "2027-01-03", "17:00", "Peto (Yucatán) México", "Plaza de Toros Rosa Yolanda",
      "Corrida mixta", ["André Lagravere «El Galo»", "Miriam Cabas"], "Quiriceo y Guayabé", 4,
      "2026/10/anuncian-corrida-mixta-en-peto.html"],
    ["valladolid-yucatan", "2027-01-16", "17:30", "Valladolid (Yucatán) México", "Plaza de Toros La Esperanza",
      "Corrida mixta", ["Pablo Hermoso de Mendoza", "Gerardo Rivera"], "José Garfias", 4,
      "2026/12/pablo-hermoso-regresa-valladolid.html", "Corrida charra"],
    ["temax", "2027-01-25", "16:00", "Temax (Yucatán) México", "Plaza de Toros Artesanal",
      "Corrida de toros", ["André Lagravere «El Galo»", "Alejandro Adame"], "San Salvador", 4,
      "2026/12/anuncian-corrida-de-banderilleros-en.html"]
  ];
  let added = 0;
  for (const [place, date, hour, location, plaza, type, participants, breeding, cattleCount, path, title] of cards) {
    const id = `${place}-${date}-cartel`;
    const sourceUrl = `https://www.peninsulataurina.com/${path}`;
    const samePlace = row => {
      const rowPlace = normalizeText([row.location, row.city, row.plaza, row.name, row.title].filter(Boolean).join(" "));
      if (place !== "valladolid-yucatan") return rowPlace.split(/[^a-z]+/).includes(place);
      const country = normalizeText(row.country);
      return /\bvalladolid\b/.test(rowPlace) &&
        (country ? /^(?:mexico|mx)$/.test(country) : /\b(?:yucatan|mexico|la esperanza)\b/.test(rowPlace));
    };
    if (date < todayKey || events.some(row => row.id === id || (
      row.contentType !== "programa" && (row.sourceLocalDate || row.date) === date &&
      samePlace(row)
    ))) continue;
    const local = { sourceLocalDate: date, sourceLocalTime: hour, sourceTimeZone: "America/Merida" };
    const normalized = normalizeGenericEvent({
      id, date, time: null, location, plaza, ...(title ? {title} : {}),
      country: "México", type, participants, breeding, cattleCount, ...local, sourceUrl,
      channel: "Sin TV", televised: false, televisionUnconfirmed: true,
      fieldSources: { date: sourceUrl, participants: sourceUrl, breeding: sourceUrl,
        cattleCount: sourceUrl, type: sourceUrl, ...(hour ? { localTime: sourceUrl } : {}),
        ...(plaza ? { plaza: sourceUrl } : {}) }
    }, source);
    events.push({ ...normalized, ...local, ...(plaza ? { plaza } : {}),
      cattleCount, status: "confirmed", confidence: 95 });
    added++;
  }
  return added;
}


// Cartel actualizado de Empresa 2001; la hora procede de la presentación ITDT.
export function projectVerifiedTlaxcalaChristmasNovillada(events, todayKey) {
  const date = "2026-12-18";
  const id = "tlaxcala-2026-12-18-novillada-navidad";
  if (date < todayKey || events.some(row => {
    if (row.id === id) return true;
    if (row.contentType === "programa" || (row.sourceLocalDate || row.date) !== date) return false;
    const place = normalizeText([row.location, row.plaza].filter(Boolean).join(" "));
    const type = normalizeText([row.type, row.name, row.title].filter(Boolean).join(" "));
    return /ranchero.*aguilar/.test(place) ||
      (/^tlaxcala(?:\s|$)/.test(place) && /novillada/.test(type));
  })) return 0;
  const sourceUrl = "https://www.xn--tupeatv-7za.com/2026/12/david-osorio-sustituye-alejandro.html";
  const presentation = "https://www.altoromexico.com/index.php?acc=noticiad&id=53181";
  const plaza = "Plaza de Toros Jorge «El Ranchero» Aguilar";
  const local = { sourceLocalDate: date, sourceLocalTime: "19:00", sourceTimeZone: "America/Mexico_City" };
  const normalized = normalizeGenericEvent({
    id, date, time: null, location: "Tlaxcala (Tlaxcala) México", plaza, country: "México",
    type: "Novillada sin picadores",
    participants: ["Daniel Nava «El Pintas»", "Paolo Pedroza", "Raúl Ibarra",
      "David Osorio", "Daniel Sánchez «El Diamante»", "Alan López"],
    breeding: "La Trasquila", cattleCount: 6, ...local, sourceUrl,
    channel: "Sin TV", televised: false, televisionUnconfirmed: true,
    fieldSources: { date: sourceUrl, localTime: presentation, plaza: sourceUrl,
      participants: sourceUrl, breeding: sourceUrl, cattleCount: sourceUrl, type: sourceUrl }
  }, "Empresa 2001 / Tu Peña TV");
  events.push({ ...normalized, ...local, plaza, cattleCount: 6, status: "confirmed", confidence: 95 });
  return 1;
}

// Segunda cita de la feria: no hereda hora, recuento ni cartel del 19.
export function projectVerifiedPoccohuancaSecondCard(events, todayKey) {
  const date = "2026-12-18";
  const id = "poccohuanca-2026-12-18-corrida-mixta";
  if (date < todayKey || events.some(row => row.id === id || (
    row.contentType !== "programa" && (row.sourceLocalDate || row.date) === date &&
    /\bpoc{1,2}ohuanca\b/.test(normalizeText([row.location, row.plaza].filter(Boolean).join(" ")))
  ))) return 0;
  const sourceUrl = "https://perutaurino.blogspot.com/2026/12/corrida-mixta-la-segunda-de-poccohuanca.html?m=0";
  const local = { sourceLocalDate: date, sourceLocalTime: null, sourceTimeZone: "America/Lima" };
  const normalized = normalizeGenericEvent({
    id, date, time: null, location: "Poccohuanca (Apurímac) Perú", country: "Perú",
    type: "Corrida mixta", participants: ["Francisco Javier Rodríguez", "César Maldonado",
      "Alberto Maldonado «El Beto»", "Gabriel Marcilla"],
    breeding: "Iván Rodríguez y Huancani", ...local, sourceUrl,
    channel: "Sin TV", televised: false, televisionUnconfirmed: true,
    fieldSources: { date: sourceUrl, participants: sourceUrl, breeding: sourceUrl, type: sourceUrl }
  }, "Perú Taurino");
  events.push({ ...normalized, ...local, status: "confirmed", confidence: 95 });
  return 1;
}

// Cartel de Pocohuanca: seis en conjunto; no consta reparto por ganadería.
export function projectVerifiedPocohuanca(events, todayKey) {
  const date = "2026-12-19";
  const id = "pocohuanca-2026-12-19-corrida";
  const source = "La Voz del Toro";
  const sourceUrl = "https://lavozdeltoro.es/noticias/doble-presencia-espanola-en-la-corrida-de-pocohuanca";
  const corroboration = "https://vincelombardi6.wordpress.com/2026/12/10/pepe-moral-y-lama-de-gongora-cruzaran-el-charco-para-hacer-el-paseillo-en-la-localidad-peruana-de-pocohuanca/";
  if (date < todayKey || events.some(row => {
    if (row.id === id) return true;
    if ((row.sourceLocalDate || row.date) !== date || row.contentType === "programa") return false;
    const place = normalizeText([row.location, row.plaza, row.name, row.title].filter(Boolean).join(" "));
    return /\bpocohuanca\b/.test(place);
  })) return 0;
  const event = normalizeGenericEvent({
    id, date, time: "20:00", location: "Pocohuanca (Apurímac) Perú", country: "Perú",
    type: "Corrida de toros", breeding: "Checayani y Campo Sucre",
    participants: ["Pepe Moral", "Paco Lama de Góngora", "Julio Alguiar"],
    channel: "Sin TV", televised: false, televisionUnconfirmed: true,
    sourceLocalDate: date, sourceLocalTime: "14:00", sourceTimeZone: "America/Lima",
    sourceUrl, fieldSources: {
      date: corroboration, localTime: corroboration, participants: corroboration,
      breeding: corroboration, cattleCount: sourceUrl, type: sourceUrl
    }
  }, source);
  events.push({ ...event, cattleCount: 6, status: "confirmed", confidence: 95,
    sources: [...event.sources, "Verdad y Toro"],
    sourceDetails: [...event.sourceDetails, createSourceDetail("Verdad y Toro", corroboration, null)]
  });
  return 1;
}

// La tercera tarde de Macusani tiene cartel propio. No completar otras fechas con estos datos.
export function projectVerifiedMacusaniThirdCard(events, todayKey) {
  const id = "macusani-2026-12-12-corrida";
  const date = "2026-12-12";
  if (date < todayKey || events.some(row => {
    if (row.id === id) return true;
    if ((row.sourceLocalDate || row.date) !== date || row.contentType === "programa") return false;
    return /\b(?:macusani|allincc?apac)\b/.test(normalizeText([row.location, row.plaza, row.name, row.title].filter(Boolean).join(" ")));
  })) return 0;
  const poster = "https://img.lavozdeltoro.es/1794736969908-uifhfw0.webp";
  const report = "https://www.xn--tupeatv-7za.com/2026/12/tercia-mexicana-protagonizara-la-iii.html";
  const event = normalizeGenericEvent({
    id, date, time: "19:00", location: "Macusani (Puno) Perú", country: "Perú",
    title: "Feria de la Inmaculada Concepción · Plaza Monumental Allinccapac",
    type: "Corrida de toros",
    participants: ["Manolo Juárez «El Poeta»", "Angelino de Arriaga", "Román Martínez"],
    breeding: "Perlas de Santa Rosa, La Inmaculada Macusani, Flor de Chapiña y Peña Hermosa",
    channel: "Sin TV", televised: false, televisionUnconfirmed: true,
    sourceLocalDate: date, sourceLocalTime: "13:00", sourceTimeZone: "America/Lima",
    sourceUrl: report, fieldSources: { date: poster, localTime: poster, breeding: poster, cattleCount: poster, participants: report }
  }, "Tu Peña TV");
  events.push({ ...event, cattleCount: 6, status: "confirmed", confidence: 96,
    sources: [...event.sources, "La Voz del Toro"],
    sourceDetails: [...event.sourceDetails, createSourceDetail("La Voz del Toro", poster, null)] });
  return 1;
}

// Presentación de Sol y Sombra, recogida por Al Toro y Tu Peña TV.
export function projectVerifiedSanPabloTecalco(events, todayKey) {
  const id = "san-pablo-tecalco-2026-12-13-novillada";
  const date = "2026-12-13";
  if (date < todayKey) return 0;
  const exact = events.filter(row => row.id === id);
  if (exact.length === 1) {
    const [row] = exact;
    if (row.status === "confirmed" && row.contentType === "festejo" && row.type === "Novillada" &&
        row.sourceLocalDate === date && row.sourceLocalTime === "16:00" &&
        row.sourceTimeZone === "America/Mexico_City" && row.plaza === "Plaza de Toros Eduardo Liceaga" &&
        row.title === "Novillada mixta" && (!row.category || row.category === "Novillada")) {
      events[events.indexOf(row)] = { ...row, type: "Novillada mixta", category: "Novillada" };
    }
    return 0;
  }
  if (events.some(row => {
    if (row.id === id) return true;
    if ((row.sourceLocalDate || row.date) !== date || row.contentType === "programa") return false;
    const place = normalizeText([row.location, row.plaza, row.name, row.title].filter(Boolean).join(" "));
    return /\b(?:tecalco|eduardo liceaga)\b/.test(place);
  })) return 0;
  events.push({
    ...normalizeGenericEvent({
      id, date, time: "23:00",
      location: "San Pablo Tecalco (Estado de México) México", country: "México",
      plaza: "Plaza de Toros Eduardo Liceaga", title: "Novillada mixta", type: "Novillada",
      participants: ["Antonio Peláez", "Alejandro Reyes", "Jesús Meléndez", "Daniel Nava «El Pintas»"],
      cattleCount: 4, channel: "Sin TV", televised: false, televisionUnconfirmed: true,
      sourceLocalDate: date, sourceLocalTime: "16:00", sourceTimeZone: "America/Mexico_City",
      sourceUrl: "https://www.altoromexico.com/?acc=noticiad&id=53217"
    }, "Al Toro México"),
    type: "Novillada mixta", category: "Novillada", status: "confirmed", confidence: 94
  });
  return 1;
}

// Carteles fechados de Mugron publicados por Aplausos el 28/11/2026.
const MUGRON_CARTELS_URL =
  "https://www.aplausos.es/mugron-cierra-los-carteles-de-su-tradicional-lunes-de-pascua/";
const VERIFIED_MUGRON_CARTELS = [
  {
    id: "mugron-2027-03-29-sin-picadores",
    time: "11:00",
    type: "Novillada sin picadores",
    breeding: "Alma Serena",
    participants: ["Julio Martín", "Maxence Alcaïde"]
  },
  {
    // Hora y ganadería corroboradas por el comunicado de la Peña Taurine Mugronnaise:
    // https://torofiesta.com/48030-mugron-53/
    id: "mugron-2027-03-29-con-picadores",
    time: "16:30",
    type: "Novillada con picadores",
    breeding: "Hijos de Don Ignacio Pérez Tabernero",
    participants: ["Manuel Quintana", "Jorge Oliva", "Fernando Vanegas"]
  }
];

export function mergeVerifiedMugronCartels(events) {
  const date = "2027-03-29";
  return VERIFIED_MUGRON_CARTELS.map(event => addOrMergeEvent(
    events,
    normalizeGenericEvent({
      ...event,
      date,
      location: "Mugron \"Arènes de Condrette\" (Landes) Francia",
      title: event.type,
      country: "Francia",
      channel: "Sin TV",
      televised: false,
      televisionUnconfirmed: true,
      sourceLocalDate: date,
      sourceLocalTime: event.time,
      sourceTimeZone: "Europe/Paris",
      sourceUrl: MUGRON_CARTELS_URL
    }, "Aplausos")
  ));
}

// La Unica presentó ambos carteles juntos; los dos festejos son independientes.
export function mergeVerifiedLaCrauCartels(events) {
  const date = "2027-04-10";
  const source = "Vuelta a los Toros";
  const sourceUrl = "https://www.vueltaalostoros.fr/saint-martin-de-crau-des-cartels-fideles-aux-attentes-pour-la-feria-de-la-crau-2027/";
  const corroboration = "https://feria.tv/news/3894/saint-martin-de-crau-presenta-los-carteles-de-la-feria-de-la-crau/";
  const cards = [
    ["novillada", "11:00", "Novillada con picadores", "Turquay", 4, ["Clément Hargous", "Hugo Tarbelli"]],
    ["corrida", "16:30", "Corrida de toros", "Prieto de la Cal", 6, ["Octavio Chacón", "Damián Castaño", "Francisco Montero"]]
  ];
  return cards.map(([suffix, time, type, breeding, cattleCount, participants]) => {
    const event = normalizeGenericEvent({
      id: `saint-martin-de-crau-${date}-${suffix}`,
      date, time, type, title: `${type} · Feria de la Crau`,
      location: "Saint-Martin-de-Crau (Arènes Louis Thiers) Francia", country: "Francia",
      breeding, participants, channel: "Sin TV", televised: false, televisionUnconfirmed: true,
      sourceLocalDate: date, sourceLocalTime: time, sourceTimeZone: "Europe/Paris", sourceUrl,
      fieldSources: { date: sourceUrl, localTime: sourceUrl, breeding: sourceUrl, cattleCount: sourceUrl }
    }, source);
    event.cattleCount = cattleCount;
    event.sources.push("Feria TV");
    event.sourceDetails.push(createSourceDetail("Feria TV", corroboration, null));
    event.confidence = Math.max(event.confidence, 96);
    event.status = "confirmed";
    return addOrMergeEvent(events, event);
  });
}

/*
 * Emisiones especiales confirmadas públicamente que OneToro anuncia
 * fuera de su contenedor habitual de próximos festejos. Se mantienen
 * aquí para que no desaparezcan en cada actualización automática.
 */
const CONFIRMED_SPECIAL_PROGRAMS = [
  "2026-08-13",
  "2026-08-14",
  "2026-08-15",
  "2026-08-16"
].map(date => ({
  id: `onetoro-conexion-dax-${date}`,
  date,
  time: "20:00",
  channel: "OneToro",
  televised: true,
  location: "Dax (Landes) Francia",
  name: "Conexión Dax",
  title: "Conexión Dax",
  type: "Programa taurino",
  contentType: "programa",
  source: "OneToro",
  sourceUrl:
    "https://festejos.onetoro.tv/content/ultimos-dos-festejos"
}));

function normalizeText(text = "") {
  return String(text)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[«»“”"'´`]/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Corrección editorial contrastada con el organizador, 13/09/2026:
// https://www.liganacionaldenovilladas.com/jesus-yglesias-david-gutierrez-y-pepe-martinez-el-cartel-de-la-gran-final-de-almendralejo/
// La fila genérica de la guía no es otro programa. Solo se retira si
// permanece la ficha completa del festejo exacto; no fusiona otros casos.
// Cartel de Año Nuevo de Jalpa: la exhibición invitada no es un cuarto torero.
export function removeJalpaNewYearGuest(events) {
  const hits = events.map((event, index) => ({event, index}))
    .filter(({event}) => event.id === "altoromexico-2ac5efb2387dcc" && event.date === "2027-01-01");
  if (hits.length !== 1) return hits.length ? "needs_review" : "out_of_scope";
  const [{event, index}] = hits;
  const expected = ["Antonio Ferrera", "Antonio Romero", "Luis David"];
  const rawCartel = [...expected, "Recortadores Mexicanos"];
  const sameCartel = names => Array.isArray(event.participants) &&
    event.participants.length === names.length && names.every((name, i) => name === event.participants[i]);
  if (event.location !== "Jalpa (Zacatecas) México" || event.country !== "México" ||
      event.type !== "Corrida de toros" || event.contentType !== "festejo" ||
      event.sourceUrl !== "https://www.altoromexico.com/index.php?acc=carteleria" ||
      event.sourceLocalDate !== "2027-01-01" || event.sourceLocalTime !== "16:30" ||
      event.sourceTimeZone !== "America/Mexico_City" || event.breeding !== "José Julián Llaguno" ||
      event.cattleCount !== 7 || event.collectiveParticipants != null)
    return "needs_review";
  if (sameCartel(expected)) return "already_current";
  if (!sameCartel(rawCartel)) return "needs_review";
  events[index] = {...event, participants: expected};
  return "applied";
}

export function removeVerifiedAlmendralejoDuplicate(events) {
  const expected = ['jesus yglesias','david gutierrez','pepe martinez'];
  const confirmed = events.some(e => e.date === '2026-09-12' && e.time === '21:00' &&
    canonicalLocation(e.location) === 'almendralejo' && /novillada/.test(normalizeText(e.type)) &&
    normalizeText(e.breeding) === 'chamaco' && expected.every(p => (e.participants || []).some(n => normalizeText(n) === p)));
  if (!confirmed) return 0;
  let removed = 0;
  for (let i=events.length-1;i>=0;i--) {
    const e=events[i];
    if (e.id === 'canal-extremadura-0cd744516c9ee3' && e.date === '2026-09-12' &&
      normalizeText(e.title || e.name).includes('gran final circuito de novilladas de extremadura almendralejo') &&
      !e.participants?.length && !e.breeding) { events.splice(i,1); removed++; }
  }
  return removed;
}

/*
 * Toda ficha publicada necesita una identidad estable. Algunas fuentes de
 * televisión no proporcionan id propio; dejarlo a null rompe la asociación
 * posterior con crónicas, previas, favoritos y avisos. El id derivado no
 * depende del orden de ejecución y se conserva mientras el evento sea el
 * mismo (fecha, hora, plaza y modalidad).
 */
function stableEventId(event = {}) {
  if (event.id !== null && event.id !== undefined && String(event.id).trim()) {
    return String(event.id).trim();
  }

  const identity = [
    event.date || "sin-fecha",
    event.time || "sin-hora",
    canonicalLocation(event.location || event.name || "sin-localidad"),
    normalizeType(event.type || "festejo")
  ].join("|");

  const digest = crypto
    .createHash("sha256")
    .update(identity)
    .digest("hex")
    .slice(0, 16);

  return `alberotv-${event.date || "sin-fecha"}-${digest}`;
}

function cleanName(name = "") {
  return String(name)
    .replace(/\s*\(\d{2}\/\d{2}\/\d{4}\)\s*$/, "")
    .replace(/^ganader[ií]a\s*:\s*/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

/*
 * La fuente puede describir el recinto dentro del nombre de la localidad
 * (por ejemplo, «Calasparra (Portátil) (Murcia)»). Ese dato sirve para la
 * organización, pero no forma parte del nombre público de la plaza/localidad
 * y no debe llegar a la cabecera de la app.
 */
// Una plaza nunca lleva emojis: lo que sigue al primero es texto de la ficha
// (tipo, certamen, cartel), no parte del nombre visible.
function cleanLocation(value = "") {
  return cleanName(String(value || "").split(/\p{Extended_Pictographic}/u)[0])
    .replace(
      /\s*\(\s*(?:(?:plaza|coso)\s+(?:de\s+toros\s+)?)?port[aá]til\s*\)\s*/gi,
      " "
    )
    .replace(/\s+/g, " ")
    .trim();
}

function cleanBreeding(value = "") {
  let cleaned = String(value || "")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&iacute;|&#237;|&#x0*ed;/gi, "í")
    .replace(/&Iacute;|&#205;|&#x0*cd;/gi, "Í")
    .replace(/&(?:laquo|raquo|ldquo|rdquo|quot);/gi, " ")
    .replace(/\u00a0/g, " ")
    .replace(/[\u200B-\u200D\u2060\uFEFF]/g, "")
    .replace(/[«»“”"'´`]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const prefixPattern =
    /^\s*ganader(?:í|i)a\s*(?::|\-|–|—)?\s*/i;

  let previousValue = null;

  while (
    cleaned &&
    cleaned !== previousValue &&
    prefixPattern.test(cleaned)
  ) {
    previousValue = cleaned;

    cleaned = cleaned
      .replace(prefixPattern, "")
      .replace(/^[\s:–—-]+/, "")
      .trim();
  }

  cleaned = cleanName(cleaned);

  if (
    !cleaned ||
    /^(?:ganader(?:í|i)a\s*)+$/i.test(cleaned) ||
    cleaned.length > 220 ||
    /servicio gratis|me gusta responder|comentarios?|pulsa aqu[ií]/i.test(cleaned)
  ) {
    return "";
  }

  return cleaned;
}

export function cleanParticipants(values) {
  if (!Array.isArray(values)) return [];

  return [...new Set(
    values
      .flatMap(value => splitParticipantList(cleanName(value), { splitConjunctions: false }))
      .filter(Boolean)
      .filter(value =>
        value.length <= 90 &&
        !/\b(?:con|sin)\s+picadores\b|cookies?|privacidad|derechos reservados|publicidad|navegaci[oó]n/i.test(value)
      )
  )];
}

function normalizeChannel(channel = "") {
  const value = normalizeText(channel);

  const aliases = [
    [/^onetoro$|^one toro$/, "OneToro"],
    [/canal sur/, "Canal Sur"],
    [/canal extremadura|extremadura tv|extremadura television/, "Canal Extremadura"],
    [/telemadrid/, "Telemadrid"],
    [/castilla la mancha|cmmedia|^cmm$/, "CMM"],
    [/castilla y leon|la 7 cyl|^cyltv$/, "La 7 CyL"],
    [/rtve|la 2|tendido cero/, "RTVE"],
    [/toros en espana play/, "Toros en España Play"]
  ];

  for (const [pattern, canonical] of aliases) {
    if (pattern.test(value)) return canonical;
  }

  return cleanName(channel) || "Televisión";
}

function normalizeBroadcastChannels(event = {}) {
  const values = [
    ...(Array.isArray(event.channels) ? event.channels : []),
    event.channel
  ].filter(Boolean);

  const channels = [...new Set(values.map(normalizeChannel).filter(Boolean))];
  const televisedChannels = channels.filter(
    channel => !isNonTelevisedChannel(channel)
  );

  return televisedChannels.length ? televisedChannels : channels;
}

function sharesBroadcastChannel(first = {}, second = {}) {
  const firstChannels = new Set(normalizeBroadcastChannels(first));
  return normalizeBroadcastChannels(second).some(channel =>
    firstChannels.has(channel)
  );
}

function isNonTelevisedChannel(channel = "") {
  const value = normalizeText(channel);

  return (
    !value ||
    value === "sin tv" ||
    value === "no televisado" ||
    value === "no televisada" ||
    value === "sin television"
  );
}

function isDeferredBroadcast(event = {}) {
  if (event.deferred === true) return true;

  return /\b(?:en\s+)?diferido\b/i.test(
    [
      event.broadcastMode,
      event.emissionType,
      event.sourceText,
      event.title,
      event.name,
      event.type,
      event.channel
    ]
      .filter(Boolean)
      .join(" ")
  );
}


function normalizeType(type = "") {
  const value = normalizeText(type);

  if (!value) return "Festejo taurino";
  if (value.includes("programa")) return "Programa taurino";
  if (value.includes("mixta") || value.includes("mixto")) return "Festejo mixto";
  if (value.includes("rejones") || value.includes("rejoneo")) return "Rejones";
  if (
    value.includes("novillada") &&
    (value.includes("sin picadores") || value.includes("sin caballos"))
  ) {
    return "Novillada sin picadores";
  }
  if (value.includes("novillada") && value.includes("picadores")) {
    return "Novillada con picadores";
  }
  if (value.includes("novillada")) return "Novillada";
  if (value.includes("corrida")) return "Corrida de toros";
  if (value.includes("recortadores") || value.includes("recortes")) {
    return "Recortes";
  }
  if (value.includes("encierro")) return "Encierro";
  if (value.includes("festival")) return "Festival";

  return cleanName(type);
}

// La autoridad se decide por campo. Una fuente oficial de la plaza o de la
// empresa organizadora manda sobre el tipo de festejo; Servitoro es la fuente
// general de respaldo. Los medios completan información, pero no pueden
// degradar una clasificación oficial ya establecida.
function typeSourceAuthority(sourceName = "") {
  const value = normalizeText(sourceName);

  if (
    value.includes("oficial") ||
    value.includes("ayuntamiento") ||
    value.includes("funtausa") ||
    value.includes("empresa organizadora") ||
    value.includes("taquilla oficial")
  ) {
    return 300;
  }

  if (value.includes("servitoro")) return 250;
  // Medio especializado de referencia para México: por encima del resto de
  // medios, nunca por encima de una fuente oficial.
  if (value.includes("al toro mexico")) return 200;
  // Todos los medios quedan en el mismo escalón. Su cantidad de contenido o
  // su orden de lectura nunca debe convertirlos en autoridad clasificatoria.
  return 100;
}

function typeSpecificity(type = "") {
  const normalized = normalizeType(type);
  if (!normalized || normalized === "Festejo taurino") return 0;
  if (normalized === "Festejo mixto") return 1;
  if (normalized === "Corrida de toros") return 2;
  return 3;
}

function sourceForField(event = {}, field = "type") {
  return event.fieldSources?.[field] || event.sources?.[0] || "";
}

function isTvGuideSource(event = {}, field = "television") {
  const source = normalizeText(sourceForField(event, field) || event.sourceUrl || "");
  return /cmm|cmmedia|canal sur|canal extremadura|programacion|guia tv|onetoro/.test(source) &&
    event.officialEventDetails !== true;
}

function chooseBullField(first, second, field, preferSecond = false) {
  const firstTv = isTvGuideSource(first, field);
  const secondTv = isTvGuideSource(second, field);
  if (firstTv !== secondTv) return firstTv ? second[field] : first[field];
  return chooseInformativeValue(first[field], second[field], preferSecond);
}

function chooseEventTime(first, second, preferSecond = false) {
  // Para programas la hora de la guía ES la hora del contenido.
  if (first.contentType === "programa" && second.contentType === "programa") {
    return chooseValue(first.time, second.time, preferSecond) || null;
  }
  const trusted = [first, second].filter(event => event.time &&
    (!isTvGuideSource(event, "time") || event.eventTimeConfirmed === true));
  if (trusted.length === 1) return trusted[0].time;
  if (trusted.length === 2) return preferSecond ? trusted[1].time : trusted[0].time;
  return null;
}

function chooseAuthoritativeType(first, second, preferSecond = false) {
  const firstType = normalizeType(first.type);
  const secondType = normalizeType(second.type);
  const firstAuthority = typeSourceAuthority(sourceForField(first, "type"));
  const secondAuthority = typeSourceAuthority(sourceForField(second, "type"));

  if (firstAuthority !== secondAuthority) {
    return secondAuthority > firstAuthority
      ? { value: secondType, source: sourceForField(second, "type") }
      : { value: firstType, source: sourceForField(first, "type") };
  }

  const firstSpecificity = typeSpecificity(firstType);
  const secondSpecificity = typeSpecificity(secondType);
  if (firstSpecificity === 0 && secondSpecificity > 0) {
    return { value: secondType, source: sourceForField(second, "type") };
  }
  if (secondSpecificity === 0 && firstSpecificity > 0) {
    return { value: firstType, source: sourceForField(first, "type") };
  }

  return preferSecond
    ? { value: secondType, source: sourceForField(second, "type") }
    : { value: firstType, source: sourceForField(first, "type") };
}

function words(text = "") {
  return normalizeText(text)
    .split(" ")
    .filter(word => word.length > 1);
}

function similarity(a = "", b = "") {
  const aWords = new Set(words(a));
  const bWords = new Set(words(b));

  if (!aWords.size || !bWords.size) return 0;

  let matches = 0;
  for (const word of aWords) {
    if (bWords.has(word)) matches += 1;
  }

  return matches / Math.max(aWords.size, bWords.size);
}

function levenshteinDistance(first = "", second = "") {
  const a = normalizeText(first);
  const b = normalizeText(second);

  if (!a) return b.length;
  if (!b) return a.length;

  const previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  const current = new Array(b.length + 1);

  for (let i = 1; i <= a.length; i += 1) {
    current[0] = i;

    for (let j = 1; j <= b.length; j += 1) {
      const substitutionCost = a[i - 1] === b[j - 1] ? 0 : 1;

      current[j] = Math.min(
        current[j - 1] + 1,
        previous[j] + 1,
        previous[j - 1] + substitutionCost
      );
    }

    for (let j = 0; j <= b.length; j += 1) {
      previous[j] = current[j];
    }
  }

  return previous[b.length];
}

function fuzzyTextSimilarity(first = "", second = "") {
  const a = normalizeText(first);
  const b = normalizeText(second);

  if (!a || !b) return 0;
  if (a === b) return 1;

  const wordScore = similarity(a, b);
  const distance = levenshteinDistance(a, b);
  const characterScore = 1 - distance / Math.max(a.length, b.length);

  return Math.max(wordScore, characterScore);
}

function normalizeLocationForMatch(value = "") {
  return normalizeText(
    String(value)
      .replace(/\([^)]*\)/g, " ")
      .replace(
        /\b(españa|spain|portugal|francia|france|méxico|mexico|colombia|perú|peru)\b/gi,
        " "
      )
  );
}

function locationSimilarity(first = "", second = "") {
  const a = normalizeLocationForMatch(first);
  const b = normalizeLocationForMatch(second);

  if (!a || !b) return 0;
  if (a === b) return 1;

  return fuzzyTextSimilarity(a, b);
}

function isGenericLabel(value = "") {
  const text = normalizeText(value);

  return (
    !text ||
    text === "television" ||
    text === "toros en cmm" ||
    text === "toros 2026" ||
    text === "festejo taurino" ||
    text === "cartel por confirmar" ||
    text === "localidad por confirmar" ||
    text === "programa taurino"
  );
}

function isGenericBroadcastListing(event = {}) {
  const labels = [event.location, event.name, event.title]
    .map(normalizeText)
    .filter(Boolean);

  return (
    labels.some(label => isGenericLabel(label)) ||
    labels.some(label =>
      /^(?:toros(?:\s+20\d{2})?|corrida(?:\s+de\s+toros)?|festejo taurino)(?:\s*[-–—:].*)?$/.test(label)
    )
  );
}

function informationScore(event = {}) {
  let score = 0;

  if (event.time) score += 4;
  if (event.location && !isGenericLabel(event.location)) score += 8;
  if (event.name && !isGenericLabel(event.name)) score += 8;
  if (event.title && !isGenericLabel(event.title)) score += 5;
  if (event.type && normalizeType(event.type) !== "Festejo taurino") score += 3;
  if (event.breeding) score += 4;
  if (event.participants?.length) score += Math.min(8, event.participants.length * 2);
  if (event.eventUrl || event.sourceUrl) score += 1;

  return score;
}

function participantSimilarity(first = [], second = []) {
  const a = first.map(normalizeText).filter(Boolean);
  const b = second.map(normalizeText).filter(Boolean);

  if (!a.length || !b.length) return 0;

  let matches = 0;
  for (const firstName of a) {
    if (b.some(secondName => similarity(firstName, secondName) >= 0.6)) {
      matches += 1;
    }
  }

  return matches / Math.max(a.length, b.length);
}

function minutesFromTime(time) {
  if (!/^\d{1,2}:\d{2}$/.test(String(time || ""))) return null;
  const [hours, minutes] = String(time).split(":").map(Number);
  return hours * 60 + minutes;
}

function timeCloseness(first, second) {
  const a = minutesFromTime(first);
  const b = minutesFromTime(second);

  if (a === null || b === null) return 0;

  const difference = Math.abs(a - b);
  if (difference === 0) return 1;
  if (difference <= 30) return 0.8;
  if (difference <= 60) return 0.5;
  if (difference <= 90) return 0.25;
  return 0;
}

function canonicalLocation(value = "") {
  const original = normalizeText(value);

  if (original.includes("las ventas")) {
    return "madrid";
  }

  const text = normalizeText(String(value).replace(/\([^)]*\)/g, " "))
    .replace(/\bespana\b/g, " ")
    .replace(/\bplaza de toros\b/g, " ")
    .replace(/\bmonumental\b/g, " ")
    .replace(/\breal maestranza\b/g, " maestranza ")
    .replace(/[()[\],.;:]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const aliases = [
    ["madrid", "madrid"],
    ["azpeitia", "azpeitia"],
    ["pamplona", "pamplona"],
    ["sevilla", "sevilla"],
    ["huelva", "huelva"],
    ["malaga", "malaga"],
    ["bilbao", "bilbao"],
    ["logrono", "logrono"],
    ["valencia", "valencia"],
    ["cordoba", "cordoba"],
    ["santander", "santander"],
    ["san sebastian", "san sebastian"],
    ["dax", "dax"],
    ["beziers", "beziers"],
    ["nimes", "nimes"],
    ["arles", "arles"],
    ["guipuzcoa", "azpeitia"],
    ["las ventas", "madrid"]
  ];

  for (const [needle, canonical] of aliases) {
    if (text.includes(needle)) {
      return canonical;
    }
  }

  return text;
}


function participantOverlap(first = [], second = []) {
  const firstSet = new Set(
    (first || [])
      .map(normalizeText)
      .filter(Boolean)
  );

  const secondSet = new Set(
    (second || [])
      .map(normalizeText)
      .filter(Boolean)
  );

  if (!firstSet.size || !secondSet.size) {
    return 0;
  }

  let matches = 0;

  for (const name of firstSet) {
    if (secondSet.has(name)) {
      matches += 1;
    }
  }

  return matches / Math.min(
    firstSet.size,
    secondSet.size
  );
}


export { cleanLocation as cleanAgendaLocation };

/*
 * País de la plaza, solo con evidencia en la localidad publicada. La app lo
 * usa para la segunda hora («España: 17:30»). Una fuente puede publicar
 * «Valencia» y otra «Valencia (Valencia) España»: al fusionarlas se conserva
 * el país aunque la localidad elegida sea la corta.
 */
const LOCATION_COUNTRIES = [
  ["espana", "España"], ["spain", "España"], ["francia", "Francia"], ["france", "Francia"],
  ["portugal", "Portugal"], ["mexico", "México"], ["peru", "Perú"], ["colombia", "Colombia"],
  ["venezuela", "Venezuela"], ["ecuador", "Ecuador"]
];
// Provincias con la hora de Madrid. Fuera: Canarias (otra zona horaria) y
// nombres que también son provincias o departamentos americanos (Córdoba, La Rioja).
const SPANISH_PROVINCES = new Set([
  "a coruna", "la coruna", "coruna", "alava", "araba", "albacete", "alicante", "alacant", "almeria",
  "asturias", "avila", "badajoz", "baleares", "illes balears", "islas baleares", "barcelona",
  "bizkaia", "vizcaya", "burgos", "caceres", "cadiz", "cantabria", "castellon", "castello",
  "ciudad real", "cuenca", "gipuzkoa", "guipuzcoa", "girona", "gerona", "granada", "guadalajara",
  "huelva", "huesca", "jaen", "leon", "lleida", "lerida", "lugo", "madrid", "malaga", "murcia",
  "navarra", "ourense", "orense", "palencia", "pontevedra", "salamanca", "segovia", "sevilla",
  "soria", "tarragona", "teruel", "toledo", "valencia", "valladolid", "zamora", "zaragoza",
  "ceuta", "melilla"
]);

export function locationCountry(location = "") {
  const text = ` ${normalizeText(location)} `;
  const found = new Set(LOCATION_COUNTRIES
    .filter(([word]) => text.includes(` ${word} `))
    .map(([, country]) => country));
  if (found.size > 1) return null;
  if (found.size === 1) return [...found][0];
  const provinces = [...String(location).matchAll(/\(([^()]+)\)/g)]
    .map(match => normalizeText(match[1]));
  return provinces.some(province => SPANISH_PROVINCES.has(province)) ? "España" : null;
}

function plazaCountry(event = {}) {
  if (event.contentType === "programa") return null;
  return event.country || locationCountry(event.location || event.name);
}

function mergedPlazaCountry(first, second, location) {
  const countries = [...new Set([plazaCountry(first), plazaCountry(second)].filter(Boolean))];
  if (countries.length > 1) return null; // Fuentes contradictorias: no se elige.
  return countries[0] || locationCountry(location);
}

// Familia del festejo para decidir si dos fichas pueden ser el mismo acto.
// Dentro de «plaza» las fuentes discrepan a menudo (corrida/rejones/mixto) y
// esa discrepancia se resuelve por autoridad, no impide la fusión.
export function festejoFamily(normalizedType = "") {
  const value = normalizeText(normalizedType);
  if (!value || value === "festejo taurino" || value === "toros") return null;
  if (/encierro/.test(value)) return "encierro";
  if (/recorte|recortador|concurso|roscadero|anilla/.test(value)) return "recortes";
  if (/suelta|vaquilla|capea|embolado|ensogado|toro de fuego|desencajonamiento/.test(value)) return "suelta";
  if (/corrida|novillada|rejon|festival|mixt|becerrada/.test(value)) return "plaza";
  return null;
}

function minutesApart(a = "", b = "") {
  const toMinutes = value => {
    const match = String(value).match(/^(\d{1,2}):(\d{2})/);
    return match ? Number(match[1]) * 60 + Number(match[2]) : null;
  };
  const left = toMinutes(a), right = toMinutes(b);
  return left === null || right === null ? 0 : Math.abs(left - right);
}

export function eventMatchScore(first, second) {
  if (!first?.date || first.date !== second?.date) return 0;
  if (first.contentType !== second.contentType) return 0;

  // «Televisión» no identifica un programa. Tampoco unir redifusiones
  // del mismo título ni emisiones de distintas cadenas.
  if (first.contentType === "programa") {
    const titleA = normalizeText(first.title || first.name);
    const titleB = normalizeText(second.title || second.name);
    if (!titleA || titleA !== titleB) return 0;
    const signal = event => isTorosParaTodosTitle(event.title || event.name)
      ? torosParaTodosSignal(event.channel) || normalizeChannel(event.channel)
      : normalizeChannel(event.channel);
    if (signal(first) !== signal(second)) return 0;
    if (first.time && second.time && first.time !== second.time) return 0;
    return 100;
  }

  const channelA = normalizeChannel(first.channel);
  const channelB = normalizeChannel(second.channel);
  const sameChannel =
    channelA === channelB ||
    sharesBroadcastChannel(first, second);

  const firstLabel = first.location || first.name;
  const secondLabel = second.location || second.name;
  const locationScore = locationSimilarity(firstLabel, secondLabel);

  const canonicalA = canonicalLocation(firstLabel);
  const canonicalB = canonicalLocation(secondLabel);

  const sameCanonicalLocation =
    canonicalA &&
    canonicalB &&
    canonicalA === canonicalB;

  const participantScore =
    participantOverlap(
      first.participants,
      second.participants
    );

  const breedingScore =
    fuzzyTextSimilarity(
      first.breeding,
      second.breeding
    );

  const typeA = normalizeText(first.type);
  const typeB = normalizeText(second.type);
  const isGenericType = value =>
    !value || value === "festejo taurino" || value === "toros";

  // Un encierro y una corrida/novillada/rejones celebrados el mismo día
  // en la misma localidad son actos distintos, aunque compartan ganadería.
  // Sin este cortafuegos, la emisión matinal podía absorber el cartel de
  // la tarde y sustituir su hora y canal.
  if (
    !isGenericType(typeA) &&
    !isGenericType(typeB) &&
    typeA !== typeB &&
    (typeA === "encierro" || typeB === "encierro")
  ) {
    return 0;
  }

  if (
    (typeA === "encierro" || typeB === "encierro") &&
    (
      (isGenericType(typeA) && first.participants?.length) ||
      (isGenericType(typeB) && second.participants?.length)
    )
  ) {
    return 0;
  }

  if (
    typeA === "encierro" &&
    typeB === "encierro" &&
    first.time &&
    second.time &&
    timeCloseness(first.time, second.time) < 0.5
  ) {
    return 0;
  }

  // Festejos populares (encierro, recortes, suelta, vaquillas…) y festejos en
  // plaza (corrida, novillada, rejones, festival, mixto) del mismo día y
  // localidad son actos distintos: nunca se funden ni se pasan hora o canal.
  const familyA = festejoFamily(typeA);
  const familyB = festejoFamily(typeB);
  if (familyA && familyB && familyA !== familyB) return 0;

  const exactTime =
    Boolean(first.time) &&
    Boolean(second.time) &&
    first.time === second.time;

  const oneTimeMissing =
    Boolean(first.time) !== Boolean(second.time);

  const locationsConflict =
    canonicalA &&
    canonicalB &&
    !isGenericLabel(firstLabel) &&
    !isGenericLabel(secondLabel) &&
    canonicalA !== canonicalB &&
    locationScore < 0.45;

  // Una coincidencia de canal, fecha u hora jamás puede unir festejos de
  // localidades claramente distintas. Este cortafuegos evita carteles
  // imposibles y mezclas como Málaga/Sanlúcar.
  if (locationsConflict) return 0;

  const firstGeneric =
    isGenericLabel(first.location) ||
    isGenericLabel(first.name) ||
    isGenericLabel(first.title);

  const secondGeneric =
    isGenericLabel(second.location) ||
    isGenericLabel(second.name) ||
    isGenericLabel(second.title);

  const firstGenericBroadcast = isGenericBroadcastListing(first);
  const secondGenericBroadcast = isGenericBroadcastListing(second);

  // Entre dos fichas detalladas (no listados genéricos de parrilla): dos
  // sesiones en directo separadas por más de hora y media, o dos carteles
  // completos sin ningún nombre en común, son festejos distintos.
  const detailedRecord = event => Boolean(event.location) && !isGenericLabel(event.location) && !isGenericBroadcastListing(event);
  const bothDetailed = detailedRecord(first) && detailedRecord(second);
  if (
    bothDetailed &&
    first.time && second.time &&
    first.deferred !== true && second.deferred !== true &&
    minutesApart(first.time, second.time) > 90
  ) {
    return 0;
  }
  if (
    bothDetailed &&
    (first.participants?.length || 0) >= 2 &&
    (second.participants?.length || 0) >= 2 &&
    participantScore === 0
  ) {
    return 0;
  }

  if (
    first.contentType === "festejo" &&
    sameCanonicalLocation &&
    participantScore >= 0.5
  ) {
    return 98;
  }

  if (
    first.contentType === "festejo" &&
    sameCanonicalLocation &&
    breedingScore >= 0.72
  ) {
    return 94;
  }

  if (
    first.contentType === "festejo" &&
    sameChannel &&
    exactTime &&
    (firstGeneric || secondGeneric) &&
    (participantScore >= 0.5 || breedingScore >= 0.72)
  ) {
    return 96;
  }

  const closeTime =
    Boolean(first.time) &&
    Boolean(second.time) &&
    timeCloseness(first.time, second.time) >= 0.8;

  // Las parrillas oficiales suelen publicar entradas genéricas como
  // «TOROS 2026» o «TOROS – Certamen…». Si coinciden en fecha, canal y
  // franja con un festejo detallado, son la misma emisión y no dos eventos.
  if (
    first.contentType === "festejo" &&
    sameChannel &&
    closeTime &&
    (
      (firstGenericBroadcast && !secondGenericBroadcast) ||
      (secondGenericBroadcast && !firstGenericBroadcast)
    )
  ) {
    return 97;
  }

  const firstHasDetails =
    Boolean(first.location && !isGenericLabel(first.location)) ||
    Boolean(first.participants?.length) ||
    Boolean(first.breeding);

  const secondHasDetails =
    Boolean(second.location && !isGenericLabel(second.location)) ||
    Boolean(second.participants?.length) ||
    Boolean(second.breeding);

  if (
    first.contentType === "festejo" &&
    sameChannel &&
    closeTime &&
    (
      (firstGeneric && secondHasDetails) ||
      (secondGeneric && firstHasDetails)
    ) &&
    (participantScore >= 0.5 || breedingScore >= 0.72 || locationScore >= 0.72)
  ) {
    return 94;
  }

  if (
    first.contentType === "festejo" &&
    sameChannel &&
    oneTimeMissing &&
    locationScore >= 0.72
  ) {
    return 88;
  }

  let score = 40;
  score += locationScore * 35;

  if (sameCanonicalLocation) score += 18;
  if (sameChannel) score += 8;

  score += timeCloseness(first.time, second.time) * 7;
  score += participantScore * 12;
  score += breedingScore * 5;

  return Math.round(score * 100) / 100;
}

function sourceConfidence(sourceName) {
  return SOURCE_CONFIDENCE[sourceName] || 80;
}

function calculateConfidence(event) {
  const sources = Array.isArray(event.sources) ? event.sources : [];
  const base = sources.reduce(
    (highest, source) => Math.max(highest, sourceConfidence(source)),
    0
  );

  let bonus = Math.max(0, sources.length - 1) * 2;
  if (event.date && event.location && event.channel) bonus += 1;
  if (event.time) bonus += 1;
  if (event.breeding) bonus += 1;
  if (event.participants?.length) bonus += 1;

  return Math.min(100, base + bonus);
}

function createSourceDetail(sourceName, sourceUrl = null, fetchedAt = null) {
  return {
    name: sourceName,
    confidence: sourceConfidence(sourceName),
    sourceUrl: sourceUrl || null,
    fetchedAt: fetchedAt || null
  };
}

function uniqueSourceDetails(details = []) {
  const result = new Map();

  for (const detail of details.filter(Boolean)) {
    const current = result.get(detail.name);
    if (!current || detail.confidence > current.confidence) {
      result.set(detail.name, detail);
    }
  }

  return [...result.values()];
}

function normalizeGenericEvent(event, sourceName, fetchedAt = null) {
  const contentType =
    event.contentType === "programa" ||
    normalizeType(event.type) === "Programa taurino"
      ? "programa"
      : "festejo";
  const broadcastChannels = normalizeBroadcastChannels(event);

  const normalized = {
    id: event.id || null,
    date: event.date || null,
    time: event.time || null,
    channel: normalizeChannel(event.channel || sourceName),
    ...(broadcastChannels.length > 1
      ? { channels: broadcastChannels }
      : {}),
    deferred: isDeferredBroadcast(event),
    televised:
      event.televised === false
        ? false
        : !isNonTelevisedChannel(
            event.channel || sourceName
          ),
    televisionUnconfirmed:
      event.televised !== true &&
      event.televisionUnconfirmed === true,
    location: cleanLocation(event.location || event.name || "Televisión"),
    type:
      contentType === "programa"
        ? "Programa taurino"
        : normalizeType(event.type),
    contentType,
    breeding:
      contentType === "programa"
        ? ""
        : cleanBreeding(event.breeding),
    participants:
      contentType === "programa"
        ? []
        : cleanParticipants(event.participants),
    name: cleanLocation(
      event.name ||
      event.title ||
      event.location ||
      event.type ||
      "Festejo taurino"
    ),
    title: event.title ? cleanName(event.title) : null,
    image: event.image || null,
    eventUrl: event.eventUrl || event.sourceUrl || null,
    sourceUrl: event.sourceUrl || event.eventUrl || null,
    ...localScheduleFields(event),
    sources: [sourceName],
    sourceDetails: [
      createSourceDetail(
        sourceName,
        event.sourceUrl || event.eventUrl,
        fetchedAt
      )
    ],
    fieldSources: {
      ...(event.fieldSources || {}),
      ...(localSchedule(event) ? { localTime: event.fieldSources?.localTime || sourceName } : {}),
      type: event.fieldSources?.type || sourceName
    }
  };

  const country = plazaCountry({ ...normalized, country: event.country });
  if (country) normalized.country = country;

  normalized.confidence = calculateConfidence(normalized);
  normalized.status = normalized.confidence >= 94 ? "confirmed" : "probable";

  return normalized;
}

function normalizeOneToroEvent(event, fetchedAt = null) {
  if (
    event.contentType === "programa" ||
    normalizeType(event.type) === "Programa taurino"
  ) {
    return normalizeProgramEvent(event, "OneToro", fetchedAt);
  }

  const location = cleanLocation(event.location || event.name);

  return normalizeGenericEvent(
    {
      ...event,
      channel: "OneToro",
      // OneToro usa a veces el nombre del ciclo («Alfarero de Oro») como
      // título. Cuando sus etiquetas sí aportan la plaza, la localidad debe
      // mandar tanto en `location` como en el nombre visible de la ficha.
      location,
      name: event.location ? location : cleanLocation(event.name),
      contentType: "festejo"
    },
    "OneToro",
    fetchedAt
  );
}

function normalizeMuletazoEvent(event, fetchedAt = null) {
  return normalizeGenericEvent(
    {
      ...event,
      contentType: event.contentType || "festejo"
    },
    "El Muletazo",
    fetchedAt
  );
}

function normalizeMundoToroEvent(event, fetchedAt = null) {
  return normalizeGenericEvent(
    {
      ...event,
      channel: "Sin TV",
      televised: false,
      contentType: "festejo"
    },
    "Mundotoro",
    fetchedAt
  );
}


function normalizeProgramEvent(
  event,
  fallbackSource = "Programas taurinos",
  fetchedAt = null
) {
  const sourceName = event.source || event.channel || fallbackSource;

  const normalized = normalizeGenericEvent(
    {
      ...event,
      channel: event.channel || sourceName,
      location: event.location || "Televisión",
      type: "Programa taurino",
      contentType: "programa",
      name: event.title || event.name || "Programa taurino",
      title: event.title || event.name || "Programa taurino",
      breeding: "",
      participants: []
    },
    sourceName,
    fetchedAt
  );
  const signal = isTorosParaTodosTitle(event.title || event.name) && torosParaTodosSignal(event.channel);
  return signal ? { ...normalized, channel: signal,
    ...(Array.isArray(event.channels) ? { channels: [...new Set(event.channels.map(torosParaTodosSignal).filter(Boolean))] } : {}),
    ...(Array.isArray(event.scheduleSourceUrls) ? { scheduleSourceUrls: event.scheduleSourceUrls } : {}),
    ...(/^\d{4}-\d{2}-\d{2}$/.test(event.sourceLocalEndDate || "") &&
       /^([01]\d|2[0-3]):[0-5]\d$/.test(event.sourceLocalEndTime || "") &&
       (event.sourceLocalEndDate + event.sourceLocalEndTime) > (event.sourceLocalDate + event.sourceLocalTime)
       ? { sourceLocalEndDate: event.sourceLocalEndDate, sourceLocalEndTime: event.sourceLocalEndTime } : {}),
    ...(/^toros-para-todos-\d{4}-\d{2}-\d{2}-/.test(event.id || "") && event.status === "confirmed" &&
      localSchedule(event) ? { status: "confirmed", confidence: Math.max(normalized.confidence, 94) } : {})
  } : normalized;
}

function chooseValue(firstValue, secondValue, preferSecond = false) {
  const firstEmpty =
    firstValue === null ||
    firstValue === undefined ||
    firstValue === "";

  const secondEmpty =
    secondValue === null ||
    secondValue === undefined ||
    secondValue === "";

  if (firstEmpty && !secondEmpty) return secondValue;
  if (!firstEmpty && secondEmpty) return firstValue;
  if (firstEmpty && secondEmpty) return firstValue ?? secondValue ?? null;

  return preferSecond ? secondValue : firstValue;
}

function chooseInformativeValue(firstValue, secondValue, preferSecond = false) {
  const firstEmpty =
    firstValue === null ||
    firstValue === undefined ||
    firstValue === "";

  const secondEmpty =
    secondValue === null ||
    secondValue === undefined ||
    secondValue === "";

  if (firstEmpty && !secondEmpty) return secondValue;
  if (!firstEmpty && secondEmpty) return firstValue;
  if (firstEmpty && secondEmpty) return firstValue ?? secondValue ?? null;

  const firstGeneric = isGenericLabel(firstValue);
  const secondGeneric = isGenericLabel(secondValue);

  if (firstGeneric && !secondGeneric) return secondValue;
  if (!firstGeneric && secondGeneric) return firstValue;

  return preferSecond ? secondValue : firstValue;
}

/*
 * Horario local de la plaza (hora publicada + zona IANA). Viaja como bloque:
 * nunca se mezcla la fecha de una fuente con la hora o la zona de otra.
 */
const LOCAL_SCHEDULE_FIELDS = ["sourceLocalDate", "sourceLocalTime", "sourceTimeZone"];

function validTimeZone(zone) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

export function localSchedule(event = {}) {
  const [date, time, zone] = LOCAL_SCHEDULE_FIELDS.map(field => event[field]);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "") || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time || "") ||
      !zone || !validTimeZone(zone)) return null;
  return { sourceLocalDate: date, sourceLocalTime: time, sourceTimeZone: zone };
}

function scheduleAuthority(event = {}) {
  const source = event.fieldSources?.localTime || event.sources?.[0] || "";
  return typeSourceAuthority(source);
}

function latestFetch(event = {}) {
  return Math.max(0, ...(event.sourceDetails || []).map(detail => Date.parse(detail.fetchedAt || "") || 0));
}

// El horario local mejor respaldado: oficial > Al Toro México > resto; a igual
// autoridad, la lectura más reciente.
function chooseLocalSchedule(first, second) {
  const candidates = [first, second]
    .map(event => ({ event, schedule: localSchedule(event) }))
    .filter(candidate => candidate.schedule);
  if (!candidates.length) return null;
  candidates.sort((a, b) => scheduleAuthority(b.event) - scheduleAuthority(a.event) ||
    latestFetch(b.event) - latestFetch(a.event));
  const { event, schedule } = candidates[0];
  return { ...schedule, source: event.fieldSources?.localTime || event.sources?.[0] || null };
}

function localScheduleFields(event) {
  const schedule = localSchedule(event);
  const fields = {};
  if (schedule) Object.assign(fields, schedule);
  if (!schedule && event.localTimeReview) fields.localTimeReview = event.localTimeReview;
  if (event.cattleCount) fields.cattleCount = event.cattleCount;
  if (event.plaza) fields.plaza = event.plaza;
  if (event.sourceDescription) fields.sourceDescription = event.sourceDescription;
  return fields;
}

// Un ID ya publicado no cambia porque Al Toro México complete el evento.
function stableMergedId(first, second, preferSecond) {
  const chosen = chooseValue(first.id, second.id, preferSecond);
  if (!String(chosen || "").startsWith("altoromexico-")) return chosen;
  const other = chosen === first.id ? second.id : first.id;
  return other || chosen;
}

const isAlToroSource = source => normalizeText(source) === "al toro mexico";
const isOfficialSource = source => typeSourceAuthority(source) >= 300;

// Solo decide cuando interviene Al Toro México: oficial > Al Toro > resto.
// Devuelve 1 si manda el segundo, -1 si manda el primero y 0 si no aplica.
function alToroPreference(first, second) {
  const sources = [...(first.sources || []), ...(second.sources || [])];
  if (!sources.some(isAlToroSource)) return 0;
  const rank = event => (event.sources || []).some(isOfficialSource) ? 3
    : (event.sources || []).some(isAlToroSource) ? 2 : 1;
  return Math.sign(rank(second) - rank(first));
}

// El cartel de la fuente preferente manda; otra fuente solo puede completar un
// nombre que es claramente el mismo («Luis David» → «Luis David Adame»). Nunca
// añade actuantes ni cambia un nombre parecido («Gilio II» ≠ «Gilio III»).
function refineParticipantNames(primary = [], secondary = []) {
  return primary.map(name => {
    const key = normalizeText(name);
    if (key.split(" ").length < 2) return name;
    const fuller = secondary.find(other => {
      const otherKey = normalizeText(other);
      return otherKey.length > key.length &&
        (otherKey.startsWith(`${key} `) || otherKey.endsWith(` ${key}`));
    });
    return fuller || name;
  });
}

function mergeParticipants(first = [], second = []) {
  const output = [...first];

  for (const candidate of second) {
    const candidateKey = normalizeText(candidate);
    const matchingIndex = output.findIndex(current => {
      const currentKey = normalizeText(current);
      const shorterKey = currentKey.length <= candidateKey.length
        ? currentKey
        : candidateKey;
      const longerKey = currentKey.length > candidateKey.length
        ? currentKey
        : candidateKey;
      const shorterHasSurname = shorterKey.split(/\s+/).length >= 2;

      return (
        similarity(current, candidate) >= 0.75 ||
        (
          shorterHasSurname &&
          (
            longerKey.endsWith(` ${shorterKey}`) ||
            longerKey.startsWith(`${shorterKey} `)
          )
        )
      );
    });

    if (matchingIndex < 0) {
      output.push(candidate);
    } else if (candidate.length > output[matchingIndex].length) {
      output[matchingIndex] = candidate;
    }
  }

  return output;
}

export function mergeTwoEvents(first, second) {
  const firstIsLasVentasOfficial =
    first.sources?.includes("Las Ventas oficial");
  const secondIsLasVentasOfficial =
    second.sources?.includes("Las Ventas oficial");
  const officialLasVentasEvent = firstIsLasVentasOfficial
    ? first
    : (secondIsLasVentasOfficial ? second : null);
  const firstConfidence = sourceConfidence(first.sources?.[0]);
  const secondConfidence = sourceConfidence(second.sources?.[0]);

  const firstInformation = informationScore(first);
  const secondInformation = informationScore(second);

  const alToroRank = alToroPreference(first, second);
  const preferSecond = alToroRank
    ? alToroRank > 0
    : (
        secondInformation > firstInformation ||
        (
          secondInformation === firstInformation &&
          secondConfidence > firstConfidence
        )
      );
  const localScheduleChoice = chooseLocalSchedule(first, second);

  const authoritativeType = chooseAuthoritativeType(
    first,
    second,
    preferSecond
  );

  const mergedChannel =
    isNonTelevisedChannel(first.channel) &&
    !isNonTelevisedChannel(second.channel)
      ? second.channel
      : (
          !isNonTelevisedChannel(first.channel) &&
          isNonTelevisedChannel(second.channel)
            ? first.channel
            : chooseValue(first.channel, second.channel, preferSecond)
        );
  const mergedChannelCandidates = [...new Set([
    ...normalizeBroadcastChannels(first),
    ...normalizeBroadcastChannels(second)
  ])];
  const realMergedChannels = mergedChannelCandidates.filter(
    channel => !isNonTelevisedChannel(channel)
  );
  const mergedChannels = realMergedChannels.length
    ? realMergedChannels
    : mergedChannelCandidates;

  const mergedIsTelevised = !isNonTelevisedChannel(mergedChannel);

  const merged = {
    ...first,
    ...(localScheduleChoice ? {
      sourceLocalDate: localScheduleChoice.sourceLocalDate,
      sourceLocalTime: localScheduleChoice.sourceLocalTime,
      sourceTimeZone: localScheduleChoice.sourceTimeZone
    } : {}),
    id: stableMergedId(first, second, preferSecond),
    date: chooseValue(first.date, second.date, preferSecond),
    time: chooseEventTime(first, second, preferSecond),
    channel: mergedChannel,
    channels: mergedChannels.length > 1 ? mergedChannels : undefined,
    deferred:
      first.deferred === true ||
      second.deferred === true,
    televised: mergedIsTelevised,
    televisionUnconfirmed:
      !mergedIsTelevised &&
      (
        first.televisionUnconfirmed === true ||
        second.televisionUnconfirmed === true
      ),
    location: chooseInformativeValue(
      first.location,
      second.location,
      preferSecond
    ),
    type: authoritativeType.value,
    contentType: first.contentType || second.contentType || "festejo",
    breeding: officialLasVentasEvent
      ? officialLasVentasEvent.breeding
      : chooseBullField(first, second, "breeding", preferSecond),
    participants: officialLasVentasEvent
      ? [...officialLasVentasEvent.participants]
      : alToroRank && (preferSecond ? second : first).participants?.length
      ? refineParticipantNames(
          (preferSecond ? second : first).participants,
          (preferSecond ? first : second).participants
        )
      : (isTvGuideSource(first, "participants") !== isTvGuideSource(second, "participants")
          ? [...(isTvGuideSource(first, "participants") ? second.participants : first.participants)]
          : mergeParticipants(first.participants, second.participants)),
    name: chooseInformativeValue(
      first.name,
      second.name,
      preferSecond
    ),
    title: chooseInformativeValue(
      first.title,
      second.title,
      preferSecond
    ),
    image: chooseValue(first.image, second.image, preferSecond),
    eventUrl: chooseValue(first.eventUrl, second.eventUrl, preferSecond),
    sourceUrl: chooseValue(first.sourceUrl, second.sourceUrl, preferSecond),
    sources: [
      ...new Set([
        ...(first.sources || []),
        ...(second.sources || [])
      ])
    ],
    sourceDetails: uniqueSourceDetails([
      ...(first.sourceDetails || []),
      ...(second.sourceDetails || [])
    ]),
    fieldSources: {
      ...(first.fieldSources || {}),
      ...(second.fieldSources || {}),
      ...(localScheduleChoice?.source ? { localTime: localScheduleChoice.source } : {}),
      type: authoritativeType.source
    }
  };

  const country = mergedPlazaCountry(first, second, merged.location);
  if (country) merged.country = country;
  else delete merged.country;

  merged.confidence = calculateConfidence(merged);
  merged.status = merged.confidence >= 94 ? "confirmed" : "probable";

  // En los festejos con una plaza/localidad concreta, la cabecera debe ser
  // siempre esa ubicación. Los titulares editoriales y nombres genéricos de
  // parrilla quedan solo como metadatos de la fuente, nunca como título UI.
  if (
    merged.contentType === "festejo" &&
    merged.location &&
    !isGenericLabel(merged.location)
  ) {
    merged.title = null;
  }

  return merged;
}

function addOrMergeEvent(collection, candidate, { allowAdd = true } = {}) {
  let bestIndex = -1;
  let bestScore = 0;

  for (let index = 0; index < collection.length; index += 1) {
    const score = eventMatchScore(collection[index], candidate);

    if (score > bestScore) {
      bestScore = score;
      bestIndex = index;
    }
  }

  const threshold =
    candidate.contentType === "programa"
      ? 82
      : 70;

  if (bestIndex >= 0 && bestScore >= threshold) {
    collection[bestIndex] =
      mergeTwoEvents(
        collection[bestIndex],
        candidate
      );

    return {
      merged: true,
      score: bestScore
    };
  }

  if (!allowAdd) {
    return {
      merged: false,
      skipped: true,
      score: bestScore
    };
  }

  collection.push(candidate);

  return {
    merged: false,
    score: bestScore
  };
}

async function readJson(filePath) {
  const raw = await fs.readFile(filePath, "utf8");
  return JSON.parse(raw);
}

async function readOptionalJson(filePath, fallback = null) {
  try {
    return await readJson(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.warn(`No se pudo leer ${filePath}: ${error.message}`);
    }

    return fallback;
  }
}

async function readSource(key, defaultValue = { events: [] }) {
  const filePath = SOURCE_FILES[key];

  try {
    const data = await readJson(filePath);
    const events = Array.isArray(data.events) ? data.events : [];

    return {
      key,
      label: SOURCE_LABELS[key],
      filePath,
      ok: true,
      eventCount: events.length,
      fetchedAt: data.fetchedAt || data.updatedAt || null,
      data,
      error: null
    };
  } catch (error) {
    console.warn(`Fuente no disponible: ${filePath} (${error.message})`);

    return {
      key,
      label: SOURCE_LABELS[key],
      filePath,
      ok: false,
      eventCount: 0,
      fetchedAt: null,
      data: defaultValue,
      error: error.message
    };
  }
}

function validateEvent(event, index) {
  const errors = [];

  if (!event.id || !String(event.id).trim()) {
    errors.push(`Evento ${index + 1}: falta identificador estable`);
  }

  if (!event.date || !/^\d{4}-\d{2}-\d{2}$/.test(event.date)) {
    errors.push(`Evento ${index + 1}: fecha inválida`);
  }

  if (!event.name && !event.title && !event.location) {
    errors.push(`Evento ${index + 1}: falta nombre, título o localidad`);
  }

  if (!event.channel) {
    errors.push(`Evento ${index + 1}: falta canal`);
  }

  if (!Array.isArray(event.sources) || event.sources.length === 0) {
    errors.push(`Evento ${index + 1}: faltan fuentes`);
  }

  return errors;
}

function validateOutput(output, previousOutput = null) {
  const errors = [];

  if (!Array.isArray(output.events)) {
    errors.push("La salida no contiene un array events");
    return errors;
  }

  if (output.events.length === 0) {
    errors.push("La programación resultante está vacía");
  }

  output.events.forEach((event, index) => {
    errors.push(...validateEvent(event, index));
  });

  const ids = new Set();
  const scheduleSlots = new Map();
  for (const event of output.events) {
    if (!event.id) continue;
    if (ids.has(event.id)) {
      errors.push(`Identificador duplicado: ${event.id}`);
    }
    ids.add(event.id);

    const hasBroadcastChannel = !isNonTelevisedChannel(event.channel);
    if (event.televised === true && !hasBroadcastChannel) {
      errors.push(
        `Emisión incoherente: ${event.date} ${event.location || event.name} figura como televisado sin canal válido`
      );
    }
    if (event.televised === false && hasBroadcastChannel) {
      errors.push(
        `Emisión incoherente: ${event.date} ${event.location || event.name} tiene canal ${event.channel} pero figura como no televisado`
      );
    }

    if (event.contentType === "festejo" && event.date && event.time) {
      const slotKey = [
        event.date,
        event.time,
        canonicalLocation(event.location || event.name)
      ].join("|");
      const previous = scheduleSlots.get(slotKey);
      if (previous) {
        errors.push(
          `Evento duplicado en plaza y horario: ${event.date} ${event.time} ${event.location || event.name} (${previous.id} / ${event.id})`
        );
      } else {
        scheduleSlots.set(slotKey, event);
      }
    }
  }

  const appearances = new Map();
  for (const event of output.events) {
    if (event.contentType !== "festejo" || !event.date || !event.time) continue;
    for (const participant of event.participants || []) {
      const key = `${event.date}|${normalizeText(participant)}`;
      const prior = appearances.get(key) || [];
      for (const other of prior) {
        const differentPlace =
          canonicalLocation(event.location) !== canonicalLocation(other.location) &&
          locationSimilarity(event.location, other.location) < 0.45;
        const minutesApart = Math.abs(
          minutesFromTime(event.time) - minutesFromTime(other.time)
        );
        if (differentPlace && minutesApart <= 240) {
          errors.push(
            `Cartel imposible: ${participant} figura el ${event.date} a las ${other.time} en ${other.location} y a las ${event.time} en ${event.location}`
          );
        }
      }
      prior.push(event);
      appearances.set(key, prior);
    }
  }

  const todayKey = getDateKeyInTimeZone(new Date(), "Europe/Madrid");
  const broadcasts = new Map();
  for (const event of output.events) {
    if (
      event.contentType !== "festejo" ||
      event.date < todayKey ||
      !event.time ||
      !event.televised ||
      isNonTelevisedChannel(event.channel)
    ) continue;

    const key = `${event.date}|${normalizeChannel(event.channel)}`;
    const prior = broadcasts.get(key) || [];
    for (const other of prior) {
      const minutesApart = Math.abs(
        minutesFromTime(event.time) - minutesFromTime(other.time)
      );
      const differentEvent =
        canonicalLocation(event.location) !== canonicalLocation(other.location) &&
        locationSimilarity(event.location, other.location) < 0.72;

      if (differentEvent && minutesApart <= 30) {
        errors.push(
          `Parrilla imposible: ${event.channel} emite el ${event.date} a las ${other.time} ${other.location} y a las ${event.time} ${event.location}`
        );
      }
    }
    prior.push(event);
    broadcasts.set(key, prior);
  }

  if (
    previousOutput?.events?.length >= 10 &&
    output.events.length <
      Math.floor(previousOutput.events.length * 0.4)
  ) {
    errors.push(
      `Caída sospechosa de eventos: ${previousOutput.events.length} → ${output.events.length}`
    );
  }

  return errors;
}

function getDateKeyInTimeZone(
  date = new Date(),
  timeZone = "Europe/Madrid"
) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);

  const values = {};

  for (const part of parts) {
    if (part.type !== "literal") {
      values[part.type] = part.value;
    }
  }

  return `${values.year}-${values.month}-${values.day}`;
}

function shouldPreserveHistoricalEvent(event, todayKey) {
  return (
    event &&
    /^\d{4}-\d{2}-\d{2}$/.test(String(event.date || "")) &&
    String(event.date) < todayKey
  );
}

function normalizeStoredEvent(event = {}) {
  const contentType =
    event.contentType === "programa" ||
    normalizeType(event.type) === "Programa taurino"
      ? "programa"
      : "festejo";

  const storedSources =
    Array.isArray(event.sources) && event.sources.length
      ? [...new Set(event.sources.filter(Boolean))]
      : ["Histórico AlberoTV"];

  const storedDetails =
    Array.isArray(event.sourceDetails)
      ? uniqueSourceDetails(event.sourceDetails)
      : [];

  const normalized = {
    ...event,
    id: event.id || null,
    date: event.date || null,
    time: event.time || null,
    channel: normalizeChannel(event.channel),
    televised:
      event.televised === false
        ? false
        : !isNonTelevisedChannel(event.channel),
    televisionUnconfirmed:
      event.televised !== true &&
      event.televisionUnconfirmed === true,
    location: cleanLocation(
      event.location ||
      event.name ||
      (
        contentType === "programa"
          ? "Televisión"
          : "Localidad por confirmar"
      )
    ),
    type:
      contentType === "programa"
        ? "Programa taurino"
        : normalizeType(event.type),
    contentType,
    breeding:
      contentType === "programa"
        ? ""
        : cleanBreeding(event.breeding),
    participants:
      contentType === "programa"
        ? []
        : cleanParticipants(event.participants),
    name: cleanLocation(
      event.name ||
      event.title ||
      event.location ||
      event.type ||
      (
        contentType === "programa"
          ? "Programa taurino"
          : "Festejo taurino"
      )
    ),
    title: event.title ? cleanName(event.title) : null,
    image: event.image || null,
    eventUrl: event.eventUrl || event.sourceUrl || null,
    sourceUrl: event.sourceUrl || event.eventUrl || null,
    sources: storedSources,
    sourceDetails: storedDetails,
    fieldSources: {
      ...(event.fieldSources || {}),
      type: event.fieldSources?.type || storedSources[0]
    }
  };

  const country = plazaCountry(normalized);
  if (country) normalized.country = country;

  normalized.confidence =
    Number.isFinite(Number(event.confidence))
      ? Number(event.confidence)
      : calculateConfidence(normalized);

  normalized.status =
    event.status ||
    (
      normalized.confidence >= 94
        ? "confirmed"
        : "probable"
    );

  return normalized;
}

/*
 * Un programa de CMM guardado en el histórico que la clasificación actual del
 * scraper ya no reconoce como taurino («LO MEJOR DEL OESTE», «LO MEJOR DE
 * ANCHA ES CASTILLA LA MANCHA») no se conserva. Solo afecta a programas cuya
 * única fuente es CMM: los festejos reales de CMM y el resto de fuentes no se
 * tocan.
 */
export function isRetiredCmmProgramme(event = {}) {
  if (!String(event.id || "").startsWith("cmm-")) return false;
  const sources = Array.isArray(event.sources) ? event.sources.filter(Boolean) : [];
  if (!sources.length || sources.some(source => normalizeChannel(source) !== "CMM")) return false;
  const programme =
    event.contentType === "programa" ||
    normalizeType(event.type) === "Programa taurino";
  if (!programme) return false;
  // Preserve this exact editorially verified programme without changing the live reader's IDs.
  const [ruedos] = CHRISTMAS_WEEKEND_TV;
  if (event.id === ruedos.id && (event.sourceLocalDate || event.date) === ruedos.date &&
      (event.sourceLocalTime || event.time) === ruedos.time &&
      christmasWeekendSignal(event.channel) === ruedos.channel &&
      normalizeText(event.title || event.name || "") === normalizeText(ruedos.title) &&
      event.sourceUrl === ruedos.sourceUrl) return false;
  return classifyBroadcast(
    event.title || event.name || "",
    event.description || event.sourceDescription || "",
    event.date || ""
  ) === null;
}

export function seedHistoricalEvents(collection, sources, todayKey) {
  let total = 0;
  let added = 0;
  let merged = 0;
  let retired = 0;

  for (const source of sources) {
    const events =
      Array.isArray(source?.events)
        ? source.events
        : [];

    for (const event of events) {
      if (!shouldPreserveHistoricalEvent(event, todayKey)) {
        continue;
      }

      if (isRetiredCmmProgramme(event)) {
        retired += 1;
        continue;
      }

      total += 1;

      const result = addOrMergeEvent(
        collection,
        normalizeStoredEvent(event)
      );

      if (result.merged) {
        merged += 1;
      } else {
        added += 1;
      }
    }
  }

  return {
    total,
    added,
    merged,
    retired
  };
}

function sortEvents(events) {
  events.sort((a, b) => {
    const dateComparison =
      String(a.date || "").localeCompare(
        String(b.date || "")
      );

    if (dateComparison !== 0) return dateComparison;

    const timeComparison =
      String(a.time || "99:99").localeCompare(
        String(b.time || "99:99")
      );

    if (timeComparison !== 0) return timeComparison;

    return String(
      a.name ||
      a.title ||
      ""
    ).localeCompare(
      String(
        b.name ||
        b.title ||
        ""
      ),
      "es"
    );
  });

  return events;
}

function isSupersededTarifaEvent(event = {}) {
  return (
    event.date === "2026-08-23" &&
    canonicalLocation(event.location || event.name).includes("tarifa") &&
    (event.participants || []).some(
      participant => normalizeText(participant).includes("manuel escribano")
    )
  );
}

function isStructurallyInvalidEvent(event = {}) {
  if (event.contentType === "programa") return false;

  const genericType = typeSpecificity(event.type) === 0;
  const hasParticipants = Array.isArray(event.participants) && event.participants.length > 0;
  const hasBreeding = Boolean(cleanName(event.breeding));
  const sufficientlyTrusted = Number(event.confidence || 0) >= 90;

  // Evita que titulares, etiquetas o palabras sueltas extraídas de una web
  // se publiquen como si fueran plazas. Un festejo genérico sin cartel ni
  // ganadería solo puede sobrevivir si una fuente de alta confianza lo avala.
  return genericType && !hasParticipants && !hasBreeding && !sufficientlyTrusted;
}

function hasRescheduleSignal(event = {}) {
  return /aplaz|cambi[ao]|reubic|nueva.?fecha|traslad/i.test(
    [event.title, event.name, event.eventUrl, event.sourceUrl]
      .filter(Boolean)
      .join(" ")
  );
}

function dateDistanceInDays(first, second) {
  const left = Date.parse(`${first}T12:00:00Z`);
  const right = Date.parse(`${second}T12:00:00Z`);
  return Number.isFinite(left) && Number.isFinite(right)
    ? Math.abs(right - left) / 86400000
    : Infinity;
}

function removeConfirmedReschedules(events) {
  const removed = new Set();

  for (let oldIndex = 0; oldIndex < events.length; oldIndex += 1) {
    const previous = events[oldIndex];
    if (previous.contentType !== "festejo" || !previous.date) continue;

    for (let newIndex = 0; newIndex < events.length; newIndex += 1) {
      if (oldIndex === newIndex) continue;
      const replacement = events[newIndex];
      if (replacement.contentType !== "festejo" || !replacement.date) continue;
      if (replacement.date <= previous.date) continue;
      if (dateDistanceInDays(previous.date, replacement.date) > 21) continue;
      if (canonicalLocation(previous.location) !== canonicalLocation(replacement.location)) continue;

      const overlap = participantOverlap(previous.participants, replacement.participants);
      const breedingMatches = fuzzyTextSimilarity(previous.breeding, replacement.breeding) >= 0.72;
      const corroborated = Number(replacement.confidence || 0) >= 95 &&
        (replacement.sources || []).length >= 2;
      const explicitlyLinked = replacement.rescheduledFrom === previous.date;

      if (
        overlap >= 0.67 &&
        (breedingMatches || overlap === 1) &&
        corroborated &&
        (explicitlyLinked || hasRescheduleSignal(replacement))
      ) {
        replacement.rescheduledFrom = previous.date;
        replacement.replacesEventId = previous.id || null;
        removed.add(oldIndex);
        break;
      }
    }
  }

  for (const index of [...removed].sort((a, b) => b - a)) {
    events.splice(index, 1);
  }

  return removed.size;
}

async function main() {
  const previousOutput =
    await readOptionalJson(
      OUTPUT_FILE,
      { events: [] }
    );

  const previousHistory =
    await readOptionalJson(
      HISTORY_FILE,
      { events: [] }
    );

  const todayKey =
    getDateKeyInTimeZone(
      new Date(),
      "Europe/Madrid"
    );

  const [
    muletazo,
    oneToro,
    programas,
    canalSur,
    cmm,
    canalExtremadura,
    mundoToro,
    lasVentas,
    vaDeToros,
    aplausos,
    sanseOficial,
    servitoro,
    alToroMexico
  ] = await Promise.all([
    readSource("elMuletazo"),
    readSource("oneToro"),
    readSource("programasTaurinos"),
    readSource("canalSur"),
    readSource("cmm"),
    readSource("canalExtremadura"),
    readSource("mundoToro"),
    readSource("lasVentas"),
    readSource("vaDeToros"),
    readSource("aplausos"),
    readSource("sanseOficial"),
    readSource("servitoro"),
    readSource("alToroMexico")
  ]);

  const sourceResults = [
    muletazo,
    oneToro,
    programas,
    canalSur,
    cmm,
    canalExtremadura,
    mundoToro,
    lasVentas,
    vaDeToros,
    aplausos,
    sanseOficial,
    servitoro,
    alToroMexico
  ];

  if (!sourceResults.some(source => source.ok)) {
    throw new Error(
      "Todas las fuentes han fallado. Se conserva programacion.json."
    );
  }

  const merged = [];

  /*
   * El histórico permanente se alimenta de:
   * 1. data/historico.json
   * 2. la programación publicada anteriormente
   *
   * Así los eventos pasados no dependen de que las fuentes externas
   * sigan mostrándolos.
   */
  const historicalStats =
    seedHistoricalEvents(
      merged,
      [
        previousHistory,
        previousOutput
      ],
      todayKey
    );

  const mergeStats = {
    historicalCandidates: historicalStats.total,
    historicalPreserved: historicalStats.added,
    historicalDuplicatesMerged: historicalStats.merged,
    historicalRetiredCmmProgrammes: historicalStats.retired,
    added: 0,
    merged: 0,
    skippedUncorroborated: 0
  };

  for (const event of muletazo.data.events || []) {
    const result = addOrMergeEvent(
      merged,
      normalizeMuletazoEvent(
        event,
        muletazo.fetchedAt
      )
    );

    mergeStats[
      result.merged
        ? "merged"
        : "added"
    ] += 1;
  }

  for (const event of oneToro.data.events || []) {
    const result = addOrMergeEvent(
      merged,
      normalizeOneToroEvent(
        event,
        oneToro.fetchedAt
      )
    );

    mergeStats[
      result.merged
        ? "merged"
        : "added"
    ] += 1;
  }

  for (const event of canalSur.data.events || []) {
    const normalized =
      event.contentType === "programa"
        ? normalizeProgramEvent(
            event,
            "Canal Sur",
            canalSur.fetchedAt
          )
        : normalizeGenericEvent(
            event,
            "Canal Sur",
            canalSur.fetchedAt
          );

    const result =
      addOrMergeEvent(
        merged,
        normalized
      );

    mergeStats[
      result.merged
        ? "merged"
        : "added"
    ] += 1;
  }

  for (const event of cmm.data.events || []) {
    const normalized =
      event.contentType === "programa"
        ? normalizeProgramEvent(
            event,
            "CMM",
            cmm.fetchedAt
          )
        : normalizeGenericEvent(
            event,
            "CMM",
            cmm.fetchedAt
          );

    const result =
      addOrMergeEvent(
        merged,
        normalized
      );

    mergeStats[
      result.merged
        ? "merged"
        : "added"
    ] += 1;
  }

  for (const event of canalExtremadura.data.events || []) {
    if (shouldSkipExtremaduraDec20Raw(event, merged, todayKey)) continue;
    const normalized =
      event.contentType === "programa" ||
      normalizeType(event.type) === "Programa taurino"
        ? normalizeProgramEvent(
            event,
            "Canal Extremadura",
            canalExtremadura.fetchedAt
          )
        : normalizeGenericEvent(
            event,
            "Canal Extremadura",
            canalExtremadura.fetchedAt
          );

    const result =
      addOrMergeEvent(
        merged,
        normalized
      );

    mergeStats[
      result.merged
        ? "merged"
        : "added"
    ] += 1;
  }

  for (const event of mundoToro.data.events || []) {
    const result = addOrMergeEvent(
      merged,
      normalizeMundoToroEvent(
        event,
        mundoToro.fetchedAt
      )
    );

    mergeStats[
      result.merged
        ? "merged"
        : "added"
    ] += 1;
  }

  for (const event of alToroMexico.data.events || []) {
    const result = addOrMergeEvent(
      merged,
      normalizeGenericEvent(
        event,
        "Al Toro México",
        alToroMexico.fetchedAt
      )
    );

    mergeStats[
      result.merged
        ? "merged"
        : "added"
    ] += 1;
  }

  for (const event of lasVentas.data.events || []) {
    const result = addOrMergeEvent(
      merged,
      normalizeGenericEvent(
        event,
        "Las Ventas oficial",
        lasVentas.fetchedAt
      )
    );

    mergeStats[result.merged ? "merged" : "added"] += 1;
  }

  for (const event of vaDeToros.data.events || []) {
    // Fuente temporalmente en cuarentena: sus artículos antiguos conservan
    // módulos laterales con carteles nuevos y viejos mezclados. No se permite
    // que añada ni modifique datos hasta que el scraper encuentre una agenda
    // vigente desde la portada.
    void event;
    mergeStats.skippedUncorroborated += 1;
  }

  for (const event of aplausos.data.events || []) {
    const result = addOrMergeEvent(
      merged,
      normalizeGenericEvent(
        event,
        "Aplausos",
        aplausos.fetchedAt
      )
    );

    mergeStats[result.merged ? "merged" : "added"] += 1;
  }

  for (const event of sanseOficial.data.events || []) {
    const result = addOrMergeEvent(
      merged,
      normalizeGenericEvent(
        event,
        "Funtausa / Ayuntamiento de Sanse",
        sanseOficial.fetchedAt
      )
    );

    mergeStats[result.merged ? "merged" : "added"] += 1;
  }

  for (const event of servitoro.data.events || []) {
    const result = addOrMergeEvent(
      merged,
      normalizeGenericEvent(
        event,
        "Servitoro",
        servitoro.fetchedAt
      )
    );

    mergeStats[result.merged ? "merged" : "added"] += 1;
  }

  for (const event of programas.data.events || []) {
    const result = addOrMergeEvent(
      merged,
      normalizeProgramEvent(
        event,
        "Programas taurinos",
        programas.fetchedAt
      )
    );

    mergeStats[
      result.merged
        ? "merged"
        : "added"
    ] += 1;
  }

  for (const result of mergeVerifiedMugronCartels(merged)) {
    mergeStats[result.merged ? "merged" : "added"] += 1;
  }

  for (const result of mergeVerifiedLaCrauCartels(merged)) {
    mergeStats[result.merged ? "merged" : "added"] += 1;
  }

  for (const event of CONFIRMED_SPECIAL_PROGRAMS) {
    const result = addOrMergeEvent(
      merged,
      normalizeProgramEvent(
        event,
        "OneToro"
      )
    );

    mergeStats[
      result.merged
        ? "merged"
        : "added"
    ] += 1;
  }

  // La corrida de Tarifa se trasladó definitivamente del 23 al 30 de agosto.
  // Esta exclusión evita que una fuente desactualizada vuelva a publicar la
  // ficha antigua en futuras ejecuciones automáticas.
  for (let index = merged.length - 1; index >= 0; index -= 1) {
    if (isSupersededTarifaEvent(merged[index])) {
      merged.splice(index, 1);
    }
  }

  mergeStats.verifiedStartTimesApplied = applyVerifiedStartTimes(merged);
  mergeStats.reschedulesApplied = removeConfirmedReschedules(merged);
  const fabricaMariaCorrection = projectFabricaMariaCorrection(merged);
  if (fabricaMariaCorrection.status === "blocked") {
    console.warn("Fábrica María requiere revisión; no se modifican otras fichas:", fabricaMariaCorrection.reason);
  } else if (fabricaMariaCorrection.status === "applied") {
    // Replace only the selected row objects even if another row reused a source identifier.
    const retained = new Set(fabricaMariaCorrection.events);
    for (let index = merged.length - 1; index >= 0; index -= 1) {
      if (!retained.has(merged[index])) merged.splice(index, 1);
    }
    const present = new Set(merged);
    for (const row of fabricaMariaCorrection.events) {
      if (!present.has(row)) merged.push(row);
    }
  }


  if (!PUBLISH_ENCIERROS) {
    for (let index = merged.length - 1; index >= 0; index -= 1) {
      if (normalizeText(merged[index].type) === "encierro") {
        merged.splice(index, 1);
      }
    }
  }

  for (let index = merged.length - 1; index >= 0; index -= 1) {
    if (isStructurallyInvalidEvent(merged[index])) {
      merged.splice(index, 1);
      mergeStats.skippedUncorroborated += 1;
    }
  }

  for (const event of merged) {
    event.id = stableEventId(event);
  }

  applyEmilianoZapataCount(merged);
  applyVerifiedLeonLightsCartel(merged);
  if (applyVerifiedValparaisoCartel(merged) === "needs_review") {
    console.warn("El cartel de Valparaíso del 12 de diciembre requiere revisión; se deja según la fuente.");
  }
  fillAutlanVenue2027(merged, todayKey);
  if (Object.values(applyVerifiedJanuaryCartels(merged)).includes("needs_review")) {
    console.warn("Algún cartel verificado de enero requiere revisión; se conserva el dato de la fuente.");
  }
  fillMeridaNewYearVenue(merged, todayKey);
  mergeStats.added += projectVerifiedGranaYOro(merged, todayKey);
  setVerifiedExtremaduraDec20(merged, todayKey);
  mergeStats.added += projectVerifiedCmmDec19And20(merged, todayKey);
  mergeStats.added += projectVerifiedChristmasWeekendTV(merged, todayKey);
  // Preserve the published evening pass before projecting the midnight repeat.
  mergeStats.added += projectVerifiedGranaYOroSalamanca(merged, todayKey);
  mergeStats.added += projectVerifiedJanuary2027GranaYOro(merged, todayKey);
  mergeStats.added += projectVerifiedLurinCartels(merged, todayKey);
  mergeStats.added += projectVerifiedDolarCartel(merged, todayKey);
  mergeStats.added += projectVerifiedMalaguetaTribute(merged, todayKey);
  mergeStats.added += projectVerifiedMoroleonCartels(merged, todayKey);
  mergeStats.added += projectVerifiedCachachiCartel(merged, todayKey);
  projectVerifiedAtltzayancaCount(merged, todayKey);
  projectVerifiedSanJuanNavidad(merged, todayKey);
  mergeStats.added += projectVerifiedChotaRejones(merged, todayKey);
  mergeStats.added += projectVerifiedSanPabloTecalco(merged, todayKey);
  mergeStats.added += projectVerifiedMacusaniOpeningCards(merged, todayKey);
  mergeStats.added += projectVerifiedAntaIzcuchaca(merged, todayKey);
  mergeStats.added += projectVerifiedPocohuanca(merged, todayKey);
  mergeStats.added += projectVerifiedPoccohuancaSecondCard(
    merged, getDateKeyInTimeZone(new Date(), "America/Lima")
  );
  mergeStats.added += projectVerifiedPeninsulaWinterCards(merged, todayKey);
  mergeStats.added += projectVerifiedTlaxcalaChristmasNovillada(
    merged, getDateKeyInTimeZone(new Date(), "America/Mexico_City")
  );
  correctVerifiedSantaMariaTranspontina(merged);
  fillVerifiedLerdoJan1Venue(merged, todayKey);
  restoreVerifiedChristmasCounts(merged, todayKey);
  mergeStats.added += projectVerifiedJalostotitlanCarnaval2027(merged, todayKey);
  mergeStats.added += projectVerifiedWinterSummer2027(merged, todayKey);
  preserveVerifiedMixedMx2027(merged, todayKey);
  fillVerifiedTiziminBreeding2027(merged, todayKey);
  preserveVerifiedCosioFormat(merged, todayKey);
  preserveVerifiedCanadaDeMaderoFormat(merged, todayKey);
  mergeStats.added += projectVerifiedMacusaniThirdCard(merged, todayKey);
  mergeStats.added += projectVerifiedCanalSurNight(merged, todayKey);
  mergeStats.added += projectVerifiedWeekendTV(merged, todayKey);
  mergeStats.added += projectVerifiedAtvDocumentary(merged, todayKey);
  mergeStats.added += projectVerifiedCanalSurAndaluciaNight(merged, todayKey);
  mergeStats.added += projectVerifiedAndaluciaTvDec14(merged, todayKey);
  mergeStats.added += projectVerifiedMexicoBravoDec16(merged, todayKey);
  mergeStats.added += projectVerifiedCanalSurMorante(merged, todayKey);
  mergeStats.added += projectVerifiedApuntAchoReplay(merged, todayKey);
  mergeStats.added += projectVerifiedTendidoCeroLa2(merged, todayKey);
  mergeStats.added += projectVerifiedTendidoCeroInternacional(merged, todayKey);

  if (removeJalpaNewYearGuest(merged) === "needs_review") {
    console.warn("El cartel de Año Nuevo de Jalpa requiere revisión; se deja según la fuente.");
  }

  if (removeVerifiedCincoVillasDuplicate(merged, todayKey)) mergeStats.verifiedCincoVillasDuplicateRemoved = 1;
  if (restoreVerifiedHuamantlaCount(merged, todayKey)) mergeStats.verifiedHuamantlaCountRestored = 1;
  preserveVerifiedHuamantlaFormat(merged, todayKey);
  preserveVerifiedTepicSubstitution(merged, todayKey);
  preserveVerifiedApanDec20Details(merged, todayKey);
  mergeStats.verifiedAlmendralejoDuplicateRemoved = removeVerifiedAlmendralejoDuplicate(merged);
  if (removeVerifiedMeridaGuadalupanaDuplicate(merged, todayKey)) mergeStats.verifiedMeridaGuadalupanaDuplicateRemoved = 1;
  if (removeAutlanJan3Duplicate(merged, todayKey)) mergeStats.verifiedAutlanJan3DuplicateRemoved = 1;
  // Mantén el aviso verificado si Cartelería aún remite a la fecha anterior.
  const guadalajara = projectGuadalajara(merged);
  if (guadalajara.status === "applied") {
    merged.length = 0;
    for (const event of guadalajara.events) merged.push(event);
  } else if (guadalajara.status === "needs_review") {
    console.warn("Guadalajara del 20 de diciembre: datos de reprogramación en conflicto.");
  }
  mergeStats.added += projectVerifiedSpring2027(merged, todayKey);
  mergeStats.added += projectFrenchSpringDates2027(merged, todayKey);
  mergeStats.verifiedFrenchSpringVenuesFilled = fillVerifiedFrenchSpringVenues(merged, todayKey);
  mergeStats.added += projectMalaguetaDates2027(merged, todayKey);
  mergeStats.added += projectBayonneAtlantique2027(merged, todayKey);
  mergeStats.added += projectBayonneJuly2027(merged, todayKey);
  mergeStats.added += projectMadridHispanidad2027(merged, todayKey);
  mergeStats.added += projectAireArsouillos2027(merged, todayKey);
  mergeStats.added += projectLorcaFechas2027(merged, todayKey);
  mergeStats.added += projectSanlucarFechas2027(merged, todayKey);
  mergeStats.added += projectSaintSever2027(merged, todayKey);
  fillArandasVenue(merged, todayKey);
  applyVerifiedMixedJanuary(merged, todayKey);
  mergeStats.added += projectMagescq2027(merged, todayKey);
  mergeStats.added += projectPrimaveraEspana2027(merged, todayKey);
  mergeStats.added += projectParlaRecortes(merged, todayKey);
  mergeStats.added += projectVerifiedTimucuy(merged, todayKey);
  mergeStats.added += projectVerifiedPeruJanuary2027(merged, getDateKeyInTimeZone(new Date(), "America/Lima"));
  sortEvents(merged);

  const programCount =
    merged.filter(
      event =>
        event.contentType === "programa"
    ).length;

  const bullfightingEventCount =
    merged.length -
    programCount;

  const checkedAt = Date.now();
  const sourceHealth = Object.fromEntries(
    sourceResults.map(source => [source.key, describeSourceHealth(source, checkedAt)])
  );

  const output = {
    generatedAt:
      new Date().toISOString(),

    degraded:
      Object.values(sourceHealth).some(source => source.status !== "ok"),

    eventCount:
      merged.length,

    bullfightingEventCount,

    programCount,

    mergeStats,

    sources: {
      elMuletazo:
        muletazo.eventCount,

      oneToro:
        oneToro.eventCount,

      programasTaurinos:
        programas.eventCount,

      canalSur:
        canalSur.eventCount,

      cmm:
        cmm.eventCount,

      canalExtremadura:
        canalExtremadura.eventCount,

      mundoToro:
        mundoToro.eventCount,

      lasVentas:
        lasVentas.eventCount,

      vaDeToros:
        vaDeToros.eventCount,

      aplausos:
        aplausos.eventCount,

      alToroMexico:
        alToroMexico.eventCount
    },

    sourceHealth,

    events:
      merged
  };

  const validationErrors =
    validateOutput(
      output,
      previousOutput
    );

  if (validationErrors.length > 0) {
    console.error(
      "No se publica la nueva programación por errores de validación:"
    );

    for (
      const error
      of validationErrors.slice(0, 20)
    ) {
      console.error(
        `- ${error}`
      );
    }

    process.exitCode = 1;
    return;
  }

  /*
   * El archivo histórico solo contiene fechas anteriores a hoy.
   * Se regenera en cada ejecución y queda guardado en Git.
   */
  const historicalEvents =
    merged.filter(
      event =>
        shouldPreserveHistoricalEvent(
          event,
          todayKey
        )
    );

  const historicalOutput = {
    generatedAt:
      new Date().toISOString(),

    throughDate:
      todayKey,

    eventCount:
      historicalEvents.length,

    events:
      historicalEvents
  };

  await fs.mkdir(
    DATA_DIR,
    {
      recursive: true
    }
  );

  // Ajuste de presentación de Agenda, no reescritura de los datos de archivo.
  restoreVerifiedJanuaryAliasCards(merged, Object.fromEntries(
    ["America/Monterrey", "America/Mexico_City", "America/Merida"].map(zone =>
      [zone, getDateKeyInTimeZone(new Date(), zone)])));
  omitKnownCollectiveFromMexicoAgenda(merged);
  applyVerifiedMixedDecember(merged, todayKey);
  refineApizacoJan1Subtype(merged, todayKey);
  fillTiziminPocbocVenues(merged, getDateKeyInTimeZone(new Date(), "America/Merida"));
  fillMoroleonVenues(merged, getDateKeyInTimeZone(new Date(), "America/Mexico_City"));
  fillConfirmedJanuaryVenues(merged, getDateKeyInTimeZone(new Date(), "America/Mexico_City"));
  fillVerifiedHolidayCardDetails(merged, getDateKeyInTimeZone(new Date(), "America/Mexico_City"));

  await Promise.all([
    fs.writeFile(
      OUTPUT_FILE,
      JSON.stringify(
        output,
        null,
        2
      ) + "\n",
      "utf8"
    ),

    fs.writeFile(
      HISTORY_FILE,
      JSON.stringify(
        historicalOutput,
        null,
        2
      ) + "\n",
      "utf8"
    )
  ]);

  console.log(
    `Programación fusionada: ${merged.length} elementos`
  );

  console.log(
    `Festejos: ${bullfightingEventCount}`
  );

  console.log(
    `Programas taurinos: ${programCount}`
  );

  console.log(
    `Histórico permanente: ${historicalEvents.length} elementos`
  );

  console.log(
    `Candidatos históricos leídos: ${mergeStats.historicalCandidates}`
  );

  console.log(
    `Históricos añadidos: ${mergeStats.historicalPreserved}`
  );

  console.log(
    `Duplicados históricos fusionados: ${mergeStats.historicalDuplicatesMerged}`
  );

  console.log(
    `Coincidencias nuevas fusionadas: ${mergeStats.merged}`
  );

  console.log(
    `Fuentes degradadas: ${
      output.degraded
        ? "sí"
        : "no"
    }`
  );

  console.log(
    `Salida: ${OUTPUT_FILE}`
  );

  console.log(
    `Archivo histórico: ${HISTORY_FILE}`
  );
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  main().catch(error => {
    console.error("Error fusionando la programación:");
    console.error(error);
    process.exit(1);
  });
}
