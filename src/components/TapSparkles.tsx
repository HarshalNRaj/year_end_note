import { useEffect, useState } from 'react';

interface Spark {
  id: number;
  x: number;
  y: number;
  tx: string;
  ty: string;
  size: number;
  color: string;
  kind: 'burst' | 'trail' | 'ring';
}

const SPARK_COLORS = ['#FFF5D6', '#E8C98A', '#F3CEB2', '#F8F5F0', '#E39AA0', '#FFE3A8'];

export function TapSparkles() {
  const [sparks, setSparks] = useState<Spark[]>([]);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let counter = 0;
    let lastTrailAt = 0;

    const handlePointerDown = (e: PointerEvent) => {
      const originX = e.clientX;
      const originY = e.clientY;
      const count = 16;
      const created: Spark[] = [];

      // Expanding ripple ring under tap/click
      counter += 1;
      created.push({
        id: counter,
        x: originX,
        y: originY,
        tx: '0px',
        ty: '0px',
        size: 54,
        color: '#E8C98A',
        kind: 'ring',
      });

      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const dist = 30 + Math.random() * 68;
        counter += 1;
        created.push({
          id: counter,
          x: originX,
          y: originY,
          tx: `${Math.cos(angle) * dist}px`,
          ty: `${Math.sin(angle) * dist}px`,
          size: 3 + Math.random() * 4.5,
          color: SPARK_COLORS[i % SPARK_COLORS.length],
          kind: 'burst',
        });
      }

      const ids = new Set(created.map((s) => s.id));
      setSparks((prev) => [...prev.slice(-70), ...created]);
      window.setTimeout(() => {
        setSparks((prev) => prev.filter((s) => !ids.has(s.id)));
      }, 780);
    };

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastTrailAt < 58) return;
      lastTrailAt = now;

      counter += 1;
      const id = counter;
      const trail: Spark = {
        id,
        x: e.clientX + (Math.random() - 0.5) * 8,
        y: e.clientY + (Math.random() - 0.5) * 8,
        tx: '0px',
        ty: '0px',
        size: 2.5 + Math.random() * 3.5,
        color: SPARK_COLORS[id % SPARK_COLORS.length],
        kind: 'trail',
      };

      setSparks((prev) => [...prev.slice(-70), trail]);
      window.setTimeout(() => {
        setSparks((prev) => prev.filter((s) => s.id !== id));
      }, 650);
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  if (sparks.length === 0) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {sparks.map((s) => {
        if (s.kind === 'ring') {
          return (
            <span
              key={s.id}
              style={{
                left: s.x,
                top: s.y,
                width: s.size,
                height: s.size,
                borderColor: 'rgba(232,201,138,0.8)',
              }}
              className="animate-cursor-ring absolute rounded-full border"
            />
          );
        }

        if (s.kind === 'trail') {
          return (
            <span
              key={s.id}
              style={{
                left: s.x,
                top: s.y,
                width: s.size,
                height: s.size,
                backgroundColor: s.color,
                boxShadow: `0 0 8px ${s.color}`,
                animation: 'shimmerTrailFade 0.62s ease-out forwards',
              }}
              className="absolute rounded-full"
            />
          );
        }

        return (
          <span
            key={s.id}
            style={{
              left: s.x,
              top: s.y,
              width: s.size,
              height: s.size,
              backgroundColor: s.color,
              boxShadow: `0 0 10px ${s.color}`,
              // @ts-expect-error custom CSS properties for burst offset
              '--tx': s.tx,
              '--ty': s.ty,
              animation: 'sparkleBurst 0.72s cubic-bezier(0.16, 1, 0.3, 1) forwards',
            }}
            className="absolute rounded-full"
          />
        );
      })}
    </div>
  );
}
