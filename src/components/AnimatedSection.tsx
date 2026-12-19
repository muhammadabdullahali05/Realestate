import React from 'react';
import { HTMLMotionProps, motion, useReducedMotion, Variants } from 'motion/react';

interface MotionWrapperProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/** Shared easing curve — a confident, slightly overshooting ease-out. */
const EASE_OUT_SOFT = [0.22, 1, 0.36, 1] as const;

/**
 * ScrollReveal: fades content in as it enters the viewport, via
 * IntersectionObserver. Honours prefers-reduced-motion.
 */
export function ScrollReveal({ children, className = '', delay = 0 }: MotionWrapperProps) {
  const shouldReduceMotion = useReducedMotion();

  const variants: Variants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 20,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.45,
        ease: EASE_OUT_SOFT,
        delay,
      },
    },
  };

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
      variants={variants}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Orchestrates a short staggered entrance for a group of children. */
export function PageStaggerContainer({ children, className = '' }: MotionWrapperProps) {
  const variants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08 },
    },
  };

  return (
    <motion.div initial="hidden" animate="visible" variants={variants} className={className}>
      {children}
    </motion.div>
  );
}

export function PageStaggerItem({ children, className = '' }: MotionWrapperProps) {
  const shouldReduceMotion = useReducedMotion();

  const variants: Variants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 15,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.35, ease: EASE_OUT_SOFT },
    },
  };

  return (
    <motion.div variants={variants} className={className}>
      {children}
    </motion.div>
  );
}

/** Adds a subtle lift and shadow to cards on hover. */
export function DynamicHoverCard({ children, className = '' }: MotionWrapperProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      whileHover={
        shouldReduceMotion
          ? undefined
          : { scale: 1.02, y: -4, transition: { duration: 0.25, ease: 'easeOut' } }
      }
      className={`transition-shadow duration-300 ease-out hover:shadow-xl ${className}`}
    >
      {children}
    </motion.div>
  );
}

/** Click-shrink and hover-lift for CTAs. */
export function TouchButton({
  children,
  className = '',
  ...props
}: HTMLMotionProps<'button'> & { children?: React.ReactNode }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.button
      whileHover={shouldReduceMotion ? undefined : { scale: 1.015 }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.15, ease: 'easeInOut' }}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
}
