import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../I18n';
import { readCookie, writeCookie } from '../i18n';

export default function CookieBanner() {
  const { t } = useI18n();
  const [open, setOpen] = useState(() => readCookie('ric_consent') !== '1');
  if (!open) return null;
  return (
    <div className="cookie-banner" role="dialog" aria-label={t('policy.title')}>
      <p>
        {t('cookie.text')}{' '}
        <Link to="/cookies">{t('cookie.more')}</Link>
      </p>
      <button
        type="button"
        className="btn btn-primary btn-sm"
        onClick={() => {
          writeCookie('ric_consent', '1', 60 * 60 * 24 * 365);
          setOpen(false);
        }}
      >
        {t('cookie.ok')}
      </button>
    </div>
  );
}
