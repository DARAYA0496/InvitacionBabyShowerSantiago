import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';

export default function BlinkingSimba({ src, visible = true }) {
  const wrapRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ['start start', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  // Parallax marcado al hacer scroll hacia abajo desde el hero
  const parallaxY = useTransform(smoothProgress, [0, 1], [0, -48]);
  const parallaxScale = useTransform(smoothProgress, [0, 1], [1, 0.9]);

  return (
    <div ref={wrapRef} className="simba-hero-wrap">
      {/* Difuminado cálido suave con respiración continua alrededor de la figura */}
      <motion.div
        className="simba-soft-glow"
        aria-hidden="true"
        animate={
          visible
            ? { scale: [0.92, 1.14, 0.92], opacity: [0.58, 1, 0.58] }
            : { scale: 0.82, opacity: 0 }
        }
        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.div
        className="simba-figure-crop"
        style={{ y: parallaxY, scale: parallaxScale }}
        initial={{ opacity: 0, scale: 0.78, y: 34 }}
        animate={
          visible
            ? { opacity: 1, scale: 1, y: 0 }
            : { opacity: 0, scale: 0.78, y: 34 }
        }
        transition={{
          type: 'spring',
          stiffness: 110,
          damping: 14,
          delay: 0.14,
        }}
      >
        <div className="simba-canvas-lock">
          <img
            src={src}
            alt="Simba bebé con corona rodeado de hojas tropicales"
            className="simba-base-img"
          />

          {/* Párpados SVG alineados 1:1 con las coordenadas exactas (736x1308) de rey leon.jpg */}
          <svg
            className="simba-blink-svg"
            viewBox="0 0 736 1308"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="simbaEyelidGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#D97C1A" />
                <stop offset="65%" stopColor="#EE9827" />
                <stop offset="100%" stopColor="#F5AA36" />
              </linearGradient>

              {/* Contorno exacto del ojo izquierdo */}
              <clipPath id="simbaLeftEyeClip">
                <path d="M 146 436 C 148 408, 174 398, 196 410 C 209 418, 211 446, 206 468 C 194 480, 162 478, 151 464 C 146 456, 145 446, 146 436 Z" />
              </clipPath>

              {/* Contorno exacto del ojo derecho */}
              <clipPath id="simbaRightEyeClip">
                <path d="M 304 446 C 306 414, 336 399, 362 412 C 378 422, 378 456, 362 472 C 344 484, 314 480, 306 464 C 303 458, 303 452, 304 446 Z" />
              </clipPath>
            </defs>

            {/* Párpado ojo izquierdo */}
            <g clipPath="url(#simbaLeftEyeClip)">
              <g className="simba-eyelid simba-eyelid-left">
                <rect x="142" y="396" width="74" height="86" fill="url(#simbaEyelidGrad)" />
                <path
                  d="M 146 476 Q 178 486 210 474"
                  fill="none"
                  stroke="#2B1208"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                />
              </g>
            </g>

            {/* Párpado ojo derecho */}
            <g clipPath="url(#simbaRightEyeClip)">
              <g className="simba-eyelid simba-eyelid-right">
                <rect x="300" y="398" width="84" height="88" fill="url(#simbaEyelidGrad)" />
                <path
                  d="M 304 478 Q 340 490 378 474"
                  fill="none"
                  stroke="#2B1208"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                />
              </g>
            </g>
          </svg>
        </div>
      </motion.div>
    </div>
  );
}
