import { AnimatePresence, motion } from 'framer-motion';

export default function WelcomeCurtain({ visible, babyName, guest, onEnter }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="welcome-curtain"
          role="dialog"
          aria-modal="true"
          aria-label="Bienvenida a la invitación"
          onClick={onEnter}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="welcome-curtain-glow" aria-hidden="true" />

          <motion.div
            className="welcome-curtain-card"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -18, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 120, damping: 18 }}
          >
            <motion.div
              className="welcome-crown-badge"
              aria-hidden="true"
              animate={{ scale: [1, 1.07, 1] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 17L2.5 8.5L8 12.5L12 6L16 12.5L21.5 8.5L20 17H4Z"
                  stroke="#FCEB34"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                  fill="rgba(252,235,52,0.24)"
                />
                <line
                  x1="5"
                  y1="20"
                  x2="19"
                  y2="20"
                  stroke="#FA9612"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
            </motion.div>

            <p className="welcome-eyebrow">
              {guest?.isPersonalized
                ? 'Invitación especial para'
                : 'Tienes una invitación especial'}
            </p>

            <h1 className="welcome-title">
              {guest?.isPersonalized ? guest.name : 'Baby Shower'}
            </h1>

            <p className="welcome-subtitle">
              Activa el sonido para disfrutar esta invitación especial
            </p>

            <motion.button
              type="button"
              className="welcome-enter-btn"
              onClick={onEnter}
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
              <span>Entrar con música</span>
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
