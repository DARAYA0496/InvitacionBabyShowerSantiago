import Countdown from './Countdown';
import EventDetails from './EventDetails';

function BotanicalCorner({ position }) {
  return (
    <div className={`botanical-corner ${position}`} aria-hidden="true">
      <svg viewBox="0 0 120 120" fill="none">
        <path
          d="M12 108 C 24 68, 52 34, 106 14"
          stroke="#284B32"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M32 76 C 18 66, 16 50, 26 42 C 36 52, 38 64, 32 76 Z"
          fill="#284B32"
          opacity="0.32"
        />
        <path
          d="M54 54 C 42 40, 44 24, 58 18 C 66 30, 64 44, 54 54 Z"
          fill="#B58E43"
          opacity="0.34"
        />
        <path
          d="M44 68 C 58 68, 70 60, 76 48 C 62 46, 50 54, 44 68 Z"
          fill="#284B32"
          opacity="0.26"
        />
        <path
          d="M74 36 C 84 36, 94 30, 100 22 C 88 20, 78 26, 74 36 Z"
          fill="#B6773D"
          opacity="0.3"
        />
      </svg>
    </div>
  );
}

export default function InvitationStage({ config, guest, visible }) {
  return (
    <main
      className={`invitation-stage ${visible ? 'is-visible' : ''}`}
      id="invitation-stage"
      aria-hidden={!visible}
    >
      <article className="invitation-sheet">
        <div className="sheet-border" aria-hidden="true" />
        <BotanicalCorner position="top-left" />
        <BotanicalCorner position="top-right" />

        {/* HERO */}
        <header className="inv-hero reveal-item">
          <p className="inv-quote">“El ciclo de la vida comienza una nueva aventura”</p>

          <div className="hero-arch">
            <div className="hero-arch-glow" aria-hidden="true" />
            <img
              src="/assets/baby-lion.jpg"
              alt="Ilustración en acuarela de un tierno leoncito rodeado de hojas de sabana"
              className="hero-illustration"
            />
          </div>

          <p className="inv-kicker">Te invitamos al Baby Shower de</p>
          <h1 className="inv-baby-name">{config.babyName}</h1>
          <p className="inv-parents">
            Con todo nuestro amor, <span>{config.parentsName}</span>
          </p>

          {/* Tarjeta personalizada según la URL */}
          {guest.isPersonalized && (
            <div className="guest-personal-banner" role="region" aria-label="Invitación personalizada">
              <span className="guest-banner-label">Invitación especial para</span>
              <p className="guest-banner-name">{guest.name}</p>
              {guest.passes && (
                <p className="guest-banner-passes">
                  Hemos reservado{' '}
                  <strong>
                    {guest.passes} {guest.passes === 1 ? 'lugar' : 'lugares'}
                  </strong>{' '}
                  para {guest.passes === 1 ? 'ti' : 'ustedes'}
                </p>
              )}
              {guest.message && <p className="guest-banner-message">{guest.message}</p>}
            </div>
          )}

          <div className="savannah-divider" aria-hidden="true">
            <span />
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <path
                d="M4 17L2.5 8.5L8 12.5L12 6L16 12.5L21.5 8.5L20 17H4Z"
                stroke="#B58E43"
                strokeWidth="1.5"
                strokeLinejoin="round"
                fill="rgba(181,142,67,0.18)"
              />
              <line x1="5" y1="20" x2="19" y2="20" stroke="#B58E43" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span />
          </div>
        </header>

        {/* CUENTA REGRESIVA */}
        <Countdown targetISO={config.eventDateISO} />

        {/* DETALLES DEL EVENTO */}
        <EventDetails config={config} />

        {/* PIE DE INVITACIÓN */}
        <footer className="inv-footer reveal-item">
          <p className="footer-quote">“Hakuna Matata · Que la alegría te acompañe siempre”</p>
          <p className="footer-sign">Te esperamos con mucho cariño</p>
        </footer>
      </article>
    </main>
  );
}
