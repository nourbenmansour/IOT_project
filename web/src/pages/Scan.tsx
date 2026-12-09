import { useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { put } from '../api';
import { ESPECES, identifier, type Espece } from '../ia-stub';
import { useDernier, usePlanteActive } from '../hooks';
import { toast } from '../toast';

type Etat = 'ok' | 'warn' | 'danger' | 'idle';

export default function Scan() {
  const { data: dernier } = useDernier();
  const { plante } = usePlanteActive();
  const qc = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const [img, setImg] = useState<string>();
  const [espece, setEspece] = useState<Espece | null>(null);
  const [confiance, setConfiance] = useState<number | null>(null);
  const [drag, setDrag] = useState(false);

  useEffect(() => () => { if (img) URL.revokeObjectURL(img); }, [img]);

  const scan = useMutation({
    mutationFn: (f: File) => identifier(f),
    onSuccess: (r) => { setEspece(r.espece); setConfiance(r.confiance); },
  });
  const appliquer = useMutation({
    mutationFn: () => put(`/plantes/${plante!.id}`, { seuilHumidite: espece!.seuilHumidite }),
    onSuccess: () => { toast(`Seuil de ${plante!.nom} réglé à ${espece!.seuilHumidite} %`, 'ok'); qc.invalidateQueries({ queryKey: ['plantes'] }); },
    onError: (e: Error) => toast(`Échec : ${e.message}`, 'err'),
  });

  const choisir = (f?: File | null) => {
    if (!f || !f.type.startsWith('image/')) return;
    setImg(URL.createObjectURL(f)); setEspece(null); setConfiance(null);
    scan.mutate(f);
  };

  // Chaîne de décision décrite par l'équipe : photo -> espèce -> capteur -> météo -> arrosage
  const seuil = espece?.seuilHumidite ?? plante?.seuilHumidite ?? 40;
  const sol = dernier?.humiditeSol ?? null;
  const pluie = dernier?.pluiePrevue ?? 0;
  const soif = sol != null && sol < seuil;
  const steps: { n: string; t: string; d: string; s: Etat }[] = [
    { n: '1', t: 'Photo → espèce', d: espece ? `${espece.nom} (${confiance} %)` : 'Aucune photo analysée', s: espece ? 'ok' : 'idle' },
    { n: '2', t: 'Besoin en eau', d: espece ? `${espece.niveau} · seuil ${seuil} %` : `seuil ${seuil} % (plante active)`, s: espece ? 'ok' : 'idle' },
    { n: '3', t: 'Capteur du sol', d: sol == null ? 'pas de mesure' : `${sol.toFixed(0)} % ${soif ? '< seuil : sec' : '≥ seuil : humide'}`, s: sol == null ? 'idle' : soif ? 'danger' : 'ok' },
    { n: '4', t: 'Météo', d: soif ? (pluie > 0.5 ? `pluie ${pluie} mm : on attend` : 'pas de pluie') : 'non nécessaire', s: soif ? (pluie > 0.5 ? 'warn' : 'ok') : 'idle' },
    { n: '5', t: 'Décision', d: !soif ? 'Ne pas arroser' : pluie > 0.5 ? 'Reporter l’arrosage' : 'Arroser', s: !soif ? 'ok' : pluie > 0.5 ? 'warn' : 'danger' },
  ];

  return (
    <div className="page">
      <div className="page-title"><div><h1>Scanner une plante</h1><p>Photo → espèce → besoin en eau → capteur → météo → arrosage.</p></div>
        <span className="tag" style={{ color: 'var(--c-ia)' }}>MAQUETTE · modèle IA à brancher</span></div>

      <div className="grid">
        <section className="card c-5" style={{ ['--i' as string]: 0 }}>
          <h3>Photo</h3>
          <div className={`drop ${drag ? 'over' : ''}`}
            onClick={() => input.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); choisir(e.dataTransfer.files[0]); }}>
            {img ? <img src={img} alt="Plante" /> : <div><div style={{ fontSize: '2.6rem' }}>📷</div><b>Prendre ou déposer une photo</b><p className="muted">Sur téléphone : ouvre l’appareil photo</p></div>}
            {scan.isPending && <div className="scanline" />}
          </div>
          <input ref={input} type="file" accept="image/*" capture="environment" hidden onChange={(e) => choisir(e.target.files?.[0])} />
          <div className="toolbar" style={{ marginTop: 14, marginBottom: 0 }}>
            <button className="btn" onClick={() => input.current?.click()}>Choisir une image</button>
            <select className="btn" value={espece?.nom ?? ''} onChange={(e) => { const x = ESPECES.find((s) => s.nom === e.target.value) ?? null; setEspece(x); setConfiance(x ? 100 : null); }}>
              <option value="">… ou choisir l’espèce</option>
              {ESPECES.map((s) => <option key={s.nom}>{s.nom}</option>)}
            </select>
          </div>
        </section>

        <section className="card c-7" style={{ ['--i' as string]: 1 }}>
          <h3>Résultat {scan.isPending && <span className="muted">analyse…</span>}</h3>
          {espece ? (
            <>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                <span style={{ fontSize: '3rem' }}>{espece.emoji}</span>
                <div><h2 style={{ fontSize: '1.8rem' }}>{espece.nom}</h2><span className="muted">Confiance {confiance} % · besoin en eau {espece.niveau}</span></div>
              </div>
              <p style={{ margin: '14px 0' }}>{espece.conseil}</p>
              <div className="bar"><i style={{ width: `${espece.seuilHumidite}%` }} /></div>
              <p className="muted" style={{ fontSize: '.85rem', margin: '8px 0 16px' }}>Seuil d’arrosage recommandé : <b className="mono">{espece.seuilHumidite} %</b></p>
              <button className="btn primary" disabled={!plante || appliquer.isPending} onClick={() => appliquer.mutate()}>
                Appliquer à {plante?.nom ?? 'la plante'}
              </button>
            </>
          ) : <div className="empty">{scan.isPending ? 'Identification en cours…' : 'Ajoute une photo pour identifier la plante.'}</div>}
          <p className="muted" style={{ fontSize: '.78rem', marginTop: 18 }}>Résultat simulé : l’identification réelle (Hugging Face PlantID-Recognizer, base Perenual) sera fournie par l’équipe IA via <span className="mono">POST /ia/identifier</span>.</p>
        </section>

        <section className="card c-12" style={{ ['--i' as string]: 2 }}>
          <h3>Chaîne de décision (live)</h3>
          <div className="steps">
            {steps.map((s) => (
              <div key={s.n} className={`step st-${s.s}`}><span className="num">{s.n}</span><b>{s.t}</b><span className="muted">{s.d}</span></div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
