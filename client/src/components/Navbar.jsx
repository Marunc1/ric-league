import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../App';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/news', label: 'News' },
  { to: '/schedule', label: 'Schedule' },
  { to: '/cities', label: 'Cities' },
  { to: '/cafes', label: 'Internet Cafes' },
  { to: '/teams', label: 'Teams' },
  { to: '/players', label: 'Players' },
  { to: '/standings', label: 'Standings' },
  { to: '/playoffs', label: 'Playoffs' },
  { to: '/finals', label: 'Finals' },
  { to: '/hall-of-fame', label: 'Hall of Fame' },
];

function Brand() {
  return (
    <NavLink to="/" end className="brand">
      <span className="brand-mark" aria-hidden="true">RIC</span>
      <span>
        <span className="brand-name">RIC League</span>
        <span className="brand-by">by Loolish Gaming</span>
      </span>
    </NavLink>
  );
}

function Links({ onNavigate }) {
  return NAV_LINKS.map((l) => (
    <NavLink
      key={l.to}
      to={l.to}
      end={l.end}
      className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}
      onClick={onNavigate}
    >
      {l.label}
    </NavLink>
  ));
}

export default function Navbar() {
  const { auth, logout } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => { setOpen(false); }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Primary">
          <Links />
        </nav>
        <div className="header-actions">
          {auth?.role === 'admin' ? (
            <>
              <NavLink to="/admin" className="btn btn-ghost btn-sm">Admin</NavLink>
              <button type="button" className="btn btn-ghost btn-sm btn-danger" onClick={logout}>Iesire</button>
            </>
          ) : auth?.role === 'cafe' ? (
            <>
              <NavLink to="/cafe/dashboard" className="btn btn-ghost btn-sm">Dashboard</NavLink>
              <button type="button" className="btn btn-ghost btn-sm btn-danger" onClick={logout}>Iesire</button>
            </>
          ) : (
            <>
              <NavLink to="/cafe/login" className="btn btn-secondary btn-sm">Cafe Login</NavLink>
              <NavLink to="/admin/login" className="btn btn-ghost btn-sm hide-narrow">Admin</NavLink>
            </>
          )}
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{open ? 'Inchide meniul' : 'Deschide meniul'}</span>
            <span className="menu-bars" data-open={open ? 'true' : 'false'} />
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" className="mobile-nav" aria-label="Mobile">
          <Links onNavigate={() => setOpen(false)} />
          {!auth && <NavLink to="/admin/login" className="nav-link" onClick={() => setOpen(false)}>Admin</NavLink>}
        </nav>
      )}
    </header>
  );
}
