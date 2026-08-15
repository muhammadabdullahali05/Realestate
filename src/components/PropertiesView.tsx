import { useState, useMemo } from 'react';
import { MapPin, Check, X, ChevronLeft, ChevronRight, Maximize } from 'lucide-react';
import { Property, Agent, CityName, PropertyType } from '../types';
import { ScrollReveal, DynamicHoverCard, TouchButton, PageStaggerContainer, PageStaggerItem } from './AnimatedSection';

interface PropertiesViewProps {
  properties: Property[];
  agents: Agent[];
  onSelectProperty: (propertyId: string) => void;
  onToggleInterest: (propertyId: string) => void;
  initialCity?: string;
  initialType?: string;
}

export default function PropertiesView({
  properties,
  agents,
  onSelectProperty,
  onToggleInterest,
  initialCity,
  initialType,
}: PropertiesViewProps) {
  // Filters State
  const [cityFilter, setCityFilter] = useState<CityName | 'All'>(
    initialCity && (initialCity === 'Lahore' || initialCity === 'Islamabad') ? initialCity : 'All'
  );
  const [typeFilter, setTypeFilter] = useState<PropertyType | 'All'>(
    initialType && (initialType === 'House' || initialType === 'Apartment' || initialType === 'Commercial') ? initialType : 'All'
  );
  const [maxPrice, setMaxPrice] = useState<number>(450); // In Millions, max 450M PKR

  // Active page
  const [page, setPage] = useState<number>(1);
  const itemsPerPage = 6;

  // Clear all filters handler
  const clearAllFilters = () => {
    setCityFilter('All');
    setTypeFilter('All');
    setMaxPrice(450);
    setPage(1);
  };

  // Filtered Properties Memo
  const filteredProperties = useMemo(() => {
    return properties.filter((p) => {
      // City check
      if (cityFilter !== 'All' && p.city !== cityFilter) return false;
      // Type check
      if (typeFilter !== 'All' && p.type !== typeFilter) return false;
      // Price check (e.g. raw price matches <= maxPrice in Millions)
      const priceInM = p.priceRaw / 1000000;
      if (priceInM > maxPrice) return false;
      return true;
    });
  }, [properties, cityFilter, typeFilter, maxPrice]);

  // Paginated listings
  const paginatedProperties = useMemo(() => {
    const startIndex = (page - 1) * itemsPerPage;
    return filteredProperties.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredProperties, page]);

  const totalPages = Math.ceil(filteredProperties.length / itemsPerPage) || 1;

  // Find agent info for cards
  const getAgentInfo = (agentId: string): Agent | undefined => {
    return agents.find((a) => a.id === agentId);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 md:px-16 pt-8 pb-12 overflow-x-hidden">
      {/* Breadcrumbs & Header */}
      <PageStaggerContainer className="mb-8">
        <PageStaggerItem>
          <nav className="flex items-center gap-2 text-on-surface-variant font-sans text-xs mb-2 transition-opacity">
            <button onClick={clearAllFilters} className="hover:text-primary transition-colors cursor-pointer text-body-sm font-medium">Home</button>
            <ChevronRight className="w-3 h-3" />
            <span className="text-primary font-semibold text-body-sm">All Properties</span>
          </nav>
        </PageStaggerItem>
        
        <PageStaggerItem>
          <h1 className="font-sans text-display-lg font-bold text-on-surface mb-6 text-left">
            All Properties
          </h1>
        </PageStaggerItem>

        {/* Active Filter Chips */}
        <PageStaggerItem className="flex flex-wrap gap-3 items-center">
          {cityFilter !== 'All' && (
            <div className="glass-card px-4 py-1.5 rounded-full flex items-center gap-2 border border-primary/30">
              <span className="font-bold text-xs tracking-wider text-primary">CITY: {cityFilter.toUpperCase()}</span>
              <button 
                onClick={() => setCityFilter('All')}
                className="hover:text-error text-on-surface-variant transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {typeFilter !== 'All' && (
            <div className="glass-card px-4 py-1.5 rounded-full flex items-center gap-2 border border-primary/30">
              <span className="font-bold text-xs tracking-wider text-primary">TYPE: {typeFilter.toUpperCase()}</span>
              <button 
                onClick={() => setTypeFilter('All')}
                className="hover:text-error text-on-surface-variant transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {maxPrice < 450 && (
            <div className="glass-card px-4 py-1.5 rounded-full flex items-center gap-2 border border-primary/30">
              <span className="font-bold text-xs tracking-wider text-primary">PRICE &lt;= {maxPrice}M PKR</span>
              <button 
                onClick={() => setMaxPrice(450)}
                className="hover:text-error text-on-surface-variant transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {(cityFilter !== 'All' || typeFilter !== 'All' || maxPrice < 450) && (
            <button
              onClick={clearAllFilters}
              className="text-primary font-bold text-xs uppercase tracking-wider hover:underline ml-2"
            >
              Clear All
            </button>
          )}
        </PageStaggerItem>
      </PageStaggerContainer>

      {/* Main Container Layout */}
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-72 flex-shrink-0">
          <ScrollReveal delay={0.15}>
            <div className="glass-card p-6 rounded-2xl sticky top-28 border border-white/5 shadow-lg">
              <h2 className="font-sans text-title-md font-bold mb-6 text-left">Filters</h2>
              
              {/* Filter by City */}
              <div className="mb-8 text-left">
                <label className="font-bold text-xs tracking-wider text-on-surface-variant mb-3 block">
                  FILTER BY CITY
                </label>
                <div className="flex flex-wrap gap-2">
                  <TouchButton
                    type="button"
                    onClick={() => { setCityFilter('Lahore'); setPage(1); }}
                    className={`font-sans text-body-sm px-4 py-2 rounded-full cursor-pointer transition-all ${
                      cityFilter === 'Lahore'
                        ? 'bg-primary text-on-primary font-bold shadow-md shadow-primary/15'
                        : 'glass-card hover:bg-white/10 text-on-surface'
                    }`}
                  >
                    Lahore
                  </TouchButton>
                  <TouchButton
                    type="button"
                    onClick={() => { setCityFilter('Islamabad'); setPage(1); }}
                    className={`font-sans text-body-sm px-4 py-2 rounded-full cursor-pointer transition-all ${
                      cityFilter === 'Islamabad'
                        ? 'bg-primary text-on-primary font-bold shadow-md shadow-primary/15'
                        : 'glass-card hover:bg-white/10 text-on-surface'
                    }`}
                  >
                    Islamabad
                  </TouchButton>
                </div>
              </div>

              {/* Filter by Type */}
              <div className="mb-8 text-left">
                <label className="font-bold text-xs tracking-wider text-on-surface-variant mb-3 block">
                  FILTER BY TYPE
                </label>
                <div className="flex flex-col gap-2">
                  {(['House', 'Apartment', 'Commercial'] as PropertyType[]).map((type) => (
                    <TouchButton
                      key={type}
                      type="button"
                      onClick={() => { setTypeFilter(type); setPage(1); }}
                      className={`font-sans text-body-sm px-4 py-2 rounded-full cursor-pointer transition-all text-left w-full ${
                        typeFilter === type
                          ? 'bg-primary text-on-primary font-bold shadow-md'
                          : 'glass-card hover:bg-white/10 text-on-surface'
                      }`}
                    >
                      {type}
                    </TouchButton>
                  ))}
                </div>
              </div>

              {/* Price Slider */}
              <div className="mb-8 text-left">
                <div className="flex justify-between items-center mb-3">
                  <label className="font-bold text-xs tracking-wider text-on-surface-variant">PRICE RANGE</label>
                  <span className="text-primary font-bold font-sans text-body-sm">{maxPrice}M PKR</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="450"
                  value={maxPrice}
                  onChange={(e) => { setMaxPrice(Number(e.target.value)); setPage(1); }}
                  className="w-full h-1 bg-surface-container-highest rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <div className="flex justify-between mt-2 text-on-surface-variant font-bold text-[10px] tracking-wider uppercase">
                  <span>10M</span>
                  <span>450M</span>
                </div>
              </div>

              {/* Quick Actions */}
              <TouchButton
                onClick={clearAllFilters}
                type="button"
                className="w-full bg-primary text-on-primary font-bold py-3 rounded-full hover:opacity-95 active:scale-95 transition-all shadow-lg shadow-primary/10 select-none cursor-pointer"
              >
                Reset All Filters
              </TouchButton>
            </div>
          </ScrollReveal>
        </aside>

        {/* Property Grid Area */}
        <section className="flex-grow">
          {paginatedProperties.length === 0 ? (
            <ScrollReveal>
              <div className="glass-card rounded-2xl p-12 text-center flex flex-col items-center justify-center border border-white/5">
                <p className="text-xl text-on-surface-variant mb-4">No exclusive properties found matching the selection.</p>
                <TouchButton
                  onClick={clearAllFilters}
                  className="bg-primary/15 text-primary hover:bg-primary/20 border border-primary/20 px-6 py-2.5 rounded-full font-bold text-body-sm active:scale-95 transition-transform cursor-pointer"
                >
                  Clear Filter Settings
                </TouchButton>
              </div>
            </ScrollReveal>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {paginatedProperties.map((product, idx) => {
                const agent = getAgentInfo(product.agentId);
                return (
                  <ScrollReveal key={product.id} delay={idx * 0.05} className="h-full">
                    <DynamicHoverCard className="glass-card h-full rounded-2xl overflow-hidden group border border-slate-150/10 flex flex-col justify-between">
                      {/* Visual Asset Area */}
                      <div className="relative h-60 overflow-hidden">
                        <img
                          alt={product.title}
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
                          src={product.image}
                          referrerPolicy="no-referrer"
                        />
                        {product.isPremium && (
                          <div className="absolute top-4 left-4 bg-secondary text-on-secondary px-3 py-1 rounded font-bold text-[10px] tracking-widest flex items-center gap-1 shadow-lg select-none">
                            <Check className="w-3 h-3 text-on-secondary" /> PREMIUM
                          </div>
                        )}
                        <div className="absolute bottom-4 right-4 bg-surface/85 backdrop-blur-md px-3 py-1 rounded-full text-primary font-bold font-sans text-body-sm">
                          {product.priceFormatted}
                        </div>
                      </div>

                      {/* Metadata Content area */}
                      <div className="p-5 flex-grow flex flex-col justify-between">
                        <div>
                          <h3 className="font-sans text-title-md font-bold text-on-surface mb-2 truncate text-left">
                            {product.title}
                          </h3>
                          <div className="flex items-center gap-1.5 text-on-surface-variant font-sans text-body-sm mb-4 justify-start text-left">
                            <MapPin className="text-primary w-4 h-4 flex-shrink-0" />
                            <span className="truncate">{product.address}</span>
                          </div>
                        </div>

                        {/* Split row: agent card on left, bed-baths metrics on right */}
                        <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-auto">
                          {agent && (
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full overflow-hidden border border-primary/20 bg-surface flex-shrink-0">
                                <img
                                  className="w-full h-full object-cover"
                                  alt={agent.name}
                                  src={agent.image}
                                  referrerPolicy="no-referrer"
                                />
                              </div>
                              <span className="font-bold text-xs uppercase tracking-wider text-on-surface-variant text-left truncate max-w-[80px]">
                                {agent.name.split(' ')[0]}
                              </span>
                            </div>
                          )}

                          <div className="flex gap-2.5">
                            {product.bedrooms > 0 && (
                              <div className="flex items-center gap-1 text-on-surface-variant font-bold text-xs uppercase tracking-wider">
                                <span className="text-primary text-[10px]">🛏</span> {product.bedrooms}
                              </div>
                            )}
                            {product.bathrooms > 0 && (
                              <div className="flex items-center gap-1 text-on-surface-variant font-bold text-xs uppercase tracking-wider">
                                <span className="text-primary text-[10px]">🛁</span> {product.bathrooms}
                              </div>
                            )}
                            <div className="flex items-center gap-1 text-on-surface-variant font-bold text-xs uppercase tracking-wider">
                              <span className="text-primary text-[10px]">📐</span> {product.sqft}
                            </div>
                          </div>
                        </div>

                        {/* Primary Grid Controls inside listings */}
                        <div className="grid grid-cols-2 gap-3 mt-6">
                          <TouchButton
                            onClick={() => onSelectProperty(product.id)}
                            type="button"
                            className="border border-primary text-primary font-bold py-2 rounded-full hover:bg-primary/10 transition-colors font-semibold text-xs uppercase tracking-widest cursor-pointer"
                          >
                            View Details
                          </TouchButton>
                          
                          <TouchButton
                            onClick={() => onToggleInterest(product.id)}
                            type="button"
                            className={`font-semibold text-xs uppercase tracking-widest py-2 rounded-full transition-all cursor-pointer ${
                              product.hasUserShowedInterest
                                ? 'bg-secondary-container text-on-secondary-container font-extrabold border border-secondary/30'
                                : 'bg-secondary text-on-secondary font-bold hover:opacity-95'
                            }`}
                          >
                            {product.hasUserShowedInterest ? 'Interested' : 'Show Interest'}
                          </TouchButton>
                        </div>
                      </div>
                    </DynamicHoverCard>
                  </ScrollReveal>
                );
              })}
            </div>
          )}

          {/* Pagination bar widget */}
          {totalPages > 1 && (
            <ScrollReveal className="mt-12 flex justify-center items-center gap-4">
              <TouchButton
                disabled={page === 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                type="button"
                className="w-10 h-10 rounded-full glass-card flex items-center justify-center hover:text-primary transition-colors disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5 pointer-events-none" />
              </TouchButton>

              <div className="flex gap-2">
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const pNum = idx + 1;
                  return (
                    <TouchButton
                      key={pNum}
                      onClick={() => setPage(pNum)}
                      type="button"
                      className={`w-10 h-10 rounded-full font-bold tracking-wider font-sans transition-all cursor-pointer ${
                        page === pNum
                          ? 'bg-primary text-on-primary-container shadow-md shadow-primary/20'
                          : 'glass-card hover:bg-white/10 text-on-surface'
                      }`}
                    >
                      {pNum}
                    </TouchButton>
                  );
                })}
              </div>

              <TouchButton
                disabled={page === totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                type="button"
                className="w-10 h-10 rounded-full glass-card flex items-center justify-center hover:text-primary transition-colors disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronRight className="w-5 h-5 pointer-events-none" />
              </TouchButton>
            </ScrollReveal>
          )}
        </section>
      </div>
    </div>
  );
}
