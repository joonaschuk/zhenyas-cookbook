import { useEffect, useId, useRef } from 'react';
import { useLanguage } from '../i18n/LanguageContext.jsx';

/** Modal shell: Escape closes, the page behind stays put, focus lands inside
 *  and is kept there so Tab cannot wander off into the frozen page. */
export function Dialog({ title, children, onClose }) {
  const titleId = useId();
  const panelRef = useRef(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';

    panelRef.current?.querySelector('button')?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;

      const focusable = panelRef.current?.querySelectorAll('button, [href], input, textarea');
      if (!focusable || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = overflow;
      previouslyFocused?.focus?.();
    };
  }, [onClose]);

  return (
    <div
      className="overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby={titleId} ref={panelRef}>
        <h2 id={titleId} className="display">
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}

/** Destructive confirmation. The cancel button is the one that gets focus. */
export function ConfirmDialog({ title, body, confirmLabel, onConfirm, onCancel }) {
  const { t } = useLanguage();

  return (
    <Dialog title={title} onClose={onCancel}>
      <p>{body}</p>
      <div className="dialog__actions">
        <button type="button" className="btn btn--block btn--quiet" onClick={onCancel}>
          {t('common.cancel')}
        </button>
        <button type="button" className="btn btn--block btn--danger" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Dialog>
  );
}
