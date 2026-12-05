import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Volume2,
  VolumeX,
  BookOpen,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

import { soundscape } from './audio/soundscape';
import { Character } from './types';
import { AmbientCanvas } from './components/AmbientCanvas';
import { CustomCursor } from './components/CustomCursor';
import { DrawingReveal } from './components/DrawingReveal';
import { InteractiveArtwork, CHARACTERS_DATA } from './components/InteractiveArtwork';
import { FashionStudio } from './components/FashionStudio';
import { CharacterModal } from './components/CharacterModal';
import { Scrapbook } from './components/Scrapbook';
import { sceneMotionVariants, EASINGS } from './motion/transitions';

export type SceneState = 'scene-1-sketch' | 'scene-2-selection' | 'scene-3-transition' | 'scene-4-dressup';

export const App: React.FC = () => {
  // Five-Scene Artistic Narrative State Machine (defaulting directly to dress-up studio)
  const [currentScene, setCurrentScene] = useState<SceneState>('scene-4-dressup');
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [selectedFashionChar, setSelectedFashionChar] = useState<Character>(() => {
    const pick = (id: string) => CHARACTERS_DATA.find(c => c.id === id) || CHARACTERS_DATA[0];
    if (typeof window !== 'undefined') {
      const search = window.location.search;
      if (search.includes('char=cat-left') || search.includes('char=hachi')) {
        return pick('cat-left');
      } else if (search.includes('char=cat-right') || search.includes('char=reru')) {
        return pick('cat-right');
      } else if (search.includes('char=girl-left') || search.includes('char=yuki') || search.includes('char=yeye') || search.includes('char=yeka')) {
        return pick('girl-left');
      }
    }
    return pick('girl-left');
  });
  const [transitionTarget, setTransitionTarget] = useState<Character | null>(null);

  // App-level state
  const [isScrapbookOpen, setIsScrapbookOpen] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });
  const [revealKey, setRevealKey] = useState(0);

  // Check URL hash / query on initial load to allow direct entry to studio
  useEffect(() => {
    const pick = (id: string) => CHARACTERS_DATA.find(c => c.id === id) || CHARACTERS_DATA[0];
    if (typeof window !== 'undefined') {
      const search = window.location.search;
      if (search.includes('char=cat-left') || search.includes('char=hachi')) {
        setSelectedFashionChar(pick('cat-left'));
      } else if (search.includes('char=cat-right') || search.includes('char=reru')) {
        setSelectedFashionChar(pick('cat-right'));
      } else if (search.includes('char=girl-left') || search.includes('char=yuki') || search.includes('char=yeye') || search.includes('char=yeka')) {
        setSelectedFashionChar(pick('girl-left'));
      }
      if (window.location.hash === '#studio' || search.includes('studio')) {
        setCurrentScene('scene-4-dressup');
      }
    }
  }, []);

  // Sync with system reduced motion preference changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener?.('change', handleChange);
    return () => mediaQuery.removeEventListener?.('change', handleChange);
  }, []);

  // Initialize audio on first user click anywhere
  useEffect(() => {
    const handleFirstInteraction = () => {
      if (!isMusicPlaying && !isMuted) {
        soundscape.startMusic();
        setIsMusicPlaying(true);
      }
      window.removeEventListener('click', handleFirstInteraction);
    };

    window.addEventListener('click', handleFirstInteraction, { once: true });
    return () => window.removeEventListener('click', handleFirstInteraction);
  }, [isMusicPlaying, isMuted]);

  const toggleMusic = () => {
    soundscape.playPop();
    const playing = soundscape.toggleMusic();
    setIsMusicPlaying(playing);
  };

  const toggleMute = () => {
    soundscape.playPop();
    const muted = soundscape.toggleMute();
    setIsMuted(muted);
  };

  // Replay Opening Sketch Animation (Scene 1)
  const handleReplayAnimation = () => {
    soundscape.playPaperRustle();
    setRevealKey(prev => prev + 1);
    setCurrentScene('scene-1-sketch');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // When Scene 1 (Drawing Reveal) finishes
  const handleRevealComplete = () => {
    setCurrentScene('scene-2-selection');
  };

  // When a character hotspot is clicked in Scene 2
  const handleSelectCharacterForStyling = (char: Character) => {
    soundscape.playChime(char.id.startsWith('cat') ? 784 : 659.25);
    setTransitionTarget(char);
    setSelectedFashionChar(char);
    setCurrentScene('scene-3-transition');

    // Smooth cinematic portal transition into Scene 4 (Fashion Studio)
    setTimeout(() => {
      setCurrentScene('scene-4-dressup');
    }, 850);
  };

  // Return from Scene 4 (Dress-Up Studio) back to Scene 2 (Original 2D Artwork)
  const handleBackToIllustration = () => {
    soundscape.playPaperRustle();
    setCurrentScene('scene-2-selection');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen w-full bg-[#FAF8F5] text-[#423835] overflow-x-hidden selection:bg-rose-100 selection:text-rose-900">
      {/* Background Ambient Canvas */}
      <AmbientCanvas reducedMotion={reducedMotion} />

      {/* Interactive Cursor */}
      <CustomCursor />

      {/* Top Floating Storybook Navigation Bar */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-[#FAF8F5]/90 border-b border-[#EBDCCF] px-4 py-3 transition-colors">
        <div className="max-w-6xl mx-auto flex items-center justify-between">

          {/* Logo & Scene Status */}
          <div
            onClick={handleReplayAnimation}
            className="flex items-center gap-2.5 cursor-pointer group select-none"
            title="Click to replay the natural sketch opening"
          >
            <div className="w-8 h-8 rounded-full bg-sand-100 flex items-center justify-center text-xs font-serif font-semibold text-chocolate-700 border border-sand-200 group-hover:scale-105 transition-transform">
              P
            </div>
            <div>
              <h1 className="font-display text-base sm:text-lg text-chocolate-900 leading-none group-hover:text-velvet-deep transition-colors">
                Pawrent
              </h1>
              <p className="text-[10px] font-sans tracking-[0.2em] uppercase text-chocolate-400 mt-0.5">
                {currentScene === 'scene-1-sketch' && 'Scene 1 • Sketch Reveal'}
                {currentScene === 'scene-2-selection' && 'Scene 2 • Gallery Selection'}
                {currentScene === 'scene-3-transition' && 'Scene 3 • Entering Studio...'}
                {currentScene === 'scene-4-dressup' && 'Scene 4 • 2D Dress-Up Playground'}
              </p>
            </div>
          </div>

          {/* Quick Controls: Replay, Scrapbook, Music, Mute */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Replay Sketch Animation Button */}
            <button
              onClick={handleReplayAnimation}
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/70 hover:bg-white text-chocolate-700 border border-sand-200/80 text-xs font-sans font-medium shadow-xs transition-all active:scale-95"
              title="Watch natural sketch drawing animation again"
            >
              <RotateCcw className="w-3.5 h-3.5 text-chocolate-500" />
              <span>Watch Again</span>
            </button>

            {/* Direct Studio Mode Button */}
            <button
              onClick={() => {
                soundscape.playPop();
                if (currentScene === 'scene-4-dressup') {
                  setCurrentScene('scene-2-selection');
                } else {
                  setCurrentScene('scene-4-dressup');
                }
              }}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-sans font-medium transition-all shadow-xs cursor-pointer active:scale-95 ${currentScene === 'scene-4-dressup'
                  ? 'bg-chocolate-800 text-ivory-50 font-semibold'
                  : 'bg-sand-100 hover:bg-sand-200 text-chocolate-800 border border-sand-200'
                }`}
              title="Toggle 2D Fashion Playground Studio"
            >
              <Sparkles className="w-3.5 h-3.5 text-velvet-rose" />
              <span>{currentScene === 'scene-4-dressup' ? 'Gallery View' : 'Fashion Studio'}</span>
            </button>

            {/* "Little Moments" Scrapbook Button */}
            <button
              onClick={() => {
                soundscape.playPaperRustle();
                setIsScrapbookOpen(true);
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-sand-100 hover:bg-sand-200 text-chocolate-800 border border-sand-200 text-xs font-sans font-medium shadow-xs transition-all active:scale-95"
            >
              <BookOpen className="w-3.5 h-3.5 text-chocolate-500" />
              <span>Little Moments</span>
            </button>

            {/* Ambient Music Box Toggle */}
            <button
              onClick={toggleMusic}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-sans font-medium border transition-all active:scale-95 ${isMusicPlaying
                  ? 'bg-sand-200/90 text-chocolate-900 border-sand-300 shadow-xs'
                  : 'bg-white/70 text-chocolate-500 border-sand-200/80 hover:bg-white'
                }`}
              title={isMusicPlaying ? 'Pause Ambient Melody' : 'Play Ambient Melody'}
            >
              {/* Subtle dynamic sound wave bars instead of cartoon bounce */}
              <div className="flex items-end gap-[2px] h-3.5 w-3.5 justify-center py-0.5">
                <span
                  className={`w-[2.5px] rounded-full transition-all duration-300 ${isMusicPlaying ? 'bg-velvet-rose animate-pulse h-3' : 'bg-chocolate-400 h-1.5'
                    }`}
                  style={{ animationDuration: '0.9s' }}
                />
                <span
                  className={`w-[2.5px] rounded-full transition-all duration-300 ${isMusicPlaying ? 'bg-velvet-deep animate-pulse h-3.5' : 'bg-chocolate-400 h-2.5'
                    }`}
                  style={{ animationDuration: '0.65s', animationDelay: '0.2s' }}
                />
                <span
                  className={`w-[2.5px] rounded-full transition-all duration-300 ${isMusicPlaying ? 'bg-velvet-rose animate-pulse h-2' : 'bg-chocolate-400 h-1.5'
                    }`}
                  style={{ animationDuration: '0.8s', animationDelay: '0.4s' }}
                />
              </div>
              <span className="hidden md:inline font-sans text-xs">
                {isMusicPlaying ? 'Melody Playing' : 'Ambient Music'}
              </span>
            </button>

            {/* Audio Mute Toggle */}
            <button
              onClick={toggleMute}
              className="w-8 h-8 rounded-full bg-white/70 hover:bg-white text-chocolate-600 border border-sand-200/80 flex items-center justify-center transition-colors shadow-xs active:scale-95"
              title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5 text-velvet-rose" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>

            {/* Reduced Motion Toggle */}
            <button
              onClick={() => setReducedMotion(!reducedMotion)}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-colors shadow-xs ${reducedMotion
                  ? 'bg-amber-100 text-amber-800 border border-amber-300'
                  : 'bg-white/70 hover:bg-white text-chocolate-600 border border-sand-200/80'
                }`}
              title="Toggle Reduced Motion"
            >
              {reducedMotion ? 'Low' : 'Full'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Narrative Stage */}
      <main className="relative z-10 max-w-6xl mx-auto py-6 sm:py-10 px-4">
        <AnimatePresence mode="wait">

          {/* ========================================================= */}
          {/* SCENE 1: NATURAL SKETCH REVEAL                            */}
          {/* ========================================================= */}
          {currentScene === 'scene-1-sketch' && (
            <motion.div
              key={`scene-1-sketch-${revealKey}`}
              variants={sceneMotionVariants(reducedMotion)}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <DrawingReveal onComplete={handleRevealComplete} isReplay={revealKey > 0} />
            </motion.div>
          )}

          {/* ========================================================= */}
          {/* SCENE 2: INTERACTIVE CHARACTER SELECTION                  */}
          {/* ========================================================= */}
          {currentScene === 'scene-2-selection' && (
            <motion.div
              key="scene-2-selection"
              variants={sceneMotionVariants(reducedMotion)}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-8"
            >
              {/* Header Title */}
              <div className="text-center px-4">
                <span className="inline-block px-3.5 py-1 mb-2.5 text-[11px] uppercase tracking-[0.25em] text-chocolate-500 bg-sand-100/80 rounded-full font-sans font-semibold border border-sand-200/60">
                  Scene 2 • Gallery Selection
                </span>
                <h2 className="text-4xl sm:text-5xl font-display text-chocolate-900 tracking-tight">
                  Pawrent
                </h2>
                <p className="font-sans text-xs sm:text-sm text-chocolate-500 mt-2 font-medium">
                  Select Hachi, Yuki, or Reru to enter their interactive 2D fashion atelier
                </p>
              </div>

              {/* Exact Original Uploaded Illustration with Precise Interactive Hotspots */}
              <InteractiveArtwork onSelectCharacter={handleSelectCharacterForStyling} />

              {/* Bottom Story Callout Banner */}
              <div className="max-w-3xl mx-auto mt-6">
                <div className="bg-[#FCFAF7] p-5 rounded-3xl border border-sand-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-sand-100 border border-sand-200 flex items-center justify-center text-chocolate-600 shrink-0">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-display font-medium text-base text-chocolate-900">
                        "Warm hearts, soft paws, countless little moments."
                      </h4>
                      <p className="text-xs text-chocolate-500 font-sans mt-0.5">
                        Collect memories in the scrapbook or style each companion with real fashion pieces.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      soundscape.playPaperRustle();
                      setIsScrapbookOpen(true);
                    }}
                    className="shrink-0 px-4 py-2 rounded-full bg-chocolate-800 hover:bg-chocolate-900 text-ivory-50 text-xs font-sans font-medium tracking-wide shadow-xs transition-all active:scale-95 cursor-pointer"
                  >
                    Open Scrapbook
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ========================================================= */}
          {/* SCENE 3: CINEMATIC DISSOLVE INTO DRESS-UP STUDIO          */}
          {/* ========================================================= */}
          {currentScene === 'scene-3-transition' && transitionTarget && (
            <motion.div
              key="scene-3-transition"
              variants={sceneMotionVariants(reducedMotion)}
              initial="initial"
              animate="animate"
              exit="exit"
              className="w-full max-w-xl mx-auto py-20 px-4 flex flex-col items-center justify-center text-center"
            >
              <div className="relative mb-6">
                {/* Soft ambient spotlight aura with filmic breathing */}
                <motion.div
                  initial={{ opacity: 0.3, scale: 0.9 }}
                  animate={{ opacity: [0.35, 0.65, 0.45], scale: [0.95, 1.05, 1] }}
                  transition={{ duration: 1.2, ease: EASINGS.ambient, repeat: Infinity, repeatType: 'reverse' }}
                  className="w-48 h-48 rounded-full bg-gradient-to-tr from-sand-200/60 via-velvet-soft/30 to-sand-300/50 blur-2xl absolute inset-0 -m-4 pointer-events-none"
                />

                {/* Character Portrait Vignette */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.92, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: EASINGS.editorial }}
                  className="relative w-36 h-44 rounded-3xl overflow-hidden shadow-paper border-4 border-white bg-ivory-50 mx-auto"
                >
                  <img
                    src={transitionTarget.avatarUrl}
                    alt={transitionTarget.title}
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.15, ease: EASINGS.editorial }}
                className="space-y-2.5 relative z-10"
              >
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-sans font-medium text-chocolate-700 bg-sand-100/90 border border-sand-200/80 shadow-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-velvet-rose animate-pulse" />
                  <span>Entering Styling Studio...</span>
                </div>
                <h3 className="text-3xl sm:text-4xl font-display text-chocolate-900 font-normal">
                  {transitionTarget.defaultName}
                </h3>
                <p className="font-sans text-xs tracking-wider uppercase text-chocolate-400">
                  Interactive 2D Paper Doll Fashion Studio
                </p>
              </motion.div>
            </motion.div>
          )}

          {/* ========================================================= */}
          {/* SCENE 4: INTERACTIVE 2D PAPER DOLL DRESS-UP ATELIER       */}
          {/* ========================================================= */}
          {currentScene === 'scene-4-dressup' && (
            <motion.div
              key="scene-4-dressup"
              variants={sceneMotionVariants(reducedMotion)}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <FashionStudio
                initialCharacter={selectedFashionChar}
                allCharacters={CHARACTERS_DATA}
                onBackToGallery={handleBackToIllustration}
              />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Floating Character Detail Modal (When requested) */}
      <CharacterModal
        character={selectedCharacter}
        onClose={() => setSelectedCharacter(null)}
        onOpenStudio={(char) => {
          setSelectedCharacter(null);
          handleSelectCharacterForStyling(char);
        }}
      />

      {/* "Little Moments" Scrapbook Modal */}
      <Scrapbook
        isOpen={isScrapbookOpen}
        onClose={() => setIsScrapbookOpen(false)}
      />
    </div>
  );
};
