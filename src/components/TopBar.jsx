import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import { ArrowLeft } from './icons.jsx';

export function TopBar({ to, title }) {
  const { t } = useLanguage();
  return (
    <div className="topbar">
      <Link className="back" to={to}>
        <ArrowLeft />
        {t('common.back')}
      </Link>
      {title ? (
        <h1 className="topbar__title display" title={title}>
          {title}
        </h1>
      ) : null}
    </div>
  );
}
