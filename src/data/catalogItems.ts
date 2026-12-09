import { cpuIndex, gpuIndex, eras, noGraphicsOption, type Platform, type Specs } from './hardwareDatabase'

export type Category = 'Similar Builds' | 'Games' | 'No Graphic Card' | 'Apps & AI'
type Entry = [name: string, os: string, cpu: number, ram: number, gpu: number, detail: string, ...tags: string[]]
export interface Card {
  id: string
  name: string
  category: Category
  platforms: Platform[]
  cpu: number
  ram: number
  gpu: number
  detail: string
  tags: string[]
  native?: boolean
  stores?: { name: 'Steam' | 'GOG' | 'Epic'; url: string }[]
}
const gogTitles = new Set(['Doom II', 'Quake (original)', 'The Witcher 3: Wild Hunt', 'Baldur’s Gate: Enhanced Edition', 'Stardew Valley', 'Hades', 'Hollow Knight', 'Cuphead', 'The Elder Scrolls V: Skyrim classic', 'Fallout: New Vegas'])
const epicTitles = new Set(['Rocket League', 'Fortnite', 'Fall Guys', 'The Sims 4', 'Hades', 'Baldur’s Gate 3', 'Cyberpunk 2077', 'The Witcher 3: Wild Hunt', 'Dota 2', 'Warframe'])
function storefronts(name: string) {
  const cleanName = name.replace(/ · (no GPU|classic|Path tracing|Act 3|4K workflow|1080p workflow)$/, '')
  const stores: Card['stores'] = [{ name: 'Steam', url: `https://store.steampowered.com/search/?term=${encodeURIComponent(cleanName)}` }]
  if (gogTitles.has(cleanName)) stores.push({ name: 'GOG', url: `https://www.gog.com/en/games?query=${encodeURIComponent(cleanName)}` })
  if (epicTitles.has(cleanName)) stores.push({ name: 'Epic', url: `https://store.epicgames.com/en-US/browse?q=${encodeURIComponent(cleanName)}` })
  return stores
}
const builds: Entry[] = [
  ['Dell OptiPlex 755', 'wl', 0, 2, 0, 'Core 2 Duo, DDR2 and Intel GMA. A reference point for late-2000s office towers.', '2007', 'DDR2'],
  ['ThinkPad T61', 'wl', 0, 2, 0, 'Core 2 Duo notebook with DDR2 and Intel GMA X3100 in integrated configurations.', '2007', 'Laptop'],
  ['HP Compaq 6000 Pro', 'wl', 0, 4, 0, 'Core 2 Duo E-series office desktop with DDR3 support.', '2009', 'DDR3'],
  ['Dell OptiPlex 780', 'wl', 0, 4, 0, 'Core 2 Duo business desktop with Intel GMA 4500 and SATA storage.', '2009', 'Desktop'],
  ['Core 2 Quad Q9550 tower', 'wl', 1, 4, 1, 'Late LGA775 quad-core reference with entry-level discrete graphics.', 'Retro', 'Desktop'],
  ['ThinkPad T420', 'wl', 1, 4, 1, 'Second-generation Core i5 with Intel HD 3000 and DDR3.', '2011', 'DDR3'],
  ['ThinkPad X220', 'wl', 1, 4, 1, 'Sandy Bridge Core i5 ultraportable with replaceable DDR3 memory.', '2011', 'Ultrabook'],
  ['Dell Latitude E6420', 'wl', 1, 4, 1, 'Sandy Bridge business notebook. Integrated graphics variants use HD 3000.', '2011', 'Laptop'],
  ['Dell OptiPlex 7010 (2012)', 'wl', 1, 4, 1, 'Ivy Bridge Core i5-3470 reference with DDR3 and Intel HD 2500.', '2012', 'DDR3'],
  ['HP EliteDesk 800 G1', 'wl', 1, 4, 1, 'Haswell Core i5-4570 with DDR3 and Intel HD 4600.', '2013', 'Desktop'],
  ['ThinkPad T440p', 'wl', 1, 4, 1, 'Socketed Haswell notebook with DDR3L. Graphics vary by configuration.', '2013', 'DDR3L'],
  ['Intel NUC D54250WYK', 'wl', 1, 4, 1, 'Haswell Core i5 mini PC with Intel HD 5000 and DDR3L SO-DIMMs.', '2013', 'Mini PC'],
  ['AMD FX-8350 tower', 'wl', 1, 8, 1, 'AM3+ desktop with DDR3 and a low-power discrete GPU.', 'AM3+', 'DDR3'],
  ['Pentium G4560 budget desktop', 'wl', 2, 8, 1, 'Kaby Lake dual-core reference with HD 610 and DDR4.', '2017', 'DDR4'],
  ['ThinkPad T480', 'wl', 2, 8, 1, 'Eighth-generation Core i5 configurations pair UHD 620 with DDR4.', '2018', 'Laptop'],
  ['Dell OptiPlex 7060 Micro', 'wl', 2, 8, 1, 'Coffee Lake Core i5 T-series mini desktop with UHD 630.', '2018', 'Mini PC'],
  ['Budget Ryzen / RX 580 tower', 'wl', 2, 8, 2, 'Ryzen 5 1600 and RX 580 reference with dual-channel DDR4.', '1080p class', 'DDR4'],
  ['Steam Deck LCD', 'l', 2, 16, 2, 'AMD Zen 2 APU with RDNA 2 graphics and 16 GB shared LPDDR5.', 'SteamOS', 'Handheld'],
  ['ASUS ROG Zephyrus G14 (2020)', 'wl', 3, 16, 3, 'Ryzen 9 4900HS configuration paired with RTX 2060 Max-Q.', 'Laptop', 'DDR4'],
  ['Ryzen 5 5600 / RX 6600 tower', 'wl', 3, 16, 3, 'AM4 desktop reference with an 8 GB discrete GPU.', '1080p class', 'DDR4'],
  ['Core i5-12400 / RTX 3060 tower', 'wl', 3, 16, 3, 'Alder Lake desktop reference with an RTX 3060 and NVMe storage.', 'Desktop', 'NVMe'],
  ['Ryzen 7 7800X3D / RTX 4070 tower', 'wl', 4, 32, 5, 'AM5 gaming desktop with 3D V-Cache and a 12 GB RTX 4070.', '1440p class', 'DDR5'],
  ['Ryzen 7 9800X3D / RTX 5070 tower', 'wl', 4, 32, 5, 'Zen 5 X3D desktop reference with Blackwell graphics.', '1440p class', 'DDR5'],
  ['Core Ultra 9 / RTX 5090 workstation', 'wl', 4, 64, 6, 'High-end desktop reference for rendering, high-resolution gaming and local models.', '32 GB VRAM', 'DDR5'],
  ['Core i5-12400 / RTX 3060 Laptop-class build', 'wl', 3, 16, 3, 'Mainstream 12th-generation desktop with a 12 GB-class RTX graphics tier and NVMe storage.', '1080p class', 'DDR4'],
  ['Core i7-13700K / RTX 4070 Super tower', 'wl', 4, 32, 5, 'High-refresh gaming and creator desktop with DDR5 and hardware ray tracing.', '1440p class', 'DDR5', 'RTX'],
  ['Ryzen 5 7600 / RX 7600 tower', 'wl', 3, 16, 3, 'Efficient AM5 mainstream build with DDR5 and a modern 1080p graphics tier.', '1080p class', 'DDR5'],
  ['Ryzen 7 7800X3D / RX 7800 XT tower', 'wl', 4, 32, 4, 'Gaming-focused AM5 build with extra CPU cache and 16 GB-class Radeon graphics.', '1440p class', 'DDR5'],
  ['Ryzen 9 9950X workstation', 'wl', 4, 64, 4, 'High-core-count Zen 5 workstation reference for compilation, rendering and local AI.', 'Creator', 'DDR5'],
  ['MacBook Air M2', 'm', 3, 8, 3, 'Fanless Apple Silicon notebook with an 8- or 10-core integrated GPU and unified memory.', 'Apple Silicon', 'Ultrabook'],
  ['MacBook Pro 14-inch M4 Pro', 'm', 4, 24, 4, 'Pro notebook with hardware ray tracing, media engines and 24 GB unified memory.', 'Apple Silicon', 'ProRes'],
  ['Mac Studio M4 Max', 'm', 4, 36, 5, 'Compact creator workstation with high-bandwidth unified memory and accelerated media engines.', 'Apple Silicon', 'Workstation'],
  ['Framework Laptop 16 (Ryzen AI)', 'wl', 4, 32, 3, 'Upgradeable modular laptop reference with Ryzen AI graphics and replaceable memory/storage.', 'Laptop', 'DDR5'],
  ['Framework Laptop 13 (Ryzen AI 300)', 'wl', 4, 16, 2, 'Modular laptop with Radeon integrated graphics and replaceable DDR5.', 'Laptop', 'DDR5'],
  ['Surface Laptop 7 (Snapdragon X Elite)', 'w', 3, 16, 2, 'Arm64 Windows laptop with Adreno graphics and LPDDR5X.', 'Arm64', 'Laptop'],
  ['MacBook Pro 13-inch (Mid 2012)', 'm', 1, 4, 1, 'Intel Core i5, Intel HD 4000 and DDR3. The non-Retina model uses a SATA drive.', 'Intel Mac', 'DDR3'],
  ['Mac mini (Late 2012)', 'm', 1, 4, 1, 'Ivy Bridge Mac mini with Intel HD 4000 and socketed DDR3.', 'Intel Mac', 'Mini PC'],
  ['MacBook Air 13-inch (2017)', 'm', 1, 8, 1, 'Broadwell Core i5 with Intel HD 6000 and 8 GB LPDDR3.', 'Intel Mac', 'Ultrabook'],
  ['Mac mini (2018)', 'm', 2, 8, 1, 'Coffee Lake Intel Mac mini with UHD 630 and DDR4.', 'Intel Mac', 'Mini PC'],
  ['MacBook Air M1', 'm', 3, 8, 3, 'Fanless Apple Silicon notebook with 7- or 8-core integrated graphics.', 'Apple Silicon', 'Unified memory'],
  ['Mac mini M1', 'm', 3, 8, 3, 'Compact Apple Silicon desktop with an 8-core GPU.', 'Mini PC', 'Unified memory'],
  ['MacBook Pro 14-inch M1 Pro', 'm', 4, 16, 4, 'First-generation Pro silicon with dedicated media engines and 16 GB base memory.', 'Apple Silicon', 'ProRes'],
  ['MacBook Air 15-inch M2', 'm', 3, 8, 3, 'Fanless 15-inch model with a 10-core integrated GPU.', 'Apple Silicon', 'Ultrabook'],
  ['Mac Studio M2 Ultra', 'm', 4, 64, 5, 'Compact workstation with 60- or 76-core graphics and 64 GB base memory.', 'Apple Silicon', 'Workstation'],
  ['MacBook Pro 14-inch M3 Pro', 'm', 4, 18, 4, 'Pro laptop starting at 18 GB unified memory, with hardware ray tracing.', 'Apple Silicon', 'Laptop'],
  ['Mac mini M4', 'm', 3, 16, 3, 'Small desktop with 16 GB base unified memory and a 10-core GPU.', 'Mini PC', 'Unified memory'],
  ['MacBook Pro 16-inch M5 Max', 'm', 4, 36, 5, 'Large-screen pro laptop with high-bandwidth unified memory and media acceleration.', 'Apple Silicon', 'Laptop'],
  ['Mac Studio M5 Ultra', 'm', 4, 96, 5, 'Desktop workstation with 64- or 80-core graphics and at least 96 GB unified memory.', '2026', 'Workstation'],
  ['Mac mini M6', 'm', 4, 16, 3, 'M6 compact desktop with 12-core CPU and 12-core integrated graphics.', '2026', 'Mini PC'],
]
const games: Entry[] = [
  ['GTA: San Andreas (classic)', 'w', 0, 1, 1, 'Original PC release. Use its frame limiter for mission and physics behavior.', '720p', '30 FPS target'],
  ['Half-Life', 'wl', 0, 1, 0, 'GoldSrc campaign with low rendering requirements.', '720p', '60 FPS target'],
  ['Quake (original)', 'wl', 0, 1, 0, 'Use an original-compatible engine or a native source port.', '720p', '60 FPS target'],
  ['Doom II', 'wml', 0, 1, 0, 'Classic levels via a source port and your own WAD files.', 'Native resolution', '60 FPS target'],
  ['OpenTTD', 'wml', 0, 1, 0, 'Transport simulation with independently distributed replacement assets.', 'Native resolution', '2D'],
  ['RollerCoaster Tycoon 2 via OpenRCT2', 'wml', 0, 2, 0, 'Use the original game data with the open-source engine.', 'Native resolution', '2D'],
  ['Heroes of Might and Magic III via VCMI', 'wml', 0, 2, 0, 'Open engine requires original game assets.', 'Native resolution', '2D'],
  ['Baldur’s Gate: Enhanced Edition', 'wml', 0, 2, 1, 'Classic isometric RPG with modest graphics demands.', '720p', '30 FPS target'],
  ['FTL: Faster Than Light', 'wml', 0, 2, 0, 'A lightweight 2D tactical game for integrated graphics.', 'Native resolution', '2D'],
  ['Into the Breach', 'wml', 0, 2, 1, 'Turn-based tactics suits older integrated graphics.', '720p', '2D'],
  ['Papers, Please', 'wml', 0, 2, 0, 'Low-resolution pixel art and a small install footprint.', 'Native resolution', '2D'],
  ['Undertale', 'wml', 0, 2, 0, 'Lightweight pixel-art RPG.', 'Native resolution', '2D'],
  ['Stardew Valley', 'wml', 0, 2, 1, 'Base game runs on modest hardware. Large mod lists raise memory use.', '720p', '60 FPS target'],
  ['Terraria', 'wml', 0, 4, 1, 'Reduce lighting complexity if caves or large effects cause slowdowns.', '720p', '60 FPS target'],
  ['Portal', 'wl', 0, 2, 1, 'Source engine puzzle game. Lower antialiasing on older GPUs.', '720p low', '30 FPS target'],
  ['Half-Life 2', 'wl', 0, 2, 1, 'Start with low shadows and disable antialiasing for older integrated graphics.', '720p low', '30 FPS target'],
  ['Left 4 Dead 2', 'wl', 1, 4, 1, 'Lower shader detail for integrated graphics and busy fights.', '720p low', '30 FPS target'],
  ['Team Fortress 2', 'wl', 1, 4, 1, 'Community maps and crowded servers can raise CPU demands.', '720p low', '30 FPS target'],
  ['Hollow Knight', 'wml', 1, 4, 2, 'Lower resolution first on older notebooks.', '720p low', '60 FPS target'],
  ['Celeste', 'wml', 0, 2, 1, 'Lightweight platformer with timing-sensitive controls.', '720p', '60 FPS target'],
  ['Shovel Knight: Treasure Trove', 'wml', 0, 2, 1, 'Retro platforming with a light rendering load.', '720p', '60 FPS target'],
  ['Dead Cells', 'wml', 1, 4, 1, 'Start at a lower resolution if effects cause dips.', '720p', '60 FPS target'],
  ['Slay the Spire', 'wml', 0, 4, 1, 'Turn-based deckbuilding with modest rendering demands.', '720p', '2D'],
  ['Factorio', 'wml', 1, 8, 1, 'Lower sprite quality. Large factories depend heavily on CPU simulation speed.', '1080p low', '60 UPS target'],
  ['RimWorld', 'wml', 1, 4, 1, 'Start with a small map and minimal mods on older CPUs.', '1080p', 'CPU-sensitive'],
  ['Minecraft: Java Edition', 'wml', 1, 8, 1, 'Use short render distance and vanilla lighting. Shaders need much more GPU power.', '720p low', '30 FPS target'],
  ['Valorant', 'w', 1, 4, 1, 'Low settings for integrated GPUs. Windows 11 requires the relevant Vanguard security settings.', '720p low', '30 FPS target'],
  ['Rocket League', 'w', 2, 8, 2, 'Use performance presets on older graphics chips.', '1080p performance', '60 FPS target'],
  ['Dota 2', 'wml', 2, 8, 2, 'Lower effects and shadows to improve pacing during team fights.', '900p low', '60 FPS target'],
  ['Euro Truck Simulator 2', 'wml', 2, 8, 2, 'Lower mirror quality and scaling first. Cities are heavier than highways.', '900p low', '30 FPS target'],
  ['Portal 2', 'wl', 1, 4, 1, 'Use low shaders and antialiasing on older graphics hardware.', '720p low', '30 FPS target'],
  ['The Sims 4', 'wm', 1, 8, 1, 'Laptop mode can reduce load. Large households and expansion collections need more memory.', '720p laptop mode', '30 FPS target'],
  ['Civilization VI', 'wml', 2, 8, 2, 'Small maps shorten late-game turns on older CPUs.', '1080p low', '30 FPS target'],
  ['Cities: Skylines', 'wml', 2, 8, 2, 'Keep the mod and asset list short. Large cities depend on CPU speed.', '900p low', '30 FPS target'],
  ['Subnautica', 'wm', 2, 8, 2, 'Lower water, shadows and detail distance on entry-level GPUs.', '900p low', '30 FPS target'],
  ['Hades', 'wm', 2, 8, 2, 'Use 1080p for smooth combat on modest discrete hardware.', '1080p', '60 FPS target'],
  ['Baldur’s Gate 3', 'wm', 3, 16, 3, 'Use upscaling and lower crowd density. Later city areas can be CPU-bound.', '1080p medium', '30 FPS target', 'SSD'],
  ['Cyberpunk 2077', 'wm', 3, 16, 3, 'Start without ray tracing. Use supported upscaling and keep the game on an SSD.', '1080p low', '30 FPS target', 'SSD'],
  ['Cyberpunk 2077 · Path tracing', 'w', 4, 32, 6, 'RTX high-end preset. Use DLSS and tune resolution before enabling frame generation.', '1440p DLSS', '60 FPS target', 'RTX'],
  ['Forza Horizon 5', 'w', 3, 16, 3, 'The benchmark tool can help balance shadows, textures and reflections.', '1080p high', '60 FPS target'],
  ['Doom Eternal', 'w', 2, 8, 3, 'Keep texture pool within VRAM and disable ray tracing on lower tiers.', '1080p medium', '60 FPS target'],
  ['Elden Ring', 'w', 3, 16, 3, 'Disable ray tracing and reduce grass and shadows on mainstream GPUs.', '1080p medium', '60 FPS target'],
  ['Red Dead Redemption 2', 'w', 3, 16, 3, 'Lower volumetrics before textures when VRAM allows.', '1080p balanced', '60 FPS target'],
  ['Control · Ray tracing', 'w', 3, 16, 4, 'Use a midrange or better RTX GPU. Start with medium ray tracing and DLSS.', '1080p DLSS', '60 FPS target', 'RTX'],
  ['Alan Wake 2', 'w', 4, 16, 4, 'Use supported upscaling. Keep path tracing disabled at this tier.', '1080p low', '30 FPS target', 'SSD'],
  ['Counter-Strike 2', 'wl', 2, 8, 2, 'Use low effects and shadows. Smoke and busy maps can cause dips.', '720p low', '60 FPS target'],
  ['No Man’s Sky', 'wm', 3, 16, 3, 'Use balanced settings and lower planet detail if traversals stutter.', '1080p balanced', '60 FPS target'],
  ['Resident Evil Village', 'wm', 3, 16, 3, 'Start with ray tracing disabled and choose textures based on available graphics memory.', '1080p medium', '60 FPS target'],
  ['Shadow of the Tomb Raider', 'wml', 3, 8, 3, 'Use the built-in benchmark and disable ray-traced shadows on older hardware.', '1080p medium', '60 FPS target'],
  ['American Truck Simulator', 'wml', 2, 8, 2, 'Lower mirror distance and resolution scaling on integrated graphics.', '900p low', '30 FPS target'],
  ['BioShock Remastered', 'w', 2, 8, 2, 'Older single-player shooter; use the original release or modest settings on integrated graphics.', '900p low', '30 FPS target'],
  ['BioShock Infinite', 'w', 2, 8, 2, 'Well-established 3D shooter for older discrete GPUs and stronger integrated graphics.', '900p low', '30 FPS target'],
  ['The Elder Scrolls V: Skyrim Special Edition', 'w', 2, 8, 2, 'Use lower shadows and a restrained mod list on entry-level systems.', '900p low', '30 FPS target'],
  ['The Elder Scrolls V: Skyrim classic', 'w', 1, 4, 1, 'The original 2011 release is considerably lighter than the Special Edition.', '720p low', '30 FPS target'],
  ['Fallout: New Vegas', 'w', 1, 4, 1, 'Older open-world RPG; community fixes and conservative draw distance help stability.', '720p', '30 FPS target'],
  ['Fallout 4', 'w', 3, 8, 2, 'Use low settings and shorter draw distance on older GPUs; settlements can be CPU-heavy.', '900p low', '30 FPS target'],
  ['Dark Souls: Prepare to Die Edition', 'w', 1, 4, 1, 'Older action RPG with low modern hardware requirements; use a compatible frame-rate fix carefully.', '720p', '30 FPS target'],
  ['Hades II', 'wml', 2, 8, 2, 'Stylized action roguelike with moderate integrated-graphics requirements.', '1080p low', '60 FPS target'],
  ['Hollow Knight: Silksong', 'wml', 1, 4, 1, '2D action platforming with a modest baseline but effects and resolution can vary by scene.', '720p', '60 FPS target'],
  ['Ori and the Blind Forest', 'wml', 1, 4, 1, 'Beautiful 2D platformer that scales down well on older graphics hardware.', '720p low', '60 FPS target'],
  ['Cuphead', 'wml', 0, 2, 1, 'Hand-animated 2D action with modest system requirements.', '720p', '60 FPS target'],
  ['Don’t Starve Together', 'wml', 1, 4, 1, 'Survival sandbox; large bases and multiplayer worlds can increase CPU and memory use.', '720p', '60 FPS target'],
  ['The Long Dark', 'wml', 2, 8, 2, 'Survival exploration game; lower shadows and draw distance on integrated graphics.', '900p low', '30 FPS target'],
  ['Slime Rancher', 'w', 2, 8, 2, 'Colorful first-person exploration with moderate GPU requirements and heavier late-game scenes.', '900p low', '30 FPS target'],
  ['Age of Empires II: Definitive Edition', 'w', 1, 4, 1, 'Classic real-time strategy remake; large late-game battles are CPU-sensitive.', '1080p low', '60 FPS target'],
  ['Age of Empires IV', 'w', 3, 16, 3, 'Modern strategy title with CPU-heavy large battles and a scalable graphics preset.', '1080p low', '30 FPS target'],
  ['Civilization V', 'wml', 1, 4, 1, 'Turn-based strategy for older systems; late-game turns depend on CPU and map size.', '1080p', 'CPU-sensitive'],
  ['XCOM 2', 'w', 2, 8, 2, 'Turn-based tactics with heavier load during battlefield effects and larger maps.', '900p low', '30 FPS target'],
  ['Warframe', 'w', 2, 8, 2, 'Free-to-play action game with scalable settings; crowded missions can be more demanding.', '900p low', '60 FPS target'],
  ['Overwatch 2', 'w', 2, 8, 2, 'Competitive shooter with a performance preset for older discrete and stronger integrated graphics.', '1080p low', '60 FPS target'],
  ['Paladins', 'w', 1, 4, 1, 'Lightweight hero shooter with modest settings for older PCs.', '720p low', '60 FPS target'],
  ['Trackmania', 'w', 2, 8, 2, 'Arcade racing game where resolution and environment detail control GPU load.', '1080p low', '60 FPS target'],
  ['Grand Theft Auto IV', 'w', 2, 4, 2, 'Older open-world game with a CPU-heavy engine; lower view distance before textures.', '720p low', '30 FPS target'],
  ['Grand Theft Auto V', 'w', 3, 8, 3, 'Open-world action game with scalable settings and a CPU-sensitive city simulation.', '1080p low', '30 FPS target'],
  ['Tomb Raider (2013)', 'w', 2, 8, 2, 'Story action game with a scalable renderer suitable for older discrete GPUs.', '900p low', '30 FPS target'],
  ['Sleeping Dogs: Definitive Edition', 'w', 2, 8, 2, 'Open-world action game; reduce shadows and ambient occlusion on older hardware.', '900p low', '30 FPS target'],
  ['Mirror’s Edge', 'w', 1, 4, 1, 'Older parkour action game with modest requirements and a straightforward renderer.', '720p', '30 FPS target'],
  ['Portal Stories: Mel', 'wl', 1, 4, 1, 'Community Source-engine campaign with modest graphics requirements.', '720p low', '30 FPS target'],
  ['PAYDAY 2', 'w', 2, 8, 2, 'Co-op heist game with scalable settings; large fights can stress the CPU.', '900p low', '30 FPS target'],
  ['Killing Floor 2', 'w', 2, 8, 2, 'Co-op shooter with many enemies and effects; lower effects first on older GPUs.', '900p low', '60 FPS target'],
  ['Deep Rock Galactic', 'w', 2, 8, 2, 'Co-op mining shooter with a scalable renderer and heavier cave effects.', '900p low', '60 FPS target'],
  ['Terraria · modded', 'wml', 1, 8, 1, 'Large mod packs and late-game effects raise memory and CPU requirements beyond the base game.', '720p', '60 FPS target'],
  ['Project Zomboid', 'wml', 2, 8, 1, 'Simulation-heavy survival game; large zombie populations are CPU-sensitive.', '1080p', 'CPU-sensitive'],
  ['Prison Architect', 'wml', 1, 4, 1, 'Management simulation that remains light until large prisons and complex systems grow.', '1080p', '60 FPS target'],
  ['Europa Universalis IV', 'wml', 1, 4, 1, 'Grand strategy with modest graphics needs but CPU-heavy late-game simulation.', '1080p', 'CPU-sensitive'],
  ['Crusader Kings III', 'wml', 2, 8, 1, 'Grand strategy title where large campaigns and late-game characters increase CPU load.', '1080p low', 'CPU-sensitive'],
  ['Football Manager 2024', 'wml', 1, 4, 0, 'Management simulation with integrated graphics needs and CPU-sensitive processing speed.', '1080p', 'CPU-sensitive'],
  ['The Sims 3', 'wm', 1, 4, 1, 'Older life simulation; expansion packs and large saves increase loading and simulation time.', '720p', '30 FPS target'],
  ['Roblox', 'w', 1, 4, 1, 'Experiences vary widely; simple worlds are light while large scripted experiences need more CPU and memory.', '720p', '30 FPS target'],
  ['Fall Guys', 'w', 2, 8, 2, 'Colorful online platformer with a scalable performance preset.', '1080p low', '60 FPS target'],
  ['Apex Legends', 'w', 3, 8, 3, 'Competitive battle royale; use low settings and monitor VRAM in busy fights.', '1080p low', '60 FPS target'],
  ['PUBG: Battlegrounds', 'w', 3, 8, 3, 'Competitive battle royale with CPU-heavy streaming and a large memory footprint.', '1080p low', '60 FPS target'],
  ['Fortnite · Performance Mode', 'w', 2, 8, 2, 'Performance Mode lowers rendering load; high player counts and view distance still affect CPU use.', '1080p performance', '60 FPS target'],
  ['Rainbow Six Siege', 'w', 2, 8, 2, 'Competitive tactical shooter with a mature scalable renderer.', '1080p low', '60 FPS target'],
  ['Guilty Gear -Strive-', 'w', 3, 8, 2, 'Stylized fighting game with moderate requirements and consistent match-focused scenes.', '1080p low', '60 FPS target'],
  ['Street Fighter 6', 'w', 3, 8, 3, 'Modern fighting game; World Tour exploration is heavier than standard matches.', '1080p low', '60 FPS target'],
  ['Mass Effect Legendary Edition', 'w', 2, 8, 2, 'Remastered RPG trilogy with scalable settings and moderate graphics requirements.', '900p low', '30 FPS target'],
  ['Dragon Age: Origins', 'w', 1, 4, 1, 'Classic party RPG that runs comfortably on older office and gaming systems.', '720p', '30 FPS target'],
  ['Dragon Age: Inquisition', 'w', 2, 8, 2, 'Large RPG with a scalable renderer; lower foliage and shadows on older GPUs.', '900p low', '30 FPS target'],
  ['Dark Souls II: Scholar of the First Sin', 'w', 2, 4, 1, 'Action RPG with modest requirements and consistent low settings support.', '720p', '30 FPS target'],
  ['Dark Souls III', 'w', 3, 8, 3, 'Modern action RPG with a scalable renderer and demanding effects in busy areas.', '900p low', '30 FPS target'],
  ['Sekiro: Shadows Die Twice', 'w', 3, 8, 3, 'Fast action game requiring a stable frame rate; reduce shadows and resolution first.', '900p low', '30 FPS target'],
  ['Monster Hunter: Rise', 'w', 2, 8, 2, 'Action hunting game with scalable settings and moderate integrated-graphics support.', '900p low', '30 FPS target'],
  ['Yakuza 0', 'w', 2, 8, 2, 'Story-driven action RPG with a moderate 3D workload and older hardware support.', '900p low', '30 FPS target'],
  ['Persona 4 Golden', 'w', 1, 4, 1, 'Lightweight RPG remaster suited to older laptops and integrated graphics.', '720p', '30 FPS target'],
  ['Persona 5 Royal', 'w', 2, 8, 1, 'Stylized RPG with a moderate graphics load and strong low-setting scaling.', '900p low', '30 FPS target'],
  ['Disco Elysium', 'wml', 1, 4, 1, 'Narrative RPG with painted environments and modest hardware requirements.', '1080p', '30 FPS target'],
  ['Divinity: Original Sin 2', 'wml', 2, 8, 2, 'Turn-based RPG with moderate graphics requirements and CPU-sensitive simulation.', '900p low', '30 FPS target'],
  ['Path of Exile', 'w', 2, 8, 2, 'Online action RPG; dense endgame effects can exceed the light baseline.', '900p low', '60 FPS target'],
  ['Grim Dawn', 'w', 2, 4, 1, 'Isometric action RPG for modest gaming PCs and older discrete GPUs.', '1080p', '60 FPS target'],
  ['Euro Truck Simulator 2 · large mods', 'wml', 2, 8, 2, 'Large map and graphics mods raise memory and GPU requirements beyond the base game.', '900p low', '30 FPS target'],
  ['SnowRunner', 'w', 3, 8, 3, 'Off-road simulation with demanding terrain rendering and scalable settings.', '900p low', '30 FPS target'],
  ['Assetto Corsa', 'w', 2, 8, 2, 'Racing simulator with modest base requirements; large grids and visual mods are heavier.', '1080p low', '60 FPS target'],
  ['Dirt Rally', 'w', 2, 8, 2, 'Rally racing title with a scalable renderer and performance-focused presets.', '1080p low', '60 FPS target'],
  ['Dirt Rally 2.0', 'w', 3, 8, 3, 'More demanding rally simulation; lower reflections and crowds on mainstream GPUs.', '900p low', '60 FPS target'],
  ['Burnout Paradise Remastered', 'w', 2, 8, 2, 'Open-world arcade racer with moderate requirements and fast-paced scenes.', '1080p low', '60 FPS target'],
  ['Need for Speed: Most Wanted (2012)', 'w', 2, 4, 2, 'Older arcade racer suited to entry-level discrete graphics.', '900p low', '30 FPS target'],
  ['Left 4 Dead', 'wl', 1, 4, 1, 'Classic co-op shooter with low requirements and strong older-PC support.', '720p', '60 FPS target'],
  ['Killing Floor', 'w', 1, 4, 1, 'Older co-op wave shooter with modest graphics requirements.', '720p', '60 FPS target'],
  ['Payday: The Heist', 'w', 1, 4, 1, 'Older co-op heist shooter suitable for low-end gaming systems.', '720p low', '30 FPS target'],
  ['Insurgency (2014)', 'w', 2, 4, 1, 'Tactical shooter based on Source technology with scalable low settings.', '720p low', '60 FPS target'],
  ['Arma 3', 'w', 3, 8, 2, 'Simulation-heavy military sandbox where CPU speed and mission complexity matter.', '900p low', '30 FPS target'],
  ['Rising Storm 2: Vietnam', 'w', 2, 8, 2, 'Large-scale tactical shooter with CPU-heavy multiplayer scenes.', '900p low', '30 FPS target'],
  ['Company of Heroes 2', 'w', 2, 4, 2, 'Real-time strategy with heavier effects during large battles.', '900p low', '30 FPS target'],
  ['Total War: Shogun 2', 'w', 2, 4, 2, 'Strategy title with CPU-heavy battles and moderate graphics requirements.', '900p low', '30 FPS target'],
  ['Total War: Warhammer III', 'w', 4, 16, 4, 'Large modern strategy title requiring strong CPU performance and substantial memory.', '1080p low', '30 FPS target'],
  ['Northgard', 'wml', 1, 4, 1, 'Accessible real-time strategy with modest graphics requirements.', '1080p', '60 FPS target'],
  ['They Are Billions', 'wml', 2, 8, 1, 'Large zombie hordes are CPU-heavy even though the graphics baseline is modest.', '1080p', '30 FPS target'],
]
const noGraphicCardGames: Entry[] = [
  ['Doom II · software renderer', 'wml', 0, 2, 0, 'Classic 2D shooter that can run through a compatible software-rendering source port.', 'Native resolution', '60 FPS target'],
  ['FTL: Faster Than Light · no GPU', 'wml', 0, 2, 0, 'Lightweight 2D tactics game for systems without a dedicated graphics card.', 'Native resolution', '2D'],
  ['Into the Breach · no GPU', 'wml', 0, 4, 0, 'Turn-based tactics with a small rendering load and no dedicated GPU requirement.', '720p', '2D'],
  ['OpenTTD · no GPU', 'wml', 0, 2, 0, 'Transport simulation that is suitable for CPU-only or basic integrated graphics systems.', 'Native resolution', '2D'],
  ['Stardew Valley · no GPU', 'wml', 0, 4, 0, 'Pixel-art farming simulation that works well without a dedicated graphics card.', '720p', '60 FPS target'],
  ['Papers, Please · no GPU', 'wml', 0, 2, 0, 'Low-resolution document-checking simulation with minimal graphics requirements.', 'Native resolution', '2D'],
  ['Baba Is You · no GPU', 'wml', 0, 2, 0, 'Grid-based puzzle game designed for modest CPU and graphics hardware.', 'Native resolution', '2D'],
  ['Slay the Spire · no GPU', 'wml', 0, 4, 0, 'Turn-based deckbuilding game that does not need a dedicated graphics processor.', '720p', '2D'],
  ['Vampire Survivors · no GPU', 'wml', 0, 4, 0, 'Lightweight 2D survival game; large effect counts can still increase CPU load.', '720p', '2D'],
  ['Cave Story+ · no GPU', 'wml', 0, 2, 0, 'Compact pixel-art action platformer with a very small graphics workload.', 'Native resolution', '2D'],
  ['World of Goo · no GPU', 'wml', 0, 2, 0, 'Physics-based puzzle game that is suitable for office-class hardware.', 'Native resolution', '2D'],
  ['The Binding of Isaac: Rebirth · no GPU', 'wml', 0, 4, 0, 'Top-down 2D roguelike for low-spec systems; effects-heavy rooms can raise CPU load.', '720p', '2D'],
  ['World of Warcraft Classic · no GPU', 'w', 1, 4, 1, 'Older MMO client with low settings; crowded areas and current patches can be more demanding.', '720p low', '30 FPS target'],
]
const apps: Entry[] = [
  ['Geany · code editing', 'wml', 0, 2, 0, 'Small editor for source files and straightforward build commands.', 'Lightweight'],
  ['Vim · terminal editing', 'wml', 0, 1, 0, 'Terminal editor suited to low-memory machines and remote sessions.', 'Terminal'],
  ['LibreOffice · documents', 'wml', 0, 2, 0, 'Local editing for documents and ordinary spreadsheets.', 'Offline'],
  ['Audacity · stereo editing', 'wml', 1, 4, 0, 'Cut and clean short stereo recordings. Real-time effects can increase CPU load.', 'Audio'],
  ['GIMP · photo editing', 'wml', 1, 4, 1, 'Small to moderate photos with a limited number of full-resolution layers.', '2D'],
  ['Krita · illustration', 'wml', 2, 8, 1, 'Use moderate canvases and fewer large layers on shared-memory GPUs.', '2D'],
  ['Inkscape · vector design', 'wml', 1, 4, 0, 'SVG illustration and layout. Many filters and large paths increase CPU load.', 'SVG'],
  ['VS Code · light projects', 'wml', 1, 4, 0, 'Limit extensions and language servers on lower-memory machines.', 'Code'],
  ['Figma · UI design', 'wml', 2, 8, 2, 'Use a current WebGL browser. Keep large libraries in separate files.', 'Browser'],
  ['KiCad · schematic and PCB', 'wml', 2, 8, 1, 'Small and medium boards. The 3D viewer requires compatible graphics drivers.', 'CAD'],
  ['FreeCAD · assemblies', 'wml', 2, 8, 1, 'Start with small part models and limited assembly complexity.', 'CAD'],
  ['OBS Studio · 720p capture', 'wml', 2, 8, 2, 'Use a supported hardware encoder when available.', '720p', '30 FPS target'],
  ['Microsoft Clipchamp · basic edits', 'w', 2, 8, 1, 'Small projects with common H.264 footage.', '1080p'],
  ['Shotcut · proxy editing', 'wml', 2, 8, 1, 'Use preview scaling and lightweight proxies for difficult footage.', '1080p', 'Proxies'],
  ['Kdenlive · proxy editing', 'wml', 2, 8, 1, 'Use proxies and lower preview resolution for long-GOP footage.', '1080p', 'Proxies'],
  ['Premiere Pro · 1080p workflow', 'wm', 3, 16, 3, 'Keep media and cache on an SSD. Proxies help with long-GOP source files.', '1080p'],
  ['Premiere Pro · 4K workflow', 'wm', 4, 32, 4, 'Use supported hardware decode and fast local storage for media and cache.', '4K', 'SSD'],
  ['DaVinci Resolve · color and edit', 'wml', 3, 16, 3, 'Use optimized media. Check codec and driver support for your OS and edition.', '1080p'],
  ['DaVinci Resolve · 4K finishing', 'wml', 4, 32, 5, 'GPU memory matters with grading, temporal effects and Fusion.', '4K', 'SSD'],
  ['Final Cut Pro · ProRes workflow', 'm', 3, 8, 3, 'Apple media engines accelerate supported codecs. Extra memory helps multicam work.', 'ProRes', 'Apple Silicon'],
  ['Blender · modeling and Eevee', 'wml', 3, 8, 3, 'Start with small scenes and simple materials. Verify the rendering API and driver.', '3D'],
  ['Blender · Cycles GPU rendering', 'wml', 3, 16, 4, 'Confirm OptiX, HIP, oneAPI or Metal support for the selected GPU.', '3D', 'GPU rendering'],
  ['Godot · 2D development', 'wml', 2, 8, 1, 'Use the Compatibility renderer on hardware with older graphics drivers.', '2D', 'OpenGL'],
  ['Godot · Forward+ development', 'wml', 3, 16, 3, 'Use modern drivers for Vulkan or supported rendering backends.', '3D'],
  ['Unreal Engine · editor', 'wml', 4, 32, 4, 'Use scalable preview presets. Lumen and Nanite need specific hardware and drivers.', '3D', 'SSD'],
  ['whisper.cpp · Tiny / Base', 'wml', 2, 4, 0, 'Transcribe short clips with CPU inference or platform-specific acceleration.', 'Local AI', 'CPU'],
  ['whisper.cpp · Small', 'wml', 3, 8, 0, 'Can use CPU inference. Real-time throughput depends on the processor and backend.', 'Local AI', 'CPU'],
  ['llama.cpp · 1B–3B Q4', 'wml', 2, 8, 0, 'Quantized models fit modest memory budgets with a short context window.', 'Local AI', 'CPU'],
  ['llama.cpp · 7B–8B Q4', 'wml', 3, 16, 0, 'Leave memory for the OS and context cache. GPU offload is optional.', 'Local AI', 'Quantized'],
  ['llama.cpp · 14B Q4', 'wml', 4, 32, 0, 'Use a modest context window. Memory bandwidth strongly affects throughput.', 'Local AI', 'Quantized'],
  ['MLX · 7B–8B quantized models', 'm', 3, 16, 3, 'Apple Silicon inference uses shared memory. Keep headroom for the OS.', 'Local AI', 'Apple Silicon'],
  ['MLX · 30B-class quantized models', 'm', 4, 48, 4, 'Keep model weights and context cache within available unified memory.', 'Local AI', 'Apple Silicon'],
  ['HandBrake · H.264 encode', 'wml', 2, 4, 0, 'CPU encoding is widely available. Hardware encode depends on platform support.', 'Transcoding'],
  ['Darktable · RAW processing', 'wml', 2, 8, 1, 'Use small batches and supported OpenCL drivers for acceleration.', 'Photography'],
  ['RawTherapee · RAW processing', 'wml', 2, 8, 0, 'Export one large image at a time on systems with limited RAM.', 'Photography'],
]
const groups: [Category, Entry[]][] = [['Similar Builds', builds], ['Games', games], ['No Graphic Card', noGraphicCardGames], ['Apps & AI', apps]]
const platformCodes: Record<string, Platform> = { w: 'win', m: 'mac', l: 'linux' }
export const catalogItems = groups.flatMap(([category, entries]) => entries.map(([name, os, cpu, ram, gpu, detail, ...tags]): Card => ({
  id: name, name, category, platforms: [...os].map(code => platformCodes[code]), cpu, ram, gpu, detail, tags, stores: category === 'Games' || category === 'No Graphic Card' ? storefronts(name) : undefined,
})))
const classicWindows = new Set(['GTA: San Andreas (classic)', 'Half-Life', 'Quake (original)', 'Doom II', 'OpenTTD'])
const macIntelOnly = new Set(['The Sims 4'])
const modernMacGames = new Set(['Cyberpunk 2077', 'No Man’s Sky', 'Resident Evil Village'])
const indexed = Object.fromEntries(Object.values(platformCodes).map(os => [os, catalogItems.filter(item => item.platforms.includes(os))]))

export function matchCatalog(specs: Specs): Card[] {
  const cpu = specs.cpu ? cpuIndex.get(specs.cpu)?.level : undefined
  const gpu = specs.gpu ? gpuIndex.get(specs.gpu)?.level : undefined
  const ram = specs.ram ? Number(specs.ram) : undefined
  const oldWindows = specs.os === 'win' && /Windows (XP|7|8)$/.test(specs.version ?? '')
  const intelMac = specs.os === 'mac' && specs.cpu?.startsWith('Intel')
  const apple = specs.cpu?.startsWith('Apple M')
  const arm = specs.cpu?.startsWith('Snapdragon')
  const noGraphics = specs.noGraphics || specs.gpu === noGraphicsOption
  const source = specs.os ? indexed[specs.os] ?? [] : catalogItems
  return source.filter(item => {
    if (noGraphics) return item.category === 'No Graphic Card'
    if (item.category === 'No Graphic Card') return false
    if (item.category === 'Similar Builds') {
      return (cpu === undefined || Math.abs(item.cpu - cpu) <= 1) &&
        (gpu === undefined || Math.abs(item.gpu - gpu) <= 1) &&
        (ram === undefined || item.ram >= ram / 2 && item.ram <= ram * 2) &&
        (!apple || item.tags.includes('Apple Silicon') || item.tags.includes('Unified memory')) &&
        (!intelMac || item.tags.includes('Intel Mac')) &&
        (!arm || item.tags.includes('Arm64'))
    }
    if (oldWindows && !classicWindows.has(item.name)) return false
    if (intelMac && (modernMacGames.has(item.name) || item.tags.includes('Apple Silicon'))) return false
    if (apple && macIntelOnly.has(item.name) && specs.version === 'macOS 27') return false
    if (arm && (item.category === 'Games' || item.tags.includes('GPU rendering'))) return false
    if (item.tags.includes('RTX') && specs.gpu && !specs.gpu.startsWith('GeForce RTX')) return false
    if (item.tags.includes('SSD') && specs.drive?.startsWith('HDD')) return false
    if (item.name === 'Cyberpunk 2077' && specs.os === 'mac' && ((ram !== undefined && ram < 16) || specs.version && !['macOS 26','macOS 27','macOS 14–15'].includes(specs.version))) return false
    return (cpu === undefined || cpu >= item.cpu) && (gpu === undefined || gpu >= item.gpu) && (ram === undefined || ram >= item.ram)
  }).sort((a, b) => {
    const distance = (item: Card) => Math.abs(item.cpu - (cpu ?? 2)) + Math.abs(item.gpu - (gpu ?? 2)) + Math.abs(Math.log2(item.ram / (ram ?? 8)))
    return distance(a) - distance(b)
  })
}

export function archetype(specs: Specs) {
  const gpu = specs.gpu ? gpuIndex.get(specs.gpu)?.level ?? 0 : undefined
  const cpu = specs.cpu ? cpuIndex.get(specs.cpu)?.level ?? 0 : undefined
  const ram = Number(specs.ram)
  const apple = specs.cpu?.startsWith('Apple M')
  const legacy = specs.era === eras[0] || cpu === 0
  const title = apple ? (cpu === 4 ? 'Apple Silicon Creative Pro' : 'Everyday Apple Silicon')
    : legacy && (gpu ?? 1) <= 1 ? (ram && ram <= 4 ? 'Ultra-Low-Spec Retro PC' : 'Legacy Everyday System')
    : gpu !== undefined && gpu >= 5 ? '1440p High-Refresh Gaming Rig'
    : gpu !== undefined && gpu >= 3 ? 'Mainstream 1080p Gaming System'
    : specs.form === 'Workstation' ? 'General-Purpose Workstation'
    : cpu !== undefined || ram ? 'Everyday Computing System' : 'Your hardware profile'
  const tier = apple ? 'Unified memory' : legacy ? 'Legacy' : (gpu ?? cpu ?? 0) >= 4 ? 'Performance' : 'Everyday'
  const insight = specs.drive?.startsWith('HDD') ? 'A compatible SSD can reduce boot and app-loading times.'
    : ram && ram <= 4 ? 'Memory is the likely limit for multitasking. Check upgrade support before adding RAM.'
    : apple ? 'CPU and GPU share memory. Leave headroom for large projects and local models.'
    : gpu !== undefined && gpu <= 1 ? 'Graphics are the likely limit for 3D work. Start with lower resolution and effects.'
    : !specs.gpu || !specs.ram || !specs.cpu ? 'Add any missing specs to narrow the matches.'
    : 'Cooling, drivers and graphics memory can affect the settings this system can sustain.'
  return { title, tier, insight }
}
