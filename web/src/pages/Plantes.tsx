import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { put } from '../api';
import { PROFILES } from '../config';
import { usePlanteActive } from '../hooks';
import { toast } from '../toast';
import type { Plante } from '../types';

function Carte({ p, actif, onPick, i }: { p: Plante; actif: boolean; onPick: () => void; i: number }) {
  const qc = useQueryClient();
  const pr = PROFILES[p.profil];
  const [v, setV] = useState(p.seuilHumidite);
  const save = useMutation({
    mutationFn: () => put(`/plantes/${p.id}`, { seuilHumidite: v }),
    onSuccess: () => { toast(`Seuil de ${p.nom} : ${v} %`, 'ok'); qc.invalidateQueries({ queryKey: ['plantes'] }); },
    onError: (e: Error) => toast(`Échec : ${e.message}`, 'err'),
  });
  return (
    <div className="card plant-card c-4" style={{ ['--i' as string]: i }}>
      <h3>{pr.label}{actif && <span className="tag" style={{ color: 'var(--ok)' }}>SURVEILLÉE</span>}</h3>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <span className="emoji">{pr.emoji}</span>
        <div><h2 style={{ fontSize: '1.5rem' }}>{p.nom}</h2><span className="muted">Seuil d’arrosage</span></div>
        <div className="big-num" style={{ marginLeft: 'auto', fontSize: '2.4rem' }}>{v}<small style={{ fontSize: '1rem' }}>%</small></div>
      </div>
      <div className="zone" style={{ ['--p' as string]: `${v}%` }}>
        <span style={{ left: `${v / 2}%`, color: 'var(--danger)' }}>soif</span>
        <span style={{ left: `${v + (100 - v) / 2}%`, color: 'var(--ok)' }}>ok</span>
      </div>
      <input type="range" min={pr.min} max={pr.max} value={v} onChange={(e) => setV(+e.target.value)} aria-label={`Seuil ${p.nom}`} />
      <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
        <button className="btn primary" disabled={v === p.seuilHumidite || save.isPending} onClick={() => save.mutate()}>Enregistrer</button>
        {!actif && <button className="btn" onClick={onPick}>Surveiller</button>}
        {v !== p.seuilHumidite && <button className="btn" onClick={() => setV(p.seuilHumidite)}>Annuler</button>}
      </div>
    </div>
  );
}

export default function Plantes() {
  const { plantes, plante, setId } = usePlanteActive();
  return (
    <div className="page">
      <div className="page-title"><div><h1>Plantes & seuils</h1><p>Les seuils sont des valeurs de départ, à valider avec des mesures réelles.</p></div></div>
      <div className="grid">
        {plantes.map((p, i) => <Carte key={`${p.id}-${p.seuilHumidite}`} p={p} i={i} actif={p.id === plante?.id} onPick={() => setId(p)} />)}
        {!plantes.length && <div className="card c-12 empty">Chargement des profils…</div>}
      </div>
    </div>
  );
}
