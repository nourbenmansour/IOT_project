import { useMemo, useState } from 'react';
import { Area, CartesianGrid, ComposedChart, Line, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useArrosages, useMesures, usePlanteActive } from '../hooks';
import { fmtHeure, fmtJourHeure, parseTs } from '../utils';

const RANGES = [{ h: 6, l: '6 h' }, { h: 24, l: '24 h' }, { h: 48, l: '48 h' }, { h: 168, l: '7 j' }];
const SERIES = [
  { k: 'sol', l: 'Humidité du sol', c: 'var(--water-a)' },
  { k: 'temp', l: 'Température', c: 'var(--temp)' },
  { k: 'air', l: "Humidité de l'air", c: 'var(--c-ia)' },
] as const;

export default function Courbes() {
  const [h, setH] = useState(24);
  const [on, setOn] = useState<Record<string, boolean>>({ sol: true, temp: true, air: false });
  const { data: mesures = [], isLoading } = useMesures(h);
  const { data: arrosages = [] } = useArrosages();
  const { plante } = usePlanteActive();

  const data = useMemo(() => {
    const step = Math.max(1, Math.ceil(mesures.length / 500)); // allègement
    return mesures.filter((_, i) => i % step === 0).map((m) => ({ t: parseTs(m.horodatage), sol: m.humiditeSol, temp: m.temperature, air: m.humiditeAir }));
  }, [mesures]);
  const t0 = data[0]?.t ?? 0;
  const marks = arrosages.map((a) => ({ a, t: parseTs(a.horodatage) })).filter((x) => x.t >= t0);
  const nearest = (t: number) => data.reduce((b, d) => (Math.abs(d.t - t) < Math.abs(b.t - t) ? d : b), data[0]);

  const stat = (k: 'sol' | 'temp' | 'air') => {
    const v = data.map((d) => d[k]).filter((x): x is number => x != null);
    return v.length ? { min: Math.min(...v), max: Math.max(...v), avg: v.reduce((a, b) => a + b, 0) / v.length } : null;
  };
  const s = stat('sol');

  return (
    <div className="page">
      <div className="page-title"><div><h1>Courbes</h1><p>Humidité, température et arrosages dans le temps.</p></div>
        <div className="seg">{RANGES.map((r) => <button key={r.h} className={h === r.h ? 'on' : ''} onClick={() => setH(r.h)}>{r.l}</button>)}</div>
      </div>
      <div className="card" style={{ ['--i' as string]: 0 }}>
        <div className="toolbar">
          {SERIES.map((x) => (
            <button key={x.k} className={`legend-chip ${on[x.k] ? 'on' : ''}`} style={{ color: x.c }} onClick={() => setOn({ ...on, [x.k]: !on[x.k] })}>
              <i /><span style={{ color: 'var(--texte)' }}>{x.l}</span>
            </button>
          ))}
          <span className="muted" style={{ fontSize: '.8rem', marginLeft: 'auto' }}>◆ = arrosage · pointillé = seuil {plante?.nom}</span>
        </div>
        {isLoading ? <div className="skeleton" style={{ height: 400 }} /> : (
          <div style={{ height: 420 }}>
            <ResponsiveContainer>
              <ComposedChart data={data} margin={{ top: 10, right: 8, left: -14, bottom: 0 }}>
                <defs>
                  <linearGradient id="solg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--water-a)" stopOpacity={0.5} /><stop offset="1" stopColor="var(--water-b)" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="t" type="number" scale="time" domain={['dataMin', 'dataMax']} tickFormatter={(t) => (h > 24 ? fmtJourHeure(t).split(',')[0] : fmtHeure(t))} stroke="var(--muted)" tick={{ fontSize: 12 }} minTickGap={50} />
                <YAxis stroke="var(--muted)" tick={{ fontSize: 12 }} domain={[0, 100]} />
                <Tooltip content={({ active, payload }) => active && payload?.length ? (
                  <div className="tip"><b>{fmtJourHeure(payload[0].payload.t)}</b>
                    {payload.map((p) => <div key={String(p.dataKey)}><span style={{ color: p.color }}>● {SERIES.find((x) => x.k === p.dataKey)?.l}</span><span className="mono">{Number(p.value).toFixed(1)}</span></div>)}
                  </div>) : null} />
                {plante && on.sol && <ReferenceLine y={plante.seuilHumidite} stroke="var(--danger)" strokeDasharray="6 6" label={{ value: `seuil ${plante.seuilHumidite}%`, fill: 'var(--danger)', fontSize: 11, position: 'insideTopRight' }} />}
                {on.sol && <Area dataKey="sol" stroke="var(--water-a)" strokeWidth={2.5} fill="url(#solg)" dot={false} isAnimationActive={false} />}
                {on.temp && <Line dataKey="temp" stroke="var(--temp)" strokeWidth={2} dot={false} isAnimationActive={false} />}
                {on.air && <Line dataKey="air" stroke="var(--c-ia)" strokeWidth={2} dot={false} isAnimationActive={false} />}
                {data.length > 0 && marks.map(({ a, t }) => { const n = nearest(t); return <ReferenceDot key={a.id} x={n.t} y={n.sol ?? 50} r={6} fill="var(--accent)" stroke="var(--fond)" strokeWidth={2} />; })}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
      {s && (
        <div className="grid" style={{ marginTop: 18 }}>
          {[['Sol min', s.min], ['Sol moyen', s.avg], ['Sol max', s.max], ['Arrosages', marks.length]].map(([l, v], i) => (
            <div key={String(l)} className="card metric c-3" style={{ ['--i' as string]: i + 1 }}>
              <h3>{l}</h3><div className="val"><span className="big-num">{typeof v === 'number' ? (l === 'Arrosages' ? v : v.toFixed(1)) : v}</span><span className="unit">{l === 'Arrosages' ? '' : '%'}</span></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
