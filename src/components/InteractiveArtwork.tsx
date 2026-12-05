import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Character } from '../types';
import { soundscape } from '../audio/soundscape';
import { EASINGS, DURATIONS } from '../motion/transitions';
import { assetUrl } from '../utils/assetUrl';

interface InteractiveArtworkProps {
  onSelectCharacter: (char: Character) => void;
}

export const CHARACTERS_DATA: Character[] = [
  {
    id: 'cat-left',
    title: 'Hachi',
    defaultName: 'Hachi',
    defaultRole: 'Hachi',
    defaultDescription: 'A tiny, gentle baby girl calico kitten with predominantly dark charcoal-black fur, warm honey-ginger patches, snowy white chest bib and tiny paws.',
    avatarUrl: assetUrl('/assets/avatar_cat_left.jpg'),
    realLifeDetails: 'Petite baby girl calico kitten with dark charcoal fur, honey ginger forehead patch, fluffy white bib, and big innocent eyes.',
    hotspot: {
      x: 16,
      y: 53,
      width: 34,
      height: 42,
      centerX: 33,
      centerY: 74,
    },
    accentColor: '#C28456',
    soundType: 'cat-left',
    quote: '"Tiny paws, big curious eyes, and endless sweet purrs." — Hachi',
    personalityPills: ['Little calico girl', 'Baby kitten', 'Flower crown', 'Sweet purrs'],
  },
  {
    id: 'girl-left',
    title: 'Yuki',
    defaultName: 'Yuki',
    defaultRole: 'Yuki',
    defaultDescription: 'With her signature layered wolfcut, cool nonchalant charm, retro headphones, baggy cargos, and effortless streetwear aesthetic.',
    avatarUrl: assetUrl('/assets/avatar_girl_left.jpg'),
    realLifeDetails: 'Messy textured wolfcut layers, baggy cargo pants, oversized vintage band tees, retro headphones, and effortless cool vibe.',
    hotspot: {
      x: 31,
      y: 2,
      width: 38,
      height: 52,
      centerX: 50,
      centerY: 28,
    },
    accentColor: '#3B82F6',
    soundType: 'girl-left',
    quote: '"Music in my ears, oversized fits, and zero regrets." — Yuki',
    personalityPills: ['Wolfcut layers', 'Oversized fits', 'Baggy cargo', 'Cool confidence'],
  },
  {
    id: 'cat-right',
    title: 'Reru',
    defaultName: 'Reru',
    defaultRole: 'Reru',
    defaultDescription: 'A sleek, alert teen boy orange-and-white tabby cat with bright golden-amber eyes, snowy white chest, tall upright ears, and his signature beaded bell collar.',
    avatarUrl: assetUrl('/assets/avatar_cat_right.jpg'),
    realLifeDetails: 'Sleek adolescent boy ginger tabby with crisp white facial blaze, snowy white chest and paws, amber eyes, and custom beaded bell collar.',
    hotspot: {
      x: 53,
      y: 51,
      width: 34,
      height: 44,
      centerX: 70,
      centerY: 73,
    },
    accentColor: '#F97316',
    soundType: 'cat-right',
    quote: '"Warm as golden sunshine, always ready for cuddles." — Reru',
    personalityPills: ['Teen boy tabby', 'Ginger & white', 'Beaded bell collar', 'Sleek & alert'],
  },
];

export const InteractiveArtwork: React.FC<InteractiveArtworkProps> = ({ onSelectCharacter }) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const handleMouseEnter = (char: Character) => {
    setHoveredId(char.id);

    // Play subtle hover tone
    if (char.id.startsWith('cat')) {
      soundscape.playMeow(char.id === 'cat-left');
    } else {
      soundscape.playChime(523.25 + (char.id === 'girl-left' ? 100 : 200));
    }
  };

  const handleMouseLeave = () => {
    setHoveredId(null);
  };

  const handleClick = (char: Character) => {
    soundscape.playPop();
    if (char.id.startsWith('cat')) {
      soundscape.playPurr();
    }
    onSelectCharacter(char);
  };

  return (
    <div className="relative w-full max-w-4xl mx-auto px-4 py-4">
      {/* Interactive Guidance Bar */}
      <div className="flex items-center justify-between mb-3 text-xs text-chocolate-600 font-sans">
        <div className="flex items-center gap-1.5 bg-sand-100/70 px-3.5 py-1.5 rounded-full border border-sand-200/60 shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-velvet-rose" />
          <span>
            Click any character to enter their <strong>2D Photo Styling & Dress-Up Studio</strong>
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-1 text-[11px] text-chocolate-400 font-medium">
          <span>Real Photographs • Layered Wardrobe</span>
        </div>
      </div>

      {/* Main Art Showcase Container */}
      <div className="relative w-full aspect-[4/3] bg-[#FCFAF7] rounded-3xl p-3 sm:p-4 shadow-paper border border-sand-200/80 overflow-hidden">
        {/* Artwork Canvas */}
        <div className="relative w-full h-full rounded-2xl overflow-hidden bg-white flex items-center justify-center border border-sand-200/50">
          
          {/* THE EXACT ORIGINAL UNMODIFIED UPLOADED IMAGE */}
          <img
            src={assetUrl('/assets/original.jpg')}
            alt="Original artistic illustration of Yuki, Hachi, and Reru"
            className="w-full h-full object-contain select-none transition-all duration-700 ease-out"
            style={{
              transform: hoveredId ? 'scale(1.006)' : 'scale(1)',
              filter: hoveredId ? 'brightness(0.97)' : 'brightness(1)',
            }}
          />

          {/* Interactive Transparent Hotspots for all 4 characters */}
          {CHARACTERS_DATA.map(char => {
            const isHovered = hoveredId === char.id;
            return (
              <button
                key={char.id}
                type="button"
                aria-label={`Interactive character: ${char.title}`}
                onClick={() => handleClick(char)}
                onMouseEnter={() => handleMouseEnter(char)}
                onMouseLeave={handleMouseLeave}
                onFocus={() => handleMouseEnter(char)}
                onBlur={handleMouseLeave}
                className="interactive-hotspot absolute cursor-pointer rounded-3xl transition-all duration-500 focus:outline-none focus:ring-2 focus:ring-velvet-rose/40"
                style={{
                  left: `${char.hotspot.x}%`,
                  top: `${char.hotspot.y}%`,
                  width: `${char.hotspot.width}%`,
                  height: `${char.hotspot.height}%`,
                  backgroundColor: isHovered ? 'rgba(255, 255, 255, 0.12)' : 'transparent',
                  boxShadow: isHovered
                    ? `0 12px 35px -5px ${char.accentColor}40, inset 0 0 20px ${char.accentColor}25`
                    : 'none',
                  border: isHovered ? `1.5px solid ${char.accentColor}99` : '1.5px solid transparent',
                  backdropFilter: isHovered ? 'brightness(1.04)' : 'none',
                }}
              >
                {/* Refined Editorial Tag on Hover */}
                <AnimatePresence>
                  {isHovered && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.96 }}
                      transition={{ duration: DURATIONS.fast, ease: EASINGS.editorial }}
                      className="absolute left-1/2 -top-11 -translate-x-1/2 z-30 pointer-events-none"
                    >
                      <div className="bg-[#2B211E]/95 text-[#FBF9F5] text-xs px-3.5 py-1.5 rounded-full shadow-lg backdrop-blur-md flex items-center gap-2 whitespace-nowrap border border-white/15 font-sans">
                        <span className="font-medium tracking-wide">{char.defaultName}</span>
                        <span className="flex items-center gap-0.5 text-[10px] text-sand-300 font-sans uppercase tracking-wider">
                          Style Look <ArrowRight className="w-2.5 h-2.5 inline" />
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Subtle calm indicator when idle */}
                {!hoveredId && (
                  <div className="absolute inset-0 pointer-events-none opacity-25 hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-2 right-2 w-2.5 h-2.5 rounded-full bg-white/80 backdrop-blur-xs shadow-xs" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Character Selector Thumbnails Quick Row */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        {CHARACTERS_DATA.map(char => {
          const isHovered = hoveredId === char.id;
          return (
            <button
              key={char.id}
              onClick={() => handleClick(char)}
              onMouseEnter={() => handleMouseEnter(char)}
              onMouseLeave={handleMouseLeave}
              className={`flex items-center gap-2.5 p-2 rounded-2xl bg-white/70 hover:bg-white border transition-all duration-300 text-left shadow-xs hover:shadow-paper ${
                isHovered ? 'ring-1 ring-velvet-rose/50 border-velvet-soft translate-y-[-1px]' : 'border-sand-200/70'
              }`}
            >
              <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 border border-sand-200 bg-ivory-50">
                <img
                  src={char.avatarUrl}
                  alt={char.title}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out"
                  style={{ transform: isHovered ? 'scale(1.08)' : 'scale(1)' }}
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-sans font-semibold text-chocolate-900 truncate">
                  {char.defaultName}
                </p>
                <p className="text-[10px] text-velvet-rose font-sans font-medium truncate flex items-center gap-0.5">
                  Dress-Up Studio <ArrowRight className="w-2 h-2 inline" />
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
