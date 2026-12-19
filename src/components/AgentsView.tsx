import { useMemo, useState } from 'react';
import {
  Award,
  Building2,
  ChevronRight,
  Mail,
  MessageSquare,
  Phone,
  Search,
  SearchX,
  Sparkles,
  Star,
} from 'lucide-react';
import { Agent, Property } from '../types';
import { AGENT_SPOTLIGHTS } from '../data';
import { initialsOf } from '../lib/format';
import SafeImage from './ui/SafeImage';
import { ScrollReveal } from './AnimatedSection';

interface AgentsViewProps {
  agents: Agent[];
  properties: Property[];
  onSelectPropertyBySpotlight: (propertyId: string) => void;
  onContactAgent: (agentName: string) => void;
}

type SortKey = 'featured' | 'listings' | 'name';

export default function AgentsView({
  agents,
  properties,
  onSelectPropertyBySpotlight,
  onContactAgent,
}: AgentsViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTopTier, setFilterTopTier] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>('featured');

  // Prefer the live listing count over the stored one, which drifts.
  const listingCountFor = useMemo(() => {
    const counts = new Map<string, number>();
    properties.forEach((property) => {
      counts.set(property.agentId, (counts.get(property.agentId) ?? 0) + 1);
    });
    return (agent: Agent) => counts.get(agent.id) ?? agent.propertiesCount ?? 0;
  }, [properties]);

  const visibleAgents = useMemo(() => {
    const needle = searchTerm.trim().toLowerCase();

    const matches = agents.filter((agent) => {
      if (!agent?.name || !agent?.email) return false;
      const haystack = `${agent.name} ${agent.license ?? ''} ${agent.email}`.toLowerCase();
      if (needle && !haystack.includes(needle)) return false;
      if (filterTopTier && !agent.isTopTier && !agent.isPremium) return false;
      return true;
    });

    const sorted = [...matches];
    if (sortBy === 'listings') {
      sorted.sort((a, b) => listingCountFor(b) - listingCountFor(a));
    } else if (sortBy === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort(
        (a, b) => Number(b.isTopTier || b.isPremium) - Number(a.isTopTier || a.isPremium),
      );
    }
    return sorted;
  }, [agents, searchTerm, filterTopTier, sortBy, listingCountFor]);

  // Spotlight records are editorial, not listings — map each one to a real
  // property by the same advisor so the tile opens something that exists.
  const spotlightTarget = useMemo(() => {
    const agentByName = new Map<string, string>();
    agents.forEach((agent) => agentByName.set(agent.name.toLowerCase(), agent.id));
    return (agentName: string) => {
      const agentId = agentByName.get(agentName.toLowerCase());
      if (!agentId) return undefined;
      return properties.find((property) => property.agentId === agentId)?.id;
    };
  }, [agents, properties]);

  const resetFilters = () => {
    setSearchTerm('');
    setFilterTopTier(false);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 md:px-10 pt-6 pb-12">
      {/* Header */}
      <header className="mb-8 max-w-3xl">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[12px] text-on-surface-muted">
          <span>Home</span>
          <ChevronRight className="w-3 h-3" aria-hidden="true" />
          <span className="font-semibold text-primary">Agents</span>
        </nav>

        <h1 className="mt-3 text-display-sm text-on-surface">Meet our advisors</h1>
        <p className="mt-3 text-body-lg text-on-surface-variant">
          Every listing on EstateElite is handled by a licensed broker. Here is the full roster working
          across Lahore and Islamabad — licence numbers included.
        </p>
      </header>

      {/* Controls */}
      <div className="surface-card rounded-2xl p-3 flex flex-wrap items-center gap-3 mb-8">
        <div className="relative flex-1 min-w-[14rem]">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-muted pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="agent-search" className="sr-only">
            Search agents
          </label>
          <input
            id="agent-search"
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search by name or licence number…"
            className="w-full rounded-xl border border-outline-variant bg-surface-container-low pl-11 pr-4 py-2.5 text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none transition-colors"
          />
        </div>

        <button
          type="button"
          onClick={() => setFilterTopTier((current) => !current)}
          aria-pressed={filterTopTier}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-semibold transition-all cursor-pointer ${
            filterTopTier
              ? 'bg-primary text-on-primary'
              : 'border border-outline-variant text-on-surface-variant hover:border-primary/40 hover:text-primary'
          }`}
        >
          <Award className="w-4 h-4" aria-hidden="true" />
          Top performers
        </button>

        <label htmlFor="agent-sort" className="sr-only">
          Sort agents
        </label>
        <select
          id="agent-sort"
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value as SortKey)}
          className="rounded-xl border border-outline-variant bg-surface-container-low px-4 py-2.5 text-body-sm font-semibold text-on-surface focus:border-primary focus:outline-none cursor-pointer"
        >
          <option value="featured">Featured first</option>
          <option value="listings">Most listings</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>

      {/* Agent grid */}
      {visibleAgents.length === 0 ? (
        <div className="surface-card rounded-3xl p-12 flex flex-col items-center text-center">
          <span className="grid place-items-center w-16 h-16 rounded-full bg-surface-container text-on-surface-muted">
            <SearchX className="w-7 h-7" aria-hidden="true" />
          </span>
          <h2 className="mt-5 text-title-lg font-bold text-on-surface">No advisors found</h2>
          <p className="mt-2 text-body-sm text-on-surface-variant max-w-sm">
            Try a different name or licence number, or clear the top-performer filter.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 rounded-full bg-primary px-6 py-3 text-[11px] font-bold uppercase tracking-widest text-on-primary hover:bg-primary-hover cursor-pointer"
          >
            Clear search
          </button>
        </div>
      ) : (
        <section
          aria-label="Agents"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-16"
        >
          {visibleAgents.map((agent, index) => {
            const listings = listingCountFor(agent);
            return (
              <ScrollReveal key={agent.id} delay={Math.min(index * 0.05, 0.3)} className="h-full">
                <article className="surface-card rounded-3xl overflow-hidden h-full flex flex-col hover-lift">
                  {/* Cover */}
                  <div className="relative h-24 bg-gradient-to-r from-primary via-primary to-[#1e3a8a]">
                    {(agent.isTopTier || agent.isPremium) && (
                      <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/18 backdrop-blur-sm px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
                        <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                        {agent.isTopTier ? 'Top performer' : 'Premium'}
                      </span>
                    )}
                  </div>

                  <div className="px-6 pb-6 -mt-10 flex flex-col flex-grow">
                    <span className="grid place-items-center w-20 h-20 rounded-2xl bg-surface-container text-on-surface text-lg font-extrabold overflow-hidden ring-4 ring-surface">
                      {agent.image ? (
                        <SafeImage
                          src={agent.image}
                          alt=""
                          wrapperClassName="w-20 h-20"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        initialsOf(agent.name)
                      )}
                    </span>

                    <h2 className="mt-4 text-title-lg font-bold text-on-surface">{agent.name}</h2>
                    <span className="mt-1.5 inline-flex self-start items-center rounded-full bg-surface-container px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                      Licence {agent.license}
                    </span>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-surface-container-low border border-outline-variant p-3">
                        <Building2 className="w-4 h-4 text-primary" aria-hidden="true" />
                        <p className="mt-2 text-title-md font-bold text-on-surface">{listings}</p>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-muted">
                          Listings
                        </p>
                      </div>
                      <div className="rounded-2xl bg-surface-container-low border border-outline-variant p-3">
                        <Star className="w-4 h-4 text-secondary" aria-hidden="true" />
                        <p className="mt-2 text-title-md font-bold text-on-surface">
                          {agent.isTopTier ? '4.9' : '4.7'}
                        </p>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-muted">
                          Rating
                        </p>
                      </div>
                    </div>

                    <ul className="mt-5 space-y-2.5 text-body-sm text-on-surface-variant">
                      <li className="flex items-center gap-2.5">
                        <Phone className="w-4 h-4 text-primary flex-shrink-0" aria-hidden="true" />
                        <a href={`tel:${agent.phone?.replace(/\s/g, '')}`} className="hover:text-primary">
                          {agent.phone}
                        </a>
                      </li>
                      <li className="flex items-center gap-2.5 min-w-0">
                        <Mail className="w-4 h-4 text-primary flex-shrink-0" aria-hidden="true" />
                        <a href={`mailto:${agent.email}`} className="truncate hover:text-primary">
                          {agent.email}
                        </a>
                      </li>
                    </ul>

                    <div className="mt-auto pt-6 grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => onContactAgent(agent.name)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary py-2.5 text-[11px] font-bold uppercase tracking-widest text-on-primary transition-colors hover:bg-primary-hover active:scale-95 cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                        Inquire
                      </button>
                      <a
                        href={`mailto:${agent.email}`}
                        className="inline-flex items-center justify-center rounded-full border border-outline-variant py-2.5 text-[11px] font-bold uppercase tracking-widest text-on-surface-variant transition-colors hover:border-primary/40 hover:text-primary"
                      >
                        Email
                      </a>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </section>
      )}

      {/* Spotlights */}
      <ScrollReveal>
        <section
          aria-labelledby="spotlight-heading"
          className="surface-card rounded-[32px] p-7 md:p-10 relative overflow-hidden"
        >
          <div
            className="absolute -top-20 right-0 w-72 h-72 rounded-full bg-secondary/10 blur-3xl pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-secondary">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Advisor spotlights
              </p>
              <h2 id="spotlight-heading" className="mt-2 text-headline-sm text-on-surface">
                Off-plan showcases
              </h2>
            </div>
            <span className="rounded-full border border-outline-variant px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-on-surface-muted">
              Invitation only
            </span>
          </div>

          <div className="relative mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {AGENT_SPOTLIGHTS.map((spot) => {
              const targetId = spotlightTarget(spot.agentName);
              return (
              <button
                key={spot.id}
                type="button"
                disabled={!targetId}
                onClick={() => targetId && onSelectPropertyBySpotlight(targetId)}
                aria-label={
                  targetId
                    ? `${spot.title} — view a listing by ${spot.agentName}`
                    : `${spot.title} by ${spot.agentName}`
                }
                className={`group surface-card rounded-2xl overflow-hidden text-left ${
                  targetId ? 'hover-lift cursor-pointer' : 'cursor-default'
                }`}
              >
                <div className="relative">
                  <SafeImage
                    src={spot.image}
                    alt={spot.title}
                    fallbackLabel={spot.title}
                    wrapperClassName="h-40 w-full"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-black/60 backdrop-blur-sm px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
                    {spot.area}
                  </span>
                </div>

                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-title-sm font-bold text-on-surface truncate">{spot.title}</p>
                    <p className="text-[13px] font-bold text-secondary mt-0.5">{spot.price}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="grid place-items-center w-8 h-8 rounded-full bg-primary-container text-on-primary-container text-[10px] font-extrabold">
                      {spot.agentInitials}
                    </span>
                    <span className="text-[11px] font-bold text-on-surface-variant truncate max-w-[72px]">
                      {spot.agentName.split(' ')[0]}
                    </span>
                  </div>
                </div>
              </button>
              );
            })}
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
