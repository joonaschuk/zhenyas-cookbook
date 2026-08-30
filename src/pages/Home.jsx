import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import { APP_NAME } from '../i18n/translations.js';
import { LanguageSwitcher } from '../components/LanguageSwitcher.jsx';

export default function Home() {
  const { t } = useLanguage();

  return (
    <div className="app">
      <header className="home__head">
        {/* Always Latin, so this one keeps the pixel face in every language. */}
        <h1 className="brand home__brand">{APP_NAME}</h1>
        <p className="home__subtitle">{t('home.subtitle')}</p>
      </header>

      <nav className="signs">
        <Link className="sign" to="/c/savoury">
          <span className="sign__label display">{t('category.savoury')}</span>
        </Link>
        <Link className="sign" to="/c/sweet">
          <span className="sign__label display">{t('category.sweet')}</span>
        </Link>
      </nav>

      <div className="home__foot">
        <LanguageSwitcher />
        <Link className="btn btn--block btn--quiet" to="/settings">
          {t('home.settings')}
        </Link>
      </div>
    </div>
  );
}
