import { copyFile, mkdir, rename, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const transformers = require.resolve('@huggingface/transformers')
const ort = dirname(createRequire(transformers).resolve('onnxruntime-web'))
const root = fileURLToPath(new URL('../public/models/', import.meta.url))
const model = join(root, 'Xenova/all-MiniLM-L6-v2')
const revision = '751bff37182d3f1213fa05d7196b954e230abad9'
const files = ['config.json', 'tokenizer.json', 'tokenizer_config.json', 'onnx/model_quantized.onnx']
await mkdir(join(model, 'onnx'), { recursive: true })
await mkdir(join(root, 'ort'), { recursive: true })
await Promise.all(files.map(async file => {
  const response = await fetch(`https://huggingface.co/Xenova/all-MiniLM-L6-v2/resolve/${revision}/${file}`)
  if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`)
  const temporary = join(model, file + '.partial')
  await writeFile(temporary, Buffer.from(await response.arrayBuffer()))
  await rename(temporary, join(model, file))
}))
await Promise.all(['', '.asyncify'].flatMap(suffix => ['mjs', 'wasm'].map(extension => {
  const file = `ort-wasm-simd-threaded${suffix}.${extension}`
  return copyFile(join(ort, file), join(root, 'ort', file))
})))
await writeFile(join(root, 'ready.json'), '{"ready":true}\n')
console.log('Local MiniLM and ONNX Runtime assets are ready.')
