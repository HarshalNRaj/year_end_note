import { useEffect, useRef } from 'react';

interface FireworksCanvasProps {
  active?: boolean;
  intensity?: 'gentle' | 'celebration' | 'ambient';
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
  gravity: number;
  twinkle: boolean;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
}

const COLORS = ['#E8C98A', '#FFF4D1', '#F8F5F0', '#DFB676', '#D5B9EC', '#F3C6B8', '#E99CA2'];

export function FireworksCanvas({
  active = true,
  intensity = 'gentle',
  className = '',
}: FireworksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    const particles: Particle[] = [];
    const rockets: Rocket[] = [];
    let lastBurst = 0;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      width = rect ? Math.max(rect.width, 320) : window.innerWidth;
      height = rect ? Math.max(rect.height, 300) : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnBurst = (cx?: number, cy?: number, chosenColor?: string) => {
      const x = cx ?? width * (0.14 + Math.random() * 0.72);
      const y = cy ?? height * (0.12 + Math.random() * 0.42);
      const count = intensity === 'celebration' ? 68 : intensity === 'ambient' ? 28 : 42;
      const baseColor = chosenColor ?? COLORS[Math.floor(Math.random() * COLORS.length)];
      const secondaryColor = COLORS[Math.floor(Math.random() * COLORS.length)];
      const doubleRing = intensity !== 'ambient' && Math.random() > 0.4;

      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
        const speedBase = intensity === 'celebration' ? 2.1 : intensity === 'ambient' ? 0.95 : 1.35;
        const speedVar = intensity === 'celebration' ? 4.1 : intensity === 'ambient' ? 2.0 : 2.6;
        const speed = speedBase + Math.random() * speedVar;
        particles.push({
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.008 + Math.random() * 0.01,
          size: 1.2 + Math.random() * 2.1,
          color: Math.random() < 0.68 ? baseColor : secondaryColor,
          gravity: 0.03 + Math.random() * 0.02,
          twinkle: Math.random() < 0.45,
        });
      }

      if (doubleRing) {
        for (let i = 0; i < 20; i += 1) {
          const angle = (Math.PI * 2 * i) / 20;
          const speed = 0.8 + Math.random() * 0.7;
          particles.push({
            x,
            y,
            px: x,
            py: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: 1,
            decay: 0.012 + Math.random() * 0.008,
            size: 1.4,
            color: '#FFF8E2',
            gravity: 0.018,
            twinkle: true,
          });
        }
      }
    };

    const launchRocket = () => {
      const startX = width * (0.14 + Math.random() * 0.72);
      const targetY = height * (0.14 + Math.random() * 0.34);
      rockets.push({
        x: startX,
        y: height + 10,
        vx: (Math.random() - 0.5) * 1.1,
        vy: -(5.4 + Math.random() * 2.8),
        targetY,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      });
    };

    resize();
    spawnBurst(width * 0.28, height * 0.28);
    spawnBurst(width * 0.72, height * 0.26);

    const interval = intensity === 'celebration' ? 680 : intensity === 'ambient' ? 1900 : 1250;

    const tick = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      if (now - lastBurst > interval && particles.length < 480) {
        lastBurst = now;
        if (Math.random() > 0.35) {
          launchRocket();
        } else {
          spawnBurst();
        }
        if (intensity === 'celebration' && Math.random() > 0.4) {
          spawnBurst();
        }
      }

      // Rising rockets with glowing ember tails
      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const r = rockets[i];
        r.x += r.vx;
        r.y += r.vy;
        r.vy *= 0.992;

        ctx.globalAlpha = 0.9;
        ctx.fillStyle = '#FFF4D1';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2, 0, Math.PI * 2);
        ctx.fill();

        // Tiny spark trail behind rocket
        particles.push({
          x: r.x,
          y: r.y,
          px: r.x,
          py: r.y,
          vx: (Math.random() - 0.5) * 0.6,
          vy: 1.2 + Math.random() * 0.8,
          alpha: 0.7,
          decay: 0.045,
          size: 1.1,
          color: r.color,
          gravity: 0.02,
          twinkle: false,
        });

        if (r.y <= r.targetY || r.vy > -1.2) {
          spawnBurst(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      // Exploding particles with subtle motion streaks & twinkle shimmer
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.px = p.x;
        p.py = p.y;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + p.gravity;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        const flicker = p.twinkle ? 0.55 + 0.45 * Math.sin(now * 0.025 + i) : 1;
        const finalAlpha = Math.max(0, p.alpha * flicker);

        // Motion trail line
        ctx.globalAlpha = finalAlpha * 0.55;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size * 0.85;
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        // Core bright spark
        ctx.globalAlpha = finalAlpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        if (p.size > 2.2) {
          ctx.globalAlpha = finalAlpha * 0.25;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('resize', resize);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active, intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`}
    />
  );
}
