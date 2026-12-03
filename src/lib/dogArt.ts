// Paire d'illustrations alignées au pixel près : le même chien « avant » (pelage
// emmêlé) et « après » (toiletté). Le curseur révèle la version toilettée.
// À terme, on pourra remplacer cette paire par deux vraies photos détourées.

export const ART_W = 2752
export const ART_H = 1548

function rng(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Fluff = { cx: number; cy: number; rx: number; ry: number; r: number; grad: string }

function fluff(f: Fluff, groomed: boolean, rand: () => number, edge: Record<string, string>) {
  const jitter = groomed ? 0.06 : 0.38
  const scale = groomed ? 1 : 1.12
  const per = Math.PI * (f.rx + f.ry)
  const n = Math.max(8, Math.round(per / (f.r * 1.15)))
  let s = `<g filter="url(#ds)">`
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (groomed ? 0 : rand() * 0.2)
    const x = f.cx + Math.cos(a) * f.rx * (groomed ? 0.96 : 0.92 + rand() * 0.16)
    const y = f.cy + Math.sin(a) * f.ry * (groomed ? 0.96 : 0.92 + rand() * 0.16)
    const r = f.r * scale * (1 - jitter / 2 + rand() * jitter)
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${edge[f.grad]}"/>`
  }
  s += `<ellipse cx="${f.cx}" cy="${f.cy}" rx="${f.rx}" ry="${f.ry}" fill="url(#${f.grad})"/></g>`
  return s
}

function strands(f: Fluff, rand: () => number, count: number) {
  let s = ''
  const cols = ['#9C8768', '#B3A081', '#E4D6BE', '#8B7656']
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2
    const x0 = f.cx + Math.cos(a) * f.rx * (0.85 + rand() * 0.2)
    const y0 = f.cy + Math.sin(a) * f.ry * (0.85 + rand() * 0.2)
    const len = 26 + rand() * 56
    const ox = Math.cos(a) * len * 0.55 + (rand() - 0.5) * 30
    const oy = Math.sin(a) * len * 0.45 + len * 0.6
    const cx = x0 + ox * 0.5 + (rand() - 0.5) * 40
    const cy = y0 + oy * 0.3
    s += `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${(x0 + ox).toFixed(1)} ${(y0 + oy).toFixed(1)}" stroke="${cols[Math.floor(rand() * cols.length)]}" stroke-width="${(3 + rand() * 4).toFixed(1)}" fill="none" stroke-linecap="round"/>`
  }
  return s
}

function sparkle(x: number, y: number, size: number, o: number) {
  const k = size * 0.22
  return `<path d="M${x} ${y - size} Q${x + k} ${y - k} ${x + size} ${y} Q${x + k} ${y + k} ${x} ${y + size} Q${x - k} ${y + k} ${x - size} ${y} Q${x - k} ${y - k} ${x} ${y - size}Z" fill="#fff" opacity="${o}"/>`
}

export function dogSvg(groomed: boolean): string {
  const rand = rng(groomed ? 7 : 11)
  const fur = groomed ? ['#FFFFFF', '#FFFBF4', '#FAF0E2'] : ['#D8C9AE', '#CDBC9E', '#C1AE8C']
  const ear = groomed ? ['#FFF4E4', '#FBE6CC', '#F3D6B2'] : ['#BFAA86', '#B09B77', '#A08B68']
  const muz = groomed ? ['#FFFFFF', '#FFFFFF', '#FFF8EE'] : ['#DDCFB6', '#D3C3A6', '#C8B697']

  const edge: Record<string, string> = { fur: fur[2], ear: ear[2], muz: muz[2] }
  const shapes: Record<string, Fluff> = {
    tail: { cx: 1045, cy: 600, rx: 66, ry: 66, r: 26, grad: 'fur' },
    body: { cx: 800, cy: 680, rx: 230, ry: 175, r: 34, grad: 'fur' },
    legL: { cx: 712, cy: 780, rx: 60, ry: 92, r: 24, grad: 'fur' },
    legR: { cx: 888, cy: 780, rx: 60, ry: 92, r: 24, grad: 'fur' },
    pawL: { cx: 708, cy: 850, rx: 72, ry: 30, r: 18, grad: 'fur' },
    pawR: { cx: 892, cy: 850, rx: 72, ry: 30, r: 18, grad: 'fur' },
    earL: { cx: 628, cy: 480, rx: 76, ry: 148, r: 26, grad: 'ear' },
    earR: { cx: 972, cy: 480, rx: 76, ry: 148, r: 26, grad: 'ear' },
    head: { cx: 800, cy: 405, rx: 162, ry: 150, r: 30, grad: 'fur' },
    top: { cx: 800, cy: 262, rx: 112, ry: 86, r: 30, grad: 'fur' },
    muzzle: { cx: 800, cy: 470, rx: 88, ry: 64, r: 16, grad: 'muz' },
  }
  const order = ['tail', 'body', 'legL', 'legR', 'pawL', 'pawR']
  const headOrder = ['earL', 'earR', 'head', 'top', 'muzzle']

  let g = ''
  for (const k of order) {
    g += fluff(shapes[k], groomed, rand, edge)
    if (!groomed) g += strands(shapes[k], rand, Math.round(shapes[k].rx / 3))
  }
  if (!groomed) {
    g += `<g fill="#7E6A4E" opacity=".45"><ellipse cx="700" cy="842" rx="34" ry="14"/><ellipse cx="905" cy="815" rx="22" ry="12"/><ellipse cx="880" cy="860" rx="40" ry="12"/><ellipse cx="660" cy="700" rx="18" ry="10"/><ellipse cx="940" cy="640" rx="14" ry="9"/></g>`
  }
  // collier
  g += groomed
    ? `<path d="M680 560 Q800 610 920 560" stroke="#D0F24B" stroke-width="22" fill="none" stroke-linecap="round"/><circle cx="800" cy="604" r="17" fill="#E9C46A"/><circle cx="795" cy="599" r="5" fill="#fff" opacity=".7"/>`
    : `<path d="M684 566 Q800 612 916 566" stroke="#6E5A43" stroke-width="16" fill="none" stroke-linecap="round"/>`
  for (const k of headOrder) {
    g += fluff(shapes[k], groomed, rand, edge)
    if (!groomed && k !== 'muzzle') g += strands(shapes[k], rand, Math.round(shapes[k].rx / 2.4))
  }
  // yeux, truffe, bouche
  g += `<ellipse cx="738" cy="405" rx="16" ry="19" fill="#1D1A17"/><ellipse cx="862" cy="405" rx="16" ry="19" fill="#1D1A17"/>`
  g += `<circle cx="733" cy="398" r="5.5" fill="#fff"/><circle cx="857" cy="398" r="5.5" fill="#fff"/>`
  if (groomed) g += `<ellipse cx="800" cy="497" rx="13" ry="16" fill="#F28CA0"/>`
  g += `<ellipse cx="800" cy="446" rx="25" ry="18" fill="#2A211C"/><ellipse cx="792" cy="440" rx="8" ry="4.5" fill="#fff" opacity=".35"/>`
  g += `<path d="M800 463 V478 M800 478 Q782 496 764 482 M800 478 Q818 496 836 482" stroke="#2A211C" stroke-width="4.5" fill="none" stroke-linecap="round"/>`

  if (groomed) {
    // nœud sur la houppette
    g += `<g transform="translate(712 250) rotate(-18)"><path d="M0 0 L-46 -30 Q-56 0 -46 30 Z" fill="#D0F24B"/><path d="M0 0 L46 -30 Q56 0 46 30 Z" fill="#D0F24B"/><circle r="13" fill="#B8DA34"/></g>`
    g += sparkle(585, 300, 26, 0.95) + sparkle(1015, 330, 20, 0.9) + sparkle(1105, 520, 30, 0.95) + sparkle(540, 610, 18, 0.85) + sparkle(985, 200, 14, 0.8)
  } else {
    // frange qui tombe sur les yeux
    const fr = rng(3)
    for (let i = 0; i < 34; i++) {
      const x0 = 690 + fr() * 220
      const y0 = 300 + fr() * 40
      const len = 80 + fr() * 70
      const x1 = x0 + (fr() - 0.5) * 50
      g += `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} Q${(x0 + (fr() - 0.5) * 40).toFixed(1)} ${(y0 + len * 0.6).toFixed(1)} ${x1.toFixed(1)} ${(y0 + len).toFixed(1)}" stroke="${fr() > 0.5 ? '#B39F7E' : '#D6C7AC'}" stroke-width="${(5 + fr() * 5).toFixed(1)}" fill="none" stroke-linecap="round"/>`
    }
  }

  const grad = (id: string, c: string[]) =>
    `<radialGradient id="${id}" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient>`

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ART_W}" height="${ART_H}" viewBox="0 0 1600 900">
<defs>${grad('fur', fur)}${grad('ear', ear)}${grad('muz', muz)}<filter id="ds" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="${groomed ? '#B89A78' : '#6E5A43'}" flood-opacity="${groomed ? 0.35 : 0.4}"/></filter><filter id="soft"><feGaussianBlur stdDeviation="12"/></filter></defs>
<g transform="translate(800 770) scale(0.66) translate(-800 -868)">
<ellipse cx="800" cy="872" rx="300" ry="26" fill="rgba(23,36,43,.22)" filter="url(#soft)"/>
${g}
</g></svg>`
}

async function rasterize(svg: string): Promise<ImageBitmap> {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const c = document.createElement('canvas')
    c.width = ART_W
    c.height = ART_H
    c.getContext('2d')!.drawImage(img, 0, 0, ART_W, ART_H)
    return await createImageBitmap(c)
  } finally {
    URL.revokeObjectURL(url)
  }
}

export async function loadDogPair() {
  const [bare, groomed] = await Promise.all([rasterize(dogSvg(false)), rasterize(dogSvg(true))])
  return { bare, groomed }
}
