// The cartel may name this collective, but it is not an individual torero.
const normalize = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "")
  .trim().toLowerCase().replace(/\s+/g, " ");
const collective = "forcados amadores de mexico";
export function omitKnownCollectiveFromMexicoAgenda(events, now = new Date()) {
  if (!(now instanceof Date) || !Number.isFinite(now.getTime())) return 0;
  const daysByZone = new Map();
  let changed = 0;
  for (let i = 0; i < events.length; i++) {
    const row = events[i];
    const date = row.sourceLocalDate || row.date;
    if (row.contentType !== "festejo" || normalize(row.country) !== "mexico" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date ?? "") || !row.sourceTimeZone ||
        !Array.isArray(row.participants) || !row.participants.some(value =>
          typeof value === "string" && normalize(value) === collective)) continue;
    if (!daysByZone.has(row.sourceTimeZone)) {
      try {
        daysByZone.set(row.sourceTimeZone, new Intl.DateTimeFormat("en-CA", {
          timeZone: row.sourceTimeZone, year: "numeric", month: "2-digit", day: "2-digit"
        }).format(now));
      } catch {
        daysByZone.set(row.sourceTimeZone, null);
      }
    }
    const today = daysByZone.get(row.sourceTimeZone);
    if (!today || date < today) continue;
    const participants = row.participants.filter(value =>
      typeof value !== "string" || normalize(value) !== collective);
    if (!participants.some(value => typeof value === "string" && value.trim())) continue;
    events[i] = {...row, participants};
    changed++;
  }
  return changed;
}
