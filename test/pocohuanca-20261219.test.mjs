import test from "node:test";
import assert from "node:assert/strict";
import { projectVerifiedPocohuanca as add } from "../scrapers/merge.mjs";

test("Pocohuanca conserva el cartel y no inventa reparto, televisión o plaza", () => {
  const rows = [];
  assert.equal(add(rows, "2026-12-16"), 1);
  const [r] = rows;
  assert.deepEqual([r.date, r.time, r.sourceLocalDate, r.sourceLocalTime, r.sourceTimeZone],
    ["2026-12-19", "20:00", "2026-12-19", "14:00", "America/Lima"]);
  assert.deepEqual([r.type, r.breeding, r.cattleCount], ["Corrida de toros", "Checayani y Campo Sucre", 6]);
  assert.deepEqual(r.participants, ["Pepe Moral", "Paco Lama de Góngora", "Julio Alguiar"]);
  assert.equal(r.televisionUnconfirmed, true);
  assert.equal(r.televised, false);
  assert.equal(r.plaza, undefined);
  assert.equal(r.image, null);
  assert.equal(r.sourceDetails.length, 2);
});

test("No duplica ni reactiva un festejo de la misma fecha y localidad", () => {
  const existing = { id: "otro-id", name: "POCÓHUANCA, Aymaraes", sourceLocalDate: "2026-12-19", status: "postponed" };
  assert.equal(add([existing], "2026-12-16"), 0);
  const other = { id: "otro-día", location: "Pocohuanca (Apurímac)", date: "2026-12-20" };
  const rows = [other];
  assert.equal(add(rows, "2026-12-16"), 1);
  assert.equal(add(rows, "2026-12-16"), 0);
  assert.deepEqual(rows[0], other);
  assert.equal(add([], "2026-12-20"), 0);
});
