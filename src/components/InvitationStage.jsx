import { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import BlinkingSimba from "./BlinkingSimba";
import Countdown from "./Countdown";
import CustomVideoPlayer from "./CustomVideoPlayer";
import EventDetails from "./EventDetails";

const SILK_EASE = [0.22, 1, 0.36, 1];

function TypewriterBabyName({ name, visible }) {
  const headingRef = useRef(null);
  const hasPlayedOnceRef = useRef(false);
  const isInView = useInView(headingRef, { once: false, amount: 0.3 });

  const letters = Array.from(name);
  const [typedCount, setTypedCount] = useState(0);
  const [showCursor, setShowCursor] = useState(true);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    if (!visible || !isInView) {
      setTypedCount(0);
      setShowCursor(true);
      setIsFinished(false);
      return undefined;
    }

    let intervalId = null;
    let hideCursorId = null;
    const initialDelay = hasPlayedOnceRef.current ? 90 : 480;
    hasPlayedOnceRef.current = true;

    const startDelayId = setTimeout(() => {
      let index = 0;
      intervalId = setInterval(() => {
        index += 1;
        setTypedCount(index);
        if (index >= letters.length) {
          clearInterval(intervalId);
          setIsFinished(true);
          hideCursorId = setTimeout(() => setShowCursor(false), 900);
        }
      }, 125);
    }, initialDelay);

    return () => {
      clearTimeout(startDelayId);
      if (intervalId) clearInterval(intervalId);
      if (hideCursorId) clearTimeout(hideCursorId);
    };
  }, [visible, isInView, letters.length]);

  return (
    <motion.h1
      ref={headingRef}
      className="inv-baby-name inv-baby-name-typing"
      aria-label={name}
      animate={
        isFinished
          ? {
              x: [0, -6, 6, -4.5, 4.5, -2, 2, 0],
              rotate: [0, -3.5, 3.5, -2.4, 2.4, -1, 1, 0],
              scale: [1, 1.07, 1.03, 1.06, 1.02, 1],
            }
          : { x: 0, rotate: 0, scale: 1 }
      }
      transition={
        isFinished
          ? {
              duration: 0.75,
              ease: "easeInOut",
              repeat: Infinity,
              repeatDelay: 5,
            }
          : { duration: 0.2 }
      }
    >
      <span aria-hidden="true">
        {letters.slice(0, typedCount).map((char, idx) => (
          <motion.span
            key={`${char}-${idx}`}
            className="baby-name-char"
            initial={{
              opacity: 0,
              y: 12,
              rotate: idx % 2 === 0 ? -8 : 8,
              filter: "blur(4px)",
            }}
            animate={{ opacity: 1, y: 0, rotate: 0, filter: "blur(0px)" }}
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
    </motion.h1>
  );
}

function GuestPersonalBanner({ guest }) {
  const bannerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: bannerRef,
    offset: ["start 94%", "end 8%"],
  });
  const smoothBanner = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 22,
    restDelta: 0.001,
  });

  // Desvanecimiento progresivo continuo al hacer scroll (hacia abajo y hacia arriba)
  const bannerOpacity = useTransform(smoothBanner, [0, 0.24, 0.72, 1], [0, 1, 1, 0]);
  const bannerScale = useTransform(smoothBanner, [0, 0.26, 0.72, 1], [0.76, 1, 1, 0.8]);
  const bannerY = useTransform(smoothBanner, [0, 0.26, 0.72, 1], [54, 0, 0, -48]);
  const bannerRotateX = useTransform(smoothBanner, [0, 0.26, 0.72, 1], [18, 0, 0, -16]);
  const bannerFilter = useTransform(
    smoothBanner,
    [0, 0.24, 0.74, 1],
    ["blur(10px)", "blur(0px)", "blur(0px)", "blur(9px)"],
  );

  return (
    <motion.div
      ref={bannerRef}
      className="guest-personal-banner"
      role="region"
      aria-label="Invitación personalizada"
      style={{
        opacity: bannerOpacity,
        scale: bannerScale,
        y: bannerY,
        rotateX: bannerRotateX,
        filter: bannerFilter,
        transformPerspective: 900,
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
          {/\bfamilia\b/i.test(guest.name || "")
            ? "para compartir con ustedes este día tan especial"
            : "para que nos acompañes en este día tan especial"}
        </p>
      )}
      {guest.message && (
        <p className="guest-banner-message">{guest.message}</p>
      )}
    </motion.div>
  );
}

function InvitationTopContent({ config, guest, visible }) {
  const heroTitleRef = useRef(null);
  const storyRef = useRef(null);

  // Desvanecimiento continuo ligado al scroll para el bloque de título (kicker + SANTIAGO + papás)
  const { scrollYProgress: heroTitleScroll } = useScroll({
    target: heroTitleRef,
    offset: ["start 92%", "end 8%"],
  });
  const smoothHeroTitle = useSpring(heroTitleScroll, {
    stiffness: 110,
    damping: 22,
    restDelta: 0.001,
  });
  const heroTitleOpacity = useTransform(smoothHeroTitle, [0, 0.22, 0.72, 1], [0, 1, 1, 0]);
  const heroTitleScale = useTransform(smoothHeroTitle, [0, 0.24, 0.72, 1], [0.8, 1, 1, 0.82]);
  const heroTitleY = useTransform(smoothHeroTitle, [0, 0.24, 0.72, 1], [44, 0, 0, -46]);
  const heroTitleFilter = useTransform(
    smoothHeroTitle,
    [0, 0.22, 0.74, 1],
    ["blur(10px)", "blur(0px)", "blur(0px)", "blur(9px)"],
  );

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
  const storyScale = useTransform(smoothStory, [0, 0.5, 1], [0.64, 1.2, 0.8]);
  const storyY = useTransform(smoothStory, [0, 0.5, 1], [104, 0, -84]);
  const storyRotate = useTransform(smoothStory, [0, 0.5, 1], [-7.5, 0, 5.5]);
  const storyOpacity = useTransform(
    smoothStory,
    [0, 0.28, 0.84, 1],
    [0.06, 1, 1, 0.55],
  );
  const storyGlowOpacity = useTransform(
    smoothStory,
    [0, 0.5, 1],
    [0.04, 1, 0.1],
  );
  const storyGlowScale = useTransform(
    smoothStory,
    [0, 0.5, 1],
    [0.55, 1.4, 0.7],
  );

  return (
    <>
      {/* HERO CON IMAGEN 1: REY LEÓN (SIN BORDE, DIFUMINADO, PARPADEO Y PARALLAX) */}
      <header className="inv-hero">
        <motion.p
          className="inv-quote"
          initial={{ opacity: 0, y: 34, scale: 0.9, filter: "blur(8px)" }}
          whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.72, ease: SILK_EASE }}
        >
          “El nacimiento de nuestro rey se acerca y con mucha ilusión esperamos
          su llegada”
        </motion.p>

        <BlinkingSimba src={config.images.hero} visible={visible} />

        <motion.div
          ref={heroTitleRef}
          style={{
            position: "relative",
            opacity: heroTitleOpacity,
            scale: heroTitleScale,
            y: heroTitleY,
            filter: heroTitleFilter,
            willChange: "transform, opacity, filter",
          }}
        >
          <motion.p
            className="inv-kicker"
            initial={{ opacity: 0, y: 28, scale: 0.9 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.65, delay: 0.08, ease: SILK_EASE }}
          >
            Te invitamos al Baby Shower de
          </motion.p>

          <TypewriterBabyName name={config.babyName} visible={visible} />

          <motion.p
            className="inv-parents"
            initial={{ opacity: 0, y: 30, scale: 0.9, filter: "blur(8px)" }}
            whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.72, delay: 0.12, ease: SILK_EASE }}
          >
            Con todo nuestro amor, <span>{config.parentsName}</span>
          </motion.p>
        </motion.div>

        {/* Tarjeta personalizada según la URL con desvanecimiento ligado al scroll */}
        {guest.isPersonalized && <GuestPersonalBanner guest={guest} />}

        <div className="savannah-divider" aria-hidden="true">
          <motion.span
            style={{ transformOrigin: "right center" }}
            initial={{ scaleX: 0, opacity: 0 }}
            whileInView={{ scaleX: 1, opacity: 1 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.85, delay: 0.08, ease: SILK_EASE }}
          />
          <motion.svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            initial={{ scale: 0.25, rotate: -45, opacity: 0 }}
            whileInView={{ scale: 1, rotate: 0, opacity: 1 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{
              type: "spring",
              stiffness: 170,
              damping: 12,
              delay: 0.14,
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
            whileInView={{ scaleX: 1, opacity: 1 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.85, delay: 0.08, ease: SILK_EASE }}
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
          initial={{ opacity: 0, y: 40, scale: 0.86, filter: "blur(8px)" }}
          whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.78, ease: SILK_EASE }}
        >
          Celebramos con inmensa alegría la llegada de un nuevo miembro a
          nuestra manada.
        </motion.p>
      </section>
    </>
  );
}

function InvitationBottomContent({ config, onGoToConfirmation }) {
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
  const footerX = useTransform(smoothFooter, [0, 1], [-92, 0]);
  const footerY = useTransform(smoothFooter, [0, 1], [100, 0]);
  const footerRotate = useTransform(smoothFooter, [0, 1], [-12, 0]);
  const footerScale = useTransform(smoothFooter, [0, 1], [0.64, 1]);

  return (
    <>
      {/* CUENTA REGRESIVA */}
      <Countdown targetISO={config.eventDateISO} />

      {/* DETALLES DEL EVENTO */}
      <EventDetails config={config} />

      {/* ACCESO A LA PÁGINA DE CONFIRMACIÓN Y LISTA DE REGALOS */}
      {onGoToConfirmation && (
        <motion.section
          className="inv-rsvp-cta-section"
          aria-label="Confirmar asistencia y lista de regalos"
          initial={{ opacity: 0, y: 28, scale: 0.94 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.7, ease: SILK_EASE }}
        >
          <div className="inv-rsvp-cta-card">
            <p className="inv-kicker">Tu presencia es muy importante</p>
            <h2 className="section-heading">Confirmación y Regalos</h2>
            <p className="inv-rsvp-cta-text">
              Confirma tu asistencia y descubre nuestras listas de regalos para
              la llegada de {config.babyName}.
            </p>
            <motion.button
              type="button"
              className="btn btn-sun"
              onClick={onGoToConfirmation}
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 320, damping: 18 }}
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
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Confirmar asistencia y ver regalos
            </motion.button>
          </div>
        </motion.section>
      )}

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
          initial={{ opacity: 0, y: 36, scale: 0.86, filter: "blur(8px)" }}
          whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.78, ease: SILK_EASE }}
        >
          “Hakuna Matata · Que la alegría te acompañe siempre”
        </motion.p>
        <motion.p
          className="footer-sign"
          initial={{ opacity: 0, y: 28, scale: 0.9 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.25 }}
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
  onGoToConfirmation,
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

            {visible && (
              <InvitationBottomContent
                config={config}
                onGoToConfirmation={onGoToConfirmation}
              />
            )}
          </div>
        </article>
      </div>
    </main>
  );
}
