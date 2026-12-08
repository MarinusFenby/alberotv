const ids = new Set(["mundotoro-bef7bb5dc3e472", "altoromexico-7c4ea8de176260"]);
const date = "2026-12-12";
const before = ["Hilda Tenorio", "Miriam Cabas"];
const after = ["David Luna", ...before];
const source = "https://imagenzac.com.mx/desde-el-tendido/festejos-guadalupanos-2026";
const same = (values, expected) => Array.isArray(values) &&
  values.length === expected.length && expected.every((value, i) => value === values[i]);

// The ganadería confirms the opening turn; the total headcount is not confirmed.
export function applyVerifiedValparaisoCartel(events) {
  const matches = events.flatMap((row, i) => ids.has(row?.id) ? [i] : []);
  if (!matches.length) return "absent";
  if (matches.length !== 1) return "needs_review";
  const [i] = matches;
  const row = events[i];
  if (row.date !== date || row.sourceLocalDate !== date || row.sourceLocalTime !== "16:30" ||
      row.sourceTimeZone !== "America/Mexico_City" || row.location !== "Valparaíso (Zacatecas) México" ||
      row.contentType !== "festejo" || row.type !== "Festejo mixto" || row.breeding !== "Progreso San Mateo") {
    return "needs_review";
  }
  if (same(row.participants, after)) return "unchanged";
  if (!same(row.participants, before)) return "needs_review";
  events[i] = { ...row, participants: [...after], fieldSources: { ...row.fieldSources, participants: source } };
  return "applied";
}
