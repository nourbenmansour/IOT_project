import { SOURCES } from '../config';
import { useArrosages, useNow } from '../hooks';
import { fmtJourHeure, ilya } from '../utils';

export default function Arrosages() {
  const now = useNow(1000);
  const { data = [], isLoading } = useArrosages();
  const total = data.reduce((s, a) => s + a.dureeS, 0);
  const by = (k: keyof typeof SOURCES) => data.filter((a) => a.source === k).length;
  const day = data.filter((a) => now - new Date(a.horodatage).getTime() < 86_400_000).length;

  return (
    <div className="page">
      <div className="page-title"><div><h1>Arrosages</h1><p>Chaque ouverture de vanne, avec son origine.</p></div></div>
      <div className="grid">
        <div className="card metric c-3" style={{ ['--i' as string]: 0 }}><h3>Total</h3><div className="val"><span className="big-num">{data.length}</span></div></div>
        <div className="card metric c-3" style={{ ['--i' as string]: 1 }}><h3>Dernières 24 h</h3><div className="val"><span className="big-num">{day}</span></div></div>
        <div className="card metric c-3" style={{ ['--i' as string]: 2 }}><h3>Eau ouverte</h3><div className="val"><span className="big-num">{total}</span><span className="unit">s cumulées</span></div></div>
        <div className="card c-3" style={{ ['--i' as string]: 3 }}>
          <h3>Origine</h3>
          {(Object.keys(SOURCES) as (keyof typeof SOURCES)[]).map((k) => (
            <div className="factor" key={k} style={{ gridTemplateColumns: '62px 1fr 30px', marginTop: 6 }}>
              <span style={{ color: SOURCES[k].color }}>{SOURCES[k].label}</span>
              <div className="bar"><i style={{ width: `${data.length ? (by(k) / data.length) * 100 : 0}%`, background: SOURCES[k].color }} /></div>
              <span className="mono">{by(k)}</span>
            </div>
          ))}
        </div>
        <div className="card c-12" style={{ ['--i' as string]: 4 }}>
          <h3>Historique</h3>
          {isLoading ? <div className="skeleton" style={{ height: 200 }} /> : (
            <div className="timeline">
              {data.slice(0, 60).map((a) => (
                <div className="t-item" key={a.id}>
                  <span className="t-dot" style={{ color: SOURCES[a.source].color }} />
                  <div><b>{fmtJourHeure(a.horodatage)}</b> <span className="muted">· {ilya(a.horodatage, now)}</span></div>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><span className="mono">{a.dureeS} s</span><span className="tag" style={{ color: SOURCES[a.source].color }}>{SOURCES[a.source].label}</span></div>
                </div>
              ))}
              {!data.length && <div className="empty">Aucun arrosage pour le moment.</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
