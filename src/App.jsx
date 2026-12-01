import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig, motion, useScroll, useSpring } from 'framer-motion';
import { INVITATION_CONFIG } from './config/invitationConfig';
import { getGuestFromUrl } from './utils/guestFromUrl';
import { playGentleChime } from './utils/sound';
import JungleBackdrop from './components/JungleBackdrop';
import SavannahParticles from './components/SavannahParticles';
import FloatingControls from './components/FloatingControls';
import WelcomeCurtain from './components/WelcomeCurtain';
import EnvelopeStage from './components/EnvelopeStage';
import InvitationStage from './components/InvitationStage';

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
  const guest = useMemo(() => getGuestFromUrl(), []);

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
    const base = `Baby Shower de ${INVITATION_CONFIG.babyName} · El Rey León`;
    document.title = guest.isPersonalized ? `${guest.name} · ${base}` : base;
  }, [guest]);

  useEffect(() => {
    document.body.classList.toggle('locked', !invitationVisible);
    return () => document.body.classList.remove('locked');
  }, [invitationVisible]);

  const cancelAudioFade = useCallback(() => {
    if (audioFadeRafRef.current) {
      cancelAnimationFrame(audioFadeRafRef.current);
      audioFadeRafRef.current = null;
    }
  }, []);

  const stopEnvelopeAudio = useCallback(
    (fadeMs = 2400) => {
      cancelAudioFade();
      const audio = envelopeAudioRef.current;
      if (!audio) return;

      if (audio.paused || fadeMs <= 0) {
        audio.pause();
        audio.currentTime = 0;
        audio.volume = 1;
        setEnvelopeAudioBlocked(false);
        return;
      }

      const startVol = audio.volume;
      const startTime = performance.now();

      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / fadeMs);
        // Curva cosenoidal suave para desvanecimiento natural (crossfade)
        const eased = 0.5 * (1 + Math.cos(Math.PI * progress));
        audio.volume = Math.max(0, startVol * eased);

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
      cancelAudioFade();
      try {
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
    [cancelAudioFade]
  );

  // Reproducir "Ciclo sin fin" automáticamente al pasar la cortina inicial mientras el sobre está cerrado
  useEffect(() => {
    if (!soundEnabled) {
      stopEnvelopeAudio(250);
      return undefined;
    }

    if (hasEntered && !envelopeState.isOpening && !invitationVisible) {
      playEnvelopeAudio(900);
    }
    return undefined;
  }, [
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

    // Paso 4: La tarjeta interior se desliza hacia arriba e inicia el crossfade de audio
    schedule(() => {
      setEnvelopeState((prev) => ({ ...prev, cardRising: true }));
      stopEnvelopeAudio(2400);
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
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onReplayEnvelope={handleReplayEnvelope}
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
      />
    </MotionConfig>
  );
}
