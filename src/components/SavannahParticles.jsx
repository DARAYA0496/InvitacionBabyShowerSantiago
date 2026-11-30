import { useEffect, useRef } from 'react';

export default function SavannahParticles({ burstCount }) {
  const canvasRef = useRef(null);
  const burstQueueRef = useRef([]);

  useEffect(() => {
    if (burstCount === 0) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const colors = ['#B58E43', '#E3CCA9', '#B6773D', '#AA4420', '#284B32'];

    for (let i = 0; i < 24; i += 1) {
      const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.3;
      const speed = Math.random() * 2.6 + 1.1;
      burstQueueRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.6,
        r: Math.random() * 2.8 + 1.4,
        alpha: 0.9,
        decay: Math.random() * 0.014 + 0.01,
        color: colors[i % colors.length],
      });
    }
  }, [burstCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let particles = [];
    let rafId = null;

    const palette = ['#B58E43', '#B6773D', '#E3CCA9', '#AA4420'];

    const init = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = Math.min(34, Math.floor(window.innerWidth / 38));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 2.2 + 0.8,
        vy: -(Math.random() * 0.25 + 0.08),
        vx: (Math.random() - 0.5) * 0.2,
        alpha: Math.random() * 0.45 + 0.15,
        color: palette[Math.floor(Math.random() * palette.length)],
      }));
    };

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -10) p.x = canvas.width + 10;
        if (p.x > canvas.width + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
      });

      const bursts = burstQueueRef.current;
      for (let i = bursts.length - 1; i >= 0; i -= 1) {
        const b = bursts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.025;
        b.alpha -= b.decay;
        if (b.alpha <= 0) {
          bursts.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.globalAlpha = b.alpha;
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    };

    init();
    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(tick);
    }

    window.addEventListener('resize', init);
    return () => {
      window.removeEventListener('resize', init);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return <canvas id="savannah-particles" ref={canvasRef} aria-hidden="true" />;
}
