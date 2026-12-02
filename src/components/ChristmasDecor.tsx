'use client';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { useChristmasSeason } from '@/lib/christmas';

// Décor global de Noël : guirlande lumineuse sous la barre de navigation,
// neige qui tombe sur tout le site, et un bouton pour couper la neige.

const BULB_COLORS = ['#ff3b5c', '#ffd166', '#2ee59d', '#4cc9f0', '#c084fc'];
const SPACING = 46; // distance entre deux ampoules (px), = période du fil
const SNOW_KEY = 'mf-snow-off';

// Préférence « neige coupée », mémorisée dans le navigateur.
function readSnowOff() {
  try { return localStorage.getItem(SNOW_KEY) === '1'; } catch { return false; }
}
function subscribeSnow(cb: () => void) {
  window.addEventListener('snow-pref', cb);
  return () => window.removeEventListener('snow-pref', cb);
}

function Garland() {
  const bulbs = Array.from({ length: 64 }, (_, i) => i);
  return (
    <div aria-hidden style={{
      position: 'fixed', top: 'calc(var(--promo-h, 0px) + 63px)', left: 0, right: 0,
      height: 30, zIndex: 99, pointerEvents: 'none', overflow: 'hidden',
    }}>
      {/* Fil qui pend entre chaque ampoule */}
      <svg width="100%" height="16" style={{ position: 'absolute', top: 0, left: 0 }}>
        <defs>
          <pattern id="xmas-wire" width={SPACING} height="16" patternUnits="userSpaceOnUse">
            <path d={`M0 1 Q${SPACING / 2} 13 ${SPACING} 1`} fill="none" stroke="#1f5a3a" strokeWidth="2" />
          </pattern>
        </defs>
        <rect width="100%" height="16" fill="url(#xmas-wire)" />
      </svg>
      {bulbs.map((i) => {
        const color = BULB_COLORS[i % BULB_COLORS.length];
        return (
          <span key={i} className="xmas-bulb" style={{
            position: 'absolute', top: 6, left: i * SPACING + SPACING / 2 - 5,
            ['--bulb' as string]: color,
            animationDelay: `${(i % 5) * 0.35}s`,
          }} />
        );
      })}
    </div>
  );
}

interface Flake { x: number; y: number; r: number; vy: number; vx: number; phase: number; o: number }

function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0;
    let flakes: Flake[] = [];
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const spawn = (y?: number): Flake => ({
      x: Math.random() * w,
      y: y ?? Math.random() * h,
      r: 0.8 + Math.random() * 2.6,
      vy: 0.35 + Math.random() * 0.9,
      vx: -0.2 + Math.random() * 0.4,
      phase: Math.random() * Math.PI * 2,
      o: 0.45 + Math.random() * 0.5,
    });

    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(140, Math.round(w / (reduce ? 30 : 11)));
      flakes = Array.from({ length: count }, () => spawn());
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${f.o})`;
        ctx.shadowColor = 'rgba(200,180,255,0.8)';
        ctx.shadowBlur = f.r * 2;
        ctx.fill();
      }
    };

    const tick = () => {
      for (const f of flakes) {
        f.phase += 0.012;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.phase) * 0.35;
        if (f.y > h + 5) Object.assign(f, spawn(-5));
        if (f.x > w + 5) f.x = -5;
        if (f.x < -5) f.x = w + 5;
      }
      draw();
      raf = requestAnimationFrame(tick);
    };

    resize();
    if (reduce) draw(); else raf = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);

  return (
    <canvas ref={ref} aria-hidden style={{
      position: 'fixed', inset: 0, zIndex: 50, pointerEvents: 'none',
    }} />
  );
}

export default function ChristmasDecor() {
  const season = useChristmasSeason();
  const snowOff = useSyncExternalStore(subscribeSnow, readSnowOff, () => false);

  if (!season) return null;

  const toggle = () => {
    try { localStorage.setItem(SNOW_KEY, snowOff ? '0' : '1'); } catch { /* stockage indisponible */ }
    window.dispatchEvent(new Event('snow-pref'));
  };

  return (
    <>
      <Garland />
      {!snowOff && <Snow />}
      <button
        onClick={toggle}
        title={snowOff ? 'Activer la neige' : 'Couper la neige'}
        aria-label={snowOff ? 'Activer la neige' : 'Couper la neige'}
        style={{
          position: 'fixed', bottom: 24, left: 24, zIndex: 200,
          width: 44, height: 44, borderRadius: '50%', cursor: 'pointer',
          background: 'rgba(15,10,30,0.8)', backdropFilter: 'blur(8px)',
          border: '1px solid rgba(192,132,252,0.45)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 20, opacity: snowOff ? 0.55 : 1,
          boxShadow: '0 4px 16px rgba(168,85,247,0.3)',
        }}
      >❄️</button>
    </>
  );
}
