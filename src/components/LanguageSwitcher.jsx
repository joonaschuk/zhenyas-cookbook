import { useLanguage } from '../i18n/LanguageContext.jsx';

export function LanguageSwitcher() {
  const { lang, setLang, languages, t } = useLanguage();

  return (
    <div className="langs" role="group" aria-label={t('settings.language')}>
      {languages.map((option) => (
        <button
          key={option.code}
          type="button"
          lang={option.code}
          aria-pressed={lang === option.code}
          onClick={() => setLang(option.code)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
