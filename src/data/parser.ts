import { cpuIndex, gpuIndex, gpus, eras, forms, hardwareDatabase, versions, type Specs } from './hardwareDatabase'

const compact = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '')
const gpuAliases = new Map(gpus.flatMap(item => {
  const alias = item.name.replace(/^(GeForce |Radeon (?=RX|HD)|Intel (?=Arc))/, '')
  const numberOnly = item.name.startsWith('GeForce RTX') ? [alias.replace(/^RTX /, '')] : []
  return [item.name, alias, ...numberOnly].map(name => [compact(name), item.name] as const)
}))
const gg = (prefix: string, model: string, suffix = '') => gpuAliases.get(compact(prefix + model + suffix))

export function parseSpecs(input: string): Specs {
  const text = input.toLowerCase().normalize('NFKC')
    .replace(/\bwindwos\b/g, 'windows').replace(/\bryzne\b/g, 'ryzen')
    .replace(/\b(?:nvida|nvidaia)\b/g, 'nvidia').replace(/\bgefore\b/g, 'geforce')
    .replace(/\bnvme\b/g, 'nvme')
  const specs: Specs = {}
  if (/\b(?:no|without|ไม่มี)\s+(?:a\s+)?(?:dedicated\s+)?graphics?(?:\s+card)?\b|\bwithout\s+(?:a\s+)?(?:dedicated\s+)?graphic\s+card\b|\bno\s+gpu\b/i.test(text)) {
    specs.noGraphics = true
  }
  const year = Number(text.match(/\b(20(?:0\d|1\d|2[0-6]))\b(?![-\w])/ )?.[1])
  const intel = text.match(/\b(?:i([3579]))\s*[-– ]?\s*(\d{3,5})[a-z]*\b/)
  const generation = text.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s*gen(?:eration)?\b/)
  const core = text.match(/\bi([3579])\b/)
  const ultra = text.match(/\bcore\s+ultra\s*(x?[579])(?:\s*(?:[·,]?\s*series\s*([123])|([123])\d{2}[a-z]*))?\b/)
  const ryzen = text.match(/\bryzen\s*([3579])\s*[- ]?\s*([1-9])\d{3}[a-z0-9]*\b/)
  const fx = text.match(/\bfx[- ]?([4689])\d{3}\b/)
  const silicon = text.match(/\bm([1-6])(?:\s*(pro|max|ultra))?\b/)
  const apple = silicon && `Apple M${silicon[1]}${silicon[2] ? ' ' + silicon[2][0].toUpperCase() + silicon[2].slice(1) : ''}`
  const intelGen = intel ? (intel[2].length === 3 ? 1 : Number(intel[2].slice(0, intel[2].length - 3))) : Number(generation?.[1])
  const intelTier = intel?.[1] ?? core?.[1]
  const intelFamily = intelTier && `Intel Core i${intelTier} · Gen ${intelGen}`
  const ai = text.match(/\bryzen\s+ai\s+(max\+?\s+)?(?:[579]\s+)?([34])\d{2}\b/)
  const cpu = apple && cpuIndex.has(apple) ? apple
    : ultra ? `Intel Core Ultra ${ultra[1].toUpperCase()} · Series ${ultra[2] || ultra[3] || '1'}`
    : /\bthreadripper\b/.test(text) ? 'AMD Ryzen Threadripper'
    : ai ? `AMD Ryzen AI${ai[1] ? ' Max' : ''} ${ai[2]}00`
    : ryzen ? `AMD Ryzen ${ryzen[1]} · ${ryzen[2]}000 Series`
    : /\bryzen\s*5\b/.test(text) ? 'AMD Ryzen 5 (series unknown)'
    : fx ? `AMD FX-${fx[1]}000`
    : intelFamily && cpuIndex.has(intelFamily) ? intelFamily
    : /\bcore\s*2\s*quad\b/.test(text) ? 'Intel Core 2 Quad'
    : /\b(core\s*2|c2d)\b/.test(text) ? 'Intel Core 2 Duo'
    : /\bxeon\b/.test(text) ? 'Intel Xeon'
    : /\bpentium\b/.test(text) ? 'Intel Pentium'
    : /\bceleron\b/.test(text) ? 'Intel Celeron'
    : /\bathlon\b/.test(text) ? 'AMD Athlon'
    : /\bphenom\b/.test(text) ? 'AMD Phenom II'
    : /\ba[4689]-\d{4}\b|\ba-series\b/.test(text) ? 'AMD A-Series APU'
    : /\bsnapdragon\s+x(2)?\s+(elite|plus)\b/.test(text) ? text.replace(/.*\bsnapdragon\s+x(2)?\s+(elite|plus)\b.*/, (_, series, tier) => `Snapdragon X${series || ''} ${tier === 'elite' ? 'Elite' : 'Plus'}`)
    : intelTier === '7' || intelTier === '9' ? `Intel Core i${intelTier} (generation unknown)`
    : intelTier ? 'Intel Core i3 / i5 (legacy)' : undefined
  if (cpu && cpuIndex.has(cpu)) specs.cpu = cpu
  const discrete = text.match(/\b(rtx|gtx|gt|rx)\s*[- ]?\s*(\d{3,4})\s*(ti\s*super|super|ti|xtx|xt|gre)?\b/)
  const bare = text.match(/\b((?:20[678]|30[56789]|40[56789]|50[56789])0)\s*(ti\s*super|super|ti)?\b/)
  const arc = text.match(/\barc\s*([ab]\d{3})\b/)
  const appleGpu = text.match(/\b(\d{1,2})[- ]core\s+(?:apple\s+)?gpu\b/)
  const gpu = (discrete && gg(discrete[1], discrete[2], discrete[3])) ||
    (bare && gg('rtx', bare[1], bare[2])) ||
    (arc && gg('arc', arc[1])) ||
    (appleGpu && apple && `Apple ${appleGpu[1]}-core GPU`) ||
    (/\bvega\s*(56|64)\b/.test(text) && `Radeon RX Vega ${text.match(/\bvega\s*(56|64)/)?.[1]}`) ||
    (/\bradeon\s+pro\b/.test(text) && 'AMD Radeon Pro') ||
    (/\bquadro\b/.test(text) && 'NVIDIA Quadro') ||
    (/\badreno\b/.test(text) && 'Qualcomm Adreno') ||
    (/\b(?:igpu|integrated)\b.*\bvega\b|\bvega\s*[378]\b/.test(text) && 'Radeon Integrated Vega') ||
    (/\biris\s+xe\b/.test(text) && 'Intel Iris Xe') ||
    (/\biris\s+plus\b/.test(text) && 'Intel Iris Plus') ||
    (/\buhd(?:\s+graphics)?\b/.test(text) && 'Intel UHD Graphics') ||
    (/\b(?:intel\s+)?hd\s+(?:graphics|[2456]\d{3})\b/.test(text) && 'Intel HD Graphics') ||
    (/\bgma\b/.test(text) && 'Intel GMA') ||
    (apple && 'Apple Integrated GPU')
  if (gpu && gpuIndex.has(gpu)) specs.gpu = gpu

  const windows = text.match(/\b(?:windows|win)\s*(xp|7|8(?:\.1)?|10|11)\b/)
  const linux = versions.linux.find(version => new RegExp(`\\b${version.toLowerCase()}\\b`).test(text))
  const macos = text.match(/\bmacos\s*(10|11|12|13|14|15|26|27)(?:\.\d+)?\b/)
  if (/\b(linux|steam\s*deck)\b/.test(text) || linux) {
    specs.os = 'linux'
    specs.version = linux ?? (/\bsteam\s*deck\b/.test(text) ? 'SteamOS' : undefined)
  } else if (/\b(windows|win|pc)\b/.test(text) || windows) {
    specs.os = 'win'
    if (windows) specs.version = `Windows ${windows[1].split('.')[0].toUpperCase()}`
  } else if (apple || /\b(mac|macbook(?:air|pro)?|mbp|mba|imac|macos|os\s*x)\b/.test(text)) {
    specs.os = 'mac'
    if (macos) specs.version = versions.mac[Number(macos[1]) === 10 ? 0 : Number(macos[1]) <= 13 ? 1 : Number(macos[1]) <= 15 ? 2 : Number(macos[1]) === 26 ? 3 : 4]
  }

  const ddr = text.match(/\b(lp\s*)?ddr\s*([2-5])\s*([lx])?\b/)
  if (ddr) {
    const value = ((ddr[1] ? 'LP' : '') + 'DDR' + ddr[2] + (ddr[3] || '')).toUpperCase()
    if (hardwareDatabase.ddr.includes(value)) specs.ddr = value
  }
  if (apple && specs.os === 'mac') specs.ddr = 'Apple Unified Memory'
  const capacity = /\b(\d{1,4})\s*(tb|gb|gigs?|gigabytes?|gib)\b/gi
  for (const match of text.matchAll(capacity)) {
    const amount = Number(match[1])
    const context = text.slice((match.index ?? 0) + match[0].length).trimStart()
    if (/^(?:of\s+)?(?:vram|gddr)/.test(context)) continue
    const storage = match[2] === 'tb' || /^(?:of\s+)?(?:sata|nvme|m\.2|ssd|hdd|disk|storage|hard drive)\b/.test(context)
    if (storage || amount >= 128 && !/^(?:of\s+)?(?:ram|memory|(?:lp)?ddr|unified)/.test(context)) {
      const value = `${amount} ${match[2] === 'tb' ? 'TB' : 'GB'}`
      if (hardwareDatabase.storage.includes(value)) specs.storage = value
    } else if (hardwareDatabase.ram.includes(String(amount))) specs.ram = String(amount)
  }
  if (/\bnvme\b/.test(text)) specs.drive = 'NVMe SSD'
  else if (/\bsata\b.*\bssd\b|\bssd\b.*\bsata\b/.test(text)) specs.drive = 'SATA SSD'
  else if (/\b(?:hdd|hard drive|spinning disk|[57][24]00\s*rpm)\b/.test(text)) {
    specs.drive = /5400/.test(text) ? 'HDD · 5400 RPM' : /7200/.test(text) ? 'HDD · 7200 RPM' : 'HDD'
  } else if (/\bssd\b/.test(text)) specs.drive = 'SSD (interface unknown)'

  if (/\b(imac|all.in.one|aio)\b/.test(text)) specs.form = forms[4]
  else if (/\b(mini\s*pc|mac\s+mini|mac\s+studio|sff|nuc)\b/.test(text)) specs.form = forms[3]
  else if (/\b(ultrabook|thin.and.light|macbook\s+air|mba)\b/.test(text)) specs.form = forms[2]
  else if (/\b(laptop|notebook|macbook(?:air|pro)?|mbp|thinkpad)\b/.test(text)) specs.form = forms[1]
  else if (/\b(workstation|mac\s+pro)\b/.test(text)) specs.form = forms[5]
  else if (/\b(desktop|tower)\b/.test(text)) specs.form = forms[0]

  const cpuEra = specs.cpu ? cpuIndex.get(specs.cpu)?.era : undefined
  const gpuEra = specs.gpu ? gpuIndex.get(specs.gpu)?.era : undefined
  const era = year ? year < 2016 ? 0 : year < 2021 ? 1 : year < 2025 ? 2 : 3
    : /\b(?:legacy|retro)\b/.test(text) ? 0
    : specs.ddr?.startsWith('DDR3') || specs.ddr === 'DDR2' ? 0
    : cpuEra ?? gpuEra
  if (era !== undefined) specs.era = eras[era]
  if (!specs.os && (specs.cpu || specs.gpu || specs.ddr || specs.ram || specs.drive || specs.storage || specs.era)) specs.os = 'win'
  return Object.fromEntries(Object.entries(specs).filter(([, value]) => value)) as Specs
}

export const vagueProfiles: { example: string; specs: Specs }[] = [
  { example: 'ancient old college school laptop from 2013 barely runs Chrome slow aging notebook', specs: { os: 'win', cpu: 'Intel Core i3 / i5 (legacy)', ram: '4', ddr: 'DDR3', gpu: 'Intel HD Graphics', era: eras[0], form: forms[1] } },
  { example: 'old office desktop refurbished business computer with integrated graphics for office work budget', specs: { os: 'win', cpu: 'Intel Core i5 · Gen 8', ram: '8', ddr: 'DDR4', gpu: 'Intel UHD Graphics', era: eras[1], form: forms[0] } },
  { example: 'new high end gaming desktop with ray tracing 1440p esports gaming rig', specs: { os: 'win', cpu: 'AMD Ryzen 7 · 9000 Series', ram: '32', ddr: 'DDR5', gpu: 'GeForce RTX 5070', era: eras[3], form: forms[0] } },
  { example: 'small fanless apple macbook air for college school writing browsing and editing photos', specs: { os: 'mac', cpu: 'Apple M1', ram: '8', ddr: 'Apple Unified Memory', gpu: 'Apple Integrated GPU', era: eras[1], form: forms[2] } },
  { example: 'linux dev workstation for containers programming and coding linux desktop', specs: { os: 'linux', cpu: 'AMD Ryzen 7 · 5000 Series', ram: '32', ddr: 'DDR4', era: eras[2], form: forms[5] } },
]
export function guessSpecs(input: string, detected: Specs): Specs {
  if (/\b(old|ancient|aging|retro|barely)\b/i.test(input) && detected.form === forms[1] && !detected.cpu) {
    return { ...vagueProfiles[0].specs, ...detected }
  }
  return detected
}
