import { useEffect, useState } from 'react';

/**
 * Turn a Blob into a URL for <img src>, and revoke it again on unmount or when
 * the blob changes. Without the revoke, every list scroll and every photo swap
 * would leak the whole image until a reload.
 */
export function useObjectUrl(blob) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    if (!blob) {
      setUrl(null);
      return undefined;
    }
    const objectUrl = URL.createObjectURL(blob);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [blob]);

  return url;
}
