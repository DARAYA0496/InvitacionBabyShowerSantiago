import { motion, useScroll, useSpring, useTransform } from 'framer-motion';

const LEAF_SRC = '/assets/jungle-leaves-transparent.png';

/**
 * Fondo panorámico de hojas tropicales ancladas a los bordes.
 * - En el sobre (active=false): permanecen fijas en sus esquinas con brisa muy suave.
 * - En la invitación (active=true): parallax sutil lateral/rotacional sin despegarse
 *   nunca de los bordes superior o inferior de la pantalla.
 */
export default function JungleBackdrop({ active = false }) {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 26,
    restDelta: 0.001,
  });

  // Esquinas superiores: apertura lateral y rotación más visibles (sin despegarse del borde)
  const topLeftX = useTransform(smoothProgress, [0, 1], [0, active ? -24 : 0]);
  const topRightX = useTransform(smoothProgress, [0, 1], [0, active ? 24 : 0]);
  const topLeftRotate = useTransform(smoothProgress, [0, 1], [0, active ? -4.8 : 0]);
  const topRightRotate = useTransform(smoothProgress, [0, 1], [0, active ? 4.8 : 0]);

  // Laterales medios: parallax vertical y apertura lateral más perceptibles
  const midY = useTransform(smoothProgress, [0, 1], [0, active ? -48 : 0]);
  const midLeftX = useTransform(smoothProgress, [0, 1], [0, active ? -24 : 0]);
  const midRightX = useTransform(smoothProgress, [0, 1], [0, active ? 24 : 0]);

  // Esquinas inferiores: ancladas abajo (y=0), con apertura lateral y rotación más notorias
  const bottomLeftX = useTransform(smoothProgress, [0, 1], [0, active ? -24 : 0]);
  const bottomRightX = useTransform(smoothProgress, [0, 1], [0, active ? 24 : 0]);
  const bottomLeftRotate = useTransform(smoothProgress, [0, 1], [0, active ? 5 : 0]);
  const bottomRightRotate = useTransform(smoothProgress, [0, 1], [0, active ? -5 : 0]);

  return (
    <>
      <div className="jungle-backdrop" aria-hidden="true">
        <motion.div
          className="bg-leaf-layer"
          style={{ y: midY, x: midLeftX }}
        >
          <motion.div
            className="bg-leaf-breeze"
            animate={{ rotate: [0, 2.6, -1.8, 0], y: [0, 7, -5, 0] }}
            transition={{ duration: 10.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <img src={LEAF_SRC} alt="" className="bg-leaf bg-leaf-ml" />
          </motion.div>
        </motion.div>

        <motion.div
          className="bg-leaf-layer"
          style={{ y: midY, x: midRightX }}
        >
          <motion.div
            className="bg-leaf-breeze"
            animate={{ rotate: [0, -2.6, 1.8, 0], y: [0, -7, 5, 0] }}
            transition={{ duration: 9.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <img src={LEAF_SRC} alt="" className="bg-leaf bg-leaf-mr" />
          </motion.div>
        </motion.div>
      </div>

      {/* Hojas superiores e inferiores en primer plano por encima del sobre y de la invitación */}
      <div className="jungle-foreground-bottom" aria-hidden="true">
        <motion.div
          className="bg-leaf-layer"
          style={{ x: topLeftX, rotate: topLeftRotate }}
        >
          <motion.div
            className="bg-leaf-breeze"
            animate={{ rotate: [0, 2.2, -1.4, 0], x: [0, 6, -4, 0] }}
            transition={{ duration: 8.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <img src={LEAF_SRC} alt="" className="bg-leaf bg-leaf-tl" />
          </motion.div>
        </motion.div>

        <motion.div
          className="bg-leaf-layer"
          style={{ x: topRightX, rotate: topRightRotate }}
        >
          <motion.div
            className="bg-leaf-breeze"
            animate={{ rotate: [0, -2.2, 1.4, 0], x: [0, -6, 4, 0] }}
            transition={{ duration: 9.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <img src={LEAF_SRC} alt="" className="bg-leaf bg-leaf-tr" />
          </motion.div>
        </motion.div>

        <motion.div
          className="bg-leaf-layer"
          style={{ x: bottomLeftX, rotate: bottomLeftRotate }}
        >
          <motion.div
            className="bg-leaf-breeze"
            animate={{ rotate: [0, 2, -1.5, 0], x: [0, 6, -4, 0] }}
            transition={{ duration: 8.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <img src={LEAF_SRC} alt="" className="bg-leaf bg-leaf-bl" />
          </motion.div>
        </motion.div>

        <motion.div
          className="bg-leaf-layer"
          style={{ x: bottomRightX, rotate: bottomRightRotate }}
        >
          <motion.div
            className="bg-leaf-breeze"
            animate={{ rotate: [0, -2, 1.5, 0], x: [0, -6, 4, 0] }}
            transition={{ duration: 9.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <img src={LEAF_SRC} alt="" className="bg-leaf bg-leaf-br" />
          </motion.div>
        </motion.div>
      </div>
    </>
  );
}
