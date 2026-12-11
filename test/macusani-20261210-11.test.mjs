import assert from "node:assert/strict";
import test from "node:test";
import { projectVerifiedMacusaniOpeningCards as add } from "../scrapers/merge.mjs";

test("Macusani: first two afternoons use their own cartels; Friday hour has a separate dated source", () => {
  const saturday = { id: "macusani-2026-12-12-corrida", date: "2026-12-12", location: "Macusani", sourceLocalTime: "13:00" };
  const rows = [saturday];
  assert.equal(add(rows, "2026-12-10"), 2);
  assert.equal(rows[0], saturday);
  assert.deepEqual(rows.slice(1).map(x => [x.sourceLocalDate, x.sourceLocalTime, x.sourceTimeZone, x.cattleCount]),
    [["2026-12-10", "13:00", "America/Lima", 6], ["2026-12-11", "12:00", "America/Lima", 6]]);
  const [thu, fri] = rows.slice(1);
  assert.deepEqual(thu.participants, ["David Galván", "Juan Leal"]);
  assert.doesNotMatch(thu.breeding, /Jandilla|Quispe/);
  assert.equal(fri.breeding, "Sancho Dávila y Apu Saywa");
  assert.equal(fri.time, "18:00");
  assert.match(fri.fieldSources.localTime, /jesus-enrique-colombo-toreara-este/);
  assert.notEqual(fri.fieldSources.localTime, fri.fieldSources.date);
  assert.equal(thu.fieldSources.localTime, thu.fieldSources.date);
  assert.equal(new Intl.DateTimeFormat("en-GB", {hour:"2-digit", minute:"2-digit", timeZone:"Asia/Dubai"}).format(new Date("2026-12-11T12:00:00-05:00")), "21:00");
  assert.equal(add(rows, "2026-12-10"), 0);
});

test("Macusani: don't revive an explicit cancellation or add an already-past date", () => {
  const cancelled = { date: "2026-12-11", location: "Allinccapac", status: "cancelled" };
  const rows = [cancelled];
  assert.equal(add(rows, "2026-12-11"), 0);
  assert.deepEqual(rows, [cancelled]);
});
