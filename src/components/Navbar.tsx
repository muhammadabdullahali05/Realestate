import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { ActiveScreen } from '../types';

interface NavbarProps {
  activeScreen: ActiveScreen;
  setScreen: (screen: ActiveScreen) => void;
  isLoggedIn: boolean;
  onLogout: () => void;
  currentUser: { name: string; email: string; role: 'admin' | 'agent' | 'client'; agentId?: string; license?: string; phone?: string } | null;
}

export default function Navbar({
  activeScreen,
  setScreen,
  isLoggedIn,
  onLogout,
  currentUser,
}: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  const getRoleLabel = () => {
    if (!currentUser) return '';
    if (currentUser.role === 'admin') return 'Admin';
    if (currentUser.role === 'agent') return 'Agent';
    return 'VIP Client';
  };

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${
      isScrolled 
        ? "bg-white/95 border-b border-slate-200 shadow-md backdrop-blur-lg" 
        : "bg-white/85 border-b border-slate-200/60 shadow-xs backdrop-blur-md"
    }`}>
      <div className={`flex justify-between items-center px-6 md:px-16 max-w-full mx-auto transition-all duration-300 ${
        isScrolled ? 'py-2.5' : 'py-4'
      }`}>
        {/* Logo */}
        <div 
          onClick={() => setScreen('Home')}
          className="font-extrabold text-2xl text-blue-600 hover:text-blue-700 tracking-tight font-sans cursor-pointer hover:opacity-90 select-none transition-all duration-300 flex items-center gap-2 active:scale-95 transform"
        >
          <span>EstateElite</span>
        </div>

        {/* Links */}
        <div className="hidden md:flex items-center gap-8">
          <button
            onClick={() => setScreen('Home')}
            className={`font-sans font-bold text-sm pb-1 transition-all duration-300 cursor-pointer ${
              activeScreen === 'Home'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-slate-500 hover:text-blue-600'
            }`}
          >
            Home
          </button>
          
          <button
            onClick={() => setScreen('Properties')}
            className={`font-sans font-bold text-sm pb-1 transition-all duration-300 cursor-pointer ${
              activeScreen === 'Properties' || activeScreen === 'PropertyDetail'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-slate-500 hover:text-blue-600'
            }`}
          >
            Properties
          </button>

          <button
            onClick={() => setScreen('Agents')}
            className={`font-sans font-bold text-sm pb-1 transition-all duration-300 cursor-pointer ${
              activeScreen === 'Agents'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-slate-500 hover:text-blue-600'
            }`}
          >
            Agents
          </button>

          {isLoggedIn && (
            <button
              onClick={() => setScreen('AdminDashboard')}
              className={`font-sans font-bold text-sm pb-1 transition-all duration-300 cursor-pointer ${
                activeScreen === 'AdminDashboard'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-slate-500 hover:text-blue-600'
              }`}
            >
              {currentUser?.role === 'client' ? 'VIP Portal' : 'Dashboard'}
            </button>
          )}

          {/* User Welcome badge */}
          {isLoggedIn && currentUser && (
            <div className="flex items-center gap-2 bg-blue-50 border border-blue-100/80 px-3.5 py-1.5 rounded-full select-none">
              <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
              <span className="text-xs text-slate-800 font-sans font-bold truncate max-w-[150px]">
                {currentUser.name}
              </span>
              <span className="text-[9px] uppercase tracking-widest font-mono px-2 py-0.5 bg-blue-100 border border-blue-200 text-blue-700 rounded-full font-bold">
                {getRoleLabel()}
              </span>
            </div>
          )}

          {isLoggedIn ? (
            <button
              onClick={onLogout}
              className="bg-transparent hover:bg-slate-100 border border-slate-200 text-slate-600 font-bold py-2 px-6 rounded-full active:scale-95 transition-all text-xs uppercase tracking-widest cursor-pointer"
            >
              Logout
            </button>
          ) : (
            <button
              onClick={() => setScreen('Login')}
              className={`bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-full active:scale-95 transition-all text-xs uppercase tracking-widest cursor-pointer shadow-md shadow-blue-500/10 ${
                activeScreen === 'Login' ? 'ring-2 ring-blue-600/30' : ''
              }`}
            >
              Login
            </button>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex md:hidden items-center gap-4">
          {isLoggedIn && currentUser && (
            <div className="text-[10px] bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-full text-blue-700 font-bold">
              {currentUser.name.split(' ')[0]}
            </div>
          )}

          {!isLoggedIn ? (
            <button
              onClick={() => setScreen('Login')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 px-4 rounded-full text-xs transition-colors cursor-pointer"
            >
              Login
            </button>
          ) : (
            <button
              onClick={() => setScreen('AdminDashboard')}
              className="text-blue-600 font-bold py-1.5 px-3 rounded-full text-xs border border-blue-200 bg-blue-50/50 active:scale-95 cursor-pointer"
            >
              {currentUser?.role === 'client' ? 'VIP' : 'Panel'}
            </button>
          )}

          <button 
            onClick={() => setScreen('Properties')}
            className="text-primary p-1 hover:bg-white/5 rounded-full cursor-pointer"
          >
            <Search className="w-5 h-5" />
          </button>

          {isLoggedIn && (
            <button
              onClick={onLogout}
              className="text-xs text-on-surface-variant hover:text-on-surface underline cursor-pointer"
            >
              Logout
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
