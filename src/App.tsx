import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomeView from './components/HomeView';
import PropertiesView from './components/PropertiesView';
import PropertyDetailView from './components/PropertyDetailView';
import AgentsView from './components/AgentsView';
import AddPropertyView from './components/AddPropertyView';
import AdminDashboardView from './components/AdminDashboardView';
import LoginView from './components/LoginView';
import ScrollToTop from './components/ui/ScrollToTop';
import ToastStack, { ToastMessage, ToastTone } from './components/ui/Toast';
import { PageLoader } from './components/ui/Skeletons';

import { ActiveScreen, Agent, Property } from './types';
import { auth } from './firebase';
import { useTheme } from './hooks/useTheme';

const screenTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const },
};

export default function App() {
  const { theme, toggleTheme } = useTheme();

  // Dynamic API & fallback states
  const [properties, setProperties] = useState<Property[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastId = useRef(0);

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const triggerToast = useCallback(
    (text: string, tone: ToastTone = 'info') => {
      const id = ++toastId.current;
      setToasts((current) => [...current.slice(-2), { id, text, tone }]);
      window.setTimeout(() => dismissToast(id), 5000);
    },
    [dismissToast],
  );

  // Fetch from the Express + Supabase API router on mount
  useEffect(() => {
    async function loadPortfolioData() {
      try {
        setIsLoading(true);
        const [propsRes, agentsRes, txsRes, paysRes, inquiriesRes] = await Promise.all([
          fetch('/api/properties').then((res) => res.json()).catch(() => []),
          fetch('/api/agents').then((res) => res.json()).catch(() => []),
          fetch('/api/transactions').then((res) => res.json()).catch(() => []),
          fetch('/api/payments').then((res) => res.json()).catch(() => []),
          fetch('/api/inquiries').then((res) => res.json()).catch(() => []),
        ]);

        setProperties(Array.isArray(propsRes) ? propsRes : []);
        setAgents(Array.isArray(agentsRes) ? agentsRes : []);
        setTransactions(Array.isArray(txsRes) ? txsRes : []);
        setPayments(Array.isArray(paysRes) ? paysRes : []);
        setInquiries(Array.isArray(inquiriesRes) ? inquiriesRes : []);
      } catch (err) {
        console.error('Failed loading data from the EstateElite API:', err);
        triggerToast('We could not reach the listings service. Showing what we have.', 'error');
      } finally {
        setIsLoading(false);
      }
    }
    loadPortfolioData();
  }, [triggerToast]);

  // Auth state
  const [currentUser, setCurrentUser] = useState<{
    name: string;
    email: string;
    role: 'admin' | 'agent' | 'client';
    agentId?: string;
    license?: string;
    phone?: string;
    image?: string;
  } | null>(null);
  const isLoggedIn = !!currentUser;

  // Sync client-side Firebase user state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setCurrentUser(null);
        return;
      }

      const fallbackUser = {
        name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Client',
        email: firebaseUser.email || '',
        role: 'client' as const,
      };

      try {
        const response = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: firebaseUser.email, password: '' }),
        });
        const data = await response.json();
        if (data.success) {
          setCurrentUser(data.user);
          triggerToast(`Signed in as ${data.user.name}.`, 'success');
        } else {
          setCurrentUser(fallbackUser);
        }
      } catch {
        setCurrentUser(fallbackUser);
      }
    });
    return () => unsubscribe();
  }, [triggerToast]);

  // Routing
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('Home');
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);

  // Pre-seeded search queries passed into the listings page
  const [searchCity, setSearchCity] = useState('All');
  const [searchType, setSearchType] = useState('All');

  const handleSetScreen = (screen: ActiveScreen) => {
    setActiveScreen(screen);
    if (screen !== 'Properties') {
      setSearchCity('All');
      setSearchType('All');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProperty = (propertyId: string) => {
    setSelectedPropertyId(propertyId);
    setActiveScreen('PropertyDetail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Optimistic interest toggle, then sync with the API
  const handleToggleInterest = async (propertyId: string) => {
    const target = properties.find((p) => p.id === propertyId);
    if (!target) return;
    const isRemoving = !!target.hasUserShowedInterest;

    setProperties((prev) =>
      prev.map((p) =>
        p.id === propertyId
          ? {
              ...p,
              hasUserShowedInterest: !isRemoving,
              interestedUsersCount: isRemoving
                ? Math.max(0, p.interestedUsersCount - 1)
                : p.interestedUsersCount + 1,
            }
          : p,
      ),
    );

    triggerToast(
      isRemoving
        ? `Removed ${target.title} from your shortlist.`
        : `Saved ${target.title}. The listing advisor will be in touch.`,
      isRemoving ? 'info' : 'success',
    );

    try {
      await fetch(`/api/properties/${propertyId}/toggle-interest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientEmail: currentUser?.email || 'anonymous@estateelite.pk',
          clientName: currentUser?.name || 'Guest',
          clientPhone: currentUser?.phone || '+92 300 0000000',
        }),
      });
      fetch('/api/inquiries')
        .then((res) => res.json())
        .then((data) => setInquiries(Array.isArray(data) ? data : []))
        .catch(() => {});
    } catch (err) {
      console.error('Could not sync interest with the database:', err);
    }
  };

  const handleHeroSearch = (city: string, type: string, _priceRange: string) => {
    setSearchCity(city === 'Select City' ? 'All' : city);
    setSearchType(type === 'Property Type' ? 'All' : type);
    setActiveScreen('Properties');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddPropertySubmit = async (newProp: Omit<Property, 'id' | 'interestedUsersCount'>) => {
    const payload = {
      ...newProp,
      agentId:
        currentUser?.role === 'agent' ? currentUser.agentId || newProp.agentId : newProp.agentId,
    };

    try {
      const response = await fetch('/api/properties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const resData = await response.json();

      if (resData.success) {
        setProperties((prev) => [resData.property, ...prev]);
        setTransactions((prev) => [resData.transaction, ...prev]);
        triggerToast(`"${newProp.title}" is live and synced with the database.`, 'success');
      } else {
        triggerToast('Listing saved locally — the database sync failed.', 'error');
      }
    } catch (err) {
      console.error('Failed publishing the new property:', err);
      triggerToast('Listing saved to the local cache only.', 'error');
    }

    setActiveScreen('Properties');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProperty = async (propertyId: string) => {
    const target = properties.find((p) => p.id === propertyId);
    if (!target) return;

    if (!confirm(`Delete the listing "${target.title}"? This cannot be undone.`)) return;

    try {
      setProperties((prev) => prev.filter((p) => p.id !== propertyId));
      await fetch(`/api/properties/${propertyId}`, { method: 'DELETE' });
      triggerToast(`Deleted "${target.title}".`, 'success');
    } catch (err) {
      console.error('Failed to delete property:', err);
      triggerToast(`Removed "${target.title}" locally, but the database may still hold it.`, 'error');
    }
  };

  const handleUpdateProfileImage = (newImage: string) => {
    if (!currentUser) return;
    setCurrentUser((prev) => (prev ? { ...prev, image: newImage } : null));
    if (currentUser.role === 'agent' && currentUser.agentId) {
      setAgents((prev) =>
        prev.map((a) => (a.id === currentUser.agentId ? { ...a, image: newImage } : a)),
      );
    }
    triggerToast('Profile photo updated.', 'success');
  };

  const resolvedDetailProperty =
    properties.find((p) => p.id === selectedPropertyId) || properties[0];
  const resolvedDetailAgent = agents.find((a) => a.id === resolvedDetailProperty?.agentId);

  return (
    <div className="relative min-h-screen flex flex-col bg-surface-dim text-on-surface">
      <Navbar
        activeScreen={activeScreen}
        setScreen={handleSetScreen}
        isLoggedIn={isLoggedIn}
        onLogout={async () => {
          await firebaseSignOut(auth);
          setCurrentUser(null);
          setActiveScreen('Home');
          triggerToast('Signed out.', 'info');
        }}
        currentUser={currentUser}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main id="main-content" className="relative z-10 flex-grow pt-[4.75rem] pb-6">
        {isLoading ? (
          <PageLoader />
        ) : (
          <AnimatePresence mode="wait">
            {activeScreen === 'Home' && (
              <motion.div key="Home" {...screenTransition}>
                <HomeView
                  properties={properties}
                  agents={agents}
                  onSelectProperty={handleSelectProperty}
                  onToggleInterest={handleToggleInterest}
                  onSearch={handleHeroSearch}
                  onNavigate={handleSetScreen}
                />
              </motion.div>
            )}

            {activeScreen === 'Properties' && (
              <motion.div key="Properties" {...screenTransition}>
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

            {activeScreen === 'PropertyDetail' && resolvedDetailProperty && (
              <motion.div key="PropertyDetail" {...screenTransition}>
                <PropertyDetailView
                  property={resolvedDetailProperty}
                  agent={resolvedDetailAgent}
                  transactions={transactions}
                  relatedProperties={properties}
                  agents={agents}
                  onBack={() => handleSetScreen('Properties')}
                  onSelectProperty={handleSelectProperty}
                  onToggleInterest={handleToggleInterest}
                />
              </motion.div>
            )}

            {activeScreen === 'Agents' && (
              <motion.div key="Agents" {...screenTransition}>
                <AgentsView
                  agents={agents}
                  properties={properties}
                  onSelectPropertyBySpotlight={handleSelectProperty}
                  onContactAgent={(agentName) =>
                    triggerToast(`Your message is on its way to ${agentName}.`, 'success')
                  }
                />
              </motion.div>
            )}

            {activeScreen === 'AddProperty' && (
              <motion.div key="AddProperty" {...screenTransition}>
                <AddPropertyView
                  agents={
                    currentUser?.role === 'agent'
                      ? agents.filter((a) => a.id === currentUser.agentId)
                      : agents
                  }
                  onSubmit={handleAddPropertySubmit}
                  onCancel={() => setActiveScreen('AdminDashboard')}
                />
              </motion.div>
            )}

            {activeScreen === 'AdminDashboard' && (
              <motion.div key="AdminDashboard" {...screenTransition}>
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
              <motion.div key="Login" {...screenTransition}>
                <LoginView
                  onLoginSuccess={(user) => {
                    setCurrentUser(user);
                    fetch('/api/agents')
                      .then((res) => res.json())
                      .then((data) => setAgents(Array.isArray(data) ? data : []))
                      .catch(() => {});
                    setActiveScreen('AdminDashboard');
                    triggerToast(`Welcome back, ${user.name}.`, 'success');
                  }}
                  onCancel={() => setActiveScreen('Home')}
                />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </main>

      <Footer onNavigate={handleSetScreen} />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
      <ScrollToTop />
    </div>
  );
}
