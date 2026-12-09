import { useToasts } from '../toast';
export default function Toasts() {
  const list = useToasts();
  return <div className="toasts" aria-live="polite">{list.map((t) => <div key={t.id} className={`toast ${t.kind}`}>{t.text}</div>)}</div>;
}
