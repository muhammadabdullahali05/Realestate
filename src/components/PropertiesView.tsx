import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Rows3,
  SearchX,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Agent, CityName, Property, PropertyType } from '../types';
import { formatPKR } from '../lib/format';
import PropertyCard from './ui/PropertyCard';
import { PropertyGridSkeleton } from './ui/Skeletons';

interface PropertiesViewProps {
  properties: Property[];
  agents: Agent[];
  onSelectProperty: (propertyId: string) => void;
  onToggleInterest: (propertyId: string) => void;
  initialCity?: string;
  initialType?: string;
  isLoading?: boolean;
}

type SortKey = 'newest' | 'price-asc' | 'price-desc' | 'area-desc' | 'popular';

const MAX_PRICE_M = 450;
const ITEMS_PER_PAGE = 6;

const sortOptions: Array<{ value: SortKey; label: string }> = [
  { value: 'newest', label: 'Recently listed' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'area-desc', label: 'Largest area' },
  { value: 'popular', label: 'Most interest' },
];

const propertyTypes: PropertyType[] = ['House', 'Apartment', 'Commercial'];
const cities: CityName[] = ['Lahore', 'Islamabad'];
const bedroomOptions = [1, 2, 3, 4, 5];

export default function PropertiesView({
  properties,
  agents,
  onSelectProperty,
  onToggleInterest,
  initialCity,
  initialType,
  isLoading = false,
}: PropertiesViewProps) {
  const [query, setQuery] = useState('');
  const [cityFilter, setCityFilter] = useState<CityName | 'All'>(
    initialCity === 'Lahore' || initialCity === 'Islamabad' ? initialCity : 'All',
  );
  const [typeFilter, setTypeFilter] = useState<PropertyType | 'All'>(
    initialType === 'House' || initialType === 'Apartment' || initialType === 'Commercial'
      ? initialType
      : 'All',
  );
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE_M);
  const [minBeds, setMinBeds] = useState(0);
  const [premiumOnly, setPremiumOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>('newest');
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  const agentById = useMemo(() => {
    const map = new Map<string, Agent>();
    agents.forEach((agent) => map.set(agent.id, agent));
    return map;
  }, [agents]);

  const clearAllFilters = () => {
    setQuery('');
    setCityFilter('All');
    setTypeFilter('All');
    setMaxPrice(MAX_PRICE_M);
    setMinBeds(0);
    setPremiumOnly(false);
    setPage(1);
  };

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();

    const matches = properties.filter((property) => {
      if (cityFilter !== 'All' && property.city !== cityFilter) return false;
      if (typeFilter !== 'All' && property.type !== typeFilter) return false;
      if (premiumOnly && !property.isPremium) return false;
      if (minBeds > 0 && property.bedrooms < minBeds) return false;
      if (property.priceRaw / 1_000_000 > maxPrice) return false;
      if (needle) {
        const haystack = `${property.title} ${property.address} ${property.city} ${property.type}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });

    const sorted = [...matches];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.priceRaw - b.priceRaw);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.priceRaw - a.priceRaw);
        break;
      case 'area-desc':
        sorted.sort((a, b) => b.sqft - a.sqft);
        break;
      case 'popular':
        sorted.sort((a, b) => b.interestedUsersCount - a.interestedUsersCount);
        break;
      default:
        break;
    }
    return sorted;
  }, [properties, query, cityFilter, typeFilter, premiumOnly, minBeds, maxPrice, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));

  // Keep the page in range when the result set shrinks under us.
  useEffect(() => {
    setPage((current) => Math.min(current, totalPages));
  }, [totalPages]);

  const paginated = useMemo(
    () => filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE),
    [filtered, page],
  );

  const activeChips = [
    cityFilter !== 'All' && { label: cityFilter, clear: () => setCityFilter('All') },
    typeFilter !== 'All' && { label: typeFilter, clear: () => setTypeFilter('All') },
    premiumOnly && { label: 'Premium only', clear: () => setPremiumOnly(false) },
    minBeds > 0 && { label: `${minBeds}+ beds`, clear: () => setMinBeds(0) },
    maxPrice < MAX_PRICE_M && {
      label: `Under ${formatPKR(maxPrice * 1_000_000)}`,
      clear: () => setMaxPrice(MAX_PRICE_M),
    },
    query.trim() && { label: `"${query.trim()}"`, clear: () => setQuery('') },
  ].filter(Boolean) as Array<{ label: string; clear: () => void }>;

  const filterPanel = (
    <div className="space-y-7">
      {/* City */}
      <fieldset>
        <legend className="text-[10px] font-extrabold uppercase tracking-widest text-on-surface-muted mb-3">
          City
        </legend>
        <div className="flex flex-wrap gap-2">
          {(['All', ...cities] as const).map((city) => (
            <button
              key={city}
              type="button"
              aria-pressed={cityFilter === city}
              onClick={() => {
                setCityFilter(city as CityName | 'All');
                setPage(1);
              }}
              className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-all cursor-pointer ${
                cityFilter === city
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'border border-outline-variant text-on-surface-variant hover:border-primary/40 hover:text-primary'
              }`}
            >
              {city === 'All' ? 'All cities' : city}
            </button>
          ))}
        </div>
      </fieldset>

      {/* Type */}
      <fieldset>
        <legend className="text-[10px] font-extrabold uppercase tracking-widest text-on-surface-muted mb-3">
          Property type
        </legend>
        <div className="flex flex-wrap gap-2">
          {(['All', ...propertyTypes] as const).map((type) => (
            <button
              key={type}
              type="button"
              aria-pressed={typeFilter === type}
              onClick={() => {
                setTypeFilter(type as PropertyType | 'All');
                setPage(1);
              }}
              className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-all cursor-pointer ${
                typeFilter === type
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'border border-outline-variant text-on-surface-variant hover:border-primary/40 hover:text-primary'
              }`}
            >
              {type === 'All' ? 'Any' : type}
            </button>
          ))}
        </div>
      </fieldset>

      {/* Beds */}
      <fieldset>
        <legend className="text-[10px] font-extrabold uppercase tracking-widest text-on-surface-muted mb-3">
          Minimum bedrooms
        </legend>
        <div className="flex flex-wrap gap-2">
          {[0, ...bedroomOptions].map((beds) => (
            <button
              key={beds}
              type="button"
              aria-pressed={minBeds === beds}
              onClick={() => {
                setMinBeds(beds);
                setPage(1);
              }}
              className={`min-w-10 rounded-xl px-3 py-2 text-[13px] font-semibold transition-all cursor-pointer ${
                minBeds === beds
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'border border-outline-variant text-on-surface-variant hover:border-primary/40 hover:text-primary'
              }`}
            >
              {beds === 0 ? 'Any' : `${beds}+`}
            </button>
          ))}
        </div>
      </fieldset>

      {/* Price */}
      <div>
        <div className="flex items-baseline justify-between mb-3">
          <label
            htmlFor="price-range"
            className="text-[10px] font-extrabold uppercase tracking-widest text-on-surface-muted"
          >
            Max budget
          </label>
          <span className="text-sm font-bold text-primary tabular-nums">
            {formatPKR(maxPrice * 1_000_000)}
          </span>
        </div>
        <input
          id="price-range"
          type="range"
          min={10}
          max={MAX_PRICE_M}
          step={5}
          value={maxPrice}
          onChange={(event) => {
            setMaxPrice(Number(event.target.value));
            setPage(1);
          }}
          className="w-full cursor-pointer"
        />
        <div className="flex justify-between mt-2 text-[10px] font-bold uppercase tracking-wider text-on-surface-muted">
          <span>1 Cr</span>
          <span>45 Cr</span>
        </div>
      </div>

      {/* Premium */}
      <label className="flex items-center gap-3 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={premiumOnly}
          onChange={(event) => {
            setPremiumOnly(event.target.checked);
            setPage(1);
          }}
          className="w-4 h-4 accent-primary cursor-pointer"
        />
        <span className="flex items-center gap-1.5 text-[13px] font-semibold text-on-surface">
          <Sparkles className="w-4 h-4 text-secondary" aria-hidden="true" />
          Premium listings only
        </span>
      </label>

      <button
        type="button"
        onClick={clearAllFilters}
        className="w-full rounded-full border border-outline-variant py-3 text-[11px] font-bold uppercase tracking-widest text-on-surface-variant transition-colors hover:border-primary/40 hover:text-primary cursor-pointer"
      >
        Reset filters
      </button>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1440px] px-5 md:px-10 pt-6 pb-12">
      {/* Header */}
      <header className="mb-7">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[12px] text-on-surface-muted">
          <span>Home</span>
          <ChevronRight className="w-3 h-3" aria-hidden="true" />
          <span className="font-semibold text-primary">Properties</span>
        </nav>

        <h1 className="mt-3 text-display-sm text-on-surface">Browse properties</h1>
        <p className="mt-2 text-body-md text-on-surface-variant">
          {isLoading
            ? 'Loading listings…'
            : `${filtered.length} ${filtered.length === 1 ? 'property' : 'properties'} match your search`}
        </p>
      </header>

      {/* Toolbar */}
      <div className="surface-card rounded-2xl p-3 flex flex-wrap items-center gap-3 mb-6">
        <div className="relative flex-1 min-w-[12rem]">
          <label htmlFor="property-search" className="sr-only">
            Search properties
          </label>
          <input
            id="property-search"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Search by title, area or city…"
            className="w-full rounded-xl border border-outline-variant bg-surface-container-low px-4 py-2.5 text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none transition-colors"
          />
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="sort-by" className="sr-only">
            Sort properties
          </label>
          <select
            id="sort-by"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value as SortKey)}
            className="rounded-xl border border-outline-variant bg-surface-container-low px-4 py-2.5 text-body-sm font-semibold text-on-surface focus:border-primary focus:outline-none cursor-pointer"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <div
            className="hidden sm:flex items-center gap-1 rounded-xl border border-outline-variant p-1"
            role="group"
            aria-label="Layout"
          >
            {([
              { value: 'grid', Icon: LayoutGrid, label: 'Grid view' },
              { value: 'list', Icon: Rows3, label: 'List view' },
            ] as const).map(({ value, Icon, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => setLayout(value)}
                aria-label={label}
                aria-pressed={layout === value}
                className={`grid place-items-center w-9 h-9 rounded-lg transition-colors cursor-pointer ${
                  layout === value
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsFilterDrawerOpen(true)}
            className="md:hidden inline-flex items-center gap-2 rounded-xl border border-outline-variant px-4 py-2.5 text-body-sm font-semibold text-on-surface cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            Filters
            {activeChips.length > 0 && (
              <span className="grid place-items-center min-w-5 h-5 rounded-full bg-primary px-1.5 text-[10px] font-bold text-on-primary">
                {activeChips.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Active chips */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {activeChips.map((chip) => (
            <span
              key={chip.label}
              className="inline-flex items-center gap-2 rounded-full bg-primary-container px-3.5 py-1.5 text-[12px] font-semibold text-on-primary-container"
            >
              {chip.label}
              <button
                type="button"
                onClick={chip.clear}
                aria-label={`Remove filter ${chip.label}`}
                className="hover:text-error transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </span>
          ))}
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-[11px] font-bold uppercase tracking-widest text-primary hover:underline cursor-pointer ml-1"
          >
            Clear all
          </button>
        </div>
      )}

      <div className="flex gap-8">
        {/* Desktop sidebar */}
        <aside className="hidden md:block w-72 flex-shrink-0">
          <div className="surface-card rounded-3xl p-6 sticky top-24">
            <h2 className="text-title-md font-bold text-on-surface mb-6">Refine</h2>
            {filterPanel}
          </div>
        </aside>

        {/* Results */}
        <section className="flex-grow min-w-0">
          {isLoading ? (
            <PropertyGridSkeleton count={6} />
          ) : paginated.length === 0 ? (
            <div className="surface-card rounded-3xl p-12 flex flex-col items-center text-center">
              <span className="grid place-items-center w-16 h-16 rounded-full bg-surface-container text-on-surface-muted">
                <SearchX className="w-7 h-7" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-title-lg font-bold text-on-surface">No matching properties</h3>
              <p className="mt-2 text-body-sm text-on-surface-variant max-w-sm">
                Try widening your budget, clearing the city filter, or searching for a different area.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-6 rounded-full bg-primary px-6 py-3 text-[11px] font-bold uppercase tracking-widest text-on-primary transition-colors hover:bg-primary-hover cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div
              className={
                layout === 'grid'
                  ? 'grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-6'
                  : 'flex flex-col gap-5'
              }
            >
              {paginated.map((property, index) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  agent={agentById.get(property.agentId)}
                  onSelect={onSelectProperty}
                  onToggleInterest={onToggleInterest}
                  layout={layout}
                  index={index}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {!isLoading && totalPages > 1 && (
            <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                aria-label="Previous page"
                className="grid place-items-center w-10 h-10 rounded-full border border-outline-variant text-on-surface-variant transition-colors hover:text-primary hover:border-primary/40 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>

              {Array.from({ length: totalPages }).map((_, index) => {
                const pageNumber = index + 1;
                const isCurrent = pageNumber === page;
                return (
                  <button
                    key={pageNumber}
                    type="button"
                    onClick={() => setPage(pageNumber)}
                    aria-current={isCurrent ? 'page' : undefined}
                    aria-label={`Page ${pageNumber}`}
                    className={`w-10 h-10 rounded-full text-sm font-bold transition-all cursor-pointer ${
                      isCurrent
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'border border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary/40'
                    }`}
                  >
                    {pageNumber}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={page === totalPages}
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                aria-label="Next page"
                className="grid place-items-center w-10 h-10 rounded-full border border-outline-variant text-on-surface-variant transition-colors hover:text-primary hover:border-primary/40 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </nav>
          )}
        </section>
      </div>

      {/* Mobile filter drawer */}
      <AnimatePresence>
        {isFilterDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFilterDrawerOpen(false)}
              className="fixed inset-0 z-[55] bg-black/55 backdrop-blur-sm md:hidden"
              aria-hidden="true"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Filters"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
              className="fixed inset-x-0 bottom-0 z-[56] max-h-[85vh] overflow-y-auto rounded-t-3xl bg-surface border-t border-outline-variant p-6 md:hidden"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-title-lg font-bold text-on-surface">Filters</h2>
                <button
                  type="button"
                  onClick={() => setIsFilterDrawerOpen(false)}
                  aria-label="Close filters"
                  className="grid place-items-center w-9 h-9 rounded-full border border-outline-variant text-on-surface-variant cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              {filterPanel}

              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(false)}
                className="mt-6 w-full rounded-full bg-primary py-3.5 text-[11px] font-bold uppercase tracking-widest text-on-primary cursor-pointer"
              >
                Show {filtered.length} {filtered.length === 1 ? 'result' : 'results'}
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
