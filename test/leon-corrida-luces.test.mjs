import assert from "node:assert/strict";
import test from "node:test";
import { applyVerifiedLeonLightsCartel } from "../scrapers/merge.mjs";

const original = {
  "id": "mundotoro-6534c7b41aeff8",
  "date": "2026-12-11",
  "time": null,
  "channel": "Sin TV",
  "deferred": false,
  "televised": false,
  "televisionUnconfirmed": false,
  "location": "León (Guanajuato) México",
  "type": "Corrida de toros",
  "contentType": "festejo",
  "breeding": "Arroyo Zarco, San Fernando",
  "participants": [
    "Octavio García El Payo",
    "David de Miranda",
    "Olga Casado"
  ],
  "name": "León (Guanajuato) México",
  "title": null,
  "image": null,
  "eventUrl": "https://www.altoromexico.com/index.php?acc=carteleria",
  "sourceUrl": "https://www.altoromexico.com/index.php?acc=carteleria",
  "sources": [
    "Mundotoro",
    "Al Toro México"
  ],
  "sourceDetails": [
    {
      "name": "Mundotoro",
      "confidence": 86,
      "sourceUrl": "https://www.mundotoro.com/carteles-taurinos",
      "fetchedAt": "2026-11-30T11:02:21.382Z"
    },
    {
      "name": "Al Toro México",
      "confidence": 92,
      "sourceUrl": "https://www.altoromexico.com/index.php?acc=carteleria",
      "fetchedAt": "2026-11-30T11:02:23.484Z"
    }
  ],
  "fieldSources": {
    "type": "Al Toro México",
    "localTime": "Al Toro México"
  },
  "country": "México",
  "confidence": 97,
  "status": "confirmed",
  "sourceLocalDate": "2026-12-11",
  "sourceLocalTime": "21:00",
  "sourceTimeZone": "America/Mexico_City"
};

for (const id of [original.id, "altoromexico-df785e7cf08816"]) {
  test(`corrige solo la ficha de la Corrida de las Luces (${id})`, () => {
    const untouched = {...original, id: "another", date: "2026-12-12"};
    const row = {...original, id};
    const events = [untouched, row];
    assert.equal(applyVerifiedLeonLightsCartel(events), true);
    const {sourceLocalTime, type, participants, sources, sourceDetails, fieldSources, ...preserved} = events[1];
    assert.equal(sourceLocalTime, "20:00");
    assert.equal(type, "Corrida mixta");
    assert.deepEqual(participants, ["Octavio García El Payo", "David de Miranda", "Héctor Gutiérrez", "Olga Casado"]);
    assert.deepEqual(sources, ["Mundotoro", "Al Toro México", "EMSA"]);
    assert.deepEqual(fieldSources, {type: "EMSA", localTime: "EMSA", participants: "EMSA"});
    assert.equal(sourceDetails.at(-1).name, "EMSA");
    const {sourceLocalTime: a, type: b, participants: c, sources: d, sourceDetails: e, fieldSources: f, ...expected} = row;
    assert.deepEqual(preserved, expected);
    assert.equal(events[0], untouched);
    assert.equal(applyVerifiedLeonLightsCartel(events), false);
  });
}
test("no sobrescribe cambios sin contrastar, otra ficha ni una coincidencia ambigua", () => {
  for (const row of [
    {...original, sourceLocalTime: "19:00"},
    {...original, status: "postponed"},
    {...original, contentType: "programa"},
    {...original, id: "another"},
    {...original, participants: ["Otro cartel"]},
    {...original, fieldSources: {localTime: "Otra fuente oficial"}},
  ]) {
    const events = [row];
    assert.equal(applyVerifiedLeonLightsCartel(events), false);
    assert.equal(events[0], row);
  }
  assert.equal(applyVerifiedLeonLightsCartel([original, {...original, id: "otro-mismo-día"}]), false);
});
test("20:00 en León corresponde a 06:00 del 12 de diciembre en Dubái", () => {
  const format = timeZone => new Intl.DateTimeFormat("en-GB", {timeZone, day:"numeric", month:"numeric", hour:"2-digit", minute:"2-digit", hourCycle:"h23"}).format(new Date("2026-12-12T02:00:00Z"));
  assert.equal(format("America/Mexico_City"), "11/12, 20:00");
  assert.equal(format("Asia/Dubai"), "12/12, 06:00");
});
