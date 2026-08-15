import { useState } from 'react';
import { Mail, Phone, ShieldCheck, ChevronRight, Search, Sparkles, Star } from 'lucide-react';
import { Agent } from '../types';
import { AGENT_SPOTLIGHTS } from '../data';

interface AgentsViewProps {
  agents: Agent[];
  onSelectPropertyBySpotlight: (propertyId: string) => void;
  onContactAgent: (agentName: string) => void;
}

export default function AgentsView({
  agents,
  onSelectPropertyBySpotlight,
  onContactAgent,
}: AgentsViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTopTier, setFilterTopTier] = useState(false);

  // Filter agents locally
  const filteredAgents = agents.filter((a) => {
    if (!a) return false;
    if (!a.name || !a.email) return false; // Ensure name and email exist (removes empty corrupt profiles)
    const nameStr = a.name || '';
    const licenseStr = a.license || '';
    const searchLow = (searchTerm || '').toLowerCase();

    const matchesSearch = nameStr.toLowerCase().includes(searchLow) || 
                          licenseStr.toLowerCase().includes(searchLow);
    const matchesTier = !filterTopTier || a.isTopTier || a.isPremium;
    return matchesSearch && matchesTier;
  });

  return (
    <div className="max-w-[1440px] mx-auto px-6 md:px-16 pt-8 pb-12">
      {/* Breadcrumbs Header */}
      <header className="mb-8">
        <nav className="flex items-center gap-2 text-on-surface-variant font-sans text-xs mb-2 select-none">
          <span className="hover:text-primary transition-colors cursor-pointer text-body-sm font-medium">Home</span>
          <ChevronRight className="w-3 h-3" />
          <span className="text-primary font-semibold text-body-sm">Our Agents</span>
        </nav>
        
        <h1 className="font-sans text-display-lg font-bold text-on-surface mb-6 text-left">
          Elite Specialists
        </h1>
        <p className="text-on-surface-variant font-sans text-body-lg text-left max-w-4xl">
          Connect with industry-leading registered brokers and specialized legal consultants in Lahore &amp; Islamabad.
        </p>
      </header>

      {/* Agents Search Controls bar */}
      <section className="mb-12 flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search input field widget */}
        <div className="glass px-5 py-3 rounded-full flex items-center gap-3 w-full md:max-w-md">
          <Search className="w-5 h-5 text-primary flex-shrink-0" />
          <input
            type="text"
            placeholder="Search broker name or License ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent border-none focus:outline-none focus:ring-0 text-on-surface text-body-md font-sans w-full"
          />
        </div>

        {/* Status Switches filter */}
        <div className="flex items-center gap-3 select-none">
          <button
            type="button"
            onClick={() => setFilterTopTier(!filterTopTier)}
            className={`px-5 py-2.5 rounded-full font-bold text-xs uppercase tracking-widest transition-all cursor-pointer ${
              filterTopTier
                ? 'bg-primary text-on-primary shadow-md shadow-primary/20'
                : 'glass-card text-on-surface-variant hover:text-on-surface hover:bg-white/10'
            }`}
          >
            ★ TOP PERFORMANCE SPECS
          </button>
        </div>
      </section>

      {/* Agents Listing Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
        {filteredAgents.map((item) => (
          <div
            key={item.id}
            className="glass-card rounded-3xl overflow-hidden group hover:shadow-2xl transition-all duration-300 flex flex-col justify-between border border-white/5 p-6 space-y-6"
          >
            {/* Top row image profile */}
            <div className="flex gap-4">
              <div className="relative w-20 h-20 rounded-2xl overflow-hidden border border-white/10 bg-surface-container flex-shrink-0">
                <img
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  src={item.image}
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="text-left space-y-1 bg-transparent">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-sans text-lg font-extrabold text-on-surface group-hover:text-primary transition-colors">
                    {item.name}
                  </h3>
                  {item.isTopTier && (
                    <span title="Top Broker" className="text-secondary">
                      <Star className="w-4 h-4 fill-secondary" />
                    </span>
                  )}
                </div>
                
                <span className="inline-block bg-white/5 border border-white/10 text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded text-on-surface-variant">
                  {item.license}
                </span>

                <div className="text-xs text-secondary font-bold font-sans pt-1">
                  {item.propertiesCount} Managed Portfolios
                </div>
              </div>
            </div>

            {/* Core Details / Phone-Email Block */}
            <div className="space-y-3 pt-4 border-t border-white/5 text-left font-sans text-body-sm text-on-surface-variant">
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-primary flex-shrink-0" />
                <span>{item.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="text-primary w-4 h-4 flex-shrink-0" />
                <span className="truncate">{item.email}</span>
              </div>
            </div>

            {/* CTAs buttons row */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => onContactAgent(item.name)}
                className="w-full bg-primary hover:bg-primary/95 text-on-primary py-2.5 rounded-full font-bold text-xs uppercase tracking-widest cursor-pointer text-center"
              >
                Inquire
              </button>
              
              <a
                href={`mailto:${item.email}`}
                className="w-full border border-white/10 hover:bg-white/5 text-on-surface-variant hover:text-on-surface py-2.5 rounded-full font-semibold text-xs uppercase tracking-widest cursor-pointer text-center flex items-center justify-center"
              >
                Email Agent
              </a>
            </div>
          </div>
        ))}
      </section>

      {/* Broker Spotlight Feature Slider area */}
      <section className="mt-12 text-left">
        <div className="glass-card p-8 rounded-3xl border border-white/5 space-y-6 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-secondary/5 blur-[120px] rounded-full pointer-events-none"></div>

          <div className="flex justify-between items-center">
            <div>
              <span className="text-[10px] text-secondary font-bold tracking-widest uppercase flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Broker Exclusive Spotlights
              </span>
              <h2 className="font-sans text-headline-sm font-bold text-on-surface mt-1">Designated Off-Plan Showcases</h2>
            </div>
            
            <span className="border border-white/10 bg-white/5 rounded-full px-4 py-1.5 font-bold text-[10px] text-on-surface-variant tracking-wider uppercase">
              VIP ONLY
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
            {AGENT_SPOTLIGHTS.map((spot) => (
              <div
                key={spot.id}
                className="glass-card rounded-2xl overflow-hidden hover:border-secondary/20 transition-all border border-white/5 shadow"
              >
                <div className="relative h-44 overflow-hidden">
                  <img src={spot.image} alt={spot.title} className="w-full h-full object-cover" />
                  <div className="absolute top-3 left-3 bg-black/75 px-3 py-1 rounded text-[10px] text-secondary tracking-widest font-bold uppercase">
                    {spot.area}
                  </div>
                </div>

                <div className="p-4 flex justify-between items-center bg-surface-container-low">
                  <div>
                    <h4 className="font-extrabold text-body-md text-on-surface text-left truncate max-w-[150px]">{spot.title}</h4>
                    <span className="text-secondary font-bold text-xs">{spot.price}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-[10.5px] uppercase">
                      {spot.agentInitials}
                    </div>
                    <span className="text-[11px] text-on-surface-variant font-bold truncate max-w-[80px]">
                      {spot.agentName.split(' ')[0]}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
