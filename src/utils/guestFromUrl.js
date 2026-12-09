import { GUEST_LIST } from '../config/invitationConfig';

const CONFIRMATION_ROUTE_SEGMENTS = new Set(['confirmar', 'confirmacion', 'rsvp']);

function normalizeSlug(raw) {
  return decodeURIComponent(raw)
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '');
}

/**
 * Determina si la URL actual corresponde a la página de confirmación.
 * Soporta /confirmar, /confirmar/<slug>, /confirmacion, /confirmacion/<slug>, /rsvp o ?vista=confirmar.
 */
export function isConfirmationRoute(
  pathname = window.location.pathname,
  search = window.location.search
) {
  const params = new URLSearchParams(search);
  const view = (params.get('vista') || params.get('page') || '').trim().toLowerCase();
  if (CONFIRMATION_ROUTE_SEGMENTS.has(view)) {
    return true;
  }

  const normalized = normalizeSlug(pathname);
  if (!normalized) return false;

  const [firstSegment] = normalized.split('/');
  return CONFIRMATION_ROUTE_SEGMENTS.has(firstSegment);
}

/**
 * Extrae únicamente el slug del invitado a partir del pathname, ignorando prefijos de ruta como /confirmar.
 */
function extractGuestPathSlug(pathname) {
  const normalized = normalizeSlug(pathname);
  if (!normalized) return '';

  const segments = normalized.split('/').filter(Boolean);
  if (segments.length === 0) return '';

  if (CONFIRMATION_ROUTE_SEGMENTS.has(segments[0])) {
    return segments.slice(1).join('/');
  }

  return segments.join('/');
}

/**
 * Construye la URL para navegar entre la invitación y la confirmación preservando el invitado actual.
 */
export function buildPageUrl(targetPage, pathname = window.location.pathname, search = window.location.search) {
  const guestSlug = extractGuestPathSlug(pathname);
  const params = new URLSearchParams(search);
  params.delete('vista');
  params.delete('page');

  const query = params.toString();
  const suffix = query ? `?${query}` : '';

  if (targetPage === 'confirm') {
    const base = guestSlug ? `/confirmar/${encodeURIComponent(guestSlug)}` : '/confirmar';
    return `${base}${suffix}`;
  }

  const base = guestSlug ? `/${encodeURIComponent(guestSlug)}` : '/';
  return `${base}${suffix}`;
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
export function getGuestFromUrl(
  pathname = window.location.pathname,
  search = window.location.search
) {
  const params = new URLSearchParams(search);
  const pathSlug = extractGuestPathSlug(pathname);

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
