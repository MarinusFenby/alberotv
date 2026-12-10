import assert from "node:assert/strict";
import test from "node:test";
import { eventMatchScore, mergeVerifiedLaCrauCartels } from "../scrapers/merge.mjs";

test("La Crau: two distinct cartels, confirmed local times, counts and no confirmed TV", () => {
  const control = { id: "test", date: "2027-04-10", contentType: "festejo", location: "Nimes" };
  const rows = [control];
  assert.deepEqual(mergeVerifiedLaCrauCartels(rows).map(x => x.merged), [false, false]);
  const [, first, second] = rows;
  assert.equal(rows[0], control);
  assert.equal(eventMatchScore(first, second), 0);
  assert.deepEqual([first.type, first.time, first.breeding, first.cattleCount, first.participants],
    ["Novillada con picadores", "11:00", "Turquay", 4, ["Clément Hargous", "Hugo Tarbelli"]]);
  assert.deepEqual([second.type, second.time, second.breeding, second.cattleCount, second.participants],
    ["Corrida de toros", "16:30", "Prieto de la Cal", 6, ["Octavio Chacón", "Damián Castaño", "Francisco Montero"]]);
  for (const event of [first, second]) {
    assert.equal(event.date, "2027-04-10");
    assert.equal(event.sourceLocalDate, event.date);
    assert.equal(event.sourceLocalTime, event.time);
    assert.equal(event.sourceTimeZone, "Europe/Paris");
    assert.equal(event.status, "confirmed");
    assert.equal(event.televised, false);
    assert.equal(event.televisionUnconfirmed, true);
    assert.equal(event.sources.length, 2);
  }
  assert.deepEqual(mergeVerifiedLaCrauCartels(rows).map(x => x.merged), [true, true]);
  assert.equal(rows.length, 3);
  assert.deepEqual(rows.slice(1).map(e => e.cattleCount), [4, 6]);
});
