import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import {
  ArrowRight,
  ArrowUpDown,
  BarChart3,
  Bell,
  Bookmark,
  BookmarkCheck,
  BusFront,
  Check,
  ChevronRight,
  CircleHelp,
  Clock3,
  Compass,
  FileCheck2,
  Home,
  Info,
  Languages,
  LocateFixed,
  LockKeyhole,
  LogIn,
  MapPinned,
  Menu,
  Moon,
  Navigation,
  PanelLeft,
  Route as RouteIcon,
  Search,
  Settings2,
  ShieldAlert,
  Sparkles,
  Sun,
  UploadCloud,
  UserRound,
  WifiOff,
  X,
  type LucideIcon,
} from 'lucide-react'
import { demoBuses } from './data/demoBuses'
import { translations } from './data/translations'
import { TrackingCard, TrackingMap, JourneyRoutePreview } from './components/TrackingPanels'
import { useBusTracking, type BusTrackingState } from './hooks/useBusTracking'
import { useSwipeTabs } from './hooks/useSwipeTabs'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import { readStorage, writeStorage } from './lib/storage'
import type { DemoBus, Language, TabId, Theme } from './types'
import { mapPointFromGps, type MapPoint } from './services/tracking'

type AuthMode = 'login' | 'register' | 'recovery'

const tabs: Array<{ id: TabId; label: string; icon: LucideIcon }> = [
  { id: 'home', label: 'home', icon: Home },
  { id: 'search', label: 'search', icon: Search },
  { id: 'routes', label: 'routes', icon: RouteIcon },
  { id: 'saved', label: 'saved', icon: Bookmark },
  { id: 'profile', label: 'profile', icon: UserRound },
]

function tabForPath(pathname: string): TabId {
  const segment = pathname.replace(/^\//, '').split('/')[0]
  return tabs.some((tab) => tab.id === segment) ? segment as TabId : 'home'
}

const capabilityItems: Array<{ title: string; subtitle: string; icon: LucideIcon }> = [
  { title: 'Driver dashboard', subtitle: 'Role verification required', icon: BusFront },
  { title: 'Student bus pass', subtitle: 'Eligibility workflow unavailable', icon: FileCheck2 },
  { title: 'Crowd management', subtitle: 'Verified sensor data required', icon: BarChart3 },
  { title: 'Admin operations', subtitle: 'Protected role required', icon: ShieldAlert },
]

function App() {
  const [activeTab, setActiveTab] = useState<TabId>(() => tabForPath(window.location.pathname))
  const [query, setQuery] = useState('')
  const [selectedBusId, setSelectedBusId] = useState<string | null>(null)
  const [savedIds, setSavedIds] = useState<string[]>(() => readStorage('way-saved-buses', []))
  const [recentSearches, setRecentSearches] = useState<string[]>(() => readStorage('way-recent-searches', []))
  const [theme, setTheme] = useState<Theme>(() => readStorage('way-theme', 'light'))
  const [language, setLanguage] = useState<Language>(() => readStorage('way-language', 'en'))
  const [authMode, setAuthMode] = useState<AuthMode | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [pickupStop, setPickupStop] = useState<string | null>(null)
  const mainRef = useRef<HTMLElement>(null)

  const t = useCallback((key: string) => translations[language][key] ?? translations.en[key] ?? key, [language])
  const goToTab = useCallback((tab: TabId) => {
    setActiveTab(tab)
    const path = tab === 'home' ? '/' : `/${tab}`
    if (window.location.pathname !== path) window.history.pushState({}, '', path)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  useSwipeTabs(mainRef, activeTab, goToTab)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    writeStorage('way-theme', theme)
  }, [theme])

  useEffect(() => {
    const syncTabFromUrl = () => setActiveTab(tabForPath(window.location.pathname))
    window.addEventListener('popstate', syncTabFromUrl)
    return () => window.removeEventListener('popstate', syncTabFromUrl)
  }, [])

  useEffect(() => writeStorage('way-language', language), [language])
  useEffect(() => writeStorage('way-saved-buses', savedIds), [savedIds])
  useEffect(() => writeStorage('way-recent-searches', recentSearches), [recentSearches])

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setIsAuthenticated(Boolean(data.session)))
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setIsAuthenticated(Boolean(session)))
    return () => data.subscription.unsubscribe()
  }, [])

  const filteredBuses = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return demoBuses
    return demoBuses.filter((bus) => `${bus.number} ${bus.name} ${bus.route} ${bus.stops.join(' ')}`.toLowerCase().includes(normalized))
  }, [query])

  const selectedBus = demoBuses.find((bus) => bus.id === selectedBusId) ?? null
  const tracking = useBusTracking(selectedBus, pickupStop, activeTab === 'home' || activeTab === 'search')

  const rememberSearch = (value: string) => {
    const next = value.trim()
    if (!next) return
    setRecentSearches((current) => [next, ...current.filter((item) => item.toLowerCase() !== next.toLowerCase())].slice(0, 4))
  }

  const submitSearch = (event?: FormEvent) => {
    event?.preventDefault()
    rememberSearch(query)
    goToTab('search')
  }

  const toggleSaved = (busId: string) => {
    setSavedIds((current) => current.includes(busId) ? current.filter((id) => id !== busId) : [...current, busId])
  }

  const selectBus = (bus: DemoBus) => {
    setSelectedBusId(bus.id)
    setPickupStop((current) => current && bus.stops.includes(current) ? current : bus.stops[0] ?? null)
    rememberSearch(bus.name)
  }

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut()
    setIsAuthenticated(false)
  }

  return (
    <div className="app-shell">
      <aside className="desktop-sidebar" aria-label="Primary navigation">
        <div className="brand-lockup">
          <BrandMark />
          <span className="brand-caption">MYSORE / CITY MOBILITY</span>
        </div>
        <div className="sidebar-rule" />
        <p className="nav-eyebrow">Navigate</p>
        <nav className="sidebar-nav">
          {tabs.map((tab) => <NavButton key={tab.id} tab={tab} activeTab={activeTab} onChange={goToTab} label={t(tab.label)} />)}
        </nav>
        <div className="sidebar-spacer" />
        <div className="demo-stamp sidebar-stamp"><span className="stamp-dot" /> {t('demo')}</div>
        <div className="sidebar-note">
          <Info size={15} />
          <span>Explore static demo context. Live operations appear only when verified.</span>
        </div>
        <button className="sidebar-profile" onClick={() => goToTab('profile')}>
          <span className="avatar avatar-small">R</span>
          <span><strong>{isAuthenticated ? 'Signed in' : 'Guest rider'}</strong><small>{isAuthenticated ? 'Supabase session' : 'Local preferences'}</small></span>
          <ChevronRight size={16} />
        </button>
      </aside>

      <header className="mobile-header">
        <BrandMark />
        <div className="mobile-header-actions">
          <button className="icon-button" aria-label="Open notifications" onClick={() => setNotificationsOpen((open) => !open)}><Bell size={19} /></button>
          <button className="icon-button" aria-label="Open profile" onClick={() => goToTab('profile')}><UserRound size={19} /></button>
        </div>
      </header>

      <main className="app-main" ref={mainRef}>
        <div className="topbar">
          <div className="breadcrumbs"><span>WAY</span><span className="breadcrumb-slash">/</span><span>{t(activeTab)}</span></div>
          <div className="topbar-actions">
            <label className="language-control" title={t('language')}>
              <Languages size={15} />
              <select value={language} onChange={(event) => setLanguage(event.target.value as Language)} aria-label={t('language')}>
                <option value="en">EN</option><option value="kn">ಕನ್ನಡ</option><option value="hi">हिन्दी</option>
              </select>
            </label>
            <button className="icon-button desktop-only" aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'} onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <button className="icon-button desktop-only" aria-label="Open notifications" onClick={() => setNotificationsOpen((open) => !open)}><Bell size={18} /></button>
            <button className="profile-chip" onClick={() => isAuthenticated ? goToTab('profile') : setAuthMode('login')}>
              <span className="avatar avatar-small">{isAuthenticated ? 'R' : <UserRound size={14} />}</span>
              <span className="desktop-only">{isAuthenticated ? 'Rider account' : 'Sign in'}</span>
            </button>
          </div>
        </div>

        {notificationsOpen && <NotificationPopover onClose={() => setNotificationsOpen(false)} t={t} />}

        <div className="tab-viewport">
          {activeTab === 'home' && <HomeView t={t} query={query} setQuery={setQuery} submitSearch={submitSearch} selectedBus={selectedBus} selectBus={selectBus} savedIds={savedIds} toggleSaved={toggleSaved} goToTab={goToTab} recentSearches={recentSearches} tracking={tracking} pickupStop={pickupStop} onPickupChange={setPickupStop} />}
          {activeTab === 'search' && <SearchView t={t} query={query} setQuery={setQuery} filteredBuses={filteredBuses} selectedBusId={selectedBusId} selectBus={selectBus} savedIds={savedIds} toggleSaved={toggleSaved} rememberSearch={rememberSearch} recentSearches={recentSearches} tracking={tracking} pickupStop={pickupStop} onPickupChange={setPickupStop} />}
          {activeTab === 'routes' && <RoutesView t={t} selectBus={selectBus} savedIds={savedIds} toggleSaved={toggleSaved} />}
          {activeTab === 'saved' && <SavedView t={t} savedIds={savedIds} goToTab={goToTab} selectBus={selectBus} toggleSaved={toggleSaved} />}
          {activeTab === 'profile' && <ProfileView t={t} theme={theme} setTheme={setTheme} language={language} setLanguage={setLanguage} isAuthenticated={isAuthenticated} setAuthMode={setAuthMode} handleLogout={handleLogout} savedCount={savedIds.length} goToTab={goToTab} />}
        </div>
      </main>

      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {tabs.map((tab) => <NavButton key={tab.id} tab={tab} activeTab={activeTab} onChange={goToTab} label={t(tab.label)} mobile />)}
      </nav>

      {authMode && <AuthModal mode={authMode} setMode={setAuthMode} onClose={() => setAuthMode(null)} onAuthenticated={() => { setIsAuthenticated(true); setAuthMode(null) }} t={t} />}
    </div>
  )
}

function BrandMark() {
  return <div className="brand-mark" aria-label="WAY home"><span className="brand-route" aria-hidden="true"><i /><i /></span><span>WAY</span></div>
}

function NavButton({ tab, activeTab, onChange, label, mobile = false }: { tab: typeof tabs[number]; activeTab: TabId; onChange: (id: TabId) => void; label: string; mobile?: boolean }) {
  const Icon = tab.icon
  return <button className={`nav-button ${mobile ? 'mobile-nav-button' : ''} ${activeTab === tab.id ? 'active' : ''}`} onClick={() => onChange(tab.id)} aria-current={activeTab === tab.id ? 'page' : undefined}><Icon size={mobile ? 19 : 18} /><span>{label}</span>{!mobile && activeTab === tab.id && <span className="nav-active-dot" />}</button>
}

function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="page-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="heading-description">{description}</p></div>{action}</div>
}

function HomeView({ t, query, setQuery, submitSearch, selectedBus, selectBus, savedIds, toggleSaved, goToTab, recentSearches, tracking, pickupStop, onPickupChange }: ViewProps & { query: string; setQuery: (value: string) => void; submitSearch: (event?: FormEvent) => void; selectedBus: DemoBus | null; selectBus: (bus: DemoBus) => void; savedIds: string[]; toggleSaved: (id: string) => void; goToTab: (id: TabId) => void; recentSearches: string[]; tracking: BusTrackingState; pickupStop: string | null; onPickupChange: (stop: string) => void }) {
  const [zoom, setZoom] = useState(1)
  const [userLocation, setUserLocation] = useState<MapPoint | null>(null)
  const [locationMessage, setLocationMessage] = useState('')
  const requestLocation = () => {
    if (!navigator.geolocation) { setLocationMessage('Location is not available in this browser.'); return }
    setLocationMessage('Requesting location permission…')
    navigator.geolocation.getCurrentPosition(({ coords }) => { setUserLocation(mapPointFromGps(coords.latitude, coords.longitude)); setLocationMessage('Your location is shown on this device only.') }, () => setLocationMessage('Location permission was denied. Manual pickup selection remains available.'))
  }
  return <div className="tab-panel">
    <PageHeading eyebrow="WAY / HOME" title={t('findWay')} description={t('explore')} action={<button className="outline-button" onClick={() => goToTab('routes')}><RouteIcon size={16} /> {t('routeSearch')} <ArrowRight size={15} /></button>} />
    <form className="command-search" onSubmit={submitSearch}>
      <Search size={19} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('searchPlaceholder')} aria-label={t('searchPlaceholder')} /><button type="submit">Search <ArrowRight size={15} /></button>
    </form>

    <section className="map-layout" aria-label="Interactive bus tracking map">
      <div className="map-card" data-ignore-swipe>
        <div className="card-topline"><div><p className="eyebrow">CITY VIEW / MYSORE</p><h2>{selectedBus ? 'Focused bus route' : 'Explore the movement layer'}</h2></div><div className="map-status"><span className="status-live-dot" /> {tracking.snapshot?.status ?? 'GPS UNAVAILABLE'}</div></div>
        <TrackingMap selectedBus={selectedBus} snapshot={tracking.snapshot} onSelectBus={selectBus} zoom={zoom} onZoom={(delta) => setZoom((current) => Math.min(1.45, Math.max(.82, current + delta)))} onRecenter={() => setZoom(1)} userLocation={userLocation} onRequestLocation={requestLocation} onSelectPickup={onPickupChange} />
        {locationMessage && <p className="location-note"><LocateFixed size={14} /> {locationMessage}</p>}
      </div>
      <TrackingCard bus={selectedBus} snapshot={tracking.snapshot} connection={tracking.connection} error={tracking.error} pickupStop={pickupStop} onPickupChange={onPickupChange} />
    </section>

    <div className="three-column-grid">
      <section className="content-card"><CardHeader eyebrow="DISCOVER" title={t('nearby')} icon={<Navigation size={16} />} /><div className="stop-list">{['Mysore Railway Station', 'City Bus Stand', 'Mysore Palace'].map((stop, index) => <div className="stop-row" key={stop}><span className="stop-number">0{index + 1}</span><span><strong>{stop}</strong><small>Demo stop context</small></span><ChevronRight size={16} /></div>)}</div><button className="text-button" onClick={() => goToTab('search')}>Explore all stops <ArrowRight size={14} /></button></section>
      <section className="content-card"><CardHeader eyebrow="YOUR ACTIVITY" title={t('recent')} icon={<Clock3 size={16} />} />{recentSearches.length ? <div className="recent-list">{recentSearches.map((item) => <button className="recent-item" key={item} onClick={() => { setQuery(item); goToTab('search') }}><Clock3 size={14} />{item}<ArrowRight size={14} /></button>)}</div> : <EmptyState icon={<Clock3 size={22} />} title="No recent searches" body="Searches you make on this device will appear here." compact />}</section>
      <section className="content-card"><CardHeader eyebrow="SERVICE DESK" title={t('notifications')} icon={<Bell size={16} />} /><EmptyState icon={<Bell size={22} />} title="No service alerts" body="Verified notifications will appear here when connected." compact /><button className="text-button" onClick={() => goToTab('profile')}>Notification settings <ArrowRight size={14} /></button></section>
    </div>
  </div>
}

type ViewProps = { t: (key: string) => string }

function SearchView({ t, query, setQuery, filteredBuses, selectedBusId, selectBus, savedIds, toggleSaved, rememberSearch, recentSearches, tracking, pickupStop, onPickupChange }: ViewProps & { query: string; setQuery: (value: string) => void; filteredBuses: DemoBus[]; selectedBusId: string | null; selectBus: (bus: DemoBus) => void; savedIds: string[]; toggleSaved: (id: string) => void; rememberSearch: (value: string) => void; recentSearches: string[]; tracking: BusTrackingState; pickupStop: string | null; onPickupChange: (stop: string) => void }) {
  const selectedBus = demoBuses.find((bus) => bus.id === selectedBusId) ?? null
  return <div className="tab-panel"><PageHeading eyebrow="WAY / SEARCH" title="Search the demo network" description="Search by bus name, route context, stop, origin, or destination. Select a result to open its tracking layer." />
    <div className="search-workspace"><form className="large-search" onSubmit={(event) => { event.preventDefault(); rememberSearch(query) }}><Search size={20} /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('searchPlaceholder')} aria-label={t('searchPlaceholder')} />{query && <button type="button" className="clear-button" onClick={() => setQuery('')} aria-label={t('clear')}><X size={17} /></button>}<button type="submit" className="search-submit">Search</button></form>
      <div className="search-meta"><span>{query ? `${filteredBuses.length} demo result${filteredBuses.length === 1 ? '' : 's'}` : '10 isolated demo entries'}</span><span className="demo-stamp"><span className="stamp-dot" /> {t('demo')}</span></div>
    </div>
    {query && !filteredBuses.length ? <EmptyState icon={<Search size={24} />} title={t('noResults')} body="Try a bus name, stop, or one of the Mysore destinations in the demo dataset." /> : <div className="bus-results">{filteredBuses.map((bus) => <BusListCard key={bus.id} bus={bus} t={t} selected={selectedBusId === bus.id} isSaved={savedIds.includes(bus.id)} onSelect={selectBus} onToggleSave={toggleSaved} />)}</div>}
    {selectedBus && <div className="search-tracking-dock"><TrackingCard bus={selectedBus} snapshot={tracking.snapshot} connection={tracking.connection} error={tracking.error} pickupStop={pickupStop} onPickupChange={onPickupChange} /></div>}
    {!query && recentSearches.length > 0 && <section className="suggestion-strip"><p className="eyebrow">RECENT</p>{recentSearches.map((item) => <button key={item} onClick={() => setQuery(item)}>{item}<ArrowRight size={14} /></button>)}</section>}
  </div>
}

function RoutesView({ t, selectBus, savedIds, toggleSaved }: ViewProps & { selectBus: (bus: DemoBus) => void; savedIds: string[]; toggleSaved: (id: string) => void }) {
  const [origin, setOrigin] = useState('Mysore Railway Station')
  const [destination, setDestination] = useState('Chamundi Hill')
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const swap = () => { setOrigin(destination); setDestination(origin); setError(''); setSubmitted(false) }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!origin.trim() || !destination.trim()) { setError('Both origin and destination are required.'); return }
    if (origin.trim().toLowerCase() === destination.trim().toLowerCase()) { setError('Choose two different places to explore a route.'); return }
    setError(''); setSubmitted(true)
  }
  const matches = submitted ? demoBuses.filter((bus) => { const text = `${bus.route} ${bus.stops.join(' ')}`.toLowerCase(); return text.includes(origin.toLowerCase()) && text.includes(destination.toLowerCase()) }) : []
  return <div className="tab-panel"><PageHeading eyebrow="WAY / ROUTES" title="Plan a clearer journey" description="Swap your origin and destination instantly. Only demo contexts are shown until verified route data is connected." />
    <form className="route-card" onSubmit={submit}><div className="route-field"><span className="field-label">{t('from')}</span><div className="input-with-icon"><Navigation size={17} /><input value={origin} onChange={(event) => { setOrigin(event.target.value); setSubmitted(false) }} placeholder="Mysore Railway Station" /></div></div><button type="button" className="swap-button" onClick={swap} aria-label={`${t('swap')} origin and destination`}><ArrowUpDown size={19} /><span>{t('swap')}</span></button><div className="route-field"><span className="field-label">{t('to')}</span><div className="input-with-icon"><MapPinned size={17} /><input value={destination} onChange={(event) => { setDestination(event.target.value); setSubmitted(false) }} placeholder="Chamundi Hill" /></div></div><button type="submit" className="primary-button route-submit"><Search size={17} />{t('searchRoutes')}</button>{error && <p className="form-error" role="alert">{error}</p>}</form>
    {submitted && <section className="route-results"><div className="section-heading"><div><p className="eyebrow">RESULTS / DEMO CONTEXT</p><h2>{origin} <span>→</span> {destination}</h2></div><span className="verified-badge"><span className="status-live-dot" /> {matches.length ? 'Demo match' : 'No verified route'}</span></div>{matches.length ? <><JourneyRoutePreview bus={matches[0]} origin={origin} destination={destination} />{matches.map((bus) => <BusListCard key={bus.id} bus={bus} t={t} selected={false} isSaved={savedIds.includes(bus.id)} onSelect={selectBus} onToggleSave={toggleSaved} />)}<p className="disclaimer"><Info size={15} /> These are static demo contexts. No real-world schedule, transfer timing, traffic condition, or arrival prediction is being claimed.</p></> : <EmptyState icon={<RouteIcon size={24} />} title="No connected route result" body="This workspace has no verified operational route feed. Try another pair or explore the 10 isolated demo buses." />}</section>}
    {!submitted && <div className="route-examples"><p className="eyebrow">TRY AN EXAMPLE</p><div><button onClick={() => { setOrigin('Mysore Railway Station'); setDestination('Chamundi Hill') }}>Mysore Railway Station <ArrowRight size={14} /> Chamundi Hill</button><button onClick={() => { setOrigin('City Bus Stand'); setDestination('Mysore Zoo') }}>City Bus Stand <ArrowRight size={14} /> Mysore Zoo</button></div></div>}
  </div>
}

function SavedView({ t, savedIds, goToTab, selectBus, toggleSaved }: ViewProps & { savedIds: string[]; goToTab: (id: TabId) => void; selectBus: (bus: DemoBus) => void; toggleSaved: (id: string) => void }) {
  const savedBuses = demoBuses.filter((bus) => savedIds.includes(bus.id))
  return <div className="tab-panel"><PageHeading eyebrow="WAY / SAVED" title="Your saved ways" description="Keep favorite demo contexts close by. Guest saves stay on this device until an authenticated backend is connected." action={<span className="count-badge">{savedBuses.length.toString().padStart(2, '0')} saved</span>} />{savedBuses.length ? <div className="bus-results">{savedBuses.map((bus) => <BusListCard key={bus.id} bus={bus} t={t} selected={false} isSaved onSelect={selectBus} onToggleSave={toggleSaved} />)}</div> : <EmptyState icon={<Bookmark size={26} />} title={t('noSaved')} body="Save a demo bus from Home or Search to build your personal shortlist." action={<button className="primary-button" onClick={() => goToTab('search')}><Search size={16} /> Explore buses</button>} />}</div>
}

function ProfileView({ t, theme, setTheme, language, setLanguage, isAuthenticated, setAuthMode, handleLogout, savedCount, goToTab }: ViewProps & { theme: Theme; setTheme: (theme: Theme) => void; language: Language; setLanguage: (language: Language) => void; isAuthenticated: boolean; setAuthMode: (mode: AuthMode) => void; handleLogout: () => void; savedCount: number; goToTab: (id: TabId) => void }) {
  return <div className="tab-panel"><PageHeading eyebrow="WAY / PROFILE" title="Your travel desk" description="Manage preferences and see which connected features are available in this environment." action={!isAuthenticated && <button className="primary-button" onClick={() => setAuthMode('login')}><LogIn size={16} /> {t('signIn')}</button>} />
    <section className="profile-hero"><div className="profile-avatar">{isAuthenticated ? 'R' : <UserRound size={28} />}</div><div><p className="eyebrow">{t('profileTag')}</p><h2>{isAuthenticated ? 'Rider account' : 'Guest rider'}</h2><p>{isAuthenticated ? 'Supabase session detected.' : 'Local preferences are active on this device.'}</p></div><span className={`connection-badge ${isAuthenticated ? 'connected' : ''}`}><span className="status-live-dot" />{isAuthenticated ? 'Connected' : 'Guest mode'}</span></section>
    <div className="profile-grid"><section className="content-card preference-card"><CardHeader eyebrow="PREFERENCES" title={t('preferences')} icon={<Settings2 size={16} />} /><PreferenceRow icon={theme === 'light' ? <Sun size={17} /> : <Moon size={17} />} label={t('appearance')} detail={theme === 'light' ? t('light') : t('dark')} control={<button className="toggle-control" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label="Toggle theme"><span className={theme === 'dark' ? 'on' : ''} /></button>} /><PreferenceRow icon={<Languages size={17} />} label={t('language')} detail="English / ಕನ್ನಡ / हिन्दी" control={<select className="inline-select" value={language} onChange={(event) => setLanguage(event.target.value as Language)} aria-label={t('language')}><option value="en">English</option><option value="kn">ಕನ್ನಡ</option><option value="hi">हिन्दी</option></select>} /><PreferenceRow icon={<BookmarkCheck size={17} />} label="Saved buses" detail={`${savedCount} on this device`} control={<button className="row-link" onClick={() => goToTab('saved')}>Open <ChevronRight size={15} /></button>} /><PreferenceRow icon={<Bell size={17} />} label="Notifications" detail="Verified alerts only" control={<span className="muted-label">Off</span>} /></section>
      <section className="content-card"><CardHeader eyebrow="ACCOUNT" title="Authentication" icon={<LockKeyhole size={16} />} />{isAuthenticated ? <><div className="account-status success"><Check size={17} /><span><strong>Session is active</strong><small>Protected account state is provided by Supabase.</small></span></div><button className="outline-button full-width" onClick={handleLogout}>Log out</button></> : <><div className="account-status"><CircleHelp size={17} /><span><strong>Not signed in</strong><small>Sign in only when a Supabase project is configured.</small></span></div><button className="primary-button full-width" onClick={() => setAuthMode('login')}><LogIn size={16} /> {t('signIn')}</button><button className="text-button centered" onClick={() => setAuthMode('register')}>{t('createAccount')} <ArrowRight size={14} /></button></>}</section></div>
    <section className="capabilities-section"><div className="section-heading"><div><p className="eyebrow">PROTECTED CAPABILITIES</p><h2>{t('advanced')}</h2></div><span className="not-connected-label"><WifiOff size={14} /> {t('unavailable')}</span></div><div className="capability-grid">{capabilityItems.map(({ title, subtitle, icon: Icon }) => <div className="capability-card" key={title}><span className="capability-icon"><Icon size={18} /></span><span><strong>{title}</strong><small>{subtitle}</small></span><ShieldAlert size={16} /></div>)}</div><p className="disclaimer"><Info size={15} /> WAY will show real driver, pass, crowd, and admin data only after secure roles, policies, and verified records are connected. Nothing here is fabricated.</p></section>
  </div>
}

function BusDetailCard({ bus, t, isSaved, onToggleSave, onGoToSearch }: { bus: DemoBus | null; t: (key: string) => string; isSaved: boolean; onToggleSave: (id: string) => void; onGoToSearch: () => void }) {
  if (!bus) return <aside className="bus-detail-card empty-detail"><div className="detail-icon"><BusFront size={24} /></div><p className="eyebrow">SELECT A MARKER</p><h2>Choose a demo bus</h2><p>Tap a marker on the map to inspect its isolated demo context. No live location or timing is shown.</p><button className="text-button" onClick={onGoToSearch}>Open search <ArrowRight size={14} /></button></aside>
  return <aside className="bus-detail-card"><div className="detail-top"><span className="route-number">{bus.number}</span><button className="icon-button" onClick={() => onToggleSave(bus.id)} aria-label={isSaved ? t('remove') : t('save')}>{isSaved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}</button></div><p className="eyebrow">{t('details')}</p><h2>{bus.name}</h2><p className="detail-route">{bus.route}</p><div className="demo-stamp"><span className="stamp-dot" /> {t('demo')}</div><div className="detail-stops">{bus.stops.map((stop, index) => <span key={stop}><i className={index === 0 ? 'filled' : ''} />{stop}</span>)}</div><button className={`save-button ${isSaved ? 'saved' : ''}`} onClick={() => onToggleSave(bus.id)}>{isSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}{isSaved ? t('savedLabel') : t('save')}</button></aside>
}

function BusListCard({ bus, t, selected, isSaved, onSelect, onToggleSave }: { bus: DemoBus; t: (key: string) => string; selected: boolean; isSaved: boolean; onSelect: (bus: DemoBus) => void; onToggleSave: (id: string) => void }) {
  return <article className={`bus-list-card ${selected ? 'selected' : ''}`}><button className="bus-list-main" onClick={() => onSelect(bus)}><span className="bus-list-icon" style={{ backgroundColor: bus.accent }}><BusFront size={18} /></span><span className="bus-list-copy"><span className="bus-list-number">{bus.number} · {bus.route}</span><strong>{bus.name}</strong><small>{bus.stops.join(' · ')}</small></span><ChevronRight size={17} /></button><div className="bus-list-actions"><span className="demo-stamp"><span className="stamp-dot" /> {t('demo')}</span><button className="icon-button" onClick={() => onToggleSave(bus.id)} aria-label={isSaved ? t('remove') : t('save')}>{isSaved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}</button></div></article>
}

function CardHeader({ eyebrow, title, icon }: { eyebrow: string; title: string; icon: ReactNode }) {
  return <div className="card-header"><div><p className="eyebrow">{eyebrow}</p><h3>{title}</h3></div><span className="card-header-icon">{icon}</span></div>
}

function EmptyState({ icon, title, body, action, compact = false }: { icon: ReactNode; title: string; body: string; action?: ReactNode; compact?: boolean }) {
  return <div className={`empty-state ${compact ? 'compact' : ''}`}><span className="empty-icon">{icon}</span><strong>{title}</strong><p>{body}</p>{action}</div>
}

function PreferenceRow({ icon, label, detail, control }: { icon: ReactNode; label: string; detail: string; control: ReactNode }) {
  return <div className="preference-row"><span className="preference-icon">{icon}</span><span className="preference-copy"><strong>{label}</strong><small>{detail}</small></span>{control}</div>
}

function NotificationPopover({ onClose, t }: { onClose: () => void; t: (key: string) => string }) {
  return <div className="notification-popover" role="dialog" aria-label={t('notifications')}><div className="popover-heading"><div><p className="eyebrow">SERVICE DESK</p><h3>{t('notifications')}</h3></div><button className="icon-button" onClick={onClose} aria-label={t('close')}><X size={17} /></button></div><EmptyState icon={<Bell size={20} />} title="No verified alerts" body="Connected service notifications will appear here." compact /></div>
}

function AuthModal({ mode, setMode, onClose, onAuthenticated, t }: { mode: AuthMode; setMode: (mode: AuthMode) => void; onClose: () => void; onAuthenticated: () => void; t: (key: string) => string }) {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const title = mode === 'login' ? 'Welcome back' : mode === 'register' ? 'Create your rider account' : 'Reset your password'
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setMessage('')
    if (!identifier.trim()) { setMessage('Enter an email address or phone number.'); return }
    if (mode === 'recovery' && !identifier.includes('@')) { setMessage('Enter an email address for password recovery.'); return }
    if (mode !== 'recovery' && password.length < 6) { setMessage('Use at least 6 characters for your password.'); return }
    if (mode === 'register' && password !== confirmPassword) { setMessage('Passwords do not match.'); return }
    if (!supabase) { setMessage('Supabase is not configured in this environment. No session was created.'); return }
    setBusy(true)
    try {
      const isEmail = identifier.includes('@')
      if (mode === 'recovery') {
        const result = await supabase.auth.resetPasswordForEmail(identifier)
        if (result.error) setMessage(result.error.message)
        else setMessage('If this account exists, recovery instructions were requested.')
      } else if (mode === 'login') {
        const result = await supabase.auth.signInWithPassword(isEmail ? { email: identifier, password } : { phone: identifier, password })
        if (result.error) setMessage(result.error.message)
        else if (result.data.session) onAuthenticated()
        else setMessage('Sign-in did not return a verified session.')
      } else {
        const result = await supabase.auth.signUp(isEmail ? { email: identifier, password } : { phone: identifier, password })
        if (result.error) setMessage(result.error.message)
        else if (result.data.session) onAuthenticated()
        else setMessage('Account created. Check your email for confirmation before signing in.')
      }
    } catch { setMessage('The authentication request could not be completed. Try again later.') } finally { setBusy(false) }
  }
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title"><button className="modal-close icon-button" onClick={onClose} aria-label={t('close')}><X size={18} /></button><div className="auth-logo"><BrandMark /></div><p className="eyebrow">WAY / ACCOUNT</p><h2 id="auth-title">{title}</h2><p className="auth-intro">Use the connected Supabase project when it is configured. WAY never fakes a successful session.</p><form onSubmit={submit}><label className="form-label">Email or phone number<input value={identifier} onChange={(event) => setIdentifier(event.target.value)} autoComplete="username" placeholder="you@example.com" /></label>{mode !== 'recovery' && <label className="form-label">Password<div className="password-input"><input type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder="••••••••" /><button type="button" onClick={() => setShowPassword((show) => !show)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <WifiOff size={16} /> : <CircleHelp size={16} />}</button></div></label>}{mode === 'register' && <label className="form-label">Confirm password<input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" placeholder="••••••••" /></label>}{message && <p className="form-message" role="alert">{message}</p>}<button className="primary-button full-width" disabled={busy}>{busy ? 'Working…' : mode === 'login' ? t('signIn') : mode === 'register' ? t('createAccount') : 'Send recovery link'} <ArrowRight size={15} /></button></form><div className="auth-switches">{mode === 'login' && <><button onClick={() => setMode('recovery')}>Forgot password?</button><button onClick={() => setMode('register')}>Create account</button></>}{mode === 'register' && <button onClick={() => setMode('login')}>Already have an account? Sign in</button>}{mode === 'recovery' && <button onClick={() => setMode('login')}>Back to sign in</button>}</div><p className="auth-footnote"><LockKeyhole size={13} /> Browser-safe Supabase auth boundary · no service-role key in the client</p></section></div>
}

export default App
