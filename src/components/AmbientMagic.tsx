const PETALS = [
  { left: '6%', size: 7, delay: '0s', dur: '13s', color: '#E8C98A' },
  { left: '16%', size: 5, delay: '4.2s', dur: '16s', color: '#F3C6B8' },
  { left: '28%', size: 8, delay: '1.8s', dur: '15s', color: '#FFF4D1' },
  { left: '42%', size: 6, delay: '6.5s', dur: '14s', color: '#E8C98A' },
  { left: '56%', size: 7, delay: '3.1s', dur: '17s', color: '#E99CA2' },
  { left: '68%', size: 5, delay: '8.4s', dur: '13.5s', color: '#FFF4D1' },
  { left: '79%', size: 8, delay: '2.4s', dur: '15.8s', color: '#F3C6B8' },
  { left: '91%', size: 6, delay: '5.7s', dur: '14.5s', color: '#E8C98A' },
];

const FIREFLIES = [
  { left: '12%', top: '22%', delay: '0s', dur: '6.2s', size: 5, color: '#FFF4D1' },
  { left: '88%', top: '18%', delay: '1.4s', dur: '7.4s', size: 6, color: '#E8C98A' },
  { left: '18%', top: '68%', delay: '2.8s', dur: '6.8s', size: 4.5, color: '#F3C6B8' },
  { left: '82%', top: '74%', delay: '0.9s', dur: '7.1s', size: 5.5, color: '#FFF4D1' },
  { left: '46%', top: '14%', delay: '3.5s', dur: '8.0s', size: 4.5, color: '#E8C98A' },
  { left: '72%', top: '42%', delay: '2.1s', dur: '6.5s', size: 5, color: '#FFF4D1' },
  { left: '26%', top: '46%', delay: '4.0s', dur: '7.6s', size: 4, color: '#E8C98A' },
];

const FLOATING_HEARTS = [
  { left: '10%', delay: '0.8s', dur: '17s', size: 14, color: 'rgba(243,198,184,0.68)' },
  { left: '24%', delay: '6.2s', dur: '19s', size: 11, color: 'rgba(232,201,138,0.62)' },
  { left: '74%', delay: '3.4s', dur: '16s', size: 13, color: 'rgba(243,198,184,0.65)' },
  { left: '88%', delay: '9.1s', dur: '18s', size: 15, color: 'rgba(233,156,162,0.58)' },
  { left: '50%', delay: '12.5s', dur: '20s', size: 11, color: 'rgba(255,244,209,0.55)' },
];

const FLOATING_SPARKS = [
  { left: '8%', top: '34%', delay: '0s', size: 18, color: '#FFF4D1' },
  { left: '92%', top: '38%', delay: '1.1s', size: 16, color: '#E8C98A' },
  { left: '14%', top: '82%', delay: '2.0s', size: 15, color: '#F3C6B8' },
  { left: '86%', top: '84%', delay: '0.7s', size: 18, color: '#FFF4D1' },
];

export function AmbientMagic() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
      {/* Drifting golden glitter petals falling gently */}
      {PETALS.map((p, i) => (
        <span
          key={`petal-${i}`}
          style={{
            left: p.left,
            top: '-4vh',
            width: `${p.size}px`,
            height: `${p.size * 1.4}px`,
            backgroundColor: p.color,
            boxShadow: `0 0 10px ${p.color}`,
            borderRadius: '60% 10% 60% 10%',
            animationDelay: p.delay,
            animationDuration: p.dur,
          }}
          className="animate-petal-fall absolute"
        />
      ))}

      {/* Twinkling drifting fireflies */}
      {FIREFLIES.map((f, i) => (
        <span
          key={`fly-${i}`}
          style={{
            left: f.left,
            top: f.top,
            width: `${f.size}px`,
            height: `${f.size}px`,
            backgroundColor: f.color,
            boxShadow: `0 0 ${f.size * 3}px ${f.color}`,
            animationDelay: f.delay,
            animationDuration: f.dur,
          }}
          className="animate-firefly-drift absolute rounded-full"
        />
      ))}

      {/* Delicate floating translucent hearts rising softly */}
      {FLOATING_HEARTS.map((h, i) => (
        <svg
          key={`heart-${i}`}
          viewBox="0 0 24 24"
          style={{
            left: h.left,
            bottom: '-6vh',
            width: `${h.size}px`,
            height: `${h.size}px`,
            color: h.color,
            animationDelay: h.delay,
            animationDuration: h.dur,
            filter: 'drop-shadow(0 0 8px rgba(243,198,184,0.45))',
          }}
          className="animate-heart-float absolute"
        >
          <path
            fill="currentColor"
            d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
          />
        </svg>
      ))}

      {/* Distant ambient twinkling 4-point diamond stars */}
      {FLOATING_SPARKS.map((s, i) => (
        <svg
          key={`spark-${i}`}
          viewBox="0 0 24 24"
          style={{
            left: s.left,
            top: s.top,
            width: `${s.size}px`,
            height: `${s.size}px`,
            color: s.color,
            animationDelay: s.delay,
            filter: `drop-shadow(0 0 10px ${s.color})`,
          }}
          className="animate-twinkle-corner absolute"
        >
          <path
            d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z"
            fill="currentColor"
          />
        </svg>
      ))}
    </div>
  );
}
