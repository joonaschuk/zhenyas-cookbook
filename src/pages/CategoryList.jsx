import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { CATEGORIES, getAll } from '../db.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import { TopBar } from '../components/TopBar.jsx';
import { BlobImage } from '../components/BlobImage.jsx';

export default function CategoryList() {
  const { category } = useParams();
  const { t, lang } = useLanguage();
  const [recipes, setRecipes] = useState(null);

  const known = CATEGORIES.includes(category);

  useEffect(() => {
    if (!known) return undefined;
    let alive = true;
    getAll(category).then((rows) => {
      if (alive) setRecipes(rows);
    });
    return () => {
      alive = false;
    };
  }, [category, known]);

  // Collate in the language on screen: in Finnish this is what puts ä and ö
  // after z, where they belong, rather than next to a and o.
  const sorted = useMemo(() => {
    if (!recipes) return null;
    return [...recipes].sort((a, b) => a.name.localeCompare(b.name, lang));
  }, [recipes, lang]);

  if (!known) return <Navigate to="/" replace />;

  const title = t(`category.${category}`);

  return (
    <div className="app">
      <TopBar to="/" title={title} />

      <div className="stack">
        <Link className="btn btn--block btn--primary" to={`/c/${category}/new`}>
          {t('list.add')}
        </Link>

        {sorted === null ? (
          <p className="muted">{t('common.loading')}</p>
        ) : sorted.length === 0 ? (
          <div className="panel empty">
            <p>{t('list.emptyTitle')}</p>
            <p>{t('list.emptyAction')}</p>
          </div>
        ) : (
          sorted.map((recipe) => (
            <Link className="card" key={recipe.id} to={`/r/${recipe.id}`}>
              <BlobImage
                blob={recipe.image}
                alt=""
                className="thumb"
                emptyClassName="thumb--empty"
                emptyLabel={t('recipe.noImage')}
                potSize={34}
              />
              <span className="card__name">{recipe.name}</span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
