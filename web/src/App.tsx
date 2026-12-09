import { NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { toggleTheme, useTheme } from './theme';
import Dashboard from './pages/Dashboard';
import Courbes from './pages/Courbes';
import Arrosages from './pages/Arrosages';
import Plantes from './pages/Plantes';
import Scan from './pages/Scan';
import Toasts from './components/Toasts';
import Palette from './components/Palette';

const LINKS = [
  { to: '/', l: 'Tableau de bord', e: '◉' },
  { to: '/courbes', l: 'Courbes', e: '∿' },
  { to: '/arrosages', l: 'Arrosages', e: '💧' },
  { to: '/plantes', l: 'Plantes', e: '🌱' },
  { to: '/scanner', l: 'Scanner', e: '📷' },
];

export default function App() {
  const theme = useTheme();
  const loc = useLocation();
  return (
    <div className="shell">
      <header className="topbar">
        <NavLink to="/" className="logo">
          <svg width="30" height="30" viewBox="0 0 64 64"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6ee7a6" /><stop offset="1" stopColor="#16a05a" /></linearGradient></defs><path d="M32 4C20 20 12 30 12 42a20 20 0 0 0 40 0C52 30 44 20 32 4z" fill="url(#lg)" /><path d="M32 52c-6 0-10-4-10-9" stroke="#fff" strokeOpacity=".7" strokeWidth="3" fill="none" strokeLinecap="round" /></svg>
          Plant<b>Aqua</b>
        </NavLink>
        <nav className="nav">
          {LINKS.map((x) => <NavLink key={x.to} to={x.to} end={x.to === '/'}><span aria-hidden>{x.e}</span><span>{x.l}</span></NavLink>)}
        </nav>
        <div className="actions">
          <button className="icon-btn" onClick={toggleTheme} aria-label="Changer de thème">{theme === 'dark' ? '☀️' : '🌙'}</button>
        </div>
      </header>
      <main key={loc.pathname}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/courbes" element={<Courbes />} />
          <Route path="/arrosages" element={<Arrosages />} />
          <Route path="/plantes" element={<Plantes />} />
          <Route path="/scanner" element={<Scan />} />
        </Routes>
      </main>
      <Palette />
      <Toasts />
    </div>
  );
}
