import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, Smile, Edit3, Check, Shirt } from 'lucide-react';
import { Character } from '../types';
import { soundscape } from '../audio/soundscape';
import { EASINGS, DURATIONS } from '../motion/transitions';

interface CharacterModalProps {
  character: Character | null;
  onClose: () => void;
  onOpenStudio?: (character: Character) => void;
}

export const CharacterModal: React.FC<CharacterModalProps> = ({ character, onClose, onOpenStudio }) => {
  if (!character) return null;

  // Editable placeholders
  const [customName, setCustomName] = useState<string>('');
  const [customDesc, setCustomDesc] = useState<string>('');
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [reactionEffect, setReactionEffect] = useState<'love' | 'pet' | null>(null);
  const [heartsCount, setHeartsCount] = useState<number>(0);

  const displayName = customName.trim() || character.defaultName;
  const displayDesc = customDesc.trim() || character.defaultDescription;

  const handleSendLove = () => {
    soundscape.playPop();
    soundscape.playChime(784);
    setReactionEffect('love');
    setHeartsCount(prev => prev + 1);
    setTimeout(() => setReactionEffect(null), 1400);
  };

  const handleHeadpat = () => {
    soundscape.playPop();
    if (character.id.startsWith('cat')) {
      soundscape.playPurr();
    } else {
      soundscape.playChime(659);
    }
    setReactionEffect('pet');
    setTimeout(() => setReactionEffect(null), 1400);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#352724]/40 backdrop-blur-xs"
        />

        {/* Floating Storybook Character Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 16 }}
          transition={{ duration: DURATIONS.medium, ease: EASINGS.editorial }}
          className="relative w-full max-w-lg bg-[#FAF8F5] rounded-3xl p-6 sm:p-8 shadow-2xl border border-[#E8DCCF] z-10 overflow-hidden max-h-[92vh] overflow-y-auto"
        >
          {/* Paper Grain Overlay */}
          <div className="absolute inset-0 paper-grain pointer-events-none opacity-60" />

          {/* Decorative Washi Tape at Top */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-32 h-7 washi-tape rotate-1 rounded-xs pointer-events-none z-20" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#F3EBE1] hover:bg-[#E9DDD0] text-[#6E554F] flex items-center justify-center transition-colors shadow-xs active:scale-95 cursor-pointer z-30"
            aria-label="Close card"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Header Tag */}
          <div className="flex flex-col items-center gap-2 mb-4 mt-1">
            <span
              className="inline-block px-3.5 py-1 rounded-full text-xs font-serif tracking-wider uppercase font-semibold text-white shadow-xs"
              style={{ backgroundColor: character.accentColor }}
            >
              {character.defaultName}
            </span>
          </div>

          {/* Character Portrait Frame */}
          <div className="relative w-48 h-48 sm:w-56 sm:h-56 mx-auto rounded-2xl overflow-hidden shadow-paper border-4 border-white bg-[#FFFDF9] mb-4">
            <motion.img
              src={character.avatarUrl}
              alt={character.title}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={
                reactionEffect === 'pet'
                  ? { scale: [1, 1.06, 0.98, 1.04, 1], rotate: [0, -3, 3, -1, 0], opacity: 1 }
                  : reactionEffect === 'love'
                  ? { scale: [1, 1.08, 1], opacity: 1 }
                  : { scale: 1, opacity: 1 }
              }
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full h-full object-cover"
              transition={{ duration: 0.4 }}
            />

            {/* Reaction Overlays */}
            <AnimatePresence>
              {reactionEffect === 'love' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1.15 }}
                  exit={{ opacity: 0, scale: 1.25 }}
                  transition={{ duration: 0.5, ease: EASINGS.editorial }}
                  className="absolute inset-0 flex items-center justify-center bg-rose-400/20 backdrop-blur-2xs pointer-events-none"
                >
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 0.6, repeat: 1, ease: EASINGS.editorial }}
                    className="p-4 rounded-full bg-white/90 shadow-lg text-velvet-rose"
                  >
                    <Heart className="w-12 h-12 fill-velvet-rose text-velvet-rose" />
                  </motion.div>
                </motion.div>
              )}
              {reactionEffect === 'pet' && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4, ease: EASINGS.editorial }}
                  className="absolute inset-0 flex flex-col items-center justify-center bg-amber-400/15 pointer-events-none text-2xl"
                >
                  <span className="text-xs font-serif bg-white/90 text-[#3A2926] px-2.5 py-1 rounded-full mt-1.5 shadow-xs border border-sand-200">
                    {character.id.startsWith('cat') ? '*gentle purrs*' : '*warm smile*'}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Editable Name Placeholder */}
          <div className="text-center mb-3">
            {isEditing ? (
              <div className="space-y-1">
                <input
                  type="text"
                  value={customName}
                  onChange={e => setCustomName(e.target.value)}
                  placeholder="Type character name placeholder..."
                  className="w-full text-center px-3 py-1.5 rounded-xl border border-rose-300 bg-white text-lg font-serif text-[#3A2926] focus:outline-none focus:ring-2 focus:ring-rose-400/50"
                  autoFocus
                />
                <p className="text-[10px] text-gray-500 font-sans">
                  Editable placeholder — feel free to name this character!
                </p>
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 group cursor-pointer" onClick={() => setIsEditing(true)}>
                <h3 className="text-2xl font-serif font-bold text-[#3A2824] tracking-tight">
                  {displayName}
                </h3>
                <Edit3 className="w-4 h-4 text-[#C28456] opacity-60 group-hover:opacity-100 transition-opacity" />
              </div>
            )}
          </div>

          {/* Character Quote */}
          <p className="text-center font-handwriting text-xl text-cozy-caramel mb-4 italic">
            {character.quote}
          </p>

          {/* Editable Description Placeholder */}
          <div className="bg-[#FFFDF9] p-4 rounded-2xl border border-[#EDE3D6] shadow-xs mb-4">
            {isEditing ? (
              <div className="space-y-2">
                <textarea
                  value={customDesc}
                  onChange={e => setCustomDesc(e.target.value)}
                  placeholder="Type custom biography or note placeholder..."
                  rows={3}
                  className="w-full p-2 text-sm font-sans rounded-lg border border-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-400/50 text-[#4D3A36]"
                />
                <button
                  onClick={() => setIsEditing(false)}
                  className="flex items-center gap-1 ml-auto text-xs font-medium px-3 py-1 bg-rose-500 text-white rounded-full shadow-xs hover:bg-rose-600 transition-colors"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Done Editing</span>
                </button>
              </div>
            ) : (
              <div className="relative group cursor-pointer" onClick={() => setIsEditing(true)}>
                <p className="text-xs sm:text-sm text-[#5C4843] leading-relaxed font-sans">
                  {displayDesc}
                </p>
                <span className="absolute bottom-0 right-0 text-[10px] text-[#A68F87] opacity-0 group-hover:opacity-100 transition-opacity">
                  Click to edit note ✎
                </span>
              </div>
            )}
          </div>

          {/* Personality Pills */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 mb-5">
            {character.personalityPills.map((pill, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded-full text-[11px] font-sans font-medium bg-[#F5EDE3] text-[#7A5F56] border border-[#E5DACB]"
              >
                {pill}
              </span>
            ))}
          </div>

          {/* Button to Open 2D Fashion Studio */}
          {onOpenStudio && (
            <div className="mb-4">
              <button
                onClick={() => {
                  soundscape.playChime(659);
                  onOpenStudio(character);
                }}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-chocolate-800 hover:bg-chocolate-900 text-ivory-50 text-xs font-sans font-medium shadow-paper transition-all active:scale-95 cursor-pointer"
              >
                <Shirt className="w-4 h-4 text-amber-300" />
                <span>Enter 2D Fashion Studio</span>
              </button>
            </div>
          )}

          {/* Interactive Cute Reaction Buttons */}
          <div className="flex items-center justify-center gap-3 pt-3 border-t border-[#EAE0D3]">
            <button
              onClick={handleSendLove}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-semibold shadow-xs transition-all active:scale-95 hover:shadow-paper"
            >
              <Heart className={`w-4 h-4 ${heartsCount > 0 ? 'fill-rose-500' : ''}`} />
              <span>Send Love {heartsCount > 0 && `(${heartsCount})`}</span>
            </button>

            <button
              onClick={handleHeadpat}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#FAF5EE] hover:bg-[#F2E7D8] text-cozy-caramel border border-[#E2D2C0] text-xs font-semibold shadow-xs transition-all active:scale-95 hover:shadow-paper"
            >
              <Smile className="w-4 h-4" />
              <span>
                {character.id.startsWith('cat') ? 'Gentle Headpat' : 'Warm Hug'}
              </span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
