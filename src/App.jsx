import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig, motion, useScroll, useSpring } from 'framer-motion';
import { INVITATION_CONFIG } from './config/invitationConfig';
import { getGuestFromUrl } from './utils/guestFromUrl';
import { playGentleChime } from './utils/sound';
import JungleBackdrop from './components/JungleBackdrop';
import SavannahParticles from './components/SavannahParticles';
import FloatingControls from './components/FloatingControls';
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
  const fadeIntervalRef = useRef(null);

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

  const stopEnvelopeAudio = useCallback((fadeMs = 650) => {
    if (fadeIntervalRef.current) {
      clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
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
    const steps = 14;
    const stepMs = Math.max(20, Math.floor(fadeMs / steps));
    let currentStep = 0;

    fadeIntervalRef.current = setInterval(() => {
      currentStep += 1;
      const nextVol = Math.max(0, startVol * (1 - currentStep / steps));
      audio.volume = nextVol;
      if (currentStep >= steps) {
        clearInterval(fadeIntervalRef.current);
        fadeIntervalRef.current = null;
        audio.pause();
        audio.currentTime = 0;
        audio.volume = 1;
      }
    }, stepMs);
    setEnvelopeAudioBlocked(false);
  }, []);

  const playEnvelopeAudio = useCallback(async () => {
    const audio = envelopeAudioRef.current;
    if (!audio || isAnimatingRef.current || isOpenedRef.current) return;
    if (fadeIntervalRef.current) {
      clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
    try {
      audio.volume = 1;
      await audio.play();
      setEnvelopeAudioBlocked(false);
    } catch {
      setEnvelopeAudioBlocked(true);
    }
  }, []);

  // Reproducir "Ciclo sin fin" automáticamente mientras el sobre está cerrado
  useEffect(() => {
    const shouldPlayEnvelopeSong =
      !envelopeState.isOpening && !invitationVisible && soundEnabled;

    if (!shouldPlayEnvelopeSong) {
      stopEnvelopeAudio(envelopeState.isOpening ? 650 : 0);
      return undefined;
    }

    playEnvelopeAudio();

    // Si el navegador bloqueó el autoplay inicial, iniciar al primer toque fuera del sobre
    const unlockOnGesture = (e) => {
      if (isAnimatingRef.current || isOpenedRef.current) return;
      if (e.target && e.target.closest && e.target.closest('#envelope-trigger')) {
        return;
      }
      playEnvelopeAudio();
    };

    window.addEventListener('pointerdown', unlockOnGesture, { passive: true });
    window.addEventListener('keydown', unlockOnGesture);

    return () => {
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
    };
  }, [
    envelopeState.isOpening,
    invitationVisible,
    soundEnabled,
    playEnvelopeAudio,
    stopEnvelopeAudio,
  ]);

  useEffect(
    () => () => {
      clearTimers();
      if (fadeIntervalRef.current) {
        clearInterval(fadeIntervalRef.current);
      }
    },
    [clearTimers]
  );

  const handleOpenEnvelope = useCallback(() => {
    if (isAnimatingRef.current || isOpenedRef.current) return;
    isAnimatingRef.current = true;

    // Detener suavemente la canción del sobre para dar paso al audio del video
    stopEnvelopeAudio(650);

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

      <EnvelopeStage
        babyName={INVITATION_CONFIG.babyName}
        guest={guest}
        stageState={envelopeState}
        onOpen={handleOpenEnvelope}
        audioBlocked={envelopeAudioBlocked && !envelopeState.isOpening && !invitationVisible}
        onEnableAudio={playEnvelopeAudio}
      />

      <InvitationStage
        config={INVITATION_CONFIG}
        guest={guest}
        visible={invitationVisible}
      />
    </MotionConfig>
  );
}
