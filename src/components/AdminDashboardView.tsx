import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Receipt, 
  PlusCircle, 
  Trash2, 
  TrendingUp, 
  Users, 
  DollarSign, 
  ArrowUpRight, 
  ArrowDownRight, 
  MapPin, 
  Shield, 
  UserCheck, 
  Calendar, 
  CheckCircle, 
  MessageSquare, 
  Building,
  Heart,
  Camera
} from 'lucide-react';
import { Property, RecentTransaction, RecentPayment } from '../types';

function ProfileImageUploader({ 
  currentUser, 
  onUpdateProfileImage 
}: { 
  currentUser: any; 
  onUpdateProfileImage: (newImage: string) => void;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (file: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file (PNG, JPG, etc.).");
      return;
    }

    try {
      setIsUploading(true);
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64Data = e.target?.result as string;
        if (!base64Data) return;

        const res = await fetch("/api/users/update-profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: currentUser?.email,
            role: currentUser?.role,
            image: base64Data
          })
        });

        const data = await res.json();
        if (data.success) {
          onUpdateProfileImage(base64Data);
        } else {
          alert(`Error updating profile photo: ${data.error || 'Server error'}`);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error("Profile upload failed:", err);
    } finally {
      setIsUploading(false);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const fileInputId = `profile-photo-input-${currentUser?.role}`;
  const initials = currentUser?.name
    ? currentUser.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'VIP';

  return (
    <div
      className={`relative group rounded-full transition-all ${
        isDragging ? 'ring-4 ring-primary/35 scale-[1.03]' : ''
      }`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <input
        id={fileInputId}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => e.target.files && e.target.files[0] && handleFileChange(e.target.files[0])}
      />

      <label
        htmlFor={fileInputId}
        title="Click or drop an image to change your photo"
        className="cursor-pointer block"
      >
        <span className="sr-only">
          {isUploading ? 'Uploading profile photo' : 'Change profile photo'}
        </span>

        <span className="relative grid place-items-center w-16 h-16 rounded-full overflow-hidden border-2 border-outline-variant bg-surface shadow-sm transition-transform group-hover:scale-105">
          {currentUser?.image ? (
            <img
              src={currentUser.image}
              alt=""
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="text-lg font-extrabold text-primary">{initials}</span>
          )}

          <span className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity grid place-items-center">
            <Camera className="w-5 h-5 text-white" aria-hidden="true" />
          </span>
        </span>

        {/* Always-visible affordance so the avatar reads as editable */}
        <span className="absolute -bottom-0.5 -right-0.5 grid place-items-center w-6 h-6 rounded-full bg-primary text-on-primary ring-2 ring-surface">
          <Camera className="w-3 h-3" aria-hidden="true" />
        </span>

        {isUploading && (
          <span className="absolute inset-0 grid place-items-center rounded-full bg-surface/80 text-[9px] font-bold uppercase tracking-widest text-primary">
            …
          </span>
        )}
      </label>
    </div>
  );
}

interface AdminDashboardViewProps {
  properties: Property[];
  transactions: RecentTransaction[];
  payments: RecentPayment[];
  inquiries: any[];
  onAddPropertyClick: () => void;
  onDeleteProperty: (propertyId: string) => void;
  currentUser: { name: string; email: string; role: 'admin' | 'agent' | 'client'; agentId?: string; license?: string; phone?: string; image?: string } | null;
  onToggleInterest: (propertyId: string) => void;
  onSelectProperty: (propertyId: string) => void;
  onUpdateProfileImage: (newImage: string) => void;
}

export default function AdminDashboardView({
  properties,
  transactions,
  payments,
  inquiries,
  onAddPropertyClick,
  onDeleteProperty,
  currentUser,
  onToggleInterest,
  onSelectProperty,
  onUpdateProfileImage,
}: AdminDashboardViewProps) {
  
  // Extra client interactive states
  const [scheduledTours, setScheduledTours] = useState<string[]>([]);
  const [clientComment, setClientComment] = useState('');
  const [submittingCommentId, setSubmittingCommentId] = useState<string | null>(null);
  const [savedNotes, setSavedNotes] = useState<{ [key: string]: string }>({});

  const userRole = currentUser?.role || 'admin';
  const isAgent = userRole === 'agent';
  const isClient = userRole === 'client';
  const isAdmin = userRole === 'admin';

  // --- AGENT-SPECIFIC CALCULATIONS ---
  // Filter properties representing only this Agent if they are logged in as Agent
  const representedProperties = isAgent
    ? properties.filter(p => p.agentId === currentUser?.agentId)
    : properties;

  const totalValueRaw = representedProperties.reduce((acc, curr) => acc + curr.priceRaw, 0);
  const totalValueFormatted = `${(totalValueRaw / 10000000).toFixed(2)} Cr PKR`; // Show in Crores
  const activeCount = representedProperties.length;
  const totalInquiries = representedProperties.reduce((acc, curr) => acc + curr.interestedUsersCount, 0);

  const agentInquiries = isAgent
    ? (inquiries || []).filter(iq => iq.agentId === currentUser?.agentId)
    : (inquiries || []);

  // Group properties by city for stats
  const lahoreCount = representedProperties.filter(p => p.city === 'Lahore').length;
  const islamabadCount = representedProperties.filter(p => p.city === 'Islamabad').length;

  // Valuation split used by the dashboard chart, derived from the real
  // portfolio rather than hard-coded figures.
  const valuationBuckets = (['Lahore', 'Islamabad'] as const).flatMap((cityName) =>
    [true, false].map((premium) => ({
      key: `${cityName}-${premium ? 'premium' : 'standard'}`,
      label: `${cityName === 'Islamabad' ? 'Isloo' : cityName} ${premium ? 'premium' : 'standard'}`,
      premium,
      city: cityName,
      total: representedProperties
        .filter((p) => p.city === cityName && !!p.isPremium === premium)
        .reduce((sum, p) => sum + (p.priceRaw || 0), 0),
    })),
  );
  const peakValuation = Math.max(1, ...valuationBuckets.map((bucket) => bucket.total));

  // --- CLIENT-SPECIFIC PROPERTIES ---
  // Find properties where current client showed interest
  const interestedProperties = properties.filter(p => p.hasUserShowedInterest);

  const handleBookTour = (title: string, id: string) => {
    if (scheduledTours.includes(id)) return;
    setScheduledTours(prev => [...prev, id]);
    alert(`VIP Tour request received for ${title}. Consular advisor will contact you on ${currentUser?.email} to freeze a date.`);
  };

  const handleSaveNote = (propId: string) => {
    if (!clientComment.trim()) return;
    setSavedNotes(prev => ({
      ...prev,
      [propId]: clientComment
    }));
    setClientComment('');
    setSubmittingCommentId(null);
  };

  /* ========================================================================= */
  /*                            RENDER VIP CLIENT VIEW                         */
  /* ========================================================================= */
  if (isClient) {
    return (
      <div className="max-w-[1440px] mx-auto px-6 md:px-16 pt-8 pb-12 select-none text-left">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 border-b border-slate-100 pb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 text-left">
            <ProfileImageUploader currentUser={currentUser} onUpdateProfileImage={onUpdateProfileImage} />
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-100 text-[10px] font-bold tracking-widest uppercase">
                  VIP Private Member
                </span>
              </div>
              <h1 className="font-sans text-3xl font-extrabold text-slate-800">Welcome, {currentUser?.name}</h1>
              <p className="text-slate-500 font-sans text-sm mt-1">Examine your custom curated properties, schedule private tours, and write advisor briefings.</p>
            </div>
          </div>
          
          <div className="bg-slate-50 border border-slate-200/60 p-4 rounded-2xl flex items-center gap-3 shadow-xs">
            <div className="p-2 bg-blue-50 rounded-xl border border-blue-100">
              <UserCheck className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-left text-xs">
              <span className="text-slate-500 block uppercase font-bold tracking-wider">Account ID</span>
              <strong className="text-slate-700 text-body-sm font-semibold">{currentUser?.email}</strong>
            </div>
          </div>
        </div>

        {/* Dynamic Interested Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Curated Client Portfolio Left columns */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card p-6 rounded-3xl border border-outline-variant shadow-lg">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <span className="text-[10px] text-secondary font-bold tracking-wider uppercase block">YOUR PORTFOLIO WATCHLIST</span>
                  <h3 className="font-sans text-title-md font-bold text-on-surface mt-1">Expressed VIP Interests</h3>
                </div>
                <span className="text-xs px-3 py-1 rounded-full bg-surface-container-low border border-outline-variant text-on-surface-variant font-bold">
                  {interestedProperties.length} Properties Saved
                </span>
              </div>

              {interestedProperties.length === 0 ? (
                <div className="p-12 text-center bg-surface-container-low rounded-2xl border border-dashed border-outline-variant">
                  <Heart className="w-8 h-8 text-secondary/40 mx-auto mb-3" />
                  <p className="text-sm font-semibold text-on-surface-variant">No active properties saved on your checklist yet.</p>
                  <p className="text-xs text-on-surface-variant/70 mt-1 max-w-sm mx-auto">
                    Go browse first-class listings in Lahore DHA, Gulberg II & E-7 Suite sectors and toggle "Express Interest" to see them appear here!
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {interestedProperties.map((p) => (
                    <div 
                      key={p.id}
                      className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant hover:border-outline-variant transition-colors flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4 cursor-pointer" onClick={() => onSelectProperty(p.id)}>
                        <img 
                          src={p.image} 
                          alt={p.title} 
                          className="w-16 h-16 rounded-xl object-cover border border-outline-variant"
                        />
                        <div>
                          <h4 className="text-xs font-extrabold text-on-surface hover:text-primary transition-colors">{p.title}</h4>
                          <span className="text-[10px] text-on-surface-variant-dim md:block mt-1 flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-secondary" /> {p.address} | {p.city}
                          </span>
                          <span className="text-xs text-primary font-bold block mt-1">{p.priceFormatted}</span>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto items-end md:items-center">
                        {/* Interactive Tour Organizer */}
                        <button
                          type="button"
                          onClick={() => handleBookTour(p.title, p.id)}
                          className={`px-3 py-1.5 rounded-lg text-[10.5px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all w-full sm:w-auto justify-center cursor-pointer ${
                            scheduledTours.includes(p.id)
                              ? 'bg-emerald-500/10 border border-emerald-500/25 text-emerald-400'
                              : 'bg-secondary text-primary hover:bg-[#e2f15d]/95 hover:scale-[1.01]'
                          }`}
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          {scheduledTours.includes(p.id) ? "Scheduled ✓" : "Book VIP Tour"}
                        </button>

                        {/* Interactive Notes briefing */}
                        <button
                          type="button"
                          onClick={() => setSubmittingCommentId(p.id === submittingCommentId ? null : p.id)}
                          className="px-3 py-1.5 rounded-lg border border-outline-variant text-[10.5px] text-on-surface hover:bg-surface-container-low font-bold uppercase tracking-wider flex items-center gap-1.5 w-full sm:w-auto justify-center cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          Brief Advisor
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleInterest(p.id)}
                          className="p-1 px-2.5 rounded-lg border border-error/25 bg-error/10 hover:bg-error/20 text-error text-xs transition-all cursor-pointer"
                          title="Withdraw Interest"
                        >
                          ✕
                        </button>
                      </div>

                      {/* Briefing Textbox */}
                      {submittingCommentId === p.id && (
                        <div className="w-full mt-3 bg-[#0a0f18] p-3 rounded-xl border border-outline-variant space-y-2">
                          <textarea
                            value={clientComment}
                            onChange={(e) => setClientComment(e.target.value)}
                            placeholder="Add personal notes or coordination request (e.g. 'Prefer evening calls. Want to discuss structural customizability...')"
                            className="w-full bg-surface-container border border-outline-variant rounded-lg p-2 text-xs text-on-surface focus:outline-none focus:border-primary font-sans h-16"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => setSubmittingCommentId(null)}
                              className="px-2 py-1 text-[10px] text-on-surface-variant hover:text-on-surface"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleSaveNote(p.id)}
                              className="px-3 py-1 text-[10px] bg-primary text-on-primary rounded font-bold uppercase tracking-widest cursor-pointer"
                            >
                              Save Note
                            </button>
                          </div>
                        </div>
                      )}

                      {/* ReadSaved notes */}
                      {savedNotes[p.id] && submittingCommentId !== p.id && (
                        <div className="w-full mt-2 bg-primary/5 p-2 rounded-lg border border-primary/15 text-[11px]">
                          <strong className="text-primary mr-1">Your Briefing Note:</strong>
                          <span className="text-on-surface-variant italic">"{savedNotes[p.id]}"</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* VIP Concierge Guides Block */}
            <div className="p-6 rounded-3xl bg-primary/5 border border-primary/10 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-primary uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-secondary" /> Dynamic Escrow Status Active
                </h4>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Your registration qualifies you for instant priority reservations. Any interest you show automatically generates client ledger briefs in our systems, notifying brokers in Lahore and Islamabad instantly.
                </p>
              </div>
            </div>
          </div>

          {/* Right Sidebar: VIP Assistant Desk */}
          <div className="space-y-6">
            <div className="glass-card p-6 rounded-3xl border border-outline-variant shadow-lg text-left">
              <span className="text-[10px] text-primary font-bold tracking-wider uppercase block">ESTATEELITE DESK</span>
              <h3 className="font-sans text-title-md font-bold text-on-surface mt-1 mb-4">Dedicated Escrow Advisors</h3>
              
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-surface-container-low border border-outline-variant">
                  <div className="w-10 h-10 rounded-full bg-secondary/15 flex items-center justify-center font-bold text-secondary">
                    AR
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-on-surface">Ahmed Raza</h5>
                    <span className="text-[10px] text-on-surface-variant block">Partner Broker (Punjab Hub)</span>
                    <span className="text-[10.5px] text-primary font-mono block mt-1">+92 300 1234567</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-2xl bg-surface-container-low border border-outline-variant">
                  <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center font-bold text-primary">
                    HM
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-on-surface">Hina Malik</h5>
                    <span className="text-[10px] text-on-surface-variant block">Commercial Advisor (Islamabad F-7)</span>
                    <span className="text-[10.5px] text-primary font-mono block mt-1">+92 321 9876543</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="glass-card p-6 rounded-3xl border border-outline-variant shadow-lg text-left">
              <span className="text-[10px] text-secondary font-bold tracking-wider uppercase block">VIP RECENT ACTIVITY LOGS</span>
              <h3 className="font-sans text-title-md font-bold text-on-surface mt-1 mb-4">Live Escrow Registrations</h3>
              <div className="space-y-3">
                {transactions.slice(0, 3).map((tx, index) => (
                  <div key={index} className="text-xs border-b border-outline-variant pb-2">
                    <div className="flex justify-between font-bold">
                      <span className="text-primary">{tx.id}</span>
                      <span className="text-secondary">{tx.status}</span>
                    </div>
                    <p className="text-[10px] text-on-surface-variant mt-0.5">{tx.property}</p>
                    <span className="text-[9px] text-on-surface-variant/60 block mt-0.5">{tx.date}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ========================================================================= */
  /*                            RENDER ADMIN / AGENT VIEW                      */
  /* ========================================================================= */
  return (
    <div className="max-w-[1440px] mx-auto px-6 md:px-16 pt-8 pb-12 select-none">
      
      {/* Header and Add Button action */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 border-b border-slate-100 pb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 text-left">
          <ProfileImageUploader currentUser={currentUser} onUpdateProfileImage={onUpdateProfileImage} />
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="p-1 px-2.5 rounded-full bg-blue-50 border border-blue-100 text-[10px] font-semibold text-blue-600 uppercase tracking-widest flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-blue-500" />
                {isAgent ? "Licensed Agent Dashboard" : "System Registry Master Control"}
              </span>
            </div>

            <h1 className="font-sans text-3xl font-extrabold text-slate-800">
              {isAgent ? `Advisor Registry: ${currentUser?.name}` : "System Registry Panel"}
            </h1>
            <p className="text-slate-500 font-sans text-sm mt-1">
              {isAgent 
                ? `Authorized partner desk under certified professional license ${currentUser?.license || 'LIC7715'}.`
                : "Real Estate Authority Portal for Lahore & Islamabad holdings."
              }
            </p>
          </div>
        </div>

        {/* AGENTS CAN ADD PROPERTIES IMMEDIATELY HERE! */}
        <button
          onClick={onAddPropertyClick}
          type="button"
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-full flex items-center gap-2 shadow-md shadow-blue-500/10 transition-transform active:scale-95 text-xs uppercase tracking-widest cursor-pointer select-none"
        >
          <PlusCircle className="w-5 h-5" /> Add Elite Property
        </button>
      </div>

      {/* Main Metrics Row */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {/* Total Value */}
        <div className="glass-card p-6 rounded-3xl border border-outline-variant relative overflow-hidden text-left shadow">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] text-on-surface-variant font-bold tracking-widest uppercase block">
                {isAgent ? "MY ROSTER SHOWN VALUE" : "TOTAL PORTFOLIO VALUATION"}
              </span>
              <span className="text-2xl font-extrabold text-on-surface mt-2 block font-sans truncate">{totalValueFormatted}</span>
            </div>
            <div className="p-3 rounded-2xl bg-primary/10 border border-primary/25">
              <DollarSign className="w-5 h-5 text-primary" />
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-4 text-xs text-emerald-400 font-sans">
            <TrendingUp className="w-4 h-4" />
            <span>+14% vs last quarter growth</span>
          </div>
        </div>

        {/* Active Listings count */}
        <div className="glass-card p-6 rounded-3xl border border-outline-variant relative overflow-hidden text-left shadow">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] text-on-surface-variant font-bold tracking-widest uppercase block">
                {isAgent ? "MY ACTIVE LISTINGS" : "ACTIVE LOADED PLOTS"}
              </span>
              <span className="text-2xl font-extrabold text-on-surface mt-2 block font-sans">{activeCount} Real Assets</span>
            </div>
            <div className="p-3 rounded-2xl bg-secondary/10 border border-secondary/25">
              <LayoutDashboard className="w-5 h-5 text-secondary" />
            </div>
          </div>
          <div className="flex items-center gap-3 mt-4 text-xs text-on-surface-variant font-bold font-sans tracking-wide uppercase">
            <span className="text-primary">{lahoreCount} Lahore</span>
            <span className="text-secondary">{islamabadCount} Isloo</span>
          </div>
        </div>

        {/* Total Inquiries routed */}
        <div className="glass-card p-6 rounded-3xl border border-outline-variant relative overflow-hidden text-left shadow">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] text-on-surface-variant font-bold tracking-widest uppercase block">
                {isAgent ? "INQUIRIES FILED ON MY LISTINGS" : "ESCROW ROUTED USERS"}
              </span>
              <span className="text-2xl font-extrabold text-on-surface mt-2 block font-sans">{totalInquiries} Enquiries</span>
            </div>
            <div className="p-3 rounded-2xl bg-primary/10 border border-primary/25">
              <Users className="w-5 h-5 text-primary" />
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-4 text-xs text-emerald-400 font-sans">
            <ArrowUpRight className="w-4 h-4" />
            <span>+8% High-probability ratings</span>
          </div>
        </div>

        {/* Premium Showcase Deposits */}
        <div className="glass-card p-6 rounded-3xl border border-outline-variant relative overflow-hidden text-left shadow">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] text-on-surface-variant font-bold tracking-widest uppercase block">SHOWCASE ESCROW RESERVES</span>
              <span className="text-2xl font-extrabold text-on-surface mt-2 block font-sans">14.5M PKR</span>
            </div>
            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/25">
              <Receipt className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-4 text-xs text-amber-400 font-sans">
            <ArrowDownRight className="w-4 h-4" />
            <span>Secured deposits ledger lock</span>
          </div>
        </div>
      </section>

      {/* Analytical visualizations & Tables container grids */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        {/* Left Grid: Valuations Area Distribution comparison chart (Custom styled SVG) */}
        <div className="lg:col-span-2 glass-card p-6 rounded-3xl border border-outline-variant text-left flex flex-col justify-between shadow-lg">
          <div>
            <span className="text-[10px] text-primary font-bold tracking-wider uppercase block">ANALYTICS CHART DEPOSIT DATA</span>
            <h2 className="font-sans text-title-md font-bold text-on-surface mt-1">Valuation Distributions Lahore vs Islamabad</h2>
          </div>

          {/* Bar chart of portfolio valuation by city and tier */}
          <div className="mt-6">
            <div className="flex items-end justify-between h-48 gap-4 sm:gap-8 px-2 border-b border-outline-variant relative">
              {/* grid helper lines */}
              <div className="absolute inset-x-0 top-0 border-t border-dashed border-outline-variant" aria-hidden="true" />
              <div className="absolute inset-x-0 top-1/3 border-t border-dashed border-outline-variant" aria-hidden="true" />
              <div className="absolute inset-x-0 top-2/3 border-t border-dashed border-outline-variant" aria-hidden="true" />

              {valuationBuckets.map((bucket) => {
                const heightPct = Math.round((bucket.total / peakValuation) * 100);
                return (
                  <div
                    key={bucket.key}
                    className="flex-1 flex flex-col items-center justify-end h-full z-10 group"
                  >
                    <span className="text-[10px] font-bold text-on-surface-variant mb-1.5 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      {bucket.total > 0 ? `${(bucket.total / 10000000).toFixed(1)} Cr` : 'None'}
                    </span>
                    <div
                      className={`w-10 sm:w-12 rounded-t-lg transition-all duration-500 group-hover:opacity-85 ${
                        bucket.premium ? 'bg-primary' : 'bg-primary/35'
                      }`}
                      style={{ height: `${Math.max(heightPct, bucket.total > 0 ? 4 : 0)}%` }}
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex justify-between gap-4 sm:gap-8 px-2 mt-3">
              {valuationBuckets.map((bucket) => (
                <span
                  key={`${bucket.key}-label`}
                  className="flex-1 text-center text-[10px] text-on-surface-variant font-bold uppercase tracking-wider"
                >
                  {bucket.label}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-5 mt-5 pt-4 border-t border-outline-variant">
              <span className="flex items-center gap-2 text-[11px] font-semibold text-on-surface-variant">
                <span className="w-3 h-3 rounded-sm bg-primary" aria-hidden="true" /> Premium tier
              </span>
              <span className="flex items-center gap-2 text-[11px] font-semibold text-on-surface-variant">
                <span className="w-3 h-3 rounded-sm bg-primary/35" aria-hidden="true" /> Standard tier
              </span>
            </div>
          </div>
        </div>

        {/* Right Grid: Recent Payments Receipts */}
        <div className="glass-card p-6 rounded-3xl border border-outline-variant text-left flex flex-col justify-between shadow-lg">
          <div>
            <span className="text-[10px] text-secondary font-bold tracking-wider uppercase block">ESCROW LEDGERS</span>
            <h2 className="font-sans text-title-md font-bold text-on-surface mt-1">Recent Payments Logs</h2>
          </div>

          <div className="space-y-4 mt-6 flex-grow">
            {payments.slice(0, 3).map((p, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 rounded-2xl bg-surface-container-low border border-outline-variant hover:border-outline-variant transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                    <span className="text-sm text-primary">{p.iconType === 'apartment' ? '🏢' : '👤'}</span>
                  </div>
                  <div>
                    <h4 className="font-extrabold text-xs text-on-surface truncate max-w-[140px]">{p.entity}</h4>
                    <span className="text-[10px] text-on-surface-variant block mt-0.5">{p.invoiceNumber} | {p.method}</span>
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <span className="font-bold text-xs text-primary block">{p.amount}</span>
                  <span className="text-[10px] text-on-surface-variant block mt-0.5">{p.processingDate}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Real-time Client Interest Inquiries Panel */}
      <section className="glass-card p-6 rounded-3xl border border-outline-variant text-left shadow-lg mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <span className="text-[10px] text-primary font-bold tracking-wider uppercase block">
              AUTOMATIC REAL-TIME NOTIFICATIONS
            </span>
            <h2 className="font-sans text-title-md font-bold text-on-surface mt-1">
              {isAgent ? "Client Interest & Direct Lead Routing" : "All Client Expressions of Interest"}
            </h2>
            <p className="text-xs text-on-surface-variant mt-1">
              {isAgent 
                ? "The following elite buyers have saved your listings and requested strategic coordination." 
                : "Comprehensive logs of client activity across the platform portfolio."}
            </p>
          </div>
          <span className="px-3.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary font-bold text-[10px] tracking-wider uppercase flex items-center gap-1.5 animate-pulse">
            <Heart className="w-3.5 h-3.5" /> LIVE RECEPTIONS ACTIVE
          </span>
        </div>

        {agentInquiries.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-slate-100 rounded-2xl select-none">
            <Users className="w-10 h-10 text-on-surface-variant/40 mx-auto mb-3 animate-bounce" />
            <h3 className="text-body-lg font-bold text-on-surface">No Active Inquiries Yet</h3>
            <p className="text-xs text-on-surface-variant max-w-sm mx-auto mt-1">
              When a client logs in, views your property, and presses the "Express Interest" button, their real contact profile will automatically be routed here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-sans text-body-sm">
              <thead>
                <tr className="border-b border-slate-200 text-on-surface-variant font-bold tracking-wider text-xs">
                  <th className="py-4">CLIENT NAME</th>
                  <th className="py-4">CONTACT INFO</th>
                  <th className="py-4">TARGET PROPERTY</th>
                  <th className="py-4">ROUTED DATE</th>
                  <th className="py-4 text-right">LEAD STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-on-surface">
                {agentInquiries.map((iq) => (
                  <tr key={iq.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="py-4 font-bold text-on-surface flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-secondary/10 border border-secondary/20 flex items-center justify-center font-bold text-secondary text-xs">
                        {iq.clientName ? iq.clientName.substring(0, 2).toUpperCase() : "VIP"}
                      </div>
                      <span>{iq.clientName}</span>
                    </td>
                    <td className="py-4">
                      <div className="text-xs font-semibold text-on-surface">{iq.clientPhone || "No Phone Registered"}</div>
                      <div className="text-[10px] text-on-surface-variant">{iq.clientEmail}</div>
                    </td>
                    <td className="py-4">
                      <button
                        onClick={() => onSelectProperty(iq.propertyId)}
                        className="text-primary hover:underline font-extrabold text-left block truncate max-w-[250px] cursor-pointer"
                        title="Click to view details"
                      >
                        {iq.propertyTitle}
                      </button>
                    </td>
                    <td className="py-4 text-xs font-mono text-on-surface-variant">
                      {new Date(iq.timestamp).toLocaleString()}
                    </td>
                    <td className="py-4 text-right">
                      <span className="inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">
                        Active Lead
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Bottom section: Purge List interactive properties control */}
      <section className="glass-card p-6 rounded-3xl border border-outline-variant text-left shadow-lg">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <span className="text-[10px] text-primary font-bold tracking-wider uppercase block">
              {isAgent ? "MY REGISTRY ASSETS" : "IN-MEMORY STATE DIRECTORY"}
            </span>
            <h2 className="font-sans text-title-md font-bold text-on-surface mt-1">
              {isAgent ? "Manage & Audit My Registered Properties" : "Purge & Audit Active System Listings"}
            </h2>
          </div>
          
          <span className="px-3.5 py-1 rounded-full bg-surface-container-low border border-outline-variant text-on-surface-variant font-bold text-[10px] tracking-wider uppercase">
            {representedProperties.length} Registered Landholdings
          </span>
        </div>

        <div className="overflow-x-auto">
          {representedProperties.length === 0 ? (
            <div className="p-12 text-center bg-surface-container-low rounded-2xl border border-dashed border-outline-variant">
              <Building className="w-8 h-8 text-primary/40 mx-auto mb-3" />
              <p className="text-sm font-semibold text-on-surface-variant">No listings uploaded under-your advisor ID yet.</p>
              <p className="text-xs text-on-surface-variant/70 mt-1 max-w-sm mx-auto">
                Press "Add Elite Property" in the top right to register dynamic holdings directly mapped under your specialist license.
              </p>
            </div>
          ) : (
            <table className="w-full border-collapse text-body-sm font-sans">
              <thead>
                <tr className="border-b border-outline-variant text-on-surface-variant font-bold uppercase tracking-wider text-xs">
                  <th className="py-4 text-left">VIRTUAL HOLDINGS ID</th>
                  <th className="py-4 text-left">PROPERTY DETAILS</th>
                  <th className="py-4 text-left">REGIONAL SECTOR</th>
                  <th className="py-4 text-left">TYPE</th>
                  <th className="py-4 text-right">VALUATION RAW</th>
                  <th className="py-4 text-center">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-on-surface">
                {representedProperties.map((p) => (
                  <tr key={p.id} className="hover:bg-surface-container-low select-none">
                    <td className="py-4 font-extrabold text-primary text-left">{p.id.toUpperCase()}</td>
                    <td className="py-4 text-left">
                      <div className="font-bold text-on-surface truncate max-w-[200px]">{p.title}</div>
                      <span className="text-[10px] text-on-surface-variant block truncate max-w-[180px]">{p.address}</span>
                    </td>
                    <td className="py-4 text-left">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="text-secondary w-3.5 h-3.5 flex-shrink-0" />
                        <span>{p.city}</span>
                      </div>
                    </td>
                    <td className="py-4 text-left text-xs font-bold uppercase tracking-wider text-on-surface-variant">{p.type}</td>
                    <td className="py-4 text-right font-extrabold">{p.priceRaw.toLocaleString()} PKR</td>
                    <td className="py-4 text-center">
                      <button
                        onClick={() => onDeleteProperty(p.id)}
                        type="button"
                        title={`Delete ${p.title}`}
                        aria-label={`Delete ${p.title}`}
                        className="px-3.5 py-2 rounded-xl bg-error/10 text-error hover:bg-error/20 border border-error/25 active:scale-95 transition-all cursor-pointer inline-flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4 pointer-events-none" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
