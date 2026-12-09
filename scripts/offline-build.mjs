import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const output = new URL('../dist/', import.meta.url)
const assets = (await readdir(new URL('assets/', output)))
  .filter(file => /\.(js|css)$/.test(file)).sort()
const modelMarker = await readFile(new URL('models/ready.json', output), 'utf8').catch(() => '')
const template = await readFile(new URL('offline-worker.js', import.meta.url), 'utf8')
const version = createHash('sha256').update(template + assets.join('\n') + modelMarker).digest('hex').slice(0, 16)
await writeFile(new URL('offline-worker.js', output), template
  .replace("'__VERSION__'", JSON.stringify(version))
  .replace("'__ASSETS__'", JSON.stringify(['./', ...assets.map(file => './' + join('assets', file))])))
