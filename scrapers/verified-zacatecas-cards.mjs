// Editorial corrections to two individually verified cards, after deduplication.
// Do not modify the source IDs: results and previews may already refer to them.
const localZone = "America/Mexico_City";
const same = (a, b) => Array.isArray(a) && a.length === b.length && b.every((v, i) => a[i] === v);
const cards = [
  {
    ids: ["altoromexico-75cf90862035d9"],
    date: "2026-12-25", location: "Jalpa (Zacatecas) México", breeding: "Monte Caldera",
    types: ["Corrida de toros", "Festejo mixto"], type: "Festejo mixto", count: 6,
    participants: ["Emiliano Gamero", "Leo Valadez", "Miriam Cabas"],
    from: ["Emiliano Gamero", "Leo Valadez", "Miriam Cabas", "Forcados Amadores de México"],
    evidence: "https://angelestaurinos.org/miriam-cabas-toreara-en-jalpa-zacatecas/",
  },
  {
    ids: ["mundotoro-bef7bb5dc3e472", "altoromexico-7c4ea8de176260"],
    date: "2026-12-12", location: "Valparaíso (Zacatecas) México", breeding: "Progreso San Mateo",
    types: ["Festejo mixto"], type: "Festejo mixto",
    participants: ["David Luna", "Hilda Tenorio", "Miriam Cabas"], from: ["Hilda Tenorio", "Miriam Cabas"],
    // The poster announces four; it does not resolve whether the opening animal is included.
    evidence: "https://imagenzac.com.mx/desde-el-tendido/festejos-guadalupanos-2",
  },
];
export function applyVerifiedZacatecasCards(events) {
  const reports = [];
  for (const card of cards) {
    const found = events.flatMap((e, i) => card.ids.includes(e?.id) ? [i] : []);
    if (found.length === 0) continue;
    const [i] = found, row = events[i];
    if (found.length !== 1 || row.date !== card.date || row.sourceLocalDate !== card.date ||
        row.sourceLocalTime !== "16:30" || row.sourceTimeZone !== localZone || row.location !== card.location ||
        row.contentType !== "festejo" || row.breeding !== card.breeding || !card.types.includes(row.type) ||
        (card.count != null && row.cattleCount !== card.count) ||
        (!same(row.participants, card.from) && !same(row.participants, card.participants))) {
      reports.push({ id: row.id, status: "needs_review" });
      continue;
    }
    if (row.type === card.type && same(row.participants, card.participants)) continue;
    const changedType = row.type !== card.type;
    events[i] = { ...row, type: card.type, participants: [...card.participants],
      fieldSources: { ...row.fieldSources, participants: card.evidence, ...(changedType ? { type: card.evidence } : {}) } };
    reports.push({ id: row.id, status: "applied" });
  }
  return reports;
}
