import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig, motion, useScroll, useSpring } from 'framer-motion';
import { INVITATION_CONFIG } from './config/invitationConfig';
import {
  buildPageUrl,
  getGuestFromUrl,
  isConfirmationRoute,
} from './utils/guestFromUrl';
import { playGentleChime } from './utils/sound';
import JungleBackdrop from './components/JungleBackdrop';
import SavannahParticles from './components/SavannahParticles';
import FloatingControls from './components/FloatingControls';
import WelcomeCurtain from './components/WelcomeCurtain';
import EnvelopeStage from './components/EnvelopeStage';
import InvitationStage from './components/InvitationStage';
import ConfirmationPage from './components/ConfirmationPage';

const INITIAL_ENVELOPE_STATE = {
  isOpening: false,
  sealBroken: false,
  flapOpen: false,
  flapBehind: false,
  cardRising: false,
  fadingOut: false,
  hidden: false,
};

export default function App() {
  const [locationState, setLocationState] = useState(() => ({
    pathname: window.location.pathname,
    search: window.location.search,
  }));

  const isConfirmPage = useMemo(
    () => isConfirmationRoute(locationState.pathname, locationState.search),
    [locationState]
  );

  const guest = useMemo(
    () => getGuestFromUrl(locationState.pathname, locationState.search),
    [locationState]
  );

  useEffect(() => {
    const handlePopState = () => {
      setLocationState({
        pathname: window.location.pathname,
        search: window.location.search,
      });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const [hasEntered, setHasEntered] = useState(false);
  const [envelopeState, setEnvelopeState] = useState(INITIAL_ENVELOPE_STATE);
  const [invitationVisible, setInvitationVisible] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [envelopeAudioBlocked, setEnvelopeAudioBlocked] = useState(false);
  const [burstCount, setBurstCount] = useState(0);

  const isAnimatingRef = useRef(false);
  const isOpenedRef = useRef(false);
  const timersRef = useRef([]);
  const envelopeAudioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const gainNodeRef = useRef(null);
  const mediaSourceRef = useRef(null);
  const audioStopTimerRef = useRef(null);
  const audioFadeRafRef = useRef(null);

  const { scrollYProgress } = useScroll();
  const smoothScrollProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn, delay) => {
    const id = setTimeout(fn, delay);
    timersRef.current.push(id);
  }, []);

  useEffect(() => {
    const base = isConfirmPage
      ? `Confirmar asistencia · Baby Shower de ${INVITATION_CONFIG.babyName}`
      : `Baby Shower de ${INVITATION_CONFIG.babyName} · El Rey León`;
    document.title = guest.isPersonalized ? `${guest.name} · ${base}` : base;
  }, [guest, isConfirmPage]);

  useEffect(() => {
    document.body.classList.toggle('locked', !isConfirmPage && !invitationVisible);
    return () => document.body.classList.remove('locked');
  }, [invitationVisible, isConfirmPage]);

  const cancelAudioFade = useCallback(() => {
    if (audioFadeRafRef.current) {
      cancelAnimationFrame(audioFadeRafRef.current);
      audioFadeRafRef.current = null;
    }
    if (audioStopTimerRef.current) {
      clearTimeout(audioStopTimerRef.current);
      audioStopTimerRef.current = null;
    }
  }, []);

  // Conecta el <audio> a un GainNode de Web Audio API para que el fade funcione también en iOS Safari
  const ensureAudioGraph = useCallback(() => {
    const audio = envelopeAudioRef.current;
    if (!audio) return null;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;

    if (!mediaSourceRef.current) {
      try {
        const source = ctx.createMediaElementSource(audio);
        const gain = ctx.createGain();
        gain.gain.value = 1;
        source.connect(gain);
        gain.connect(ctx.destination);
        mediaSourceRef.current = source;
        gainNodeRef.current = gain;
      } catch {
        return null;
      }
    }

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    return { ctx, gain: gainNodeRef.current };
  }, []);

  const stopEnvelopeAudio = useCallback(
    (fadeMs = 3200) => {
      cancelAudioFade();
      const audio = envelopeAudioRef.current;
      if (!audio) return;

      const graph =
        audioCtxRef.current && gainNodeRef.current
          ? { ctx: audioCtxRef.current, gain: gainNodeRef.current }
          : null;

      if (audio.paused || fadeMs <= 0) {
        audio.pause();
        audio.currentTime = 0;
        audio.volume = 1;
        if (graph) {
          const now = graph.ctx.currentTime;
          graph.gain.gain.cancelScheduledValues(now);
          graph.gain.gain.setValueAtTime(1, now);
        }
        setEnvelopeAudioBlocked(false);
        return;
      }

      if (graph) {
        const { ctx, gain } = graph;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        const now = ctx.currentTime;
        const durationSec = fadeMs / 1000;
        const currentGain = Math.max(0.05, Math.min(1, gain.gain.value || 1));

        // Curva gradual y perceptible: baja poco a poco durante toda la apertura del sobre hasta 0
        const curve = new Float32Array([
          currentGain,
          currentGain * 0.88,
          currentGain * 0.74,
          currentGain * 0.58,
          currentGain * 0.42,
          currentGain * 0.28,
          currentGain * 0.16,
          currentGain * 0.08,
          currentGain * 0.02,
          0,
        ]);

        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(currentGain, now);
        try {
          gain.gain.setValueCurveAtTime(curve, now, durationSec);
        } catch {
          gain.gain.linearRampToValueAtTime(0, now + durationSec);
        }

        audioStopTimerRef.current = setTimeout(() => {
          audioStopTimerRef.current = null;
          audio.pause();
          audio.currentTime = 0;
          const resetNow = ctx.currentTime;
          gain.gain.cancelScheduledValues(resetNow);
          gain.gain.setValueAtTime(1, resetNow);
        }, fadeMs + 100);

        setEnvelopeAudioBlocked(false);
        return;
      }

      // Fallback para navegadores sin Web Audio API
      const startVol = audio.volume;
      const startTime = performance.now();

      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / fadeMs);
        // Curva suave gradual (lineal-cuadrática leve) para que se escuche bajar poco a poco
        const remaining = 1 - progress;
        audio.volume = Math.max(0, startVol * remaining * remaining);

        if (progress < 1) {
          audioFadeRafRef.current = requestAnimationFrame(step);
        } else {
          audioFadeRafRef.current = null;
          audio.pause();
          audio.currentTime = 0;
          audio.volume = 1;
        }
      };

      audioFadeRafRef.current = requestAnimationFrame(step);
      setEnvelopeAudioBlocked(false);
    },
    [cancelAudioFade]
  );

  const playEnvelopeAudio = useCallback(
    async (fadeInMs = 900) => {
      const audio = envelopeAudioRef.current;
      if (!audio || isAnimatingRef.current || isOpenedRef.current) return;
      if (!audio.paused && !audioStopTimerRef.current) return;
      cancelAudioFade();

      const graph = ensureAudioGraph();
      try {
        if (graph) {
          const { ctx, gain } = graph;
          const now = ctx.currentTime;
          audio.volume = 1;
          gain.gain.cancelScheduledValues(now);
          if (fadeInMs > 0) {
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(1, now + fadeInMs / 1000);
          } else {
            gain.gain.setValueAtTime(1, now);
          }
          await audio.play();
          setEnvelopeAudioBlocked(false);
          return;
        }

        if (fadeInMs > 0) {
          audio.volume = 0;
        } else {
          audio.volume = 1;
        }
        await audio.play();
        setEnvelopeAudioBlocked(false);

        if (fadeInMs > 0) {
          const startTime = performance.now();
          const step = (now) => {
            const progress = Math.min(1, (now - startTime) / fadeInMs);
            const eased = 0.5 * (1 - Math.cos(Math.PI * progress));
            audio.volume = Math.min(1, eased);
            if (progress < 1) {
              audioFadeRafRef.current = requestAnimationFrame(step);
            } else {
              audioFadeRafRef.current = null;
            }
          };
          audioFadeRafRef.current = requestAnimationFrame(step);
        }
      } catch {
        setEnvelopeAudioBlocked(true);
      }
    },
    [cancelAudioFade, ensureAudioGraph]
  );

  // Reproducir "Ciclo sin fin" automáticamente al pasar la cortina inicial mientras el sobre está cerrado
  useEffect(() => {
    if (isConfirmPage || !soundEnabled) {
      stopEnvelopeAudio(250);
      return undefined;
    }

    if (hasEntered && !envelopeState.isOpening && !invitationVisible) {
      playEnvelopeAudio(900);
    }
    return undefined;
  }, [
    isConfirmPage,
    hasEntered,
    envelopeState.isOpening,
    invitationVisible,
    soundEnabled,
    playEnvelopeAudio,
    stopEnvelopeAudio,
  ]);

  const handleEnterExperience = useCallback(() => {
    setHasEntered(true);
    if (soundEnabled) {
      playEnvelopeAudio(900);
    }
  }, [playEnvelopeAudio, soundEnabled]);

  useEffect(
    () => () => {
      clearTimers();
      cancelAudioFade();
    },
    [clearTimers, cancelAudioFade]
  );

  const handleOpenEnvelope = useCallback(() => {
    if (isAnimatingRef.current || isOpenedRef.current) return;
    isAnimatingRef.current = true;

    // Desvanecer gradualmente "Ciclo sin fin" durante 3.2 s hasta apagarse al entrar a la invitación
    stopEnvelopeAudio(3200);

    playGentleChime(soundEnabled);
    setBurstCount((c) => c + 1);

    // Paso 1: El sello de lacre se desprende suavemente
    setEnvelopeState((prev) => ({
      ...prev,
      isOpening: true,
      sealBroken: true,
    }));

    // Paso 2: La solapa superior se abre claramente hacia arriba en 3D
    schedule(() => {
      setEnvelopeState((prev) => ({ ...prev, flapOpen: true }));
    }, 420);

    // Paso 3: Cuando la solapa supera los 90°, pasa detrás de la tarjeta
    schedule(() => {
      setEnvelopeState((prev) => ({ ...prev, flapBehind: true }));
    }, 1000);

    // Paso 4: La tarjeta interior se desliza hacia arriba saliendo del sobre
    schedule(() => {
      setEnvelopeState((prev) => ({ ...prev, cardRising: true }));
    }, 1250);

    // Paso 5: Fundido cruzado suave hacia la invitación completa
    schedule(() => {
      setEnvelopeState((prev) => ({ ...prev, fadingOut: true }));
      setInvitationVisible(true);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }, 2550);

    // Paso 6: Ocultar escena del sobre y mostrar controles flotantes
    schedule(() => {
      setEnvelopeState((prev) => ({ ...prev, hidden: true }));
      setControlsVisible(true);
      isAnimatingRef.current = false;
      isOpenedRef.current = true;
    }, 3600);
  }, [schedule, soundEnabled, stopEnvelopeAudio]);

  const handleReplayEnvelope = useCallback(() => {
    if (isAnimatingRef.current) return;
    clearTimers();
    isOpenedRef.current = false;

    setControlsVisible(false);
    setInvitationVisible(false);
    setEnvelopeState(INITIAL_ENVELOPE_STATE);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [clearTimers]);

  const handleGoToConfirmation = useCallback(() => {
    stopEnvelopeAudio(300);
    const nextUrl = buildPageUrl('confirm', window.location.pathname, window.location.search);
    window.history.pushState({}, '', nextUrl);
    setLocationState({
      pathname: window.location.pathname,
      search: window.location.search,
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [stopEnvelopeAudio]);

  const handleGoToInvitation = useCallback(() => {
    const nextUrl = buildPageUrl('invitation', window.location.pathname, window.location.search);
    window.history.pushState({}, '', nextUrl);
    setLocationState({
      pathname: window.location.pathname,
      search: window.location.search,
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleConfirmSuccess = useCallback(() => {
    playGentleChime(soundEnabled);
    setBurstCount((c) => c + 1);
  }, [soundEnabled]);

  if (isConfirmPage) {
    return (
      <MotionConfig reducedMotion="user">
        <motion.div
          className="solar-scroll-progress"
          style={{ scaleX: smoothScrollProgress }}
          aria-hidden="true"
        />

        <JungleBackdrop active />
        <SavannahParticles burstCount={burstCount} />

        <ConfirmationPage
          config={INVITATION_CONFIG}
          guest={guest}
          onGoToInvitation={handleGoToInvitation}
          onConfirmSuccess={handleConfirmSuccess}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      {invitationVisible && (
        <motion.div
          className="solar-scroll-progress"
          style={{ scaleX: smoothScrollProgress }}
          aria-hidden="true"
        />
      )}

      <JungleBackdrop active={invitationVisible} />
      <SavannahParticles burstCount={burstCount} />

      <FloatingControls
        visible={controlsVisible}
        onReplayEnvelope={handleReplayEnvelope}
        onGoToConfirmation={handleGoToConfirmation}
      />

      <audio
        ref={envelopeAudioRef}
        src={encodeURI(INVITATION_CONFIG.envelopeAudioSrc)}
        loop
        preload="auto"
      />

      <WelcomeCurtain
        visible={!hasEntered}
        babyName={INVITATION_CONFIG.babyName}
        guest={guest}
        onEnter={handleEnterExperience}
      />

      <EnvelopeStage
        babyName={INVITATION_CONFIG.babyName}
        guest={guest}
        stageState={envelopeState}
        onOpen={handleOpenEnvelope}
        audioBlocked={
          hasEntered && envelopeAudioBlocked && !envelopeState.isOpening && !invitationVisible
        }
        onEnableAudio={playEnvelopeAudio}
      />

      <InvitationStage
        config={INVITATION_CONFIG}
        guest={guest}
        visible={invitationVisible}
        preloadTrigger={hasEntered}
        onGoToConfirmation={handleGoToConfirmation}
      />
    </MotionConfig>
  );
}
