import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { downloadCalendarFile } from '../utils/calendar';
import AnimatedConfirmScene from './AnimatedConfirmScene';

const SILK_EASE = [0.22, 1, 0.36, 1];
const EXTREME_SPRING = { type: 'spring', stiffness: 95, damping: 8, mass: 0.9 };
const BOUNCY_SPRING = { type: 'spring', stiffness: 120, damping: 8 };
const SNAPPY_SPRING = { type: 'spring', stiffness: 280, damping: 10 };

function getStorageKey(guest) {
  const raw = (guest?.name || 'invitado-general')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `baby-shower-rsvp:${raw || 'general'}`;
}

function buildConfirmationMessage(form, config) {
  const lines = [
    `¡Hola ${config.parentsName}!`,
    `Confirmación para el Baby Shower de ${config.babyName}:`,
    '',
  ];

  if (form.fullName && form.fullName.trim()) {
    lines.push(`- Invitado(s): ${form.fullName.trim()}`);
  }

  lines.push(
    `- Asistencia: ${
      form.attendance === 'yes' ? '¡Sí, asistiremos!' : 'No podremos asistir'
    }`
  );

  if (form.attendance === 'yes') {
    if (form.assignedPasses >= 2 && form.fewerPasses) {
      lines.push(
        `- Campos confirmados: ${form.attendees} de ${form.assignedPasses} campos asignados (ocuparemos menos campos)`
      );
    } else {
      lines.push(
        `- Campos confirmados: ${form.attendees} ${
          form.attendees === 1 ? 'campo asignado' : 'campos asignados'
        }`
      );
    }
  }

  return lines.join('\n');
}

function buildWhatsAppUrl(message, whatsappNumber) {
  const cleanNumber = (whatsappNumber || '').replace(/[^\d]/g, '');
  const encoded = encodeURIComponent(message);
  return cleanNumber
    ? `https://api.whatsapp.com/send?phone=${cleanNumber}&text=${encoded}`
    : `https://api.whatsapp.com/send?text=${encoded}`;
}

function RegistryIcon({ type }) {
  if (type === 'store') {
    return (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 9l1.5-5h15L21 9" />
        <path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
        <path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8" />
        <path d="M9 21v-6h6v6" />
      </svg>
    );
  }

  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 12 20 22 4 22 4 12" />
      <rect x="2" y="7" width="20" height="5" rx="1" />
      <line x1="12" y1="22" x2="12" y2="7" />
      <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
      <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
    </svg>
  );
}

export default function ConfirmationPage({
  config,
  guest,
  onGoToInvitation,
  onConfirmSuccess,
}) {
  const storageKey = useMemo(() => getStorageKey(guest), [guest]);
  const assignedPasses = guest.passes || 1;
  const hasMultiplePasses = assignedPasses >= 2;

  const [form, setForm] = useState({
    attendance: 'yes',
    fewerPasses: false,
    attendees: assignedPasses,
  });
  const [submittedData, setSubmittedData] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackId, setFeedbackId] = useState('');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.attendance) {
          setSubmittedData(parsed);
          setForm({
            attendance: parsed.attendance || 'yes',
            fewerPasses: Boolean(parsed.fewerPasses),
            attendees:
              parsed.attendance === 'yes'
                ? Math.min(assignedPasses, Math.max(1, parsed.attendees || assignedPasses))
                : assignedPasses,
          });
        }
      }
    } catch {
      // Ignorar errores de almacenamiento privado
    }
  }, [storageKey, assignedPasses]);

  const showTempFeedback = (id) => {
    setFeedbackId(id);
    window.setTimeout(() => {
      setFeedbackId((current) => (current === id ? '' : current));
    }, 2200);
  };

  const copyText = async (text, id) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      showTempFeedback(id);
    } catch {
      // Fallback silencioso
    }
  };

  const handleShareRegistry = async (registry) => {
    const shareText = `Lista de regalos · Baby Shower de ${config.babyName} (${registry.title}): ${registry.url}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Lista de regalos · Baby Shower de ${config.babyName}`,
          text: registry.subtitle
            ? `${registry.title} - ${registry.subtitle}`
            : registry.title,
          url: registry.url,
        });
        return;
      } catch {
        // Usuario canceló o no soportado; usar portapapeles
      }
    }
    await copyText(shareText, `share-${registry.id}`);
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSelectPassesMode = (useFewer) => {
    setForm((prev) => ({
      ...prev,
      fewerPasses: useFewer,
      attendees: useFewer ? Math.max(1, assignedPasses - 1) : assignedPasses,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setIsSubmitting(true);

    const confirmedCount =
      form.attendance === 'yes'
        ? hasMultiplePasses && form.fewerPasses
          ? form.attendees
          : assignedPasses
        : 0;

    const payload = {
      attendance: form.attendance,
      fullName: guest.isPersonalized ? guest.name : '',
      assignedPasses,
      fewerPasses: form.attendance === 'yes' && hasMultiplePasses && form.fewerPasses,
      attendees: confirmedCount,
      submittedAt: new Date().toISOString(),
    };

    if (config.rsvp?.webhookUrl) {
      try {
        await fetch(config.rsvp.webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } catch {
        // Continuamos mostrando la confirmación local y la opción de WhatsApp
      }
    }

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // Ignorar si localStorage no está disponible
    }

    setSubmittedData(payload);
    setIsSubmitting(false);
    if (onConfirmSuccess) {
      onConfirmSuccess();
    }
  };

  const confirmationMessage = useMemo(
    () => (submittedData ? buildConfirmationMessage(submittedData, config) : ''),
    [submittedData, config]
  );

  const whatsappUrl = useMemo(
    () => buildWhatsAppUrl(confirmationMessage, config.rsvp?.whatsappNumber),
    [confirmationMessage, config.rsvp?.whatsappNumber]
  );

  const fewerOptions = useMemo(() => {
    if (!hasMultiplePasses) return [];
    return Array.from({ length: assignedPasses - 1 }, (_, i) => i + 1);
  }, [assignedPasses, hasMultiplePasses]);

  return (
    <>
      <motion.div
        className="floating-controls visible"
        aria-label="Navegación"
        initial={{ opacity: 0, y: -26, scale: 0.85 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.65, delay: 0.15, ease: SILK_EASE }}
      >
        <motion.button
          type="button"
          className="pill-btn"
          onClick={onGoToInvitation}
          title="Volver a la invitación animada"
          whileHover={{ scale: 1.07, y: -2 }}
          whileTap={{ scale: 0.9 }}
          transition={SNAPPY_SPRING}
        >
          <motion.svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            animate={{ x: [0, -4, 0, -2, 0] }}
            transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 3.2, ease: 'easeInOut' }}
          >
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </motion.svg>
          <span>Ver invitación</span>
        </motion.button>
      </motion.div>

      <main className="invitation-stage is-visible confirm-stage" id="confirmation-stage">
        <svg className="svg-filters" aria-hidden="true" width="0" height="0">
          <defs>
            <filter
              id="burned-parchment-edge"
              x="-6%"
              y="-6%"
              width="112%"
              height="112%"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.022"
                numOctaves="4"
                seed="7"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="13"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>

        <div className="invitation-wrapper">
          <motion.article
            className="invitation-sheet confirm-sheet"
            initial={{ opacity: 0, y: 90, scale: 0.84 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 90, damping: 13 }}
          >
            <div className="parchment-paper-bg" aria-hidden="true" />
            <div className="parchment-grain" aria-hidden="true" />
            <div className="sheet-border" aria-hidden="true" />

            <div className="invitation-content">
              {/* ENCABEZADO */}
              <header className="confirm-hero">
                <AnimatedConfirmScene
                  src={encodeURI(
                    config.images.confirmationHero || config.images.hero
                  )}
                />

                <motion.p
                  className="inv-kicker"
                  initial={{ opacity: 0, y: 42, scale: 0.72, letterSpacing: '0.5em' }}
                  animate={{ opacity: 1, y: 0, scale: 1, letterSpacing: '0.22em' }}
                  transition={{ duration: 0.85, delay: 0.2, ease: SILK_EASE }}
                >
                  Confirmación de asistencia
                </motion.p>

                <motion.h1
                  className="confirm-title"
                  initial={{
                    opacity: 0,
                    y: 62,
                    scale: 0.62,
                    rotateX: 28,
                    filter: 'blur(14px)',
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    rotateX: 0,
                    filter: 'blur(0px)',
                  }}
                  transition={{ ...EXTREME_SPRING, delay: 0.3 }}
                  style={{ transformPerspective: 900 }}
                >
                  Baby Shower de{' '}
                  <motion.span
                    className="confirm-baby-highlight"
                    animate={{
                      x: [0, -7, 7, -5, 5, -2, 2, 0],
                      rotate: [0, -5, 5, -3.5, 3.5, -1.5, 1.5, 0],
                      scale: [1, 1.12, 1.04, 1.1, 1.03, 1],
                    }}
                    transition={{
                      duration: 0.85,
                      repeat: Infinity,
                      repeatDelay: 3.8,
                      ease: 'easeInOut',
                    }}
                  >
                    {config.babyName}
                  </motion.span>
                </motion.h1>

                {guest.isPersonalized && (
                  <motion.div
                    className="guest-personal-banner confirm-guest-banner"
                    role="region"
                    aria-label="Invitado personalizado"
                    initial={{
                      opacity: 0,
                      y: 84,
                      scale: 0.56,
                      rotateX: 42,
                      filter: 'blur(12px)',
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      rotateX: 0,
                      filter: 'blur(0px)',
                    }}
                    transition={{ ...EXTREME_SPRING, delay: 0.44 }}
                    style={{ transformPerspective: 900 }}
                  >
                    <p className="guest-banner-name">{guest.name}</p>
                    {guest.passes && (
                      <p className="guest-banner-passes">
                        Hemos reservado{' '}
                        <strong>
                          {guest.passes} {guest.passes === 1 ? 'lugar' : 'lugares'}
                        </strong>{' '}
                        {/\bfamilia\b/i.test(guest.name || '')
                          ? 'para compartir con ustedes'
                          : 'para acompañarnos en este día'}
                      </p>
                    )}
                  </motion.div>
                )}

                <div className="savannah-divider" aria-hidden="true">
                  <motion.span
                    style={{ transformOrigin: 'right center' }}
                    initial={{ scaleX: 0, opacity: 0 }}
                    whileInView={{ scaleX: 1, opacity: 1 }}
                    viewport={{ once: false, amount: 0.2 }}
                    transition={{ duration: 0.9, ease: SILK_EASE }}
                  />
                  <motion.div
                    className="savannah-crown-wrap"
                    initial={{ scale: 0.1, rotate: -360, opacity: 0 }}
                    whileInView={{ scale: 1, rotate: 0, opacity: 1 }}
                    viewport={{ once: false, amount: 0.12 }}
                    transition={{ type: 'spring', stiffness: 120, damping: 9, delay: 0.1 }}
                  >
                    <motion.svg
                      width="28"
                      height="28"
                      viewBox="0 0 24 24"
                      fill="none"
                      animate={{
                        rotate: [0, -12, 12, -6, 6, 0],
                        scale: [1, 1.18, 1],
                      }}
                      transition={{
                        duration: 1.4,
                        repeat: Infinity,
                        repeatDelay: 2.8,
                        ease: 'easeInOut',
                      }}
                    >
                      <path
                        d="M4 17L2.5 8.5L8 12.5L12 6L16 12.5L21.5 8.5L20 17H4Z"
                        stroke="#F65403"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                        fill="rgba(250,150,18,0.28)"
                      />
                      <line
                        x1="5"
                        y1="20"
                        x2="19"
                        y2="20"
                        stroke="#B83E04"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                    </motion.svg>
                  </motion.div>
                  <motion.span
                    style={{ transformOrigin: 'left center' }}
                    initial={{ scaleX: 0, opacity: 0 }}
                    whileInView={{ scaleX: 1, opacity: 1 }}
                    viewport={{ once: false, amount: 0.2 }}
                    transition={{ duration: 0.9, ease: SILK_EASE }}
                  />
                </div>
              </header>

              {/* RESUMEN DEL EVENTO */}
              <section className="inv-section confirm-section" aria-label="Resumen del evento">
                <motion.p
                  className="inv-kicker"
                  initial={{ opacity: 0, y: 42, scale: 0.72 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={BOUNCY_SPRING}
                >
                  Resumen del encuentro
                </motion.p>
                <motion.h2
                  className="section-heading"
                  initial={{ opacity: 0, y: 58, scale: 0.64, filter: 'blur(14px)' }}
                  whileInView={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{ ...EXTREME_SPRING, delay: 0.08 }}
                >
                  Detalles del Evento
                </motion.h2>

                <div className="confirm-summary-card">
                  <div className="confirm-summary-grid">
                    <motion.div
                      className="summary-item"
                      initial={{ opacity: 0, x: -120, scale: 0.56, rotate: -14 }}
                      whileInView={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
                      viewport={{ once: false, amount: 0.12 }}
                      transition={EXTREME_SPRING}
                      whileHover={{ y: -8, scale: 1.06, rotate: -2 }}
                      whileTap={{ scale: 0.94, rotate: -2 }}
                    >
                      <motion.div
                        className="summary-icon"
                        aria-hidden="true"
                        animate={{
                          rotate: [0, -16, 16, -8, 8, 0],
                          scale: [1, 1.18, 1],
                        }}
                        transition={{
                          duration: 1.15,
                          repeat: Infinity,
                          repeatDelay: 3.0,
                          ease: 'easeInOut',
                        }}
                      >
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                      </motion.div>
                      <span className="summary-label">Fecha</span>
                      <p className="summary-value">{config.eventDateDisplay}</p>
                      <p className="summary-sub">{config.eventYearDisplay}</p>
                    </motion.div>

                    <motion.div
                      className="summary-item"
                      initial={{ opacity: 0, x: 120, scale: 0.56, rotate: 14 }}
                      whileInView={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
                      viewport={{ once: false, amount: 0.12 }}
                      transition={{ ...EXTREME_SPRING, delay: 0.1 }}
                      whileHover={{ y: -8, scale: 1.06, rotate: 2 }}
                      whileTap={{ scale: 0.94, rotate: 2 }}
                    >
                      <motion.div
                        className="summary-icon"
                        aria-hidden="true"
                        animate={{
                          rotate: [0, 18, -18, 10, -10, 0],
                          scale: [1, 1.18, 1],
                        }}
                        transition={{
                          duration: 1.15,
                          repeat: Infinity,
                          repeatDelay: 3.4,
                          delay: 1.1,
                          ease: 'easeInOut',
                        }}
                      >
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                      </motion.div>
                      <span className="summary-label">Hora</span>
                      <p className="summary-value">{config.eventTimeDisplay}</p>
                    </motion.div>

                    <motion.div
                      className="summary-item summary-item-wide card-shimmer"
                      initial={{ opacity: 0, y: 44, scale: 0.68, rotateX: 32 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
                      viewport={{ once: false, amount: 0.12 }}
                      transition={{ ...EXTREME_SPRING, delay: 0.12 }}
                      whileHover={{ y: -5, scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      style={{ transformPerspective: 900 }}
                    >
                      <motion.div
                        className="summary-icon"
                        aria-hidden="true"
                        animate={{
                          y: [0, -9, 0, -5, 0],
                          scale: [1, 1.2, 0.94, 1.1, 1],
                        }}
                        transition={{
                          duration: 1.3,
                          repeat: Infinity,
                          repeatDelay: 2.6,
                          ease: 'easeInOut',
                        }}
                      >
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                      </motion.div>
                      <span className="summary-label">Lugar</span>
                      <p className="summary-value">{config.venueName}</p>
                      <p className="summary-sub">{config.venueAddress}</p>
                    </motion.div>
                  </div>

                  <motion.div
                    className="confirm-summary-actions"
                    initial={{ opacity: 0, y: 60, scale: 0.68 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: false, amount: 0.2 }}
                    transition={{ ...BOUNCY_SPRING, delay: 0.12 }}
                  >
                    <motion.a
                      className="btn btn-sun"
                      href={config.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.09, y: -4, rotate: -1.5 }}
                      whileTap={{ scale: 0.9 }}
                      transition={SNAPPY_SPRING}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polygon points="3 11 22 2 13 21 11 13 3 11" />
                      </svg>
                      Ver ubicación
                    </motion.a>

                    <motion.button
                      type="button"
                      className="btn btn-savannah-outline"
                      onClick={() => downloadCalendarFile(config)}
                      whileHover={{ scale: 1.09, y: -4, rotate: 1.5 }}
                      whileTap={{ scale: 0.9 }}
                      transition={SNAPPY_SPRING}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                      </svg>
                      Guardar en calendario
                    </motion.button>
                  </motion.div>
                </div>
              </section>

              {/* FORMULARIO DE CONFIRMACIÓN (RSVP) */}
              <section
                className="inv-section confirm-section"
                aria-label="Formulario de confirmación"
              >
                <motion.p
                  className="inv-kicker"
                  initial={{ opacity: 0, y: 42, scale: 0.72 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={BOUNCY_SPRING}
                >
                  ¿Nos acompañas?
                </motion.p>
                <motion.h2
                  className="section-heading"
                  initial={{ opacity: 0, y: 58, scale: 0.64, filter: 'blur(14px)' }}
                  whileInView={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{ ...EXTREME_SPRING, delay: 0.08 }}
                >
                  Confirma tu Asistencia
                </motion.h2>
                {config.rsvp?.deadlineDisplay && (
                  <motion.p
                    className="rsvp-deadline-note"
                    initial={{ opacity: 0, y: 34, scale: 0.78 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: false, amount: 0.2 }}
                    transition={{ ...BOUNCY_SPRING, delay: 0.14 }}
                  >
                    Por favor confírmanos antes del{' '}
                    <strong>{config.rsvp.deadlineDisplay}</strong>
                  </motion.p>
                )}

                <AnimatePresence mode="wait">
                  {submittedData ? (
                    <motion.div
                      key="rsvp-success"
                      className="rsvp-success-card"
                      initial={{ opacity: 0, scale: 0.45, y: 80, rotateX: 40, rotate: -6 }}
                      animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0, rotate: 0 }}
                      exit={{ opacity: 0, scale: 0.65, y: -40 }}
                      transition={EXTREME_SPRING}
                      style={{ transformPerspective: 900 }}
                    >
                      <motion.div
                        className="rsvp-success-badge"
                        aria-hidden="true"
                        initial={{ scale: 0, rotate: -360 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{
                          type: 'spring',
                          stiffness: 170,
                          damping: 8,
                          delay: 0.15,
                        }}
                      >
                        <svg
                          width="26"
                          height="26"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </motion.div>

                      <motion.h3
                        className="rsvp-success-title"
                        initial={{ opacity: 0, y: 28, scale: 0.8 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ ...BOUNCY_SPRING, delay: 0.2 }}
                      >
                        {submittedData.attendance === 'yes'
                          ? '¡Gracias por confirmar tu asistencia!'
                          : '¡Gracias por avisarnos!'}
                      </motion.h3>
                      <motion.p
                        className="rsvp-success-subtitle"
                        initial={{ opacity: 0, y: 22 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.28, ease: SILK_EASE }}
                      >
                        {submittedData.attendance === 'yes'
                          ? `Nos llenará de alegría celebrar contigo la llegada de ${config.babyName}.`
                          : `Te extrañaremos mucho, pero agradecemos de corazón tu respuesta.`}
                      </motion.p>

                      <motion.dl
                        className="rsvp-receipt"
                        initial={{ opacity: 0, scale: 0.78, y: 24 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ ...BOUNCY_SPRING, delay: 0.34 }}
                      >
                        {submittedData.fullName && (
                          <div>
                            <dt>Invitado</dt>
                            <dd>{submittedData.fullName}</dd>
                          </div>
                        )}
                        <div>
                          <dt>Respuesta</dt>
                          <dd>
                            {submittedData.attendance === 'yes'
                              ? submittedData.fewerPasses
                                ? `Asistirá (${submittedData.attendees} de ${submittedData.assignedPasses} campos asignados)`
                                : `Asistirá (${submittedData.attendees} ${
                                    submittedData.attendees === 1
                                      ? 'campo asignado'
                                      : 'campos asignados'
                                  })`
                              : 'No podrá asistir'}
                          </dd>
                        </div>
                      </motion.dl>

                      <motion.p
                        className="rsvp-whatsapp-notice"
                        initial={{ opacity: 0, y: 16, scale: 0.94 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ ...BOUNCY_SPRING, delay: 0.38 }}
                      >
                        <strong>¡Muy importante!</strong> Por favor envía el mensaje por
                        WhatsApp presionando el botón de abajo para tomar en cuenta tu
                        confirmación.
                      </motion.p>

                      <div className="rsvp-success-actions">
                        <motion.a
                          className="btn btn-sun btn-solar-pulse"
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          whileHover={{ scale: 1.1, y: -4 }}
                          whileTap={{ scale: 0.9 }}
                          transition={SNAPPY_SPRING}
                        >
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                          </svg>
                          Enviar por WhatsApp
                        </motion.a>
                      </div>

                      <motion.button
                        type="button"
                        className="rsvp-edit-link"
                        onClick={() => setSubmittedData(null)}
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.92 }}
                      >
                        Editar mi confirmación
                      </motion.button>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="rsvp-form"
                      className="rsvp-form"
                      onSubmit={handleSubmit}
                      noValidate
                      initial={{ opacity: 0, y: 90, scale: 0.72, rotateX: 28 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
                      exit={{ opacity: 0, scale: 0.72, y: -36 }}
                      viewport={{ once: false, amount: 0.12 }}
                      transition={EXTREME_SPRING}
                      style={{ transformPerspective: 900 }}
                    >
                      {/* Selector de asistencia */}
                      <div
                        className="rsvp-choice-grid"
                        role="radiogroup"
                        aria-label="¿Asistirás al evento?"
                      >
                        <motion.button
                          type="button"
                          role="radio"
                          aria-checked={form.attendance === 'yes'}
                          className={`rsvp-choice-card ${
                            form.attendance === 'yes' ? 'is-selected' : ''
                          }`}
                          onClick={() => handleChange('attendance', 'yes')}
                          initial={{ opacity: 0, x: -145, rotate: -15, scale: 0.56 }}
                          whileInView={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
                          viewport={{ once: false, amount: 0.2 }}
                          whileHover={{ scale: 1.07, y: -6, rotate: -2 }}
                          whileTap={{ scale: 0.9 }}
                          transition={EXTREME_SPRING}
                        >
                          <motion.span
                            className="rsvp-choice-icon"
                            aria-hidden="true"
                            animate={
                              form.attendance === 'yes'
                                ? {
                                    rotate: [0, -24, 24, -14, 14, 0],
                                    scale: [1, 1.32, 0.94, 1.18, 1],
                                  }
                                : { rotate: 0, scale: 1 }
                            }
                            transition={
                              form.attendance === 'yes'
                                ? {
                                    duration: 1.0,
                                    repeat: Infinity,
                                    repeatDelay: 2.2,
                                    ease: 'easeInOut',
                                  }
                                : { duration: 0.3 }
                            }
                          >
                            <svg
                              width="22"
                              height="22"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M4 17L2.5 8.5L8 12.5L12 6L16 12.5L21.5 8.5L20 17H4Z" />
                              <line x1="5" y1="20" x2="19" y2="20" />
                            </svg>
                          </motion.span>
                          <span className="rsvp-choice-title">¡Sí, asistiré!</span>
                        </motion.button>

                        <motion.button
                          type="button"
                          role="radio"
                          aria-checked={form.attendance === 'no'}
                          className={`rsvp-choice-card ${
                            form.attendance === 'no' ? 'is-selected' : ''
                          }`}
                          onClick={() => handleChange('attendance', 'no')}
                          initial={{ opacity: 0, x: 145, rotate: 15, scale: 0.56 }}
                          whileInView={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
                          viewport={{ once: false, amount: 0.2 }}
                          whileHover={{ scale: 1.07, y: -6, rotate: 2 }}
                          whileTap={{ scale: 0.9 }}
                          transition={{ ...EXTREME_SPRING, delay: 0.1 }}
                        >
                          <motion.span
                            className="rsvp-choice-icon"
                            aria-hidden="true"
                            animate={
                              form.attendance === 'no'
                                ? {
                                    scale: [1, 1.36, 0.9, 1.22, 1],
                                    rotate: [0, -16, 16, 0],
                                  }
                                : { scale: 1, rotate: 0 }
                            }
                            transition={
                              form.attendance === 'no'
                                ? {
                                    duration: 1.0,
                                    repeat: Infinity,
                                    repeatDelay: 2.2,
                                    ease: 'easeInOut',
                                  }
                                : { duration: 0.3 }
                            }
                          >
                            <svg
                              width="22"
                              height="22"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                            </svg>
                          </motion.span>
                          <span className="rsvp-choice-title">No podré asistir</span>
                        </motion.button>
                      </div>

                      {/* Campos asignados */}
                      <AnimatePresence initial={false}>
                        {form.attendance === 'yes' && (
                          <motion.div
                            key="passes-drawer"
                            className="rsvp-fields"
                            initial={{ opacity: 0, height: 0, scale: 0.78, y: -24 }}
                            animate={{ opacity: 1, height: 'auto', scale: 1, y: 0 }}
                            exit={{ opacity: 0, height: 0, scale: 0.78, y: -24 }}
                            transition={{ type: 'spring', stiffness: 130, damping: 12 }}
                            style={{ overflow: 'hidden' }}
                          >
                            <div className="rsvp-passes-box">
                              <div className="rsvp-passes-header">
                                <span className="rsvp-passes-label">Campos asignados</span>
                                <motion.strong
                                  className="rsvp-passes-count"
                                  initial={{ scale: 0.4, rotate: -12 }}
                                  animate={{ scale: 1, rotate: 0 }}
                                  transition={BOUNCY_SPRING}
                                >
                                  {assignedPasses}{' '}
                                  {assignedPasses === 1 ? 'campo' : 'campos'}
                                </motion.strong>
                              </div>

                              {hasMultiplePasses ? (
                                <>
                                  <div
                                    className="rsvp-passes-options"
                                    role="radiogroup"
                                    aria-label="Confirmación de campos asignados"
                                  >
                                    <motion.button
                                      type="button"
                                      role="radio"
                                      aria-checked={!form.fewerPasses}
                                      className={`passes-option-btn ${
                                        !form.fewerPasses ? 'is-active' : ''
                                      }`}
                                      onClick={() => handleSelectPassesMode(false)}
                                      whileHover={{ scale: 1.06, y: -3 }}
                                      whileTap={{ scale: 0.92 }}
                                      transition={SNAPPY_SPRING}
                                    >
                                      Confirmar los {assignedPasses} campos asignados
                                    </motion.button>

                                    <motion.button
                                      type="button"
                                      role="radio"
                                      aria-checked={form.fewerPasses}
                                      className={`passes-option-btn ${
                                        form.fewerPasses ? 'is-active' : ''
                                      }`}
                                      onClick={() => handleSelectPassesMode(true)}
                                      whileHover={{ scale: 1.06, y: -3 }}
                                      whileTap={{ scale: 0.92 }}
                                      transition={SNAPPY_SPRING}
                                    >
                                      Ocuparemos menos campos
                                    </motion.button>
                                  </div>

                                  <AnimatePresence initial={false}>
                                    {form.fewerPasses && (
                                      <motion.div
                                        key="fewer-selector"
                                        className="rsvp-fewer-selector"
                                        initial={{ opacity: 0, height: 0, y: -16 }}
                                        animate={{ opacity: 1, height: 'auto', y: 0 }}
                                        exit={{ opacity: 0, height: 0, y: -16 }}
                                        transition={{ duration: 0.38, ease: SILK_EASE }}
                                        style={{ overflow: 'hidden' }}
                                      >
                                        <span className="rsvp-fewer-label">
                                          Indícanos cuántos campos ocuparán:
                                        </span>
                                        <div className="rsvp-fewer-pills">
                                          {fewerOptions.map((count, idx) => (
                                            <motion.button
                                              key={count}
                                              type="button"
                                              className={`fewer-pill ${
                                                form.attendees === count ? 'is-selected' : ''
                                              }`}
                                              onClick={() =>
                                                handleChange('attendees', count)
                                              }
                                              initial={{
                                                opacity: 0,
                                                scale: 0.3,
                                                rotate: -18,
                                                y: 24,
                                              }}
                                              animate={{
                                                opacity: 1,
                                                scale: 1,
                                                rotate: 0,
                                                y: 0,
                                              }}
                                              transition={{
                                                ...BOUNCY_SPRING,
                                                delay: idx * 0.08,
                                              }}
                                              whileHover={{ scale: 1.14, y: -4, rotate: -3 }}
                                              whileTap={{ scale: 0.88 }}
                                            >
                                              {count} {count === 1 ? 'campo' : 'campos'}
                                            </motion.button>
                                          ))}
                                        </div>
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </>
                              ) : (
                                <p className="rsvp-passes-single-note">
                                  Se confirmará tu espacio asignado.
                                </p>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <motion.button
                        type="submit"
                        className="btn btn-sun btn-solar-pulse rsvp-submit-btn"
                        disabled={isSubmitting}
                        whileHover={{ scale: 1.07, y: -4 }}
                        whileTap={{ scale: 0.91 }}
                        transition={SNAPPY_SPRING}
                      >
                        {isSubmitting
                          ? 'Guardando...'
                          : form.attendance === 'yes'
                            ? 'Confirmar mi asistencia'
                            : 'Enviar respuesta'}
                      </motion.button>
                    </motion.form>
                  )}
                </AnimatePresence>
              </section>

              {/* LISTA DE REGALOS */}
              {config.giftRegistries && config.giftRegistries.length > 0 && (
                <section
                  className="inv-section confirm-section gifts-section"
                  aria-label="Lista de regalos"
                >
                  <motion.p
                    className="inv-kicker"
                    initial={{ opacity: 0, y: 42, scale: 0.72 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: false, amount: 0.2 }}
                    transition={BOUNCY_SPRING}
                  >
                    Un detalle con amor
                  </motion.p>
                  <motion.h2
                    className="section-heading"
                    initial={{ opacity: 0, y: 58, scale: 0.64, filter: 'blur(14px)' }}
                    whileInView={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                    viewport={{ once: false, amount: 0.2 }}
                    transition={{ ...EXTREME_SPRING, delay: 0.08 }}
                  >
                    Lista de Regalos
                  </motion.h2>
                  <motion.p
                    className="gifts-intro"
                    initial={{ opacity: 0, y: 44, scale: 0.82, filter: 'blur(10px)' }}
                    whileInView={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                    viewport={{ once: false, amount: 0.2 }}
                    transition={{ duration: 0.75, delay: 0.14, ease: SILK_EASE }}
                  >
                    Tu presencia y cariño son nuestro mayor regalo. Si deseas tener un
                    detalle especial para nuestro pequeño rey, aquí compartimos nuestras
                    listas de regalos:
                  </motion.p>

                  <div className="gifts-grid">
                    {config.giftRegistries.map((registry, idx) => {
                      const fromLeft = idx % 2 === 0;
                      return (
                        <motion.div
                          key={registry.id}
                          className="gift-card card-shimmer"
                          initial={{
                            opacity: 0,
                            x: fromLeft ? -130 : 130,
                            rotate: fromLeft ? -12 : 12,
                            rotateY: fromLeft ? 22 : -22,
                            scale: 0.58,
                          }}
                          whileInView={{
                            opacity: 1,
                            x: 0,
                            rotate: 0,
                            rotateY: 0,
                            scale: 1,
                          }}
                          viewport={{ once: false, amount: 0.12 }}
                          transition={{ ...EXTREME_SPRING, delay: idx * 0.12 }}
                          whileHover={{ y: -9, scale: 1.04, rotate: fromLeft ? -1.5 : 1.5 }}
                          whileTap={{ scale: 0.96 }}
                          style={{ transformPerspective: 900 }}
                        >
                          <div className="gift-card-top">
                            <motion.div
                              className="gift-icon-badge"
                              animate={{
                                rotate: [0, -10, 10, -6, 6, 0],
                                scale: [1, 1.12, 1],
                              }}
                              transition={{
                                duration: 1.1,
                                repeat: Infinity,
                                repeatDelay: 3.4 + idx * 0.9,
                                ease: 'easeInOut',
                              }}
                              whileHover={{ rotate: [0, -24, 24, 0], scale: 1.32 }}
                            >
                              <RegistryIcon type={registry.icon} />
                            </motion.div>
                            {registry.badge && (
                              <span className="gift-badge">{registry.badge}</span>
                            )}
                          </div>

                          <h3 className="gift-title">{registry.title}</h3>
                          {registry.subtitle && (
                            <p className="gift-subtitle">{registry.subtitle}</p>
                          )}

                          {registry.code && (
                            <div className="gift-code-box">
                              <div className="gift-code-row">
                                <span className="gift-code-label">
                                  {registry.codeLabel || 'Código (tienda física):'}
                                </span>
                                <strong className="gift-code-value">{registry.code}</strong>
                                <button
                                  type="button"
                                  className="gift-code-copy"
                                  onClick={() =>
                                    copyText(registry.code, `code-${registry.id}`)
                                  }
                                >
                                  {feedbackId === `code-${registry.id}`
                                    ? '¡Copiado!'
                                    : 'Copiar'}
                                </button>
                              </div>
                              {registry.codeNote && (
                                <p className="gift-code-note">{registry.codeNote}</p>
                              )}
                            </div>
                          )}

                          {registry.url && (
                            <div className="gift-actions">
                              <motion.a
                                className="btn btn-sun gift-link-btn"
                                href={registry.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                whileHover={{ scale: 1.1, y: -4 }}
                                whileTap={{ scale: 0.9 }}
                                transition={SNAPPY_SPRING}
                              >
                                <span>{registry.buttonLabel || 'Ver lista'}</span>
                                <svg
                                  width="15"
                                  height="15"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.1"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                >
                                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                  <polyline points="15 3 21 3 21 9" />
                                  <line x1="10" y1="14" x2="21" y2="3" />
                                </svg>
                              </motion.a>

                              {registry.locationsUrl && (
                                <motion.a
                                  className="gift-share-btn"
                                  href={registry.locationsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Ver ubicaciones de tiendas físicas"
                                  whileHover={{ scale: 1.08, y: -3 }}
                                  whileTap={{ scale: 0.92 }}
                                  transition={SNAPPY_SPRING}
                                >
                                  <svg
                                    width="15"
                                    height="15"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                  >
                                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                    <circle cx="12" cy="10" r="3" />
                                  </svg>
                                  <span>{registry.locationsLabel || 'Ver ubicaciones'}</span>
                                </motion.a>
                              )}

                              <motion.button
                                type="button"
                                className="gift-share-btn"
                                onClick={() => handleShareRegistry(registry)}
                                title="Compartir enlace de esta lista"
                                whileHover={{ scale: 1.1, y: -4 }}
                                whileTap={{ scale: 0.9 }}
                                transition={SNAPPY_SPRING}
                              >
                                <svg
                                  width="15"
                                  height="15"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                >
                                  <circle cx="18" cy="5" r="3" />
                                  <circle cx="6" cy="12" r="3" />
                                  <circle cx="18" cy="19" r="3" />
                                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                                </svg>
                                <span>
                                  {feedbackId === `share-${registry.id}`
                                    ? '¡Enlace copiado!'
                                    : 'Compartir'}
                                </span>
                              </motion.button>
                            </div>
                          )}
                        </motion.div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* PIE */}
              <footer className="inv-footer confirm-footer">
                <motion.p
                  className="footer-quote"
                  initial={{ opacity: 0, y: 72, scale: 0.62, filter: 'blur(14px)' }}
                  whileInView={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={EXTREME_SPRING}
                >
                  “Hakuna Matata · Que la alegría te acompañe siempre”
                </motion.p>
                <motion.p
                  className="footer-sign"
                  initial={{ opacity: 0, y: 48, scale: 0.72 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{ ...BOUNCY_SPRING, delay: 0.14 }}
                >
                  Te esperamos con mucho cariño
                </motion.p>
              </footer>
            </div>
          </motion.article>
        </div>
      </main>
    </>
  );
}
