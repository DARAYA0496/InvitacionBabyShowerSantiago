import { downloadCalendarFile } from '../utils/calendar';

export default function EventDetails({ config }) {
  return (
    <section className="inv-section details-section reveal-item" aria-label="Detalles del evento">
      <p className="inv-kicker">Acompáñanos a celebrar</p>
      <h2 className="section-heading">¿Cuándo y Dónde?</h2>

      {/* Banda editorial de Fecha y Hora sin fondos blancos */}
      <div className="savannah-schedule-band">
        <div className="schedule-col">
          <div className="schedule-medallion" aria-hidden="true">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
          <span className="schedule-label">Fecha</span>
          <p className="schedule-primary">{config.eventDateDisplay}</p>
          <p className="schedule-secondary">{config.eventYearDisplay}</p>
        </div>

        <div className="schedule-divider" aria-hidden="true">
          <span className="schedule-divider-line" />
          <span className="schedule-divider-gem" />
          <span className="schedule-divider-line" />
        </div>

        <div className="schedule-col">
          <div className="schedule-medallion" aria-hidden="true">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <span className="schedule-label">Hora</span>
          <p className="schedule-primary">{config.eventTimeDisplay}</p>
          <p className="schedule-secondary">Recepción y merienda</p>
        </div>
      </div>

      {/* Placa real de Lugar en caoba, óxido, ámbar y amarillo sol */}
      <div className="savannah-venue-plaque">
        <div className="venue-plaque-inner">
          <div className="venue-pin-badge" aria-hidden="true">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
          </div>
          <span className="venue-label">Lugar del Encuentro</span>
          <p className="venue-name">{config.venueName}</p>
          <p className="venue-address">{config.venueAddress}</p>

          <div className="detail-actions">
            <a
              className="btn btn-sun"
              href={config.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="3 11 22 2 13 21 11 13 3 11" />
              </svg>
              Ver ubicación
            </a>
            <button
              type="button"
              className="btn btn-amber-outline"
              onClick={() => downloadCalendarFile(config)}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Guardar en calendario
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
