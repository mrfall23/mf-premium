'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { christmasDate, newYearDate, useChristmasSeason } from '@/lib/christmas';

type Phase = { title: string; sub: string; target: Date | null; label: string };

function currentPhase(now: Date): Phase {
  const xmas = christmasDate(now);
  const ny = newYearDate(now);
  const t = now.getTime();
  if (t < xmas.getTime()) {
    return { title: 'JOYEUX NOËL', sub: 'La magie des fêtes arrive. Offre (ou offre-toi) le meilleur du streaming à petit prix.', target: xmas, label: 'avant Noël' };
  }
  if (t < xmas.getTime() + 86400000) {
    return { title: 'JOYEUX NOËL !', sub: "Toute l'équipe MF Premium te souhaite un merveilleux Noël en famille. 🎅", target: null, label: '' };
  }
  if (t < ny.getTime()) {
    return { title: 'BONNE ANNÉE', sub: "On termine l'année en beauté : prépare tes soirées films et musique du réveillon.", target: ny, label: 'avant le Nouvel An' };
  }
  return { title: `BONNE ANNÉE ${new Date(ny.getTime() + 3600000).getUTCFullYear()}`, sub: 'Merci pour ta confiance. Une nouvelle année pleine de séries, films et musique commence !', target: null, label: '' };
}

function split(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { j: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

const ORNAMENTS: [number, number, string][] = [
  [100, 92, '#ff3b5c'], [82, 120, '#ffd166'], [118, 128, '#4cc9f0'],
  [66, 160, '#c084fc'], [100, 166, '#2ee59d'], [136, 156, '#ff3b5c'],
  [56, 200, '#ffd166'], [88, 206, '#4cc9f0'], [120, 200, '#ff3b5c'], [148, 206, '#c084fc'],
];

function Tree() {
  return (
    <svg viewBox="0 0 200 280" width="100%" style={{ maxWidth: 260, display: 'block', margin: '0 auto', overflow: 'visible' }} aria-hidden>
      <defs>
        <linearGradient id="xt-leaf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2fbf71" />
          <stop offset="1" stopColor="#0d5c36" />
        </linearGradient>
        <radialGradient id="xt-star" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff7c2" />
          <stop offset="1" stopColor="#ffbf1f" />
        </radialGradient>
      </defs>

      {/* Halo */}
      <ellipse cx="100" cy="150" rx="95" ry="120" fill="rgba(255,209,102,0.07)" />

      {/* Tronc */}
      <rect x="90" y="226" width="20" height="22" rx="3" fill="#6b3a1e" />

      {/* Étages du sapin */}
      <path d="M100 150 L160 230 Q100 242 40 230 Z" fill="url(#xt-leaf)" />
      <path d="M100 110 L148 182 Q100 194 52 182 Z" fill="url(#xt-leaf)" />
      <path d="M100 62 L132 132 Q100 142 68 132 Z" fill="url(#xt-leaf)" />

      {/* Neige sur les branches */}
      <path d="M44 229 Q100 240 156 229 Q100 234 44 229" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
      <path d="M56 181 Q100 192 144 181" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.85" />
      <path d="M71 131 Q100 140 129 131" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.85" />

      {/* Guirlandes dorées */}
      <path d="M74 112 Q100 124 124 108" stroke="#ffd166" strokeWidth="1.6" fill="none" strokeDasharray="2 4" />
      <path d="M62 154 Q100 172 140 150" stroke="#ffd166" strokeWidth="1.6" fill="none" strokeDasharray="2 4" />
      <path d="M50 196 Q100 218 152 194" stroke="#ffd166" strokeWidth="1.6" fill="none" strokeDasharray="2 4" />

      {/* Boules qui scintillent */}
      {ORNAMENTS.map(([cx, cy, c], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r="9" fill={c} opacity="0.25" />
          <circle cx={cx} cy={cy} r="5" fill={c}
            className="xmas-twinkle" style={{ animationDelay: `${(i * 0.37) % 2}s` }} />
        </g>
      ))}

      {/* Étoile */}
      <circle cx="100" cy="56" r="24" fill="rgba(255,209,102,0.22)" />
      <g className="xmas-star">
        <path d="M100 34 L106 50 L123 50 L109 60 L114 76 L100 66 L86 76 L91 60 L77 50 L94 50 Z" fill="url(#xt-star)" />
      </g>

      {/* Cadeaux */}
      <g>
        <rect x="34" y="232" width="34" height="26" rx="3" fill="#e5384f" />
        <rect x="48" y="232" width="6" height="26" fill="#ffd166" />
        <rect x="34" y="242" width="34" height="6" fill="#ffd166" />
        <path d="M51 232 q-10 -10 -12 -2 q2 4 12 2 q10 -10 12 -2 q-2 4 -12 2" fill="#ffd166" />

        <rect x="128" y="226" width="40" height="32" rx="3" fill="#7c3aed" />
        <rect x="145" y="226" width="6" height="32" fill="#2ee59d" />
        <rect x="128" y="238" width="40" height="6" fill="#2ee59d" />
        <path d="M148 226 q-11 -11 -13 -2 q2 4 13 2 q11 -11 13 -2 q-2 4 -13 2" fill="#2ee59d" />

        <rect x="92" y="244" width="26" height="16" rx="2" fill="#4cc9f0" />
        <rect x="102" y="244" width="5" height="16" fill="#fff" />
      </g>

      {/* Sol enneigé */}
      <ellipse cx="100" cy="262" rx="96" ry="8" fill="rgba(255,255,255,0.18)" />
    </svg>
  );
}

export default function ChristmasHero() {
  const season = useChristmasSeason();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  if (!season) return null;

  const phase: Phase = now ? currentPhase(now) : {
    title: 'JOYEUX NOËL', sub: 'La magie des fêtes arrive. Offre (ou offre-toi) le meilleur du streaming à petit prix.',
    target: new Date(0), label: 'avant Noël',
  };
  const left = now && phase.target ? split(phase.target.getTime() - now.getTime()) : null;

  return (
    <section style={{ padding: '0 clamp(16px,5vw,40px)', margin: '0 auto 64px', maxWidth: 1200 }}>
      <div style={{
        position: 'relative', overflow: 'hidden', borderRadius: 24,
        border: '1px solid rgba(255,209,102,0.35)',
        background:
          'radial-gradient(ellipse 60% 80% at 85% 50%, rgba(46,229,157,0.16) 0%, transparent 65%),' +
          'radial-gradient(ellipse 70% 90% at 0% 0%, rgba(229,56,79,0.28) 0%, transparent 70%),' +
          'linear-gradient(135deg, #1a0816 0%, #0b0a1c 55%, #061a14 100%)',
        boxShadow: '0 0 60px rgba(229,56,79,0.15), 0 0 40px rgba(46,229,157,0.08)',
        padding: 'clamp(28px,5vw,48px)',
        display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 32,
      }}>
        {/* Étoiles de fond */}
        <div aria-hidden style={{
          position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.6,
          backgroundImage:
            'radial-gradient(1.5px 1.5px at 12% 22%, #fff, transparent),radial-gradient(1px 1px at 32% 70%, #fff, transparent),' +
            'radial-gradient(1.5px 1.5px at 55% 15%, #ffd166, transparent),radial-gradient(1px 1px at 72% 82%, #fff, transparent),' +
            'radial-gradient(1px 1px at 90% 12%, #fff, transparent),radial-gradient(1.5px 1.5px at 44% 48%, #fff, transparent)',
        }} />

        <div style={{ flex: '1 1 300px', minWidth: 0, position: 'relative' }}>
          <div style={{
            display: 'inline-block', background: 'rgba(229,56,79,0.18)', border: '1px solid rgba(255,107,129,0.6)',
            borderRadius: 999, padding: '6px 16px', fontSize: 11, fontWeight: 700, letterSpacing: 2,
            color: '#ff8fa3', textTransform: 'uppercase', marginBottom: 18,
          }}>🎄 Saison des fêtes</div>

          <h2 style={{
            fontFamily: 'var(--font-orbitron, Orbitron), sans-serif', fontWeight: 900,
            fontSize: 'clamp(26px,7vw,54px)', lineHeight: 1.1, letterSpacing: 1, marginBottom: 14, overflowWrap: 'break-word',
            background: 'linear-gradient(135deg,#fff 30%,#ffd166 65%,#ff6b81 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            filter: 'drop-shadow(0 0 18px rgba(255,209,102,0.25))',
          }}>{phase.title}</h2>

          <p style={{ color: '#d6cce6', fontSize: 15, lineHeight: 1.65, marginBottom: 24, maxWidth: 480 }}>
            {phase.sub}
          </p>

          {phase.target && (
            <div style={{ marginBottom: 26 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 'clamp(6px,2vw,10px)', maxWidth: 300 }}>
                {(['j', 'h', 'm', 's'] as const).map((k) => (
                  <div key={k} style={{
                    minWidth: 0, padding: '10px 4px', textAlign: 'center', borderRadius: 12,
                    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,209,102,0.3)',
                  }}>
                    <div style={{ fontFamily: 'var(--font-orbitron)', fontWeight: 900, fontSize: 'clamp(18px,5.5vw,24px)', color: '#fff', fontVariantNumeric: 'tabular-nums' }}>
                      {left ? String(left[k]).padStart(2, '0') : '--'}
                    </div>
                    <div style={{ fontSize: 10, letterSpacing: 1, color: '#ffd166', textTransform: 'uppercase', marginTop: 2 }}>
                      {{ j: 'jours', h: 'heures', m: 'min', s: 'sec' }[k]}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: 12, color: '#9d8fb5', marginTop: 8, letterSpacing: 1 }}>{phase.label}</div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link href="/boutique" className="btn-xmas" style={{ padding: '13px 30px', fontSize: 12, display: 'inline-block', textDecoration: 'none' }}>
              🎁 Offrir un abonnement
            </Link>
            <Link href="/combos" className="btn-outline-purple" style={{ padding: '13px 30px', fontSize: 12, display: 'inline-block', textDecoration: 'none' }}>
              Voir les combos
            </Link>
          </div>
        </div>

        <div style={{ flex: '0 1 260px', margin: '0 auto', position: 'relative' }}>
          <Tree />
        </div>
      </div>
    </section>
  );
}
