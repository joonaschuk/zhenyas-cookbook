import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { CATEGORIES, getById, save } from '../db.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import { TopBar } from '../components/TopBar.jsx';
import { ImagePicker } from '../components/ImagePicker.jsx';

const toLines = (text) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

/** One form, two modes. `/c/:category/new` starts empty, `/r/:id/edit` loads
 *  the recipe first. */
export default function RecipeEditor({ mode }) {
  const isEdit = mode === 'edit';
  const { category: categoryParam, id } = useParams();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const nameRef = useRef(null);

  const [loaded, setLoaded] = useState(!isEdit);
  const [missing, setMissing] = useState(false);
  const [original, setOriginal] = useState(null);

  const [name, setName] = useState('');
  const [image, setImage] = useState(null);
  const [ingredients, setIngredients] = useState('');
  const [steps, setSteps] = useState('');
  const [notes, setNotes] = useState('');

  const [nameError, setNameError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return undefined;
    let alive = true;
    getById(id).then((recipe) => {
      if (!alive) return;
      if (!recipe) {
        setMissing(true);
        setLoaded(true);
        return;
      }
      setOriginal(recipe);
      setName(recipe.name);
      setImage(recipe.image);
      setIngredients(recipe.ingredients.join('\n'));
      setSteps(recipe.steps.join('\n'));
      setNotes(recipe.notes);
      setLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, [id, isEdit]);

  const category = isEdit ? original?.category : categoryParam;

  if (!isEdit && !CATEGORIES.includes(categoryParam)) return <Navigate to="/" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = name.trim();

    if (!trimmed) {
      setNameError(true);
      nameRef.current?.focus();
      return;
    }

    setSaving(true);
    setSaveError(false);
    try {
      const saved = await save({
        ...(original || {}),
        category,
        name: trimmed,
        image,
        ingredients: toLines(ingredients),
        steps: toLines(steps),
        notes: notes.trim(),
      });
      // replace: the form should not sit in the back stack behind the recipe.
      navigate(`/r/${saved.id}`, { replace: true });
    } catch {
      setSaveError(true);
      setSaving(false);
    }
  }

  const backTo = isEdit ? `/r/${id}` : `/c/${categoryParam}`;

  if (!loaded) {
    return (
      <div className="app">
        <TopBar to={backTo} />
        <p className="muted">{t('common.loading')}</p>
      </div>
    );
  }

  if (missing) {
    return (
      <div className="app">
        <TopBar to="/" />
        <div className="panel empty">
          <p>{t('recipe.notFound')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <TopBar to={backTo} title={t(isEdit ? 'form.editTitle' : 'form.newTitle')} />

      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label className="label" htmlFor="recipe-name">
            {t('form.name')}
          </label>
          <input
            id="recipe-name"
            ref={nameRef}
            className={`input${nameError ? ' input--error' : ''}`}
            type="text"
            value={name}
            autoComplete="off"
            aria-invalid={nameError}
            aria-describedby={nameError ? 'recipe-name-error' : undefined}
            placeholder={t('form.namePlaceholder')}
            onChange={(event) => {
              setName(event.target.value);
              if (nameError) setNameError(false);
            }}
          />
          {nameError && (
            <p className="error-text" id="recipe-name-error">
              {t('form.nameRequired')}
            </p>
          )}
        </div>

        <ImagePicker value={image} onChange={setImage} />

        <div className="field">
          <label className="label" htmlFor="recipe-ingredients">
            {t('form.ingredients')}
          </label>
          <p className="help" id="recipe-ingredients-help">
            {t('form.ingredientsHelp')}
          </p>
          <textarea
            id="recipe-ingredients"
            className="textarea"
            value={ingredients}
            aria-describedby="recipe-ingredients-help"
            placeholder={t('form.ingredientsPlaceholder')}
            onChange={(event) => setIngredients(event.target.value)}
          />
        </div>

        <div className="field">
          <label className="label" htmlFor="recipe-steps">
            {t('form.steps')}
          </label>
          <p className="help" id="recipe-steps-help">
            {t('form.stepsHelp')}
          </p>
          <textarea
            id="recipe-steps"
            className="textarea"
            value={steps}
            aria-describedby="recipe-steps-help"
            placeholder={t('form.stepsPlaceholder')}
            onChange={(event) => setSteps(event.target.value)}
          />
        </div>

        <div className="field">
          <label className="label" htmlFor="recipe-notes">
            {t('form.notes')}
          </label>
          <p className="help" id="recipe-notes-help">
            {t('form.notesHelp')}
          </p>
          <textarea
            id="recipe-notes"
            className="textarea"
            style={{ minHeight: 110 }}
            value={notes}
            aria-describedby="recipe-notes-help"
            placeholder={t('form.notesPlaceholder')}
            onChange={(event) => setNotes(event.target.value)}
          />
        </div>

        {saveError && <p className="notice notice--error">{t('form.saveError')}</p>}

        <div className="form__actions">
          <button type="submit" className="btn btn--block btn--primary" disabled={saving}>
            {saving ? t('form.saving') : t('form.save')}
          </button>
          <button
            type="button"
            className="btn btn--block btn--quiet"
            onClick={() => navigate(backTo)}
          >
            {t('common.cancel')}
          </button>
        </div>
      </form>
    </div>
  );
}
