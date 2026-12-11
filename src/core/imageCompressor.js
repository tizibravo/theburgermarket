import imageCompression from 'browser-image-compression';

/**
 * Comprime cualquier foto tomada desde el celular a formato WebP (< 150 KB)
 * directamente en el navegador antes de subirla a Supabase Storage.
 */
export async function compressToWebP(file) {
  if (!file) throw new Error('No se seleccionó ningún archivo de imagen.');

  const options = {
    maxSizeMB: 0.14, // ~140 KB máximo
    maxWidthOrHeight: 1200,
    useWebWorker: true,
    fileType: 'image/webp',
    initialQuality: 0.82,
  };

  try {
    const compressedBlob = await imageCompression(file, options);
    const cleanBaseName = file.name
      .replace(/\.[^/.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, '-');

    const finalFileName = `${Date.now()}-${cleanBaseName}.webp`;

    return new File([compressedBlob], finalFileName, {
      type: 'image/webp',
      lastModified: Date.now(),
    });
  } catch (error) {
    console.error('[ImageCompressor] Error al comprimir:', error);
    throw new Error('No se pudo optimizar la imagen. Probá con otra foto.');
  }
}
