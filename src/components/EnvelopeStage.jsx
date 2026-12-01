export default function EnvelopeStage({
  babyName,
  guest,
  stageState,
  onOpen,
  audioBlocked = false,
  onEnableAudio,
}) {
  const {
    isOpening,
    sealBroken,
    flapOpen,
    flapBehind,
    cardRising,
    fadingOut,
    hidden,
  } = stageState;

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpen();
    }
  };

  const stageClasses = [
    'envelope-stage',
    isOpening ? 'is-opening' : '',
    fadingOut ? 'is-fading-out' : '',
    hidden ? 'is-hidden' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const envelopeClasses = [
    'envelope',
    sealBroken ? 'seal-broken' : '',
    flapOpen ? 'flap-open' : '',
    flapBehind ? 'flap-behind' : '',
    cardRising ? 'card-rising' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section
      className={stageClasses}
      id="envelope-stage"
      aria-label="Sobre de invitación interactivo"
      aria-hidden={hidden}
    >
      {/* Horizonte vibrante de la sabana al amanecer */}
      <div className="savannah-horizon" aria-hidden="true">
        <svg viewBox="0 0 1440 260" preserveAspectRatio="none" fill="none">
          <circle cx="720" cy="215" r="165" fill="url(#lionKingSun)" opacity="0.68" />
          <path
            d="M0 215 Q 240 185 480 208 T 960 198 T 1440 212 L 1440 260 L 0 260 Z"
            fill="#FA9612"
            opacity="0.28"
          />
          <path
            d="M0 232 Q 360 205 720 226 T 1440 222 L 1440 260 L 0 260 Z"
            fill="#B83E04"
            opacity="0.26"
          />
          <path
            d="M1080 224 L1155 186 L1245 182 L1275 198 L1215 206 L1230 228 Z"
            fill="#6B160C"
            opacity="0.34"
          />
          <path
            d="M225 224 L228 190 M228 190 Q200 185 182 188 M228 190 Q254 184 274 187"
            stroke="#6B160C"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.35"
          />
          <ellipse cx="228" cy="182" rx="52" ry="11" fill="#2E6F36" opacity="0.36" />
          <defs>
            <radialGradient id="lionKingSun" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FCEB34" stopOpacity="0.88" />
              <stop offset="48%" stopColor="#FA9612" stopOpacity="0.45" />
              <stop offset="80%" stopColor="#F65403" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#FFF8EA" stopOpacity="0" />
            </radialGradient>
          </defs>
        </svg>
      </div>

      {/* Botón discreto solo si el navegador bloqueó el audio automático inicial */}
      {audioBlocked && (
        <button
          type="button"
          className="envelope-audio-pill"
          onClick={(e) => {
            e.stopPropagation();
            onEnableAudio?.();
          }}
          aria-label="Activar música de bienvenida"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
          <span>Activar música</span>
        </button>
      )}

      <div className="envelope-intro-header">
        <p className="eyebrow">Tienes una invitación especial</p>
        <h1 className="stage-title">Un Pequeño Rey Está en Camino</h1>
        {guest.isPersonalized && (
          <p className="envelope-recipient">
            Para: <span>{guest.name}</span>
          </p>
        )}
      </div>

      <div
        className="envelope-wrapper"
        id="envelope-trigger"
        role="button"
        tabIndex={0}
        aria-label="Abrir sobre de la invitación"
        onClick={onOpen}
        onKeyDown={handleKeyDown}
      >
        <div className="envelope-shadow" aria-hidden="true" />

        <div className={envelopeClasses} id="envelope">
          <div className="envelope-back">
            <div className="envelope-liner" />
          </div>

          <div className="envelope-card" id="envelope-card" aria-hidden="true">
            <div className="card-inner-frame">
              <span className="card-mini-eyebrow">Baby Shower</span>
              <p className="card-mini-title">{babyName}</p>
              <div className="card-mini-divider">
                <span />
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#FA9612">
                  <path d="M12 2L14.4 8.2L21 9L16 13.4L17.5 20L12 16.6L6.5 20L8 13.4L3 9L9.6 8.2L12 2Z" />
                </svg>
                <span />
              </div>
              <p className="card-mini-subtitle">
                {guest.isPersonalized
                  ? `Con cariño para ${guest.name}`
                  : 'El ciclo de la vida comienza una nueva aventura'}
              </p>
            </div>
          </div>

          <div className="envelope-front-left" />
          <div className="envelope-front-right" />
          <div className="envelope-front-bottom" />

          <div className="envelope-flap" id="envelope-flap">
            <div className="envelope-flap-front" />
            <div className="envelope-flap-back" />
          </div>

          <div className="wax-seal" id="wax-seal" aria-hidden="true">
            <div className="wax-seal-ring" />
            <svg className="wax-seal-emblem" viewBox="0 0 64 64" fill="none">
              <path
                d="M16 41L13 23L24 31L32 19L40 31L51 23L48 41H16Z"
                stroke="#FCEB34"
                strokeWidth="2.4"
                strokeLinejoin="round"
                fill="rgba(252,235,52,0.18)"
              />
              <circle cx="13" cy="21" r="2.2" fill="#FCEB34" />
              <circle cx="32" cy="17" r="2.6" fill="#FCEB34" />
              <circle cx="51" cy="21" r="2.2" fill="#FCEB34" />
              <line
                x1="17"
                y1="46"
                x2="47"
                y2="46"
                stroke="#FCEB34"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        <p className="tap-hint" id="tap-hint">
          <span className="tap-dot" />
          Toca el sobre para abrir tu invitación
        </p>
      </div>
    </section>
  );
}
