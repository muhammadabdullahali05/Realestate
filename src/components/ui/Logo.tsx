interface LogoProps {
  onClick?: () => void;
  className?: string;
  /** Hide the wordmark and show only the glyph (used in tight spaces). */
  compact?: boolean;
}

export default function Logo({ onClick, className = '', compact = false }: LogoProps) {
  const Element = onClick ? 'button' : 'div';

  return (
    <Element
      {...(onClick ? { onClick, type: 'button' as const, 'aria-label': 'EstateElite — go to home' } : {})}
      className={`group flex items-center gap-2.5 select-none ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      <span className="relative grid place-items-center w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-primary-hover shadow-[0_6px_16px_-6px] shadow-primary/70 transition-transform duration-300 group-hover:scale-105 group-active:scale-95">
        <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
          <path d="M12 3.5 3.75 10v10.5h5.5v-5.75h5.5v5.75h5.5V10z" fill="white" />
        </svg>
        <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-gold ring-2 ring-surface" />
      </span>

      {!compact && (
        <span className="flex flex-col items-start leading-none">
          <span className="font-extrabold text-xl tracking-tight text-on-surface">
            Estate<span className="text-primary">Elite</span>
          </span>
          <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-on-surface-muted mt-0.5">
            Pakistan
          </span>
        </span>
      )}
    </Element>
  );
}
