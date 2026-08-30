import { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import { compressImage } from '../lib/image.js';
import { BlobImage } from './BlobImage.jsx';
import { CameraMark, GalleryMark } from './icons.jsx';

/**
 * Two ways in: straight to the back camera, or the gallery. Whatever arrives is
 * scaled and re-encoded before it is handed back, so the caller only ever deals
 * with a small JPEG.
 */
export function ImagePicker({ value, onChange }) {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleFile(event) {
    const file = event.target.files?.[0];
    // Cleared straight away so choosing the same file twice still fires change.
    event.target.value = '';
    if (!file) return;

    setBusy(true);
    setFailed(false);
    try {
      onChange(await compressImage(file));
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="field">
      <span className="label">{t('form.photo')}</span>

      <BlobImage
        blob={value}
        alt=""
        className="preview"
        emptyClassName="preview--empty"
        emptyLabel={busy ? t('form.processing') : t('recipe.noImage')}
        potSize={56}
      />

      {failed && <p className="notice notice--error">{t('form.imageError')}</p>}

      <div className="btn-row">
        {/* capture="environment" opens the back camera directly. */}
        <label className="btn">
          <CameraMark />
          {t('form.take')}
          <input
            className="sr-only"
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFile}
            disabled={busy}
          />
        </label>

        <label className="btn">
          <GalleryMark />
          {t('form.choose')}
          <input
            className="sr-only"
            type="file"
            accept="image/*"
            onChange={handleFile}
            disabled={busy}
          />
        </label>
      </div>

      {value && (
        <button
          type="button"
          className="btn btn--block btn--quiet"
          style={{ marginTop: 12 }}
          onClick={() => onChange(null)}
        >
          {t('form.removeImage')}
        </button>
      )}
    </div>
  );
}
