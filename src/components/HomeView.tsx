import { useState } from 'react';
import { MapPin, Building, CreditCard, Search, ChevronLeft, ChevronRight, Bed, Bath, Maximize } from 'lucide-react';
import { Property } from '../types';
import { PageStaggerContainer, PageStaggerItem, ScrollReveal, DynamicHoverCard, TouchButton } from './AnimatedSection';

interface HomeViewProps {
  properties: Property[];
  onSelectProperty: (propertyId: string) => void;
  onSearch: (city: string, type: string, price: string) => void;
}

export default function HomeView({ properties, onSelectProperty, onSearch }: HomeViewProps) {
  // Slider state for featured properties
  const featured = properties.filter(p => p.isPremium || p.priceRaw >= 100000000);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Search local inputs
  const [selectedCity, setSelectedCity] = useState('Select City');
  const [selectedType, setSelectedType] = useState('Property Type');
  const [selectedPrice, setSelectedPrice] = useState('Price Range');

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % featured.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + featured.length) % featured.length);
  };

  const handleSearchSubmit = () => {
    onSearch(selectedCity, selectedType, selectedPrice);
  };

  return (
    <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-16 overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative py-12 md:py-24 flex flex-col items-center text-center overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/10 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-secondary/10 blur-[120px] rounded-full pointer-events-none"></div>
        
        <PageStaggerContainer className="relative z-10 max-w-4xl mx-auto w-full">
          <PageStaggerItem>
            <h1 className="font-sans text-display-lg md:text-[64px] font-extrabold leading-tight text-gold-gradient mb-6 select-none animate-fade-in">
              Find Your Dream Property
            </h1>
          </PageStaggerItem>
          
          <PageStaggerItem>
            <p className="font-sans text-xl md:text-2xl text-on-surface-variant font-medium mb-12">
              Pakistan's most trusted real estate platform for exclusive listings in Lahore &amp; Islamabad.
            </p>
          </PageStaggerItem>
 
          {/* Search Bar Widget */}
          <PageStaggerItem>
            <div className="glass p-3 rounded-[32px] md:rounded-full flex flex-col md:flex-row items-center gap-2 max-w-5xl mx-auto shadow-2xl transition-all duration-300 hover:border-blue-400/25">
              {/* City Search */}
              <div className="flex-1 flex items-center px-4 md:px-6 gap-3 border-b md:border-b-0 md:border-r border-slate-200/80 w-full py-2">
                <MapPin className="text-primary w-5 h-5 flex-shrink-0" />
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="bg-transparent border-none text-on-surface focus:outline-none focus:ring-0 w-full appearance-none pr-8 cursor-pointer font-sans"
                >
                  <option className="bg-surface text-on-surface" value="Select City">Select City</option>
                  <option className="bg-surface text-on-surface" value="Lahore">Lahore</option>
                  <option className="bg-surface text-on-surface" value="Islamabad">Islamabad</option>
                </select>
              </div>

              {/* Type Search */}
              <div className="flex-1 flex items-center px-4 md:px-6 gap-3 border-b md:border-b-0 md:border-r border-slate-200/80 w-full py-2">
                <Building className="text-primary w-5 h-5 flex-shrink-0" />
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="bg-transparent border-none text-on-surface focus:outline-none focus:ring-0 w-full appearance-none pr-8 cursor-pointer font-sans"
                >
                  <option className="bg-surface text-on-surface" value="Property Type">Property Type</option>
                  <option className="bg-surface text-on-surface" value="House">Luxury Villa</option>
                  <option className="bg-surface text-on-surface" value="Apartment">Modern Apartment</option>
                  <option className="bg-surface text-on-surface" value="Commercial">Commercial Space</option>
                </select>
              </div>

              {/* Price Search */}
              <div className="flex-1 flex items-center px-4 md:px-6 gap-3 w-full py-2">
                <CreditCard className="text-primary w-5 h-5 flex-shrink-0" />
                <select
                  value={selectedPrice}
                  onChange={(e) => setSelectedPrice(e.target.value)}
                  className="bg-transparent border-none text-on-surface focus:outline-none focus:ring-0 w-full appearance-none pr-8 cursor-pointer font-sans"
                >
                  <option className="bg-surface text-on-surface" value="Price Range">Price Range</option>
                  <option className="bg-surface text-on-surface" value="50M-100M">50M - 100M PKR</option>
                  <option className="bg-surface text-on-surface" value="100M-300M">100M - 300M PKR</option>
                  <option className="bg-surface text-on-surface" value="300M+">300M+ PKR</option>
                </select>
              </div>

              {/* CTA Button */}
              <TouchButton
                onClick={handleSearchSubmit}
                type="button"
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-4 rounded-full flex items-center gap-2 transition-all active:scale-95 w-full md:w-auto justify-center select-none cursor-pointer"
              >
                <Search className="w-5 h-5" />
                Search
              </TouchButton>
            </div>
          </PageStaggerItem>
        </PageStaggerContainer>
      </section>

      {/* Stats Bar */}
      <ScrollReveal className="mb-16">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glass-card p-6 rounded-2xl flex flex-col items-center justify-center hover:bg-white/5 transition-all duration-300 select-none border border-slate-150/10 hover:shadow-md hover:scale-[1.02] transform">
            <span className="text-primary font-bold text-4xl mb-2">3k+</span>
            <span className="font-semibold text-xs text-on-surface-variant uppercase tracking-widest text-center">Properties</span>
          </div>

          <div className="glass-card p-6 rounded-2xl flex flex-col items-center justify-center hover:bg-white/5 transition-all duration-300 select-none border border-slate-150/10 hover:shadow-md hover:scale-[1.02] transform">
            <span className="text-primary font-bold text-4xl mb-2">250+</span>
            <span className="font-semibold text-xs text-on-surface-variant uppercase tracking-widest text-center">Expert Agents</span>
          </div>

          <div className="glass-card p-6 rounded-2xl flex flex-col items-center justify-center hover:bg-white/5 transition-all duration-300 select-none border border-slate-150/10 hover:shadow-md hover:scale-[1.02] transform">
            <span className="text-primary font-bold text-4xl mb-2">2.5k</span>
            <span className="font-semibold text-xs text-on-surface-variant uppercase tracking-widest text-center">Transactions</span>
          </div>

          <div className="glass-card p-6 rounded-2xl flex flex-col items-center justify-center hover:bg-white/5 transition-all duration-300 select-none border border-slate-150/10 hover:shadow-md hover:scale-[1.02] transform">
            <span className="text-primary font-bold text-4xl mb-2">2</span>
            <span className="font-semibold text-xs text-on-surface-variant uppercase tracking-widest text-center">Major Cities</span>
          </div>
        </div>
      </ScrollReveal>

      {/* Featured Properties */}
      <section className="mb-16">
        <ScrollReveal className="flex justify-between items-end mb-8">
          <div>
            <h2 className="font-sans text-headline-lg font-bold text-on-surface mb-2">Featured Properties</h2>
            <p className="text-on-surface-variant text-body-lg">Handpicked ultra-luxury listings for elite buyers.</p>
          </div>
          <div className="hidden md:flex gap-3">
            <button
              onClick={prevSlide}
              type="button"
              className="p-3 rounded-full border border-slate-200 hover:bg-primary hover:border-primary hover:text-on-primary text-primary transition-all duration-300 cursor-pointer active:scale-90"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={nextSlide}
              type="button"
              className="p-3 rounded-full border border-slate-200 hover:bg-primary hover:border-primary hover:text-on-primary text-primary transition-all duration-300 cursor-pointer active:scale-90"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </ScrollReveal>

        {/* Horizontal scroll snaps / responsive slider wrapper */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.slice(currentIndex, currentIndex + 3).concat(
            featured.slice(0, Math.max(0, currentIndex + 3 - featured.length))
          ).slice(0, Math.min(3, featured.length)).map((property, idx) => (
            <ScrollReveal
              key={property.id}
              delay={idx * 0.08}
              className="h-full"
            >
              <DynamicHoverCard className="glass-card h-full rounded-2xl overflow-hidden group border border-slate-150/10 flex flex-col justify-between">
                {/* Image Area */}
                <div className="relative h-[250px] overflow-hidden">
                  <img
                    alt={property.title}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500 ease-out"
                    src={property.image}
                    referrerPolicy="no-referrer"
                  />
                  
                  {property.isPremium && (
                    <div className="absolute top-4 left-4 bg-secondary text-on-secondary text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest select-none shadow-md">
                      Premium Listing
                    </div>
                  )}
                  
                  <div className="absolute bottom-4 right-4 bg-surface/85 backdrop-blur-md px-3 py-1 rounded-full text-primary font-bold text-sm">
                    {property.priceFormatted}
                  </div>
                </div>

                {/* Detail Content Info */}
                <div className="p-6 flex-grow flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-sans text-title-md font-bold text-on-surface mb-1 text-left truncate max-w-[200px]">
                          {property.title}
                        </h3>
                        <div className="flex items-center text-on-surface-variant gap-1.5 justify-start">
                          <MapPin className="text-primary w-4 h-4 flex-shrink-0" />
                          <span className="text-body-sm text-left truncate max-w-[150px]">{property.address}</span>
                        </div>
                      </div>
                      
                      <span className="text-primary font-bold text-title-md">{property.priceFormatted}</span>
                    </div>

                    {/* Meta stats bed/bath/sqft */}
                    <div className="flex gap-4 border-y border-slate-100 py-4 mb-6 text-left justify-start">
                      {property.bedrooms > 0 && (
                        <div className="flex items-center gap-1.5 text-on-surface-variant">
                          <Bed className="text-primary w-4 h-4" />
                          <span className="text-body-sm">{property.bedrooms} Bed{property.bedrooms > 1 ? 's' : ''}</span>
                        </div>
                      )}

                      {property.bathrooms > 0 && (
                        <div className="flex items-center gap-1.5 text-on-surface-variant">
                          <Bath className="text-primary w-4 h-4" />
                          <span className="text-body-sm">{property.bathrooms} Bath{property.bathrooms > 1 ? 's' : ''}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-1.5 text-on-surface-variant">
                        <Maximize className="text-primary w-4 h-4" />
                        <span className="text-body-sm">{property.sqft.toLocaleString()} sqft</span>
                      </div>
                    </div>
                  </div>

                  {/* View details CTA button */}
                  <TouchButton
                    onClick={() => onSelectProperty(property.id)}
                    type="button"
                    className="w-full py-3 rounded-full border border-primary text-primary font-bold hover:bg-primary hover:text-on-primary transition-all duration-300 cursor-pointer text-sm"
                  >
                    View Details
                  </TouchButton>
                </div>
              </DynamicHoverCard>
            </ScrollReveal>
          ))}
        </div>
      </section>
    </div>
  );
}
