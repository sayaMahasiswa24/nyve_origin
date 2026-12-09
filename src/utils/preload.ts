import { FRAGRANCES } from '../data/fragrances'

const preloaded = new Set<string>()

function preloadImage(src: string): Promise<void> {
  if (preloaded.has(src)) return Promise.resolve()
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      preloaded.add(src)
      resolve()
    }
    img.onerror = () => {
      resolve()
    }
    img.src = src
  })
}

export function preloadHeroAssets(): Promise<void[]> {
  const urls: string[] = []
  for (const f of FRAGRANCES) {
    urls.push(f.assets.background, f.assets.bottle)
    for (const p of f.assets.particles) {
      urls.push(p.src)
    }
  }
  return Promise.all(urls.map(preloadImage))
}
