import { useSyncExternalStore } from 'react';
import { CONFIG } from './config';
import { mockRequest } from './mock';

// --- état "mode démo" (bascule automatique si l'API ne répond pas) ---
let demo = false;
let lastRealTry = 0;
const subs = new Set<() => void>();
const setDemo = (v: boolean) => {
  if (demo !== v) {
    demo = v;
    subs.forEach((f) => f());
  }
};
export const useDemoMode = () =>
  useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => demo,
  );

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const now = Date.now();
  // En démo, on retente l'API réelle toutes les 20 s seulement.
  if (!demo || now - lastRealTry > 20_000) {
    lastRealTry = now;
    const ctrl = new AbortController();
    const to = setTimeout(() => ctrl.abort(), 2500);
    try {
      const r = await fetch(CONFIG.apiBase + path, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
        signal: ctrl.signal,
      });
      clearTimeout(to);
      if (!r.ok) {
        setDemo(false);
        throw new Error((await r.text()) || r.statusText);
      }
      setDemo(false);
      const txt = await r.text();
      return (txt ? JSON.parse(txt) : null) as T;
    } catch (e) {
      clearTimeout(to);
      // Erreur HTTP applicative : on la remonte. Erreur réseau : démo.
      if (!(e instanceof TypeError) && !(e instanceof DOMException)) throw e;
      setDemo(true);
    }
  }
  return mockRequest(method, path, body) as T;
}

export const get = <T>(path: string) => request<T>('GET', path);
export const post = <T>(path: string, body: unknown) => request<T>('POST', path, body);
export const put = <T>(path: string, body: unknown) => request<T>('PUT', path, body);
