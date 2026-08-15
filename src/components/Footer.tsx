import { Globe, Share2 } from 'lucide-react';

interface FooterProps {
  onNavigate: (screen: 'Home' | 'Properties' | 'Agents') => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-surface-container-lowest dark:bg-surface-container-lowest border-t border-outline-variant w-full py-8 mt-12">
      <div className="flex flex-col md:flex-row justify-between items-center px-6 md:px-16 gap-6 max-w-full mx-auto">
        <div className="flex flex-col items-center md:items-start gap-2">
          <span 
            onClick={() => onNavigate('Home')}
            className="font-title-md text-title-md text-primary font-bold cursor-pointer hover:opacity-85"
          >
            EstateElite
          </span>
          <p className="font-body-sm text-body-sm text-on-surface-variant text-center md:text-left">
            © 2026 EstateElite Pakistan. All rights reserved.
          </p>
        </div>
        
        <div className="flex flex-wrap justify-center gap-6 md:gap-8">
          <button 
            type="button"
            className="text-on-surface-variant hover:text-secondary transition-colors font-body-sm text-body-sm"
          >
            Privacy Policy
          </button>
          <button 
            type="button"
            className="text-on-surface-variant hover:text-secondary transition-colors font-body-sm text-body-sm"
          >
            Terms of Service
          </button>
          <button 
            type="button"
            className="text-on-surface-variant hover:text-secondary transition-colors font-body-sm text-body-sm"
          >
            Contact Support
          </button>
        </div>

        <div className="flex gap-4">
          <button
            type="button"
            title="Website"
            className="w-10 h-10 rounded-full bg-slate-50 border border-slate-200/80 flex items-center justify-center hover:text-blue-600 transition-all active:scale-95 hover:bg-slate-100"
          >
            <Globe className="w-4 h-4 text-slate-500" />
          </button>
          <button
            type="button"
            title="Share"
            className="w-10 h-10 rounded-full bg-slate-50 border border-slate-200/80 flex items-center justify-center hover:text-blue-600 transition-all active:scale-95 hover:bg-slate-100"
          >
            <Share2 className="w-4 h-4 text-slate-500" />
          </button>
        </div>
      </div>
    </footer>
  );
}
