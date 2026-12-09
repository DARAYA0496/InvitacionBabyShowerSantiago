import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';

const SPARKLES = [
  { id: 's1', cx: 1040, cy: 760, r: 9, delay: 0, dur: 3.4 },
  { id: 's2', cx: 1150, cy: 640, r: 12, delay: 0.9, dur: 4.1 },
  { id: 's3', cx: 1260, cy: 790, r: 8, delay: 1.6, dur: 3.7 },
  { id: 's4', cx: 920, cy: 670, r: 7, delay: 2.2, dur: 4.3 },
  { id: 's5', cx: 1090, cy: 850, r: 10, delay: 0.4, dur: 3.9 },
  { id: 's6', cx: 1210, cy: 680, r: 6, delay: 1.3, dur: 3.2 },
  { id: 's7', cx: 830, cy: 520, r: 8, delay: 2.7, dur: 4.6 },
  { id: 's8', cx: 1380, cy: 580, r: 7, delay: 1.9, dur: 4.0 },
];

export default function AnimatedConfirmScene({ src }) {
  const bannerRef = useRef(null);

  const { scrollYProgress: bannerScroll } = useScroll({
    target: bannerRef,
    offset: ['start start', 'end start'],
  });
  const smoothBanner = useSpring(bannerScroll, {
    stiffness: 95,
    damping: 18,
    restDelta: 0.001,
  });
  const bannerScale = useTransform(smoothBanner, [0, 1], [1, 1.24]);
  const bannerY = useTransform(smoothBanner, [0, 1], [0, -56]);
  const bannerRotate = useTransform(smoothBanner, [0, 1], [0, 2.4]);
  const bannerOpacity = useTransform(smoothBanner, [0, 0.82, 1], [1, 0.85, 0.3]);

  return (
    <motion.div
      ref={bannerRef}
      className="confirm-banner-wrap"
      initial={{
        opacity: 0,
        scale: 0.62,
        y: 68,
        rotate: -3.5,
        filter: 'blur(14px)',
      }}
      animate={{
        opacity: 1,
        scale: 1,
        y: 0,
        rotate: 0,
        filter: 'blur(0px)',
      }}
      transition={{ type: 'spring', stiffness: 88, damping: 11 }}
    >
      <motion.div
        className="confirm-scene-motion"
        style={{
          scale: bannerScale,
          y: bannerY,
          rotate: bannerRotate,
          opacity: bannerOpacity,
        }}
      >
        <motion.div
          className="confirm-scene-lock"
          animate={{
            scale: [1, 1.045, 1.015, 1.04, 1],
            x: [0, 6, -4, 3, 0],
            y: [0, -5, -2, -6, 0],
          }}
          transition={{
            duration: 9,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <img
            src={src}
            alt="Mufasa, Sarabi y Rafiki sosteniendo al pequeño Simba"
            className="confirm-scene-img"
          />

          {/* Capa SVG 1:1 (1920x1080): parpadeo natural de los 4 personajes + rayos de sol y destellos mágicos */}
          <svg
            className="confirm-scene-svg"
            viewBox="0 0 1920 1080"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="mufasaLid" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#D46A10" />
                <stop offset="65%" stopColor="#E77917" />
                <stop offset="100%" stopColor="#F18D26" />
              </linearGradient>
              <linearGradient id="rafikiLid" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#2F2C3C" />
                <stop offset="65%" stopColor="#453A44" />
                <stop offset="100%" stopColor="#58474E" />
              </linearGradient>
              <linearGradient id="sarabiLid" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#DA8C4E" />
                <stop offset="100%" stopColor="#C17440" />
              </linearGradient>
              <linearGradient id="babySimbaLid" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#DF7E13" />
                <stop offset="65%" stopColor="#F1941E" />
                <stop offset="100%" stopColor="#F9AB30" />
              </linearGradient>
              <linearGradient id="savannahRay" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFF7C2" stopOpacity="0" />
                <stop offset="45%" stopColor="#FCEB34" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#FA9612" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="simbaHalo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFF9C4" stopOpacity="0.48" />
                <stop offset="55%" stopColor="#FA9612" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#FA9612" stopOpacity="0" />
              </radialGradient>

              {/* Contornos exactos 1:1 de cada ojo en rey leon confirmacion2.jpg (1920x1080) */}
              <clipPath id="mufasaLeftEye">
                <path d="M 544 307 C 556 286, 582 278, 606 293 C 610 307, 600 322, 582 325 C 562 327, 548 318, 544 307 Z" />
              </clipPath>
              <clipPath id="mufasaRightEye">
                <path d="M 702 297 C 706 280, 720 276, 727 291 C 729 308, 722 323, 710 322 C 703 319, 701 308, 702 297 Z" />
              </clipPath>
              <clipPath id="rafikiLeftEye">
                <path d="M 917 434 C 920 416, 938 412, 948 428 C 953 444, 945 460, 931 460 C 920 458, 915 446, 917 434 Z" />
              </clipPath>
              <clipPath id="rafikiRightEye">
                <path d="M 972 465 C 979 448, 999 447, 1011 463 C 1014 479, 1002 490, 987 488 C 974 486, 969 476, 972 465 Z" />
              </clipPath>
              <clipPath id="sarabiEye">
                <path d="M 1338 472 C 1351 446, 1378 424, 1403 422 C 1401 444, 1383 466, 1358 473 C 1347 476, 1340 475, 1338 472 Z" />
              </clipPath>
              <clipPath id="babySimbaLeftEye">
                <path d="M 1126 668 C 1130 652, 1148 649, 1157 662 C 1161 676, 1152 689, 1139 688 C 1128 686, 1124 677, 1126 668 Z" />
              </clipPath>
              <clipPath id="babySimbaRightEye">
                <path d="M 1185 724 C 1192 706, 1214 705, 1225 720 C 1229 736, 1216 747, 1201 744 C 1188 742, 1182 733, 1185 724 Z" />
              </clipPath>
            </defs>

            {/* Resplandor cálido respirando detrás del pequeño Simba */}
            <motion.circle
              cx="1120"
              cy="755"
              r="210"
              fill="url(#simbaHalo)"
              animate={{
                r: [180, 235, 180],
                opacity: [0.35, 0.82, 0.35],
              }}
              transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            />

            {/* Rayos suaves de sol cruzando el cielo */}
            <motion.polygon
              points="760,0 1090,0 1440,1080 1020,1080"
              fill="url(#savannahRay)"
              animate={{
                opacity: [0.18, 0.62, 0.18],
                x: [-45, 55, -45],
              }}
              transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
            />

            {/* MUFASA - Parpadeo */}
            <g clipPath="url(#mufasaLeftEye)">
              <g className="scene-eyelid eyelid-mufasa">
                <rect x="540" y="276" width="74" height="54" fill="url(#mufasaLid)" />
                <path
                  d="M 544 316 Q 576 329 608 310"
                  fill="none"
                  stroke="#2B1208"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
              </g>
            </g>
            <g clipPath="url(#mufasaRightEye)">
              <g className="scene-eyelid eyelid-mufasa">
                <rect x="698" y="274" width="34" height="54" fill="url(#mufasaLid)" />
                <path
                  d="M 702 314 Q 715 324 728 312"
                  fill="none"
                  stroke="#2B1208"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </g>
            </g>

            {/* RAFIKI - Parpadeo */}
            <g clipPath="url(#rafikiLeftEye)">
              <g className="scene-eyelid eyelid-rafiki">
                <rect x="912" y="410" width="44" height="54" fill="url(#rafikiLid)" />
                <path
                  d="M 916 450 Q 934 460 950 448"
                  fill="none"
                  stroke="#1C1418"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                />
              </g>
            </g>
            <g clipPath="url(#rafikiRightEye)">
              <g className="scene-eyelid eyelid-rafiki">
                <rect x="968" y="444" width="48" height="48" fill="url(#rafikiLid)" />
                <path
                  d="M 972 478 Q 992 490 1012 478"
                  fill="none"
                  stroke="#1C1418"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                />
              </g>
            </g>

            {/* SARABI - Parpadeo */}
            <g clipPath="url(#sarabiEye)">
              <g className="scene-eyelid eyelid-sarabi">
                <rect x="1334" y="418" width="74" height="60" fill="url(#sarabiLid)" />
                <path
                  d="M 1340 470 Q 1372 464 1402 434"
                  fill="none"
                  stroke="#2B1208"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
              </g>
            </g>

            {/* SIMBA BEBÉ - Parpadeo doble */}
            <g clipPath="url(#babySimbaLeftEye)">
              <g className="scene-eyelid eyelid-baby-simba">
                <rect x="1122" y="648" width="40" height="44" fill="url(#babySimbaLid)" />
                <path
                  d="M 1126 680 Q 1142 689 1158 678"
                  fill="none"
                  stroke="#2B1208"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
              </g>
            </g>
            <g clipPath="url(#babySimbaRightEye)">
              <g className="scene-eyelid eyelid-baby-simba">
                <rect x="1181" y="702" width="48" height="46" fill="url(#babySimbaLid)" />
                <path
                  d="M 1185 736 Q 1205 746 1225 734"
                  fill="none"
                  stroke="#2B1208"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                />
              </g>
            </g>

            {/* Destellos dorados flotantes alrededor de Simba */}
            {SPARKLES.map((sp) => (
              <motion.g
                key={sp.id}
                initial={{ opacity: 0, y: 24, scale: 0.4 }}
                animate={{
                  opacity: [0, 0.95, 0.75, 0],
                  y: [24, -46, -110],
                  scale: [0.35, 1.15, 0.5],
                  rotate: [0, 45, 90],
                }}
                transition={{
                  duration: sp.dur,
                  repeat: Infinity,
                  delay: sp.delay,
                  ease: 'easeInOut',
                }}
                style={{ transformOrigin: `${sp.cx}px ${sp.cy}px` }}
              >
                <path
                  d={`M ${sp.cx} ${sp.cy - sp.r} Q ${sp.cx} ${sp.cy} ${sp.cx + sp.r} ${sp.cy} Q ${sp.cx} ${sp.cy} ${sp.cx} ${sp.cy + sp.r} Q ${sp.cx} ${sp.cy} ${sp.cx - sp.r} ${sp.cy} Q ${sp.cx} ${sp.cy} ${sp.cx} ${sp.cy - sp.r} Z`}
                  fill="#FFF9C4"
                  stroke="#FCEB34"
                  strokeWidth="1.5"
                />
              </motion.g>
            ))}
          </svg>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
