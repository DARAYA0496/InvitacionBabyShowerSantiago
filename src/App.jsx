import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { INVITATION_CONFIG } from './config/invitationConfig';
import { getGuestFromUrl } from './utils/guestFromUrl';
import { playGentleChime } from './utils/sound';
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
  const [burstCount, setBurstCount] = useState(0);

  const isAnimatingRef = useRef(false);
  const isOpenedRef = useRef(false);
  const timersRef = useRef([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn, delay) => {
    const id = setTimeout(fn, delay);
    timersRef.current.push(id);
  }, []);

  // Título dinámico del documento según el bebé y el invitado de la URL
  useEffect(() => {
    const base = `Baby Shower de ${INVITATION_CONFIG.babyName} · El Rey León`;
    document.title = guest.isPersonalized ? `${guest.name} · ${base}` : base;
  }, [guest]);

  // Bloqueo de scroll mientras el sobre está cerrado
  useEffect(() => {
    document.body.classList.toggle('locked', !invitationVisible);
    return () => document.body.classList.remove('locked');
  }, [invitationVisible]);

  // Revelado suave de secciones al hacer scroll
  useEffect(() => {
    if (!invitationVisible) {
      document.querySelectorAll('.reveal-item').forEach((el) => {
        el.classList.remove('in-view');
      });
      return undefined;
    }

    const items = Array.from(document.querySelectorAll('.reveal-item'));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          }
        });
      },
      { threshold: 0.14 }
    );

    items.forEach((item) => observer.observe(item));

    // Revelar suavemente las primeras secciones al terminar la transición del sobre
    const initialTimers = items.slice(0, 2).map((el, i) =>
      setTimeout(() => el.classList.add('in-view'), 260 + i * 240)
    );

    return () => {
      observer.disconnect();
      initialTimers.forEach((id) => clearTimeout(id));
    };
  }, [invitationVisible]);

  useEffect(() => () => clearTimers(), [clearTimers]);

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

    // Paso 2: La solapa superior se abre en 3D
    schedule(() => {
      setEnvelopeState((prev) => ({ ...prev, flapOpen: true }));
    }, 380);

    // Paso 3: A mitad de la apertura, la solapa pasa detrás de la tarjeta
    schedule(() => {
      setEnvelopeState((prev) => ({ ...prev, flapBehind: true }));
    }, 920);

    // Paso 4: La tarjeta interior se desliza suavemente hacia arriba
    schedule(() => {
      setEnvelopeState((prev) => ({ ...prev, cardRising: true }));
    }, 1100);

    // Paso 5: Fundido cruzado suave hacia la invitación completa
    schedule(() => {
      setEnvelopeState((prev) => ({ ...prev, fadingOut: true }));
      setInvitationVisible(true);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }, 2150);

    // Paso 6: Ocultar escena del sobre y mostrar controles flotantes
    schedule(() => {
      setEnvelopeState((prev) => ({ ...prev, hidden: true }));
      setControlsVisible(true);
      isAnimatingRef.current = false;
      isOpenedRef.current = true;
    }, 3200);
  }, [schedule, soundEnabled]);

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
    <>
      <SavannahParticles burstCount={burstCount} />

      <FloatingControls
        visible={controlsVisible}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onReplayEnvelope={handleReplayEnvelope}
      />

      <EnvelopeStage
        babyName={INVITATION_CONFIG.babyName}
        guest={guest}
        stageState={envelopeState}
        onOpen={handleOpenEnvelope}
      />

      <InvitationStage
        config={INVITATION_CONFIG}
        guest={guest}
        visible={invitationVisible}
      />
    </>
  );
}
