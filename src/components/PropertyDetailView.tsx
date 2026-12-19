import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bath,
  Bed,
  Building2,
  CalendarCheck,
  Check,
  Heart,
  Mail,
  MapPin,
  Maximize,
  MessageSquare,
  Phone,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Agent, Property, RecentTransaction } from '../types';
import { formatNumber, formatPKR, formatPricePerSqft, initialsOf, monthlyInstalment } from '../lib/format';
import SafeImage from './ui/SafeImage';
import PropertyCard from './ui/PropertyCard';
import { ScrollReveal } from './AnimatedSection';

interface PropertyDetailViewProps {
  property: Property;
  agent?: Agent;
  transactions: RecentTransaction[];
  relatedProperties: Property[];
  agents: Agent[];
  onBack: () => void;
  onSelectProperty: (propertyId: string) => void;
  onToggleInterest: (propertyId: string) => void;
}

type TabKey = 'overview' | 'amenities' | 'ledger';

const amenities = [
  'Fully automated HVAC system',
  'Infinity swimming pool',
  'Monitored CCTV and gated security',
  'Smart-appliance kitchen',
  'Covered basement parking',
  'Landscaped terrace gardens',
  'Dual back-up generators',
  'Imported marble flooring',
];

const timeSlots = ['10:00 AM', '12:00 PM', '03:00 PM', '05:30 PM'];

export default function PropertyDetailView({
  property,
  agent,
  transactions,
  relatedProperties,
  agents,
  onBack,
  onSelectProperty,
  onToggleInterest,
}: PropertyDetailViewProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [activeImage, setActiveImage] = useState(0);

  // Viewing form
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState(timeSlots[0]);

  // Affordability estimator
  const [downPaymentPct, setDownPaymentPct] = useState(30);
  const [tenureYears, setTenureYears] = useState(15);

  // Chat
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<
    Array<{ sender: 'user' | 'agent'; text: string; time: string }>
  >([]);

  const [shareLabel, setShareLabel] = useState('Share');

  const price = formatPKR(property.priceRaw, property.priceFormatted);
  const perSqft = formatPricePerSqft(property.priceRaw, property.sqft);

  // The seed data carries a single photo per listing; reuse related covers
  // so the gallery still gives a sense of the neighbourhood.
  const gallery = useMemo(() => {
    const others = relatedProperties
      .filter((p) => p.id !== property.id && p.city === property.city && p.image)
      .slice(0, 3)
      .map((p) => p.image);
    return [property.image, ...others].filter(Boolean);
  }, [property, relatedProperties]);

  const similar = useMemo(
    () =>
      relatedProperties
        .filter((p) => p.id !== property.id && (p.city === property.city || p.type === property.type))
        .slice(0, 3),
    [relatedProperties, property],
  );

  const agentById = useMemo(() => {
    const map = new Map<string, Agent>();
    agents.forEach((item) => map.set(item.id, item));
    return map;
  }, [agents]);

  useEffect(() => {
    setActiveImage(0);
    setActiveTab('overview');
    setIsScheduled(false);
    setChatHistory([
      {
        sender: 'agent',
        text: `Assalam-o-alaikum! I'm ${agent?.name || 'your listing advisor'} and I handle ${property.title}. Happy to answer anything — pricing, documents or a viewing slot.`,
        time: 'Just now',
      },
    ]);
  }, [property.id, property.title, agent?.name]);

  const financed = property.priceRaw * (1 - downPaymentPct / 100);
  const monthly = monthlyInstalment(financed, 16, tenureYears);

  const handleScheduleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!scheduleDate) return;
    setIsScheduled(true);
  };

  const handleSendMessage = (event: FormEvent) => {
    event.preventDefault();
    const text = chatMessage.trim();
    if (!text) return;

    setChatHistory((prev) => [...prev, { sender: 'user', text, time: 'Just now' }]);
    setChatMessage('');

    const replies = [
      `Thanks for reaching out. Let me confirm the current availability for ${property.title} and get back to you within the hour.`,
      `${property.address} is open for viewings this week. Would a morning or an evening slot suit you better?`,
      'Noted. I will coordinate with the owner and share the token and agreement details with you.',
    ];

    window.setTimeout(() => {
      setChatHistory((prev) => [
        ...prev,
        { sender: 'agent', text: replies[Math.floor(Math.random() * replies.length)], time: 'Just now' },
      ]);
    }, 1200);
  };

  const handleShare = async () => {
    const shareData = {
      title: property.title,
      text: `${property.title} — ${property.address} · ${price}`,
      url: window.location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
      await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
      setShareLabel('Link copied');
      window.setTimeout(() => setShareLabel('Share'), 2000);
    } catch {
      /* the user dismissed the share sheet — nothing to do */
    }
  };

  const keyFacts = [
    property.bedrooms > 0 && { icon: Bed, label: 'Bedrooms', value: `${property.bedrooms}` },
    property.bathrooms > 0 && { icon: Bath, label: 'Bathrooms', value: `${property.bathrooms}` },
    { icon: Maximize, label: 'Covered area', value: `${formatNumber(property.sqft)} sqft` },
    { icon: Building2, label: 'Type', value: property.type },
  ].filter(Boolean) as Array<{ icon: typeof Bed; label: string; value: string }>;

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: 'overview', label: 'Overview' },
    { key: 'amenities', label: 'Amenities' },
    { key: 'ledger', label: `Transaction ledger (${transactions.length})` },
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-5 md:px-10 pt-6 pb-12">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-full border border-outline-variant px-4 py-2 text-[11px] font-bold uppercase tracking-widest text-on-surface-variant transition-colors hover:text-primary hover:border-primary/40 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to listings
        </button>

        <nav
          aria-label="Breadcrumb"
          className="hidden md:flex items-center gap-2 text-[12px] text-on-surface-muted"
        >
          <span>Properties</span>
          <span aria-hidden="true">/</span>
          <span>{property.city}</span>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-primary truncate max-w-[220px]">{property.title}</span>
        </nav>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* ---------------- Main column ---------------- */}
        <div className="lg:col-span-2 space-y-6">
          {/* Gallery */}
          <ScrollReveal>
            <div className="space-y-3">
              <div className="relative rounded-[28px] overflow-hidden">
                <SafeImage
                  src={gallery[activeImage]}
                  alt={property.title}
                  fallbackLabel={property.title}
                  loading="eager"
                  wrapperClassName="h-[300px] sm:h-[420px] lg:h-[480px] w-full"
                  className="w-full h-full object-cover"
                />

                <div className="absolute top-5 left-5 flex flex-wrap gap-2">
                  {property.isPremium && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-widest text-on-secondary shadow-lg">
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" /> Premium
                    </span>
                  )}
                  <span className="rounded-full bg-black/55 backdrop-blur-sm px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-widest text-white">
                    {property.type}
                  </span>
                </div>

                <div className="absolute top-5 right-5 flex gap-2">
                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center gap-1.5 rounded-full bg-black/55 backdrop-blur-sm px-3.5 py-2 text-[11px] font-bold text-white transition-colors hover:bg-black/75 cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                    {shareLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleInterest(property.id)}
                    aria-pressed={!!property.hasUserShowedInterest}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-bold backdrop-blur-sm transition-colors cursor-pointer ${
                      property.hasUserShowedInterest
                        ? 'bg-error text-white'
                        : 'bg-black/55 text-white hover:bg-black/75'
                    }`}
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${property.hasUserShowedInterest ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                    {property.hasUserShowedInterest ? 'Saved' : 'Save'}
                  </button>
                </div>
              </div>

              {gallery.length > 1 && (
                <div className="flex gap-3 overflow-x-auto hide-scrollbar" role="group" aria-label="Property photos">
                  {gallery.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => setActiveImage(index)}
                      aria-label={`Show photo ${index + 1}`}
                      aria-current={index === activeImage}
                      className={`relative w-28 flex-shrink-0 rounded-2xl overflow-hidden transition-all cursor-pointer ${
                        index === activeImage
                          ? 'ring-2 ring-primary ring-offset-2 ring-offset-surface-dim'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      <SafeImage
                        src={image}
                        alt=""
                        wrapperClassName="h-20 w-full"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </ScrollReveal>

          {/* Headline block */}
          <ScrollReveal delay={0.05}>
            <div className="surface-card rounded-3xl p-6 md:p-8">
              <div className="flex flex-wrap items-start justify-between gap-5">
                <div className="min-w-0">
                  <h1 className="text-headline-md md:text-headline-lg text-on-surface">{property.title}</h1>
                  <p className="mt-2 flex items-center gap-2 text-body-md text-on-surface-variant">
                    <MapPin className="w-4 h-4 text-primary flex-shrink-0" aria-hidden="true" />
                    {property.address}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-headline-sm font-extrabold text-primary">{price}</p>
                  {perSqft && <p className="text-[12px] text-on-surface-muted mt-1">{perSqft}</p>}
                </div>
              </div>

              <dl className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
                {keyFacts.map(({ icon: Icon, label, value }) => (
                  <div
                    key={label}
                    className="rounded-2xl bg-surface-container-low border border-outline-variant p-4"
                  >
                    <Icon className="w-5 h-5 text-primary" aria-hidden="true" />
                    <dt className="mt-3 text-[10px] font-bold uppercase tracking-widest text-on-surface-muted">
                      {label}
                    </dt>
                    <dd className="mt-1 text-title-md font-bold text-on-surface">{value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6 flex flex-wrap items-center gap-4 pt-6 border-t border-outline-variant">
                <span className="inline-flex items-center gap-2 text-[12px] font-semibold text-success">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  Ownership verified
                </span>
                <span className="inline-flex items-center gap-2 text-[12px] font-semibold text-on-surface-variant">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-70" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
                  </span>
                  {property.interestedUsersCount} buyers interested
                </span>
              </div>
            </div>
          </ScrollReveal>

          {/* Tabs */}
          <ScrollReveal delay={0.08}>
            <div className="surface-card rounded-3xl overflow-hidden">
              <div
                className="flex gap-1 overflow-x-auto hide-scrollbar border-b border-outline-variant px-3 pt-3"
                role="tablist"
                aria-label="Property information"
              >
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    id={`tab-${tab.key}`}
                    aria-selected={activeTab === tab.key}
                    aria-controls={`panel-${tab.key}`}
                    onClick={() => setActiveTab(tab.key)}
                    className={`relative whitespace-nowrap rounded-t-xl px-5 py-3 text-[13px] font-bold transition-colors cursor-pointer ${
                      activeTab === tab.key
                        ? 'text-primary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {tab.label}
                    {activeTab === tab.key && (
                      <motion.span
                        layoutId="detail-tab"
                        className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-primary"
                      />
                    )}
                  </button>
                ))}
              </div>

              <div className="p-6 md:p-8">
                {activeTab === 'overview' && (
                  <div id="panel-overview" role="tabpanel" aria-labelledby="tab-overview" className="space-y-4">
                    <p className="text-body-lg text-on-surface-variant">
                      This {property.type.toLowerCase()} in {property.address} offers{' '}
                      {formatNumber(property.sqft)} square feet of covered space
                      {property.bedrooms > 0 ? ` across ${property.bedrooms} bedrooms` : ''}
                      {property.bathrooms > 0 ? ` and ${property.bathrooms} bathrooms` : ''}. Imported
                      finishes, full-height glazing and a considered layout make the most of the natural
                      light throughout the day.
                    </p>
                    <p className="text-body-md text-on-surface-variant">
                      The location puts schools, hospitals and the commercial district within a short
                      drive, while the gated sector keeps the street quiet. Documentation is clean and the
                      ownership record has been checked against the registry.
                    </p>
                  </div>
                )}

                {activeTab === 'amenities' && (
                  <ul
                    id="panel-amenities"
                    role="tabpanel"
                    aria-labelledby="tab-amenities"
                    className="grid sm:grid-cols-2 gap-3"
                  >
                    {amenities.map((item) => (
                      <li key={item} className="flex items-center gap-3">
                        <span className="grid place-items-center w-6 h-6 rounded-full bg-success-container text-on-success-container flex-shrink-0">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                        <span className="text-body-sm text-on-surface-variant">{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {activeTab === 'ledger' && (
                  <div id="panel-ledger" role="tabpanel" aria-labelledby="tab-ledger">
                    {transactions.length === 0 ? (
                      <p className="text-body-sm text-on-surface-variant">
                        No transactions have been recorded against this listing yet.
                      </p>
                    ) : (
                      <div className="overflow-x-auto -mx-2 px-2">
                        <table className="w-full text-left border-collapse">
                          <caption className="sr-only">Recorded transactions</caption>
                          <thead>
                            <tr className="text-[10px] font-extrabold uppercase tracking-widest text-on-surface-muted">
                              <th scope="col" className="pb-3 pr-4">ID</th>
                              <th scope="col" className="pb-3 pr-4">Buyer</th>
                              <th scope="col" className="pb-3 pr-4">Seller</th>
                              <th scope="col" className="pb-3 pr-4">Date</th>
                              <th scope="col" className="pb-3 text-right">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-outline-variant">
                            {transactions.map((record) => (
                              <tr key={record.id} className="text-body-sm">
                                <td className="py-3.5 pr-4 font-bold text-primary whitespace-nowrap">
                                  {record.id}
                                </td>
                                <td className="py-3.5 pr-4 text-on-surface">{record.buyer}</td>
                                <td className="py-3.5 pr-4 text-on-surface-variant">{record.seller}</td>
                                <td className="py-3.5 pr-4 text-on-surface-variant whitespace-nowrap">
                                  {record.date}
                                </td>
                                <td className="py-3.5 text-right">
                                  <span
                                    className={`inline-block rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                                      record.status === 'Sold'
                                        ? 'bg-success-container text-on-success-container'
                                        : record.status === 'Pending'
                                          ? 'bg-warning-container text-on-warning-container'
                                          : 'bg-primary-container text-on-primary-container'
                                    }`}
                                  >
                                    {record.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* ---------------- Sidebar ---------------- */}
        <div className="lg:col-span-1">
          <div className="space-y-6 lg:sticky lg:top-24">
            {/* Agent */}
            {agent && (
              <ScrollReveal delay={0.05}>
                <div className="surface-card rounded-3xl p-6">
                  <h2 className="text-[10px] font-extrabold uppercase tracking-widest text-on-surface-muted">
                    Listing advisor
                  </h2>

                  <div className="mt-4 flex items-center gap-4">
                    <span className="grid place-items-center w-16 h-16 rounded-2xl bg-primary-container text-on-primary-container text-lg font-extrabold overflow-hidden flex-shrink-0">
                      {agent.image ? (
                        <SafeImage
                          src={agent.image}
                          alt=""
                          wrapperClassName="w-16 h-16"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        initialsOf(agent.name)
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-title-lg font-bold text-on-surface truncate">{agent.name}</p>
                      <span className="mt-1 inline-block rounded-full bg-surface-container px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                        Licence {agent.license}
                      </span>
                    </div>
                  </div>

                  <ul className="mt-5 space-y-3 text-body-sm text-on-surface-variant">
                    <li className="flex items-center gap-3">
                      <Phone className="w-4 h-4 text-primary flex-shrink-0" aria-hidden="true" />
                      <a href={`tel:${agent.phone.replace(/\s/g, '')}`} className="hover:text-primary">
                        {agent.phone}
                      </a>
                    </li>
                    <li className="flex items-center gap-3">
                      <Mail className="w-4 h-4 text-primary flex-shrink-0" aria-hidden="true" />
                      <a href={`mailto:${agent.email}`} className="truncate hover:text-primary">
                        {agent.email}
                      </a>
                    </li>
                  </ul>

                  <div className="mt-6 grid gap-3">
                    <button
                      type="button"
                      onClick={() => setIsChatOpen(true)}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-primary py-3.5 text-[11px] font-bold uppercase tracking-widest text-on-primary transition-colors hover:bg-primary-hover active:scale-95 cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4" aria-hidden="true" />
                      Message advisor
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleInterest(property.id)}
                      className={`inline-flex items-center justify-center gap-2 rounded-full border py-3.5 text-[11px] font-bold uppercase tracking-widest transition-colors cursor-pointer ${
                        property.hasUserShowedInterest
                          ? 'border-error/40 bg-error-container text-on-error-container'
                          : 'border-outline-variant text-on-surface-variant hover:border-primary/40 hover:text-primary'
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 ${property.hasUserShowedInterest ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                      {property.hasUserShowedInterest ? 'Saved to shortlist' : 'Register interest'}
                    </button>
                  </div>
                </div>
              </ScrollReveal>
            )}

            {/* Viewing */}
            <ScrollReveal delay={0.1}>
              <div className="surface-card rounded-3xl p-6">
                <h2 className="text-title-md font-bold text-on-surface">Book a private viewing</h2>

                {isScheduled ? (
                  <div className="mt-4 rounded-2xl bg-success-container p-5 text-center">
                    <CalendarCheck
                      className="w-7 h-7 mx-auto text-on-success-container"
                      aria-hidden="true"
                    />
                    <p className="mt-3 font-bold text-on-success-container">Viewing requested</p>
                    <p className="mt-1 text-[13px] text-on-success-container/85">
                      {scheduleDate} at {scheduleTime}
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsScheduled(false)}
                      className="mt-3 text-[11px] font-bold uppercase tracking-widest text-on-success-container underline cursor-pointer"
                    >
                      Change slot
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleScheduleSubmit} className="mt-4 space-y-4">
                    <div>
                      <label
                        htmlFor="viewing-date"
                        className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-muted mb-2"
                      >
                        Preferred date
                      </label>
                      <input
                        id="viewing-date"
                        type="date"
                        required
                        value={scheduleDate}
                        min={new Date().toISOString().split('T')[0]}
                        onChange={(event) => setScheduleDate(event.target.value)}
                        className="w-full rounded-xl border border-outline-variant bg-surface-container-low px-4 py-3 text-body-sm text-on-surface focus:border-primary focus:outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-muted mb-2">
                        Preferred time
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {timeSlots.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setScheduleTime(slot)}
                            aria-pressed={scheduleTime === slot}
                            className={`rounded-xl py-2.5 text-[13px] font-semibold transition-all cursor-pointer ${
                              scheduleTime === slot
                                ? 'bg-primary text-on-primary'
                                : 'border border-outline-variant text-on-surface-variant hover:border-primary/40 hover:text-primary'
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full rounded-full bg-primary py-3.5 text-[11px] font-bold uppercase tracking-widest text-on-primary transition-colors hover:bg-primary-hover active:scale-95 cursor-pointer"
                    >
                      Request viewing
                    </button>
                  </form>
                )}
              </div>
            </ScrollReveal>

            {/* Affordability */}
            <ScrollReveal delay={0.15}>
              <div className="surface-card rounded-3xl p-6">
                <h2 className="text-title-md font-bold text-on-surface">Affordability estimate</h2>
                <p className="mt-1 text-[12px] text-on-surface-muted">
                  Indicative only, at 16% a year. Your bank's terms will differ.
                </p>

                <div className="mt-5 space-y-5">
                  <div>
                    <div className="flex items-baseline justify-between mb-2">
                      <label
                        htmlFor="down-payment"
                        className="text-[10px] font-bold uppercase tracking-widest text-on-surface-muted"
                      >
                        Down payment
                      </label>
                      <span className="text-sm font-bold text-primary tabular-nums">
                        {downPaymentPct}%
                      </span>
                    </div>
                    <input
                      id="down-payment"
                      type="range"
                      min={10}
                      max={80}
                      step={5}
                      value={downPaymentPct}
                      onChange={(event) => setDownPaymentPct(Number(event.target.value))}
                      className="w-full cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between mb-2">
                      <label
                        htmlFor="tenure"
                        className="text-[10px] font-bold uppercase tracking-widest text-on-surface-muted"
                      >
                        Tenure
                      </label>
                      <span className="text-sm font-bold text-primary tabular-nums">
                        {tenureYears} years
                      </span>
                    </div>
                    <input
                      id="tenure"
                      type="range"
                      min={5}
                      max={25}
                      step={1}
                      value={tenureYears}
                      onChange={(event) => setTenureYears(Number(event.target.value))}
                      className="w-full cursor-pointer"
                    />
                  </div>
                </div>

                <div className="mt-5 rounded-2xl bg-primary-container p-4 flex items-baseline justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-on-primary-container">
                    Per month
                  </span>
                  <span className="text-title-lg font-extrabold text-on-primary-container tabular-nums">
                    {formatPKR(Math.round(monthly))}
                  </span>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>

      {/* Similar */}
      {similar.length > 0 && (
        <section className="mt-16" aria-labelledby="similar-heading">
          <h2 id="similar-heading" className="text-headline-sm text-on-surface">
            Similar properties
          </h2>
          <p className="mt-2 text-body-md text-on-surface-variant">
            Other listings in {property.city} that buyers also looked at.
          </p>

          <div className="mt-6 grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            {similar.map((item, index) => (
              <PropertyCard
                key={item.id}
                property={item}
                agent={agentById.get(item.agentId)}
                onSelect={onSelectProperty}
                onToggleInterest={onToggleInterest}
                index={index}
              />
            ))}
          </div>
        </section>
      )}

      {/* Chat modal */}
      <AnimatePresence>
        {isChatOpen && (
          <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsChatOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              aria-hidden="true"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`Chat with ${agent?.name ?? 'the listing advisor'}`}
              initial={{ opacity: 0, y: 40, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 40, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full sm:max-w-lg h-[85vh] sm:h-[32rem] bg-surface rounded-t-3xl sm:rounded-3xl border border-outline-variant shadow-2xl flex flex-col overflow-hidden"
            >
              <header className="flex items-center justify-between gap-3 px-5 py-4 border-b border-outline-variant">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="grid place-items-center w-10 h-10 rounded-full bg-primary-container text-on-primary-container text-xs font-extrabold overflow-hidden flex-shrink-0">
                    {agent?.image ? (
                      <SafeImage
                        src={agent.image}
                        alt=""
                        wrapperClassName="w-10 h-10 rounded-full"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      initialsOf(agent?.name)
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-on-surface truncate">
                      {agent?.name ?? 'Listing advisor'}
                    </span>
                    <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-success">
                      <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                      Online
                    </span>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsChatOpen(false)}
                  aria-label="Close chat"
                  className="grid place-items-center w-9 h-9 rounded-full border border-outline-variant text-on-surface-variant hover:text-on-surface cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </header>

              <div className="flex-grow overflow-y-auto p-5 space-y-4 bg-surface-container-low">
                {chatHistory.map((item, index) => (
                  <div
                    key={index}
                    className={`flex flex-col ${item.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-body-sm leading-relaxed ${
                        item.sender === 'user'
                          ? 'bg-primary text-on-primary rounded-br-md'
                          : 'bg-surface text-on-surface border border-outline-variant rounded-bl-md'
                      }`}
                    >
                      {item.text}
                    </div>
                    <span className="mt-1 px-1 text-[10px] font-bold uppercase tracking-wider text-on-surface-muted">
                      {item.time}
                    </span>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleSendMessage}
                className="flex gap-2 p-4 border-t border-outline-variant bg-surface"
              >
                <label htmlFor="chat-input" className="sr-only">
                  Message
                </label>
                <input
                  id="chat-input"
                  type="text"
                  value={chatMessage}
                  onChange={(event) => setChatMessage(event.target.value)}
                  placeholder="Ask about pricing, documents or a viewing…"
                  className="flex-grow rounded-full border border-outline-variant bg-surface-container-low px-5 py-3 text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none transition-colors"
                />
                <button
                  type="submit"
                  aria-label="Send message"
                  className="grid place-items-center w-12 h-12 flex-shrink-0 rounded-full bg-primary text-on-primary transition-colors hover:bg-primary-hover active:scale-90 cursor-pointer"
                >
                  <Send className="w-5 h-5" aria-hidden="true" />
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
