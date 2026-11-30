import { useEffect, useState } from 'react';

function calculateRemaining(targetISO) {
  const target = new Date(targetISO).getTime();
  const diff = Math.max(0, target - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    mins: Math.floor((diff / (1000 * 60)) % 60),
    secs: Math.floor((diff / 1000) % 60),
  };
}

const pad = (n) => String(n).padStart(2, '0');

export default function Countdown({ targetISO }) {
  const [timeLeft, setTimeLeft] = useState(() => calculateRemaining(targetISO));

  useEffect(() => {
    setTimeLeft(calculateRemaining(targetISO));
    const timer = setInterval(() => {
      setTimeLeft(calculateRemaining(targetISO));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetISO]);

  return (
    <section className="inv-section countdown-section reveal-item" aria-label="Cuenta regresiva">
      <h2 className="section-heading">Falta muy poco para celebrar</h2>
      <div className="countdown-grid" id="countdown-grid">
        <div className="countdown-box">
          <span className="countdown-num">{pad(timeLeft.days)}</span>
          <span className="countdown-label">Días</span>
        </div>
        <div className="countdown-box">
          <span className="countdown-num">{pad(timeLeft.hours)}</span>
          <span className="countdown-label">Horas</span>
        </div>
        <div className="countdown-box">
          <span className="countdown-num">{pad(timeLeft.mins)}</span>
          <span className="countdown-label">Min</span>
        </div>
        <div className="countdown-box">
          <span className="countdown-num">{pad(timeLeft.secs)}</span>
          <span className="countdown-label">Seg</span>
        </div>
      </div>
    </section>
  );
}
