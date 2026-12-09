import { useSyncExternalStore } from 'react';

export type Toast = { id: number; text: string; kind: 'ok' | 'err' | 'info' };
let list: Toast[] = [];
let n = 0;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export function toast(text: string, kind: Toast['kind'] = 'info') {
  const id = ++n;
  list = [...list, { id, text, kind }];
  emit();
  setTimeout(() => {
    list = list.filter((t) => t.id !== id);
    emit();
  }, 3800);
}
export const useToasts = () =>
  useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => list,
  );
