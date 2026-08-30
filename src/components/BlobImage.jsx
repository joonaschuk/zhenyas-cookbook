import { useObjectUrl } from '../lib/useObjectUrl.js';
import { PotMark } from './icons.jsx';

/**
 * An <img> for a Blob out of IndexedDB, with a faint drawn placeholder in place
 * of the missing-image icon when a recipe has no photo.
 */
export function BlobImage({ blob, alt, className, emptyClassName, emptyLabel, potSize = 34 }) {
  const url = useObjectUrl(blob);

  if (!url) {
    return (
      <div className={`${className} ${emptyClassName}`} role="img" aria-label={emptyLabel}>
        <PotMark size={potSize} />
        {emptyLabel && potSize > 40 ? <span aria-hidden="true">{emptyLabel}</span> : null}
      </div>
    );
  }

  return <img className={className} src={url} alt={alt} />;
}
