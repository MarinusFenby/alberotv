import test from "node:test";
import assert from "node:assert/strict";
import { omitKnownCollectiveFromMexicoAgenda as omit } from "../scrapers/mexico-agenda-participant-roles.mjs";
const group = "Forcados Amadores de México";
const carta = {
  id: "altoromexico-d3afb93b83a013", location: "Villa Juárez (Aguascalientes) México",
  date: "2026-12-21", sourceLocalDate: "2026-12-20", sourceLocalTime: "16:00", country: "México",
  sourceTimeZone: "America/Mexico_City", type: "Corrida de toros", contentType: "festejo", breeding: "Cabrera",
  participants: ["Emiliano Gamero", "Francisco Martínez", "José María Cuéllar", group]
};
test("keeps Villa Juárez names, parameters and order without listing the collective as a torero", () => {
  const rows = [structuredClone(carta)];
  assert.equal(omit(rows, new Date("2026-12-21T03:00:00Z")), 1);
  assert.deepEqual(rows[0], {...carta,participants:carta.participants.slice(0,3)});
  assert.ok(!Object.hasOwn(rows[0], "collectiveParticipants"));
  assert.equal(omit(rows, new Date("2026-12-21T03:00:00Z")), 0);
});

test("uses plaza date; ignores historical cards, TV, non-Mexico cards and near matches", () => {
  const rows = [
    carta, {...carta, sourceLocalDate: "2026-12-22", contentType: "programa"},
    {...carta, sourceLocalDate: "2026-12-22", country: "España"},
    {...carta, sourceLocalDate: "2026-12-22", participants: ["Forcados Amadores de México invitado"]},
    {...carta, sourceLocalDate: "2026-12-22", participants: ["Forcados Amadores de Puebla"]},
    {...carta, sourceLocalDate: "2026-12-22", participants: [group]},
    {...carta, sourceLocalDate: "2026-12-22", sourceTimeZone: "unknown"},
  ];
  const before = structuredClone(rows);
  assert.equal(omit(rows, new Date("2026-12-21T07:00:00Z")), 0);
  assert.deepEqual(rows,before);
});
