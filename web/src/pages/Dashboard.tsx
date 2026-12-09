import { useMutation } from '@tanstack/react-query';
import { post } from '../api';
import { CONFIG, PROFILES, SOURCES } from '../config';
import { useArrosages, useDernier, useMesures, useMode, useNow, usePlanteActive, useVanne } from '../hooks';
import { toast } from '../toast';
import { useArroser } from '../actions';
import { clamp, fmtDuree, fmtHeure, ilya, parseTs, pentePerHour } from '../utils';
import WaterOrb from '../components/WaterOrb';
import Sparkline from '../components/Sparkline';
import HoldButton from '../components/HoldButton';

export default function Dashboard() {
  const now = useNow(1000);
  const { data: dernier, isError } = useDernier();
  const { data: mesures = [] } = useMesures(3);
  const { data: arrosages = [] } = useArrosages();
  const { plantes, plante, setId } = usePlanteActive();
  const [mode, setMode] = useMode();
  const arroser = useArroser();
  const vanne = useVanne(arrosages, now);

  const soil = dernier?.humiditeSol ?? null;
  const seuil = plante?.seuilHumidite ?? 35;
  const pluie = dernier?.pluiePrevue ?? 0;
  const pente = pentePerHour(mesures);
  const lastArr = arrosages[0];
  const sinceMs = lastArr ? now - parseTs(lastArr.horodatage) - lastArr.dureeS * 1000 : null;
  const cooldownMs = sinceMs == null ? 0 : Math.max(0, CONFIG.delaiMinMin * 60_000 - sinceMs);

  const tone: 'ok' | 'warn' | 'danger' = soil == null ? 'warn' : soil < seuil ? 'danger' : soil < seuil + 10 ? 'warn' : 'ok';
  const label = soil == null ? 'En attente de mesure' : soil < seuil ? 'Elle a soif' : soil < seuil + 10 ? 'Bientôt soif' : soil > 85 ? 'Saturée' : 'Bien hydratée';

  // Prévision de soif (extrapolation de la tendance)
  let soifDans: string;
  let soifMs: number | null = null;
  if (soil == null) soifDans = '—';
  else if (soil < seuil) soifDans = 'Maintenant';
  else if (pente == null || pente > -0.05) soifDans = 'Stable';
  else { soifMs = ((soil - seuil) / -pente) * 3_600_000; soifDans = `~ ${fmtDuree(soifMs)}`; }

  // Décision système (explicable)
  let verdict = 'Rien à faire', why = 'Humidité dans la plage cible.';
  if (soil != null && soil < seuil) {
    if (pluie > 0.5) { verdict = 'Arrosage reporté'; why = `Pluie prévue (${pluie} mm) — on attend.`; }
    else if (cooldownMs > 0) { verdict = 'Arrosage verrouillé'; why = `Garde-fou : délai minimum, encore ${fmtDuree(cooldownMs)}.`; }
    else { verdict = 'Arrosage requis'; why = 'Sous le seuil de la plante, aucune contrainte active.'; }
  }
  const factors = [
    { n: 'Sol vs seuil', v: soil == null ? 0 : clamp(1 - (soil - seuil + 10) / 40, 0, 1), t: soil == null ? '—' : `${(soil - seuil).toFixed(0)} pts` },
    { n: 'Tendance', v: pente == null ? 0 : clamp(-pente / 3, 0, 1), t: pente == null ? '—' : `${pente.toFixed(1)}/h` },
    { n: 'Pluie prévue', v: clamp(pluie / 3, 0, 1), t: `${pluie} mm` },
    { n: 'Chaleur', v: clamp(((dernier?.temperature ?? 20) - 15) / 20, 0, 1), t: `${dernier?.temperature ?? '—'}°` },
    { n: 'Depuis arrosage', v: sinceMs == null ? 0 : clamp(sinceMs / 86_400_000, 0, 1), t: sinceMs == null ? '—' : fmtDuree(sinceMs) },
  ];

  // Alertes (F10)
  const age = dernier ? now - parseTs(dernier.horodatage) : null;
  const alerts: { k: 'warn' | 'danger'; t: string }[] = [];
  if (isError) alerts.push({ k: 'danger', t: 'Perte de connexion avec l’API.' });
  if (age != null && age > CONFIG.capteurSilencieuxMin * 60_000) alerts.push({ k: 'danger', t: `Aucune mesure depuis ${fmtDuree(age)} — capteur ou liaison USB ?` });
  if (dernier && (soil == null || soil < 0 || soil > 100)) alerts.push({ k: 'danger', t: 'Valeur du capteur d’humidité aberrante.' });

  const feedback = useMutation({
    mutationFn: (avis: 'trop_tot' | 'trop_tard') => post('/feedback', { mesureId: dernier!.id, avis }),
    onSuccess: () => toast('Merci ! Retour enregistré pour réentraîner le modèle.', 'ok'),
    onError: (e: Error) => toast(`Échec : ${e.message}`, 'err'),
  });

  const spark = (k: 'temperature' | 'humiditeAir' | 'pluiePrevue') => mesures.map((m) => m[k]).filter((v): v is number => v != null);
  const delta = (arr: number[]) => (arr.length > 2 ? arr[arr.length - 1] - arr[0] : 0);
  const dTemp = delta(spark('temperature'));
  const dAir = delta(spark('humiditeAir'));
  const pr = PROFILES[plante?.profil ?? 'interieur'];
  const ringR = 80, circ = 2 * Math.PI * ringR;
  const frac = vanne.ouverte ? vanne.restantMs / Math.max(vanne.dureeMs, 1) : 0;

  return (
    <div className="page grid">
      <section className="card hero c-8" style={{ ['--i' as string]: 0 }}>
        <WaterOrb value={soil} seuil={seuil} tone={tone} />
        <div>
          <span className={`state-badge state-${tone}`}><span className={`dot ${tone === 'ok' ? '' : 'off'}`} />{label}</span>
          <h2>{plante ? `${pr.emoji} ${plante.nom}` : 'Ma plante'}</h2>
          <p className="muted">
            {dernier ? `Dernière mesure ${ilya(dernier.horodatage, now)} · ${fmtHeure(dernier.horodatage)}` : 'Aucune mesure reçue pour le moment'}
          </p>
          <div className="plant-chips">
            {plantes.map((p) => (
              <button key={p.id} className={`pill ${p.id === plante?.id ? 'on' : ''}`} onClick={() => setId(p)}>
                {PROFILES[p.profil].emoji} {p.nom}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="seg" role="group" aria-label="Mode">
              <button className={mode === 'auto' ? 'on' : ''} onClick={() => setMode('auto')}>⚡ Auto</button>
              <button className={mode === 'manuel' ? 'on' : ''} onClick={() => setMode('manuel')}>✋ Manuel</button>
            </div>
            <span className="muted" style={{ fontSize: '.85rem' }}>
              {mode === 'auto' ? 'Le système décide (règle + IA).' : 'Arrosage à la demande uniquement.'}
            </span>
          </div>
        </div>
      </section>

      <section className="card c-4" style={{ ['--i' as string]: 1 }}>
        <h3>Vanne <span className={`tag`} style={{ color: vanne.ouverte ? 'var(--water-a)' : 'var(--ok)' }}>{vanne.ouverte ? 'OUVERTE' : '🔒 FERMÉE'}</span></h3>
        <div className="valve">
          <div className="valve-ring">
            <svg viewBox="0 0 200 200">
              <circle cx="100" cy="100" r={ringR} fill="none" stroke="var(--glass-in)" strokeWidth="14" />
              <circle cx="100" cy="100" r={ringR} fill="none" stroke="url(#vg)" strokeWidth="14" strokeLinecap="round"
                strokeDasharray={circ} strokeDashoffset={circ * (1 - frac)} style={{ transition: 'stroke-dashoffset 1s linear' }} />
              <defs><linearGradient id="vg"><stop offset="0" stopColor="var(--water-a)" /><stop offset="1" stopColor="var(--accent)" /></linearGradient></defs>
            </svg>
            <div className="center">
              <div className="big-num" style={{ fontSize: '2.4rem' }}>{vanne.ouverte ? Math.ceil(vanne.restantMs / 1000) : CONFIG.dureeMaxS}<small style={{ fontSize: '1rem' }}> s</small></div>
              <div className="muted" style={{ fontSize: '.78rem' }}>{vanne.ouverte ? 'avant fermeture' : 'durée max / arrosage'}</div>
            </div>
          </div>
          {vanne.ouverte
            ? <button className="btn danger" style={{ width: '100%' }} onClick={arroser.close}>Fermer maintenant</button>
            : <HoldButton disabled={arroser.pending} onConfirm={arroser.open}>💧 Maintenir pour arroser</HoldButton>}
          <p className="muted" style={{ fontSize: '.78rem' }}>Appui long de 1 s : évite les arrosages accidentels. Le firmware impose toujours la durée max.</p>
        </div>
      </section>

      {([
        { t: 'Température', v: dernier?.temperature, u: '°C', arr: spark('temperature'), d: dTemp, c: 'var(--temp)' },
        { t: "Humidité de l'air", v: dernier?.humiditeAir, u: '%', arr: spark('humiditeAir'), d: dAir, c: 'var(--water-a)' },
        { t: 'Pluie prévue (Villeurbanne)', v: dernier?.pluiePrevue, u: 'mm', arr: spark('pluiePrevue'), d: 0, c: 'var(--c-ia)' },
      ] as const).map((m, i) => (
        <section key={m.t} className="card metric c-4" style={{ ['--i' as string]: 2 + i }}>
          <h3>{m.t}{m.d !== 0 && <span className="delta">{m.d > 0 ? '▲' : '▼'} {Math.abs(m.d).toFixed(1)}</span>}</h3>
          <div className="val"><span className="big-num">{m.v ?? '—'}</span><span className="unit">{m.u}</span></div>
          <Sparkline values={[...m.arr]} color={m.c} />
        </section>
      ))}

      <section className="card c-5" style={{ ['--i' as string]: 5 }}>
        <h3>Décision du système <span className="chip">soif dans : <b className="mono">{soifDans}</b></span></h3>
        <div className="verdict" style={{ color: verdict === 'Arrosage requis' ? 'var(--water-a)' : undefined }}>{verdict}</div>
        <p className="muted" style={{ fontSize: '.9rem' }}>{why}</p>
        {factors.map((f) => (
          <div className="factor" key={f.n}>
            <span className="muted">{f.n}</span>
            <div className="bar"><i style={{ width: `${Math.max(3, f.v * 100)}%` }} /></div>
            <span className="mono" style={{ textAlign: 'right' }}>{f.t}</span>
          </div>
        ))}
        {soifMs != null && <p className="muted" style={{ fontSize: '.78rem', marginTop: 14 }}>Estimation par tendance locale ; le modèle IA affine ce résultat.</p>}
      </section>

      <section className="card c-3" style={{ ['--i' as string]: 6 }}>
        <h3>Garde-fous (F5)</h3>
        <div className="factor" style={{ gridTemplateColumns: '1fr auto' }}><span className="muted">Durée max</span><b className="mono">{CONFIG.dureeMaxS} s</b></div>
        <div className="factor" style={{ gridTemplateColumns: '1fr auto' }}><span className="muted">Délai min</span><b className="mono">{CONFIG.delaiMinMin} min</b></div>
        <div className="factor" style={{ gridTemplateColumns: '1fr auto' }}><span className="muted">Verrou</span><b className="mono" style={{ color: cooldownMs ? 'var(--warn)' : 'var(--ok)' }}>{cooldownMs ? fmtDuree(cooldownMs) : 'libre'}</b></div>
        <div className="bar" style={{ marginTop: 18 }}><i style={{ width: `${cooldownMs ? 100 - (cooldownMs / (CONFIG.delaiMinMin * 60_000)) * 100 : 100}%` }} /></div>
        <p className="muted" style={{ fontSize: '.78rem', marginTop: 10 }}>L’IA ne peut jamais dépasser ces limites.</p>
      </section>

      <section className="card c-4" style={{ ['--i' as string]: 7 }}>
        <h3>Alertes & retour</h3>
        {alerts.length === 0 && <div className="alert ok">✓ Capteur, liaison et vanne nominaux.</div>}
        {alerts.map((a) => <div key={a.t} className={`alert ${a.k}`}>⚠ {a.t}</div>)}
        <p className="muted" style={{ fontSize: '.85rem', marginTop: 10 }}>Le dernier arrosage était…</p>
        <div className="fb">
          <button className="btn" disabled={!dernier || feedback.isPending} onClick={() => feedback.mutate('trop_tot')}>⏱ Trop tôt</button>
          <button className="btn" disabled={!dernier || feedback.isPending} onClick={() => feedback.mutate('trop_tard')}>🥀 Trop tard</button>
        </div>
      </section>

      <section className="card c-12" style={{ ['--i' as string]: 8 }}>
        <h3>Derniers arrosages</h3>
        <div className="timeline">
          {arrosages.slice(0, 5).map((a) => (
            <div className="t-item" key={a.id}>
              <span className="t-dot" style={{ color: SOURCES[a.source].color }} />
              <div><b>{fmtHeure(a.horodatage)}</b> <span className="muted">· {ilya(a.horodatage, now)} · {a.dureeS} s</span></div>
              <span className="tag" style={{ color: SOURCES[a.source].color }}>{SOURCES[a.source].label}</span>
            </div>
          ))}
          {!arrosages.length && <div className="empty">Aucun arrosage enregistré.</div>}
        </div>
      </section>
    </div>
  );
}
