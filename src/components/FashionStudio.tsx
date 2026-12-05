import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  RotateCcw,
  Download,
  Shuffle,
  Eye,
  Trash2,
  Bookmark,
  BookmarkCheck,
  Check,
  ArrowLeft,
  Sliders,
  Undo2,
  Heart,
} from 'lucide-react';

import { Character, WardrobeCategory, WardrobeItem, EquippedItem, SavedOutfit } from '../types';
import { WARDROBE_ITEMS, OUTFIT_PRESETS } from '../data/wardrobeData';
import { soundscape } from '../audio/soundscape';
import { EASINGS } from '../motion/transitions';
import { ArticulatedCharacterRig } from './ArticulatedCharacterRig';
import { assetUrl } from '../utils/assetUrl';

interface FashionStudioProps {
  initialCharacter: Character;
  allCharacters: Character[];
  onBackToGallery?: () => void;
}

const CATEGORIES: { id: WardrobeCategory; label: string }[] = [
  { id: 'all', label: 'All Pieces' },
  { id: 'hair', label: 'Hairstyles' },
  { id: 'tops', label: 'Tops & Knits' },
  { id: 'bottoms', label: 'Skirts & Pants' },
  { id: 'dresses', label: 'Dresses' },
  { id: 'shoes', label: 'Footwear' },
  { id: 'outerwear', label: 'Jackets & Aprons' },
  { id: 'eyewear', label: 'Glasses' },
  { id: 'headwear', label: 'Hats & Ribbons' },
  { id: 'jewelry', label: 'Jewelry & Face' },
  { id: 'props', label: 'Bags & Props' },
  { id: 'feline', label: 'Pet Accents' },
];

// Helper to get default outfit item IDs for each character
const getDefaultItemIds = (charId: string): string[] => {
  switch (charId) {
    case 'girl-left': // Yuki (Boyish & Y2K)
      return [
        'top_yeka_baby_tee',
        'bottom_yeka_cargo_pants',
        'shoes_yeka_chunky_skate',
        'acc_yeka_headphones',
        'acc_yeka_chain_necklace',
      ];
    case 'cat-left': // Hachi (Calico)
      return ['cat_hachi_flower_crown', 'cat_hachi_red_bow'];
    case 'cat-right': // Reru (Ginger)
      return ['cat_reru_beaded_collar', 'cat_reru_french_beret'];
    default:
      return [];
  }
};

export const FashionStudio: React.FC<FashionStudioProps> = ({
  initialCharacter,
  allCharacters,
  onBackToGallery,
}) => {
  const [selectedChar, setSelectedChar] = useState<Character>(initialCharacter);
  const [equippedItems, setEquippedItems] = useState<EquippedItem[]>(() => {
    const defaultIds = getDefaultItemIds(initialCharacter.id);
    return defaultIds.map(id => {
      const item = WARDROBE_ITEMS.find(w => w.id === id);
      if (!item) return null;
      const trans = item.defaultTransforms[initialCharacter.id] || { x: 50, y: 50, width: 100, rotation: 0 };
      return {
        itemId: item.id,
        x: trans.x,
        y: trans.y,
        width: trans.width,
        rotation: trans.rotation,
      };
    }).filter(Boolean) as EquippedItem[];
  });
  const [history, setHistory] = useState<EquippedItem[][]>([]);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<WardrobeCategory>('all');
  const [activeTab, setActiveTab] = useState<'wardrobe' | 'presets' | 'saved'>('wardrobe');
  const [showOriginal, setShowOriginal] = useState<boolean>(false);
  const [savedOutfits, setSavedOutfits] = useState<SavedOutfit[]>([]);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Interactive tap & dressing reaction state
  const [tapReaction, setTapReaction] = useState<'heart' | 'sparkle' | null>(null);
  const [lastDressedId, setLastDressedId] = useState<string | null>(null);

  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const isFeline = selectedChar.id.startsWith('cat');

  // Load default signature outfit when switching characters
  useEffect(() => {
    setSelectedChar(initialCharacter);
    const defaultIds = getDefaultItemIds(initialCharacter.id);
    const initialEquipped: EquippedItem[] = defaultIds.map(id => {
      const item = WARDROBE_ITEMS.find(w => w.id === id);
      if (!item) return null;
      const trans = item.defaultTransforms[initialCharacter.id] || { x: 50, y: 50, width: 100, rotation: 0 };
      return {
        itemId: item.id,
        x: trans.x,
        y: trans.y,
        width: trans.width,
        rotation: trans.rotation,
      };
    }).filter(Boolean) as EquippedItem[];

    setEquippedItems(initialEquipped);
    setHistory([]);
    setSelectedItemId(null);
  }, [initialCharacter]);

  // Load saved outfits from localStorage
  useEffect(() => {
    try {
      const data = localStorage.getItem('two_souls_saved_outfits');
      if (data) {
        setSavedOutfits(JSON.parse(data));
      }
    } catch (e) {
      console.warn('Could not load saved outfits:', e);
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const pushHistory = (newItems: EquippedItem[]) => {
    setHistory(prev => [...prev.slice(-15), equippedItems]);
    setEquippedItems(newItems);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    soundscape.playPaperRustle();
    const previous = history[history.length - 1];
    setHistory(prev => prev.slice(0, -1));
    setEquippedItems(previous);
  };

  // Reset back to signature default look
  const handleReset = () => {
    soundscape.playPaperRustle();
    const defaultIds = getDefaultItemIds(selectedChar.id);
    const restored: EquippedItem[] = defaultIds.map(id => {
      const item = WARDROBE_ITEMS.find(w => w.id === id);
      if (!item) return null;
      const trans = item.defaultTransforms[selectedChar.id] || { x: 50, y: 50, width: 100, rotation: 0 };
      return {
        itemId: item.id,
        x: trans.x,
        y: trans.y,
        width: trans.width,
        rotation: trans.rotation,
      };
    }).filter(Boolean) as EquippedItem[];

    pushHistory(restored);
    setSelectedItemId(null);
    showToast(`Reset ${selectedChar.defaultName}'s look to signature style`);
  };

  // Strip all clothes (modest undergarment paper doll base)
  const handleClearAll = () => {
    soundscape.playPaperRustle();
    pushHistory([]);
    setSelectedItemId(null);
    showToast('Cleared wardrobe to base doll');
  };

  // Toggle item in wardrobe with fluid animation trigger
  const handleToggleItem = (item: WardrobeItem) => {
    soundscape.playPop();

    const isAlreadyEquipped = equippedItems.some(e => e.itemId === item.id);
    if (isAlreadyEquipped) {
      // Remove item
      pushHistory(equippedItems.filter(e => e.itemId !== item.id));
      if (selectedItemId === item.id) setSelectedItemId(null);
    } else {
      let updated = [...equippedItems];

      // If equipping dress, remove top and bottom (or vice versa)
      if (item.category === 'dresses') {
        const topBottomIds = WARDROBE_ITEMS
          .filter(w => w.category === 'tops' || w.category === 'bottoms')
          .map(w => w.id);
        updated = updated.filter(e => !topBottomIds.includes(e.itemId));
      } else if (item.category === 'tops' || item.category === 'bottoms') {
        const dressIds = WARDROBE_ITEMS.filter(w => w.category === 'dresses').map(w => w.id);
        updated = updated.filter(e => !dressIds.includes(e.itemId));
      }

      // Single slot items: e.g. only 1 hairstyle, 1 eyewear, 1 shoes at a time
      if (['hair', 'shoes', 'eyewear', 'headwear'].includes(item.category)) {
        const sameCatIds = WARDROBE_ITEMS.filter(w => w.category === item.category).map(w => w.id);
        updated = updated.filter(e => !sameCatIds.includes(e.itemId));
      }

      const defaultTrans = item.defaultTransforms[selectedChar.id] || { x: 50, y: 50, width: 100, rotation: 0 };
      const newEquipped: EquippedItem = {
        itemId: item.id,
        x: defaultTrans.x,
        y: defaultTrans.y,
        width: defaultTrans.width,
        rotation: defaultTrans.rotation,
      };

      setLastDressedId(item.id);
      setTimeout(() => setLastDressedId(null), 800);

      pushHistory([...updated, newEquipped]);
      setSelectedItemId(item.id);
    }
  };

  // Apply a curated full outfit preset
  const handleApplyPreset = (itemIds: string[]) => {
    soundscape.playChime(659.25);
    const newEquipped: EquippedItem[] = itemIds.map(id => {
      const item = WARDROBE_ITEMS.find(w => w.id === id);
      if (!item) return null;
      const trans = item.defaultTransforms[selectedChar.id] || { x: 50, y: 50, width: 100, rotation: 0 };
      return {
        itemId: item.id,
        x: trans.x,
        y: trans.y,
        width: trans.width,
        rotation: trans.rotation,
      };
    }).filter(Boolean) as EquippedItem[];

    pushHistory(newEquipped);
    showToast('Applied curated fashion look');
  };

  // Random Outfit Generator (Shuffle!)
  const handleRandomize = () => {
    soundscape.playChime(784);
    const available = WARDROBE_ITEMS.filter(w => w.forCharacters.includes(selectedChar.id));
    if (available.length === 0) return;

    let picked: WardrobeItem[] = [];

    if (isFeline) {
      const felineItems = available.filter(w => w.category === 'feline' || w.category === 'headwear');
      const count = Math.min(2, felineItems.length);
      const shuffled = [...felineItems].sort(() => 0.5 - Math.random());
      picked = shuffled.slice(0, count);
    } else {
      // Pick 1 hairstyle
      const hairs = available.filter(w => w.category === 'hair');
      if (hairs.length) picked.push(hairs[Math.floor(Math.random() * hairs.length)]);

      // 40% chance dress vs top+bottom
      const useDress = Math.random() > 0.6;
      const dresses = available.filter(w => w.category === 'dresses');
      if (useDress && dresses.length) {
        picked.push(dresses[Math.floor(Math.random() * dresses.length)]);
      } else {
        const tops = available.filter(w => w.category === 'tops' || w.category === 'outerwear');
        const bottoms = available.filter(w => w.category === 'bottoms');
        if (tops.length) picked.push(tops[Math.floor(Math.random() * tops.length)]);
        if (bottoms.length) picked.push(bottoms[Math.floor(Math.random() * bottoms.length)]);
      }

      // Pick shoes
      const shoes = available.filter(w => w.category === 'shoes');
      if (shoes.length) picked.push(shoes[Math.floor(Math.random() * shoes.length)]);

      // Optional accessories
      const accs = available.filter(
        w => w.category === 'jewelry' || w.category === 'props' || w.category === 'eyewear' || w.category === 'headwear'
      );
      const shuffledAccs = [...accs].sort(() => 0.5 - Math.random());
      picked.push(...shuffledAccs.slice(0, 2));
    }

    handleApplyPreset(picked.map(p => p.id));
    showToast('Surprise stylish look generated!');
  };

  // Tap character for expressive feedback
  const handleCharacterTap = () => {
    soundscape.playPop();
    if (isFeline) {
      soundscape.playPurr();
      setTapReaction('heart');
    } else {
      soundscape.playChime(784);
      setTapReaction('sparkle');
    }
    setTimeout(() => setTapReaction(null), 1400);
  };

  // Save favorite outfit
  const handleSaveOutfit = () => {
    if (equippedItems.length === 0) {
      showToast('No items currently equipped to save.');
      return;
    }
    soundscape.playChime(880);
    const newSave: SavedOutfit = {
      id: `outfit-${Date.now()}`,
      name: `Look ${savedOutfits.length + 1} • ${selectedChar.defaultName}`,
      characterId: selectedChar.id,
      timestamp: Date.now(),
      equippedItems: [...equippedItems],
    };

    const updated = [newSave, ...savedOutfits];
    setSavedOutfits(updated);
    try {
      localStorage.setItem('two_souls_saved_outfits', JSON.stringify(updated));
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
    showToast('Saved outfit to your personal collection!');
  };

  const handleDeleteSavedOutfit = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    soundscape.playPaperRustle();
    const filtered = savedOutfits.filter(s => s.id !== id);
    setSavedOutfits(filtered);
    try {
      localStorage.setItem('two_souls_saved_outfits', JSON.stringify(filtered));
    } catch (e) {
      console.warn(e);
    }
  };

  // Base doll illustration path
  const getBaseDollUrl = (charId: string): string => {
    switch (charId) {
      case 'girl-left':
        return assetUrl('/assets/dressup/characters/girl1_body.png');
      case 'cat-left':
        return assetUrl('/assets/dressup/characters/cat1_body.png');
      case 'cat-right':
        return assetUrl('/assets/dressup/characters/cat2_body.png');
      default:
        return assetUrl('/assets/dressup/characters/girl1_body.png');
    }
  };

  // Export high-res styled photo to canvas & download PNG
  const handleDownloadStyledPhoto = async () => {
    setIsDownloading(true);
    soundscape.playPop();

    const baseDollUrl = getBaseDollUrl(selectedChar.id);
    const baseImg = new Image();
    baseImg.crossOrigin = 'anonymous';
    baseImg.src = baseDollUrl;

    baseImg.onload = async () => {
      const canvas = document.createElement('canvas');
      const w = baseImg.naturalWidth;
      const h = baseImg.naturalHeight;
      canvas.width = w;
      canvas.height = h;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setIsDownloading(false);
        return;
      }

      // 1. Draw elegant warm cream paper studio background with subtle vignette
      const bgGrad = ctx.createRadialGradient(w / 2, h / 2, 80, w / 2, h / 2, Math.max(w, h) * 0.75);
      bgGrad.addColorStop(0, '#FFFDF9');
      bgGrad.addColorStop(0.7, '#F7F0E8');
      bgGrad.addColorStop(1, '#ECE0D2');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Subtle warm studio ground shadow
      ctx.fillStyle = 'rgba(180, 155, 140, 0.18)';
      ctx.beginPath();
      ctx.ellipse(w / 2, h * 0.94, w * 0.35, h * 0.04, 0, 0, Math.PI * 2);
      ctx.fill();

      // 2. Draw base paper doll
      ctx.drawImage(baseImg, 0, 0, w, h);

      // 3. Sort equipped overlays by item z-index
      const sorted = [...equippedItems].sort((a, b) => {
        const itemA = WARDROBE_ITEMS.find(w => w.id === a.itemId);
        const itemB = WARDROBE_ITEMS.find(w => w.id === b.itemId);
        return (itemA?.zIndex || 0) - (itemB?.zIndex || 0);
      });

      // 4. Draw each equipped layer
      for (const eq of sorted) {
        const item = WARDROBE_ITEMS.find(w => w.id === eq.itemId);
        if (!item) continue;

        await new Promise<void>((resolve) => {
          const overlayImg = new Image();
          overlayImg.crossOrigin = 'anonymous';
          overlayImg.src = item.characterImageUrls?.[selectedChar.id] || item.imageUrl;
          overlayImg.onload = () => {
            ctx.save();
            if (item.isSnapLayer && eq.width === 100 && eq.x === 50 && eq.y === 50 && eq.rotation === 0) {
              ctx.drawImage(overlayImg, 0, 0, w, h);
            } else {
              const posX = (eq.x / 100) * w;
              const posY = (eq.y / 100) * h;
              const drawW = (eq.width / 100) * w;
              const drawH = (drawW / overlayImg.naturalWidth) * overlayImg.naturalHeight;

              ctx.translate(posX, posY);
              if (eq.rotation) {
                ctx.rotate((eq.rotation * Math.PI) / 180);
              }
              ctx.drawImage(overlayImg, -drawW / 2, -drawH / 2, drawW, drawH);
            }
            ctx.restore();
            resolve();
          };
          overlayImg.onerror = () => resolve();
        });
      }

      // 5. Magazine editorial signature watermark
      ctx.fillStyle = 'rgba(78, 54, 46, 0.85)';
      ctx.font = 'bold 22px serif';
      ctx.fillText(`${selectedChar.defaultName} • Pawrent`, 32, h - 35);

      ctx.fillStyle = 'rgba(140, 110, 95, 0.7)';
      ctx.font = '14px sans-serif';
      ctx.fillText('Original 2D Illustrated Fashion Studio', 32, h - 16);

      // 6. Trigger download
      const link = document.createElement('a');
      link.download = `styled_${selectedChar.defaultName.toLowerCase()}_${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();

      setIsDownloading(false);
      showToast('Styled illustration downloaded!');
    };

    baseImg.onerror = () => {
      setIsDownloading(false);
      showToast('Error loading base doll for download.');
    };
  };

  // Fine-tuning scale and rotation for selected item
  const updateSelectedItemTransform = (widthDelta: number, rotDelta: number) => {
    if (!selectedItemId) return;
    setEquippedItems(prev =>
      prev.map(i => {
        if (i.itemId !== selectedItemId) return i;
        const newWidth = Math.min(130, Math.max(10, i.width + widthDelta));
        const newRot = (i.rotation + rotDelta) % 360;
        return { ...i, width: newWidth, rotation: newRot };
      })
    );
  };

  const filteredWardrobe = WARDROBE_ITEMS.filter(item => {
    if (!item.forCharacters.includes(selectedChar.id)) return false;
    if (activeCategory === 'all') return true;
    if (isFeline) {
      if (activeCategory === 'feline') return true;
      if (activeCategory === 'tops' && ['cat_cableknit_sweater', 'cat_denim_vest', 'cat_artist_smock'].includes(item.id)) return true;
      if (activeCategory === 'headwear' && ['cat_hachi_flower_crown', 'cat_reru_french_beret'].includes(item.id)) return true;
      if (activeCategory === 'eyewear' && item.id === 'cat_round_glasses') return true;
      if (activeCategory === 'jewelry' && ['cat_reru_beaded_collar', 'cat_hachi_red_bow', 'cat_velvet_choker'].includes(item.id)) return true;
    }
    return item.category === activeCategory;
  });

  const availablePresets = OUTFIT_PRESETS.filter(p => p.characterId === selectedChar.id);

  return (
    <section className="relative w-full max-w-6xl mx-auto px-4 py-4 md:py-8 select-none">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.92 }}
            transition={{ duration: 0.35, ease: EASINGS.editorial }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
          >
            <div className="bg-[#2B211E]/95 text-[#FAF8F5] text-xs font-sans px-4 py-2 rounded-full shadow-lg border border-white/15 backdrop-blur-md flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{toastMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header & Character Switcher Ribbon */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          {onBackToGallery && (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                soundscape.playPaperRustle();
                onBackToGallery();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 hover:bg-white text-chocolate-800 border border-sand-200/80 text-xs font-sans font-medium shadow-xs transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Gallery</span>
            </motion.button>
          )}
          <div>
            <span className="text-[10px] font-sans font-semibold uppercase tracking-[0.25em] text-velvet-rose block">
              Fashion Studio
            </span>
            <h2 className="text-2xl sm:text-3xl font-display text-chocolate-900 leading-tight">
              {selectedChar.defaultName}'s Studio
            </h2>
          </div>
        </div>

        {/* Character Quick Switcher Tabs */}
        <div className="flex items-center gap-1.5 bg-white/90 p-1.5 rounded-full border border-sand-200/80 shadow-xs backdrop-blur-md overflow-x-auto max-w-full">
          {allCharacters.map(char => {
            const isSelected = char.id === selectedChar.id;
            return (
              <motion.button
                key={char.id}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  soundscape.playPop();
                  setSelectedChar(char);
                  const defaultIds = getDefaultItemIds(char.id);
                  const newEquipped: EquippedItem[] = defaultIds.map(id => {
                    const item = WARDROBE_ITEMS.find(w => w.id === id);
                    if (!item) return null;
                    const trans = item.defaultTransforms[char.id] || { x: 50, y: 50, width: 100, rotation: 0 };
                    return {
                      itemId: item.id,
                      x: trans.x,
                      y: trans.y,
                      width: trans.width,
                      rotation: trans.rotation,
                    };
                  }).filter(Boolean) as EquippedItem[];
                  setEquippedItems(newEquipped);
                  setSelectedItemId(null);
                }}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-sans transition-all cursor-pointer ${isSelected
                    ? 'bg-chocolate-800 text-ivory-50 font-medium shadow-xs scale-102'
                    : 'text-chocolate-600 hover:text-chocolate-900 hover:bg-sand-100/60'
                  }`}
              >
                <span className="font-semibold">{char.defaultName}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Main Studio Workspace: Canvas on Left, Wardrobe Rack on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* ========================================================= */}
        {/* LEFT COLUMN: THE LIVING PAPER DOLL CANVAS (7 Cols Desktop) */}
        {/* ========================================================= */}
        <div className="lg:col-span-7 flex flex-col items-center">

          {/* Action Toolbar above canvas */}
          <div className="w-full flex items-center justify-between mb-2 text-xs font-sans">
            <div className="flex items-center gap-1.5">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={handleUndo}
                disabled={history.length === 0}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/80 hover:bg-white text-chocolate-700 border border-sand-200/80 disabled:opacity-40 disabled:pointer-events-none transition-all shadow-xs cursor-pointer"
                title="Undo last styling step"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Undo</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={handleReset}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/80 hover:bg-white text-chocolate-700 border border-sand-200/80 transition-all shadow-xs cursor-pointer"
                title="Reset to signature signature look"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Signature</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={handleClearAll}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/80 hover:bg-white text-chocolate-700 border border-sand-200/80 transition-all shadow-xs cursor-pointer"
                title="Clear all clothes to base paper doll"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={handleRandomize}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-sand-100 hover:bg-sand-200 text-chocolate-800 border border-sand-200/80 transition-all shadow-xs cursor-pointer"
                title="Generate surprise stylish outfit"
              >
                <Shuffle className="w-3.5 h-3.5 text-velvet-rose" />
                <span>Shuffle</span>
              </motion.button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onMouseDown={() => setShowOriginal(true)}
                onMouseUp={() => setShowOriginal(false)}
                onTouchStart={() => setShowOriginal(true)}
                onTouchEnd={() => setShowOriginal(false)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/80 text-chocolate-700 border border-sand-200/80 shadow-xs cursor-pointer select-none active:bg-sand-200"
                title="Hold to view base doll body"
              >
                <Eye className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Hold Before/After</span>
              </button>
            </div>
          </div>

          {/* Styling Canvas Container (Adapts 2:3 for girls, 1:1 for cats) */}
          <div
            ref={canvasContainerRef}
            className={`relative w-full max-w-md mx-auto rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-gradient-to-b from-[#FFFDF9] via-[#FAF3EB] to-[#EFE4D6] select-none ${isFeline ? 'aspect-square' : 'aspect-[2/3]'
              }`}
            onClick={() => setSelectedItemId(null)}
          >
            {/* Paper texture overlay */}
            <div className="absolute inset-0 paper-grain pointer-events-none opacity-40 z-0" />

            {/* ARTICULATED 2D CHARACTER RIG (Segmented body parts, anatomical bones, fluid dressing) */}
            <ArticulatedCharacterRig
              character={selectedChar}
              equippedItems={equippedItems}
              selectedItemId={selectedItemId}
              onSelectItem={itemId => setSelectedItemId(itemId)}
              onRemoveItem={itemId => {
                soundscape.playPaperRustle();
                pushHistory(equippedItems.filter(i => i.itemId !== itemId));
                setSelectedItemId(null);
              }}
              showOriginal={showOriginal}
              lastEquippedId={lastDressedId}
              onCharacterTap={handleCharacterTap}
              tapReaction={tapReaction}
            />

            {/* INTERACTIVE TAP REACTION (Hearts / Sparkles Burst) */}
            <AnimatePresence>
              {tapReaction && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.7, y: 0 }}
                  animate={{ opacity: 1, scale: 1.25, y: -24 }}
                  exit={{ opacity: 0, scale: 1.4, y: -40 }}
                  transition={{ duration: 0.8, ease: EASINGS.editorial }}
                  className="absolute top-1/4 left-1/2 -translate-x-1/2 pointer-events-none z-50 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 shadow-paper border border-sand-200/90 text-xs font-serif text-chocolate-900"
                >
                  {tapReaction === 'heart' ? (
                    <>
                      <Heart className="w-4 h-4 fill-rose-500 text-rose-500 animate-pulse" />
                      <span>*happy purr*</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>Looking cute!</span>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Hold Before/After Watermark Indicator */}
            <AnimatePresence>
              {showOriginal && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="absolute top-4 left-4 bg-black/60 backdrop-blur-xs text-white text-[10px] font-sans px-3 py-1 rounded-full pointer-events-none flex items-center gap-1.5 z-50"
                >
                  <Eye className="w-3 h-3 text-amber-300" />
                  <span>Showing Base Paper Doll (Before)</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Instruction Callout on Canvas */}
            <div className="absolute bottom-3 left-3 right-3 pointer-events-none z-40">
              <div className="bg-chocolate-900/80 backdrop-blur-md text-ivory-50 text-[11px] font-sans px-3.5 py-1.5 rounded-full flex items-center justify-between shadow-xs">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Tap items in wardrobe to dress • Tap character to interact</span>
                </span>
                <span className="text-sand-300 font-mono text-[10px]">
                  {equippedItems.length} styled
                </span>
              </div>
            </div>
          </div>

          {/* Fine-Tuning Controls for Selected Item */}
          {selectedItemId && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-md mt-3 p-3 rounded-2xl bg-white/95 border border-sand-200/80 shadow-xs flex items-center justify-between text-xs font-sans"
            >
              <div className="flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5 text-chocolate-500" />
                <span className="font-semibold text-chocolate-800 line-clamp-1 max-w-[140px]">
                  {WARDROBE_ITEMS.find(w => w.id === selectedItemId)?.name}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => updateSelectedItemTransform(-4, 0)}
                  className="px-2 py-1 rounded-lg bg-sand-100 hover:bg-sand-200 text-chocolate-700 cursor-pointer text-[11px]"
                  title="Scale down"
                >
                  -
                </button>
                <button
                  onClick={() => updateSelectedItemTransform(4, 0)}
                  className="px-2 py-1 rounded-lg bg-sand-100 hover:bg-sand-200 text-chocolate-700 cursor-pointer text-[11px]"
                  title="Scale up"
                >
                  +
                </button>
                <button
                  onClick={() => updateSelectedItemTransform(0, -6)}
                  className="px-2 py-1 rounded-lg bg-sand-100 hover:bg-sand-200 text-chocolate-700 cursor-pointer text-[11px]"
                  title="Rotate left"
                >
                  ⟲
                </button>
                <button
                  onClick={() => updateSelectedItemTransform(0, 6)}
                  className="px-2 py-1 rounded-lg bg-sand-100 hover:bg-sand-200 text-chocolate-700 cursor-pointer text-[11px]"
                  title="Rotate right"
                >
                  ⟳
                </button>
                <button
                  onClick={() => {
                    soundscape.playPaperRustle();
                    pushHistory(equippedItems.filter(i => i.itemId !== selectedItemId));
                    setSelectedItemId(null);
                  }}
                  className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer text-[11px] font-medium"
                >
                  Remove
                </button>
              </div>
            </motion.div>
          )}

          {/* Bottom Canvas Actions: Save & Download */}
          <div className="w-full max-w-md mt-4 flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSaveOutfit}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-full bg-sand-100 hover:bg-sand-200 text-chocolate-800 border border-sand-200 text-xs font-sans font-medium shadow-xs transition-all cursor-pointer"
            >
              <Bookmark className="w-4 h-4 text-chocolate-600" />
              <span>Save Look</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleDownloadStyledPhoto}
              disabled={isDownloading}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-full bg-chocolate-800 hover:bg-chocolate-900 text-ivory-50 text-xs font-sans font-medium shadow-xs transition-all cursor-pointer"
            >
              <Download className="w-4 h-4 text-sand-200" />
              <span>{isDownloading ? 'Exporting...' : 'Download Look'}</span>
            </motion.button>
          </div>
        </div>

        {/* ========================================================= */}
        {/* RIGHT COLUMN: WARDROBE RACK & PALETTE (5 Cols on Desktop) */}
        {/* ========================================================= */}
        <div className="lg:col-span-5 bg-white/85 rounded-3xl p-4 sm:p-5 border border-sand-200/80 shadow-xs backdrop-blur-md">

          {/* Main Tabs: Wardrobe Pieces vs Curated Presets vs Saved */}
          <div className="flex items-center gap-1 p-1 bg-sand-100/80 rounded-2xl mb-4 border border-sand-200/60">
            <button
              onClick={() => {
                soundscape.playPop();
                setActiveTab('wardrobe');
              }}
              className={`flex-1 py-1.5 rounded-xl text-xs font-sans font-medium transition-all cursor-pointer ${activeTab === 'wardrobe'
                  ? 'bg-white text-chocolate-900 shadow-xs font-semibold'
                  : 'text-chocolate-500 hover:text-chocolate-800'
                }`}
            >
              Wardrobe
            </button>
            <button
              onClick={() => {
                soundscape.playPop();
                setActiveTab('presets');
              }}
              className={`flex-1 py-1.5 rounded-xl text-xs font-sans font-medium transition-all cursor-pointer ${activeTab === 'presets'
                  ? 'bg-white text-chocolate-900 shadow-xs font-semibold'
                  : 'text-chocolate-500 hover:text-chocolate-800'
                }`}
            >
              Looks ({availablePresets.length})
            </button>
            <button
              onClick={() => {
                soundscape.playPop();
                setActiveTab('saved');
              }}
              className={`flex-1 py-1.5 rounded-xl text-xs font-sans font-medium transition-all cursor-pointer ${activeTab === 'saved'
                  ? 'bg-white text-chocolate-900 shadow-xs font-semibold'
                  : 'text-chocolate-500 hover:text-chocolate-800'
                }`}
            >
              Saved ({savedOutfits.filter(s => s.characterId === selectedChar.id).length})
            </button>
          </div>

          {/* TAB 1: INDIVIDUAL WARDROBE PIECES */}
          {activeTab === 'wardrobe' && (
            <div>
              {/* Category Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-3 scrollbar-none">
                {CATEGORIES.filter(cat =>
                  isFeline ? cat.id === 'all' || cat.id === 'feline' || cat.id === 'headwear' : cat.id !== 'feline'
                ).map(cat => {
                  const isActive = activeCategory === cat.id;
                  return (
                    <motion.button
                      key={cat.id}
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        soundscape.playPop();
                        setActiveCategory(cat.id);
                      }}
                      className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-sans whitespace-nowrap transition-all cursor-pointer ${isActive
                          ? 'bg-velvet-rose text-white font-medium shadow-xs'
                          : 'bg-white/80 hover:bg-white text-chocolate-600 border border-sand-200/70'
                        }`}
                    >
                      <span>{cat.label}</span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Items Grid with Satisfying Interactive Feedback */}
              <div className="grid grid-cols-2 gap-2.5 max-h-[500px] overflow-y-auto pr-1">
                {filteredWardrobe.map(item => {
                  const isEquipped = equippedItems.some(e => e.itemId === item.id);
                  const displayThumb = item.thumbnailUrl || item.imageUrl;
                  const isJustDressed = lastDressedId === item.id;

                  return (
                    <motion.div
                      key={item.id}
                      whileHover={{ y: -3, scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ duration: 0.2, ease: EASINGS.editorial }}
                      onClick={() => handleToggleItem(item)}
                      className={`group p-2.5 rounded-2xl border transition-all duration-300 text-left cursor-pointer flex flex-col justify-between ${isEquipped
                          ? 'bg-sand-100/90 border-velvet-rose ring-1 ring-velvet-rose shadow-xs'
                          : 'bg-white/80 hover:bg-white border-sand-200/80 hover:shadow-xs'
                        } ${isJustDressed ? 'scale-102 ring-2 ring-amber-400' : ''}`}
                    >
                      <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-ivory-50/90 p-2 flex items-center justify-center border border-sand-200/40 mb-2">
                        <img
                          src={displayThumb}
                          alt={item.name}
                          className="max-h-full max-w-full object-contain group-hover:scale-106 transition-transform duration-300"
                        />
                        {/* Animated Spring Checkmark Badge */}
                        <AnimatePresence>
                          {isEquipped && (
                            <motion.div
                              initial={{ scale: 0, rotate: -20 }}
                              animate={{ scale: 1, rotate: 0 }}
                              exit={{ scale: 0, rotate: 20 }}
                              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                              className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-velvet-rose text-white flex items-center justify-center text-[10px] shadow-xs"
                            >
                              <Check className="w-3 h-3" />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      <div>
                        <h4 className="text-xs font-sans font-semibold text-chocolate-900 leading-snug line-clamp-1">
                          {item.name}
                        </h4>
                        <p className="text-[10px] text-chocolate-500 font-sans mt-0.5 line-clamp-1">
                          {item.description}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: CURATED OUTFIT PRESETS */}
          {activeTab === 'presets' && (
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              <p className="text-xs text-chocolate-500 font-sans mb-2">
                Click any signature look to dress {selectedChar.defaultName} instantly:
              </p>
              {availablePresets.map(preset => (
                <motion.div
                  key={preset.id}
                  whileHover={{ y: -2, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleApplyPreset(preset.itemIds)}
                  className="p-3.5 rounded-2xl bg-white hover:bg-sand-50 border border-sand-200/80 shadow-xs hover:shadow-paper transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <h4 className="font-display font-medium text-sm text-chocolate-900 group-hover:text-velvet-rose transition-colors">
                      {preset.name}
                    </h4>
                    <span className="text-[10px] font-sans px-2 py-0.5 rounded-full bg-sand-100 text-chocolate-700">
                      {preset.itemIds.length} items
                    </span>
                  </div>
                  <p className="text-xs text-chocolate-600 font-sans leading-relaxed mb-3">
                    {preset.description}
                  </p>
                  <div className="flex items-center gap-1.5 overflow-x-auto">
                    {preset.itemIds.map(id => {
                      const item = WARDROBE_ITEMS.find(w => w.id === id);
                      if (!item) return null;
                      return (
                        <div
                          key={id}
                          className="w-8 h-8 rounded-lg bg-ivory-50 border border-sand-200/60 p-1 shrink-0 flex items-center justify-center"
                          title={item.name}
                        >
                          <img
                            src={item.thumbnailUrl || item.imageUrl}
                            alt={item.name}
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* TAB 3: USER SAVED OUTFIT FAVORITES */}
          {activeTab === 'saved' && (
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {savedOutfits.filter(s => s.characterId === selectedChar.id).length === 0 ? (
                <div className="py-12 text-center text-chocolate-400">
                  <BookmarkCheck className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-xs font-sans">No saved outfits for this character yet.</p>
                  <p className="text-[11px] font-sans mt-1">
                    Equip pieces and click "Save Look" to bookmark!
                  </p>
                </div>
              ) : (
                savedOutfits
                  .filter(s => s.characterId === selectedChar.id)
                  .map(saved => (
                    <motion.div
                      key={saved.id}
                      whileHover={{ scale: 1.01 }}
                      onClick={() => {
                        soundscape.playChime(659.25);
                        pushHistory(saved.equippedItems);
                        showToast(`Loaded ${saved.name}!`);
                      }}
                      className="p-3 rounded-2xl bg-white border border-sand-200/80 shadow-xs hover:shadow-paper transition-all cursor-pointer flex items-center justify-between group"
                    >
                      <div>
                        <h4 className="text-xs font-sans font-semibold text-chocolate-900 group-hover:text-velvet-rose transition-colors">
                          {saved.name}
                        </h4>
                        <span className="text-[10px] text-chocolate-400 font-sans">
                          {new Date(saved.timestamp).toLocaleDateString()} • {saved.equippedItems.length} pieces
                        </span>
                      </div>
                      <button
                        onClick={e => handleDeleteSavedOutfit(saved.id, e)}
                        className="w-7 h-7 rounded-full hover:bg-sand-100 text-chocolate-400 hover:text-velvet-rose flex items-center justify-center cursor-pointer transition-colors"
                        title="Delete saved look"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </motion.div>
                  ))
              )}
            </div>
          )}

        </div>
      </div>
    </section>
  );
};
