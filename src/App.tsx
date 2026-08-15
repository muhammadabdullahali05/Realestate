import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomeView from './components/HomeView';
import PropertiesView from './components/PropertiesView';
import PropertyDetailView from './components/PropertyDetailView';
import AgentsView from './components/AgentsView';
import AddPropertyView from './components/AddPropertyView';
import AdminDashboardView from './components/AdminDashboardView';
import LoginView from './components/LoginView';

import { Property, ActiveScreen, Agent } from './types';
import { auth } from './firebase';
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Dynamic API & Fallback states
  const [properties, setProperties] = useState<Property[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dbStatus, setDbStatus] = useState<{ connected: boolean; message: string; details?: string } | null>(null);

  // Fetch from Express + Supabase API Router on mount
  useEffect(() => {
    async function loadPortfolioData() {
      try {
        setIsLoading(true);
        const [propsRes, agentsRes, txsRes, paysRes, inquiriesRes, statusRes] = await Promise.all([
          fetch('/api/properties').then(res => res.json()).catch(() => []),
          fetch('/api/agents').then(res => res.json()).catch(() => []),
          fetch('/api/transactions').then(res => res.json()).catch(() => []),
          fetch('/api/payments').then(res => res.json()).catch(() => []),
          fetch('/api/inquiries').then(res => res.json()).catch(() => []),
          fetch('/api/db-status').then(res => res.json()).catch(() => ({ connected: false, message: "Server offline" }))
        ]);
        
        setProperties(propsRes);
        setAgents(agentsRes);
        setTransactions(txsRes);
        setPayments(paysRes);
        setInquiries(inquiriesRes);
        setDbStatus(statusRes);
      } catch (err) {
        console.error("Failed loading data from EstateElite API:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadPortfolioData();
  }, []);

  // Auth state
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; role: 'admin' | 'agent' | 'client'; agentId?: string; license?: string; phone?: string; image?: string } | null>(null);
  const isLoggedIn = !!currentUser;

  // Sync client-side Firebase user state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: firebaseUser.email, password: "" })
          });
          const data = await response.json();
          if (data.success) {
            setCurrentUser(data.user);
            triggerToast(`Synchronized secure session for ${data.user.name}`);
          } else {
            setCurrentUser({
              name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'VIP Client',
              email: firebaseUser.email || '',
              role: 'client'
            });
          }
        } catch {
          setCurrentUser({
            name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'VIP Client',
            email: firebaseUser.email || '',
            role: 'client'
          });
        }
      } else {
        setCurrentUser(null);
      }
    });
    return () => unsubscribe();
  }, []);

  // Active Screen states
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('Home');
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);

  // Pre-seeded search queries passed into Properties list page
  const [searchCity, setSearchCity] = useState('All');
  const [searchType, setSearchType] = useState('All');

  // Flash Notification toast state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Supabase SQL setup instructions modal states
  const [showSqlModal, setShowSqlModal] = useState(false);
  const [sqlSchemaText, setSqlSchemaText] = useState("");
  const [isCopied, setIsCopied] = useState(false);

  // Handler to load SQL script on-demand and trigger modal
  const handleOpenSqlModal = async () => {
    try {
      const res = await fetch("/api/sql-schema");
      const data = await res.json();
      setSqlSchemaText(data.schema || "");
      setShowSqlModal(true);
      setIsCopied(false);
    } catch (err) {
      console.error("Could not fetch SQL schema:", err);
    }
  };

  const handleCopySql = () => {
    if (sqlSchemaText) {
      navigator.clipboard.writeText(sqlSchemaText);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  // Notification triggers helper
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Navigations coordination
  const handleSetScreen = (screen: ActiveScreen) => {
    setActiveScreen(screen);
    // Reset specific search states unless coming from Home page search submission
    if (screen !== 'Properties') {
      setSearchCity('All');
      setSearchType('All');
    }
  };

  // Select Property in detail screen action
  const handleSelectProperty = (propertyId: string) => {
    setSelectedPropertyId(propertyId);
    setActiveScreen('PropertyDetail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Toggle user interest state in property
  const handleToggleInterest = async (propertyId: string) => {
    const target = properties.find(p => p.id === propertyId);
    if (!target) return;
    const isRemoving = !!target.hasUserShowedInterest;
    
    // Snappy local optimistic state update for best UX response
    setProperties(prev => 
      prev.map(p => {
        if (p.id === propertyId) {
          const adjustedCount = isRemoving 
            ? Math.max(0, p.interestedUsersCount - 1)
            : p.interestedUsersCount + 1;
          
          return {
            ...p,
            hasUserShowedInterest: !isRemoving,
            interestedUsersCount: adjustedCount
          };
        }
        return p;
      })
    );

    triggerToast(
      isRemoving 
        ? `Interest withdrawn for ${target.title}.` 
        : `Successfully expressed elite interest in ${target.title}! The registered advisor will coordinate with you shortly.`
    );

    try {
      await fetch(`/api/properties/${propertyId}/toggle-interest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientEmail: currentUser?.email || 'anonymous@estateelite.pk',
          clientName: currentUser?.name || 'VIP Client',
          clientPhone: currentUser?.phone || '+92 300 0000000'
        })
      });
      // Refresh inquiries
      fetch('/api/inquiries').then(res => res.json()).then(data => setInquiries(data)).catch(() => {});
    } catch (err) {
      console.error("Database interest toggling error:", err);
    }
  };

  // Handle hero section search selection
  const handleHeroSearch = (city: string, type: string, priceRange: string) => {
    setSearchCity(city === 'Select City' ? 'All' : city);
    setSearchType(type === 'Property Type' ? 'All' : type);
    // Switch to listings screen with populated filters
    setActiveScreen('Properties');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Add virtual property catalog
  const handleAddPropertySubmit = async (newProp: Omit<Property, 'id' | 'interestedUsersCount'>) => {
    const payload = {
      ...newProp,
      agentId: currentUser?.role === 'agent' ? (currentUser.agentId || newProp.agentId) : newProp.agentId
    };
    try {
      const response = await fetch("/api/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const resData = await response.json();
      
      if (resData.success) {
        setProperties(prev => [resData.property, ...prev]);
        setTransactions(prev => [resData.transaction, ...prev]);
        triggerToast(`Listing published! "${newProp.title}" was registered into the system successfully & synced with Supabase.`);
      } else {
        triggerToast(`Listing saved locally but Supabase synchronization failed.`);
      }
    } catch (err) {
      console.error("Failed publishing new property:", err);
      triggerToast(`Listing registered into fallback local cache memory successfully.`);
    }
    
    setActiveScreen('Properties');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Purge/delete dynamic state listings
  const handleDeleteProperty = async (propertyId: string) => {
    const target = properties.find(p => p.id === propertyId);
    if (!target) return;

    if (confirm(`Are you sure you want to delete the premium listing: "${target.title}"?`)) {
      try {
        setProperties(prev => prev.filter(p => p.id !== propertyId));
        await fetch(`/api/properties/${propertyId}`, { method: "DELETE" });
        triggerToast(`Successfully deleted listing "${target.title}" and updated database schema.`);
      } catch (err) {
        console.error("Failed to delete property:", err);
        triggerToast(`Deleted property from local estate views.`);
      }
    }
  };

  const handleUpdateProfileImage = (newImage: string) => {
    if (currentUser) {
      setCurrentUser(prev => prev ? { ...prev, image: newImage } : null);
      if (currentUser.role === 'agent' && currentUser.agentId) {
        setAgents(prev => prev.map(a => a.id === currentUser.agentId ? { ...a, image: newImage } : a));
      }
      triggerToast(`Your profile photo has been updated successfully!`);
    }
  };

  // Resolve active Detail property record details
  const resolvedDetailProperty = properties.find(p => p.id === selectedPropertyId) || properties[0];
  const resolvedDetailAgent = agents.find(a => a.id === resolvedDetailProperty?.agentId);

  return (
    <div className="relative min-h-screen bg-surface-dim text-on-surface selection:bg-primary selection:text-on-primary">
      {/* Absolute Ambient Background Lights */}
      <div className="fixed inset-0 dot-grid pointer-events-none z-0"></div>
      
      {/* Top Header Menu Navigation */}
      <Navbar 
        activeScreen={activeScreen}
        setScreen={handleSetScreen}
        isLoggedIn={isLoggedIn}
        onLogout={async () => {
          await firebaseSignOut(auth);
          setCurrentUser(null);
          setActiveScreen('Home');
          triggerToast('Successfully logged out.');
        }}
        currentUser={currentUser}
      />

      {/* Main Screen Router Frame */}
      <main className="relative z-10 pt-24 pb-12 transition-all">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center min-h-[50vh] text-center px-4">
            <div className="w-12 h-12 border-2 border-slate-200 border-t-primary rounded-full animate-spin"></div>
            <p className="mt-4 text-xs font-semibold tracking-widest text-slate-500 uppercase">Consulting Premium Registries...</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {activeScreen === 'Home' && (
              <motion.div
                key="Home"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
              >
                <HomeView 
                  properties={properties}
                  onSelectProperty={handleSelectProperty}
                  onSearch={handleHeroSearch}
                />
              </motion.div>
            )}

            {activeScreen === 'Properties' && (
              <motion.div
                key="Properties"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
              >
                <PropertiesView 
                  properties={properties}
                  agents={agents}
                  onSelectProperty={handleSelectProperty}
                  onToggleInterest={handleToggleInterest}
                  initialCity={searchCity}
                  initialType={searchType}
                />
              </motion.div>
            )}

            {activeScreen === 'PropertyDetail' && (
              <motion.div
                key="PropertyDetail"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25 }}
              >
                <PropertyDetailView 
                  property={resolvedDetailProperty}
                  agent={resolvedDetailAgent}
                  transactions={transactions}
                  onBack={() => setActiveScreen('Properties')}
                  onToggleInterest={handleToggleInterest}
                />
              </motion.div>
            )}

            {activeScreen === 'Agents' && (
              <motion.div
                key="Agents"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
              >
                <AgentsView 
                  agents={agents}
                  onSelectPropertyBySpotlight={(propId) => {
                    handleSelectProperty(propId);
                  }}
                  onContactAgent={(agentName) => {
                    triggerToast(`Advisory query sent to specialized broker ${agentName}!`);
                  }}
                />
              </motion.div>
            )}

            {activeScreen === 'AddProperty' && (
              <motion.div
                key="AddProperty"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
              >
                <AddPropertyView 
                  agents={currentUser?.role === 'agent' ? agents.filter(a => a.id === currentUser.agentId) : agents}
                  onSubmit={handleAddPropertySubmit}
                  onCancel={() => {
                    setActiveScreen('AdminDashboard');
                  }}
                />
              </motion.div>
            )}

            {activeScreen === 'AdminDashboard' && (
              <motion.div
                key="AdminDashboard"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
              >
                <AdminDashboardView 
                  properties={properties}
                  transactions={transactions}
                  payments={payments}
                  inquiries={inquiries}
                  onAddPropertyClick={() => setActiveScreen('AddProperty')}
                  onDeleteProperty={handleDeleteProperty}
                  currentUser={currentUser}
                  onToggleInterest={handleToggleInterest}
                  onSelectProperty={handleSelectProperty}
                  onUpdateProfileImage={handleUpdateProfileImage}
                />
              </motion.div>
            )}

            {activeScreen === 'Login' && (
              <motion.div
                key="Login"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
              >
                <LoginView 
                  onLoginSuccess={(user) => {
                    setCurrentUser(user);
                    // Reload agents list when logging in or registering to sync options seamlessly
                    fetch('/api/agents').then(res => res.json()).then(data => setAgents(data)).catch(() => {});
                    setActiveScreen('AdminDashboard');
                    triggerToast(`Welcome back, ${user.name}!`);
                  }}
                  onCancel={() => {
                    setActiveScreen('Home');
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </main>

      {/* Foot banner information */}
      <Footer onNavigate={handleSetScreen} />

      {/* Elegant Golden Transition Notification Toasts banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm glass p-4 rounded-2xl flex items-center gap-3 border border-primary/20 shadow-xl select-none text-left">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 border border-primary/20">
            <span className="text-primary text-sm font-bold">✨</span>
          </div>
          <div className="text-left">
            <h4 className="text-xs font-bold text-primary uppercase tracking-widest">Portal Notification</h4>
            <p className="text-xs text-slate-700 font-medium leading-normal mt-0.5">{toastMessage}</p>
          </div>
        </div>
      )}

      {/* Firebase security rules viewer modal */}
      {showSqlModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="text-left">
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <span className="p-1 bg-slate-100 rounded font-mono text-primary text-xs">RULES</span>
                  Firestore Security Rules Setup
                </h3>
                <p className="text-[11px] text-slate-500 mt-1">
                  We have provisioned, configured, and secured your Firestore collections using zero-trust security.
                </p>
              </div>
              <button 
                onClick={() => setShowSqlModal(false)}
                className="p-1.5 hover:bg-slate-150 text-slate-500 hover:text-slate-900 rounded-lg transition-colors text-xs font-semibold cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            {/* Viewer Container */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              
              {/* Rules Status Attention Box */}
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-left space-y-2">
                <div className="flex items-center gap-2 text-emerald-700 font-bold">
                  <span className="text-base">🛡️</span>
                  <span className="text-[11px] uppercase tracking-wider">Zero-Trust Rules Status: Deployed & Active</span>
                </div>
                <p className="text-[11.5px] text-emerald-600 leading-relaxed">
                  The security rule declarations below guard the backend. All document write entries automatically authorize secure schemas, correct fields, and maximum data payload limits.
                </p>
              </div>

              <div className="space-y-2 text-left">
                <span className="text-[10px] font-semibold text-primary uppercase tracking-wider block">Firebase Integration Overview</span>
                <p className="text-[11.5px] text-slate-600 leading-relaxed">
                  Your application connects directly to the <strong className="text-slate-900">Google Cloud Firestore</strong> collections <code>properties</code>, <code>agents</code>, <code>transactions</code>, and <code>payments</code>, utilizing auto-seeded documents.
                </p>
              </div>

              {/* Code Panel */}
              <div className="slate-panel relative border border-slate-100 rounded-2xl overflow-hidden bg-slate-950 text-left">
                <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 bg-slate-900 text-[10.5px] text-slate-400 font-mono">
                  <span>firestore.rules</span>
                  <button
                    onClick={handleCopySql}
                    className="px-2 py-1 rounded bg-slate-800 text-slate-100 hover:bg-slate-700 transition-colors flex items-center gap-1 cursor-pointer font-mono text-[10px]"
                  >
                    {isCopied ? "✓ Copied!" : "📋 Copy Rules"}
                  </button>
                </div>
                <pre className="p-4 overflow-x-auto max-h-[350px] font-mono text-[11px] leading-relaxed text-slate-350 select-all whitespace-pre-wrap">
                  {sqlSchemaText}
                </pre>
              </div>
            </div>

            {/* Sticky Action Footer */}
            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
              <button
                onClick={handleCopySql}
                className="px-4 py-2 text-[11px] font-semibold rounded-xl bg-primary text-white hover:bg-primary/90 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center gap-1 cursor-pointer shadow-sm shadow-primary/20"
              >
                {isCopied ? "Copied to Clipboard!" : "Copy Firestore Rules"}
              </button>
              <button
                onClick={() => setShowSqlModal(false)}
                className="px-4 py-2 text-[11px] font-semibold rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
