import { useEffect, useState } from 'react';
import { LayoutDashboard, LogOut, Menu, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ActiveScreen } from '../types';
import { Theme } from '../hooks/useTheme';
import { initialsOf } from '../lib/format';
import Logo from './ui/Logo';
import ThemeToggle from './ui/ThemeToggle';

interface NavbarProps {
  activeScreen: ActiveScreen;
  setScreen: (screen: ActiveScreen) => void;
  isLoggedIn: boolean;
  onLogout: () => void;
  currentUser: {
    name: string;
    email: string;
    role: 'admin' | 'agent' | 'client';
    agentId?: string;
    license?: string;
    phone?: string;
    image?: string;
  } | null;
  theme: Theme;
  onToggleTheme: () => void;
}

const navLinks: Array<{ screen: ActiveScreen; label: string; matches: ActiveScreen[] }> = [
  { screen: 'Home', label: 'Home', matches: ['Home'] },
  { screen: 'Properties', label: 'Properties', matches: ['Properties', 'PropertyDetail'] },
  { screen: 'Agents', label: 'Agents', matches: ['Agents'] },
];

export default function Navbar({
  activeScreen,
  setScreen,
  isLoggedIn,
  onLogout,
  currentUser,
  theme,
  onToggleTheme,
}: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16);
      const scrollable = document.body.scrollHeight - window.innerHeight;
      setScrollProgress(scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close the drawer on Escape, and lock the page behind it.
  useEffect(() => {
    if (!isMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isMenuOpen]);

  const roleLabel =
    currentUser?.role === 'admin' ? 'Admin' : currentUser?.role === 'agent' ? 'Agent' : 'Client';

  const dashboardLabel = currentUser?.role === 'client' ? 'My portal' : 'Dashboard';

  const go = (screen: ActiveScreen) => {
    setScreen(screen);
    setIsMenuOpen(false);
  };

  const isActive = (link: (typeof navLinks)[number]) => link.matches.includes(activeScreen);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-on-primary"
      >
        Skip to content
      </a>

      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-surface/88 backdrop-blur-xl border-b border-outline-variant shadow-sm'
            : 'bg-surface/55 backdrop-blur-md border-b border-transparent'
        }`}
      >
        <nav
          aria-label="Main"
          className={`mx-auto max-w-[1440px] flex items-center justify-between gap-4 px-5 md:px-10 transition-all duration-300 ${
            isScrolled ? 'py-2.5' : 'py-4'
          }`}
        >
          <Logo onClick={() => go('Home')} />

          {/* Desktop links */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <button
                key={link.screen}
                type="button"
                onClick={() => go(link.screen)}
                aria-current={isActive(link) ? 'page' : undefined}
                className={`relative px-4 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                  isActive(link)
                    ? 'text-primary'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                }`}
              >
                {link.label}
                {isActive(link) && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-primary-container"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
              </button>
            ))}

            {isLoggedIn && (
              <button
                type="button"
                onClick={() => go('AdminDashboard')}
                aria-current={activeScreen === 'AdminDashboard' ? 'page' : undefined}
                className={`relative px-4 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                  activeScreen === 'AdminDashboard'
                    ? 'text-primary'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                }`}
              >
                {dashboardLabel}
                {activeScreen === 'AdminDashboard' && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-primary-container"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
              </button>
            )}
          </div>

          {/* Desktop actions */}
          <div className="hidden lg:flex items-center gap-3">
            <button
              type="button"
              onClick={() => go('Properties')}
              aria-label="Search properties"
              className="grid place-items-center w-9 h-9 rounded-full border border-outline-variant bg-surface-container-low text-on-surface-variant hover:text-primary hover:border-primary/40 transition-colors active:scale-90 cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>

            <ThemeToggle theme={theme} onToggle={onToggleTheme} />

            {isLoggedIn && currentUser ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => go('AdminDashboard')}
                  className="flex items-center gap-2.5 rounded-full border border-outline-variant bg-surface-container-low py-1 pl-1 pr-3.5 hover:border-primary/40 transition-colors cursor-pointer"
                >
                  <span className="grid place-items-center w-7 h-7 rounded-full bg-primary text-on-primary text-[11px] font-extrabold overflow-hidden">
                    {currentUser.image ? (
                      <img
                        src={currentUser.image}
                        alt=""
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      initialsOf(currentUser.name)
                    )}
                  </span>
                  <span className="flex flex-col items-start leading-none">
                    <span className="text-xs font-bold text-on-surface max-w-[120px] truncate">
                      {currentUser.name}
                    </span>
                    <span className="text-[9px] font-bold uppercase tracking-widest text-on-surface-muted mt-0.5">
                      {roleLabel}
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onLogout}
                  aria-label="Log out"
                  title="Log out"
                  className="grid place-items-center w-9 h-9 rounded-full border border-outline-variant text-on-surface-variant hover:text-error hover:border-error/40 transition-colors active:scale-90 cursor-pointer"
                >
                  <LogOut className="w-[18px] h-[18px]" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => go('Login')}
                className="rounded-full bg-primary px-6 py-2.5 text-xs font-bold uppercase tracking-widest text-on-primary shadow-[var(--shadow-glow)] transition-all hover:bg-primary-hover active:scale-95 cursor-pointer"
              >
                Sign in
              </button>
            )}
          </div>

          {/* Mobile actions */}
          <div className="flex lg:hidden items-center gap-2">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={isMenuOpen}
              className="grid place-items-center w-10 h-10 rounded-full border border-outline-variant bg-surface-container-low text-on-surface transition-colors active:scale-90 cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </nav>

        {/* Reading progress */}
        <div
          className="h-0.5 bg-gradient-to-r from-primary to-secondary origin-left transition-transform duration-150"
          style={{ transform: `scaleX(${scrollProgress})` }}
          aria-hidden="true"
        />
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 z-[55] bg-black/55 backdrop-blur-sm lg:hidden"
              aria-hidden="true"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
              className="fixed top-0 right-0 bottom-0 z-[56] w-[min(20rem,86vw)] bg-surface border-l border-outline-variant p-6 flex flex-col gap-6 lg:hidden overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <Logo />
                <button
                  type="button"
                  onClick={() => setIsMenuOpen(false)}
                  aria-label="Close menu"
                  className="grid place-items-center w-9 h-9 rounded-full border border-outline-variant text-on-surface-variant cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              {isLoggedIn && currentUser && (
                <div className="flex items-center gap-3 rounded-2xl bg-surface-container-low border border-outline-variant p-3">
                  <span className="grid place-items-center w-10 h-10 rounded-full bg-primary text-on-primary text-xs font-extrabold overflow-hidden flex-shrink-0">
                    {currentUser.image ? (
                      <img
                        src={currentUser.image}
                        alt=""
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      initialsOf(currentUser.name)
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-on-surface truncate">
                      {currentUser.name}
                    </span>
                    <span className="block text-[10px] font-bold uppercase tracking-widest text-primary">
                      {roleLabel}
                    </span>
                  </span>
                </div>
              )}

              <div className="flex flex-col gap-1">
                {navLinks.map((link) => (
                  <button
                    key={link.screen}
                    type="button"
                    onClick={() => go(link.screen)}
                    className={`flex items-center justify-between rounded-2xl px-4 py-3 text-base font-semibold transition-colors cursor-pointer ${
                      isActive(link)
                        ? 'bg-primary-container text-on-primary-container'
                        : 'text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    {link.label}
                  </button>
                ))}

                {isLoggedIn && (
                  <button
                    type="button"
                    onClick={() => go('AdminDashboard')}
                    className={`flex items-center gap-2 rounded-2xl px-4 py-3 text-base font-semibold transition-colors cursor-pointer ${
                      activeScreen === 'AdminDashboard'
                        ? 'bg-primary-container text-on-primary-container'
                        : 'text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                    {dashboardLabel}
                  </button>
                )}
              </div>

              <div className="mt-auto pt-4 border-t border-outline-variant">
                {isLoggedIn ? (
                  <button
                    type="button"
                    onClick={() => {
                      onLogout();
                      setIsMenuOpen(false);
                    }}
                    className="w-full rounded-full border border-outline-variant py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant hover:text-error hover:border-error/40 transition-colors cursor-pointer"
                  >
                    Log out
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => go('Login')}
                    className="w-full rounded-full bg-primary py-3 text-xs font-bold uppercase tracking-widest text-on-primary transition-colors hover:bg-primary-hover cursor-pointer"
                  >
                    Sign in
                  </button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
