import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toggleTheme } from '../theme';
import { useArroser } from '../actions';

export default function Palette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const nav = useNavigate();
  const arroser = useArroser();

  const items = useMemo(() => [
    { l: 'Aller au tableau de bord', k: 'G D', f: () => nav('/') },
    { l: 'Aller aux courbes', k: 'G C', f: () => nav('/courbes') },
    { l: "Aller à l'historique des arrosages", k: 'G A', f: () => nav('/arrosages') },
    { l: 'Aller aux plantes & seuils', k: 'G P', f: () => nav('/plantes') },
    { l: 'Scanner une plante (photo)', k: 'G S', f: () => nav('/scanner') },
    { l: 'Basculer clair / sombre', k: 'T', f: toggleTheme },
    { l: 'Arroser maintenant', k: '💧', f: () => arroser.open() },
    { l: 'Fermer la vanne', k: '⛔', f: () => arroser.close() },
  ], [nav, arroser]);
  const shown = items.filter((i) => i.l.toLowerCase().includes(q.toLowerCase()));

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((o) => !o); setQ(''); setSel(0); }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  if (!open) return null;
  const run = (i: number) => { shown[i]?.f(); setOpen(false); };
  return (
    <div className="palette-bg" onClick={() => setOpen(false)}>
      <div className="palette" onClick={(e) => e.stopPropagation()}>
        <input autoFocus placeholder="Que voulez-vous faire ?" value={q}
          onChange={(e) => { setQ(e.target.value); setSel(0); }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, shown.length - 1)); }
            if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
            if (e.key === 'Enter') run(sel);
          }} />
        <ul>{shown.map((i, n) => <li key={i.l} className={n === sel ? 'sel' : ''} onMouseEnter={() => setSel(n)} onClick={() => run(n)}><span>{i.l}</span><kbd>{i.k}</kbd></li>)}
          {!shown.length && <li className="muted">Aucun résultat</li>}</ul>
      </div>
    </div>
  );
}
