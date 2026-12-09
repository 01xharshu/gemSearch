import { archetype, matchCatalog } from '../data/catalogItems'
import { guessSpecs, parseSpecs, vagueProfiles } from '../data/parser'
import { options, fields, type Field, type Specs } from '../data/hardwareDatabase'

export interface Request { id: number; query: string; semanticReady: boolean; assets: string; overrides: Partial<Record<Field, string | null>> }
export type Response =
  | { status: 'loading' | 'ready' | 'unavailable'; detail?: string }
  | { id: number; specs: Specs; cards: ReturnType<typeof matchCatalog>; hero: ReturnType<typeof archetype>; assumed: boolean }

const worker = self as unknown as { onmessage: (event: MessageEvent<Request>) => void; postMessage: (data: Response) => void }
const notify = (status: 'loading' | 'ready' | 'unavailable') => worker.postMessage({ status })
let current = 0

async function loadSemantic(assets: string) {
  notify('loading')
  try {
    const marker = await fetch(assets + 'ready.json')
    if (!marker.ok || (await marker.json()).ready !== true) throw new Error('Local model assets are missing')
    const { env, AutoModel, BertTokenizer, FeatureExtractionPipeline } = await import('@huggingface/transformers')
    env.allowRemoteModels = false
    env.allowLocalModels = true
    env.localModelPath = assets
    env.useBrowserCache = false
    env.useCustomCache = true
    const database = new Promise<IDBDatabase>((resolve, reject) => {
      const opening = indexedDB.open('gemsearch-minilm-v1', 1)
      opening.onupgradeneeded = () => opening.result.createObjectStore('assets')
      opening.onsuccess = () => resolve(opening.result)
      opening.onerror = () => reject(opening.error)
      opening.onblocked = () => reject(new Error('Model cache blocked'))
    }).catch(() => undefined)
    env.customCache = {
      async match(key) {
        const db = await database
        if (!db) return undefined
        return new Promise<Blob | undefined>(resolve => {
          const request = db.transaction('assets').objectStore('assets').get(key)
          request.onsuccess = () => resolve(request.result)
          request.onerror = () => resolve(undefined)
        }).then(blob => blob instanceof Blob ? new globalThis.Response(blob) : undefined)
      },
      async put(key, response) {
        const db = await database
        if (!db) return
        const blob = await response.blob()
        await new Promise<void>(resolve => {
          const transaction = db.transaction('assets', 'readwrite')
          transaction.objectStore('assets').put(blob, key)
          transaction.oncomplete = transaction.onabort = transaction.onerror = () => resolve()
        })
      },
    }
    if (env.backends.onnx.wasm) {
      const paths = env.backends.onnx.wasm.wasmPaths
      const suffix = typeof paths === 'object' && String(paths.mjs).includes('.asyncify.') ? '.asyncify' : ''
      const runtime = assets + 'ort/ort-wasm-simd-threaded' + suffix
      env.backends.onnx.wasm.wasmPaths = { mjs: runtime + '.mjs', wasm: runtime + '.wasm' }
      env.backends.onnx.wasm.numThreads = 1
    }
    const modelId = 'Xenova/all-MiniLM-L6-v2'
    // v4's tokenizer registry skips local metadata when the model path is an HTTP URL.
    const tokenizerFiles = await Promise.all(['tokenizer.json', 'tokenizer_config.json'].map(async file => {
      const url = assets + modelId + '/' + file
      const cached = await env.customCache?.match(url)
      if (cached && typeof cached !== 'string') return cached.json()
      const response = await fetch(url)
      if (!response.ok) throw new Error(`Tokenizer asset ${file}: HTTP ${response.status}`)
      await env.customCache?.put(url, response.clone())
      return response.json()
    }))
    const tokenizer = new BertTokenizer(tokenizerFiles[0], tokenizerFiles[1])
    async function setup(device: 'webgpu' | 'wasm') {
      const model = await AutoModel.from_pretrained(modelId, { device, dtype: 'q8' })
      const extractor = new FeatureExtractionPipeline({ task: 'feature-extraction', model, tokenizer })
      try {
        const examples = await extractor(vagueProfiles.map(profile => profile.example), { pooling: 'mean', normalize: true })
        return { extractor, examples: examples.tolist() as number[][] }
      } catch (error) {
        await extractor.dispose()
        throw error
      }
    }
    const model = 'gpu' in navigator ? await setup('webgpu').catch(() => setup('wasm')) : await setup('wasm')
    notify('ready')
    return model
  } catch (error) {
    console.warn('GemSearch semantic model unavailable', error)
    worker.postMessage({ status: 'unavailable', detail: String(error) })
    return undefined
  }
}
let semantic: ReturnType<typeof loadSemantic> | undefined

function normalize(detected: Specs, overrides: Request['overrides']): Specs {
  const specs = { ...detected }
  for (const [field, value] of Object.entries(overrides) as [Field, string | null][]) {
    if (value === null) delete specs[field]
    else specs[field] = value
  }
  if (specs.cpu?.startsWith('Apple M') && specs.os !== 'win' && specs.os !== 'linux') {
    if (overrides.os !== null) specs.os = 'mac'
    if (overrides.ddr === undefined) specs.ddr = 'Apple Unified Memory'
    if (overrides.gpu === undefined && !specs.gpu?.startsWith('Apple ')) specs.gpu = 'Apple Integrated GPU'
  }
  if (specs.os === 'win' || specs.os === 'linux') {
    if (specs.ddr === 'Apple Unified Memory') delete specs.ddr
  }
  for (const field of Object.keys(fields) as Field[]) {
    if (specs[field] && !options(field, specs).some(([value]) => value === specs[field])) delete specs[field]
  }
  return specs
}
function emit(request: Request, detected: Specs, assumed: boolean) {
  const specs = normalize(detected, request.overrides)
  worker.postMessage({ id: request.id, specs, cards: matchCatalog(specs), hero: archetype(specs), assumed })
}
worker.onmessage = async ({ data }) => {
  current = data.id
  if (data.semanticReady) semantic ??= loadSemantic(data.assets)
  const detected = parseSpecs(data.query)
  const fallback = guessSpecs(data.query, detected)
  emit(data, fallback, fallback !== detected)
  if (detected.cpu || detected.gpu || detected.ram || detected.ddr || data.query.trim().split(/\s+/).length < 3) return
  const model = await semantic
  if (!model || current !== data.id) return
  try {
    const result = await model.extractor(data.query.slice(0, 320), { pooling: 'mean', normalize: true })
    if (current !== data.id) return
    const vector = result.tolist()[0] as number[]
    const scores = model.examples.map(example => example.reduce((score, value, index) => score + value * vector[index], 0))
    const best = Math.max(...scores)
    const profile = vagueProfiles[scores.indexOf(best)]
    if (best >= 0.47 && (!detected.os || detected.os === profile.specs.os) && (!detected.form || detected.form === profile.specs.form)) {
      emit(data, { ...profile.specs, ...detected }, true)
    }
  } catch (error) {
    console.warn('GemSearch semantic inference failed', error)
  }
}
