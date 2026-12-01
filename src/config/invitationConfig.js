export const INVITATION_CONFIG = {
  babyName: "Santiago",
  parentsName: "Katherine & Daniel",
  eventDateISO: "2027-01-16T11:00:00",
  eventDurationHours: 4,
  eventDateDisplay: "Sábado 16 de Enero",
  eventYearDisplay: "2027",
  eventTimeDisplay: "11:00 AM",
  venueName: "Casa Toyopán",
  venueAddress: "Santa Elena · San Isidro · Heredia",
  mapsUrl: "https://maps.app.goo.gl/8LUCAaUAZg4Go2JR6",
  envelopeAudioSrc: "/assets/Ciclo sin fin.mpeg",
  videoSrc: "/assets/El Rey Leon Full HD _Hakuna Matata_.mp4",
  videoStartSeconds: 0,
  videoSkipFromSeconds: 32,
  videoSkipToSeconds: 85,
  images: {
    hero: "/assets/rey-leon-transparent.png",
    presentation: "/assets/presentacion-leon-transparent.png",
    hakunaMatata: "/assets/timon-pumba-transparent.png",
  },
};

/**
 * Lista opcional de invitados por código/slug para URLs cortas.
 * Ejemplos de uso:
 *   - /familia-araya
 *   - /?id=familia-araya
 *   - /?invitado=Camila%20Rodr%C3%ADguez&pases=2
 */
export const GUEST_LIST = {
  "familia-araya": {
    name: "Familia Araya",
    passes: 4,
    message:
      "Nos llena de ilusión compartir este día tan especial con ustedes.",
  },
  "camila-rodriguez": {
    name: "Camila Rodríguez",
    passes: 2,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
};
