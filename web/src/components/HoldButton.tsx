import { useRef, useState, type ReactNode } from 'react';

/** Bouton à appui long : évite les arrosages accidentels (maintenir ~1 s). */
export default function HoldButton({ onConfirm, disabled, children, ms = 900 }: { onConfirm: () => void; disabled?: boolean; children: ReactNode; ms?: number }) {
  const [p, setP] = useState(0);
  const raf = useRef(0);
  const start = useRef(0);
  const tick = () => {
    const v = Math.min(1, (performance.now() - start.current) / ms);
    setP(v);
    if (v >= 1) { stop(); onConfirm(); } else raf.current = requestAnimationFrame(tick);
  };
  const begin = () => { if (disabled || start.current) return; start.current = performance.now(); raf.current = requestAnimationFrame(tick); };
  const stop = () => { cancelAnimationFrame(raf.current); start.current = 0; setP(0); };
  return (
    <button
      className="hold" disabled={disabled}
      onPointerDown={begin} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
      onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && !e.repeat && begin()}
      onKeyUp={stop}
    >
      <i className="fill" style={{ transform: `scaleX(${p})` }} />
      <span>{children}</span>
    </button>
  );
}
