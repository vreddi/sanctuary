/**
 * A phone photo scaled down for the wardrobe, as WebP so a cut-out keeps its transparent background.
 * Rejects when the browser cannot read the file as an image.
 */
export async function shrink(file: Blob, longestSide = 1600) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(
    1,
    longestSide / Math.max(bitmap.width, bitmap.height),
  );
  const canvas = new OffscreenCanvas(
    Math.round(bitmap.width * scale),
    Math.round(bitmap.height * scale),
  );
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.convertToBlob({ type: 'image/webp', quality: 0.85 });
}
