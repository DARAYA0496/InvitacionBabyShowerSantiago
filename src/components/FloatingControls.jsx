export default function FloatingControls({ visible, onReplayEnvelope }) {
  return (
    <div
      className={`floating-controls ${visible ? 'visible' : ''}`}
      id="floating-controls"
      aria-hidden={!visible}
    >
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
