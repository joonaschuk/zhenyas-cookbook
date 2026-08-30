import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getById, remove } from '../db.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import { TopBar } from '../components/TopBar.jsx';
import { BlobImage } from '../components/BlobImage.jsx';
import { ConfirmDialog } from '../components/Dialog.jsx';

export default function RecipeView() {
  const { id } = useParams();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [recipe, setRecipe] = useState(undefined); // undefined = still loading
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    let alive = true;
    getById(id).then((found) => {
      if (alive) setRecipe(found || null);
    });
    return () => {
      alive = false;
    };
  }, [id]);

  if (recipe === undefined) {
    return (
      <div className="app">
        <TopBar to="/" />
        <p className="muted">{t('common.loading')}</p>
      </div>
    );
  }

  if (recipe === null) {
    return (
      <div className="app">
        <TopBar to="/" />
        <div className="panel empty">
          <p>{t('recipe.notFound')}</p>
        </div>
      </div>
    );
  }

  const backTo = `/c/${recipe.category}`;

  async function handleDelete() {
    await remove(recipe.id);
    navigate(backTo, { replace: true });
  }

  return (
    <div className="app">
      <TopBar to={backTo} title={t(`category.${recipe.category}`)} />

      <BlobImage
        blob={recipe.image}
        alt={recipe.name}
        className="recipe__photo"
        emptyClassName="recipe__photo--empty"
        emptyLabel={t('recipe.noImage')}
        potSize={56}
      />

      <h2 className="page-title display" style={{ marginTop: 18 }}>
        {recipe.name}
      </h2>

      {recipe.ingredients.length > 0 && (
        <>
          <h3 className="section-title display">{t('recipe.ingredients')}</h3>
          <ul className="ingredients panel">
            {recipe.ingredients.map((line, i) => (
              // Ingredient lines are free text and may legitimately repeat
              // ("1 muna" twice), so the index is the only stable key here.
              <li key={`${line}-${i}`}>{line}</li>
            ))}
          </ul>
        </>
      )}

      {recipe.steps.length > 0 && (
        <>
          <h3 className="section-title display">{t('recipe.steps')}</h3>
          <ol className="steps panel">
            {recipe.steps.map((line, i) => (
              <li key={`${line}-${i}`}>{line}</li>
            ))}
          </ol>
        </>
      )}

      {recipe.notes.trim() && (
        <>
          <h3 className="section-title display">{t('recipe.notes')}</h3>
          <p className="notes panel">{recipe.notes}</p>
        </>
      )}

      <div className="btn-row" style={{ marginTop: 28 }}>
        <Link className="btn" to={`/r/${recipe.id}/edit`}>
          {t('recipe.edit')}
        </Link>
        <button type="button" className="btn btn--danger" onClick={() => setConfirming(true)}>
          {t('recipe.delete')}
        </button>
      </div>

      {confirming && (
        <ConfirmDialog
          title={t('recipe.deleteTitle')}
          body={t('recipe.deleteBody', { name: recipe.name })}
          confirmLabel={t('recipe.deleteConfirm')}
          onConfirm={handleDelete}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  );
}
