import { Link } from 'react-router-dom';
import { useI18n } from '../I18n';
import { LogoLockup } from './Logo';

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <Link to="/" className="brand" aria-label="RIC League">
            <LogoLockup />
          </Link>
          <p className="footer-motto">{t('footer.motto')}</p>
        </div>
        <nav className="footer-col" aria-label={t('footer.competition')}>
          <h2>{t('footer.competition')}</h2>
          <Link to="/standings">{t('nav.standings')}</Link>
          <Link to="/schedule">{t('nav.schedule')}</Link>
          <Link to="/playoffs">{t('nav.playoffs')}</Link>
          <Link to="/finals">{t('nav.finals')}</Link>
          <Link to="/hall-of-fame">{t('nav.hof')}</Link>
        </nav>
        <nav className="footer-col" aria-label={t('footer.community')}>
          <h2>{t('footer.community')}</h2>
          <Link to="/cities">{t('nav.cities')}</Link>
          <Link to="/cafes">{t('nav.cafes')}</Link>
          <Link to="/teams">{t('nav.teams')}</Link>
          <Link to="/players">{t('nav.players')}</Link>
          <Link to="/news">{t('nav.news')}</Link>
        </nav>
        <nav className="footer-col" aria-label={t('footer.account')}>
          <h2>{t('footer.account')}</h2>
          <Link to="/cafe/login">{t('nav.cafeLogin')}</Link>
          <Link to="/cafe/register">{t('auth.register')}</Link>
          <Link to="/admin/login">{t('nav.admin')}</Link>
          <Link to="/cookies">{t('footer.cookies')}</Link>
        </nav>
      </div>
      <div className="footer-bottom">
        {t('footer.copy', { year: new Date().getFullYear() })}
      </div>
    </footer>
  );
}
