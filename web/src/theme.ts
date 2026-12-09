import { useSyncExternalStore } from 'react';

type Theme = 'light' | 'dark';
const subs = new Set<() => void>();
const current = (): Theme => (document.documentElement.dataset.theme as Theme) || 'dark';

export function setTheme(t: Theme) {
  document.documentElement.dataset.theme = t;
  try {
    localStorage.setItem('pa-theme', t);
  } catch {
    /* ignore */
  }
  subs.forEach((f) => f());
}
export const toggleTheme = () => setTheme(current() === 'dark' ? 'light' : 'dark');
export const useTheme = () =>
  useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    current,
  );
