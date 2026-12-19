import { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Handshake,
  MapPin,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { Agent, Property } from '../types';
import { formatPKR } from '../lib/format';
import { useCountUp } from '../hooks/useCountUp';
import { ScrollReveal } from './AnimatedSection';
import PropertyCard from './ui/PropertyCard';
import SafeImage from './ui/SafeImage';

interface HomeViewProps {
  properties: Property[];
  agents: Agent[];
  onSelectProperty: (propertyId: string) => void;
  onToggleInterest: (propertyId: string) => void;
  onSearch: (city: string, type: string, price: string) => void;
  onNavigate: (screen: 'Properties' | 'Agents' | 'Login') => void;
}

/* ------------------------------------------------------------------ */

function StatCounter({
  value,
  suffix,
  label,
  icon: Icon,
}: {
  value: number;
  suffix: string;
  label: string;
  icon: typeof Building2;
}) {
  const { ref, value: animated } = useCountUp(value);

  return (
    <div className="flex items-center gap-4 px-5 py-4">
      <span className="grid place-items-center w-11 h-11 rounded-2xl bg-primary-container text-on-primary-container flex-shrink-0">
        <Icon className="w-5 h-5" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span ref={ref} className="block text-headline-sm font-extrabold text-on-surface tabular-nums">
          {Math.round(animated).toLocaleString('en-PK')}
          {suffix}
        </span>
        <span className="block text-[11px] font-bold uppercase tracking-widest text-on-surface-muted mt-0.5">
          {label}
        </span>
      </span>
    </div>
  );
}

const valueProps = [
  {
    icon: ShieldCheck,
    title: 'Verified listings only',
    body: 'Every property is matched against its ownership and transaction record before it goes live.',
  },
  {
    icon: Handshake,
    title: 'A licensed advisor on each deal',
    body: 'You always know who you are dealing with — name, licence number and track record up front.',
  },
  {
    icon: TrendingUp,
    title: 'Transparent pricing',
    body: 'Prices are quoted in Crore and per-square-foot, so you can compare listings at a glance.',
  },
  {
    icon: Sparkles,
    title: 'Private viewings',
    body: 'Book a slot with the listing advisor directly from the property page — no call centre.',
  },
];

const steps = [
  { number: '01', title: 'Search', body: 'Filter by city, type, budget and size until the shortlist is yours.' },
  { number: '02', title: 'Shortlist', body: 'Save the homes you like and let the assigned advisor know you are interested.' },
  { number: '03', title: 'Visit & close', body: 'Book a private viewing, review the ledger, and complete the paperwork.' },
];

const testimonials = [
  {
    quote:
      'I compared four portals before this one. EstateElite was the only place where the advisor’s licence number was right there on the listing.',
    name: 'Bilal Ahmad',
    role: 'Bought in DHA Phase 6, Lahore',
  },
  {
    quote:
      'Listed our Gulberg apartment on a Monday and had three serious viewings by the weekend. The dashboard made it easy to track every inquiry.',
    name: 'Nadia Qureshi',
    role: 'Seller, Gulberg III',
  },
  {
    quote:
      'The per-square-foot pricing saved me hours. I could finally tell which Islamabad listings were actually worth the asking price.',
    name: 'Usman Tariq',
    role: 'Investor, Islamabad',
  },
];

/* ------------------------------------------------------------------ */

export default function HomeView({
  properties,
  agents,
  onSelectProperty,
  onToggleInterest,
  onSearch,
  onNavigate,
}: HomeViewProps) {
  const shouldReduceMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [selectedCity, setSelectedCity] = useState('Select City');
  const [selectedType, setSelectedType] = useState('Property Type');
  const [selectedPrice, setSelectedPrice] = useState('Price Range');

  const featured = useMemo(() => {
    const premium = properties.filter((p) => p.isPremium || p.priceRaw >= 100_000_000);
    return (premium.length >= 3 ? premium : properties).slice(0, 9);
  }, [properties]);

  const heroImages = useMemo(() => featured.slice(0, 3), [featured]);

  const cityStats = useMemo(() => {
    const cities: Array<{ name: 'Lahore' | 'Islamabad'; blurb: string }> = [
      { name: 'Lahore', blurb: 'DHA, Gulberg, Bahria Town' },
      { name: 'Islamabad', blurb: 'F-7, E-11, Bahria Enclave' },
    ];
    return cities.map((city) => {
      const matches = properties.filter((p) => p.city === city.name);
      const lowest = matches.reduce(
        (min, p) => (p.priceRaw > 0 && p.priceRaw < min ? p.priceRaw : min),
        Number.POSITIVE_INFINITY,
      );
      return {
        ...city,
        count: matches.length,
        from: Number.isFinite(lowest) ? formatPKR(lowest) : null,
        image: matches[0]?.image,
      };
    });
  }, [properties]);

  const agentById = useMemo(() => {
    const map = new Map<string, Agent>();
    agents.forEach((agent) => map.set(agent.id, agent));
    return map;
  }, [agents]);

  const scrollTrack = (direction: 'prev' | 'next') => {
    const node = trackRef.current;
    if (!node) return;
    const card = node.querySelector<HTMLElement>('[data-card]');
    const amount = card ? card.offsetWidth + 24 : node.clientWidth * 0.8;
    node.scrollBy({ left: direction === 'next' ? amount : -amount, behavior: 'smooth' });
  };

  return (
    <div className="overflow-x-hidden">
      {/* ================= HERO ================= */}
      <section className="relative aurora isolate">
        <div className="absolute inset-0 dot-grid pointer-events-none" aria-hidden="true" />

        <div className="relative mx-auto max-w-[1440px] px-5 md:px-10 pt-10 pb-16 md:pt-16 md:pb-24">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            {/* Copy */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 text-center lg:text-left"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary-container/60 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-widest text-on-primary-container">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                {properties.length} verified listings live
              </span>

              <h1 className="mt-5 text-display-sm md:text-display-lg text-on-surface">
                Find a home worth
                <span className="text-gradient"> coming back to</span>
              </h1>

              <p className="mt-5 text-body-lg text-on-surface-variant max-w-xl mx-auto lg:mx-0">
                Curated houses, apartments and commercial spaces across Lahore and Islamabad — each one
                verified, priced transparently and handled by a licensed advisor.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('Properties')}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-bold text-on-primary shadow-[var(--shadow-glow)] transition-all hover:bg-primary-hover active:scale-95 cursor-pointer"
                >
                  Browse properties
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('Agents')}
                  className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface px-7 py-3.5 text-sm font-bold text-on-surface transition-all hover:border-primary/40 hover:text-primary active:scale-95 cursor-pointer"
                >
                  Meet our advisors
                </button>
              </div>

              {/* Social proof */}
              <div className="mt-8 flex items-center justify-center lg:justify-start gap-4">
                <div className="flex -space-x-3">
                  {agents.slice(0, 4).map((agent) => (
                    <SafeImage
                      key={agent.id}
                      src={agent.image}
                      alt=""
                      wrapperClassName="w-10 h-10 rounded-full ring-2 ring-surface"
                      className="w-full h-full object-cover"
                    />
                  ))}
                </div>
                <div className="text-left">
                  <div className="flex items-center gap-0.5 text-secondary" aria-hidden="true">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star key={index} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-[12px] text-on-surface-variant font-medium mt-1">
                    Rated 4.9/5 by 2,500+ buyers and sellers
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Image collage */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 relative"
            >
              <div className="grid grid-cols-5 grid-rows-6 gap-3 h-[380px] sm:h-[460px]">
                <div className="col-span-3 row-span-6 rounded-[28px] overflow-hidden shadow-[var(--shadow-lifted)]">
                  <SafeImage
                    src={heroImages[0]?.image}
                    alt={heroImages[0]?.title ?? 'Featured property'}
                    fallbackLabel={heroImages[0]?.title}
                    loading="eager"
                    wrapperClassName="w-full h-full"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="col-span-2 row-span-3 rounded-[24px] overflow-hidden shadow-[var(--shadow-soft)]">
                  <SafeImage
                    src={heroImages[1]?.image}
                    alt={heroImages[1]?.title ?? 'Featured property'}
                    fallbackLabel={heroImages[1]?.title}
                    loading="eager"
                    wrapperClassName="w-full h-full"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="col-span-2 row-span-3 rounded-[24px] overflow-hidden shadow-[var(--shadow-soft)]">
                  <SafeImage
                    src={heroImages[2]?.image}
                    alt={heroImages[2]?.title ?? 'Featured property'}
                    fallbackLabel={heroImages[2]?.title}
                    wrapperClassName="w-full h-full"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Floating price badge */}
              {heroImages[0] && (
                <div className="absolute -bottom-5 left-4 sm:left-6 glass-card rounded-2xl px-4 py-3 flex items-center gap-3 animate-float">
                  <span className="grid place-items-center w-9 h-9 rounded-xl bg-secondary-container text-on-secondary-container flex-shrink-0">
                    <Building2 className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-muted">
                      Featured today
                    </span>
                    <span className="block text-sm font-extrabold text-on-surface">
                      {formatPKR(heroImages[0].priceRaw, heroImages[0].priceFormatted)}
                    </span>
                  </span>
                </div>
              )}
            </motion.div>
          </div>

          {/* ================= SEARCH ================= */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mt-14 md:mt-20"
          >
            <form
              onSubmit={(event) => {
                event.preventDefault();
                onSearch(selectedCity, selectedType, selectedPrice);
              }}
              className="surface-card rounded-[28px] md:rounded-full p-2.5 flex flex-col md:flex-row md:items-center gap-2 shadow-[var(--shadow-lifted)]"
            >
              {[
                {
                  id: 'hero-city',
                  label: 'City',
                  icon: MapPin,
                  value: selectedCity,
                  onChange: setSelectedCity,
                  options: ['Select City', 'Lahore', 'Islamabad'],
                  render: (option: string) => option,
                },
                {
                  id: 'hero-type',
                  label: 'Property type',
                  icon: Building2,
                  value: selectedType,
                  onChange: setSelectedType,
                  options: ['Property Type', 'House', 'Apartment', 'Commercial'],
                  render: (option: string) =>
                    option === 'House'
                      ? 'House / Villa'
                      : option === 'Apartment'
                        ? 'Apartment'
                        : option === 'Commercial'
                          ? 'Commercial space'
                          : option,
                },
                {
                  id: 'hero-price',
                  label: 'Budget',
                  icon: CreditCard,
                  value: selectedPrice,
                  onChange: setSelectedPrice,
                  options: ['Price Range', '50M-100M', '100M-300M', '300M+'],
                  render: (option: string) =>
                    option === '50M-100M'
                      ? 'Up to 10 Cr'
                      : option === '100M-300M'
                        ? '10 – 30 Cr'
                        : option === '300M+'
                          ? '30 Cr and above'
                          : option,
                },
              ].map(({ id, label, icon: Icon, value, onChange, options, render }, index) => (
                <div
                  key={id}
                  className={`flex-1 flex items-center gap-3 px-4 py-2 min-w-0 ${
                    index < 2 ? 'md:border-r md:border-outline-variant' : ''
                  }`}
                >
                  <Icon className="w-5 h-5 text-primary flex-shrink-0" aria-hidden="true" />
                  <div className="flex-1 min-w-0">
                    <label
                      htmlFor={id}
                      className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-muted"
                    >
                      {label}
                    </label>
                    <select
                      id={id}
                      value={value}
                      onChange={(event) => onChange(event.target.value)}
                      className="w-full bg-transparent border-none p-0 text-body-md font-semibold text-on-surface focus:outline-none cursor-pointer"
                    >
                      {options.map((option) => (
                        <option key={option} value={option} className="bg-surface text-on-surface">
                          {render(option)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}

              <button
                type="submit"
                className="flex items-center justify-center gap-2 rounded-full bg-primary px-8 py-4 text-sm font-bold text-on-primary transition-all hover:bg-primary-hover active:scale-95 cursor-pointer md:flex-shrink-0"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                Search
              </button>
            </form>
          </motion.div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* ================= STATS ================= */}
        <ScrollReveal>
          <div className="surface-card rounded-3xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-outline-variant">
            <StatCounter value={3200} suffix="+" label="Properties listed" icon={Building2} />
            <StatCounter value={250} suffix="+" label="Licensed advisors" icon={Users} />
            <StatCounter value={2500} suffix="+" label="Deals closed" icon={Handshake} />
            <StatCounter value={2} suffix="" label="Cities covered" icon={MapPin} />
          </div>
        </ScrollReveal>

        {/* ================= CITIES ================= */}
        <section className="mt-20" aria-labelledby="cities-heading">
          <ScrollReveal>
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-widest text-primary">Where we operate</p>
              <h2 id="cities-heading" className="mt-2 text-headline-lg text-on-surface">
                Two cities, deeply covered
              </h2>
              <p className="mt-3 text-body-md text-on-surface-variant">
                Rather than thin coverage everywhere, we know Lahore and Islamabad street by street.
              </p>
            </div>
          </ScrollReveal>

          <div className="mt-8 grid md:grid-cols-2 gap-6">
            {cityStats.map((city, index) => (
              <ScrollReveal key={city.name} delay={index * 0.08}>
                <button
                  type="button"
                  onClick={() => onSearch(city.name, 'Property Type', 'Price Range')}
                  className="group relative w-full h-56 rounded-3xl overflow-hidden text-left cursor-pointer hover-lift"
                >
                  <SafeImage
                    src={city.image}
                    alt=""
                    fallbackLabel={city.name}
                    wrapperClassName="absolute inset-0"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <span
                    className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent"
                    aria-hidden="true"
                  />
                  <span className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-4">
                    <span>
                      <span className="block text-headline-sm font-extrabold text-white">{city.name}</span>
                      <span className="block text-[13px] text-white/75 mt-1">{city.blurb}</span>
                      <span className="mt-3 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-white/90">
                        {city.count} listings
                        {city.from && <span className="text-secondary">from {city.from}</span>}
                      </span>
                    </span>
                    <span className="grid place-items-center w-11 h-11 rounded-full bg-white/15 backdrop-blur-sm text-white transition-transform group-hover:translate-x-1">
                      <ArrowRight className="w-5 h-5" aria-hidden="true" />
                    </span>
                  </span>
                </button>
              </ScrollReveal>
            ))}
          </div>
        </section>

        {/* ================= FEATURED ================= */}
        <section className="mt-20" aria-labelledby="featured-heading">
          <ScrollReveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-[11px] font-bold uppercase tracking-widest text-secondary">
                  Handpicked this week
                </p>
                <h2 id="featured-heading" className="mt-2 text-headline-lg text-on-surface">
                  Featured properties
                </h2>
                <p className="mt-3 text-body-md text-on-surface-variant">
                  The listings our advisors are getting the most questions about right now.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollTrack('prev')}
                  aria-label="Previous properties"
                  className="grid place-items-center w-11 h-11 rounded-full border border-outline-variant bg-surface text-on-surface-variant hover:text-primary hover:border-primary/40 transition-colors active:scale-90 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTrack('next')}
                  aria-label="Next properties"
                  className="grid place-items-center w-11 h-11 rounded-full border border-outline-variant bg-surface text-on-surface-variant hover:text-primary hover:border-primary/40 transition-colors active:scale-90 cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('Properties')}
                  className="hidden sm:inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:gap-2.5 transition-all cursor-pointer"
                >
                  View all
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </ScrollReveal>

          {featured.length === 0 ? (
            <p className="mt-8 surface-card rounded-3xl p-10 text-center text-body-md text-on-surface-variant">
              No featured listings just yet — check back shortly.
            </p>
          ) : (
            <div
              ref={trackRef}
              className="mt-8 flex gap-6 overflow-x-auto hide-scrollbar snap-x snap-mandatory pb-2"
            >
              {featured.map((property, index) => (
                <div
                  key={property.id}
                  data-card
                  className="snap-start flex-shrink-0 w-[calc(100vw-3.5rem)] sm:w-[22rem] lg:w-[24rem]"
                >
                  <PropertyCard
                    property={property}
                    agent={agentById.get(property.agentId)}
                    onSelect={onSelectProperty}
                    onToggleInterest={onToggleInterest}
                    index={index}
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ================= VALUE PROPS ================= */}
        <section className="mt-20" aria-labelledby="why-heading">
          <ScrollReveal>
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-widest text-primary">Why EstateElite</p>
              <h2 id="why-heading" className="mt-2 text-headline-lg text-on-surface">
                Property hunting without the guesswork
              </h2>
            </div>
          </ScrollReveal>

          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {valueProps.map((item, index) => (
              <ScrollReveal key={item.title} delay={index * 0.06}>
                <div className="surface-card rounded-3xl p-6 h-full hover-lift">
                  <span className="grid place-items-center w-12 h-12 rounded-2xl bg-primary-container text-on-primary-container">
                    <item.icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-title-md font-bold text-on-surface">{item.title}</h3>
                  <p className="mt-2 text-body-sm text-on-surface-variant">{item.body}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </section>

        {/* ================= HOW IT WORKS ================= */}
        <section className="mt-20" aria-labelledby="steps-heading">
          <ScrollReveal>
            <div className="surface-card rounded-[32px] p-8 md:p-12 relative overflow-hidden">
              <div
                className="absolute -top-24 -right-16 w-72 h-72 rounded-full bg-primary/10 blur-3xl pointer-events-none"
                aria-hidden="true"
              />
              <div className="relative">
                <p className="text-[11px] font-bold uppercase tracking-widest text-secondary">
                  Three simple steps
                </p>
                <h2 id="steps-heading" className="mt-2 text-headline-lg text-on-surface max-w-xl">
                  From first search to signed papers
                </h2>

                <ol className="mt-10 grid md:grid-cols-3 gap-8">
                  {steps.map((step) => (
                    <li key={step.number} className="relative">
                      <span className="text-display-sm font-extrabold text-primary/15 leading-none">
                        {step.number}
                      </span>
                      <h3 className="mt-2 text-title-lg font-bold text-on-surface">{step.title}</h3>
                      <p className="mt-2 text-body-sm text-on-surface-variant max-w-xs">{step.body}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </ScrollReveal>
        </section>

        {/* ================= TESTIMONIALS ================= */}
        <section className="mt-20" aria-labelledby="testimonials-heading">
          <ScrollReveal>
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-widest text-primary">Client stories</p>
              <h2 id="testimonials-heading" className="mt-2 text-headline-lg text-on-surface">
                What buyers and sellers say
              </h2>
            </div>
          </ScrollReveal>

          <div className="mt-8 grid md:grid-cols-3 gap-6">
            {testimonials.map((item, index) => (
              <ScrollReveal key={item.name} delay={index * 0.08}>
                <figure className="surface-card rounded-3xl p-7 h-full flex flex-col">
                  <Quote className="w-7 h-7 text-primary/30" aria-hidden="true" />
                  <blockquote className="mt-4 text-body-md text-on-surface flex-grow">
                    {item.quote}
                  </blockquote>
                  <figcaption className="mt-6 pt-5 border-t border-outline-variant">
                    <span className="block text-sm font-bold text-on-surface">{item.name}</span>
                    <span className="block text-[12px] text-on-surface-muted mt-0.5">{item.role}</span>
                  </figcaption>
                </figure>
              </ScrollReveal>
            ))}
          </div>
        </section>

        {/* ================= CTA ================= */}
        <ScrollReveal className="mt-20">
          <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-primary via-primary to-[#1e3a8a] px-8 py-14 md:px-16 md:py-20 text-center">
            <div
              className="absolute -top-20 -left-10 w-72 h-72 rounded-full bg-white/10 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="absolute -bottom-24 -right-10 w-80 h-80 rounded-full bg-gold/25 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative">
              <h2 className="text-headline-lg md:text-display-sm font-extrabold text-white max-w-2xl mx-auto">
                Have a property to list?
              </h2>
              <p className="mt-4 text-body-lg text-white/80 max-w-xl mx-auto">
                Create an account, add your listing in under two minutes, and let verified buyers come to
                you.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('Login')}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm font-bold text-primary transition-all hover:bg-white/90 active:scale-95 cursor-pointer"
                >
                  List your property
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('Agents')}
                  className="inline-flex items-center gap-2 rounded-full border border-white/35 px-8 py-3.5 text-sm font-bold text-white transition-all hover:bg-white/10 active:scale-95 cursor-pointer"
                >
                  Talk to an advisor
                </button>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
}
