import { useI18n } from '../I18n';

export default function CookiePolicy() {
  const { t } = useI18n();
  return (
    <div className="rise">
      <header className="page-header">
        <p className="eyebrow">{t('policy.eyebrow')}</p>
        <h1 className="page-title">{t('policy.title')}</h1>
        <p className="page-subtitle">{t('policy.intro')}</p>
        <p className="page-subtitle">{t('policy.operator')}</p>
      </header>
      <article className="card card-pad-lg policy">
        <h2>{t('policy.h1')}</h2>
        <ul>
          <li>{t('policy.lang')}</li>
          <li>{t('policy.consent')}</li>
          <li>{t('policy.login')}</li>
        </ul>
        <h2>{t('policy.h2')}</h2>
        <p>{t('policy.legal')}</p>
        <h2>{t('policy.h3')}</h2>
        <p>{t('policy.control')}</p>
      </article>
    </div>
  );
}
