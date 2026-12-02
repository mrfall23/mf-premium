// Habillage de Noël : actif du 1er décembre au 6 janvier inclus (heure du
// Cameroun, UTC+1). En dehors de cette période, toutes les décorations
// disparaissent d'elles-mêmes : rien à retirer à la main.
import { useSyncExternalStore } from 'react';

const TZ_OFFSET_MS = 60 * 60 * 1000; // UTC+1

function localParts(now: Date) {
  const d = new Date(now.getTime() + TZ_OFFSET_MS);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

export function isChristmasSeason(now: Date = new Date()): boolean {
  const { month, day } = localParts(now);
  return month === 12 || (month === 1 && day <= 6);
}

// Prochain Noël (25 décembre 00:00, UTC+1) et prochain Nouvel An.
export function christmasDate(now: Date = new Date()): Date {
  const { year, month } = localParts(now);
  const y = month === 1 ? year - 1 : year;
  return new Date(`${y}-12-25T00:00:00+01:00`);
}

export function newYearDate(now: Date = new Date()): Date {
  const { year, month } = localParts(now);
  const y = month === 1 ? year : year + 1;
  return new Date(`${y}-01-01T00:00:00+01:00`);
}

// La page est pré-rendue : côté serveur on affiche le décor, puis le
// navigateur le retire si on est hors saison (sans erreur d'hydratation).
const noopSubscribe = () => () => {};

export function useChristmasSeason(): boolean {
  return useSyncExternalStore(noopSubscribe, () => isChristmasSeason(), () => true);
}
