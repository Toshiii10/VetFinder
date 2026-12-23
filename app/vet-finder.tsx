'use client';

import dynamic from 'next/dynamic';
import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  Ambulance, Bookmark, CalendarDays, ChevronDown, Clock3, Cross, ExternalLink, Hospital,
  LocateFixed, Map, MapPin, Navigation, PawPrint, Phone, Search, SlidersHorizontal, X,
} from 'lucide-react';
import { cities, clinics, directions, distanceKm, isOpen, pets, services, type Clinic, type Coordinates } from './clinics';

const ClinicMap = dynamic(() => import('./clinic-map'), { ssr: false, loading: () => (
  <div className="map-panel map-loading" role="status">Loading the map…</div>
) });

const storageKey = 'vet-finder:saved-clinics';
const quickFilters = [
  { id: 'all', label: 'All clinics', icon: null },
  { id: 'open', label: 'Open now', icon: Clock3 },
  { id: 'emergency', label: 'Emergency care', icon: Ambulance },
  { id: '24h', label: 'Open 24 hours', icon: Hospital },
] as const;
type QuickFilter = typeof quickFilters[number]['id'];

function ClinicStatus({ clinic, now }: { clinic: Clinic; now: Date | null }) {
  const open = isOpen(clinic, now);
  if (clinic.allDay) return <span className="status open"><span />Open 24 hours</span>;
  if (open === true) return <span className="status open"><span />Open now</span>;
  if (open === false) return <span className="status"><span />Closed for routine visits</span>;
  return <span className="status">Call for hours</span>;
}

function ClinicDetails({ clinic, now, saved, onSave, onClose }: {
  clinic: Clinic | null; now: Date | null; saved: boolean; onSave: (id: string) => void; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const isVisible = Boolean(clinic);
  useEffect(() => {
    const element = dialog.current!;
    if (isVisible && !element.open) element.showModal();
    if (!isVisible && element.open) element.close();
  }, [isVisible]);

  return (
    <dialog className="clinic-dialog" ref={dialog} onClose={onClose} aria-labelledby="clinic-title"
      onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      {clinic && (
        <div className="dialog-body">
          <button className="icon-button close-dialog" aria-label="Close clinic details" onClick={() => dialog.current?.close()}><X size={22} /></button>
          <div className="clinic-icon dialog-icon"><Cross size={24} /></div>
          <p className="clinic-type">{clinic.type} · {clinic.city}</p>
          <h2 id="clinic-title">{clinic.name}</h2>
          <p className="card-address"><MapPin size={17} />{clinic.address}, {clinic.city}</p>
          <div className="details-hours">
            <ClinicStatus clinic={clinic} now={now} />
            <p>{clinic.hours} · Philippine time</p>
            {clinic.emergency && <p><strong>After-hours emergency care.</strong> Call ahead to confirm availability.</p>}
          </div>
          <h3>Pets seen</h3>
          <div className="tags">{clinic.pets.map((pet) => <span key={pet}>{pet}</span>)}</div>
          <h3>Listed services</h3>
          <div className="tags">{clinic.services.map((service) => <span key={service}>{service}</span>)}</div>
          <div className="dialog-actions">
            <a className="button primary" href={`tel:${clinic.phone}`}><Phone size={17} /> Call clinic</a>
            <a className="button secondary" href={directions(clinic)} target="_blank" rel="noreferrer"><Navigation size={17} /> Directions</a>
            <button className="button secondary" onClick={() => onSave(clinic.id)} aria-pressed={saved}><Bookmark size={17} fill={saved ? 'currentColor' : 'none'} />{saved ? 'Saved' : 'Save'}</button>
          </div>
          <div className="dialog-links">
            {clinic.booking && <a href={clinic.booking} target="_blank" rel="noreferrer"><CalendarDays size={16} /> Request an appointment <ExternalLink size={13} /></a>}
            <a href={clinic.source} target="_blank" rel="noreferrer">Clinic website <ExternalLink size={13} /></a>
          </div>
        </div>
      )}
    </dialog>
  );
}

export default function VetFinder() {
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('');
  const [pet, setPet] = useState('');
  const [service, setService] = useState('');
  const [quick, setQuick] = useState<QuickFilter>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [current, setCurrent] = useState<Clinic | null>(null);
  const [origin, setOrigin] = useState<Coordinates | null>(null);
  const [geolocationStatus, setGeolocationStatus] = useState('');
  const [locating, setLocating] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const results = useRef<HTMLElement>(null);

  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
      if (Array.isArray(stored)) setSaved(stored.filter((id): id is string => typeof id === 'string'));
    } catch {
      // The directory still works when browser storage is unavailable.
    }
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const filterTime = quick === 'open' ? now : null;
  const matches = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const filtered = clinics.filter((clinic) => {
      const searchable = [clinic.name, clinic.city, clinic.area, clinic.address, ...clinic.pets, ...clinic.services, 'Metro Manila NCR'].join(' ').toLowerCase();
      return (!showSaved || saved.includes(clinic.id))
        && (!city || clinic.city === city)
        && (!pet || clinic.pets.some((value) => value === pet))
        && (!service || clinic.services.some((value) => value === service))
        && (quick !== 'emergency' || clinic.emergency)
        && (quick !== '24h' || clinic.allDay)
        && (quick !== 'open' || isOpen(clinic, filterTime))
        && words.every((word) => searchable.includes(word));
    });
    if (origin) filtered.sort((a, b) => distanceKm(origin, a.point) - distanceKm(origin, b.point));
    return filtered;
  }, [query, city, pet, service, quick, origin, filterTime, saved, showSaved]);

  function scrollToResults() {
    results.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function clearFilters() {
    setDraft('');
    setQuery('');
    setCity('');
    setPet('');
    setService('');
    setQuick('all');
  }

  function switchDirectory(savedOnly: boolean) {
    clearFilters();
    setShowSaved(savedOnly);
    scrollToResults();
  }

  function toggleSaved(id: string) {
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
    setSaved(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Keep the saved list available during this session.
    }
  }

  function locate() {
    if (origin) {
      setOrigin(null);
      setGeolocationStatus('');
      return;
    }
    if (!navigator.geolocation) {
      setGeolocationStatus('Location is unavailable. Try searching by city.');
      return;
    }
    setLocating(true);
    setGeolocationStatus('Finding your location…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setOrigin([coords.latitude, coords.longitude]);
        setLocating(false);
        setGeolocationStatus('Sorted by approximate distance from your location.');
        scrollToResults();
      },
      () => {
        setLocating(false);
        setGeolocationStatus('Could not get your location. Try searching by city.');
      },
      { timeout: 10_000, maximumAge: 60_000 },
    );
  }

  const hasFilters = Boolean(query || city || pet || service || quick !== 'all');

  return (
    <>
      <header className="site-header">
        <div className="wrap header-inner">
          <a className="brand" href="#" onClick={(event) => { event.preventDefault(); clearFilters(); setShowSaved(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }} aria-label="Vet Finder home">
            <span className="brand-icon"><PawPrint size={23} strokeWidth={2.3} /></span>
            <span>Vet<span className="brand-accent">Finder</span></span>
          </a>
          <nav className="header-actions" aria-label="Main navigation">
            <button type="button" className={showSaved ? '' : 'nav-active'} onClick={() => switchDirectory(false)}>Explore clinics</button>
            <button type="button" className={showSaved ? 'nav-active' : ''} onClick={() => switchDirectory(true)}><Bookmark size={17} /> Saved<span className="saved-count">{saved.length}</span></button>
          </nav>
        </div>
      </header>
      <main className="wrap">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-art"><Image src="/pet-portrait.png" alt="" fill sizes="(max-width: 780px) 100vw, 780px" preload /></div>
          <div className="hero-content">
            <span className="hero-region"><MapPin size={14} /> METRO MANILA, PH</span>
            <h1 id="hero-title">Find a vet<br /> <em>near you.</em></h1>
            <p>Explore veterinary clinics across Metro Manila, from routine checkups to after-hours care.</p>
            <form className="search-bar" role="search" onSubmit={(event) => { event.preventDefault(); setQuery(draft.trim()); setShowSaved(false); scrollToResults(); }}>
              <Search size={20} aria-hidden="true" />
              <input aria-label="Search by clinic, city, or service" type="search" value={draft} onChange={(event) => { setDraft(event.target.value); if (!event.target.value) setQuery(''); }} placeholder="Clinic, city, or service" />
              <button type="submit">Find a vet</button>
            </form>
            <button className="geo-button" type="button" onClick={locate} disabled={locating}><LocateFixed size={17} />{origin ? 'Clear my location' : 'Use my location'}</button>
            <p className="geo-status" role="status">{geolocationStatus}</p>
          </div>
        </section>

        <section className="directory" ref={results} aria-labelledby="directory-title">
          <div className="directory-heading">
            <div>
              <h2 id="directory-title">{showSaved ? 'Saved clinics' : 'Explore clinics'}</h2>
              <p aria-live="polite">{matches.length} {matches.length === 1 ? 'clinic' : 'clinics'} {showSaved ? 'in your saved list' : 'in Metro Manila'}</p>
            </div>
            <button className={`button secondary filter-toggle ${showFilters ? 'selected' : ''}`} onClick={() => setShowFilters(!showFilters)}
              aria-expanded={showFilters} aria-controls="advanced-filters"><SlidersHorizontal size={17} /> Filters{(city || pet || service) && <span className="filter-dot" />}</button>
            <button className="button secondary map-toggle" onClick={() => setShowMap(!showMap)} aria-pressed={showMap}><Map size={17} /> {showMap ? 'List' : 'Map'}</button>
          </div>
          <div className="quick-filters" aria-label="Filter clinics">
            {quickFilters.map(({ id, label, icon: Icon }) => (
              <button type="button" key={id} aria-pressed={quick === id} onClick={() => setQuick(id)} className={quick === id ? 'active' : ''}>
                {Icon && <Icon size={16} />}{label}
              </button>
            ))}
            {hasFilters && <button className="clear-filters" onClick={clearFilters}>Clear filters</button>}
          </div>
          <div id="advanced-filters" className="advanced-filters" hidden={!showFilters}>
            {([
              { label: 'City', all: 'All cities', value: city, change: setCity, options: cities },
              { label: 'Pet type', all: 'All pets', value: pet, change: setPet, options: pets },
              { label: 'Service', all: 'All services', value: service, change: setService, options: services },
            ]).map(({ label, all, value, change, options }) => (
              <label key={label}>{label}<div className="select-wrap">
                <select value={value} onChange={(event) => change(event.target.value)}>
                  <option value="">{all}</option>{options.map((option) => <option key={option}>{option}</option>)}
                </select><ChevronDown size={17} aria-hidden="true" />
              </div></label>
            ))}
          </div>
          {quick === 'emergency' && <p className="emergency-note"><Phone size={17} /> Call the clinic to confirm emergency availability before heading out.</p>}
          <div className={`results-grid ${showMap ? 'mobile-map' : ''}`}>
            <div className="clinic-list">
              {matches.map((clinic) => (
                <article className="clinic-card" key={clinic.id}>
                  <div className="card-top">
                    <div className={`clinic-icon ${clinic.type === 'Veterinary clinic' ? 'clinic-icon-warm' : ''}`}><Cross size={22} /></div>
                    <div className="card-summary">
                      <p className="clinic-type">{clinic.type}</p>
                      <h3><button className="clinic-title-button" onClick={() => setCurrent(clinic)}>{clinic.name}</button></h3>
                    </div>
                    <button type="button" className="icon-button save-button" aria-label={`Save ${clinic.name}`} aria-pressed={saved.includes(clinic.id)}
                      onClick={() => toggleSaved(clinic.id)}><Bookmark size={20} fill={saved.includes(clinic.id) ? 'currentColor' : 'none'} /></button>
                  </div>
                  <p className="card-address"><MapPin size={15} /> {clinic.area}, {clinic.city}{origin && <span> · ~{distanceKm(origin, clinic.point).toFixed(1)} km</span>}</p>
                  <div className="card-meta"><ClinicStatus clinic={clinic} now={now} />{clinic.emergency && <span className="emergency-tag"><Ambulance size={15} /> After-hours emergency</span>}</div>
                  <div className="tags">{clinic.services.slice(0, 3).map((item) => <span key={item}>{item}</span>)}</div>
                  <div className="card-actions">
                    <a className="button secondary" href={`tel:${clinic.phone}`} aria-label={`Call ${clinic.name}`}><Phone size={16} /> Call</a>
                    <button type="button" className="button detail-button" onClick={() => setCurrent(clinic)}>View details</button>
                  </div>
                </article>
              ))}
              {matches.length === 0 && <div className="empty-state"><PawPrint size={30} /><h3>{showSaved && !hasFilters ? 'No saved clinics yet' : 'No matching clinics'}</h3>
                <p>{showSaved && !hasFilters ? 'Save a clinic to find it here later.' : 'Try a different search or clear your filters.'}</p>
                {hasFilters ? <button className="button secondary" onClick={clearFilters}>Clear filters</button>
                  : <button className="button secondary" onClick={() => switchDirectory(false)}>Explore clinics</button>}
              </div>}
            </div>
            <aside className="map-column" aria-label="Clinic locations">
              <div className="map-frame">
                <div className="map-header"><MapPin size={18} /><strong>Clinic map</strong><span>Metro Manila</span></div>
                <ClinicMap clinics={matches} origin={origin} onSelect={setCurrent} />
                <p className="map-caption">Pins and distances are approximate. Open clinic details for directions.</p>
              </div>
            </aside>
          </div>
        </section>
      </main>
      <footer className="site-footer"><div className="wrap footer-inner"><span><PawPrint size={17} /> VetFinder</span><p>Clinic details are based on published listings. Call ahead to confirm hours and availability.</p></div></footer>
      <ClinicDetails clinic={current} now={now} saved={Boolean(current && saved.includes(current.id))} onSave={toggleSaved} onClose={() => setCurrent(null)} />
    </>
  );
}
