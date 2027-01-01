const sourceName = "La Voz del Toro";
const cards = [
  {
    slug: "velille", date: "2027-01-01", hour: "14:00",
    location: "Velille (Chumbivilcas, Cusco) Perú", plaza: "Plaza de Toros Zenón Montes Montes",
    title: "Corrida de toros de Velille",
    participants: ["Lama de Góngora", "Julio César Baca «Junkal»", "Anderson Baca «Paquirrito»"],
    breeding: ["Santa Cruz de Costuro", "Guillermo Manrique", "Cóndorsenja", "Kajanuya", "Divina Trinidad", "Victorino Romero"],
    description: "Cartel anunciado con alternativa de Anderson Baca «Paquirrito».",
    article: "https://lavozdeltoro.es/noticias/lama-de-gongora-abrira-2027-toreando-en-peru",
    poster: "https://vincelombardi6.wordpress.com/wp-content/uploads/2026/12/fb_img_1797630833689-1.jpg?w=609"
  },
  {
    slug: "patapampa", date: "2027-01-29", hour: "12:00",
    location: "Patapampa (Chumbivilcas, Cusco) Perú",
    title: "Corrida de toros en honor al Señor Justo Juez",
    participants: ["Damián Castaño", "Julio César Baca «Junkal»", "Miguel Andrades"],
    breeding: ["Cuba Romero", "Viña Morada", "Bedregal", "Fause", "Kajanuya"],
    cattleCount: 6,
    description: "Seis toros anunciados: dos de Cuba Romero y uno de cada una de las otras cuatro ganaderías.",
    article: "https://lavozdeltoro.es/noticias/doble-presencia-espanola-en-la-corrida-de-patapampa",
    poster: "https://img.lavozdeltoro.es/1797759855421-binq0dn.webp"
  },
  {
    slug: "atiquipa", date: "2027-01-01", hour: "15:00",
    location: "Atiquipa (Caravelí, Arequipa) Perú",
    title: "Corrida mano a mano de Atiquipa",
    participants: ["Gustavo Zúñiga", "Kuntur Alfaro"],
    breeding: ["El Salar", "Hermanos Navarrete", "Comunidad Campesina de Atiquipa"],
    cattleCount: 4,
    description: "Cuatro toros de casta anunciados, sin reparto por ganadería en el cartel.",
    publisher: "Perú Taurino",
    article: "https://perutaurino.blogspot.com/2026/12/corrida-mano-mano-en-atiquipa-arequipa.html",
    poster: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjxLrc_dVmKXEP_CPFvQuBmoDma-ptWVgXhCt5g-0einVxhvaDM07fpxLHNpj5tz2kRdiHUqkXc6_nqdZB5vhrhoRlV1vzekVrxhC5fGceGr-9leMtneDppFORHTYi8NflOUZZ7aCwF_5LBHctWW3YBzfBCNKrMFa7rIe84pqqAZ6EQcveqZZ6cOlBLtTMy/s1600/Atiquipa1ene.jpg"
  },
  {
    slug: "san-anton", date: "2027-01-19", hour: "14:00",
    location: "San Antón (Azángaro, Puno) Perú", title: "Corrida de toros de San Antón",
    participants: ["Fabio Castañeda", "Luis López", "David Martínez"],
    breeding: ["Huallani Grande", "San Santiago"],
    description: "Primera corrida de la feria de San Antonio Abad.",
    article: "https://lavozdeltoro.es/noticias/lama-de-gongora-presencia-espanola-en-san-anton-2027",
    poster: "https://img.lavozdeltoro.es/1798446296594-jmalyeq.webp"
  },
  {
    slug: "san-anton", date: "2027-01-20", hour: null,
    location: "San Antón (Azángaro, Puno) Perú", title: "Corrida de toros de San Antón",
    participants: ["Lama de Góngora", "Jesús Enrique Colombo", "Óscar Quiñónez"],
    breeding: ["Checayani", "Santa Isidora", "Apu Saywa", "Perlas de San Pedro"],
    cattleCount: 6,
    description: "Seis toros anunciados, sin reparto por ganadería. Hora pendiente de confirmar.",
    article: "https://lavozdeltoro.es/noticias/lama-de-gongora-presencia-espanola-en-san-anton-2027",
    poster: "https://img.lavozdeltoro.es/1798446296775-atohchz.webp"
  }
];
const key = (s) => String(s ?? "").normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export function projectVerifiedPeruJanuary2027(events, todayKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(todayKey ?? "")) return 0;
  let added = 0;
  for (const card of cards) {
    const {slug, date, hour, location, title, plaza, participants, breeding, cattleCount, description, article, poster} = card;
    const id = `${slug}-${date}-corrida`;
    if (date < todayKey || events.some((row) => {
      if (row.id === id) return true;
      if (row.contentType === "programa" || (row.sourceLocalDate || row.date) !== date) return false;
      if (row.country && !["peru", "pe"].includes(key(row.country))) return false;
      const place = key([row.location, row.city, row.plaza, row.venue, row.name, row.title].join(" "));
      if (slug === "patapampa" && /\b(?:aymaraes|apurimac)\b/.test(place)) return false;
      if (slug === "san-anton") return /\bsan anton\b/.test(place) && !/\b(?:cusco|arequipa|lima|cajamarca|apurimac)\b/.test(place);
      return place.split(" ").includes(slug) || (slug === "velille" && /\bzenon montes montes\b/.test(place));
    })) continue;
    events.push({
      id, date, time: null, name: title, title, location, ...(plaza ? {plaza} : {}),
      country: "Perú", type: "Corrida de toros", contentType: "festejo",
      channel: "Sin TV", televised: false, televisionUnconfirmed: true, deferred: false,
      participants: [...participants], breeding: breeding.join(", "),
      ...(cattleCount ? {cattleCount} : {}), sourceDescription: description, image: null,
      sourceLocalDate: date, sourceLocalTime: hour, sourceTimeZone: "America/Lima",
      sourceUrl: article, eventUrl: article, confidence: 95, status: "confirmed",
      sources: [card.publisher ?? sourceName], sourceDetails: [{name: card.publisher ?? sourceName, sourceUrl: article, confidence: 95, fetchedAt: null}],
      fieldSources: {date: poster, ...(hour ? {localTime: poster} : {}), location: poster, type: poster,
        participants: poster, breeding: poster, ...(plaza ? {plaza: poster} : {}),
        ...(cattleCount ? {cattleCount: poster} : {})}
    });
    added++;
  }
  return added;
}
