import { Variants, Transition } from 'framer-motion';

/**
 * Editorial Motion System — Inspired by Indie Film, Kinfolk, and Real-Life Mood
 * Replaces cartoonish bounces with weightful, fluid, and cinematic deceleration curves.
 */

// Custom cubic-bezier easing functions
export const EASINGS = {
  // Ultra-smooth decelerated curve for page transitions, modals, and major reveals
  editorial: [0.16, 1, 0.3, 1] as [number, number, number, number],
  // Elegant, natural ease for organic micro-interactions and camera drift
  filmic: [0.25, 0.1, 0.25, 1] as [number, number, number, number],
  // Gentle ease-in-out for ambient floating, breathing, and paper rustling
  ambient: [0.42, 0, 0.58, 1] as [number, number, number, number],
  // Swift exit ease for dismissing overlays without dragging
  exit: [0.7, 0, 0.84, 0] as [number, number, number, number],
};

export const DURATIONS = {
  instant: 0.15,
  fast: 0.25,
  medium: 0.45,
  slow: 0.75,
  scene: 0.85,
  ambient: 3.5,
};

// Scene-level page transitions (Subtle film dissolve & spatial drift)
export const sceneMotionVariants = (reduced = false): Variants => ({
  initial: {
    opacity: 0,
    y: reduced ? 0 : 12,
    scale: reduced ? 1 : 0.992,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: reduced ? DURATIONS.fast : DURATIONS.scene,
      ease: EASINGS.editorial,
    },
  },
  exit: {
    opacity: 0,
    y: reduced ? 0 : -8,
    scale: reduced ? 1 : 0.995,
    transition: {
      duration: reduced ? DURATIONS.instant : DURATIONS.fast,
      ease: EASINGS.exit,
    },
  },
});

// Editorial Card & Floating Panel Entrance
export const editorialCardVariants = (reduced = false): Variants => ({
  hidden: {
    opacity: 0,
    y: reduced ? 0 : 16,
    scale: reduced ? 1 : 0.985,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: reduced ? DURATIONS.fast : DURATIONS.medium,
      ease: EASINGS.editorial,
    },
  },
  exit: {
    opacity: 0,
    y: reduced ? 0 : 8,
    scale: reduced ? 1 : 0.985,
    transition: {
      duration: DURATIONS.fast,
      ease: EASINGS.exit,
    },
  },
});

// Polaroid Real-Life Memory Modal
export const polaroidModalVariants = (reduced = false): Variants => ({
  hidden: {
    opacity: 0,
    scale: reduced ? 1 : 0.94,
    y: reduced ? 0 : 20,
    rotate: reduced ? 0 : -1.5,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    rotate: 0,
    transition: {
      duration: reduced ? DURATIONS.fast : 0.55,
      ease: EASINGS.editorial,
    },
  },
  exit: {
    opacity: 0,
    scale: reduced ? 1 : 0.96,
    y: reduced ? 0 : 12,
    rotate: reduced ? 0 : 1,
    transition: {
      duration: DURATIONS.fast,
      ease: EASINGS.exit,
    },
  },
});

// Delicate Spotlight Focus on Character Hover
export const spotlightGlowTransition: Transition = {
  duration: DURATIONS.medium,
  ease: EASINGS.editorial,
};

// Subtle ambient harmonic drift (replaces frantic bouncing)
export const ambientDriftAnimation = (reduced = false) => {
  if (reduced) return {};
  return {
    y: [-2, 2, -2],
    transition: {
      duration: 4.8,
      repeat: Infinity,
      ease: EASINGS.ambient,
    },
  };
};
