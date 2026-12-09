import { useEffect, useRef, useState, type FormEvent, type CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'framer-motion'
import { fields, options, type Field, type Specs } from './data/hardwareDatabase'
import type { Card } from './data/catalogItems'
import type { Request, Response } from './workers/aiParser.worker'
import './styles.css'

const fieldNames = Object.keys(fields) as Field[]
const examples = ['Old laptop with 4 GB DDR3 and Intel i5…', 'MacBook Pro M4 with 24 GB RAM…', 'Ryzen 7 9800X3D, RTX 5070, 32 GB DDR5…', 'Linux desktop with an RX 580 and 8 GB RAM…']
const offlineReady = import.meta.env.PROD && 'serviceWorker' in navigator
  ? navigator.serviceWorker.register(new URL('offline-worker.js', document.baseURI)).then(() => navigator.serviceWorker.ready).catch(() => undefined)
  : Promise.resolve()

const spring = { type: 'spring', stiffness: 270, damping: 29 } as const
type Result = Extract<Response, { id: number }>

function readLocation() {
  const params = new URLSearchParams(location.search)
  const overrides: Request['overrides'] = {}
  for (const field of fieldNames) {
    const value = params.get(field)
    if (value && options(field, {}).some(([key]) => key === value)) overrides[field] = value
  }
  return { overrides, browsing: params.get('browse') === '1' || Object.keys(overrides).length > 0 }
}

function Icon({ kind }: { kind: 'search' | 'close' | 'chevron' | 'plus' | 'system' | 'game' | 'app' }) {
  const paths = {
    search: <><circle cx="10.5" cy="10.5" r="5.75"/><path d="m15 15 4 4"/></>,
    close: <path d="m7 7 10 10M17 7 7 17"/>,
    chevron: <path d="m7 10 5 5 5-5"/>,
    plus: <path d="M12 6v12M6 12h12"/>,
    system: <><rect x="3.5" y="4.5" width="17" height="12" rx="2"/><path d="M8 20h8m-4-3.5V20"/></>,
    game: <><path d="M8 7h8c3 0 4 2 5 6l.5 3a2 2 0 0 1-3.3 1.8L15 15H9l-3.2 2.8A2 2 0 0 1 2.5 16l.5-3c1-4 2-6 5-6Z"/><path d="M7.5 10v4m-2-2h4m6.5 0h.01m2.5-2h.01"/></>,
    app: <><rect x="4" y="5" width="16" height="14" rx="3"/><path d="m8 10 2 2-2 2m5 0h3"/></>,
  }
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[kind]}</svg>
}

function ThemeIcon({ dark }: { dark: boolean }) {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {dark ? <><path d="M20.5 15.2A8.5 8.5 0 0 1 8.8 3.5 8.5 8.5 0 1 0 20.5 15.2Z"/></> : <><circle cx="12" cy="12" r="3.5"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></>}
  </svg>
}

function FilterDialog({ selection, specs, onClose, onSelect }: {
  selection: Field | 'more'; specs: Specs; onClose: () => void; onSelect: (field: Field, value?: string) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [anchor] = useState(() => document.activeElement?.getBoundingClientRect())
  const [field, setField] = useState(selection)
  const [search, setSearch] = useState('')
  useEffect(() => { dialog.current?.showModal() }, [])
  const choices = field === 'more' ? [] : options(field, specs).filter(([, label]) => label.toLowerCase().includes(search.trim().toLowerCase()))
  return <dialog ref={dialog} className="picker capsule-picker" style={anchor ? {
    '--anchor-x': `${anchor.left}px`, '--anchor-y': `${anchor.bottom + 6}px`,
  } as CSSProperties : undefined} onClose={onClose} onClick={event => {
    if (event.target === dialog.current) {
      const bounds = dialog.current.getBoundingClientRect()
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose()
    }
  }} aria-labelledby="picker-title">
    <div className="picker-header">
      <h2 id="picker-title">{field === 'more' ? 'Add a filter' : fields[field]}</h2>
      <button className="icon-button" aria-label="Close filters" onClick={onClose}><Icon kind="close"/></button>
    </div>
    {field !== 'more' && options(field, specs).length > 12 &&
      <input className="option-search" placeholder={`Find ${fields[field].toLowerCase()}`} aria-label={`Find ${fields[field].toLowerCase()}`} value={search} onChange={event => setSearch(event.target.value)}/>}
    <div className="picker-options capsule-options">
      {field === 'more' ? fieldNames.filter(item => !specs[item]).map(item =>
        <button key={item} onClick={() => setField(item)}>{fields[item]}<Icon kind="plus"/></button>)
        : <>
          <button aria-pressed={!specs[field]} onClick={() => onSelect(field)}>Any {fields[field].toLowerCase()}</button>
          {choices.map(([value, label]) => <button key={value} aria-pressed={specs[field] === value} onClick={() => onSelect(field, value)}>{label}{specs[field] === value && <span aria-hidden="true">✓</span>}</button>)}
          {!choices.length && <p className="empty">No matching options.</p>}
        </>}
    </div>
  </dialog>
}

function ResultCard({ card, index, onOpen }: { card: Card; index: number; onOpen: (card: Card) => void }) {
  const icon = card.category === 'Games' || card.category === 'No Graphic Card' ? 'game' : card.category === 'Similar Builds' ? 'system' : 'app'
  return <motion.article layout="position" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: .98 }}
    transition={{ layout: spring, y: { ...spring, delay: Math.min(index, 7) * .025 }, opacity: { duration: .17 } }} className="result-card" role="button" tabIndex={0} onClick={() => onOpen(card)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onOpen(card) } }} aria-label={`Open details for ${card.name}`}>
    <div className="card-kind"><span className={`tile-icon ${icon}`}><Icon kind={icon}/></span>{card.category === 'Similar Builds' ? 'Reference build' : card.category === 'Games' || card.category === 'No Graphic Card' ? 'Game' : 'App or workload'}</div>
    <h3>{card.name}</h3>
    <p>{card.detail}</p>
    <div className="tags">{card.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
  </motion.article>
}

function CardModal({ card, onClose }: { card: Card; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { dialog.current?.showModal(); return () => { if (dialog.current?.open) dialog.current.close() } }, [])
  return <dialog ref={dialog} className="card-modal" onClose={onClose} onClick={event => { if (event.target === dialog.current) onClose() }} aria-labelledby="card-modal-title">
    <div className="card-modal-header"><div className="card-kind"><span className="tile-icon game"><Icon kind="game"/></span>{card.category === 'No Graphic Card' ? 'No Graphic Card game' : 'Game'}</div><button className="icon-button" aria-label="Close game details" onClick={onClose}><Icon kind="close"/></button></div>
    <h2 id="card-modal-title">{card.name}</h2><p>{card.detail}</p><div className="tags">{card.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
    <p className="modal-platforms">Works across: {card.platforms.map(platform => platform === 'win' ? 'Windows' : platform === 'mac' ? 'macOS' : 'Linux').join(' · ')}</p>
    {card.stores?.length && <div className="store-links" aria-label="Available storefronts">{card.stores.map(store => <a key={store.name} className={`store-link store-${store.name.toLowerCase()}`} href={store.url} target="_blank" rel="noreferrer"><span className="store-logo" aria-hidden="true">{store.name === 'Epic' ? 'E' : store.name === 'GOG' ? 'G' : 'S'}</span><span>Open on {store.name}</span></a>)}</div>}
  </dialog>
}

function App() {
  const [initial] = useState(readLocation)
  const [query, setQuery] = useState('')
  const [overrides, setOverrides] = useState(initial.overrides)
  const [browsing, setBrowsing] = useState(initial.browsing)
  const [result, setResult] = useState<Result>()
  const [selection, setSelection] = useState<Field | 'more'>()
  const [addingFilters, setAddingFilters] = useState(false)
  const [selectedCard, setSelectedCard] = useState<Card>()
  const [status, setStatus] = useState('unavailable')
  const [placeholderText, setPlaceholderText] = useState('')
  const [limit, setLimit] = useState(18)
  const [offlineResolved, setOfflineResolved] = useState(false)
  const [engineError, setEngineError] = useState(false)
  const [darkTheme, setDarkTheme] = useState(() => localStorage.getItem('gemsearch-theme') === 'dark' || (!localStorage.getItem('gemsearch-theme') && matchMedia('(prefers-color-scheme: dark)').matches))
  const input = useRef<HTMLInputElement>(null)
  const worker = useRef<Worker>(null)
  const sequence = useRef(0)
  const active = browsing || Boolean(query.trim() && result && Object.keys(result.specs).length)
  const specs = result?.specs ?? {}
  const visibleFields = fieldNames.filter(field => specs[field])
  const cards = result?.cards.filter(card => card.category === 'Games' || card.category === 'No Graphic Card') ?? []

  useEffect(() => {
    document.documentElement.dataset.theme = darkTheme ? 'dark' : 'light'
    localStorage.setItem('gemsearch-theme', darkTheme ? 'dark' : 'light')
  }, [darkTheme])

  useEffect(() => {
    let cancelled = false
    void Promise.race([offlineReady, new Promise(resolve => window.setTimeout(resolve, 1800))]).then(() => {
      if (!cancelled) setOfflineResolved(true)
    })
    return () => { cancelled = true }
  }, [])
  useEffect(() => {
    const parser = new Worker(new URL('./workers/aiParser.worker.ts', import.meta.url), { type: 'module' })
    worker.current = parser
    parser.onmessage = ({ data }: MessageEvent<Response>) => {
      if ('status' in data) {
        setStatus(data.status)
        if (data.detail) console.info('GemSearch local AI:', data.detail)
      }
      else if (data.id === sequence.current) setResult(data)
    }
    parser.onerror = () => setEngineError(true)
    return () => parser.terminate()
  }, [])
  useEffect(() => {
    const request: Request = { id: ++sequence.current, query, overrides, semanticReady: offlineResolved, assets: new URL('models/', document.baseURI).href }
    worker.current?.postMessage(request)
  }, [query, overrides, offlineResolved])
  useEffect(() => {
    if (!result || result.id !== sequence.current) return
    const url = new URL(location.href)
    for (const field of fieldNames) {
      url.searchParams.delete(field)
      if ((browsing || query.trim()) && specs[field]) url.searchParams.set(field, specs[field]!)
    }
    if (browsing && !Object.keys(specs).length) url.searchParams.set('browse', '1')
    else url.searchParams.delete('browse')
    if (url.href !== location.href) history.replaceState(null, '', url)
  }, [result, browsing, query, specs])
  useEffect(() => {
    if (query || active) { setPlaceholderText(''); return }
    let cancelled = false
    let timeout = 0
    let example = 0
    let position = 0
    let deleting = false
    const tick = () => {
      if (cancelled) return
      const text = examples[example]
      if (!deleting) {
        position += 1
        setPlaceholderText(text.slice(0, position))
        if (position === text.length) { deleting = true; timeout = window.setTimeout(tick, 1500); return }
        timeout = window.setTimeout(tick, 48)
      } else {
        position -= 1
        setPlaceholderText(text.slice(0, position))
        if (position === 0) { deleting = false; example = (example + 1) % examples.length; timeout = window.setTimeout(tick, 320); return }
        timeout = window.setTimeout(tick, 25)
      }
    }
    tick()
    return () => { cancelled = true; window.clearTimeout(timeout) }
  }, [query, active])
  useEffect(() => {
    const sync = () => {
      const state = readLocation()
      setQuery('')
      setOverrides(state.overrides)
      setBrowsing(state.browsing)
    }
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  function changeQuery(value: string) {
    setQuery(value)
    setOverrides({})
    setLimit(18)
  }
  function clear() {
    changeQuery('')
    setBrowsing(false)
    setResult(undefined)
    input.current?.focus({ preventScroll: true })
  }
  function updateFilter(field: Field, value?: string) {
    const next: Request['overrides'] = { ...overrides, [field]: value ?? null }
    if (field === 'os') {
      const scoped: Specs = { ...specs, os: value }
      for (const dependent of ['cpu','gpu','version'] as const) {
        if (specs[dependent] && !options(dependent, { ...scoped, cpu: dependent === 'gpu' && value !== 'mac' ? undefined : scoped.cpu }).some(([key]) => key === specs[dependent])) next[dependent] = null
      }
    }
    if (field === 'cpu' && value?.startsWith('Apple M')) {
      next.os = 'mac'
      delete next.ddr
      delete next.gpu
    } else if (field === 'cpu' && specs.cpu?.startsWith('Apple M')) {
      next.ddr = null
      next.gpu = null
    }
    setOverrides(next)
    setBrowsing(true)
    setSelection(undefined)
    setAddingFilters(false)
    setLimit(18)
  }
  return <MotionConfig reducedMotion="user" transition={spring}><LayoutGroup>
    <main className={active ? 'workspace active' : 'workspace idle'}>
      <motion.div layout="position" className="search-area">
        <button className="theme-toggle" type="button" onClick={() => setDarkTheme(value => !value)} aria-label={darkTheme ? 'Switch to light mode' : 'Switch to dark mode'} title={darkTheme ? 'Light mode' : 'Dark mode'}><ThemeIcon dark={darkTheme}/></button>
        <motion.section layout layoutId="search-surface" aria-label="Hardware search" className="search-shell">
          <motion.form layout="position" role="search" className="search-row" onSubmit={(event: FormEvent) => event.preventDefault()}>
            <span className="search-icon"><Icon kind="search"/></span>
            <input ref={input} type="text" value={query} maxLength={320} onChange={event => changeQuery(event.target.value)}
              aria-label="Describe your hardware" placeholder={active ? 'Describe your hardware…' : placeholderText}
              autoComplete="off" spellCheck={false} />
            {(query || active) && <button type="button" className="icon-button clear" onClick={clear} aria-label="Clear search"><Icon kind="close"/></button>}
          </motion.form>
          <AnimatePresence initial={false}>
            {active && <motion.div layout="position" className="filters" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}>
              {visibleFields.map(field => <motion.button layout="position" key={field} className="pill" onClick={() => setSelection(field)} aria-haspopup="dialog" aria-label={`${fields[field]}: ${options(field, specs).find(([key]) => key === specs[field])?.[1] ?? specs[field]}`}>
                <span>{options(field, specs).find(([key]) => key === specs[field])?.[1] ?? specs[field]}</span><Icon kind="chevron"/>
              </motion.button>)}
              {addingFilters && fieldNames.filter(field => !specs[field]).map(field => <motion.button layout="position" initial={{ opacity: 0, scale: .8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .8 }} key={field} className="pill add-choice" onClick={() => setSelection(field)} aria-haspopup="dialog">{fields[field]}<Icon kind="plus"/></motion.button>)}
              {visibleFields.length < fieldNames.length && <motion.button layout="position" className="pill more" onClick={() => setAddingFilters(value => !value)} aria-label={addingFilters ? 'Hide filter choices' : 'Add a filter'}><Icon kind={addingFilters ? 'close' : 'plus'}/>{!visibleFields.length && !addingFilters && 'Add a filter'}</motion.button>}
            </motion.div>}
          </AnimatePresence>
        </motion.section>
        {!active && <motion.button layout="position" className="browse" onClick={() => setBrowsing(true)}>Browse all specs</motion.button>}
        {engineError && <p role="alert" className="empty">Search could not start. Reload the page to try again.</p>}
      </motion.div>
      <AnimatePresence initial={false}>
        {active && result && <motion.section className="results" layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} aria-label="Recommendations">
          <div className="result-controls">
            <span className="match-count" aria-live="polite">{cards.length} {cards.length === 1 ? 'match' : 'matches'}</span>
          </div>
          <motion.div className="grid" layout="position">
            <AnimatePresence mode="popLayout" initial={false}>
              {cards.slice(0, limit).map((card, index) => <motion.div key={card.id} layout="position" exit={{ opacity: 0 }}>
                <ResultCard card={card} index={index} onOpen={setSelectedCard}/>
              </motion.div>)}
            </AnimatePresence>
          </motion.div>
          {!cards.length && <p className="empty">No matches for these filters. Try clearing a spec.</p>}
          {cards.length > limit && <button className="browse show-more" onClick={() => setLimit(value => value + 18)}>Show more matches</button>}
        </motion.section>}
      </AnimatePresence>
      {selection && selection !== 'more' && <FilterDialog selection={selection} specs={specs} onClose={() => {
        setSelection(undefined)
        if (!query.trim() && !Object.keys(specs).length) { setAddingFilters(false); setBrowsing(false); setResult(undefined) }
      }} onSelect={updateFilter}/>
      }
      {selectedCard && <CardModal card={selectedCard} onClose={() => setSelectedCard(undefined)}/>} 
    </main>
  </LayoutGroup></MotionConfig>
}

createRoot(document.getElementById('root')!).render(<App/>)
