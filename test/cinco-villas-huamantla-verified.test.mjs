import test from "node:test";
import assert from "node:assert/strict";
import { removeVerifiedCincoVillasDuplicate as remove, restoreVerifiedHuamantlaCount as restore, preserveVerifiedHuamantlaFormat as preserveFormat } from "../scrapers/cinco-villas-huamantla-verified.mjs";
const today = "2026-12-10";
const core = { date: "2026-12-13", sourceLocalDate: "2026-12-13", sourceTimeZone: "America/Mexico_City",
  country: "México", contentType: "festejo", status: "confirmed", time: null, channel: "Sin TV",
  fieldSources: { localTime: "Al Toro México", type: "Al Toro México" } };
const keep = { ...core, id: "altoromexico-d9df2b0ecb0533", location: "Cinco Villas (Estado de México) México",
  sourceLocalTime: "13:00", type: "Rejones", breeding: "Zacatepec", cattleCount: 6, sources: ["Al Toro México"],
  participants: ["Emiliano Gamero", "Guillermo Hermoso de Mendoza", "Javier Funtanet"] };
const drop = { ...keep, id: "mundotoro-4e99819991eeeb", location: "Santiago Cuautlapán (Cinco Villas) (Estado de México) México",
  type: "Corrida de toros", sourceUrl: "https://www.mundotoro.com/carteles-taurinos", sources: ["Mundotoro"],
  status: "probable", sourceLocalDate: undefined, sourceLocalTime: undefined, cattleCount: undefined };
const huamantla = { ...core, id: "mundotoro-4151a4207d5a78", location: "Huamantla (Tlaxcala) México",
  sourceLocalTime: "16:00", type: "Corrida de toros", breeding: "Gonzalo Iturbe", sources: ["Mundotoro", "Al Toro México"],
  participants: ["Fauro Aloi", "Sebastián Ibelles", "Jesús Sosa"] };
const other = { id: "encierro-huamantla", location: huamantla.location, sourceLocalTime: "09:00" };

test("Cinco Villas: solo retira la ficha probable y no altera los rejones confirmados", () => {
  const events = [keep, drop, other];
  assert.equal(remove(events, today), true);
  assert.deepEqual(events, [keep, other]);
  assert.equal(remove(events, today), false);
  for (const events of [[drop], [{ ...keep, cattleCount: 5 }, drop], [keep, { ...drop, sourceLocalTime: "14:00" }],
    [keep, { ...drop, sources: ["Mundotoro", "Otro"] }], [keep, { ...drop, participants: ["Otro"] }]]) {
    assert.equal(remove(events, today), false);
  }
  assert.equal(remove([keep, drop], "2026-12-14"), false);
});

test("Huamantla: restaura seis para ambos IDs, sin alterar hora, cartel ni el encierro", () => {
  for (const id of ["mundotoro-4151a4207d5a78", "altoromexico-9cef8444fa3e60"]) {
    const row = { ...huamantla, id };
    const events = [row, other];
    assert.equal(restore(events, today), true);
    assert.deepEqual(events, [{ ...row, cattleCount: 6, fieldSources: { ...row.fieldSources, cattleCount:
      "https://www.graphoscctlx.info/post/graphoscc-tlx-noticias-toros-feria-toro-organiza-corrida-guadalupana-en-huamantla" } }, other]);
    assert.equal(restore(events, today), false);
  }
  for (const partial of [{ cattleCount: 4 }, { sourceLocalTime: "09:00" }, { breeding: "Otro" }, { sourceTimeZone: "UTC" }]) {
    assert.equal(restore([{ ...huamantla, ...partial }], today), false);
  }
  assert.equal(restore([huamantla, { ...huamantla, id: "altoromexico-9cef8444fa3e60" }], today), false);
  assert.equal(restore([huamantla], "2026-12-14"), false);
});

test("Huamantla: conserva los seis y corrige solo modalidad y plaza por cualquiera de los dos IDs", () => {
  for (const id of ["mundotoro-4151a4207d5a78", "altoromexico-9cef8444fa3e60"]) {
    const row = { ...huamantla, id };
    const events = [row, other, keep];
    assert.equal(restore(events, today), true);
    const before = structuredClone(events[0]);
    assert.equal(preserveFormat(events, today), true);
    const source = "https://huamantla.gob.mx/pages/news-details.php?nid=2475";
    assert.deepEqual(events, [{ ...before, type: "Festejo mixto", plaza: "Plaza de Toros La Taurina",
      fieldSources: { ...before.fieldSources, type: source, plaza: source } }, other, keep]);
    assert.equal(preserveFormat(events, today), false);
  }
});

test("Huamantla: no toca otros carteles, duplicados, cancelaciones o recintos contradictorios", () => {
  const row = { ...huamantla, cattleCount: 6 };
  for (const change of [{ sourceLocalTime: "09:00" }, { status: "cancelled" }, { plaza: "Otra plaza" },
    { venue: "Otra plaza" }, { cattleCount: 4 }, { id: "otra" }]) {
    const event = { ...row, ...change };
    const events = [event, other];
    assert.equal(preserveFormat(events, today), false);
    assert.deepEqual(events, [event, other]);
  }
  assert.equal(preserveFormat([row, { ...row, id: "altoromexico-9cef8444fa3e60" }], today), false);
  assert.equal(preserveFormat([row], "2026-12-14"), false);
});
