import BlinkingSimba from "./BlinkingSimba";
import Countdown from "./Countdown";
import CustomVideoPlayer from "./CustomVideoPlayer";
import EventDetails from "./EventDetails";

export default function InvitationStage({ config, guest, visible }) {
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

          {/* Contenido nítido sobre el pergamino */}
          <div className="invitation-content">
            {/* HERO CON IMAGEN 1: REY LEÓN (SIN BORDE, DIFUMINADO Y PARPADEO) */}
            <header className="inv-hero reveal-item">
              <p className="inv-quote">
                “El nacimiento de nuestro bebé se acerca y con mucho amor e
                ilusión esperamos su llegada”
              </p>

              <BlinkingSimba src={config.images.hero} />

              <p className="inv-kicker">Te invitamos al Baby Shower de</p>
              <h1 className="inv-baby-name">{config.babyName}</h1>
              <p className="inv-parents">
                Con todo nuestro cariño, <span>{config.parentsName}</span>
              </p>

              {/* Tarjeta personalizada según la URL */}
              {guest.isPersonalized && (
                <div
                  className="guest-personal-banner"
                  role="region"
                  aria-label="Invitación personalizada"
                >
                  <span className="guest-banner-label">
                    Invitación especial para
                  </span>
                  <p className="guest-banner-name">{guest.name}</p>
                  {guest.passes && (
                    <p className="guest-banner-passes">
                      Hemos reservado{" "}
                      <strong>
                        {guest.passes}{" "}
                        {guest.passes === 1 ? "lugar" : "lugares"}
                      </strong>{" "}
                      para {guest.passes === 1 ? "ti" : "ustedes"}
                    </p>
                  )}
                  {guest.message && (
                    <p className="guest-banner-message">{guest.message}</p>
                  )}
                </div>
              )}

              <div className="savannah-divider" aria-hidden="true">
                <span />
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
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
                </svg>
                <span />
              </div>
            </header>

            {/* IMAGEN 2: PRESENTACIÓN EN LA ROCA DEL REY */}
            <section
              className="inv-section story-scene reveal-item"
              aria-label="Presentación del pequeño rey"
            >
              <div className="scene-illustration-frame">
                <img
                  src={config.images.presentation}
                  alt="Rafiki presentando al pequeño Simba junto a Mufasa, Sarabi, Zazú, Timón y Pumba"
                  className="scene-illustration scene-crop-presentation"
                />
              </div>
              <p className="scene-caption">
                Celebramos con inmensa alegría la llegada de un nuevo miembro a
                nuestra manada.
              </p>
            </section>

            {/* VIDEO PERSONALIZADO CON REPRODUCCIÓN AUTOMÁTICA */}
            <CustomVideoPlayer
              videoSrc={config.videoSrc}
              startSeconds={config.videoStartSeconds}
              skipFromSeconds={config.videoSkipFromSeconds}
              skipToSeconds={config.videoSkipToSeconds}
              posterImage={config.images.presentation}
              autoPlay={visible}
            />

            {/* CUENTA REGRESIVA */}
            <Countdown targetISO={config.eventDateISO} />

            {/* DETALLES DEL EVENTO */}
            <EventDetails config={config} />

            {/* IMAGEN 3 + PIE DE INVITACIÓN: HAKUNA MATATA */}
            <footer className="inv-footer reveal-item">
              <div className="footer-illustration-frame">
                <img
                  src={config.images.hakunaMatata}
                  alt="Simba junto a Timón y Pumba descansando sobre un tronco"
                  className="footer-illustration footer-crop-trio"
                />
              </div>
              <p className="footer-quote">
                “Hakuna Matata · Que la alegría te acompañe siempre”
              </p>
              <p className="footer-sign">Te esperamos con mucho cariño</p>
            </footer>
          </div>
        </article>
      </div>
    </main>
  );
}
