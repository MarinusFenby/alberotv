import test from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedMexicoBravoDec16 as add } from "../scrapers/merge.mjs";

test("México Bravo es un magacín fechado de la señal adn Noticias, con inicio y fin locales", () => {
  const rows = [];
  assert.equal(add(rows, "2026-12-13"), 1);
  const [r] = rows;
  assert.deepEqual([r.id, r.channel, r.title, r.contentType, r.type, r.eventUrl, r.status, r.time],
    ["adn-mexico-bravo-2026-12-16-0030", "adn Noticias", "México Bravo", "programa",
      "Programa taurino", "https://www.adn40.mx/tv-en-vivo/", "confirmed", "07:30"]);
  const mx = new Intl.DateTimeFormat("en-GB", {timeZone: r.sourceTimeZone, timeStyle: "short", hourCycle: "h23"});
  const dubai = new Intl.DateTimeFormat("en-GB", {timeZone: "Asia/Dubai", timeStyle: "short", hourCycle: "h23"});
  assert.deepEqual([r.sourceLocalDate,r.sourceLocalTime,r.sourceLocalEndDate,r.sourceLocalEndTime],
    ["2026-12-16",mx.format(1797402600000),"2026-12-16",mx.format(1797404400000)]);
  assert.deepEqual([dubai.format(1797402600000),dubai.format(1797404400000)],["10:30","11:00"]);
  assert.equal(add(rows,"2026-12-16"),0);
});

test("no crea duplicados ni repeticiones semanales, ni toca otras fichas", () => {
  const same = { id: "otra-fuente", name: "México Bravo", date: "2026-12-16", channel: "ADN40" };
  const rows = [same];
  assert.equal(add(rows,"2026-12-13"),0);
  assert.deepEqual(rows,[same]);
  assert.equal(add([],"2026-12-17"),0);
  assert.equal(add([],"2026-12-23"),0);
});
