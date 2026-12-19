import { Bath, Bed, Heart, MapPin, Maximize, Sparkles, ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { Agent, Property } from '../../types';
import { formatNumber, formatPKR, formatPricePerSqft, initialsOf } from '../../lib/format';
import SafeImage from './SafeImage';

interface PropertyCardProps {
  property: Property;
  agent?: Agent;
  onSelect: (propertyId: string) => void;
  onToggleInterest?: (propertyId: string) => void;
  /** 'grid' is the default card; 'list' is the wide row used by the list view. */
  layout?: 'grid' | 'list';
  index?: number;
}

const typeLabels: Record<string, string> = {
  House: 'House',
  Apartment: 'Apartment',
  Commercial: 'Commercial',
};

export default function PropertyCard({
  property,
  agent,
  onSelect,
  onToggleInterest,
  layout = 'grid',
  index = 0,
}: PropertyCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const price = formatPKR(property.priceRaw, property.priceFormatted);
  const perSqft = formatPricePerSqft(property.priceRaw, property.sqft);
  const isList = layout === 'list';

  const stats = [
    property.bedrooms > 0 && { icon: Bed, label: `${property.bedrooms} bed` },
    property.bathrooms > 0 && { icon: Bath, label: `${property.bathrooms} bath` },
    { icon: Maximize, label: `${formatNumber(property.sqft)} sqft` },
  ].filter(Boolean) as Array<{ icon: typeof Bed; label: string }>;

  return (
    <motion.article
      initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.3), ease: [0.22, 1, 0.36, 1] }}
      className={`group surface-card hover-lift rounded-3xl overflow-hidden flex ${
        isList ? 'flex-col sm:flex-row' : 'flex-col'
      }`}
    >
      {/* Cover */}
      <div className={`relative ${isList ? 'sm:w-72 sm:flex-shrink-0' : ''}`}>
        <SafeImage
          src={property.image}
          alt={property.title}
          fallbackLabel={property.title}
          wrapperClassName={isList ? 'h-52 sm:h-full w-full' : 'h-56 w-full'}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Readability scrim for the overlaid chips */}
        <div
          className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/65 to-transparent pointer-events-none"
          aria-hidden="true"
        />

        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-black/55 backdrop-blur-sm px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
            {typeLabels[property.type] ?? property.type}
          </span>
          {property.isPremium && (
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-on-secondary shadow-sm">
              <Sparkles className="w-3 h-3" aria-hidden="true" /> Premium
            </span>
          )}
        </div>

        {onToggleInterest && (
          <button
            type="button"
            onClick={() => onToggleInterest(property.id)}
            aria-pressed={!!property.hasUserShowedInterest}
            aria-label={
              property.hasUserShowedInterest
                ? `Remove interest in ${property.title}`
                : `Save ${property.title} to your shortlist`
            }
            className={`absolute top-3 right-3 grid place-items-center w-9 h-9 rounded-full backdrop-blur-sm transition-all duration-200 active:scale-90 ${
              property.hasUserShowedInterest
                ? 'bg-error text-white'
                : 'bg-black/45 text-white hover:bg-black/70'
            }`}
          >
            <Heart
              className={`w-4 h-4 ${property.hasUserShowedInterest ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
          </button>
        )}

        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
          <div>
            <p className="text-white font-extrabold text-lg leading-none drop-shadow-sm">{price}</p>
            {perSqft && (
              <p className="text-white/75 text-[11px] font-semibold mt-1 leading-none">{perSqft}</p>
            )}
          </div>
          {property.interestedUsersCount > 0 && (
            <span className="rounded-full bg-white/18 backdrop-blur-sm px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              {property.interestedUsersCount} interested
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col flex-grow gap-4">
        <div>
          <h3 className="text-title-md font-bold text-on-surface leading-snug line-clamp-1 group-hover:text-primary transition-colors">
            {property.title}
          </h3>
          <p className="mt-1.5 flex items-center gap-1.5 text-body-sm text-on-surface-variant">
            <MapPin className="w-4 h-4 text-primary flex-shrink-0" aria-hidden="true" />
            <span className="truncate">{property.address}</span>
          </p>
        </div>

        <ul className="flex flex-wrap gap-x-4 gap-y-2 text-body-sm text-on-surface-variant">
          {stats.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-1.5">
              <Icon className="w-4 h-4 text-primary/80" aria-hidden="true" />
              <span className="font-medium">{label}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-4 border-t border-outline-variant flex items-center justify-between gap-3">
          {agent ? (
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="grid place-items-center w-8 h-8 rounded-full bg-primary-container text-on-primary-container text-[11px] font-extrabold flex-shrink-0 overflow-hidden">
                {agent.image ? (
                  <SafeImage
                    src={agent.image}
                    alt=""
                    wrapperClassName="w-8 h-8 rounded-full"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  initialsOf(agent.name)
                )}
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] font-bold text-on-surface truncate">{agent.name}</span>
                <span className="block text-[10px] uppercase tracking-wider text-on-surface-muted">
                  Listing advisor
                </span>
              </span>
            </div>
          ) : (
            <span className="text-[11px] uppercase tracking-wider text-on-surface-muted font-bold">
              {property.city}
            </span>
          )}

          <button
            type="button"
            onClick={() => onSelect(property.id)}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-[11px] font-bold uppercase tracking-widest text-on-primary transition-all hover:bg-primary-hover active:scale-95 flex-shrink-0"
          >
            View
            <ArrowRight
              className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
