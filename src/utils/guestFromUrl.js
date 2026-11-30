import { GUEST_LIST } from '../config/invitationConfig';

function normalizeSlug(raw) {
  return decodeURIComponent(raw)
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '');
}

function parsePasses(value) {
  if (!value) return null;
  const num = Number.parseInt(value, 10);
  if (Number.isNaN(num) || num <= 0 || num > 20) return null;
  return num;
}

/**
 * Resuelve la personalización del invitado a partir de la URL actual.
 * Soporta:
 *  1. Slug en el pathname: /familia-araya
 *  2. Parámetro id en query: ?id=familia-araya
 *  3. Parámetros directos en query: ?invitado=Ana%20Sofía&pases=2&mensaje=...
 *     (también acepta ?para=, ?nombre=, ?guest=, ?passes=)
 */
export function getGuestFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const pathSlug = normalizeSlug(window.location.pathname);

  const idParam = params.get('id') || params.get('codigo') || '';
  const querySlug = idParam ? normalizeSlug(idParam) : '';

  const rawName =
    params.get('invitado') ||
    params.get('para') ||
    params.get('nombre') ||
    params.get('guest') ||
    '';

  const rawPasses = params.get('pases') || params.get('passes') || params.get('cupos');
  const rawMessage = params.get('mensaje') || params.get('message') || '';

  // 1. Buscar primero en GUEST_LIST (por query ?id=, por pathname, o por ?invitado=slug)
  const slugCandidate = querySlug || (rawName ? normalizeSlug(rawName) : '') || pathSlug;
  const listedGuest = slugCandidate && GUEST_LIST[slugCandidate] ? GUEST_LIST[slugCandidate] : null;

  if (listedGuest) {
    return {
      name: listedGuest.name,
      passes: parsePasses(rawPasses) ?? listedGuest.passes ?? null,
      message: rawMessage.trim() || listedGuest.message || '',
      isPersonalized: true,
    };
  }

  // 2. Si viene nombre directo en query params (?invitado=Familia+Gómez&pases=3)
  if (rawName.trim()) {
    return {
      name: rawName.trim(),
      passes: parsePasses(rawPasses),
      message: rawMessage.trim(),
      isPersonalized: true,
    };
  }

  // 3. Si viene un slug amigable en el pathname (ej. /familia-gomez) que no está en GUEST_LIST
  if (pathSlug && !pathSlug.includes('.') && pathSlug !== 'index.html') {
    const formattedName = pathSlug
      .split(/[-_]+/)
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

    if (formattedName) {
      return {
        name: formattedName,
        passes: parsePasses(rawPasses),
        message: rawMessage.trim(),
        isPersonalized: true,
      };
    }
  }

  return {
    name: '',
    passes: parsePasses(rawPasses),
    message: rawMessage.trim(),
    isPersonalized: false,
  };
}
