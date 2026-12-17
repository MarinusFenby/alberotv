import test from "node:test";
import assert from "node:assert/strict";
import { restoreVerifiedChristmasCounts as restore } from "../scrapers/christmas-mx-verified-counts.mjs";
const date = "2026-12-25";
const base = { date, sourceLocalDate: date, sourceTimeZone: "America/Mexico_City", type: "Corrida de toros", contentType: "festejo", status: "confirmed", fieldSources: { localTime: "original" } };
const ap = { ...base, id: "mundotoro-6192c873f72a72", location: "Apizaco (Tlaxcala) México", sourceLocalTime: "17:00", breeding: "La Estancia", participants: ["Uriel Moreno El Zapata", "Daniel Luque", "Diego San Román"] };
const xi = { ...base, id: "mundotoro-2c8cc7f4d649c3", location: "Xitejé de Zapata (Hidalgo) México", sourceLocalTime: "15:30", breeding: "Xajay", participants: ["Alejandro Lima «El Mojito»", "José Mauricio"] };
test("restores only counts and count attribution in both input orders and ID families", () => {
  for (const originals of [[ap, xi], [{...xi,id:"altoromexico-4f52729c0cac85"}, {...ap,id:"altoromexico-78ec1593217552"}]]) {
    const rows = originals.slice();
    assert.equal(restore(rows, date), 2);
    rows.forEach(({cattleCount, fieldSources, ...rest}, i) => {
      const {fieldSources: previous, ...original} = originals[i];
      assert.deepEqual(rest, original);
      assert.equal(cattleCount, original.breeding === "Xajay" ? 4 : 6);
      assert.equal(fieldSources.localTime, previous.localTime);
      assert.match(fieldSources.cattleCount, /^https:/);
    });
    assert.equal(restore(rows, date), 0);
  }
});
test("rejects duplicate matching cards, changed cartels, explicit counts and unrelated conflicts", () => {
  for (const rows of [
    [ap, {...ap,id:"other"}], [{...ap,participants: ap.participants.slice(1)}],
    [{...ap,cattleCount: 8}], [{...xi,breeding:"other"}], [{...xi,sourceLocalTime:"17:00"}],
    [{...xi,sourceLocalDate:"2026-12-20"}], [{...ap,status:"cancelled"}],
    [{...ap,id:"mundotoro-0117779961c7b6",sourceLocalDate:"2026-12-31",location:"San Miguel de Allende (Guanajuato) México"}]
  ]) {
    const before = structuredClone(rows);
    assert.equal(restore(rows, date), 0);
    assert.deepEqual(rows, before);
  }
  assert.equal(restore([ap, xi], "2026-12-26"), 0);
});
