import type { Mesure } from './types';

/** Accepte "2026-12-09T10:00:00", "2026-12-09 10:00:00" ou avec Z. */
export function parseTs(s: string): number {
  const iso = s.includes('T') ? s : s.replace(' ', 'T');
  return new Date(iso).getTime();
}

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function fmtDuree(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `${h} h ${String(m).padStart(2, '0')}`;
  if (m > 0) return `${m} min ${String(s % 60).padStart(2, '0')} s`;
  return `${s} s`;
}

export function ilya(ts: string, now = Date.now()): string {
  const d = now - parseTs(ts);
  if (d < 10_000) return "à l'instant";
  return `il y a ${fmtDuree(d)}`;
}

export const fmtHeure = (ts: number | string) =>
  new Date(typeof ts === 'string' ? parseTs(ts) : ts).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });

export const fmtJourHeure = (ts: number | string) =>
  new Date(typeof ts === 'string' ? parseTs(ts) : ts).toLocaleString('fr-FR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

/** Pente de l'humidité du sol en points / heure (moyenne sur les mesures récentes, hors arrosage). */
export function pentePerHour(ms: Mesure[]): number | null {
  const pts = ms
    .filter((m) => m.humiditeSol != null)
    .slice(-24)
    .map((m) => ({ t: parseTs(m.horodatage), v: m.humiditeSol as number }));
  if (pts.length < 4) return null;
  // régression linéaire simple
  const n = pts.length;
  const t0 = pts[0].t;
  const xs = pts.map((p) => (p.t - t0) / 3_600_000);
  const ys = pts.map((p) => p.v);
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - mx) * (ys[i] - my);
    den += (xs[i] - mx) ** 2;
  }
  return den === 0 ? null : num / den;
}
