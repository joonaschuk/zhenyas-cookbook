import { useCallback, useEffect, useState } from 'react';
import { count as countRecipes, exportAll, importAll, parseBackup } from '../db.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import { TopBar } from '../components/TopBar.jsx';
import { LanguageSwitcher } from '../components/LanguageSwitcher.jsx';
import { Dialog } from '../components/Dialog.jsx';

function todayStamp() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export default function Settings() {
  const { t } = useLanguage();

  const [total, setTotal] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null); // { kind: 'ok' | 'error', text }
  const [pending, setPending] = useState(null); // parsed recipes awaiting a choice

  const refreshCount = useCallback(() => {
    countRecipes().then(setTotal);
  }, []);

  useEffect(refreshCount, [refreshCount]);

  async function handleExport() {
    setBusy(true);
    setNotice(null);
    try {
      const data = await exportAll();
      if (data.recipes.length === 0) {
        setNotice({ kind: 'error', text: t('settings.exportEmpty') });
        return;
      }

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `zhenyas-cookbook-${todayStamp()}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      // Chrome needs the URL to outlive the click; a tick is enough.
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      setNotice({ kind: 'ok', text: t('settings.exportDone', { count: data.recipes.length }) });
    } catch {
      setNotice({ kind: 'error', text: t('settings.importError') });
    } finally {
      setBusy(false);
    }
  }

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setNotice(null);
    try {
      const recipes = parseBackup(JSON.parse(await file.text()));
      // Ask before touching anything: replacing is not undoable.
      setPending(recipes);
    } catch {
      setNotice({ kind: 'error', text: t('settings.importError') });
    }
  }

  async function runImport(mode) {
    const recipes = pending;
    setPending(null);
    setBusy(true);
    try {
      const written = await importAll(recipes, mode);
      refreshCount();
      setNotice(
        written === 0
          ? { kind: 'ok', text: t('settings.importNothing') }
          : { kind: 'ok', text: t('settings.importDone', { count: written }) }
      );
    } catch {
      setNotice({ kind: 'error', text: t('settings.importError') });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app">
      <TopBar to="/" title={t('settings.title')} />

      <h2 className="section-title display" style={{ marginTop: 0 }}>
        {t('settings.language')}
      </h2>
      <LanguageSwitcher />

      <h2 className="section-title display">{t('settings.backup')}</h2>
      <p className="help">{t('settings.backupHelp')}</p>

      {notice && (
        <p className={`notice${notice.kind === 'error' ? ' notice--error' : ''}`} role="status">
          {notice.text}
        </p>
      )}

      <div className="stack">
        <p className="muted" style={{ margin: 0 }}>
          {t('settings.recipeCount', { count: total ?? '…' })}
        </p>

        <button
          type="button"
          className="btn btn--block btn--primary"
          onClick={handleExport}
          disabled={busy}
        >
          {busy ? t('settings.exporting') : t('settings.export')}
        </button>

        <label className={`btn btn--block${busy ? ' btn--disabled' : ''}`}>
          {t('settings.import')}
          <input
            className="sr-only"
            type="file"
            accept="application/json,.json"
            onChange={handleFile}
            disabled={busy}
          />
        </label>
        <p className="help" style={{ margin: 0 }}>
          {t('settings.importHelp')}
        </p>
      </div>

      {pending && (
        <Dialog title={t('settings.importTitle')} onClose={() => setPending(null)}>
          <p>{t('settings.importBody', { count: pending.length, current: total ?? 0 })}</p>
          <div className="dialog__actions">
            <button type="button" className="choice" onClick={() => runImport('merge')}>
              <strong>{t('settings.importMerge')}</strong>
              <span>{t('settings.importMergeHelp')}</span>
            </button>
            <button type="button" className="choice" onClick={() => runImport('replace')}>
              <strong>{t('settings.importReplace')}</strong>
              <span>{t('settings.importReplaceHelp')}</span>
            </button>
            <button
              type="button"
              className="btn btn--block btn--quiet"
              onClick={() => setPending(null)}
            >
              {t('common.cancel')}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
