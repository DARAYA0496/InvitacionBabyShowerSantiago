import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import BlinkingSimba from "./BlinkingSimba";
import Countdown from "./Countdown";
import CustomVideoPlayer from "./CustomVideoPlayer";
import EventDetails from "./EventDetails";

const SILK_EASE = [0.22, 1, 0.36, 1];

function TypewriterBabyName({ name, visible }) {
  const letters = Array.from(name);
  const [typedCount, setTypedCount] = useState(0);
  const [showCursor, setShowCursor] = useState(true);

  useEffect(() => {
    if (!visible) {
      setTypedCount(0);
      setShowCursor(true);
      return undefined;
    }

    let intervalId = null;
    let hideCursorId = null;

    const startDelayId = setTimeout(() => {
      let index = 0;
      intervalId = setInterval(() => {
        index += 1;
        setTypedCount(index);
        if (index >= letters.length) {
          clearInterval(intervalId);
          hideCursorId = setTimeout(() => setShowCursor(false), 900);
        }
      }, 135);
    }, 520);

    return () => {
      clearTimeout(startDelayId);
      if (intervalId) clearInterval(intervalId);
      if (hideCursorId) clearTimeout(hideCursorId);
    };
  }, [visible, letters.length]);

  return (
    <h1 className="inv-baby-name inv-baby-name-typing" aria-label={name}>
      <span aria-hidden="true">
        {letters.slice(0, typedCount).map((char, idx) => (
          <motion.span
            key={`${char}-${idx}`}
            className="baby-name-char"
            initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.24, ease: SILK_EASE }}
          >
            {char === " " ? "\u00A0" : char}
          </motion.span>
        ))}
        {showCursor && (
          <motion.span
            className="baby-name-cursor"
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 0.75, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
      </span>
    </h1>
  );
}

function InvitationTopContent({ config, guest, visible }) {
  const storyRef = useRef(null);

  // Scroll Morphing & Parallax para la escena de La Roca del Rey
  const { scrollYProgress: storyScroll } = useScroll({
    target: storyRef,
    offset: ["start end", "end start"],
  });
  const smoothStory = useSpring(storyScroll, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });
  const storyScale = useTransform(smoothStory, [0, 0.5, 1], [0.82, 1.09, 0.92]);
  const storyY = useTransform(smoothStory, [0, 0.5, 1], [52, 0, -42]);
  const storyRotate = useTransform(smoothStory, [0, 0.5, 1], [-2.4, 0, 1.8]);
  const storyOpacity = useTransform(
    smoothStory,
    [0, 0.28, 0.84, 1],
    [0.2, 1, 1, 0.78],
  );
  const storyGlowOpacity = useTransform(
    smoothStory,
    [0, 0.5, 1],
    [0.12, 1, 0.2],
  );
  const storyGlowScale = useTransform(
    smoothStory,
    [0, 0.5, 1],
    [0.78, 1.16, 0.86],
  );

  return (
    <>
      {/* HERO CON IMAGEN 1: REY LEÓN (SIN BORDE, DIFUMINADO, PARPADEO Y PARALLAX) */}
      <header className="inv-hero">
        <motion.p
          className="inv-quote"
          initial={{ opacity: 0, y: 14 }}
          animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          transition={{ duration: 0.7, delay: 0.08, ease: SILK_EASE }}
        >
          “El nacimiento de nuestro rey se acerca y con mucha ilusión esperamos
          su llegada”
        </motion.p>

        <BlinkingSimba src={config.images.hero} visible={visible} />

        <motion.p
          className="inv-kicker"
          initial={{ opacity: 0, y: 14 }}
          animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          transition={{ duration: 0.65, delay: 0.34, ease: SILK_EASE }}
        >
          Te invitamos al Baby Shower de
        </motion.p>

        <TypewriterBabyName name={config.babyName} visible={visible} />

        <motion.p
          className="inv-parents"
          initial={{ opacity: 0, y: 14, filter: "blur(5px)" }}
          animate={
            visible
              ? { opacity: 1, y: 0, filter: "blur(0px)" }
              : { opacity: 0, y: 14, filter: "blur(5px)" }
          }
          transition={{ duration: 0.72, delay: 0.6, ease: SILK_EASE }}
        >
          Con todo nuestro amor, <span>{config.parentsName}</span>
        </motion.p>

        {/* Tarjeta personalizada según la URL */}
        {guest.isPersonalized && (
          <motion.div
            className="guest-personal-banner"
            role="region"
            aria-label="Invitación personalizada"
            initial={{ opacity: 0, scale: 0.93, y: 18 }}
            animate={
              visible
                ? { opacity: 1, scale: 1, y: 0 }
                : { opacity: 0, scale: 0.93, y: 18 }
            }
            transition={{
              type: "spring",
              stiffness: 120,
              damping: 18,
              delay: 0.72,
            }}
          >
            <span className="guest-banner-label">Invitación especial para</span>
            <p className="guest-banner-name">{guest.name}</p>
            {guest.passes && (
              <p className="guest-banner-passes">
                Hemos reservado{" "}
                <strong>
                  {guest.passes} {guest.passes === 1 ? "lugar" : "lugares"}
                </strong>{" "}
                para {guest.passes === 1 ? "ti" : "ustedes"}
              </p>
            )}
            {guest.message && (
              <p className="guest-banner-message">{guest.message}</p>
            )}
          </motion.div>
        )}

        <div className="savannah-divider" aria-hidden="true">
          <motion.span
            style={{ transformOrigin: "right center" }}
            initial={{ scaleX: 0, opacity: 0 }}
            animate={
              visible ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }
            }
            transition={{ duration: 0.85, delay: 0.78, ease: SILK_EASE }}
          />
          <motion.svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            initial={{ scale: 0.5, rotate: -14, opacity: 0 }}
            animate={
              visible
                ? { scale: 1, rotate: 0, opacity: 1 }
                : { scale: 0.5, rotate: -14, opacity: 0 }
            }
            transition={{
              type: "spring",
              stiffness: 180,
              damping: 16,
              delay: 0.84,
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
          <motion.span
            style={{ transformOrigin: "left center" }}
            initial={{ scaleX: 0, opacity: 0 }}
            animate={
              visible ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }
            }
            transition={{ duration: 0.85, delay: 0.78, ease: SILK_EASE }}
          />
        </div>
      </header>

      {/* IMAGEN 2: PRESENTACIÓN EN LA ROCA DEL REY (PARALLAX + SCROLL MORPHING) */}
      <section
        ref={storyRef}
        className="inv-section story-scene"
        aria-label="Presentación del pequeño rey"
      >
        <div className="scene-illustration-frame">
          <motion.div
            className="scene-scroll-glow"
            style={{ opacity: storyGlowOpacity, scale: storyGlowScale }}
            aria-hidden="true"
          />
          <motion.img
            src={config.images.presentation}
            alt="Rafiki presentando al pequeño Simba junto a Mufasa, Sarabi, Zazú, Timón y Pumba"
            className="scene-illustration scene-crop-presentation"
            style={{
              scale: storyScale,
              y: storyY,
              rotate: storyRotate,
              opacity: storyOpacity,
            }}
          />
        </div>
        <motion.p
          className="scene-caption"
          initial={{ opacity: 0, y: 20, filter: "blur(4px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.78, ease: SILK_EASE }}
        >
          Celebramos con inmensa alegría la llegada de un nuevo miembro a
          nuestra manada.
        </motion.p>
      </section>
    </>
  );
}

function InvitationBottomContent({ config }) {
  const footerRef = useRef(null);

  // Parallax de despedida para Simba, Timón y Pumba
  const { scrollYProgress: footerScroll } = useScroll({
    target: footerRef,
    offset: ["start 98%", "start 76%"],
  });
  const smoothFooter = useSpring(footerScroll, {
    stiffness: 105,
    damping: 22,
    restDelta: 0.001,
  });
  const footerX = useTransform(smoothFooter, [0, 1], [-42, 0]);
  const footerY = useTransform(smoothFooter, [0, 1], [54, 0]);
  const footerRotate = useTransform(smoothFooter, [0, 1], [-5.5, 0]);
  const footerScale = useTransform(smoothFooter, [0, 1], [0.82, 1]);

  return (
    <>
      {/* CUENTA REGRESIVA */}
      <Countdown targetISO={config.eventDateISO} />

      {/* DETALLES DEL EVENTO */}
      <EventDetails config={config} />

      {/* IMAGEN 3 + PIE DE INVITACIÓN: HAKUNA MATATA (PARALLAX DE DESPEDIDA) */}
      <footer ref={footerRef} className="inv-footer">
        <div className="footer-illustration-frame">
          <motion.img
            src={config.images.hakunaMatata}
            alt="Simba junto a Timón y Pumba descansando sobre un tronco"
            className="footer-illustration footer-crop-trio"
            style={{
              x: footerX,
              y: footerY,
              rotate: footerRotate,
              scale: footerScale,
            }}
          />
        </div>
        <motion.p
          className="footer-quote"
          initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.78, ease: SILK_EASE }}
        >
          “Hakuna Matata · Que la alegría te acompañe siempre”
        </motion.p>
        <motion.p
          className="footer-sign"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.7, delay: 0.14, ease: SILK_EASE }}
        >
          Te esperamos con mucho cariño
        </motion.p>
      </footer>
    </>
  );
}

export default function InvitationStage({
  config,
  guest,
  visible,
  preloadTrigger = false,
}) {
  return (
    <main
      className={`invitation-stage ${visible ? "is-visible" : ""}`}
      id="invitation-stage"
      aria-hidden={!visible}
    >
      {/* Filtro SVG para borde orgánico quemado / gastado del pergamino */}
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
        <article className="invitation-sheet">
          {/* Capa de papel pergamino con bordes irregulares quemados y gastados */}
          <div className="parchment-paper-bg" aria-hidden="true" />
          <div className="parchment-grain" aria-hidden="true" />
          <div className="sheet-border" aria-hidden="true" />

          <div className="invitation-content">
            {visible && (
              <InvitationTopContent
                config={config}
                guest={guest}
                visible={visible}
              />
            )}

            {/* El video permanece montado desde el inicio para precargarse antes de abrir el sobre */}
            <CustomVideoPlayer
              videoSrc={config.videoSrc}
              startSeconds={config.videoStartSeconds}
              skipFromSeconds={config.videoSkipFromSeconds}
              skipToSeconds={config.videoSkipToSeconds}
              posterImage={config.images.presentation}
              autoPlay={visible}
              preloadTrigger={preloadTrigger}
            />

            {visible && <InvitationBottomContent config={config} />}
          </div>
        </article>
      </div>
    </main>
  );
}
