import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { projectMagescq2027 as apply } from "../scrapers/magescq-2027.mjs";

const today = "2026-12-22";
const date = "2027-03-21";

test("Magescq: solo la novillada anunciada, cinco novillos y ningún nombre ni TV supuestos", () => {
  const rows = [];
  assert.equal(apply(rows, today), 1);
  const [event] = rows;
  assert.equal(event.id, "magescq-2027-03-21-novillada-sin-picadores");
  assert.deepEqual([event.date, event.time, event.sourceLocalDate, event.sourceLocalTime,
    event.sourceTimeZone], [date, "16:30", date, "16:30", "Europe/Paris"]);
  assert.deepEqual([event.type, event.venue, event.breeding, event.cattleCount], [
    "Novillada sin picadores", "Arènes de Magescq", "La Rosa", 5
  ]);
  assert.deepEqual(event.participants, []);
  assert.ok(!event.televised && event.televisionUnconfirmed);
  assert.equal(event.image, null);
  assert.equal(event.fieldSources.breeding, event.sourceUrl);
  assert.equal(event.fieldSources.cattleCount, event.sourceUrl);
  assert.equal(apply(rows, today), 0);
  assert.equal(apply([], "2027-03-22"), 0);
  assert.equal(apply([], null), 0);
});

test("Magescq: conserva una actualización de la misma sesión; no confunde otras sesiones, lugares o TV", () => {
  const original = [
    {id: "matinal", date, location: "Magescq", time: "11:00", type: "Espectáculo"},
    {id: "bellegarde", date, location: "Bellegarde (Gard) Francia", type: "Novillada sin picadores"},
    {id: "tv", date, location: "Magescq", time: "16:30", type: "Novillada", contentType: "programa"},
    {id: "garlin", date: "2027-04-04", location: "Garlin", type: "Novillada", breeding: "El Palmeral"},
  ];
  const rows = structuredClone(original);
  assert.equal(apply(rows, today), 1);
  assert.deepEqual(rows.slice(0, -1), original);
  for (const updates of [
    {id: "feed-1", date, venue: "Arènes de Magescq", type: "Novillada", time: "16:30"},
    {id: "feed-2", sourceLocalDate: date, city: "Magescq", type: "Novillada sin picadores"},
    {id: "feed-3", date, location: "Magescq", type: "Novillada", time: "17:00",
      breeding: "La Rosa", status: "cancelled"}
  ]) {
    const unchanged = structuredClone(updates);
    assert.equal(apply([updates], today), 0);
    assert.deepEqual(updates, unchanged);
  }
});

test("Magescq: el cliente web resuelve la hora francesa en el instante esperado", () => {
  const rows = [];
  apply(rows, today);
  const source = fs.readFileSync(new URL("../script.js", import.meta.url), "utf8");
  const ctx = vm.createContext({Intl, Date});
  vm.runInContext(source.slice(source.indexOf("function escapeHtml"), source.indexOf("const CHANNEL_LOGOS")), ctx);
  assert.equal(ctx.getEventStartInstant(rows[0]).toISOString(), "2027-03-21T15:30:00.000Z");
  assert.equal(new Intl.DateTimeFormat("en-GB", {timeZone: "Asia/Dubai",
    hour: "2-digit", minute: "2-digit"}).format(ctx.getEventStartInstant(rows[0])), "19:30");
});
