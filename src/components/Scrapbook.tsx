import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Sparkles, Upload } from 'lucide-react';
import { MemoryPolaroid, StickyNote, PlacedSticker } from '../types';
import { soundscape } from '../audio/soundscape';
import { EASINGS, DURATIONS } from '../motion/transitions';
import { assetUrl } from '../utils/assetUrl';

interface ScrapbookProps {
  isOpen: boolean;
  onClose: () => void;
}

const DEFAULT_POLAROIDS: MemoryPolaroid[] = [
  {
    id: 'p1',
    imageUrl: assetUrl('/assets/avatar_girl_left.jpg'),
    caption: 'Yuki listening to 2000s indie mixes',
    date: 'Studio Rooftop',
    rotation: -2,
  },
  {
    id: 'p3',
    imageUrl: assetUrl('/assets/avatar_cat_left.jpg'),
    caption: 'Hachi chasing sunlight ribbons',
    date: 'Cozy Morning',
    rotation: -3,
  },
  {
    id: 'p4',
    imageUrl: assetUrl('/assets/avatar_cat_right.jpg'),
    caption: 'Reru showing off his beaded bell collar',
    date: 'Afternoon Nap',
    rotation: 1,
  },
];

const DEFAULT_NOTES: StickyNote[] = [
  {
    id: 'n1',
    text: 'Some souls don’t need words to understand each other—just a warm look and a quiet purr.',
    author: 'Little Memory',
    color: '#FEF9C3', // soft pastel yellow
    rotation: -2,
  },
  {
    id: 'n2',
    text: 'Home isn’t four walls, it’s soft paws and warm hearts beating in harmony.',
    author: 'Storybook Note',
    color: '#FCE7F3', // soft rose pink
    rotation: 3,
  },
  {
    id: 'n3',
    text: 'Click on any photo or note to customize your own memory book.',
    author: 'Tip',
    color: '#E0F2FE', // soft sky
    rotation: -1,
  },
];

const STICKER_PALETTE = ['✦', '♡', '✿', '★'];

export const Scrapbook: React.FC<ScrapbookProps> = ({ isOpen, onClose }) => {
  const [polaroids, setPolaroids] = useState<MemoryPolaroid[]>(DEFAULT_POLAROIDS);
  const [notes, setNotes] = useState<StickyNote[]>(DEFAULT_NOTES);
  const [placedStickers, setPlacedStickers] = useState<PlacedSticker[]>([
    { id: 's1', emoji: '♡', x: 18, y: 32, scale: 1.2, rotation: -12 },
    { id: 's2', emoji: '✦', x: 82, y: 22, scale: 1.1, rotation: 15 },
  ]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  if (!isOpen) return null;

  // Handle uploading user photo into polaroid
  const handleUploadPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = event => {
        const url = event.target?.result as string;
        const newPolaroid: MemoryPolaroid = {
          id: `custom-${Date.now()}`,
          imageUrl: url,
          caption: 'My cozy moment with my loved ones',
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          rotation: (Math.random() * 6 - 3),
          isCustom: true,
        };
        setPolaroids(prev => [newPolaroid, ...prev]);
        soundscape.playPaperRustle();
      };
      reader.readAsDataURL(file);
    }
  };

  // Add new sticky note
  const handleAddNote = () => {
    soundscape.playPop();
    const colors = ['#FEF9C3', '#FCE7F3', '#DCFCE7', '#E0F2FE'];
    const newNote: StickyNote = {
      id: `note-${Date.now()}`,
      text: 'Click here to write your sweet handwritten memory or thought...',
      author: 'You',
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: (Math.random() * 6 - 3),
    };
    setNotes(prev => [...prev, newNote]);
    setEditingNoteId(newNote.id);
  };

  // Stamp sticker onto scrapbook
  const handleAddSticker = (emoji: string) => {
    soundscape.playPop();
    const newSticker: PlacedSticker = {
      id: `sticker-${Date.now()}`,
      emoji,
      x: 30 + Math.random() * 40,
      y: 20 + Math.random() * 60,
      scale: 1 + Math.random() * 0.4,
      rotation: Math.random() * 30 - 15,
    };
    setPlacedStickers(prev => [...prev, newSticker]);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            soundscape.playPaperRustle();
            onClose();
          }}
          className="fixed inset-0 bg-[#2C211F]/50 backdrop-blur-xs"
        />

        {/* Scrapbook Journal Album Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ duration: DURATIONS.medium, ease: EASINGS.editorial }}
          className="relative w-full max-w-5xl my-auto bg-[#F8F4EE] rounded-3xl p-5 sm:p-8 shadow-2xl border-2 border-[#DFD1C2] z-10 overflow-hidden"
        >
          {/* Paper Texture Overlay */}
          <div className="absolute inset-0 paper-grain pointer-events-none opacity-50" />

          {/* Album Header Ribbon */}
          <div className="relative flex items-center justify-between pb-4 mb-6 border-b border-[#E4D5C5]">
            <div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#3E2D2A] tracking-tight">
                Little Moments
              </h2>
              <p className="text-xs text-[#806B65] font-sans">
                A personal storybook scrapbook of memories, polaroids & handwritten notes
              </p>
            </div>

            <button
              onClick={() => {
                soundscape.playPaperRustle();
                onClose();
              }}
              className="w-9 h-9 rounded-full bg-[#EFE4D6] hover:bg-[#E3D3C1] text-[#5E4842] flex items-center justify-center transition-colors shadow-xs active:scale-95"
              aria-label="Close Scrapbook"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Interactive Sticker Palette Dock */}
          <div className="flex items-center justify-between flex-wrap gap-2 mb-6 bg-white/70 p-3 rounded-2xl border border-[#E8DACB] shadow-xs">
            <div className="flex items-center gap-2 text-xs font-serif text-[#634E48] font-medium">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Tap sticker to stamp:</span>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto py-1">
              {STICKER_PALETTE.map((emoji, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAddSticker(emoji)}
                  className="w-8 h-8 rounded-xl bg-[#FAF5EE] hover:bg-[#F0E4D5] border border-[#E2D2C2] text-base flex items-center justify-center transition-transform hover:scale-125 active:scale-95 shadow-xs"
                  title={`Stamp ${emoji}`}
                >
                  {emoji}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-semibold shadow-xs transition-all active:scale-95"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Photo</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleUploadPhoto}
              />
              <button
                onClick={handleAddNote}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF3E8] hover:bg-[#F3E7D5] text-cozy-caramel border border-[#DECDB9] text-xs font-semibold shadow-xs transition-all active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Note</span>
              </button>
            </div>
          </div>

          {/* Scrapbook Board Canvas */}
          <div className="relative w-full min-h-[520px] bg-[#FFFDF9] rounded-2xl p-4 sm:p-6 border border-[#ECE0D3] shadow-inner overflow-hidden">
            {/* Background Grid Accent */}
            <div
              className="absolute inset-0 opacity-15 pointer-events-none"
              style={{
                backgroundImage: 'radial-gradient(#C28456 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            />

            {/* Placed Stickers on the album board */}
            {placedStickers.map(stk => (
              <motion.div
                key={stk.id}
                drag
                dragConstraints={{ left: 0, right: 600, top: 0, bottom: 400 }}
                className="absolute cursor-grab active:cursor-grabbing select-none z-30"
                style={{
                  left: `${stk.x}%`,
                  top: `${stk.y}%`,
                  transform: `scale(${stk.scale}) rotate(${stk.rotation}deg)`,
                }}
              >
                <span className="text-3xl filter drop-shadow-sm">{stk.emoji}</span>
              </motion.div>
            ))}

            {/* Layout Grid: Centerpiece Artwork + Polaroids + Sticky Notes */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10 items-start">

              {/* Centerpiece: The Original Illustration with Washi Tape */}
              <div className="lg:col-span-6 relative">
                <div className="relative bg-white p-3 pb-8 rounded-2xl shadow-paper border border-[#E3D6C8] transform -rotate-1 hover:rotate-0 transition-transform duration-300">
                  {/* Washi Tape Strip */}
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-36 h-6 washi-tape rotate-1 rounded-xs z-20 pointer-events-none" />

                  {/* Artwork Image */}
                  <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#FAF8F5] border border-[#EDE2D4]">
                    <img
                      src={assetUrl('/assets/original.jpg')}
                      alt="Centerpiece Illustration"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Caption */}
                  <p className="font-handwriting text-xl text-center text-[#5A4540] mt-3">
                    "Our Little Sanctuary — Forever & Always"
                  </p>
                </div>
              </div>

              {/* Right Side: Polaroids & Sticky Notes */}
              <div className="lg:col-span-6 space-y-5">

                {/* Polaroid Carousel / Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {polaroids.slice(0, 4).map(p => (
                    <motion.div
                      key={p.id}
                      whileHover={{ scale: 1.03, rotate: 0 }}
                      className="polaroid-card p-2.5 pb-4 rounded-xl cursor-pointer"
                      style={{ transform: `rotate(${p.rotation}deg)` }}
                    >
                      <div className="aspect-square rounded-lg overflow-hidden bg-[#F5EDE3] mb-2 border border-[#EBE1D5]">
                        <img
                          src={p.imageUrl}
                          alt={p.caption}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p className="font-handwriting text-base text-[#473632] leading-tight px-1">
                        {p.caption}
                      </p>
                      <p className="text-[10px] text-[#96827B] font-mono text-right mt-1 px-1">
                        {p.date}
                      </p>
                    </motion.div>
                  ))}
                </div>

                {/* Handwritten Sticky Notes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {notes.map(note => (
                    <div
                      key={note.id}
                      className="relative p-3.5 rounded-xl shadow-xs border border-black/5 cursor-pointer hover:shadow-md transition-shadow"
                      style={{
                        backgroundColor: note.color,
                        transform: `rotate(${note.rotation}deg)`,
                      }}
                      onClick={() => setEditingNoteId(note.id)}
                    >
                      {/* Mini pin */}
                      <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-rose-400 shadow-xs border border-white" />

                      {editingNoteId === note.id ? (
                        <div className="space-y-1">
                          <textarea
                            value={note.text}
                            onChange={e => {
                              const val = e.target.value;
                              setNotes(prev =>
                                prev.map(n => (n.id === note.id ? { ...n, text: val } : n))
                              );
                            }}
                            className="w-full bg-transparent border-b border-black/20 text-sm font-handwriting text-[#3D2C28] focus:outline-none"
                            rows={3}
                            autoFocus
                            onBlur={() => setEditingNoteId(null)}
                          />
                          <p className="text-[9px] text-gray-500">Tap outside when finished</p>
                        </div>
                      ) : (
                        <p className="font-handwriting text-lg text-[#3E2E2A] leading-snug">
                          {note.text}
                        </p>
                      )}

                      <p className="text-[10px] text-right text-gray-500 font-sans mt-2 italic">
                        — {note.author}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
