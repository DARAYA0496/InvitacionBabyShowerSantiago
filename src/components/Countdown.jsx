import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

function calculateRemaining(targetISO) {
  const target = new Date(targetISO).getTime();
  const diff = Math.max(0, target - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    mins: Math.floor((diff / (1000 * 60)) % 60),
    secs: Math.floor((diff / 1000) % 60),
  };
}

const pad = (n) => String(n).padStart(2, '0');

const GRID_VARIANTS = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.11,
      delayChildren: 0.08,
    },
  },
};

const BOX_VARIANTS = {
  hidden: { opacity: 0, y: 42, rotateX: 42, scale: 0.82 },
  visible: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 140,
      damping: 14,
    },
  },
};

function CountdownUnit({ value, label }) {
  const formatted = pad(value);
  return (
    <motion.div
      className="countdown-box"
      variants={BOX_VARIANTS}
      whileHover={{ y: -6, scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 260, damping: 16 }}
    >
      <div className="countdown-num-slot">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={formatted}
            className="countdown-num"
            initial={{ y: -18, scale: 0.84, opacity: 0, filter: 'blur(3px)' }}
            animate={{ y: 0, scale: 1, opacity: 1, filter: 'blur(0px)' }}
            exit={{ y: 18, scale: 0.84, opacity: 0, filter: 'blur(3px)' }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          >
            {formatted}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="countdown-label">{label}</span>
    </motion.div>
  );
}

export default function Countdown({ targetISO }) {
  const [timeLeft, setTimeLeft] = useState(() => calculateRemaining(targetISO));

  useEffect(() => {
    setTimeLeft(calculateRemaining(targetISO));
    const timer = setInterval(() => {
      setTimeLeft(calculateRemaining(targetISO));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetISO]);

  return (
    <section className="inv-section countdown-section" aria-label="Cuenta regresiva">
      <motion.h2
        className="section-heading"
        initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
        whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        viewport={{ once: true, amount: 0.45 }}
        transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
      >
        Falta muy poco para celebrar
      </motion.h2>
      <motion.div
        className="countdown-grid"
        id="countdown-grid"
        variants={GRID_VARIANTS}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.35 }}
      >
        <CountdownUnit value={timeLeft.days} label="Días" />
        <CountdownUnit value={timeLeft.hours} label="Horas" />
        <CountdownUnit value={timeLeft.mins} label="Min" />
        <CountdownUnit value={timeLeft.secs} label="Seg" />
      </motion.div>
    </section>
  );
}
