import { FormEvent, useState } from 'react';
import { ArrowRight, Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Twitter } from 'lucide-react';
import { ActiveScreen } from '../types';
import Logo from './ui/Logo';

interface FooterProps {
  onNavigate: (screen: ActiveScreen) => void;
}

const exploreLinks: Array<{ label: string; screen: ActiveScreen }> = [
  { label: 'Home', screen: 'Home' },
  { label: 'All properties', screen: 'Properties' },
  { label: 'Our agents', screen: 'Agents' },
  { label: 'Sign in', screen: 'Login' },
];

const serviceLinks = [
  'Buying a home',
  'Selling your property',
  'Investment advisory',
  'Legal & documentation',
  'Property valuation',
];

const socials = [
  { label: 'Facebook', Icon: Facebook },
  { label: 'Instagram', Icon: Instagram },
  { label: 'Twitter', Icon: Twitter },
  { label: 'LinkedIn', Icon: Linkedin },
];

export default function Footer({ onNavigate }: FooterProps) {
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubscribe = (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;
    setIsSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="relative mt-20 border-t border-outline-variant bg-surface-container-low">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10 py-14">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand + newsletter */}
          <div className="lg:col-span-4 space-y-5">
            <Logo onClick={() => onNavigate('Home')} />
            <p className="text-body-sm text-on-surface-variant max-w-sm">
              A curated marketplace for verified homes, apartments and commercial spaces across Lahore
              and Islamabad — every listing backed by a licensed advisor.
            </p>

            <form onSubmit={handleSubscribe} className="pt-1">
              <label
                htmlFor="footer-newsletter"
                className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-muted mb-2"
              >
                New listings, once a week
              </label>
              <div className="flex gap-2">
                <input
                  id="footer-newsletter"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="flex-1 min-w-0 rounded-full border border-outline-variant bg-surface px-4 py-2.5 text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none transition-colors"
                />
                <button
                  type="submit"
                  aria-label="Subscribe to the newsletter"
                  className="grid place-items-center w-11 h-11 flex-shrink-0 rounded-full bg-primary text-on-primary transition-all hover:bg-primary-hover active:scale-90 cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-2 text-[11px] text-on-surface-muted" role="status">
                {isSubscribed ? "You're on the list — look out for Friday's digest." : 'No spam. Unsubscribe anytime.'}
              </p>
            </form>
          </div>

          {/* Link columns */}
          <nav className="lg:col-span-2" aria-label="Explore">
            <h3 className="text-[10px] font-extrabold uppercase tracking-widest text-on-surface mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5">
              {exploreLinks.map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.screen)}
                    className="text-body-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="lg:col-span-3" aria-label="Services">
            <h3 className="text-[10px] font-extrabold uppercase tracking-widest text-on-surface mb-4">
              Services
            </h3>
            <ul className="space-y-2.5">
              {serviceLinks.map((label) => (
                <li key={label}>
                  <button
                    type="button"
                    onClick={() => onNavigate('Agents')}
                    className="text-body-sm text-on-surface-variant hover:text-primary transition-colors text-left cursor-pointer"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <h3 className="text-[10px] font-extrabold uppercase tracking-widest text-on-surface mb-4">
              Get in touch
            </h3>
            <ul className="space-y-3 text-body-sm text-on-surface-variant">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" aria-hidden="true" />
                <span>Gulberg III, Lahore &amp; Blue Area, Islamabad</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-primary flex-shrink-0" aria-hidden="true" />
                <a href="tel:+924235000000" className="hover:text-primary transition-colors">
                  +92 42 3500 0000
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-primary flex-shrink-0" aria-hidden="true" />
                <a href="mailto:hello@estateelite.pk" className="hover:text-primary transition-colors">
                  hello@estateelite.pk
                </a>
              </li>
            </ul>

            <div className="flex gap-2 mt-5">
              {socials.map(({ label, Icon }) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  title={label}
                  className="grid place-items-center w-9 h-9 rounded-full border border-outline-variant bg-surface text-on-surface-variant hover:text-primary hover:border-primary/40 transition-colors active:scale-90 cursor-pointer"
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-outline-variant flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[12px] text-on-surface-muted order-2 md:order-1">
            © {new Date().getFullYear()} EstateElite Pakistan. Built as a Database Systems project.
          </p>
          <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 order-1 md:order-2">
            {['Privacy policy', 'Terms of service', 'Contact support'].map((label) => (
              <li key={label}>
                <button
                  type="button"
                  className="text-[12px] font-medium text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
