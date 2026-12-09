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
    confirmationHero: "/assets/rey leon confirmacion2.jpg",
  },
  rsvp: {
    deadlineDisplay: "29 de diciembre del 2026",
    // Número de WhatsApp de Katherine (con código de país sin +, espacios ni guiones).
    whatsappNumber: "50670396254",
    // Opcional: URL de webhook (Google Apps Script, Formspree, etc.) para guardar confirmaciones automáticamente.
    webhookUrl: "",
  },
  giftRegistries: [
    {
      id: "siman",
      title: "Lista de SIMAN",
      badge: "Mesa de regalos",
      codeLabel: "Código del evento (tienda física):",
      code: "50010016",
      codeNote:
        "Solo necesario al comprar en tienda física; en línea no se requiere.",
      url: "https://simangiftregistry.web.app/table/50010016",
      buttonLabel: "Ver lista en SIMAN",
      locationsUrl: "https://cr.siman.com/sucursales",
      locationsLabel: "Ver sucursales",
      icon: "gift",
    },
    {
      id: "bebe-mundo",
      title: "Lista de Bebé Mundo",
      badge: "Mesa de regalos",
      codeLabel: "Código de lista (tienda física):",
      code: "kaze52",
      codeNote:
        "Solo necesario al comprar en tienda física; en línea no se requiere.",
      url: "https://www.bebemundo.co.cr/giftlist/details/kaze52",
      buttonLabel: "Ver lista en Bebé Mundo",
      locationsUrl: "https://www.bebemundo.co.cr/locales",
      locationsLabel: "Ver sucursales",
      icon: "store",
    },
  ],
};

/**
 * Lista opcional de invitados por código/slug para URLs cortas.
 * Ejemplos de uso:
 *   - /familia-araya
 *   - /?id=familia-araya
 *   - /?invitado=Camila%20Rodr%C3%ADguez&pases=2
 */
export const GUEST_LIST = {
  "familia-ruiz-martinez": {
    name: "Familia Ruiz Martinez",
    passes: 2,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "familia-gonzalez-ruiz": {
    name: "Familia Gonzalez Ruiz",
    passes: 4,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "eduardo-ruiz": {
    name: "Eduardo Ruiz",
    passes: 1,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "familia-ruiz-romero": {
    name: "Familia Ruiz Romero",
    passes: 3,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "valeria-obando": {
    name: "Valeria Obando",
    passes: 2,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "familia-nurinda": {
    name: "Familia Ñurinda",
    passes: 3,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "familia-mayorquin": {
    name: "Familia Mayorquin",
    passes: 2,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "familia-lopez-martinez": {
    name: "Familia Lopez Martinez",
    passes: 2,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "familia-araya-araya": {
    name: "Familia Araya Araya",
    passes: 5,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "familia-chavez-araya": {
    name: "Familia Chavez Araya",
    passes: 2,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "familia-hernandez-chavez": {
    name: "Familia Hernandez Chavez",
    passes: 2,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "familia-amador-chavez": {
    name: "Familia Amador Chavez",
    passes: 2,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "familia-vallejos-araya": {
    name: "Familia Vallejos Araya",
    passes: 3,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "familia-araya-alvarez": {
    name: "Familia Araya Alvarez",
    passes: 4,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "familia-cervantes-carrillo": {
    name: "Familia Cervantes Carrillo",
    passes: 4,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "abuelo-gerardo": {
    name: "Abuelo Gerardo",
    passes: 1,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "luis-davila": {
    name: "Luis Dávila",
    passes: 1,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "xinia-moya": {
    name: "Xinia Moya",
    passes: 1,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "rosy-lopez": {
    name: "Rosy Lopez",
    passes: 1,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  sara: {
    name: "Sara",
    passes: 1,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  lupe: {
    name: "Lupe",
    passes: 1,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "jose-daniel-fonseca": {
    name: "Jose Daniel Fonseca",
    passes: 1,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "edwin-castro": {
    name: "Edwin Castro",
    passes: 1,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "gilberth-soto": {
    name: "Gilberth Soto",
    passes: 2,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "andy-rodriguez": {
    name: "Andy Rodriguez",
    passes: 1,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "carlos-parra": {
    name: "Carlos Parra",
    passes: 1,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "familia-saenz-quiros": {
    name: "Familia Saenz Quirós",
    passes: 2,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "ronald-jimenez": {
    name: "Ronald Jimenez",
    passes: 2,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "antonio-benavides": {
    name: "Antonio Benavides",
    passes: 1,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "maripaz-tenorio": {
    name: "Maripaz Tenorio",
    passes: 2,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "bryan-cerdas": {
    name: "Bryan Cerdas",
    passes: 2,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "kerlin-carranza": {
    name: "Kerlin Carranza",
    passes: 1,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "fulvio-villalobos": {
    name: "Fulvio Villalobos",
    passes: 2,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "thamara-alvarado": {
    name: "Thamara Alvarado",
    passes: 2,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "cesar-segura": {
    name: "César Segura",
    passes: 3,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "marco-ruiz": {
    name: "Marco Ruiz",
    passes: 3,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "eduardo-ramirez": {
    name: "Eduardo Ramirez",
    passes: 1,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "carlos-salazar": {
    name: "Carlos Salazar",
    passes: 1,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "carlos-lopez": {
    name: "Carlos López",
    passes: 1,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "don-mario-guerra": {
    name: "Don Mario Guerra",
    passes: 1,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "moises-perez": {
    name: "Moises Perez",
    passes: 1,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
  "pablo-cordero": {
    name: "Pablo Cordero",
    passes: 3,
    message:
      "Será una alegría enorme celebrar juntos la llegada de nuestro pequeño rey.",
  },
};
