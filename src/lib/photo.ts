// Photo de l'animal : on la réduit (1024 px max) et on la réencode en JPEG.
// Le réencodage supprime les métadonnées (position GPS, appareil, date).
export async function preparerPhoto(file: File, max = 1024): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Ce fichier n’est pas une image.')
  if (file.size > 15 * 1024 * 1024) throw new Error('Photo trop lourde (15 Mo max).')
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight))
    const c = document.createElement('canvas')
    c.width = Math.round(img.naturalWidth * k)
    c.height = Math.round(img.naturalHeight * k)
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    return c.toDataURL('image/jpeg', 0.78)
  } finally {
    URL.revokeObjectURL(url)
  }
}
