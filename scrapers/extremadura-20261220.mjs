// Pase autonómico fechado; ni recurrencia ni horas copiadas a la señal SAT.
const id = "canal-extremadura-b00b0798c9e392";
const date = "2026-12-20";
const grid = "https://www.movistarplus.es/programacion-tv/extre/2026-12-20";
const pdf = /^https?:\/\/www\.canalextremadura\.es\/sites\/default\/files\/file\/Programaci%C3%B3n%20Canal%20Extremadura%20TV%20del%2014%20al%2020%20de%20diciembre%20de%202026\.pdf$/i;
const title = row => /^(?:extremadura )?tierra de toros$/i.test(row.title || row.name || "");
const domestic = row => row.channel === "Canal Extremadura" && title(row) && row.date === date;
const exact = row => row.id === id && domestic(row) && pdf.test(row.sourceUrl || "");
const verified = row => exact(row) && row.status === "confirmed" && row.contentType === "programa" &&
  row.time === "12:55" && row.sourceLocalDate === date && row.sourceLocalTime === "12:55" &&
  row.sourceTimeZone === "Europe/Madrid" && row.sourceLocalEndDate === date && row.sourceLocalEndTime === "13:57" &&
  row.durationMinutes === 62 && row.fieldSources?.localTime === grid && row.fieldSources?.endTime === grid;

export function setVerifiedExtremaduraDec20(events, todayKey) {
  if (!todayKey || todayKey > date) return 0;
  const matches = events.filter(row => row.id === id || domestic(row));
  if (matches.length !== 1) return 0;
  const [row] = matches;
  if (!exact(row) || verified(row) || row.status !== "confirmed" || row.contentType !== "programa" ||
      !["12:55", "13:00"].includes(row.time) ||
      (row.sourceLocalTime && row.sourceLocalTime !== row.time) ||
      (row.sourceLocalDate && row.sourceLocalDate !== date) ||
      (row.sourceTimeZone && row.sourceTimeZone !== "Europe/Madrid") ||
      (row.sourceLocalEndDate && row.sourceLocalEndDate !== date) ||
      (row.sourceLocalEndTime && row.sourceLocalEndTime !== "13:57") ||
      (row.durationMinutes != null && row.durationMinutes !== 62)) return 0;
  events[events.indexOf(row)] = {
    ...row, time: "12:55", sourceLocalDate: date, sourceLocalTime: "12:55",
    sourceTimeZone: "Europe/Madrid", sourceLocalEndDate: date, sourceLocalEndTime: "13:57",
    durationMinutes: 62, fieldSources: { ...row.fieldSources, localTime: grid, endTime: grid }
  };
  return 1;
}

export function shouldSkipExtremaduraDec20Raw(raw, history, todayKey) {
  if (!todayKey || todayKey <= date || raw.source !== "Canal Extremadura" ||
      !exact(raw) || raw.time !== "13:00" || (raw.sourceLocalTime && raw.sourceLocalTime !== "13:00") ||
      raw.sourceLocalEndTime || raw.durationMinutes != null) return false;
  const kept = history.filter(row => row.id === id);
  return kept.length === 1 && verified(kept[0]);
}
