import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { Character, EquippedItem } from '../types';
import { WARDROBE_ITEMS } from '../data/wardrobeData';
import { assetUrl } from '../utils/assetUrl';

interface ArticulatedCharacterRigProps {
  character: Character;
  equippedItems: EquippedItem[];
  selectedItemId: string | null;
  onSelectItem: (itemId: string) => void;
  onRemoveItem: (itemId: string) => void;
  showOriginal: boolean;
  lastEquippedId: string | null;
  onCharacterTap?: () => void;
  tapReaction: 'heart' | 'sparkle' | null;
}

// Editorial cubic-bezier easing curves
const EASINGS = {
  editorial: [0.16, 1, 0.3, 1] as const,
  gentleSine: [0.45, 0.05, 0.55, 0.95] as const,
};

export const ArticulatedCharacterRig: React.FC<ArticulatedCharacterRigProps> = ({
  character,
  equippedItems,
  selectedItemId,
  onSelectItem,
  onRemoveItem,
  showOriginal,
  lastEquippedId,
  onCharacterTap,
  tapReaction,
}) => {
  const isFeline = character.id.startsWith('cat');
  const isYuki = character.id === 'girl-left';
  const prefix = 'yeka';
  const catPrefix = character.id === 'cat-left' ? 'hachi' : 'reru';

  // Blinking state
  const [isBlinking, setIsBlinking] = useState(false);

  // Natural head tilt state (organic idle micro-gestures)
  const [headTilt, setHeadTilt] = useState(0);

  // Anticipation reaction on dressing
  const [isDressingReacting, setIsDressingReacting] = useState(false);

  // Hair follow-through state
  const [hairLag, setHairLag] = useState(0);

  // Natural Blinking Loop with occasional double-blink
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let isMounted = true;

    const runBlinkCycle = () => {
      if (!isMounted) return;
      setIsBlinking(true);

      const blinkDuration = isFeline ? 220 : 130;
      setTimeout(() => {
        if (!isMounted) return;
        setIsBlinking(false);

        // 22% chance of a charming double-blink
        const isDouble = Math.random() < 0.22;
        if (isDouble) {
          setTimeout(() => {
            if (!isMounted) return;
            setIsBlinking(true);
            setTimeout(() => {
              if (!isMounted) return;
              setIsBlinking(false);
              scheduleNext();
            }, blinkDuration * 0.8);
          }, 160);
        } else {
          scheduleNext();
        }
      }, blinkDuration);
    };

    const scheduleNext = () => {
      const nextDelay = 3200 + Math.random() * 2600;
      timer = setTimeout(runBlinkCycle, nextDelay);
    };

    timer = setTimeout(runBlinkCycle, 2400);
    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [character.id, isFeline]);

  // Occasional thoughtful head tilt / micro-gesture (every 8-11s)
  useEffect(() => {
    const interval = setInterval(() => {
      const dir = Math.random() > 0.5 ? 1 : -1;
      const angle = dir * (1.1 + Math.random() * 0.9);
      setHeadTilt(angle);
      // Hair lag follows opposite direction (inertia)
      setHairLag(-angle * 0.55);

      setTimeout(() => {
        setHeadTilt(0);
        setHairLag(0);
      }, 2400);
    }, 9500);

    return () => clearInterval(interval);
  }, [character.id]);

  // When a new clothing piece is equipped, trigger subtle character anticipation & settle
  const prevLastEquippedRef = useRef<string | null>(null);
  useEffect(() => {
    if (lastEquippedId && lastEquippedId !== prevLastEquippedRef.current) {
      prevLastEquippedRef.current = lastEquippedId;
      setIsDressingReacting(true);
      const timer = setTimeout(() => setIsDressingReacting(false), 520);
      return () => clearTimeout(timer);
    }
  }, [lastEquippedId]);

  // Classify equipped items by anatomical parent bone
  const itemsByBone = {
    feet: [] as EquippedItem[],        // Shoes
    pelvis: [] as EquippedItem[],      // Bottoms, skirts, pants
    torso: [] as EquippedItem[],       // Tops, sweaters, dresses, jackets, necklaces
    head: [] as EquippedItem[],        // Hair, headwear, eyewear, face blush/lip ring
    armProps: [] as EquippedItem[],    // Handhelds, bags, palettes, cameras
    catBody: [] as EquippedItem[],     // Cat bows, collars
    catHead: [] as EquippedItem[],     // Cat flower crown, beret
  };

  equippedItems.forEach(eq => {
    const item = WARDROBE_ITEMS.find(w => w.id === eq.itemId);
    if (!item) return;

    if (isFeline) {
      if (['cat_hachi_flower_crown', 'cat_reru_french_beret', 'cat_round_glasses'].includes(item.id) || item.category === 'headwear' || item.category === 'eyewear') {
        itemsByBone.catHead.push(eq);
      } else {
        itemsByBone.catBody.push(eq);
      }
    } else {
      if (item.category === 'shoes') {
        itemsByBone.feet.push(eq);
      } else if (item.category === 'bottoms') {
        itemsByBone.pelvis.push(eq);
      } else if (item.category === 'tops' || item.category === 'dresses' || item.category === 'outerwear') {
        itemsByBone.torso.push(eq);
      } else if (['hair', 'headwear', 'eyewear'].includes(item.category) || item.id.includes('blush') || item.id.includes('lip_ring')) {
        itemsByBone.head.push(eq);
      } else if (item.category === 'jewelry') {
        if (item.id.includes('necklace') || item.id.includes('cross')) {
          itemsByBone.torso.push(eq);
        } else {
          itemsByBone.head.push(eq);
        }
      } else if (item.category === 'props') {
        if (item.id.includes('headphones')) {
          itemsByBone.torso.push(eq);
        } else {
          itemsByBone.armProps.push(eq);
        }
      } else {
        itemsByBone.torso.push(eq);
      }
    }
  });

  // Sort helper by wardrobe z-index
  const sortByZ = (list: EquippedItem[]) => {
    return [...list].sort((a, b) => {
      const itemA = WARDROBE_ITEMS.find(w => w.id === a.itemId);
      const itemB = WARDROBE_ITEMS.find(w => w.id === b.itemId);
      return (itemA?.zIndex || 0) - (itemB?.zIndex || 0);
    });
  };

  // Helper to render an equipped clothing layer with smooth fitting physics & on-canvas controls
  const renderLayer = (eq: EquippedItem, dropY = -14) => {
    const item = WARDROBE_ITEMS.find(w => w.id === eq.itemId);
    if (!item) return null;
    const isSelected = selectedItemId === eq.itemId;
    const isNewlyEquipped = lastEquippedId === eq.itemId;
    const resolvedImageUrl = assetUrl(item.characterImageUrls?.[character.id] || item.imageUrl);
    const hasCustomTransform =
      eq.x !== 50 || eq.y !== 50 || eq.width !== 100 || eq.rotation !== 0;

    return (
      <div
        key={eq.itemId}
        onClick={e => {
          e.stopPropagation();
          onSelectItem(eq.itemId);
        }}
        className={`absolute pointer-events-auto cursor-pointer ${
          hasCustomTransform ? '' : 'inset-0 w-full h-full'
        } ${isSelected ? 'ring-2 ring-velvet-rose rounded-2xl shadow-sm' : ''}`}
        style={
          hasCustomTransform
            ? {
                zIndex: item.zIndex,
                left: `${eq.x}%`,
                top: `${eq.y}%`,
                width: `${eq.width}%`,
                height: `${eq.width}%`,
                transform: `translate(-50%, -50%) rotate(${eq.rotation}deg)`,
              }
            : { zIndex: item.zIndex }
        }
      >
        <motion.div
          initial={isNewlyEquipped ? { opacity: 0, y: dropY, scale: 1.03 } : false}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
          }}
          exit={{
            opacity: 0,
            y: 6,
            scale: 0.98,
          }}
          transition={{
            type: 'spring',
            stiffness: 300,
            damping: 25,
            mass: 0.8,
          }}
          className="w-full h-full relative"
        >
          <img
            src={resolvedImageUrl}
            alt={item.name}
            className="w-full h-full object-contain pointer-events-none select-none"
          />

          {/* On-Canvas Delete Control */}
          {isSelected && (
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              onClick={e => {
                e.stopPropagation();
                onRemoveItem(eq.itemId);
              }}
              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-velvet-rose text-white flex items-center justify-center shadow-lg hover:bg-velvet-deep cursor-pointer z-50 pointer-events-auto"
              title="Remove item"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </motion.button>
          )}
        </motion.div>
      </div>
    );
  };

  // Human skin tone for eyelid closed SVG
  const eyelidSkinColor = isYuki ? '#FCEBE0' : '#FEF0E8';

  // =========================================================================
  // RENDER: CAT RIG (HACHI & RERU)
  // =========================================================================
  if (isFeline) {
    const isHachi = character.id === 'cat-left';
    return (
      <div
        onClick={onCharacterTap}
        className="relative w-full h-full cursor-pointer select-none overflow-hidden"
      >
        {/* Ground shadow - breathing softly */}
        <motion.div
          animate={{ scaleX: [1, 1.035, 1], opacity: [0.14, 0.18, 0.14] }}
          transition={{ duration: 3.4, ease: EASINGS.gentleSine, repeat: Infinity, repeatType: 'mirror' }}
          className="absolute left-1/2 -translate-x-1/2 rounded-full pointer-events-none bg-chocolate-900 blur-md z-0"
          style={{ bottom: '7.5%', width: isHachi ? '48%' : '44%', height: '5%' }}
        />

        {/* 1. Cat Tail Bone (Continuous harmonic swish, pivot at tail base) */}
        <motion.div
          style={{ transformOrigin: isHachi ? '34% 83%' : '62.5% 76%' }}
          animate={{
            rotate: tapReaction ? [-10, 12, -8, 10, -10] : [-2.5, 3.5, -1.8, 3, -2.5],
          }}
          transition={{
            duration: tapReaction ? 1.2 : 4.2,
            ease: EASINGS.gentleSine,
            repeat: Infinity,
            repeatType: 'mirror',
          }}
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
        >
          <img
            src={assetUrl(`/assets/dressup/rig/${catPrefix}_tail.png`)}
            alt={`${character.defaultName} Tail`}
            className="w-full h-full object-contain pointer-events-none"
          />
        </motion.div>

        {/* 2. Cat Body & Grounded Paws (Anchored to floor, breathing expansion) */}
        <motion.div
          animate={{
            scaleY: [1, 1.014, 1],
          }}
          style={{ transformOrigin: '50% 85%' }}
          transition={{
            duration: 3.6,
            ease: EASINGS.gentleSine,
            repeat: Infinity,
            repeatType: 'mirror',
          }}
          className="absolute inset-0 w-full h-full pointer-events-none z-15"
        >
          <img
            src={assetUrl(`/assets/dressup/rig/${catPrefix}_body.png`)}
            alt={`${character.defaultName} Body`}
            className="w-full h-full object-contain pointer-events-none"
          />

          {/* Equipped Cat Body Items (Bows, Collars, Sweaters, Vests) */}
          <AnimatePresence>
            {!showOriginal && sortByZ(itemsByBone.catBody).map(eq => renderLayer(eq, -8))}
          </AnimatePresence>
        </motion.div>

        {/* 3. Cat Head Bone (Pivot at cervical spine / neck) */}
        <motion.div
          style={{ transformOrigin: isHachi ? '50% 51.5%' : '50% 35.5%' }}
          animate={{
            rotate: [0, -1.2, 0.9, 0],
            y: [0, -1.4, 0],
          }}
          transition={{
            rotate: { duration: 5.2, ease: EASINGS.gentleSine, repeat: Infinity, repeatType: 'mirror' },
            y: { duration: 3.6, ease: EASINGS.gentleSine, repeat: Infinity, repeatType: 'mirror' },
          }}
          className="absolute inset-0 w-full h-full pointer-events-none z-20"
        >
          <img
            src={assetUrl(`/assets/dressup/rig/${catPrefix}_head.png`)}
            alt={`${character.defaultName} Head`}
            className="w-full h-full object-contain pointer-events-none"
          />

          {/* Cat Lifelike Slow Blink Overlay (Color & anatomy matched per cat) */}
          <AnimatePresence>
            {isBlinking && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12 }}
                className="absolute inset-0 pointer-events-none z-25"
              >
                {/* Left eye (screen left) */}
                <div
                  className="absolute overflow-hidden rounded-full shadow-xs"
                  style={{
                    left: isHachi ? '40.2%' : '41.2%',
                    top: isHachi ? '38.2%' : '22.8%',
                    width: isHachi ? '7.4%' : '6.4%',
                    height: isHachi ? '5.6%' : '4.1%',
                    backgroundColor: isHachi ? '#DFA06B' : '#DF8C42',
                  }}
                >
                  <svg viewBox="0 0 48 24" className="w-full h-full">
                    <path d="M 4 14 Q 24 23 44 14" stroke="#221612" strokeWidth="3.5" strokeLinecap="round" fill="none" />
                  </svg>
                </div>
                {/* Right eye (screen right) */}
                <div
                  className="absolute overflow-hidden rounded-full shadow-xs"
                  style={{
                    left: isHachi ? '52.4%' : '52.4%',
                    top: isHachi ? '38.2%' : '22.8%',
                    width: isHachi ? '7.4%' : '6.4%',
                    height: isHachi ? '5.6%' : '4.1%',
                    backgroundColor: isHachi ? '#322D29' : '#DF8C42',
                  }}
                >
                  <svg viewBox="0 0 48 24" className="w-full h-full">
                    <path d="M 4 14 Q 24 23 44 14" stroke="#221612" strokeWidth="3.5" strokeLinecap="round" fill="none" />
                  </svg>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Equipped Cat Head Items (Flower Crown, Beret) */}
          <AnimatePresence>
            {!showOriginal && sortByZ(itemsByBone.catHead).map(eq => renderLayer(eq, -12))}
          </AnimatePresence>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // RENDER: ARTICULATED 2D HUMAN RIG (YUKI)
  // =========================================================================
  return (
    <div
      onClick={onCharacterTap}
      className="relative w-full h-full cursor-pointer select-none overflow-hidden"
    >
      {/* 1. Ground Contact Shadow (Breathing synchronously with character) */}
      <motion.div
        animate={{
          scaleX: [1, 1.035, 1],
          opacity: [0.12, 0.16, 0.12],
        }}
        transition={{
          duration: 4.2,
          ease: EASINGS.gentleSine,
          repeat: Infinity,
          repeatType: 'mirror',
        }}
        className="absolute left-1/2 -translate-x-1/2 rounded-full pointer-events-none bg-chocolate-900 blur-md z-0"
        style={{
          bottom: '4.5%',
          width: '58%',
          height: '4.5%',
        }}
      />

      {/* 2. GROUNDED ROOT: LEGS & FEET BASE (Base Doll Layer: z-5) */}
      <div className="absolute inset-0 w-full h-full pointer-events-none z-5">
        {/* Legs Body Part */}
        <img
          src={assetUrl(`/assets/dressup/rig/${prefix}_legs.png`)}
          alt={`${character.defaultName} Legs`}
          className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none"
        />
      </div>

      {/* ===================================================================== */}
      {/* 3. TORSO BONE (Pivot: 50% 55% at lumbar spine / waist)                */}
      {/* Thoracic breathing: expands upwards naturally while legs stay locked! */}
      {/* Base Doll Torso: z-10                                                 */}
      {/* ===================================================================== */}
      <motion.div
        style={{ transformOrigin: '50% 55%' }}
        animate={{
          scaleY: [1, 1.014, 1],
          y: isDressingReacting ? 2.2 : [0, -2.4, 0],
        }}
        transition={{
          scaleY: {
            duration: 4.2,
            ease: EASINGS.gentleSine,
            repeat: Infinity,
            repeatType: 'mirror',
          },
          y: isDressingReacting
            ? { duration: 0.22, ease: EASINGS.editorial }
            : {
              duration: 4.2,
              ease: EASINGS.gentleSine,
              repeat: Infinity,
              repeatType: 'mirror',
            },
        }}
        className="absolute inset-0 w-full h-full pointer-events-none z-10"
      >
        {/* Torso Body Part */}
        <img
          src={assetUrl(`/assets/dressup/rig/${prefix}_torso.png`)}
          alt={`${character.defaultName} Torso`}
          className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none z-10"
        />

        {/* 4. LEFT ARM BONE (Pivot: Left Shoulder Socket at 34.2% 33.5%) */}
        <motion.div
          style={{ transformOrigin: '34.2% 33.5%' }}
          animate={{
            rotate: [0, 1.4, -0.6, 0],
          }}
          transition={{
            duration: 4.2,
            ease: EASINGS.gentleSine,
            repeat: Infinity,
            repeatType: 'mirror',
            delay: 0.35, // Phase lag for natural arm pendulum follow-through
          }}
          className="absolute inset-0 w-full h-full pointer-events-none z-12"
        >
          <img
            src={assetUrl(`/assets/dressup/rig/${prefix}_arm_l.png`)}
            alt={`${character.defaultName} Left Arm`}
            className="w-full h-full object-contain pointer-events-none select-none"
          />
        </motion.div>

        {/* 5. RIGHT ARM BONE (Pivot: Right Shoulder Socket at 65.8% 33.5%) */}
        <motion.div
          style={{ transformOrigin: '65.8% 33.5%' }}
          animate={{
            rotate: [0, -1.2, 0.5, 0],
          }}
          transition={{
            duration: 4.2,
            ease: EASINGS.gentleSine,
            repeat: Infinity,
            repeatType: 'mirror',
            delay: 0.35,
          }}
          className="absolute inset-0 w-full h-full pointer-events-none z-14"
        >
          <img
            src={assetUrl(`/assets/dressup/rig/${prefix}_arm_r.png`)}
            alt={`${character.defaultName} Right Arm`}
            className="w-full h-full object-contain pointer-events-none select-none"
          />

          {/* Equipped Handheld Props & Bags (Palette, Digital Camera, Tote) */}
          <AnimatePresence>
            {!showOriginal && sortByZ(itemsByBone.armProps).map(eq => renderLayer(eq, 8))}
          </AnimatePresence>
        </motion.div>

        {/* ================================================================= */}
        {/* 6. HEAD & NECK BONE (Pivot: Base of cervical spine at 50% 27.2%)  */}
        {/* Tilts thoughtfully and inherits thoracic respiration rise!        */}
        {/* ================================================================= */}
        <motion.div
          style={{ transformOrigin: '50% 27.2%' }}
          animate={{
            rotate: headTilt !== 0 ? headTilt : [0, -0.8, 0.4, 0],
          }}
          transition={{
            duration: headTilt !== 0 ? 0.8 : 5.4,
            ease: headTilt !== 0 ? EASINGS.editorial : EASINGS.gentleSine,
            repeat: headTilt !== 0 ? 0 : Infinity,
            repeatType: 'mirror',
          }}
          className="absolute inset-0 w-full h-full pointer-events-none z-15"
        >
          {/* A. Back Hair Layer (Behind shoulders & neck, with inertia lag) */}
          <motion.div
            style={{ transformOrigin: '50% 12%' }}
            animate={{
              rotate: hairLag !== 0 ? hairLag : [0, 0.5, -0.3, 0],
            }}
            transition={{
              duration: hairLag !== 0 ? 0.9 : 4.6,
              ease: EASINGS.editorial,
              repeat: hairLag !== 0 ? 0 : Infinity,
              repeatType: 'mirror',
            }}
            className="absolute inset-0 w-full h-full pointer-events-none z-5"
          >
            <img
              src={assetUrl(`/assets/dressup/rig/${prefix}_hair_back.png`)}
              alt={`${character.defaultName} Back Hair`}
              className="w-full h-full object-contain pointer-events-none select-none"
            />
          </motion.div>

          {/* B. Head & Face Base */}
          <img
            src={assetUrl(`/assets/dressup/rig/${prefix}_head.png`)}
            alt={`${character.defaultName} Head`}
            className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none z-10"
          />

          {/* C. High-Precision Blinking Eyelid Overlay */}
          <AnimatePresence>
            {isBlinking && !showOriginal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.06 }}
                className="absolute inset-0 pointer-events-none z-15"
              >
                {/* Left Eyelid */}
                <div
                  className="absolute overflow-hidden rounded-full"
                  style={{
                    left: '44.5%',
                    top: '13.8%',
                    width: '4.8%',
                    height: '1.6%',
                    backgroundColor: eyelidSkinColor,
                    boxShadow: '0 1px 1px rgba(60,40,30,0.12)',
                  }}
                >
                  <svg viewBox="0 0 30 12" className="w-full h-full">
                    <path
                      d="M 2 4 Q 15 10 28 4"
                      stroke="#342824"
                      strokeWidth="2.5"
                      fill="none"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                {/* Right Eyelid */}
                <div
                  className="absolute overflow-hidden rounded-full"
                  style={{
                    left: '51.5%',
                    top: '13.8%',
                    width: '4.8%',
                    height: '1.6%',
                    backgroundColor: eyelidSkinColor,
                    boxShadow: '0 1px 1px rgba(60,40,30,0.12)',
                  }}
                >
                  <svg viewBox="0 0 30 12" className="w-full h-full">
                    <path
                      d="M 2 4 Q 15 10 28 4"
                      stroke="#342824"
                      strokeWidth="2.5"
                      fill="none"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* D. Front Hair & Fringe Layer (Crown, bangs, face-framing fringe) */}
          <motion.div
            style={{ transformOrigin: '50% 12%' }}
            animate={{
              rotate: hairLag !== 0 ? hairLag : [0, -0.6, 0.4, 0],
            }}
            transition={{
              duration: hairLag !== 0 ? 0.9 : 4.6,
              ease: EASINGS.editorial,
              repeat: hairLag !== 0 ? 0 : Infinity,
              repeatType: 'mirror',
            }}
            className="absolute inset-0 w-full h-full pointer-events-none z-20"
          >
            <img
              src={assetUrl(`/assets/dressup/rig/${prefix}_hair_front.png`)}
              alt={`${character.defaultName} Front Hair`}
              className="w-full h-full object-contain pointer-events-none select-none"
            />
          </motion.div>

          {/* E. Equipped Head Items (Headwear, Eyewear, Face Accessories, Beret) */}
          <AnimatePresence>
            {!showOriginal && sortByZ(itemsByBone.head).map(eq => renderLayer(eq, -12))}
          </AnimatePresence>
        </motion.div>

        {/* Equipped Tops & Dresses (Attached to Torso Bone, breathes with chest, z-26) */}
        <div className="absolute inset-0 w-full h-full pointer-events-none z-26">
          <AnimatePresence>
            {!showOriginal && sortByZ(itemsByBone.torso).map(eq => renderLayer(eq, -16))}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* ===================================================================== */}
      {/* 7. EQUIPPED WARDROBE LAYERS OVER BASE BODY (z-20 to z-30)             */}
      {/* Ensures clothes NEVER get covered by naked body parts!                */}
      {/* ===================================================================== */}
      {/* Equipped Bottoms (Pants, Skirts, Jorts - Organic fabric sway: z-22) */}
      <motion.div
        style={{ transformOrigin: '50% 45%' }}
        animate={{
          scaleY: [1, 1.006, 1],
        }}
        transition={{
          duration: 4.2,
          ease: EASINGS.gentleSine,
          repeat: Infinity,
          repeatType: 'mirror',
        }}
        className="absolute inset-0 w-full h-full pointer-events-none z-22"
      >
        <AnimatePresence>
          {!showOriginal && sortByZ(itemsByBone.pelvis).map(eq => renderLayer(eq, -14))}
        </AnimatePresence>
      </motion.div>

      {/* Equipped Shoes (Sneakers, Mary Janes - Grounded to feet, z-28) */}
      <div className="absolute inset-0 w-full h-full pointer-events-none z-28">
        <AnimatePresence>
          {!showOriginal && sortByZ(itemsByBone.feet).map(eq => renderLayer(eq, -10))}
        </AnimatePresence>
      </div>
    </div>
  );
};
