const time24 = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
// Applied after deduplication, only to entries backed by the reviewed date table.
export function applyVerifiedTvProjection(events, verified) {
  const lookup = new Map(verified.map(row=>[row.id,row]));
  for (let i=0;i<events.length;i++) {
    const row=events[i], official=lookup.get(row.id);
    if (!official || row.contentType!=="programa" || row.title!==official.title ||
        row.channel!==official.channel || row.date!==official.date || row.time!==official.time ||
        row.sourceLocalDate!==official.date || row.sourceLocalTime!==official.time ||
        row.sourceTimeZone!=="Europe/Madrid" || row.sourceUrl!==official.sourceUrl ||
        row.televised!==true || official.status!=="confirmed") continue;
    const validEnd=official.sourceLocalEndDate===official.date && time24.test(official.sourceLocalEndTime) &&
      official.sourceLocalEndTime>official.time;
    events[i]={...row, status:"confirmed", confidence:Math.max(94,row.confidence??0),
      ...(validEnd ? { sourceLocalEndDate:official.date, sourceLocalEndTime:official.sourceLocalEndTime } : {}) };
  }
}
