import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';

export default function CustomVideoPlayer({
  videoSrc,
  startSeconds = 0,
  skipFromSeconds = null,
  skipToSeconds = null,
  posterImage,
  autoPlay,
  preloadTrigger = false,
}) {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(startSeconds);
  const [hasStartedPlayback, setHasStartedPlayback] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 95%', 'start 55%'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  // Scroll Morphing dramático: de silueta ovalada compacta con inclinación 3D al formato difuminado completo
  const frameScale = useTransform(smoothScroll, [0, 1], [0.6, 1]);
  const frameY = useTransform(smoothScroll, [0, 1], [108, 0]);
  const frameRotateX = useTransform(smoothScroll, [0, 1], [22, 0]);
  const frameOpacity = useTransform(smoothScroll, [0, 0.45, 1], [0.06, 0.82, 1]);
  const mediaRadius = useTransform(smoothScroll, [0, 1], [190, 36]);
  const glowScale = useTransform(smoothScroll, [0, 1], [0.5, 1.32]);
  const glowOpacity = useTransform(smoothScroll, [0, 1], [0.08, 1]);

  const hasSkipWindow =
    skipFromSeconds != null &&
    skipToSeconds != null &&
    skipToSeconds > skipFromSeconds;

  // Forzar precarga temprana solo si el navegador aún no ha iniciado la descarga
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !preloadTrigger) return;
    if (video.readyState === 0) {
      video.load();
    }
  }, [preloadTrigger]);

  // Observar la sección del video SOLO después de abrir el sobre y asentar el layout real
  useEffect(() => {
    if (!autoPlay) {
      setHasStartedPlayback(false);
      return undefined;
    }

    if (hasStartedPlayback) return undefined;

    let observer = null;
    const attachTimer = setTimeout(() => {
      const target = sectionRef.current;
      if (!target) return;

      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry && entry.isIntersecting) {
            setHasStartedPlayback(true);
            observer?.disconnect();
          }
        },
        { threshold: 0.35 }
      );

      observer.observe(target);
    }, 350);

    return () => {
      clearTimeout(attachTimer);
      observer?.disconnect();
    };
  }, [autoPlay, hasStartedPlayback]);

  // Reproducción automática desde startSeconds (0:00) con fade-in suave al aparecer la sección
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    if (!autoPlay || !hasStartedPlayback) {
      video.pause();
      video.volume = 1;
      if (video.readyState >= 1) {
        video.currentTime = startSeconds;
      }
      setCurrentTime(startSeconds);
      setIsPlaying(false);
      return undefined;
    }

    let cancelled = false;
    let fadeRafId = null;

    const fadeInVideoVolume = (durationMs = 1800) => {
      const startTime = performance.now();
      video.volume = 0;

      const step = (now) => {
        if (cancelled) return;
        const progress = Math.min(1, (now - startTime) / durationMs);
        // Curva suave complementaria al fade-out de "Ciclo sin fin"
        const eased = 0.5 * (1 - Math.cos(Math.PI * progress));
        video.volume = Math.min(1, eased);
        if (progress < 1) {
          fadeRafId = requestAnimationFrame(step);
        } else {
          fadeRafId = null;
        }
      };

      fadeRafId = requestAnimationFrame(step);
    };

    const startPlayback = async () => {
      if (video.readyState >= 1 && video.currentTime < startSeconds) {
        video.currentTime = startSeconds;
      }
      try {
        video.muted = false;
        video.volume = 0;
        await video.play();
        if (!cancelled) {
          setIsMuted(false);
          setIsPlaying(true);
          fadeInVideoVolume(1800);
        }
      } catch {
        try {
          video.muted = true;
          video.volume = 1;
          await video.play();
          if (!cancelled) {
            setIsMuted(true);
            setIsPlaying(true);
          }
        } catch {
          if (!cancelled) {
            setIsPlaying(false);
          }
        }
      }
    };

    startPlayback();

    return () => {
      cancelled = true;
      if (fadeRafId) {
        cancelAnimationFrame(fadeRafId);
      }
    };
  }, [autoPlay, hasStartedPlayback, startSeconds]);

  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video) return;
    if (!hasStartedPlayback) {
      setHasStartedPlayback(true);
    }
    if (video.paused) {
      try {
        video.volume = 1;
        await video.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = (e) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && video.paused) {
      video.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const handleTimeUpdate = (e) => {
    const vid = e.currentTarget;
    const time = vid.currentTime || 0;
    if (hasSkipWindow && time >= skipFromSeconds && time < skipToSeconds) {
      vid.currentTime = skipToSeconds;
      setCurrentTime(skipToSeconds);
      return;
    }
    setCurrentTime(time);
  };

  return (
    <section
      ref={sectionRef}
      className="inv-section video-section"
      aria-label="Video especial de la invitación"
    >
      <motion.p
        key={`kicker-${autoPlay ? 'open' : 'closed'}`}
        className="inv-kicker"
        initial={{ opacity: 0, y: 26, scale: 0.9 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: false, amount: 0.25 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        Un momento especial
      </motion.p>
      <motion.h2
        key={`heading-${autoPlay ? 'open' : 'closed'}`}
        className="section-heading"
        initial={{ opacity: 0, y: 34, scale: 0.88, filter: 'blur(8px)' }}
        whileInView={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
        viewport={{ once: false, amount: 0.25 }}
        transition={{ duration: 0.72, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
      >
        Nuestra Historia Comienza
      </motion.h2>

      <motion.div
        className={`cinema-frame ${isPlaying ? 'is-playing' : ''}`}
        style={{
          scale: frameScale,
          y: frameY,
          rotateX: frameRotateX,
          opacity: frameOpacity,
          transformPerspective: 900,
        }}
        onClick={togglePlay}
        role="button"
        tabIndex={0}
        aria-label={isPlaying ? 'Pausar video' : 'Reproducir video'}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            togglePlay();
          }
        }}
      >
        <motion.div
          className="cinema-ambient-glow"
          style={{ scale: glowScale, opacity: glowOpacity }}
          aria-hidden="true"
        />

        <motion.div
          className="cinema-media-feather"
          style={{ borderRadius: mediaRadius }}
        >
          <video
            ref={videoRef}
            className="cinema-native-video"
            src={encodeURI(videoSrc)}
            playsInline
            preload="auto"
            onLoadedMetadata={(e) => {
              const vid = e.currentTarget;
              if (startSeconds > 0 && vid.currentTime < startSeconds) {
                vid.currentTime = startSeconds;
                setCurrentTime(startSeconds);
              }
            }}
            onTimeUpdate={handleTimeUpdate}
            onEnded={(e) => {
              const vid = e.currentTarget;
              vid.currentTime = startSeconds;
              setCurrentTime(startSeconds);
              vid.play().catch(() => {});
            }}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          />

          {/* Portada suave visible solo cuando el video está pausado */}
          <div className={`cinema-poster ${isPlaying ? 'is-hidden' : ''}`}>
            {posterImage && (
              <img
                src={posterImage}
                alt=""
                className="cinema-poster-art"
                aria-hidden="true"
              />
            )}
            <div className="cinema-poster-scrim" aria-hidden="true" />
            <div className="cinema-play-wrap">
              <span className="cinema-play-btn" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
              </span>
              <span className="cinema-play-label">
                {currentTime > 0 ? 'Continuar video' : 'Reproducir video'}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Botón destacado para activar audio si el navegador inició silenciado */}
        {isPlaying && isMuted && (
          <motion.button
            type="button"
            className="cinema-unmute-pill"
            onClick={toggleMute}
            aria-label="Activar sonido del video"
            initial={{ opacity: 0, scale: 0.85, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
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
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
            <span>Activar sonido</span>
          </motion.button>
        )}
      </motion.div>
    </section>
  );
}
