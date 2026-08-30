const MAX_EDGE = 1200;
const QUALITY = 0.8;

/**
 * Shrink a camera photo to something a phone can hold hundreds of.
 * A 12 MP JPEG off the camera is 3–5 MB; this lands around 150–300 kB.
 *
 * @param {File|Blob} file
 * @returns {Promise<Blob>} JPEG blob, ready to put straight into IndexedDB.
 */
export async function compressImage(file, maxEdge = MAX_EDGE, quality = QUALITY) {
  // 'from-image' applies the EXIF orientation, so photos taken in portrait do
  // not come out on their side.
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });

  try {
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    // JPEG has no alpha; without this, transparent PNGs turn black.
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);

    return await new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('Could not encode image'))),
        'image/jpeg',
        quality
      );
    });
  } finally {
    bitmap.close?.();
  }
}
