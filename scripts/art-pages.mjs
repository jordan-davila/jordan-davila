import sharp from 'sharp'
import { mkdir, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const source = path.resolve(root, '../../archive/catalog/version-24/art')
const output = path.join(root, 'public/art/pages')
await mkdir(output, { recursive: true })
for (const name of ['stones', 'crane', 'ridge-far', 'ridge-near']) {
  const { data, info } = await sharp(path.join(source, `${name}.png`)).resize(1600, 1600, { fit: 'inside' }).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const rgba = Buffer.alloc(info.width * info.height * 4)
  for (let pixel = 0; pixel < info.width * info.height; pixel++) {
    const i = pixel * info.channels
    const r = data[i], g = data[i + 1], b = data[i + 2]
    const red = name === 'crane' && r > g * 1.3 && r > b * 1.3
    const density = 1 - (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
    const alpha = red ? 1 - Math.min(g, b) / 255 : density
    const j = pixel * 4
    rgba[j] = red ? Math.max(0, Math.min(255, (r - 255 * (1 - alpha)) / alpha)) : 14
    rgba[j + 1] = red ? Math.max(0, (g - 255 * (1 - alpha)) / alpha) : 14
    rgba[j + 2] = red ? Math.max(0, (b - 255 * (1 - alpha)) / alpha) : 15
    rgba[j + 3] = Math.round(alpha * 255)
  }
  const dest = path.join(output, `${name}.webp`)
  await sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } }).webp({ quality: 88, alphaQuality: 100 }).toFile(dest)
  process.stdout.write(`${name}.webp ${info.width}×${info.height} ${(await stat(dest)).size} bytes\n`)
}
