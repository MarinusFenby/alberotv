const id = "altoromexico-df34c1cca30041";
const day = "2026-12-25";
const oldPlace = "San Juan del Río (Durango) México";
const place = "San Juan del Río (Querétaro) México";
const poster = "https://i0.wp.com/desolysombra.com/wp-content/uploads/2026/12/img_9761.jpg";
const presentation = "https://www.xn--tupeatv-7za.com/2026/12/presentan-el-cartel-de-la-tradicional.html";
const participants = ["Antonio Ferrera", "Octavio García El Payo", "Diego Silveti", "Olga Casado"];

// El cartel de Redondeles indica 16:30; el pie de la noticia que lo
// reproduce dice 16:00. Se respeta el cartel y no se cambia un posible
// anuncio posterior ni se clasifica a los ocho ejemplares como toros.
export function projectVerifiedSanJuanNavidad(events, todayKey) {
  if (todayKey > day) return false;
  const matches = events.filter(row => row.id === id || (row.date === day &&
    [oldPlace, place].includes(row.location) &&
    row.participants?.length === 4 &&
    participants.every(name => row.participants.includes(name))));
  if (matches.length !== 1) return false;
  const [row] = matches;
  if (row.id !== id || row.date !== day || row.sourceLocalDate !== day ||
      row.location !== oldPlace || row.name !== oldPlace ||
      row.contentType !== "festejo" || row.type !== "Festejo mixto" || row.status !== "confirmed" ||
      row.country !== "México" || row.sourceLocalTime !== "16:00" || row.time != null ||
      row.sourceTimeZone !== "America/Monterrey" || row.cattleCount !== 8 ||
      row.breeding !== "Marrón, Campo Hermoso" || row.participants?.length !== 4 ||
      !participants.every((name, i) => row.participants[i] === name)) return false;
  events[events.indexOf(row)] = {
    ...row, location: place, name: place, plaza: "Plaza de Toros Centro Expositor – Recinto Ferial",
    sourceLocalTime: "16:30", sourceTimeZone: "America/Mexico_City",
    sourceDescription: "Corrida navideña (mixta): 6 toros de Campo Hermoso y 2 novillos de Marrón.",
    fieldSources: { ...row.fieldSources, location: presentation, plaza: presentation,
      localTime: poster, sourceDescription: presentation }
  };
  return true;
}
