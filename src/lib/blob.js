/** Blob <-> data-URL conversion, used only when reading and writing backups.
 *  Images live in IndexedDB as Blobs; base64 exists only inside the JSON file. */

export function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error('Could not read image'));
    reader.readAsDataURL(blob);
  });
}

/** Decoded by hand rather than via fetch(dataUrl) so it stays independent of
 *  any connect-src policy the page is served under. */
export function dataUrlToBlob(dataUrl) {
  const [head, body] = String(dataUrl).split(',');
  if (!body) throw new Error('Malformed data URL');
  const type = (head.match(/^data:([^;,]+)/) || [, 'application/octet-stream'])[1];
  const binary = atob(body);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type });
}
