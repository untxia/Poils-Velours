// Image du haut de page, composée dans un cadre 2752 × 1548 (le format du template).
// Si une photo détourée est présente dans src/assets/hero-photo.*, on l'utilise ;
// sinon on retombe sur l'illustration du chien toiletté.
import { ART_H, ART_W, dogSvg } from './dogArt'

const photos = import.meta.glob('../assets/hero-photo.{png,webp,jpg,jpeg}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>

// Place de la photo dans le cadre : hauteur relative et ancrage du bas
const PHOTO_HEIGHT = 0.74
const PHOTO_BOTTOM = 0.875

async function decode(src: string) {
  const img = new Image()
  img.src = src
  await img.decode()
  return img
}

export async function loadHeroImage(): Promise<ImageBitmap> {
  const c = document.createElement('canvas')
  c.width = ART_W
  c.height = ART_H
  const g = c.getContext('2d')!
  const photo = Object.values(photos)[0]
  if (photo) {
    const img = await decode(photo)
    const h = ART_H * PHOTO_HEIGHT
    const w = (img.naturalWidth / img.naturalHeight) * h
    const y = ART_H * PHOTO_BOTTOM - h
    // ombre douce au sol
    g.save()
    g.filter = 'blur(28px)'
    g.fillStyle = 'rgba(23,36,43,0.25)'
    g.beginPath()
    g.ellipse(ART_W / 2, ART_H * PHOTO_BOTTOM, w * 0.36, ART_H * 0.025, 0, 0, Math.PI * 2)
    g.fill()
    g.restore()
    g.drawImage(img, ART_W / 2 - w / 2, y, w, h)
  } else {
    const url = URL.createObjectURL(new Blob([dogSvg(true)], { type: 'image/svg+xml' }))
    try {
      g.drawImage(await decode(url), 0, 0, ART_W, ART_H)
    } finally {
      URL.revokeObjectURL(url)
    }
  }
  return createImageBitmap(c)
}
