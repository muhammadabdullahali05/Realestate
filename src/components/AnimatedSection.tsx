import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface MotionWrapperProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  key?: any;
}

/**
 * ScrollReveal: Animates elements as they enter the viewport using high-performance Intersection Observer.
 * Respects user's reduced-motion preference automatically.
 */
export function ScrollReveal({ children, className = '', delay = 0 }: MotionWrapperProps) {
  const shouldReduceMotion = useReducedMotion();

  // If user has prefers-reduced-motion, skip translations and fade in cleanly instantly,
  // or completely disable movement.
  const variants = {
    hidden: { 
      opacity: 0, 
      y: shouldReduceMotion ? 0 : 20 
    },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        duration: 0.4, 
        ease: [0.25, 1, 0.5, 1], // Smooth easeOut timing function
        delay 
      }
    }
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

/**
 * PageStaggerContainer & PageStaggerItem: Used to orchestrate brief staggered menu/page load transitions.
 */
export function PageStaggerContainer({ children, className = '' }: MotionWrapperProps) {
  const variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      }
    }
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={variants}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function PageStaggerItem({ children, className = '' }: MotionWrapperProps) {
  const shouldReduceMotion = useReducedMotion();

  const variants = {
    hidden: { 
      opacity: 0, 
      y: shouldReduceMotion ? 0 : 15 
    },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        duration: 0.35, 
        ease: [0.25, 1, 0.5, 1] 
      }
    }
  };

  return (
    <motion.div variants={variants} className={className}>
      {children}
    </motion.div>
  );
}

/**
 * DynamicHoverCard: Adds subtle scale and shadow lift to cards on hover.
 */
export function DynamicHoverCard({ children, className = '' }: MotionWrapperProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      whileHover={shouldReduceMotion ? {} : { 
        scale: 1.02, 
        y: -4,
        transition: { duration: 0.25, ease: 'easeOut' }
      }}
      className={`transition-shadow duration-300 ease-out hover:shadow-xl ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * TouchButton: Provides click-shrink and hover lift for standard CTAs and buttons.
 */
export function TouchButton({ children, className = '', ...props }: MotionWrapperProps & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.button
      whileHover={shouldReduceMotion ? {} : { scale: 1.015 }}
      whileTap={shouldReduceMotion ? {} : { scale: 0.97 }}
      transition={{ duration: 0.15, ease: 'easeInOut' }}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
}
