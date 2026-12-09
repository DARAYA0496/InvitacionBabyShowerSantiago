export default function FloatingControls({
  visible,
  onReplayEnvelope,
  onGoToConfirmation,
}) {
  return (
    <div
      className={`floating-controls ${visible ? 'visible' : ''}`}
      id="floating-controls"
      aria-hidden={!visible}
    >
      {onGoToConfirmation && (
        <button
          type="button"
          className="pill-btn"
          id="go-confirm-btn"
          title="Confirmar asistencia y ver lista de regalos"
          onClick={onGoToConfirmation}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>Confirmar</span>
        </button>
      )}

      <button
        type="button"
        className="pill-btn"
        id="replay-envelope-btn"
        title="Volver a ver el sobre"
        onClick={onReplayEnvelope}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
        <span>Ver sobre</span>
      </button>
    </div>
  );
}
