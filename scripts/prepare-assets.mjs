import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const ARTIFACT_DIR = process.env.ASSET_SRC_DIR || path.resolve('assets-raw')
const OUT_ROOT = path.resolve('public/assets')

const SOURCES = {
  logo: {
    src: 'WhatsApp Image 2026-12-07 at 02.32.02.jpeg',
    out: 'logo.png',
    size: 256,
  },
  bottles: [
    {
      src: 'WhatsApp Image 2026-12-07 at 02.32.43.jpeg',
      out: 'bottles/01-burnt-gold.png',
    },
    {
      src: 'WhatsApp Image 2026-12-07 at 02.32.442.jpeg',
      out: 'bottles/02-bergamot-royale.png',
    },
    {
      src: 'WhatsApp Image 2026-12-07 at 02.32.431.jpeg',
      out: 'bottles/03-velvet-noir.png',
    },
  ],
}

async function ensureDirs() {
  for (const sub of ['', 'bottles']) {
    await fs.mkdir(path.join(OUT_ROOT, sub), { recursive: true })
  }
}

function tightBounds(out, width, height) {
  let minX = width
  let minY = height
  let maxX = 0
  let maxY = 0
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (out[(y * width + x) * 4 + 3] > 24) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }
  if (minX > maxX || minY > maxY) {
    throw new Error('No non-background pixels found during extraction')
  }
  return { minX, minY, cropW: maxX - minX + 1, cropH: maxY - minY + 1 }
}

/**
 * Flood-fill outer neutral background from image borders and feather boundary edges.
 */
async function extractBorderBgRGBA(srcPath, { isBgPixel, bgColor = [255, 255, 255], maskOverride }) {
  const { data, info } = await sharp(srcPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  const { width, height } = info
  const total = width * height
  const bgMask = new Uint8Array(total)
  const queue = new Int32Array(total)
  let qHead = 0
  let qTail = 0

  if (maskOverride) {
    maskOverride(data, width, height, bgMask)
  }

  const tryPush = (x, y) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return
    const idx = y * width + x
    if (bgMask[idx]) return
    const p = idx * 4
    if (isBgPixel(data[p], data[p + 1], data[p + 2], x, y)) {
      bgMask[idx] = 1
      queue[qTail++] = idx
    }
  }

  for (let x = 0; x < width; x++) {
    tryPush(x, 0)
    tryPush(x, height - 1)
  }
  for (let y = 0; y < height; y++) {
    tryPush(0, y)
    tryPush(width - 1, y)
  }

  while (qHead < qTail) {
    const idx = queue[qHead++]
    const x = idx % width
    const y = (idx - x) / width
    tryPush(x + 1, y)
    tryPush(x - 1, y)
    tryPush(x, y + 1)
    tryPush(x, y - 1)
  }

  // Keep only foreground pixels connected to the bottle center so stray wall specks cannot skew crop bounds
  const visitedFg = new Uint8Array(total)
  const fgQueue = new Int32Array(total)
  let fgHead = 0
  let fgTail = 0
  const seedIdx = Math.round(height * 0.6) * width + Math.round(width * 0.5)
  if (!bgMask[seedIdx]) {
    visitedFg[seedIdx] = 1
    fgQueue[fgTail++] = seedIdx
  }
  while (fgHead < fgTail) {
    const idx = fgQueue[fgHead++]
    const x = idx % width
    const y = (idx - x) / width
    for (const [nx, ny] of [
      [x + 1, y],
      [x - 1, y],
      [x, y + 1],
      [x, y - 1],
    ]) {
      if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue
      const nIdx = ny * width + nx
      if (!visitedFg[nIdx] && !bgMask[nIdx]) {
        visitedFg[nIdx] = 1
        fgQueue[fgTail++] = nIdx
      }
    }
  }
  if (fgTail > 1000) {
    for (let i = 0; i < total; i++) {
      if (!visitedFg[i]) bgMask[i] = 1
    }
  }

  const out = Buffer.from(data)
  for (let i = 0; i < total; i++) {
    if (bgMask[i]) out[i * 4 + 3] = 0
  }

  // Smooth 1px silhouette edge and decontaminate light studio spill
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x
      if (bgMask[idx]) continue
      if (!(bgMask[idx - 1] || bgMask[idx + 1] || bgMask[idx - width] || bgMask[idx + width])) {
        continue
      }
      const p = idx * 4
      const r = out[p]
      const g = out[p + 1]
      const b = out[p + 2]
      const luma = (r + g + b) / 3
      const chroma = Math.max(r, g, b) - Math.min(r, g, b)
      if (luma > 135 && chroma < 36) {
        const a = Math.max(0.15, Math.min(1, (220 - luma) / 85))
        out[p + 3] = Math.round(a * 255)
        const inv = 1 / Math.max(0.3, a)
        out[p] = Math.max(0, Math.min(255, Math.round((r - bgColor[0] * (1 - a)) * inv)))
        out[p + 1] = Math.max(0, Math.min(255, Math.round((g - bgColor[1] * (1 - a)) * inv)))
        out[p + 2] = Math.max(0, Math.min(255, Math.round((b - bgColor[2] * (1 - a)) * inv)))
      } else {
        out[p + 3] = 232
      }
    }
  }

  const { minX, minY, cropW, cropH } = tightBounds(out, width, height)
  const cropped = await sharp(out, { raw: { width, height, channels: 4 } })
    .extract({ left: minX, top: minY, width: cropW, height: cropH })
    .png()
    .toBuffer()

  return { cropped, cropW, cropH }
}

async function processLogo() {
  const srcPath = path.join(ARTIFACT_DIR, SOURCES.logo.src)
  const outPath = path.join(OUT_ROOT, SOURCES.logo.out)

  const { cropped } = await extractBorderBgRGBA(srcPath, {
    isBgPixel: (r, g, b) => Math.min(r, g, b) >= 215 && Math.max(r, g, b) - Math.min(r, g, b) <= 16,
    bgColor: [255, 255, 255],
  })

  await sharp(cropped)
    .resize(SOURCES.logo.size, SOURCES.logo.size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toFile(outPath)

  const stat = await fs.stat(outPath)
  console.log(`Logo: ${SOURCES.logo.out} -> ${(stat.size / 1024).toFixed(1)} KB (${SOURCES.logo.size}x${SOURCES.logo.size})`)
}

async function processBottles() {
  const CANVAS_W = 900
  const CANVAS_H = 1120
  const TARGET_BOTTLE_H = 840

  for (const item of SOURCES.bottles) {
    const srcPath = path.join(ARTIFACT_DIR, item.src)
    const outPath = path.join(OUT_ROOT, item.out)

    const { data: probeData, info } = await sharp(srcPath).raw().toBuffer({ resolveWithObject: true })
    const { width, height } = info

    // Detect upright cylinder walls across midsection (54%..68% height)
    const walls = []
    for (const frac of [0.54, 0.61, 0.68]) {
      const y = Math.round(height * frac)
      let l = Math.round(width * 0.28)
      let r = Math.round(width * 0.72)
      const isWallBg = (x) => {
        const p = (y * width + x) * 3
        const lum = (probeData[p] + probeData[p + 1] + probeData[p + 2]) / 3
        const chr =
          Math.max(probeData[p], probeData[p + 1], probeData[p + 2]) -
          Math.min(probeData[p], probeData[p + 1], probeData[p + 2])
        return lum > 170 && chr < 32
      }
      while (l < r && isWallBg(l)) l++
      while (r > l && isWallBg(r)) r--
      walls.push([l, r])
    }

    const leftWall = Math.min(...walls.map((v) => v[0]))
    const rightWall = Math.max(...walls.map((v) => v[1]))
    const centerX = Math.round((leftWall + rightWall) / 2)
    const halfW = (rightWall - leftWall) / 2

    // Detect bottom glass edge where bottle meets cream pedestal
    const botSamples = []
    for (let dx = -16; dx <= 16; dx += 4) {
      const x = centerX + dx
      for (let y = Math.round(height * 0.84); y >= Math.round(height * 0.7); y--) {
        const p = (y * width + x) * 3
        const lum = (probeData[p] + probeData[p + 1] + probeData[p + 2]) / 3
        if (lum < 140) {
          botSamples.push(y)
          break
        }
      }
    }
    botSamples.sort((a, b) => a - b)
    const centerBot = botSamples[Math.floor(botSamples.length / 2)]
    const curveRise = Math.round(halfW * 0.13)

    const { cropped, cropW, cropH } = await extractBorderBgRGBA(srcPath, {
      bgColor: [228, 221, 214],
      maskOverride: (_data, w, h, bgMask) => {
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const norm = (x - centerX) / halfW
            const maxGlassY = centerBot - curveRise * norm * norm
            if (x < leftWall + 1 || x > rightWall - 1 || y > maxGlassY) {
              bgMask[y * w + x] = 1
            }
          }
        }
      },
      isBgPixel: (r, g, b) => {
        const lum = (r + g + b) / 3
        const chr = Math.max(r, g, b) - Math.min(r, g, b)
        return lum > 168 && chr < 32
      },
    })

    const scale = Math.min(TARGET_BOTTLE_H / cropH, (CANVAS_W - 40) / cropW)
    const resizedW = Math.round(cropW * scale)
    const resizedH = Math.round(cropH * scale)

    const resizedBottle = await sharp(cropped)
      .resize(resizedW, resizedH, { kernel: 'lanczos3' })
      .png()
      .toBuffer()

    await sharp({
      create: {
        width: CANVAS_W,
        height: CANVAS_H,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite([
        {
          input: resizedBottle,
          left: Math.round((CANVAS_W - resizedW) / 2),
          top: Math.round((CANVAS_H - resizedH) / 2),
        },
      ])
      .png({ compressionLevel: 9 })
      .toFile(outPath)

    const stat = await fs.stat(outPath)
    console.log(
      `Bottle: ${item.out} -> ${(stat.size / 1024).toFixed(1)} KB (${resizedW}x${resizedH} on ${CANVAS_W}x${CANVAS_H})`
    )
  }
}

await ensureDirs()
await processLogo()
await processBottles()
console.log('Logo and bottles updated successfully.')
