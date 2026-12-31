import { useEffect, useRef } from 'react';

interface StarfieldCanvasProps {
  density?: number;
  className?: string;
}

interface Star {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  twinkleSpeed: number;
  phase: number;
  color: string;
  driftY: number;
  driftX: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export function StarfieldCanvas({ density = 180, className = '' }: StarfieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const palette = ['#F8F5F0', '#F8F5F0', '#E8C98A', '#F4DFB4', '#D6C7EE', '#F3C6B8'];
    let stars: Star[] = [];
    const shootingStars: ShootingStar[] = [];
    let lastShootAt = performance.now();

    const initStars = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 640 ? Math.floor(density * 0.65) : density;
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() < 0.16 ? 1.55 + Math.random() * 1.1 : 0.45 + Math.random() * 0.95,
        baseAlpha: 0.28 + Math.random() * 0.68,
        twinkleSpeed: 0.001 + Math.random() * 0.0024,
        phase: Math.random() * Math.PI * 2,
        color: palette[Math.floor(Math.random() * palette.length)],
        driftY: -0.02 - Math.random() * 0.06,
        driftX: (Math.random() - 0.5) * 0.025,
      }));
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const s of stars) {
        ctx.globalAlpha = s.baseAlpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    initStars();
    if (reducedMotion) {
      drawStatic();
      const onResize = () => {
        initStars();
        drawStatic();
      };
      window.addEventListener('resize', onResize);
      return () => window.removeEventListener('resize', onResize);
    }

    const render = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      // Update positions & draw faint constellation links between bright stars
      const bright: Star[] = [];
      for (const s of stars) {
        s.y += s.driftY;
        s.x += s.driftX;
        if (s.y < -4) {
          s.y = height + 4;
          s.x = Math.random() * width;
        }
        if (s.x < -4) s.x = width + 4;
        if (s.x > width + 4) s.x = -4;
        if (s.radius > 1.75) {
          bright.push(s);
        }
      }

      // Delicate drifting constellation web
      ctx.lineWidth = 0.6;
      for (let i = 0; i < bright.length; i += 1) {
        for (let j = i + 1; j < bright.length; j += 1) {
          const dx = bright[i].x - bright[j].x;
          const dy = bright[i].y - bright[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < 135) {
            const lineAlpha = (1 - dist / 135) * 0.14;
            ctx.strokeStyle = `rgba(232, 201, 138, ${lineAlpha})`;
            ctx.beginPath();
            ctx.moveTo(bright[i].x, bright[i].y);
            ctx.lineTo(bright[j].x, bright[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw stars with halos & diamond twinkle flares on hero stars
      for (const s of stars) {
        const twinkle = 0.48 + 0.52 * Math.sin(now * s.twinkleSpeed + s.phase);
        const alpha = s.baseAlpha * twinkle;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();

        if (s.radius > 1.7) {
          ctx.globalAlpha = alpha * 0.28;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius * 3.4, 0, Math.PI * 2);
          ctx.fill();

          // Subtle 4-point diamond flare when twinkling brightly
          if (twinkle > 0.72) {
            const flareLen = s.radius * (3.2 + twinkle * 2.8);
            ctx.globalAlpha = (twinkle - 0.72) * 2.2;
            ctx.strokeStyle = s.color;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(s.x - flareLen, s.y);
            ctx.lineTo(s.x + flareLen, s.y);
            ctx.moveTo(s.x, s.y - flareLen);
            ctx.lineTo(s.x, s.y + flareLen);
            ctx.stroke();
          }
        }
      }

      // More frequent graceful shooting stars
      if (shootingStars.length < 3 && now - lastShootAt > 2600 + Math.random() * 2600) {
        lastShootAt = now;
        shootingStars.push({
          x: Math.random() * width * 0.85 + width * 0.08,
          y: Math.random() * height * 0.4,
          vx: 5.2 + Math.random() * 3.2,
          vy: 2.1 + Math.random() * 1.8,
          length: 100 + Math.random() * 75,
          alpha: 0.95,
          life: 0,
          maxLife: 44 + Math.floor(Math.random() * 16),
        });
      }

      for (let i = shootingStars.length - 1; i >= 0; i -= 1) {
        const st = shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life += 1;
        const progress = st.life / st.maxLife;
        const fade = Math.sin(progress * Math.PI);

        const grad = ctx.createLinearGradient(
          st.x,
          st.y,
          st.x - st.vx * (st.length / 5),
          st.y - st.vy * (st.length / 5)
        );
        grad.addColorStop(0, `rgba(255, 247, 224, ${fade * 0.95})`);
        grad.addColorStop(0.35, `rgba(232, 201, 138, ${fade * 0.6})`);
        grad.addColorStop(1, 'rgba(232, 201, 138, 0)');

        ctx.globalAlpha = 1;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - st.vx * (st.length / 5), st.y - st.vy * (st.length / 5));
        ctx.stroke();

        // Bright glowing head
        ctx.globalAlpha = fade;
        ctx.fillStyle = '#FFF8E2';
        ctx.beginPath();
        ctx.arc(st.x, st.y, 1.8, 0, Math.PI * 2);
        ctx.fill();

        if (st.life >= st.maxLife) {
          shootingStars.splice(i, 1);
        }
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(render);
    };

    const handleResize = () => initStars();
    window.addEventListener('resize', handleResize);
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 ${className}`}
    />
  );
}
