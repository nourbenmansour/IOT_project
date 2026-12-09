import { useEffect, useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { get } from './api';
import { CONFIG } from './config';
import type { Arrosage, Mesure, Plante } from './types';
import { parseTs } from './utils';

export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

export const useDernier = () =>
  useQuery({
    queryKey: ['dernier'],
    queryFn: () => get<Mesure | null>('/mesures/dernier'),
    refetchInterval: CONFIG.refreshMs,
  });

export const useMesures = (hours: number) =>
  useQuery({
    queryKey: ['mesures', hours],
    queryFn: () => {
      const de = new Date(Date.now() - hours * 3_600_000).toISOString();
      return get<Mesure[]>(`/mesures?de=${encodeURIComponent(de)}`);
    },
    refetchInterval: hours <= 6 ? CONFIG.refreshMs : 30_000,
  });

export const useArrosages = () =>
  useQuery({
    queryKey: ['arrosages'],
    queryFn: () => get<Arrosage[]>('/arrosages'),
    refetchInterval: CONFIG.refreshMs,
  });

export const usePlantes = () =>
  useQuery({ queryKey: ['plantes'], queryFn: () => get<Plante[]>('/plantes') });

function useLocal<T extends string>(key: string, def: T): [T, (v: T) => void] {
  const [v, setV] = useState<T>(() => (localStorage.getItem(key) as T) || def);
  const set = useCallback(
    (x: T) => {
      localStorage.setItem(key, x);
      setV(x);
      window.dispatchEvent(new CustomEvent('pa-local', { detail: key }));
    },
    [key],
  );
  useEffect(() => {
    const h = (e: Event) => {
      if ((e as CustomEvent).detail === key) setV((localStorage.getItem(key) as T) || def);
    };
    window.addEventListener('pa-local', h);
    return () => window.removeEventListener('pa-local', h);
  }, [key, def]);
  return [v, set];
}

export const useMode = () => useLocal<'auto' | 'manuel'>('pa-mode', 'auto');

export function usePlanteActive() {
  const { data: plantes } = usePlantes();
  const [id, setId] = useLocal<string>('pa-plante', '');
  const plante = plantes?.find((p) => String(p.id) === id) ?? plantes?.[1] ?? plantes?.[0];
  return { plantes: plantes ?? [], plante, setId: (p: Plante) => setId(String(p.id)) };
}

/** Etat de la vanne déduit du dernier arrosage (début + durée). */
export function useVanne(arrosages: Arrosage[] | undefined, now: number) {
  const last = arrosages?.[0];
  if (!last) return { ouverte: false, restantMs: 0, dureeMs: 0, last: undefined };
  const dureeMs = last.dureeS * 1000;
  const fin = parseTs(last.horodatage) + dureeMs;
  const restantMs = Math.max(0, fin - now);
  return { ouverte: restantMs > 0, restantMs, dureeMs, last };
}
