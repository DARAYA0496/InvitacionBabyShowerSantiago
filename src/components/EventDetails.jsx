import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { downloadCalendarFile } from '../utils/calendar';

const SILK_EASE = [0.22, 1, 0.36, 1];

export default function EventDetails({ config }) {
  const plaqueRef = useRef(null);
  const { scrollYProgress: plaqueScroll } = useScroll({
    target: plaqueRef,
    offset: ['start 96%', 'start 70%'],
  });
  const smoothPlaque = useSpring(plaqueScroll, {
    stiffness: 115,
    damping: 24,
    restDelta: 0.001,
  });

  // Scroll Morphing muy pronunciado para la placa real del lugar
  const plaqueScale = useTransform(smoothPlaque, [0, 1], [0.68, 1]);
  const plaqueY = useTransform(smoothPlaque, [0, 1], [104, 0]);
  const plaqueRotateX = useTransform(smoothPlaque, [0, 1], [24, 0]);
  const plaqueOpacity = useTransform(smoothPlaque, [0, 0.45, 1], [0.08, 0.85, 1]);

  return (
    <section
      className="inv-section details-section"
      aria-label="Detalles del evento"
    >
      <motion.p
        className="inv-kicker"
        initial={{ opacity: 0, y: 26, scale: 0.9 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: false, amount: 0.25 }}
        transition={{ duration: 0.62, ease: SILK_EASE }}
      >
        Acompáñanos a celebrar
      </motion.p>
      <motion.h2
        className="section-heading"
        initial={{ opacity: 0, y: 34, scale: 0.88, filter: 'blur(8px)' }}
        whileInView={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
        viewport={{ once: false, amount: 0.25 }}
        transition={{ duration: 0.72, delay: 0.08, ease: SILK_EASE }}
      >
        ¿Cuándo y Dónde?
      </motion.h2>

      {/* Banda editorial de Fecha y Hora con entrada convergente exagerada en ambas direcciones */}
      <div className="savannah-schedule-band">
        <motion.div
          className="schedule-col"
          initial={{ opacity: 0, x: -100, scale: 0.76, rotate: -7 }}
          whileInView={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
          viewport={{ once: false, amount: 0.22 }}
          transition={{ type: 'spring', stiffness: 110, damping: 11 }}
        >
          <motion.div
            className="schedule-medallion"
            aria-hidden="true"
            whileHover={{ scale: 1.15, rotate: -12 }}
            transition={{ type: 'spring', stiffness: 260, damping: 12 }}
          >
            <svg
              width="22"
              height="22"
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
          <span className="schedule-label">Fecha</span>
          <p className="schedule-primary">{config.eventDateDisplay}</p>
          <p className="schedule-secondary">{config.eventYearDisplay}</p>
        </motion.div>

        <motion.div
          className="schedule-divider"
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.2 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: false, amount: 0.22 }}
          transition={{ duration: 0.75, delay: 0.1, ease: SILK_EASE }}
        >
          <span className="schedule-divider-line" />
          <motion.span
            className="schedule-divider-gem"
            initial={{ rotate: 45, scale: 0.25 }}
            whileInView={{ rotate: 765, scale: 1 }}
            viewport={{ once: false, amount: 0.22 }}
            transition={{ duration: 1.2, delay: 0.14, ease: SILK_EASE }}
          />
          <span className="schedule-divider-line" />
        </motion.div>

        <motion.div
          className="schedule-col"
          initial={{ opacity: 0, x: 100, scale: 0.76, rotate: 7 }}
          whileInView={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
          viewport={{ once: false, amount: 0.22 }}
          transition={{ type: 'spring', stiffness: 110, damping: 11, delay: 0.08 }}
        >
          <motion.div
            className="schedule-medallion"
            aria-hidden="true"
            whileHover={{ scale: 1.15, rotate: 12 }}
            transition={{ type: 'spring', stiffness: 260, damping: 12 }}
          >
            <svg
              width="22"
              height="22"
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
          <span className="schedule-label">Hora</span>
          <p className="schedule-primary">{config.eventTimeDisplay}</p>
        </motion.div>
      </div>

      {/* Placa real de Lugar con Scroll Morphing 3D e interacción táctil */}
      <motion.div
        ref={plaqueRef}
        className="savannah-venue-plaque"
        style={{
          scale: plaqueScale,
          y: plaqueY,
          rotateX: plaqueRotateX,
          opacity: plaqueOpacity,
          transformPerspective: 900,
        }}
      >
        <div className="venue-plaque-inner">
          <motion.div
            className="venue-pin-badge"
            aria-hidden="true"
            initial={{ y: -34, scale: 0.35, rotate: -28 }}
            whileInView={{ y: 0, scale: 1, rotate: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ type: 'spring', stiffness: 220, damping: 9 }}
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
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
          </motion.div>
          <span className="venue-label">Lugar del Encuentro</span>
          <p className="venue-name">{config.venueName}</p>
          <p className="venue-address">{config.venueAddress}</p>

          <div className="detail-actions">
            <motion.a
              className="btn btn-sun"
              href={config.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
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
              >
                <polygon points="3 11 22 2 13 21 11 13 3 11" />
              </svg>
              Ver ubicación
            </motion.a>
            <motion.button
              type="button"
              className="btn btn-amber-outline"
              onClick={() => downloadCalendarFile(config)}
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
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
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Guardar en calendario
            </motion.button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
