import { useId } from 'react';
import { clamp } from '../utils';

function wavePath(amp: number) {
  let d = `M0 0 Q75 ${-amp} 150 0`;
  for (let i = 1; i < 6; i++) d += ` T${150 * (i + 1)} 0`;
  return d + ' L900 400 L0 400 Z';
}

type Props = { value: number | null; seuil: number; tone: 'ok' | 'warn' | 'danger' };

/** Orbe d'eau : le niveau représente l'humidité du sol, le trait pointillé le seuil de la plante. */
export default function WaterOrb({ value, seuil, tone }: Props) {
  const id = useId().replace(/:/g, '');
  const pct = clamp(value ?? 0, 0, 100);
  const top = 285 - (pct / 100) * 270; // y de la surface (cercle de y=15 à y=285)
  const seuilY = 285 - (clamp(seuil, 0, 100) / 100) * 270;
  const a = tone === 'danger' ? '#ff9a9a' : 'var(--water-a)';
  const b = tone === 'danger' ? '#e5484d' : 'var(--water-b)';
  return (
    <div className="orb-wrap">
      <svg viewBox="0 0 300 300" role="img" aria-label={`Humidité du sol ${value ?? '—'} %`}>
        <defs>
          <clipPath id={`c${id}`}><circle cx="150" cy="150" r="135" /></clipPath>
          <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
          <radialGradient id={`s${id}`} cx="30%" cy="22%" r="60%">
            <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* anneau gradué rotatif */}
        <g className="ring-spin">
          <circle cx="150" cy="150" r="147" fill="none" stroke="var(--accent)" strokeOpacity="0.55" strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" />
        </g>
        <circle cx="150" cy="150" r="135" fill="var(--glass-in)" stroke="var(--border)" strokeWidth="2" />
        <g clipPath={`url(#c${id})`}>
          <g style={{ transform: `translateY(${top}px)`, transition: 'transform 1.4s cubic-bezier(.2,.8,.2,1)' }}>
            <path className="wave2" d={wavePath(9)} fill={`url(#g${id})`} transform="translate(-150 6)" />
            <path className="wave1" d={wavePath(13)} fill={`url(#g${id})`} />
            {[60, 120, 190, 235].map((x, i) => (
              <circle key={x} className="bubble" cx={x} cy={150 + i * 12} r={3 + (i % 3)} fill="#fff" style={{ animationDelay: `${i * 1.4}s` }} />
            ))}
          </g>
          {/* seuil */}
          <line x1="15" x2="285" y1={seuilY} y2={seuilY} stroke="#fff" strokeOpacity="0.85" strokeDasharray="6 6" strokeWidth="2" />
          <rect x="15" y="15" width="270" height="270" fill={`url(#s${id})`} />
        </g>
        <text x="150" y={clamp(seuilY - 7, 30, 270)} textAnchor="middle" fontSize="11" fontFamily="var(--font-m)" fill="#fff" stroke="rgba(0,0,0,.4)" strokeWidth="3" paintOrder="stroke">
          seuil {seuil}%
        </text>
        <text x="150" y="160" textAnchor="middle" fontSize="64" fontWeight="700" fontFamily="var(--font-d)" fill="#fff" stroke="rgba(0,0,0,.35)" strokeWidth="7" paintOrder="stroke" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {value == null ? '—' : value.toFixed(0)}
          <tspan fontSize="26" dx="2">%</tspan>
        </text>
      </svg>
    </div>
  );
}
