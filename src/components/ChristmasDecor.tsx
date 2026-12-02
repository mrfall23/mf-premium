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

// Neige légère, pensée pour tourner sans saccade sur les petits téléphones :
// - un seul flocon flou pré-dessiné, recopié (drawImage) au lieu d'un flou par flocon ;
// - vitesse basée sur le temps réel → même vitesse sur écran 60 Hz ou 120 Hz ;
// - la barre d'adresse mobile qui apparaît/disparaît ne relance pas la neige ;
// - moins de flocons sur petit écran ou appareil modeste ;
// - pause quand l'onglet n'est pas visible.
function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const weak = (navigator.hardwareConcurrency || 4) <= 4;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    // Sprite : un flocon blanc au bord doux, dessiné une fois.
    const SPRITE = 32;
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = SPRITE;
    const sctx = sprite.getContext('2d');
    if (!sctx) return;
    const g = sctx.createRadialGradient(SPRITE / 2, SPRITE / 2, 0, SPRITE / 2, SPRITE / 2, SPRITE / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.9)');
    g.addColorStop(1, 'rgba(210,190,255,0)');
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, SPRITE, SPRITE);

    let w = 0, h = 0, raf = 0, last = 0;
    let flakes: Flake[] = [];

    // Vitesses en pixels par seconde.
    const spawn = (y?: number): Flake => ({
      x: Math.random() * w,
      y: y ?? Math.random() * h,
      r: 1 + Math.random() * 2.6,
      vy: 22 + Math.random() * 50,
      vx: -12 + Math.random() * 24,
      phase: Math.random() * Math.PI * 2,
      o: 0.45 + Math.random() * 0.5,
    });

    const target = () => {
      const perPx = reduce ? 30 : weak ? 16 : 11;
      return Math.max(12, Math.min(weak ? 70 : 130, Math.round(w / perPx)));
    };

    const resize = () => {
      const nw = window.innerWidth, nh = window.innerHeight;
      const widthChanged = nw !== w;
      w = nw; h = nh;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Changement de hauteur seul (barre d'adresse mobile) : on garde les flocons.
      if (widthChanged || flakes.length === 0) {
        flakes = Array.from({ length: target() }, () => spawn());
      }
      if (reduce) draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        const size = f.r * 4;
        ctx.globalAlpha = f.o;
        ctx.drawImage(sprite, f.x - size / 2, f.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
    };

    const tick = (t: number) => {
      // dt plafonné : après une pause (onglet caché, appel entrant…) pas de saut.
      const dt = last ? Math.min((t - last) / 1000, 0.05) : 0.016;
      last = t;
      for (const f of flakes) {
        f.phase += dt * 0.8;
        f.y += f.vy * dt;
        f.x += (f.vx + Math.sin(f.phase) * 20) * dt;
        if (f.y > h + 6) Object.assign(f, spawn(-6));
        if (f.x > w + 6) f.x = -6;
        else if (f.x < -6) f.x = w + 6;
      }
      draw();
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce) { last = 0; raf = requestAnimationFrame(tick); }
    };

    resize();
    if (!reduce) raf = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas ref={ref} aria-hidden style={{
      position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
      zIndex: 50, pointerEvents: 'none',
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
