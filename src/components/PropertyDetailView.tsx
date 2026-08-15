import { useState, FormEvent } from 'react';
import { ChevronLeft, MapPin, Bed, Bath, Maximize, Clock, ShieldCheck, Mail, Phone, MessageSquare, Calendar, Sparkles } from 'lucide-react';
import { Property, Agent, RecentTransaction } from '../types';
import { ScrollReveal, DynamicHoverCard, TouchButton, PageStaggerContainer, PageStaggerItem } from './AnimatedSection';

interface PropertyDetailViewProps {
  property: Property;
  agent?: Agent;
  transactions: RecentTransaction[];
  onBack: () => void;
  onToggleInterest: (propertyId: string) => void;
}

export default function PropertyDetailView({
  property,
  agent,
  transactions,
  onBack,
  onToggleInterest,
}: PropertyDetailViewProps) {
  // Booking viewing calendar visual states
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('11:00 AM');
  
  // Dialog / Chat state
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{ sender: 'user' | 'agent'; text: string; time: string }>>([
    { sender: 'agent', text: `As-salamu alaykum! I'm ${agent?.name || 'an expert representative'}, the designated elite advisor for ${property.title}. How may I assist you today?`, time: 'Just now' }
  ]);

  const handleScheduleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!scheduleDate) return;
    setIsScheduled(true);
  };

  const handleSendMessage = (e: FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    
    const userMsg = { sender: 'user' as const, text: chatMessage, time: 'Just now' };
    setChatHistory(prev => [...prev, userMsg]);
    setChatMessage('');

    // Simulate Agent quick professional reply
    setTimeout(() => {
      const replies = [
        `Thank you for your interest! I will review the listing schedule for ${property.title} and reach out to you within 30 minutes. Let me know if you would like me to call you first.`,
        `Understood. The property located at ${property.address} is open for direct elite tours. Would you prefer a corporate morning tour or an afternoon sunset view?`,
        `Perfect! I've received your query. Let me coordinate with the seller and we can organize the token/agreement files immediately.`
      ];
      const randomReply = replies[Math.floor(Math.random() * replies.length)];
      setChatHistory(prev => [...prev, { sender: 'agent', text: randomReply, time: 'Just now' }]);
    }, 1500);
  };

  // Static list of luxury amenities customized by property type
  const amenities = [
    'Fully Automated HVAC System',
    'Infinity Swimming Pool Access',
    'High-Contrast Security Cams',
    'Custom Kitchen fitted with Smart Appliances',
    'Dedicated Basement Luxury Parking',
    'Aesthetic Landscaped Terrace Gardens',
    'Back-up Dual Generator Grid',
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-16 pt-8 pb-12 overflow-x-hidden">
      {/* Return Head Links */}
      <PageStaggerContainer className="flex justify-between items-center mb-8">
        <PageStaggerItem>
          <TouchButton
            onClick={onBack}
            type="button"
            className="flex items-center gap-2 hover:text-primary transition-colors text-on-surface-variant font-bold text-xs uppercase tracking-widest cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" /> Back to Properties
          </TouchButton>
        </PageStaggerItem>
        
        <PageStaggerItem className="hidden md:flex items-center gap-2 text-on-surface-variant text-xs font-sans">
          <span>Properties</span>
          <span>&gt;</span>
          <span className="truncate max-w-[200px]">{property.city}</span>
          <span>&gt;</span>
          <span className="text-primary font-semibold truncate max-w-[200px]">{property.title}</span>
        </PageStaggerItem>
      </PageStaggerContainer>

      {/* Main Grid Hero Info */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        {/* Left Column: Cover Asset and Details */}
        <div className="lg:col-span-2 space-y-8 text-left">
          {/* Banner Graphic Frame with Price absolute tag */}
          <ScrollReveal>
            <div className="relative h-[480px] rounded-3xl overflow-hidden shadow-2xl group border border-slate-200/10 bg-slate-900">
              <img
                alt={property.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                src={property.image}
                referrerPolicy="no-referrer"
              />
              {property.isPremium && (
                <div className="absolute top-6 left-6 bg-secondary text-on-secondary px-4 py-1.5 rounded-full font-bold text-xs tracking-widest flex items-center gap-1.5 shadow-xl select-none uppercase">
                  <Sparkles className="w-4 h-4 text-on-secondary" /> PREMIUM SELECTION
                </div>
              )}
              <div className="absolute bottom-6 right-6 bg-surface/90 backdrop-blur-md px-6 py-3 rounded-2xl flex flex-col items-end border border-white/10 shadow-lg">
                <span className="text-[10px] text-on-surface-variant font-bold tracking-widest uppercase">EXCLUSIVITY RATING</span>
                <span className="text-2xl text-primary font-bold">{property.priceFormatted}</span>
              </div>
            </div>
          </ScrollReveal>

          {/* Heading metadata block */}
          <ScrollReveal delay={0.1}>
            <div className="glass-card p-8 rounded-3xl border border-white/5 space-y-4">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h1 className="font-sans text-3xl md:text-4xl font-extrabold text-on-surface mb-2">{property.title}</h1>
                  <div className="flex items-center gap-2 text-on-surface-variant font-sans">
                    <MapPin className="text-primary w-5 h-5 flex-shrink-0" />
                    <span>{property.address}</span>
                  </div>
                </div>

                {/* Pulsing Interest circle indicators */}
                <div className="flex items-center gap-3 bg-white/5 border border-white/10 px-4 py-2 rounded-2xl select-none">
                  <span className="relative flex h-3.5 w-3.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-primary"></span>
                  </span>
                  <span className="font-sans text-xs font-bold text-on-surface-variant tracking-wider uppercase">
                    {property.interestedUsersCount} Elite Buyers Interested
                  </span>
                </div>
              </div>

              {/* Premium Details Line */}
              <div className="flex flex-wrap gap-8 py-6 border-y border-slate-100 font-sans">
                {property.bedrooms > 0 && (
                  <div className="flex items-center gap-3">
                    <Bed className="text-primary w-6 h-6" />
                    <div>
                      <div className="text-xs text-on-surface-variant font-bold uppercase tracking-wider">BEDROOMS</div>
                      <div className="text-lg font-bold text-on-surface">{property.bedrooms} Bed{property.bedrooms > 1 ? 's' : ''}</div>
                    </div>
                  </div>
                )}

                {property.bathrooms > 0 && (
                  <div className="flex items-center gap-3">
                    <Bath className="text-primary w-6 h-6" />
                    <div>
                      <div className="text-xs text-on-surface-variant font-bold uppercase tracking-wider">BATHROOMS</div>
                      <div className="text-lg font-bold text-on-surface">{property.bathrooms} Bath{property.bathrooms > 1 ? 's' : ''}</div>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <Maximize className="text-primary w-6 h-6" />
                  <div>
                    <div className="text-xs text-on-surface-variant font-bold uppercase tracking-wider">TOTAL AREA</div>
                    <div className="text-lg font-bold text-on-surface">{property.sqft.toLocaleString()} SqFt</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <ShieldCheck className="text-primary w-6 h-6" />
                  <div>
                    <div className="text-xs text-on-surface-variant font-bold uppercase tracking-wider">VERIFIED STATUS</div>
                    <div className="text-lg font-bold text-secondary">Secured Listing</div>
                  </div>
                </div>
              </div>

              {/* Description Text */}
              <div className="space-y-4 pt-4">
                <h3 className="font-sans text-title-md font-bold text-on-surface">Description</h3>
                <p className="font-sans text-on-surface-variant leading-relaxed text-body-lg">
                  This prestigious architectural marvel offers absolute tranquility and premium comfort. Built using the finest imported finishes, Spanish marbles, and modern custom furnishings, this property is situated in the high-security elite sector. Expansive windows frame sweeping landscape views, flooding the interior with rich natural light. Excellent strategic access to critical premium landmarks, premium dining hubs, and business suites.
                </p>
              </div>

              {/* Amenities and utilities */}
              <div className="pt-6 space-y-4">
                <h3 className="font-sans text-title-md font-bold text-on-surface">Premium Amenities</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {amenities.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2.5">
                      <span className="w-2 h-2 rounded-full bg-primary" />
                      <span className="font-sans text-body-sm text-on-surface-variant font-medium">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Right Column: Sticky Sidebar Broker and Calendar Scheduling */}
        <div className="space-y-8 text-left">
          {/* Elite Agent Block */}
          {agent && (
            <ScrollReveal delay={0.15}>
              <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-6">
                <h2 className="font-sans text-title-md font-bold tracking-tight">Designated Specialist</h2>
                
                <div className="flex items-center gap-4">
                  <div className="w-[72px] h-[72px] rounded-2xl overflow-hidden border border-primary/20 bg-surface flex-shrink-0 animate-pulse">
                    <img
                      alt={agent.name}
                      className="w-full h-full object-cover"
                      src={agent.image}
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <h3 className="font-sans text-lg font-extrabold text-on-surface">{agent.name}</h3>
                    <span className="inline-block bg-primary/10 text-primary font-bold text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full mt-1">
                      {agent.license}
                    </span>
                  </div>
                </div>

                {/* Agent contact info row */}
                <div className="space-y-3 pt-4 border-t border-slate-100 font-sans text-body-sm text-on-surface-variant">
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-primary flex-shrink-0" />
                    <span>{agent.phone}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="text-primary w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{agent.email}</span>
                  </div>
                </div>

                {/* Action buttons stack */}
                <div className="grid grid-cols-1 gap-3 pt-2">
                  <TouchButton
                    onClick={() => setIsChatOpen(true)}
                    type="button"
                    className="w-full bg-primary hover:bg-primary/95 text-on-primary font-bold py-3.5 rounded-full flex items-center justify-center gap-2 shadow-lg shadow-primary/10 transition-transform active:scale-95 cursor-pointer text-xs uppercase tracking-widest"
                  >
                    <MessageSquare className="w-4 h-4" /> Chat With Specialist
                  </TouchButton>
                  
                  <TouchButton
                    type="button"
                    onClick={() => onToggleInterest(property.id)}
                    className={`w-full py-3.5 rounded-full font-bold transition-all text-xs uppercase tracking-widest border ${
                      property.hasUserShowedInterest
                        ? 'bg-secondary-container text-on-secondary-container border-secondary/30 font-extrabold'
                        : 'border-slate-200 hover:bg-slate-50 text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {property.hasUserShowedInterest ? '★ Exclusive Expressed' : '★ Express Interest'}
                  </TouchButton>
                </div>
              </div>
            </ScrollReveal>
          )}

          {/* Book Viewing Appointment module */}
          <ScrollReveal delay={0.2}>
            <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-6">
              <h2 className="font-sans text-title-md font-bold text-on-surface">Book Private Viewing</h2>
              
              {isScheduled ? (
                <div className="bg-primary/10 border border-primary/20 rounded-2xl p-5 text-center space-y-2 select-none">
                  <p className="text-primary font-bold text-body-lg">Tour Scheduled Successfully!</p>
                  <p className="font-semibold text-xs text-on-surface-variant">An agent will coordinate VIP travel access shortly.</p>
                  <div className="text-xs text-secondary mt-2">
                    Scheduled Date: {scheduleDate} at {scheduleTime}
                  </div>
                  <button
                    onClick={() => setIsScheduled(false)}
                    className="text-xs text-primary underline mt-2 hover:opacity-85"
                  >
                    Change Date
                  </button>
                </div>
              ) : (
                <form onSubmit={handleScheduleSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-on-surface-variant font-bold tracking-wider block uppercase">PREFERRED DATE</label>
                    <input
                      type="date"
                      required
                      value={scheduleDate}
                      onChange={(e) => setScheduleDate(e.target.value)}
                      className="w-full bg-surface-container border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:border-primary text-on-surface font-sans"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] text-on-surface-variant font-bold tracking-wider block uppercase">PREFERRED TIME</label>
                    <select
                      value={scheduleTime}
                      onChange={(e) => setScheduleTime(e.target.value)}
                      className="w-full bg-surface-container border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:border-primary text-on-surface font-sans"
                    >
                      <option value="10:00 AM">10:00 AM (Morning Tour)</option>
                      <option value="12:00 PM">12:00 PM (Noon Tour)</option>
                      <option value="03:00 PM">03:00 PM (Sunset Tour)</option>
                      <option value="05:30 PM">05:30 PM (Evening Tour)</option>
                    </select>
                  </div>

                  <TouchButton
                    type="submit"
                    className="w-full bg-secondary hover:bg-secondary/95 text-on-secondary font-bold py-3.5 rounded-full select-none shadow-md cursor-pointer transition-transform active:scale-95 text-xs uppercase tracking-widest"
                  >
                    Schedule Viewing Tour
                  </TouchButton>
                </form>
              )}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Property Transactions Log */}
      <ScrollReveal className="mb-8">
        <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-4 text-left shadow-lg">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="font-sans text-title-md font-bold text-on-surface">Audit &amp; Transaction Ledgers</h2>
              <p className="text-xs text-on-surface-variant mt-1">Authorized historic ownership logs for DHA &amp; Gulberg properties</p>
            </div>
            <span className="px-3.5 py-1 rounded-full bg-white/5 border border-slate-200 text-on-surface-variant font-bold text-[10px] tracking-wider uppercase">
              REGISTERED SECURITIES
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-sans text-body-sm">
              <thead>
                <tr className="border-b border-slate-200 text-on-surface-variant font-bold tracking-wider text-xs">
                  <th className="py-4">TRANSACTION ID</th>
                  <th className="py-4">BUYER / ENQUIRER</th>
                  <th className="py-4">BROKER SELLER</th>
                  <th className="py-4">RECORD DATE</th>
                  <th className="py-4 text-right">LEDGER STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-on-surface">
                {transactions.map((tr) => (
                  <tr key={tr.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-4 font-extrabold text-primary">{tr.id}</td>
                    <td className="py-4">{tr.buyer}</td>
                    <td className="py-4 text-on-surface-variant">{tr.seller}</td>
                    <td className="py-4">{tr.date}</td>
                    <td className="py-4 text-right">
                      <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        tr.status === 'Sold'
                          ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                          : tr.status === 'Pending'
                          ? 'bg-amber-50 text-amber-600 border border-amber-200'
                          : 'bg-blue-50 text-blue-600 border border-blue-200'
                      }`}>
                        {tr.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </ScrollReveal>

      {/* Floating Agent Chat Modal */}
      {isChatOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card w-full max-w-lg rounded-3xl border border-white/15 overflow-hidden flex flex-col h-[500px] shadow-2xl text-left">
            {/* Header */}
            <div className="bg-surface-container px-6 py-4 flex justify-between items-center border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden border border-primary/30">
                  <img src={agent?.image} alt={agent?.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <div className="font-bold text-on-surface text-body-lg">{agent?.name}</div>
                  <div className="text-[10px] text-primary uppercase font-bold tracking-widest flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Elite Advisor
                  </div>
                </div>
              </div>
              <TouchButton
                onClick={() => setIsChatOpen(false)}
                className="text-on-surface-variant hover:text-on-surface font-sans text-body-sm uppercase font-bold border border-slate-200 px-3 py-1 rounded-full transition-colors"
              >
                Close
              </TouchButton>
            </div>

            {/* Message Pane */}
            <div className="flex-grow p-6 overflow-y-auto space-y-4 bg-slate-50/50">
              {chatHistory.map((item, idx) => (
                <div key={idx} className={`flex flex-col ${item.sender === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-body-md font-sans leading-relaxed ${
                    item.sender === 'user'
                      ? 'bg-primary text-on-primary font-medium rounded-tr-none shadow-md shadow-primary/10'
                      : 'bg-white text-on-surface rounded-tl-none border border-slate-100 shadow-sm'
                  }`}>
                    {item.text}
                  </div>
                  <span className="text-[10px] text-on-surface-variant mt-1.5 block px-1 font-bold uppercase tracking-wider">{item.time}</span>
                </div>
              ))}
            </div>

            {/* Input Form Footer */}
            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-slate-100 flex gap-2">
              <input
                type="text"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                placeholder="Type your strategic query..."
                className="flex-grow bg-[#F8FAFC] border border-slate-200 rounded-full px-5 py-3 focus:outline-none focus:border-primary text-on-surface font-sans text-body-lg"
              />
              <TouchButton
                type="submit"
                className="bg-primary hover:bg-primary/95 text-on-primary w-12 h-12 rounded-full flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
              >
                <MessageSquare className="w-5 h-5 font-bold" />
              </TouchButton>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
