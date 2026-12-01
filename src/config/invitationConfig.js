export const INVITATION_CONFIG = {
  babyName: 'Mateo',
  parentsName: 'Sofía & Daniel',
  eventDateISO: '2026-12-19T15:00:00',
  eventDurationHours: 4,
  eventDateDisplay: 'Sábado 19 de Diciembre',
  eventYearDisplay: '2026',
  eventTimeDisplay: '3:00 PM',
  venueName: 'Jardín La Sabana · Salón Acacia',
  venueAddress: 'Av. del Bosque 450, Col. Las Palmas',
  mapsUrl: 'https://maps.google.com/?q=Jardin+La+Sabana',
  videoSrc: '/assets/El Rey Leon Full HD _Hakuna Matata_.mp4',
  videoStartSeconds: 85,
  images: {
    hero: '/assets/rey-leon-transparent.png',
    presentation: '/assets/presentacion-leon-transparent.png',
    hakunaMatata: '/assets/timon-pumba-transparent.png',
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
  'familia-araya': {
    name: 'Familia Araya',
    passes: 4,
    message: 'Nos llena de ilusión compartir este día tan especial con ustedes.',
  },
  'camila-rodriguez': {
    name: 'Camila Rodríguez',
    passes: 2,
    message: 'Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.',
  },
};
