// Writes app/favicon.ico (32 and 48) and app/apple-icon.png (180, on paper) from app/icon.svg.
import { readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const app = new URL('../../app/', import.meta.url)
const svg = await readFile(new URL('icon.svg', app))
const draw = (size) => sharp(svg, { density: 72 * 12 }).resize(size, size).png().toBuffer()

const sizes = [32, 48]
const images = await Promise.all(sizes.map(draw))
const head = Buffer.alloc(6 + 16 * sizes.length)
head.writeUInt16LE(1, 2)
head.writeUInt16LE(sizes.length, 4)
let offset = head.length
images.forEach((image, i) => {
  const at = 6 + 16 * i
  head.writeUInt8(sizes[i], at)
  head.writeUInt8(sizes[i], at + 1)
  head.writeUInt16LE(1, at + 4)
  head.writeUInt16LE(32, at + 6)
  head.writeUInt32LE(image.length, at + 8)
  head.writeUInt32LE(offset, at + 12)
  offset += image.length
})
await writeFile(new URL('favicon.ico', app), Buffer.concat([head, ...images]))

const mark = await draw(140)
await sharp({ create: { width: 180, height: 180, channels: 3, background: '#fafafa' } })
  .composite([{ input: mark, gravity: 'centre' }])
  .png()
  .toFile(new URL('apple-icon.png', app).pathname)
