import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../App';
import { useI18n } from '../I18n';
import { LogoLockup } from './Logo';
import LangSwitch from './LangSwitch';

const NAV = [
  { to: '/', key: 'nav.home', end: true },
  { to: '/news', key: 'nav.news' },
  { to: '/schedule', key: 'nav.schedule' },
  { to: '/cities', key: 'nav.cities' },
  { to: '/cafes', key: 'nav.cafes' },
  { to: '/teams', key: 'nav.teams' },
  { to: '/players', key: 'nav.players' },
  { to: '/standings', key: 'nav.standings' },
  { to: '/playoffs', key: 'nav.playoffs' },
  { to: '/finals', key: 'nav.finals' },
  { to: '/hall-of-fame', key: 'nav.hof' },
];

function Brand() {
  return (
    <NavLink to="/" end className="brand" aria-label="RIC League">
      <LogoLockup />
    </NavLink>
  );
}

export default function Navbar() {
  const { auth, logout } = useAuth();
  const { t } = useI18n();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => { setOpen(false); }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const links = (onNavigate) => NAV.map((l) => (
    <NavLink
      key={l.to}
      to={l.to}
      end={l.end}
      className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}
      onClick={onNavigate}
    >
      {t(l.key)}
    </NavLink>
  ));

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Brand />
        <nav className="desktop-nav" aria-label={t('nav.primary')}>
          {links()}
        </nav>
        <div className="header-actions">
          <span className="hide-narrow"><LangSwitch /></span>
          {auth?.role === 'admin' ? (
            <>
              <NavLink to="/admin" className="btn btn-ghost btn-sm">{t('nav.admin')}</NavLink>
              <button type="button" className="btn btn-ghost btn-sm btn-danger" onClick={logout}>{t('nav.logout')}</button>
            </>
          ) : auth?.role === 'cafe' ? (
            <>
              <NavLink to="/cafe/dashboard" className="btn btn-ghost btn-sm">{t('nav.dashboard')}</NavLink>
              <button type="button" className="btn btn-ghost btn-sm btn-danger" onClick={logout}>{t('nav.logout')}</button>
            </>
          ) : (
            <>
              <NavLink to="/cafe/login" className="btn btn-secondary btn-sm">{t('nav.cafeLogin')}</NavLink>
              <NavLink to="/admin/login" className="btn btn-ghost btn-sm hide-narrow">{t('nav.admin')}</NavLink>
            </>
          )}
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{open ? t('nav.close') : t('nav.open')}</span>
            <span className="menu-bars" data-open={open ? 'true' : 'false'} />
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" className="mobile-nav" aria-label={t('nav.mobile')}>
          <LangSwitch />
          {links(() => setOpen(false))}
          {!auth && <NavLink to="/admin/login" className="nav-link" onClick={() => setOpen(false)}>{t('nav.admin')}</NavLink>}
        </nav>
      )}
    </header>
  );
}
