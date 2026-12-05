import React from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Heart, BookOpen } from 'lucide-react';
import { soundscape } from '../audio/soundscape';

interface FinalSectionProps {
  onReplay: () => void;
  onOpenScrapbook: () => void;
}

export const FinalSection: React.FC<FinalSectionProps> = ({ onReplay, onOpenScrapbook }) => {
  const handleReplayClick = () => {
    soundscape.playPop();
    soundscape.playChime(659);
    onReplay();
  };

  const handleScrapbookClick = () => {
    soundscape.playPaperRustle();
    onOpenScrapbook();
  };

  return (
    <section className="relative w-full max-w-4xl mx-auto px-4 py-16 text-center">
      {/* Decorative Storybook Divider */}
      <div className="flex items-center justify-center gap-3 mb-8">
        <div className="w-16 sm:w-28 h-px bg-gradient-to-r from-transparent to-[#D6C2AF]" />
        <span className="w-2 h-2 rounded-full bg-[#C28456]/60 select-none" />
        <div className="w-16 sm:w-28 h-px bg-gradient-to-l from-transparent to-[#D6C2AF]" />
      </div>

      {/* Main Quote */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="space-y-4"
      >
        <p className="font-handwriting text-3xl sm:text-4xl md:text-5xl text-[#3A2723] leading-relaxed">
          “Warm hearts, soft paws, countless little moments.”
        </p>

        <p className="font-serif italic text-base sm:text-lg text-[#856D65] max-w-xl mx-auto">
          In a world of rush and noise, here lies a gentle haven—where cozy companionship and soft paws leave golden prints across every passing day.
        </p>
      </motion.div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-4 mt-10">
        <button
          onClick={handleReplayClick}
          className="flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#D07A7E] to-[#B8565B] hover:from-[#C06A6E] hover:to-[#A8464B] text-white font-serif tracking-wide text-base font-semibold shadow-paper hover:shadow-paper-lg transition-all duration-300 active:scale-95 group"
        >
          <RotateCcw className="w-4 h-4 transition-transform group-hover:-rotate-90 duration-300" />
          <span>Watch Again</span>
        </button>

        <button
          onClick={handleScrapbookClick}
          className="flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#FAF5EE] hover:bg-[#F2E7D8] text-[#56423E] border border-[#DECFBE] font-serif tracking-wide text-base font-semibold shadow-xs hover:shadow-paper transition-all duration-300 active:scale-95"
        >
          <BookOpen className="w-4 h-4 text-cozy-caramel" />
          <span>Little Moments Scrapbook</span>
        </button>
      </div>

      {/* Vintage Colophon Footer */}
      <div className="mt-16 pt-8 border-t border-[#E8DACB]/60 text-xs text-[#9E8880] font-sans flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="flex items-center gap-1">
          <span>Crafted with love & tenderness for a pawrent and her furry companions</span>
          <Heart className="w-3.5 h-3.5 fill-rose-400 text-rose-400 inline" />
        </p>
        <p className="font-serif italic text-sm text-[#7D665E]">
          Pawrent • An Illustrated Digital Experience
        </p>
      </div>
    </section>
  );
};
