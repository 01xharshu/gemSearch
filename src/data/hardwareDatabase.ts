export const fields = {
  os: 'Platform', version: 'OS version', cpu: 'Processor', ram: 'Memory', ddr: 'Memory type',
  gpu: 'Graphics', storage: 'Storage', drive: 'Drive type', era: 'Hardware era', form: 'Form factor',
} as const
export type Field = keyof typeof fields
export type Specs = Partial<Record<Field, string>> & { noGraphics?: boolean }
export const noGraphicsOption = 'No Graphic Card'
export const eras = ['Legacy / Retro · pre-2016', 'Budget / Older · 2016–2020', 'Modern Mainstream · 2021–2024', 'Current Flagship · 2025–2026']
export const forms = ['Desktop Tower', 'Laptop / Notebook', 'Ultrabook / Thin & Light', 'Mini PC / SFF', 'All-in-One / iMac', 'Workstation']
export const platforms = { win: 'Windows PC', mac: 'Mac (macOS)', linux: 'Linux' }
export type Platform = keyof typeof platforms
export const versions: Record<Platform, string[]> = {
  win: ['Windows XP', 'Windows 7', 'Windows 8', 'Windows 10', 'Windows 11'],
  mac: ['macOS 10.13–10.15', 'macOS 11–13', 'macOS 14–15', 'macOS 26', 'macOS 27'],
  linux: ['Ubuntu', 'Arch', 'Mint', 'Fedora', 'SteamOS'],
}
export interface Part { name: string; level: number; era: number; platforms?: Platform[]; aliases?: string[] }
const mac: Platform[] = ['mac']
const pc: Platform[] = ['win', 'linux']
const part = (name: string, level: number, era: number, platforms?: Platform[], aliases?: string[]): Part =>
  ({ name, level, era, platforms, aliases })
export const cpus: Part[] = [
  part('Intel Core 2 Duo', 0, 0, undefined, ['core 2', 'c2d']), part('Intel Core 2 Quad', 1, 0),
  part('Intel Pentium', 0, 0), part('Intel Celeron', 0, 0), part('Intel Xeon', 2, 1),
  ...Array.from({ length: 14 }, (_, index) => index + 1).flatMap(generation =>
    (generation >= 8 ? ['i3', 'i5', 'i7', 'i9'] : ['i3', 'i5', 'i7']).map(tier =>
      part(`Intel Core ${tier} · Gen ${generation}`,
        generation <= 5 ? (tier === 'i3' ? 0 : 1) : generation <= 10 ? 2 : tier === 'i3' ? 2 : 3,
        generation <= 5 ? 0 : generation <= 10 ? 1 : 2, generation <= 10 ? undefined : pc))),
  part('Intel Core i3 / i5 (legacy)', 1, 0), part('Intel Core i7 (generation unknown)', 1, 0),
  part('Intel Core i9 (generation unknown)', 2, 1),
  ...[1, 2, 3].flatMap(series => ['5', '7', '9', ...(series === 3 ? ['X7', 'X9'] : [])].map(tier =>
    part(`Intel Core Ultra ${tier} · Series ${series}`, tier === '5' ? 3 : 4, series === 1 ? 2 : 3, pc))),
  ...['Athlon', 'Phenom II', 'A-Series APU', 'FX-4000', 'FX-6000', 'FX-8000', 'FX-9000'].map(name =>
    part(`AMD ${name}`, name.startsWith('FX-8') || name.startsWith('FX-9') ? 1 : 0, 0, pc)),
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap(series => [3, 5, 7, 9].map(tier =>
    part(`AMD Ryzen ${tier} · ${series}000 Series`, series <= 2 ? 2 : series <= 5 ? 3 : 4, series <= 4 ? 1 : series < 9 ? 2 : 3, pc))),
  part('AMD Ryzen 5 (series unknown)', 2, 1, pc), part('AMD Ryzen AI 300', 4, 2, pc),
  part('AMD Ryzen AI Max 300', 4, 3, pc), part('AMD Ryzen AI 400', 4, 3, pc),
  part('AMD Ryzen Threadripper', 4, 2, pc), part('Snapdragon X Plus', 3, 2, pc), part('Snapdragon X Elite', 3, 2, pc),
  part('Snapdragon X2 Elite', 4, 3, pc), part('Snapdragon X2 Plus', 3, 3, pc),
  ...['12100', '12400', '12600K', '12700K', '12900K', '13100', '13400', '13600K', '13700K', '13900K', '14100', '14400', '14600K', '14700K', '14900K'].map(model =>
    part(`Intel Core i${model.endsWith('K') ? (Number(model.slice(0, 2)) >= 14 ? '7' : '9') : model.startsWith('12') || model.startsWith('13') ? '5' : '3'} · ${model}`, 3, 2, pc)),
  ...['5600G', '5700G', '5800X3D', '7600', '7700', '7900', '7950X', '7800X3D', '7900X3D', '7950X3D', '8600G', '8700G', '9600X', '9700X', '9900X', '9950X'].map(model =>
    part(`AMD Ryzen ${model}`, model.includes('X3D') || model.startsWith('9') ? 4 : 3, model.startsWith('9') ? 3 : 2, pc)),
  ...Array.from({ length: 6 }, (_, index) => index + 1).flatMap(series =>
    (series === 6 ? [''] : [1, 2, 5].includes(series) ? ['', ' Pro', ' Max', ' Ultra'] : ['', ' Pro', ' Max']).map(suffix =>
      part(`Apple M${series}${suffix}`, suffix || series >= 5 ? 4 : 3, series === 1 ? 1 : series <= 4 ? 2 : 3, mac))),
]
const graphics = (prefix: string, models: string, level: number, era: number) =>
  models.split(',').map(model => part(`${prefix} ${model.trim()}`, level, era, pc))
export const gpus: Part[] = [
  ...graphics('GeForce GT', '210,220,240,430,440,520,610,620,630,640,710,720,730,740,1010,1030', 1, 0),
  ...graphics('GeForce GTX', '460,470,480,550 Ti,560,560 Ti,570,580,650,650 Ti,660,660 Ti,670,680,750,750 Ti,760,770,780,780 Ti', 2, 0),
  ...graphics('GeForce GTX', '950,960,970,980,980 Ti,1050,1050 Ti,1060,1630,1650,1650 Super', 2, 1),
  ...graphics('GeForce GTX', '1070,1070 Ti,1080,1080 Ti,1660,1660 Ti,1660 Super', 3, 1),
  ...graphics('GeForce RTX', '2050,2060,2060 Super,2070,2070 Super,2080,2080 Super,2080 Ti,3050,3060,3060 Ti', 3, 1),
  ...graphics('GeForce RTX', '3070,3070 Ti,3080,3080 Ti,3090,3090 Ti,4050,4060,4060 Ti,5050,5060,5060 Ti', 4, 2),
  ...graphics('GeForce RTX', '4070,4070 Super,4070 Ti,4070 Ti Super,4080,4080 Super,5070,5070 Ti', 5, 3),
  ...graphics('GeForce RTX', '4090,5080,5090', 6, 3),
  ...graphics('GeForce RTX', '2070,2080,3060 Laptop,3070 Laptop,3080 Laptop,4060 Laptop,4070 Laptop,4080 Laptop,4090 Laptop', 3, 2),
  ...graphics('GeForce RTX', '4070 Super,4070 Ti Super,4080 Super,5070 Super,5080 Laptop,5090 Laptop', 5, 3),
  ...graphics('Radeon HD', '4000 Series,5000 Series,6000 Series,7000 Series,8000 Series', 1, 0),
  ...graphics('Radeon', 'R5 Series,R7 Series,R9 Series', 1, 0),
  ...graphics('Radeon RX', '460,470,480,550,560,570,580,590,Vega 56,Vega 64,5500 XT,5600 XT,5700,5700 XT', 2, 1),
  ...graphics('Radeon RX', '6400,6500 XT,6600,6600 XT,6650 XT,6700,6700 XT,6750 XT,7600,7600 XT', 3, 2),
  ...graphics('Radeon RX', '6800,6800 XT,6900 XT,6950 XT,7700 XT,7800 XT,7900 GRE,7900 XT,7900 XTX', 4, 2),
  ...graphics('Radeon RX', '8000 Series,9060 XT,9070,9070 XT', 4, 3),
  ...graphics('Radeon', 'Integrated Vega,Integrated RDNA 2,Integrated RDNA 3,Integrated RDNA 3.5,680M,780M,890M,8060S', 2, 2),
  part('Intel GMA', 0, 0), part('Intel HD Graphics', 1, 0), part('Intel UHD Graphics', 1, 1),
  part('Intel Iris Plus', 1, 1), part('Intel Iris Xe', 2, 2),
  ...graphics('Intel Arc', 'A310,A380,A580,A750,A770,B570,B580', 3, 2),
  part('NVIDIA Quadro', 2, 1, pc), part('NVIDIA RTX Workstation', 4, 2, pc),
  part('Qualcomm Adreno', 2, 2, pc), part('AMD Radeon Pro', 2, 1, mac),
  part('Apple Integrated GPU', 3, 2, mac),
  ...[7,8,9,10,12,14,16,18,19,20,24,30,32,38,40,48,60,64,76,80].map(cores =>
    part(`Apple ${cores}-core GPU`, cores <= 12 ? 3 : cores <= 20 ? 4 : 5, 2, mac)),
]
export const hardwareDatabase = {
  cpus, gpus, eras, forms, platforms, versions,
  ram: [1, 2, 4, 6, 8, 12, 16, 18, 24, 32, 36, 48, 64, 96, 128, 192, 256, 512].map(String),
  ddr: ['DDR2', 'DDR3', 'DDR3L', 'DDR4', 'DDR5', 'LPDDR3', 'LPDDR4', 'LPDDR4X', 'LPDDR5', 'LPDDR5X', 'Apple Unified Memory'],
  storage: ['32 GB', '64 GB', '120 GB', '128 GB', '240 GB', '250 GB', '256 GB', '480 GB', '500 GB', '512 GB', '750 GB', '1 TB', '1.5 TB', '2 TB', '4 TB', '8 TB', '16 TB'],
  drive: ['HDD', 'HDD · 5400 RPM', 'HDD · 7200 RPM', 'SATA SSD', 'NVMe SSD', 'SSD (interface unknown)'],
}
export function options(field: Field, specs: Specs): [string, string][] {
  const os = specs.os as Platform | undefined
  if (field === 'os') return Object.entries(platforms)
  if (field === 'cpu' || field === 'gpu') {
    const silicon = specs.cpu?.startsWith('Apple M')
    const values = (field === 'cpu' ? cpus : gpus)
      .filter(item => !os || !item.platforms || item.platforms.includes(os))
      .filter(item => field !== 'gpu' || !silicon || item.name.startsWith('Apple '))
      .map(item => [item.name, item.name] as [string, string])
    return field === 'gpu' ? [[noGraphicsOption, noGraphicsOption], ...values] : values
  }
  const values = field === 'version' ? (os ? versions[os] : Object.values(versions).flat())
    : field === 'era' ? eras : field === 'form' ? forms : hardwareDatabase[field]
  return values.map(value => [value, field === 'ram' ? `${value} GB` : value])
}
export const cpuIndex = new Map(cpus.map(item => [item.name, item]))
export const gpuIndex = new Map(gpus.map(item => [item.name, item]))
